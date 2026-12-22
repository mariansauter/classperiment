import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { isAssignmentDesign } from "../src/lib/assignment"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { buildInstructorPresenterData, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { taskDefinitions, WP_CUE_MAPPINGS, WP_STRUCTURE, WP_SYMBOLS, WP_THRESHOLDS, WP_TIMING } from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import {
    buildOutcomeSequences,
    buildWpBlocks,
    buildWpPractice,
    buildWpRun,
    computeWeatherPredictionSummary,
    decodeWpTrials,
    encodeMainTrial,
    reconcileSimulatedWeatherPredictionSummary,
    sideOfWeather,
    weatherOfSide,
    wpAnswersByCombination,
    wpAssignmentFrom,
    wpBlockCounts,
    wpCauseAfterHidden,
    wpClearRun,
    wpDirectionCounts,
    wpIsRepeat,
    wpLoadRun,
    WP_BLUR_TO_HIDDEN_MS,
    WP_RUN_STORAGE_PREFIX,
    WP_SEQUENCE_CONSTRAINTS,
    wpRunStorageKey,
    wpWriteRun,
    type WpEndRecord,
    type WpRecord,
    type WpRunStore,
    type WpTrialItem,
    type WpTrialRecord
} from "../src/lib/tasks/weatherPredictionLogic"
import {
    cardsOf,
    complementOf,
    isTieCode,
    majorityRuleHits,
    parseCueMapping,
    WP_COMBINATIONS,
    WP_MAJORITY_RULE_PCT,
    WP_TIE_CODES,
    WP_WEIGHTS,
    wpCombinationByCode,
    type WpWeather
} from "../src/lib/tasks/weatherPredictionMaterials"
import { weatherPredictionAnnotations } from "../src/lib/tasks/weatherPredictionPresenter"

// --- helpers ----------------------------------------------------------------------------------

const MAPPING = "circle-triangle-square-plus"

function end(blocks: WpTrialItem[][], overrides: Partial<WpEndRecord> = {}): WpEndRecord {
    return {
        kind: "end",
        materialVersion: "weather-own-en-v1",
        uiLanguage: "en",
        cueMapping: MAPPING,
        sunSide: "left",
        seed: 12345,
        blocks,
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptReason: null,
        interruptTrial: null,
        repeat: false,
        reloadRestart: false,
        durationSec: 400,
        ...overrides
    }
}

type Answer = WpWeather | "timeout" | "technical"

function mainTrial(block: number, position: number, item: WpTrialItem, answer: Answer, rtMs = 800): WpTrialRecord {
    const answered = answer === "S" || answer === "R"
    return {
        kind: "trial",
        phase: "main",
        isPractice: false,
        block,
        position,
        code: item.code,
        place: null,
        outcome: item.outcome,
        result: answered ? "answer" : answer === "timeout" ? "timeout" : "technical",
        response: answered ? answer : null,
        rtMs: answered ? rtMs : null,
        inputMethod: answered ? "key" : null,
        earlyPresses: 0,
        technicalReason: answer === "technical" ? "hidden" : null
    }
}

const majorityOf = (code: number): WpWeather | null => wpCombinationByCode(code)?.majority ?? null
const opposite = (weather: WpWeather): WpWeather => (weather === "S" ? "R" : "S")

// a whole run: answerOf(block, index, item) per main trial (default: the majority, Sun on ties)
function run(answerOf: (block: number, index: number, item: WpTrialItem) => Answer = (_block, _index, item) => majorityOf(item.code) ?? "S", options: { seed?: number; stopAfter?: number; end?: Partial<WpEndRecord> } = {}): WpRecord[] {
    const prepared = buildWpRun(options.seed ?? 7)
    const records: WpRecord[] = prepared.practice.map((item, index) => ({
        kind: "trial" as const, phase: "practice" as const, isPractice: true, block: 0, position: index + 1, code: 0, place: item.place, outcome: item.outcome,
        result: "answer" as const, response: item.outcome, rtMs: 900, inputMethod: "key" as const, earlyPresses: 0, technicalReason: null
    }))
    let shown = 0
    prepared.blocks.forEach((items, blockIndex) => {
        items.forEach((item, index) => {
            if (options.stopAfter !== undefined && shown >= options.stopAfter) return
            shown += 1
            records.push(mainTrial(blockIndex + 1, index + 1, item, answerOf(blockIndex + 1, index, item)))
        })
    })
    records.push(end(prepared.blocks, options.end))
    return records
}

function summaryOf(records: WpRecord[]): Record<string, unknown> {
    return computeWeatherPredictionSummary(records) as unknown as Record<string, unknown>
}

// a person whose majority choices per block follow the rates (of the 24 non-tie trials, answered in order)
function personWithRates(rates: number[], seed = 3): Record<string, unknown> {
    const counters = [0, 0, 0, 0]
    return summaryOf(run((block, _index, item) => {
        const majority = majorityOf(item.code)
        if (majority === null) return "S"
        const count = counters[block - 1]++
        return count < Math.round((rates[block - 1] / 100) * WP_STRUCTURE.NON_TIE_PER_BLOCK) ? majority : opposite(majority)
    }, { seed }))
}

// --- the table ----------------------------------------------------------------------------------

test("the specification's table: 14 combinations, 8 each, P(sun) = (4 + the weights) / 8, 56 sun and 56 rain, 16 tie trials", () => {
    assert.equal(WP_COMBINATIONS.length, WP_STRUCTURE.COMBINATIONS)
    const codes = WP_COMBINATIONS.map((combination) => combination.code)
    assert.deepEqual([...codes].sort((a, b) => a - b), Array.from({ length: 14 }, (_, index) => index + 1))
    assert.ok(!codes.includes(0) && !codes.includes(15), "0000 and 1111 never appear")
    assert.deepEqual([...WP_WEIGHTS], [-2, -1, 1, 2])
    for (const combination of WP_COMBINATIONS) {
        assert.equal(combination.sunCount, 4 + combination.weightSum, combination.bits)
        assert.equal(combination.code, parseInt(combination.bits, 2))
        assert.equal(combination.pSun, combination.sunCount / 8)
        // complements: opposite counts
        assert.equal(wpCombinationByCode(complementOf(combination.code))?.sunCount, 8 - combination.sunCount)
    }
    assert.equal(WP_COMBINATIONS.length * WP_STRUCTURE.PER_COMBINATION, 112)
    assert.equal(WP_COMBINATIONS.reduce((sum, combination) => sum + combination.sunCount, 0), 56)
    assert.deepEqual(WP_TIE_CODES, [0b0110, 0b1001])
    assert.equal(WP_TIE_CODES.length * WP_STRUCTURE.PER_COMBINATION, WP_STRUCTURE.TIE_TRIALS)
    // the more frequent category of the table
    assert.equal(wpCombinationByCode(0b0011)?.majority, "S")
    assert.equal(wpCombinationByCode(0b1100)?.majority, "R")
    assert.equal(wpCombinationByCode(0b0110)?.majority, null)
    // the majority rule: 76 of 112
    assert.equal(majorityRuleHits(), 76)
    assert.equal(WP_MAJORITY_RULE_PCT, 67.86)
})

test("the symbols: 24 distinct orders, the place belongs to the symbol, missing places stay empty", () => {
    assert.equal(WP_CUE_MAPPINGS.length, 24)
    assert.equal(new Set(WP_CUE_MAPPINGS).size, 24)
    for (const mapping of WP_CUE_MAPPINGS) {
        const symbols = parseCueMapping(mapping)
        assert.ok(symbols)
        assert.deepEqual([...symbols!].sort(), [...WP_SYMBOLS].sort())
    }
    assert.equal(parseCueMapping("circle-circle-square-plus"), null)
    // cue 1 = plus, cue 2 = circle, cue 3 = triangle, cue 4 = square; 0011 = cues 3 and 4
    const cards = cardsOf(parseCueMapping("plus-circle-triangle-square")!, wpCombinationByCode(0b0011)!.cues)
    assert.deepEqual(cards, [null, "triangle", "square", null])
    // the same combination with the default order: the symbols in places 3 and 4
    assert.deepEqual(cardsOf(parseCueMapping(MAPPING)!, wpCombinationByCode(0b0011)!.cues), [null, null, "square", "plus"])
})

test("the design: the server balances the 24 symbol orders and the side of Sun; the summary carries both keys", () => {
    const definition = taskDefinitions.weather_prediction
    const design = definition.assignmentFor?.({})
    assert.ok(design && isAssignmentDesign(design))
    assert.deepEqual(design!.counterbalance!.map((factor) => factor.key), ["cueMapping", "sunSide"])
    assert.equal(design!.counterbalance![0].levels.length, 24)
    assert.deepEqual([...design!.counterbalance![1].levels], ["left", "right"])
    assert.equal(design!.condition, undefined)
    const summary = summaryOf(run())
    assert.equal(summary.cueMapping, MAPPING)
    assert.equal(summary.sunSide, "left")
    // the answer sides follow the assignment
    assert.equal(weatherOfSide("left", "left"), "S")
    assert.equal(weatherOfSide("left", "right"), "R")
    assert.equal(sideOfWeather("S", "right"), "right")
    assert.equal(sideOfWeather("R", "right"), "left")
    // invalid levels: drawn locally
    const drawn = wpAssignmentFrom({ cueMapping: "nonsense", sunSide: "up" }, seededRandom(4))
    assert.ok(WP_CUE_MAPPINGS.includes(drawn.cueMapping))
    assert.ok(drawn.sunSide === "left" || drawn.sunSide === "right")
    assert.deepEqual(wpAssignmentFrom({ cueMapping: MAPPING, sunSide: "right" }), { cueMapping: MAPPING, sunSide: "right" })
})

// --- the sequence -------------------------------------------------------------------------------

test("the sequence over 10,000 seeds: each block holds every combination twice and 14/14 outcomes, the complements oppose, the totals hold, no repeat, runs of at most 4 across the pauses", () => {
    for (let seed = 1; seed <= 10000; seed++) {
        const { blocks } = buildWpRun(seed)
        assert.equal(blocks.length, 4)
        const all = blocks.flat()
        assert.equal(all.length, 112)
        for (const block of blocks) {
            assert.equal(block.length, 28)
            assert.equal(block.filter((item) => item.outcome === "S").length, 14, `seed ${seed}`)
            for (const combination of WP_COMBINATIONS) {
                const own = block.filter((item) => item.code === combination.code)
                assert.equal(own.length, 2)
                const complement = block.filter((item) => item.code === complementOf(combination.code))
                // at the two occurrences of this block the complement has the opposite weather
                assert.equal(own.filter((item) => item.outcome === "S").length + complement.filter((item) => item.outcome === "S").length, 2, `seed ${seed} ${combination.bits}`)
            }
        }
        for (const combination of WP_COMBINATIONS) {
            assert.equal(all.filter((item) => item.code === combination.code && item.outcome === "S").length, combination.sunCount)
        }
        assert.ok(satisfiesConstraints(all, WP_SEQUENCE_CONSTRAINTS), `seed ${seed}`)
        assert.ok(longestRun(all, (item) => item.outcome) <= WP_STRUCTURE.MAX_OUTCOME_RUN, `seed ${seed}`)
    }
})

test("the outcome sequences: the complement takes the opposite weather at every occurrence; the same seed gives the same run", () => {
    for (let seed = 1; seed <= 200; seed++) {
        const sequences = buildOutcomeSequences(seededRandom(seed))
        for (const combination of WP_COMBINATIONS) {
            const own = sequences.get(combination.code)!
            const complement = sequences.get(complementOf(combination.code))!
            assert.equal(own.length, 8)
            own.forEach((outcome, index) => assert.notEqual(outcome, complement[index]))
            assert.equal(own.filter((outcome) => outcome === "S").length, combination.sunCount)
        }
    }
    assert.deepEqual(buildWpRun(99), buildWpRun(99))
    assert.notDeepEqual(buildWpRun(99).blocks, buildWpRun(100).blocks)
    assert.equal(buildWpBlocks(seededRandom(5)).length, 4)
})

test("the practice: the star once in each place, sun, rain, rain, sun", () => {
    for (let seed = 1; seed <= 50; seed++) {
        const practice = buildWpPractice(seededRandom(seed))
        assert.deepEqual(practice.map((item) => item.outcome), ["S", "R", "R", "S"])
        assert.deepEqual(practice.map((item) => item.place).sort(), [0, 1, 2, 3])
    }
})

test("the majority rule over every prepared sequence: exactly 76 of 112 weather hits and 100 % majority choices", () => {
    for (let seed = 1; seed <= 300; seed++) {
        for (const tie of ["S", "R"] as const) {
            const summary = summaryOf(run((_block, _index, item) => majorityOf(item.code) ?? tie, { seed }))
            assert.equal(summary.weatherHits, 76, `seed ${seed}`)
            assert.equal(summary.weatherValid, 112)
            assert.equal(summary.weatherPct, 67.9)
            for (const key of ["majB1", "majB2", "majB3", "majB4"]) assert.equal(summary[key], 100)
            assert.equal(summary.majDelta, 0)
        }
    }
})

// --- scoring --------------------------------------------------------------------------------------

test("the control case 0011: Sun on a 0011 trial with prepared rain is a majority choice and a weather miss; the two measures differ", () => {
    const item: WpTrialItem = { code: 0b0011, outcome: "R" }
    const records: WpRecord[] = [mainTrial(1, 1, item, "S"), end([[item]])]
    const summary = summaryOf(records)
    assert.equal(summary.majCorrectByBlock, "1|0|0|0")
    assert.equal(summary.nonTieValidByBlock, "1|0|0|0")
    assert.equal(summary.weatherHits, 0)
    assert.equal(summary.weatherValid, 1)
    // a whole run where every 0011 trial with rain is answered Sun: majority 100 %, weather below
    const full = summaryOf(run((_block, _index, entry) => majorityOf(entry.code) ?? "S"))
    assert.equal(full.majB1, 100)
    assert.ok((full.weatherPct as number) < 100)
})

test("a complete run: the curve per block, the difference, the weather per block, omissions and the 50/50 answers", () => {
    const summary = personWithRates([50, 62.5, 75, 87.5])
    assert.equal(summary.complete, true)
    assert.equal(summary.curveEvaluable, true)
    assert.deepEqual([summary.majB1, summary.majB2, summary.majB3, summary.majB4], [50, 62.5, 75, 87.5])
    assert.equal(summary.majDelta, 37.5)
    assert.equal(summary.nonTieValidByBlock, "24|24|24|24")
    assert.equal(summary.majCorrectByBlock, "12|15|18|21")
    assert.equal(summary.weatherEvaluable, true)
    assert.equal(summary.weatherValid, 112)
    assert.equal(summary.omissions, 0)
    assert.equal(summary.tie0110, "8|0|0")
    assert.equal(summary.tie1001, "8|0|0")
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.practiced, true)
    assert.equal(summary.mainShown, 112)
    // a reversed curve: a negative difference, nothing hidden
    const reversed = personWithRates([87.5, 75, 62.5, 50])
    assert.equal(reversed.majDelta, -37.5)
    assert.equal(reversed.curveEvaluable, true)
    assert.equal(taskDefinitions.weather_prediction.distribution.getValue(reversed), -37.5)
})

test("17 answered non-tie trials in one block: no curve, that block null (never 0), the weather view kept", () => {
    let missing = 0
    const summary = summaryOf(run((block, _index, item) => {
        const majority = majorityOf(item.code)
        if (block === 2 && majority !== null && missing < 7) {
            missing += 1
            return "timeout"
        }
        return majority ?? "R"
    }))
    assert.equal(summary.nonTieValidByBlock, "24|17|24|24")
    assert.equal(summary.majB2, null)
    assert.equal(summary.majB1, 100)
    assert.equal(summary.curveEvaluable, false)
    assert.equal(summary.majDelta, null)
    assert.equal(summary.omissionsByBlock, "0|7|0|0")
    assert.equal(summary.weatherEvaluable, true)
    assert.equal(summary.weatherValid, 105)
    assert.equal(summary.qualityExclude, false)
    assert.equal(taskDefinitions.weather_prediction.distribution.getValue(summary), null)
    // 18 answered: a curve
    let missing18 = 0
    const enough = summaryOf(run((block, _index, item) => {
        const majority = majorityOf(item.code)
        if (block === 2 && majority !== null && missing18 < 6) {
            missing18 += 1
            return "timeout"
        }
        return majority ?? "R"
    }))
    assert.equal(enough.curveEvaluable, true)
})

test("no answer at all: no curve, no weather value, no zero line", () => {
    const summary = summaryOf(run(() => "timeout"))
    assert.equal(summary.complete, true)
    assert.equal(summary.curveEvaluable, false)
    for (const key of ["majB1", "majB2", "majB3", "majB4", "majDelta", "weatherB1", "weatherPct", "medianRtMs"]) assert.equal(summary[key], null, key)
    assert.equal(summary.weatherEvaluable, false)
    assert.equal(summary.omissions, 112)
    assert.equal(summary.tie0110, "0|0|8")
    const presenter = buildInstructorPresenterData("weather_prediction", [summary]) as InstructorPresenterSnapshot
    assert.equal(presenter.emptyKey, "pages.instructorSession.results.presenter.emptyStates.weather_prediction")
    assert.equal(presenter.hero.metric, null)
    assert.equal(presenter.plot, null)
})

test("83 valid answers: out of the weather view; 84: in it", () => {
    const withOmissions = (count: number) => {
        let left = count
        return summaryOf(run((_block, _index, item) => {
            if (left > 0) {
                left -= 1
                return "timeout"
            }
            return majorityOf(item.code) ?? "S"
        }))
    }
    assert.equal(withOmissions(29).weatherEvaluable, false)
    assert.equal(withOmissions(28).weatherEvaluable, true)
    assert.equal(WP_THRESHOLDS.MIN_WEATHER_VALID, 84)
})

test("ended, interrupted and repeated runs: out of every class figure, the trial on screen technical, the rest of the prepared sequence recorded as not shown", () => {
    const aborted = summaryOf(run(undefined, { stopAfter: 40, end: { aborted: true, abortPhase: "main" } }))
    assert.equal(aborted.aborted, true)
    assert.equal(aborted.complete, false)
    assert.equal(aborted.curveEvaluable, false)
    assert.equal(aborted.qualityExclude, true)
    assert.equal(aborted.mainShown, 40)
    assert.equal(aborted.abortPhase, "main")
    // block 1 complete keeps its value for the person's own view
    assert.equal(aborted.majB1, 100)
    assert.equal(aborted.majB2, null)
    const block2 = decodeWpTrials(aborted.trialsB2)
    assert.equal(block2.length, 28)
    assert.equal(block2.filter((trial) => trial.state === "notShown").length, 16)
    // interrupted at main trial 31: technically invalid, the run ends
    const prepared = buildWpRun(7)
    const records = run(undefined, { stopAfter: 30, end: { interrupted: true, interruptReason: "blur", interruptTrial: 31 } })
    records.splice(records.length - 1, 0, mainTrial(2, 3, prepared.blocks[1][2], "technical"))
    const interrupted = summaryOf(records)
    assert.equal(interrupted.interrupted, true)
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.interruptReason, "blur")
    assert.equal(interrupted.interruptTrial, 31)
    assert.equal(interrupted.technicalCount, 1)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(decodeWpTrials(interrupted.trialsB2)[2].state, "technical")
    const repeated = summaryOf(run(undefined, { end: { repeat: true, reloadRestart: true } }))
    assert.equal(repeated.repeat, true)
    assert.equal(repeated.reloadRestart, true)
    assert.equal(repeated.qualityExclude, true)
    assert.equal(taskDefinitions.weather_prediction.distribution.getValue(repeated), null)
})

test("the trial strings: every block 28 entries, decoded back, within the server's limits", () => {
    const summary = summaryOf(run((block, index, item) => (index % 9 === 0 ? "timeout" : majorityOf(item.code) ?? "R")))
    const prepared = buildWpRun(7)
    for (let block = 1; block <= 4; block++) {
        const value = summary[`trialsB${block}`] as string
        assert.ok(value.length <= 400, `${value.length}`)
        const trials = decodeWpTrials(value)
        assert.equal(trials.length, 28)
        trials.forEach((trial, index) => {
            assert.equal(trial.code, prepared.blocks[block - 1][index].code)
            assert.equal(trial.outcome, prepared.blocks[block - 1][index].outcome)
            assert.equal(trial.state, index % 9 === 0 ? "timeout" : "answer")
        })
    }
    assert.equal(encodeMainTrial({ code: 3, outcome: "R" }, { result: "answer", response: "S", rtMs: 812.4 }), "3RS812")
    assert.equal(encodeMainTrial({ code: 14, outcome: "S" }, null), "eS.")
    assert.deepEqual(decodeWpTrials("p2RS903"), [{ code: null, place: 1, outcome: "R", state: "answer", response: "S", rtMs: 903 }])
    assert.ok((summary.trialsPractice as string).startsWith("p"))
    // the slowest possible strings stay under the cap
    const slow = summaryOf(run((_block, _index, item) => majorityOf(item.code) ?? "S"))
    assert.ok(Object.keys(slow).length <= 50, `${Object.keys(slow).length} keys`)
    for (const value of Object.values(slow)) {
        if (typeof value === "string") assert.ok(value.length <= 400)
    }
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "weather_prediction", taskVersion: "1.0", summary: slow,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 112, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    // the person's answers per combination (the table of the result view)
    const answers = wpAnswersByCombination(slow as never)
    assert.deepEqual(answers.get(0b0011), { sun: 8, rain: 0, none: 0 })
    assert.deepEqual(answers.get(0b1100), { sun: 0, rain: 8, none: 0 })
    const counts = wpBlockCounts(slow)
    assert.deepEqual(counts.answeredNonTie, [24, 24, 24, 24])
    assert.deepEqual(counts.tieSun, [4, 4, 4, 4])
    assert.ok(isTieCode(6) && !isTieCode(3))
})

// --- the run kept in the tab ------------------------------------------------------------------------

function memoryStore(): WpRunStore & { entries: Map<string, string> } {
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

test("the run kept in the tab: the same seed after a reload, a restart once the main part began, keyed by the session run", () => {
    const store = memoryStore()
    const session = { kind: "session" as const, sessionCode: "ABCD", runId: "r1" }
    const key = wpRunStorageKey(session, "/de/task")
    assert.equal(key, `${WP_RUN_STORAGE_PREFIX}session:ABCD:r1`)
    assert.equal(wpRunStorageKey({ ...session, testLane: true }, "/x"), `${WP_RUN_STORAGE_PREFIX}session:ABCD:r1:test`)
    assert.equal(wpRunStorageKey({ kind: "try" }, "/en/try/weather_prediction"), `${WP_RUN_STORAGE_PREFIX}path:/en/try/weather_prediction`)
    const first = wpLoadRun(store, key, () => 4242)
    assert.deepEqual(first, { seed: 4242, reloadRestart: false })
    // a reload during the practice: the same seed, no restart
    assert.deepEqual(wpLoadRun(store, key, () => 1), { seed: 4242, reloadRestart: false })
    // the main part began: a reload is a restart with the same seed
    wpWriteRun(store, key, { seed: 4242, started: true })
    assert.deepEqual(wpLoadRun(store, key, () => 1), { seed: 4242, reloadRestart: true })
    assert.equal(wpIsRepeat(session, false, true), true)
    assert.equal(wpIsRepeat(session, true, false), true)
    assert.equal(wpIsRepeat(session, false, false), false)
    assert.equal(wpIsRepeat({ kind: "try" }, true, true), false)
    // another session run in the tab: a new seed, the old entry goes
    const other = wpRunStorageKey({ ...session, runId: "r2" }, "/de/task")
    assert.deepEqual(wpLoadRun(store, other, () => 777), { seed: 777, reloadRestart: false })
    assert.equal(store.entries.has(key), false)
    wpClearRun(store, other)
    assert.equal(store.entries.size, 0)
    // a blocked store: a fresh seed every time, never a restart
    assert.deepEqual(wpLoadRun(null, key, () => 5), { seed: 5, reloadRestart: false })
})

// --- the class view ----------------------------------------------------------------------------------

test("the presenter: four block means of the same persons (unweighted), individual lines, the paired difference, the weather figure with its own n as the projector's companion", () => {
    const people = [
        personWithRates([50, 62.5, 70.8, 83.3], 3),
        personWithRates([58.3, 58.3, 66.7, 75], 4),
        personWithRates([62.5, 54.2, 58.3, 58.3], 5),
        personWithRates([70.8, 75, 79.2, 87.5], 6)
    ]
    // a person with fewer valid trials counts with the same weight: block 1 with 18 answered
    let skipped = 0
    const fewer = summaryOf(run((block, _index, item) => {
        const majority = majorityOf(item.code)
        if (block === 1 && majority !== null && skipped < 6) {
            skipped += 1
            return "timeout"
        }
        return majority ?? "S"
    }, { seed: 8 }))
    assert.equal(fewer.majB1, 100)
    const summaries = [...people, fewer]
    const presenter = buildInstructorPresenterData("weather_prediction", summaries) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 5)
    const deltas = summaries.map((summary) => summary.majDelta as number)
    assert.ok(Math.abs(presenter.hero.metric!.mean - deltas.reduce((a, b) => a + b, 0) / deltas.length) < 1e-9)
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.series.length, 4)
    const b1 = summaries.map((summary) => summary.majB1 as number)
    assert.ok(Math.abs(presenter.plot!.series[0].metric!.mean - b1.reduce((a, b) => a + b, 0) / b1.length) < 1e-9, "unweighted mean of the personal rates")
    assert.ok(presenter.plot!.series.every((item) => item.metric?.count === 5))
    assert.equal(presenter.plot?.individuals?.length, 5)
    assert.equal(presenter.plot?.individuals?.[0].length, 4)
    assert.deepEqual(presenter.plot?.references?.map((item) => item.value), [50])
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.weather_prediction")
    // the weather figure: its own n, 50 % and 67.86 %
    const weather = presenter.supplementary?.find((item) => item.id === "weather")
    assert.ok(weather)
    assert.equal(weather!.count, 5)
    assert.deepEqual(weather!.plot.references?.map((item) => item.value), [50, 67.86])
    assert.equal(weather!.plot.series[0].metric?.count, 5)
    assert.equal(presenter.projectorCompanionId, "weather")
    // the class totals per block
    assert.deepEqual(presenter.levelCounts?.columns.map((column) => column.id), ["b1", "b2", "b3", "b4"])
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "answered")?.totals, [114, 120, 120, 120])
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "omissions")?.totals, [6, 0, 0, 0])
    // the direction sentence
    assert.equal(presenter.annotations?.[0]?.key, "pages.instructorSession.results.presenter.annotations.weather_prediction_direction")
    // a publication keeps the means, never the lines
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.methods, undefined)
    assert.equal(stripped.plot?.series[0].metric?.mean, presenter.plot?.series[0].metric?.mean)
})

test("the empty and small-group states: nobody, one person (single observation, no interval), 2-9 the small-group line, 10 none; the weather figure keeps its own text", () => {
    const tooFew = summaryOf(run((block, _index, item) => (block === 3 && majorityOf(item.code) !== null ? "timeout" : majorityOf(item.code) ?? "S")))
    const zero = buildInstructorPresenterData("weather_prediction", [tooFew]) as InstructorPresenterSnapshot
    assert.equal(zero.emptyKey, "pages.instructorSession.results.presenter.emptyStates.weather_prediction")
    assert.equal(zero.mainResult?.reasons?.find((reason) => reason.id === "tooFew")?.count, 1)
    // everything left out (an ended run): the same text
    const ended = summaryOf(run(undefined, { stopAfter: 10, end: { aborted: true, abortPhase: "main" } }))
    const allOut = buildInstructorPresenterData("weather_prediction", [], {}, [ended]) as InstructorPresenterSnapshot
    assert.equal(allOut.emptyKey, "pages.instructorSession.results.presenter.emptyStates.weather_prediction")
    assert.equal(allOut.mainResult?.reasons?.find((reason) => reason.id === "aborted")?.count, 1)
    const one = buildInstructorPresenterData("weather_prediction", [personWithRates([50, 58.3, 66.7, 75])]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.hero.metric?.count, 1)
    assert.equal(one.smallGroup, undefined)
    const group = (count: number) => Array.from({ length: count }, (_, index) => personWithRates([50 + index, 55, 60, 70 - index], index + 1))
    assert.equal((buildInstructorPresenterData("weather_prediction", group(2)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("weather_prediction", group(9)) as InstructorPresenterSnapshot).smallGroup, true)
    const ten = buildInstructorPresenterData("weather_prediction", group(10)) as InstructorPresenterSnapshot
    assert.equal(ten.smallGroup, undefined)
    // nobody with 84 answers: the weather figure stays with its own text
    // exactly 18 answered non-tie trials per block and no answer on the ties: 72 valid answers
    const answered = [0, 0, 0, 0]
    const withCurveOnly = summaryOf(run((block, _index, item) => {
        const majority = majorityOf(item.code)
        if (majority === null || answered[block - 1] >= 18) return "timeout"
        answered[block - 1] += 1
        return majority
    }))
    assert.equal(withCurveOnly.curveEvaluable, true)
    assert.equal(withCurveOnly.weatherValid, 72)
    const weatherEmpty = buildInstructorPresenterData("weather_prediction", [withCurveOnly]) as InstructorPresenterSnapshot
    const figure = weatherEmpty.supplementary?.find((item) => item.id === "weather")
    assert.equal(figure?.count, 0)
    assert.equal(figure?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.weather_prediction_weather")
})

test("the direction sentence: persons with a higher, equal or lower block 4, from two persons", () => {
    const people = [personWithRates([50, 60, 70, 75]), personWithRates([75, 70, 60, 50]), personWithRates([62.5, 62.5, 62.5, 62.5])]
    assert.deepEqual(wpDirectionCounts(people), { higher: 1, equal: 1, lower: 1, count: 3 })
    assert.deepEqual(weatherPredictionAnnotations(people)[0].params, { higher: 1, equal: 1, lower: 1, count: 3 })
    assert.deepEqual(weatherPredictionAnnotations(people.slice(0, 1)), [])
})

test("a simulated class: fresh complete runs of the assigned symbols and side, consistent blocks and strings", () => {
    const seedSummary = summaryOf(run())
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "weather_prediction", taskVersion: "1.0",
        summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 112, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    const random = seededRandom(77)
    const events = Array.from({ length: 40 }, (_, index) => buildSimulatedSummaryEvent(seed, {
        clientId: `c${index}`, summaryId: `s${index}`, rng: random,
        assignment: { cueMapping: WP_CUE_MAPPINGS[index % 24], sunSide: index % 2 === 0 ? "left" : "right" }
    }))
    let curves = 0
    events.forEach((event, index) => {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.cueMapping, WP_CUE_MAPPINGS[index % 24])
        assert.equal(summary.sunSide, index % 2 === 0 ? "left" : "right")
        assert.equal(summary.complete, true)
        assert.equal(summary.qualityExclude, false)
        assert.equal(summary.timeoutRate, 0)
        if (summary.curveEvaluable === true) {
            curves++
            assert.equal(summary.majDelta, Number(((summary.majB4 as number) - (summary.majB1 as number)).toFixed(1)))
        }
        for (const key of ["majB1", "weatherPct"]) {
            const value = summary[key]
            assert.ok(value === null || (typeof value === "number" && value >= 0 && value <= 100), `${key} ${value}`)
        }
        assert.equal(decodeWpTrials(summary.trialsB4).length, 28)
    })
    assert.ok(curves >= 30, `${curves}`)
    const presenter = buildInstructorPresenterData("weather_prediction", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 30)
    // the reconciler alone: the seed's language kept
    const fresh = reconcileSimulatedWeatherPredictionSummary({ cueMapping: MAPPING, sunSide: "right" }, { uiLanguage: "de" }, seededRandom(5))
    assert.equal(fresh.materialVersion, "weather-own-de-v1")
    assert.equal(fresh.sunSide, "right")
})

// --- metadata, texts, duration ---------------------------------------------------------------------

test("the task: experimental, neutral student name, held until the reveal, an effect larger first, the specification's timing", () => {
    const definition = taskDefinitions.weather_prediction
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Predicting the weather from cues")
    assert.equal(definition.instructorName, "Probabilistic category learning: weather prediction")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.deepEqual([WP_TIMING.FIXATION_MS, WP_TIMING.RESPONSE_LIMIT_MS, WP_TIMING.FEEDBACK_MS, WP_TIMING.BLANK_MS, WP_TIMING.MIN_RT_MS], [300, 2500, 700, 200, 150])
    assert.deepEqual([WP_STRUCTURE.BLOCKS, WP_STRUCTURE.BLOCK_TRIALS, WP_STRUCTURE.MAIN_TRIALS, WP_STRUCTURE.PRACTICE_TRIALS], [4, 28, 112, 4])
    assert.deepEqual([WP_THRESHOLDS.MIN_NON_TIE_PER_BLOCK, WP_THRESHOLDS.MIN_WEATHER_VALID, WP_THRESHOLDS.SMALL_GROUP_LIMIT], [18, 84, 10])
    const library = taskLibraryInfo.weather_prediction
    assert.equal(library.categoryId, "learning_exec")
    assert.equal(library.discussionQuestions?.length, 3)
    assert.equal(library.principle, "Learning probabilities from experience.")
})

test("the duration: the model follows the timing (116 x 3.7 s = 429.2 s at the limit), the catalogue shows 5-8 min with the pauses extra", () => {
    const screens = 5000 + 6000 + 3 * 6000 + 1500
    const trial = WP_TIMING.FIXATION_MS + WP_TIMING.RESPONSE_LIMIT_MS + WP_TIMING.FEEDBACK_MS + WP_TIMING.BLANK_MS
    assert.equal(trial, 3700)
    assert.equal(estimateTaskDurationMs("weather_prediction", undefined, "limit"), (WP_STRUCTURE.PRACTICE_TRIALS + WP_STRUCTURE.MAIN_TRIALS) * trial + screens)
    assert.equal(estimateTaskDurationMs("weather_prediction"), (WP_STRUCTURE.PRACTICE_TRIALS + WP_STRUCTURE.MAIN_TRIALS) * (WP_TIMING.FIXATION_MS + 1000 + WP_TIMING.FEEDBACK_MS + WP_TIMING.BLANK_MS) + screens)
    assert.deepEqual(getTaskDurationRange("weather_prediction"), { min: 5, max: 8, note: "pausesExtra" })
    const label = getTaskDurationLabel("weather_prediction")!
    const messages: Record<string, string> = { range: "{min}–{max} min", rangePausesExtra: "{min}–{max} min, pauses extra", rangeWithTypical: "{range} (model estimate about {minutes} min)" }
    const translate = (key: string, values?: Record<string, string>) => messages[key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")
    assert.equal(formatDurationLabel(label, "en", translate), "5–8 min, pauses extra")
})

test("the German runner and result texts follow the specification (lower-case du)", () => {
    const runner = getRuntimeReplacementTable("de", "weather_prediction", "runner")
    const summary = getRuntimeReplacementTable("de", "weather_prediction", "summary")
    const instructions = getRuntimeReplacementTable("de", "weather_prediction", "instructions")
    assert.equal(applyRuntimeReplacements("Predicting the weather from cues", instructions), "Wetter aus Hinweisen vorhersagen")
    assert.equal(applyRuntimeReplacements("On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.", instructions), "Auf jedem Bildschirm siehst du einige Karten. Sage voraus, ob danach Sonne oder Regen erscheint. Du lernst die Zusammenhänge durch die Rückmeldungen. Dieselben Karten können zu unterschiedlichem Wetter führen. Versuche deshalb, die langfristig wahrscheinlichere Vorhersage zu finden. Verwende keine Notizen.")
    assert.equal(applyRuntimeReplacements("F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.", instructions), "F steht für die linke Antwort, J für die rechte. Du kannst auch auf eine Antwort tippen. Entscheide dich auch bei Unsicherheit.")
    assert.equal(applyRuntimeReplacements("Start 4 practice trials", runner), "4 Übungsdurchgänge starten")
    assert.equal(applyRuntimeReplacements("Start 112 predictions", runner), "112 Vorhersagen starten")
    assert.equal(applyRuntimeReplacements("Continue", runner), "Weiter")
    assert.equal(applyRuntimeReplacements("End task", runner), "Aufgabe beenden")
    assert.equal(["Prediction ", "17", " of 112"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Vorhersage 17 von 112")
    assert.equal(applyRuntimeReplacements("Today: Sun", runner), "Heute: Sonne")
    assert.equal(applyRuntimeReplacements("Your prediction was right", runner), "Deine Vorhersage traf zu")
    assert.equal(applyRuntimeReplacements("It turned out differently today", runner), "Heute anders ausgefallen")
    assert.equal(applyRuntimeReplacements("No prediction made", runner), "Keine Vorhersage abgegeben")
    assert.equal(applyRuntimeReplacements("Pause. When you are ready, press “Continue”.", runner), "Pause. Wenn du bereit bist, geht es mit „Weiter“ weiter.")
    assert.equal(applyRuntimeReplacements("View the probability table", summary), "Wahrscheinlichkeitstabelle ansehen")
    assert.equal(applyRuntimeReplacements("For this combination both kinds of weather are equally frequent.", summary), "Für diese Kombination sind beide Wetterarten gleich häufig.")
    assert.equal(applyRuntimeReplacements("No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.", summary), "Noch keine vollständige Lernkurve: mindestens 18 beantwortete Durchgänge ohne Gleichstand in jedem Block nötig.")
    for (const table of [runner, summary, instructions]) {
        for (const value of Object.values(table.exact)) assert.ok(!/\b(Sie|Ihr|Ihre|Ihnen)\b/.test(value), value)
    }
    // the specification's texts in the message files: the empty text, the small-group line, the teaching note
    const de = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", "de.json"), "utf8"))
    const presenter = de.pages.instructorSession.results.presenter
    assert.equal(presenter.emptyStates.weather_prediction, "Noch keine vollständige Lernkurve: mindestens 18 beantwortete Durchgänge ohne Gleichstand in jedem Block nötig.")
    assert.equal(presenter.smallGroupNotes.weather_prediction, "Kleine Gruppe – die Lernkurve kann stark schwanken")
    assert.equal(presenter.labels.wpWeatherTitle, "Tatsächlich getroffenes Wetter")
    assert.equal(presenter.singleObservation, "Einzelbeobachtung")
    assert.equal(de.tasks.library.weather_prediction.resultHint, "Wahrscheinlichkeitslernen bedeutet, sich trotz wechselnder Einzelrückmeldungen an einem längerfristigen Zusammenhang zu orientieren. Eine gute Vorhersage kann heute falsch liegen. Vergleiche deshalb die Wahl der häufigeren Kategorie mit der Trefferquote beim tatsächlich gezeigten Wetter. Auch bewusste Regeln können bei dieser Aufgabe helfen.")
    assert.equal(de.pages.instructorSession.projector.taskPanel.weather_prediction, "Wahrscheinlichkeitstabelle ansehen")
    // the runner never names the measures or the table before the result
    for (const key of Object.keys(runner.exact)) assert.ok(!/majority|frequent|probabilit/i.test(key), key)
})

test("the cause of an interruption: a hidden page right after the blur of a tab or app switch is \"hidden\", another window in front stays \"blur\"", () => {
    assert.equal(WP_BLUR_TO_HIDDEN_MS, 1000)
    assert.equal(wpCauseAfterHidden("blur", 0), "hidden")
    assert.equal(wpCauseAfterHidden("blur", 40), "hidden")
    assert.equal(wpCauseAfterHidden("blur", WP_BLUR_TO_HIDDEN_MS), "hidden")
    assert.equal(wpCauseAfterHidden("blur", WP_BLUR_TO_HIDDEN_MS + 1), "blur")
    assert.equal(wpCauseAfterHidden("blur", -5), "blur")
    for (const reason of ["hidden", "width", "zoom", "pinch"] as const) assert.equal(wpCauseAfterHidden(reason, 10), reason)
    // the summary carries the recorded cause, and the methods block counts it there
    const prepared = buildWpRun(7)
    const records = run(undefined, { stopAfter: 30, end: { interrupted: true, interruptReason: "hidden", interruptTrial: 31 } })
    records.splice(records.length - 1, 0, mainTrial(2, 3, prepared.blocks[1][2], "technical"))
    const hidden = summaryOf(records)
    assert.equal(hidden.interruptReason, "hidden")
    const presenter = buildInstructorPresenterData("weather_prediction", [], {}, [hidden]) as InstructorPresenterSnapshot
    const rows = presenter.methods?.rows ?? []
    assert.equal(rows.find((row) => row.id === "hidden")?.amount, 1)
    assert.equal(rows.find((row) => row.id === "blur")?.amount, 0)
})

test("the main figure carries the specification's title \"Wahl der häufigeren Kategorie\" (plot.title, both languages)", () => {
    const presenter = buildInstructorPresenterData("weather_prediction", [personWithRates([50, 62.5, 70.8, 83.3], 3)]) as InstructorPresenterSnapshot
    assert.equal(presenter.plot?.title, "Choice of the more frequent category")
    assert.equal(presenter.plot?.titleKey, "pages.instructorSession.results.presenter.labels.wpMajorityTitle")
    // a publication keeps it
    assert.equal(stripPresenterIndividuals(presenter).plot?.titleKey, "pages.instructorSession.results.presenter.labels.wpMajorityTitle")
    const en = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", "en.json"), "utf8"))
    const de = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", "de.json"), "utf8"))
    assert.equal(en.pages.instructorSession.results.presenter.labels.wpMajorityTitle, "Choice of the more frequent category")
    assert.equal(de.pages.instructorSession.results.presenter.labels.wpMajorityTitle, "Wahl der häufigeren Kategorie")
    // another task's figure keeps the generic title
    assert.equal(buildInstructorPresenterData("stroop", [])?.plot?.title, undefined)
})

test("the result view's new German texts: the weather tile without a value, the table of an incomplete run, the names for screen readers", () => {
    const summary = getRuntimeReplacementTable("de", "weather_prediction", "summary")
    assert.equal(applyRuntimeReplacements("only for a complete run with at least 84 answered predictions", summary), "nur bei einem vollständigen Durchlauf mit mindestens 84 beantworteten Vorhersagen")
    assert.equal(applyRuntimeReplacements("Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.", summary), "Jede Kombination war achtmal geplant. Die Tabelle zeigt, wie oft dafür Sonne geplant war, welches Wetter häufiger war und wie du in den bis zum Ende gezeigten Vorhersagen vorhergesagt hast. Die Karten stehen auf ihren Plätzen wie auf deinem Bildschirm.")
    assert.deepEqual(["circle", "triangle", "square", "plus"].map((name) => applyRuntimeReplacements(name, summary)), ["Kreis", "Dreieck", "Quadrat", "Plus"])
    assert.equal(["Cues ", "1, 4"].map((part) => applyRuntimeReplacements(part, summary)).join(""), "Hinweise 1, 4")
    assert.equal(["Cue ", "3"].map((part) => applyRuntimeReplacements(part, summary)).join(""), "Hinweis 3")
    // an ended run: no weather value, no curve
    const ended = summaryOf(run(undefined, { stopAfter: 60, end: { aborted: true, abortPhase: "main" } }))
    assert.equal(ended.weatherEvaluable, false)
    assert.equal(ended.curveEvaluable, false)
    assert.equal(ended.complete, false)
})
