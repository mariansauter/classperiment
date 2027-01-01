import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSubgroupClassResultsSnapshot } from "../src/lib/classResults"
import { DEVICE_MIN_PER_GROUP, deviceColumnFigure, evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { buildInstructorPresenterData, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { TI_STRUCTURE, TI_THRESHOLDS, TI_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"
import {
    blockMeetsCriterion,
    buildLearningBlock,
    buildPracticeOrder,
    buildTestHalves,
    computeTransitiveInferenceSummary,
    criterionAfter,
    decodeTiTrials,
    drawRankOrder,
    drawTiSimulationProfile,
    encodeLearningTrial,
    encodeTestTrial,
    firstPositionsOf,
    formatRankOrder,
    isRankOrder,
    namesOfPair,
    parseRankOrder,
    parseTiStoredRun,
    reconcileSimulatedTransitiveInferenceSummary,
    scoreLearningBlock,
    simulateTiRecords,
    TI_RUN_STORAGE_PREFIX,
    tiClearRun,
    tiCriterionLevel,
    tiIsRepeat,
    tiLoadRun,
    tiRunStorageKey,
    tiWriteRun,
    type TiEndRecord,
    type TiRecord,
    type TiSequenceItem,
    type TiSide,
    type TiTestItem,
    type TiTrialRecord
} from "../src/lib/tasks/transitiveInferenceLogic"
import { TI_ENDPOINT_PAIRS, TI_INNER_PAIRS, TI_NAMES, TI_NEIGHBOUR_PAIRS, TI_PRACTICE_JA, tiPairById, tiPracticeFor } from "../src/lib/tasks/transitiveInferenceMaterials"

// --- helpers ----------------------------------------------------------------------------

const ORDER = ["Pali", "Naro", "Sefi", "Tumo", "Loda", "Veku"]

function end(overrides: Partial<TiEndRecord> = {}): TiEndRecord {
    return {
        kind: "end",
        materialVersion: "transitive-six-en-v1",
        uiLanguage: "en",
        rankOrder: [...ORDER],
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptReason: null,
        interruptPhase: null,
        interruptions: 0,
        repeat: false,
        reloadRestart: false,
        durationSec: 360,
        ...overrides
    }
}

function trial(phase: TiTrialRecord["phase"], block: number, position: number, item: TiSequenceItem, answer: "correct" | "wrong" | "timeout" | "voided", rtMs = 900): TiTrialRecord {
    const other: TiSide = item.higherSide === "L" ? "R" : "L"
    return {
        kind: "trial",
        phase,
        isPractice: phase === "practice",
        block,
        position,
        pair: item.pair,
        higherSide: item.higherSide,
        outcome: answer === "timeout" ? "timeout" : answer === "voided" ? "voided" : "answer",
        response: answer === "correct" ? item.higherSide : answer === "wrong" ? other : null,
        correct: answer === "voided" ? null : answer === "correct",
        rtMs: answer === "correct" || answer === "wrong" ? rtMs : null,
        inputMethod: answer === "correct" || answer === "wrong" ? "key" : null,
        voidReason: answer === "voided" ? "hidden" : null,
        earlyPresses: 0
    }
}

// a learning block with the given correct answers per pair (AB..EF, of 4)
function learningBlock(block: number, perPair: number[], seed = block): TiTrialRecord[] {
    const order = buildLearningBlock(seededRandom(seed))
    const used = TI_NEIGHBOUR_PAIRS.map(() => 0)
    return order.map((item, index) => {
        const pairIndex = TI_NEIGHBOUR_PAIRS.findIndex((pair) => pair.id === item.pair)
        const correct = used[pairIndex] < perPair[pairIndex]
        used[pairIndex] += 1
        return trial("learning", block, index + 1, item, correct ? "correct" : "wrong")
    })
}

// the test with an answer rule per question (default: everything correct)
function testTrials(answerOf: (item: TiTestItem, place: number) => "correct" | "wrong" | "timeout" | "voided" = () => "correct", rtOf: (item: TiTestItem) => number = () => 900, seed = 9): TiTrialRecord[] {
    const { half1, half2 } = buildTestHalves(seededRandom(seed))
    return [...half1, ...half2].map((item, index) => {
        const position = index < TI_STRUCTURE.HALF_TRIALS ? index + 1 : index - TI_STRUCTURE.HALF_TRIALS + 1
        return trial("test", item.half, position, item, answerOf(item, index + 1), rtOf(item))
    })
}

const PERFECT = [4, 4, 4, 4, 4]

function completeRun(options: { blocks?: number[][]; test?: TiTrialRecord[]; end?: Partial<TiEndRecord> } = {}): TiRecord[] {
    const blocks = options.blocks ?? [PERFECT, PERFECT]
    return [
        ...buildPracticeOrder(seededRandom(1)).map((item, index) => trial("practice", 0, index + 1, item, "correct")),
        ...blocks.flatMap((perPair, index) => learningBlock(index + 1, perPair)),
        ...(options.test ?? testTrials()),
        end(options.end)
    ]
}

function summaryOf(records: TiRecord[]): Record<string, unknown> {
    return computeTransitiveInferenceSummary(records) as unknown as Record<string, unknown>
}

// --- the ranking --------------------------------------------------------------------------

test("the rank draw: a permutation of the six names, every name equally often at rank A", () => {
    const random = seededRandom(3)
    const atA = new Map<string, number>()
    const draws = 6000
    for (let index = 0; index < draws; index++) {
        const order = drawRankOrder(random)
        assert.ok(isRankOrder(order))
        atA.set(order[0], (atA.get(order[0]) ?? 0) + 1)
    }
    for (const name of TI_NAMES) {
        const share = (atA.get(name) ?? 0) / draws
        assert.ok(Math.abs(share - 1 / 6) < 0.025, `${name} ${share}`)
    }
    assert.deepEqual(parseRankOrder(formatRankOrder(ORDER)), ORDER)
    assert.equal(parseRankOrder("Pali>Naro>Sefi>Tumo>Loda"), null)
    assert.equal(parseRankOrder("Pali>Pali>Sefi>Tumo>Loda>Veku"), null)
    assert.equal(isRankOrder(["Zavi", "Naro", "Sefi", "Tumo", "Loda", "Veku"]), false)
    // the pair's names follow the ranks; the practice pair is Zavi over Meko
    assert.deepEqual(namesOfPair(ORDER, "BD"), { higher: "Naro", lower: "Tumo" })
    assert.deepEqual(namesOfPair(ORDER, "AF"), { higher: "Pali", lower: "Veku" })
    assert.deepEqual(namesOfPair(ORDER, "ZM"), { higher: "Zavi", lower: "Meko" })
    // Japanese pages: Mupe for the lower practice name, every other language keeps Meko
    assert.deepEqual(namesOfPair(ORDER, "ZM", tiPracticeFor("ja")), { higher: "Zavi", lower: "Mupe" })
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "zh-CN"]) {
        assert.deepEqual(namesOfPair(ORDER, "ZM", tiPracticeFor(locale)), { higher: "Zavi", lower: "Meko" })
    }
    assert.deepEqual(namesOfPair(ORDER, "BD", tiPracticeFor("ja")), { higher: "Naro", lower: "Tumo" })
    assert.equal((TI_NAMES as readonly string[]).includes(TI_PRACTICE_JA.lower), false)
})

test("the pairs: five trained neighbours, three inner pairs without an endpoint, seven endpoint pairs", () => {
    assert.deepEqual(TI_NEIGHBOUR_PAIRS.map((pair) => pair.id), ["AB", "BC", "CD", "DE", "EF"])
    assert.ok(TI_NEIGHBOUR_PAIRS.every((pair) => pair.distance === 1))
    assert.deepEqual(TI_INNER_PAIRS.map((pair) => [pair.id, pair.distance]), [["BD", 2], ["BE", 3], ["CE", 2]])
    assert.ok(TI_INNER_PAIRS.every((pair) => pair.higher !== "A" && pair.lower !== "F"))
    assert.deepEqual(TI_ENDPOINT_PAIRS.map((pair) => pair.id), ["AC", "AD", "AE", "AF", "BF", "CF", "DF"])
    assert.ok(TI_ENDPOINT_PAIRS.every((pair) => pair.higher === "A" || pair.lower === "F"))
})

// --- the orders ----------------------------------------------------------------------------

test("the practice: Zavi twice on the left and twice on the right", () => {
    for (let seed = 1; seed < 200; seed++) {
        const order = buildPracticeOrder(seededRandom(seed))
        assert.equal(order.length, 4)
        assert.ok(order.every((item) => item.pair === "ZM"))
        assert.equal(order.filter((item) => item.higherSide === "L").length, 2)
    }
})

test("learning blocks over many seeds: 20 questions, each pair 4 times (2 left, 2 right), no pair twice in a row, at most 3 equal sides, across the block boundaries too", () => {
    for (let seed = 1; seed <= 2500; seed++) {
        const random = seededRandom(seed)
        const blocks: TiSequenceItem[][] = []
        for (let block = 0; block < 4; block++) blocks.push(buildLearningBlock(random, blocks.flat()))
        for (const order of blocks) {
            assert.equal(order.length, TI_STRUCTURE.BLOCK_TRIALS)
            for (const pair of TI_NEIGHBOUR_PAIRS) {
                const items = order.filter((item) => item.pair === pair.id)
                assert.equal(items.length, 4)
                assert.equal(items.filter((item) => item.higherSide === "L").length, 2)
            }
        }
        const all = blocks.flat()
        for (let index = 1; index < all.length; index++) assert.notEqual(all[index].pair, all[index - 1].pair, `seed ${seed} at ${index}`)
        assert.ok(longestRun(all, (item) => item.higherSide) <= TI_STRUCTURE.MAX_SIDE_RUN, `seed ${seed}`)
    }
    // a new order for every block
    const random = seededRandom(42)
    const first = buildLearningBlock(random)
    const second = buildLearningBlock(random, first)
    assert.notDeepEqual(first, second)
})

test("the test over many seeds: 24 inner (8 each), 10 neighbour and 14 endpoint questions; each half 4 per inner pair (2 left, 2 right) and every other pair once, 6 left / 6 right in half 1, reversed in half 2; the rules hold across the halfway point", () => {
    for (let seed = 1; seed <= 2500; seed++) {
        const { half1, half2 } = buildTestHalves(seededRandom(seed))
        assert.equal(half1.length, 24)
        assert.equal(half2.length, 24)
        const all = [...half1, ...half2]
        assert.equal(all.filter((item) => item.type === "inner").length, 24)
        assert.equal(all.filter((item) => item.type === "neighbour").length, 10)
        assert.equal(all.filter((item) => item.type === "endpoint").length, 14)
        for (const half of [half1, half2]) {
            for (const pair of TI_INNER_PAIRS) {
                const items = half.filter((item) => item.pair === pair.id)
                assert.equal(items.length, 4)
                assert.equal(items.filter((item) => item.higherSide === "L").length, 2)
            }
            for (const pair of [...TI_NEIGHBOUR_PAIRS, ...TI_ENDPOINT_PAIRS]) assert.equal(half.filter((item) => item.pair === pair.id).length, 1)
            // each half is side-balanced
            assert.equal(half.filter((item) => item.higherSide === "L").length, 12)
        }
        const others1 = half1.filter((item) => item.type !== "inner")
        assert.equal(others1.filter((item) => item.higherSide === "L").length, 6)
        for (const item of others1) {
            const second = half2.find((entry) => entry.pair === item.pair)!
            assert.notEqual(second.higherSide, item.higherSide)
        }
        // every pair balanced over the whole test
        for (const pair of [...TI_INNER_PAIRS, ...TI_NEIGHBOUR_PAIRS, ...TI_ENDPOINT_PAIRS]) {
            const items = all.filter((item) => item.pair === pair.id)
            assert.equal(items.filter((item) => item.higherSide === "L").length * 2, items.length)
        }
        for (let index = 1; index < all.length; index++) assert.notEqual(all[index].pair, all[index - 1].pair, `seed ${seed} at ${index}`)
        assert.ok(longestRun(all, (item) => item.higherSide) <= TI_STRUCTURE.MAX_SIDE_RUN, `seed ${seed}`)
        const first = firstPositionsOf(all)
        for (const pair of TI_INNER_PAIRS) {
            const position = first[pair.id] as number
            assert.equal(all[position - 1].pair, pair.id)
            assert.ok(all.slice(0, position - 1).every((item) => item.pair !== pair.id))
        }
    }
})

// --- the criterion ---------------------------------------------------------------------------

test("the specification's criterion examples", () => {
    // two consecutive blocks with 18/20 and every pair at least 3/4 end learning after block 2
    const eighteen = [4, 4, 4, 3, 3]
    const two = criterionAfter([scoreLearningBlock(1, learningBlock(1, eighteen)), scoreLearningBlock(2, learningBlock(2, eighteen))])
    assert.deepEqual(two, { reached: true, block: 2, ended: true })
    // 19/20 after a 16/20 block does not
    const sixteen = [4, 4, 3, 3, 2]
    const nineteen = [4, 4, 4, 4, 3]
    assert.equal(criterionAfter([scoreLearningBlock(1, learningBlock(1, sixteen)), scoreLearningBlock(2, learningBlock(2, nineteen))]).reached, false)
    // a 17/20 block with one pair at 2/4 does not meet it
    const seventeenWithTwo = [4, 4, 4, 3, 2]
    assert.equal(seventeenWithTwo.reduce((a, b) => a + b, 0), 17)
    assert.equal(blockMeetsCriterion(scoreLearningBlock(1, learningBlock(1, seventeenWithTwo))), false)
    assert.equal(blockMeetsCriterion(scoreLearningBlock(1, learningBlock(1, [4, 4, 3, 3, 3]))), true)
    // the window slides: blocks 2 and 3 end learning after block 3
    const slid = criterionAfter([sixteen, nineteen, eighteen].map((perPair, index) => scoreLearningBlock(index + 1, learningBlock(index + 1, perPair))))
    assert.deepEqual(slid, { reached: true, block: 3, ended: true })
    // at most four blocks
    const never = criterionAfter([sixteen, sixteen, sixteen, sixteen].map((perPair, index) => scoreLearningBlock(index + 1, learningBlock(index + 1, perPair))))
    assert.deepEqual(never, { reached: false, block: null, ended: true })
    assert.equal(criterionAfter([sixteen, sixteen, sixteen].map((perPair, index) => scoreLearningBlock(index + 1, learningBlock(index + 1, perPair)))).ended, false)
    // an incomplete block never counts
    assert.equal(blockMeetsCriterion(scoreLearningBlock(1, learningBlock(1, PERFECT).slice(0, 19))), false)
})

test("timeouts and voided questions count as not correct for the criterion", () => {
    const records = learningBlock(1, PERFECT).map((record, index) => (index < 2 ? { ...record, outcome: "timeout" as const, response: null, correct: false, rtMs: null } : index === 2 ? { ...record, outcome: "voided" as const, response: null, correct: null, rtMs: null } : record))
    const score = scoreLearningBlock(1, records)
    assert.equal(score.correct, 17)
    // the timeouts and the voided question may fall on one pair: the rule per pair decides then
    assert.equal(blockMeetsCriterion(score), score.pairCorrect.every((count) => count >= 3))
})

// --- the summary ---------------------------------------------------------------------------------

test("the summary of a complete run: the criterion, the blocks, innerPct of the three pair rates with timeouts in the denominator, controls apart", () => {
    // BD: 6 of 8 correct (2 timeouts), BE: 8 of 8, CE: 7 of 8 (1 wrong)
    const counters: Record<string, number> = {}
    const test = testTrials((item) => {
        counters[item.pair] = (counters[item.pair] ?? 0) + 1
        if (item.pair === "BD" && counters[item.pair] <= 2) return "timeout"
        if (item.pair === "CE" && counters[item.pair] === 1) return "wrong"
        // endpoint pairs: every first one wrong
        if (item.type === "endpoint" && counters[item.pair] === 1) return "wrong"
        return "correct"
    })
    const summary = summaryOf(completeRun({ blocks: [[3, 3, 3, 4, 4], PERFECT, PERFECT], test }))
    assert.equal(summary.blocksCompleted, 3)
    assert.equal(summary.blockCorrect, "17|20|20")
    assert.equal(summary.blockPairCorrect, "3,3,3,4,4|4,4,4,4,4|4,4,4,4,4")
    assert.equal(summary.criterionReached, true)
    assert.equal(summary.criterionBlock, 2)
    assert.equal(summary.learningComplete, true)
    assert.equal(summary.innerBDPct, 75)
    assert.equal(summary.innerBEPct, 100)
    assert.equal(summary.innerCEPct, 87.5)
    assert.equal(summary.innerPct, 87.5)
    assert.equal(summary.neighbourPct, 100)
    assert.equal(summary.endpointPct, 50)
    assert.equal(summary.testTimeouts, 2)
    assert.equal(summary.testValid, true)
    assert.equal(summary.testComplete, true)
    // BE minus the mean of BD and CE
    assert.equal(summary.distanceAccDelta, 18.8)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.rankOrder, "Pali>Naro>Sefi>Tumo>Loda>Veku")
    assert.equal(summary.materialVersion, "transitive-six-en-v1")
    assert.equal(summary.practiced, true)
    assert.equal(summary.practiceCorrect, 4)
})

test("changing an endpoint or neighbour answer leaves innerPct unchanged; the first encounter counts first occurrences only", () => {
    const base = summaryOf(completeRun())
    const changed = summaryOf(completeRun({ test: testTrials((item) => (item.type === "inner" ? "correct" : "wrong")) }))
    assert.equal(base.innerPct, 100)
    assert.equal(changed.innerPct, 100)
    assert.equal(changed.neighbourPct, 0)
    assert.equal(changed.endpointPct, 0)
    // the first BD and the first CE wrong, the later ones correct: 1 of 3
    const seen = new Set<string>()
    const firstWrong = summaryOf(completeRun({
        test: testTrials((item) => {
            const first = !seen.has(item.pair)
            seen.add(item.pair)
            return first && (item.pair === "BD" || item.pair === "CE") ? "wrong" : "correct"
        })
    }))
    assert.equal(firstWrong.firstEncounterCorrect, 1)
    assert.equal(firstWrong.innerBDPct, 87.5)
    // the places of the first encounters
    const { half1, half2 } = buildTestHalves(seededRandom(9))
    const places = firstPositionsOf([...half1, ...half2])
    assert.equal(firstWrong.firstPositions, `BD:${places.BD}|BE:${places.BE}|CE:${places.CE}`)
})

test("the time comparison: medians of the correct answers, null unless every inner pair has at least 4 correct", () => {
    const rt = (item: TiTestItem) => (item.pair === "BE" ? 800 : item.pair === "BD" ? 1000 : item.pair === "CE" ? 1100 : 700)
    const summary = summaryOf(completeRun({ test: testTrials(() => "correct", rt) }))
    assert.equal(summary.rtBDMedian, 1000)
    assert.equal(summary.rtCEMedian, 1100)
    assert.equal(summary.rtBEMedian, 800)
    assert.equal(summary.rtDist2, 1050)
    assert.equal(summary.rtDist3, 800)
    assert.equal(summary.rtDistanceAdvantage, 250)
    assert.equal(summary.rtEligible, true)
    // BE with only 3 correct: no time comparison
    let be = 0
    const few = summaryOf(completeRun({ test: testTrials((item) => (item.pair === "BE" && ++be > 3 ? "wrong" : "correct"), rt) }))
    assert.equal(few.rtEligible, false)
    assert.equal(few.rtDist2, null)
    assert.equal(few.rtDist3, null)
    assert.equal(few.rtDistanceAdvantage, null)
    assert.equal(few.rtBEMedian, 800)
})

test("9 test timeouts keep the test values in the class; 10 make them individual only, the learning statistics keep the person", () => {
    const withTimeouts = (count: number) => {
        let given = 0
        return summaryOf(completeRun({ test: testTrials((item) => (item.type === "endpoint" && given++ < count ? "timeout" : "correct")) }))
    }
    const nine = withTimeouts(9)
    assert.equal(nine.testTimeouts, 9)
    assert.equal(nine.testValid, true)
    assert.equal(taskDefinitions.transitive_inference.distribution.getValue(nine), 100)
    const ten = withTimeouts(10)
    assert.equal(ten.testTimeouts, 10)
    assert.equal(ten.testValid, false)
    assert.equal(ten.qualityExclude, false)
    assert.equal(ten.criterionReached, true)
    // the values stay for the person
    assert.equal(ten.innerPct, 100)
    assert.equal(taskDefinitions.transitive_inference.distribution.getValue(ten), null)
    assert.equal(TI_THRESHOLDS.MAX_TEST_TIMEOUTS, 9)
})

test("aborted, interrupted and repeated runs: no transfer value after an end, every one out of the class figures", () => {
    const aborted = summaryOf([...completeRun({ blocks: [PERFECT] }).filter((record) => record.kind !== "end" && (record as TiTrialRecord).phase !== "test"), end({ aborted: true, abortPhase: "learning" })])
    assert.equal(aborted.aborted, true)
    assert.equal(aborted.abortPhase, "learning")
    assert.equal(aborted.innerPct, null)
    assert.equal(aborted.criterionReached, null)
    assert.equal(aborted.learningComplete, false)
    assert.equal(aborted.blocksCompleted, 1)
    assert.equal(aborted.qualityExclude, true)
    // an end during the test: the criterion is known, still no transfer value
    const abortedInTest = summaryOf([...completeRun().filter((record) => record.kind !== "end").slice(0, -10), end({ aborted: true, abortPhase: "test" })])
    assert.equal(abortedInTest.criterionReached, true)
    assert.equal(abortedInTest.testComplete, false)
    assert.equal(abortedInTest.innerPct, null)
    const interrupted = summaryOf(completeRun({ test: testTrials((_, place) => (place === 5 ? "voided" : "correct")), end: { interrupted: true, interruptReason: "hidden", interruptPhase: "test", interruptions: 1 } }))
    assert.equal(interrupted.interrupted, true)
    assert.equal(interrupted.interruptReason, "hidden")
    assert.equal(interrupted.testVoided, 1)
    assert.equal(interrupted.testComplete, true)
    assert.equal(interrupted.qualityExclude, true)
    const repeat = summaryOf(completeRun({ end: { repeat: true, reloadRestart: true } }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.reloadRestart, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(taskDefinitions.transitive_inference.distribution.getValue(repeat), null)
    // never a field the generic timeout rule would read
    for (const summary of [aborted, interrupted, repeat]) assert.equal(summary.timeoutRate, 0)
})

test("the trial strings: encoded per block and half, decoded back; the longest run passes the ingest shape rules", () => {
    const records = completeRun({ blocks: [[3, 3, 3, 3, 3], [3, 3, 3, 3, 3], [3, 3, 3, 3, 3], [3, 3, 3, 3, 3]], test: testTrials((_, place) => (place % 3 === 0 ? "timeout" : "wrong"), () => 3999) })
    const summary = summaryOf(records)
    assert.equal(summary.blocksCompleted, 4)
    assert.equal(summary.criterionReached, false)
    for (const key of ["trialsPractice", "trialsLearn1", "trialsLearn2", "trialsLearn3", "trialsLearn4", "trialsTestH1", "trialsTestH2"]) {
        assert.equal(typeof summary[key], "string", key)
        assert.ok((summary[key] as string).length <= 400, `${key} ${(summary[key] as string).length}`)
    }
    assert.ok(Object.keys(summary).length <= 60, `${Object.keys(summary).length} keys`)
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c1", summaryId: "s1", taskName: "transitive_inference", taskVersion: "1.0",
        summary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 128, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-15T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    // decoding gives the questions back in their order
    const learn = decodeTiTrials(summary.trialsLearn1)
    assert.equal(learn.length, 20)
    const firstLearning = records.find((record): record is TiTrialRecord => record.kind === "trial" && record.phase === "learning")!
    assert.equal(learn[0].pair, firstLearning.pair)
    assert.equal(learn[0].higherSide, firstLearning.higherSide)
    const testHalf = decodeTiTrials(summary.trialsTestH1)
    assert.equal(testHalf.length, 24)
    assert.ok(testHalf.every((item) => item.type !== null))
    // single questions
    const item = { pair: "BD", higherSide: "L" as const }
    assert.equal(encodeTestTrial(trial("test", 1, 1, item, "correct", 1034)), "BD:i:L:L:1:1034")
    assert.equal(encodeTestTrial(trial("test", 1, 1, item, "timeout")), "BD:i:L:-:0:-")
    assert.equal(encodeTestTrial(trial("test", 1, 1, item, "voided")), "BD:i:L:x:x:-")
    assert.equal(encodeLearningTrial(trial("learning", 1, 1, { pair: "AB", higherSide: "R" }, "wrong", 812)), "AB:R:L:0:812")
    assert.deepEqual(decodeTiTrials("AB:R:L:0:812|BD:i:L:-:0:-"), [
        { pair: "AB", type: null, higherSide: "R", outcome: "answer", response: "L", correct: false, rtMs: 812 },
        { pair: "BD", type: "inner", higherSide: "L", outcome: "timeout", response: null, correct: false, rtMs: null }
    ])
    // no rank letter A-F in a rendered string of the runner: the cards show names only
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/transitive_inference.tsx"), "utf8")
    assert.ok(!/>\s*[A-F]{2}\s*</.test(runner))
})

test("the rank mapping stays the same in every question: the records carry ranks, the end the names", () => {
    const records = simulateTiRecords(seededRandom(11), drawTiSimulationProfile(seededRandom(12)), { rankOrder: ORDER })
    const summary = summaryOf(records)
    assert.equal(summary.rankOrder, formatRankOrder(ORDER))
    for (const record of records) {
        if (record.kind !== "trial" || record.phase === "practice") continue
        assert.ok(tiPairById(record.pair), record.pair)
    }
})

// the tab's sessionStorage in a test
class MemoryStore {
    private readonly entries = new Map<string, string>()
    get length(): number {
        return this.entries.size
    }
    key(index: number): string | null {
        return [...this.entries.keys()][index] ?? null
    }
    getItem(key: string): string | null {
        return this.entries.get(key) ?? null
    }
    setItem(key: string, value: string): void {
        this.entries.set(key, String(value))
    }
    removeItem(key: string): void {
        this.entries.delete(key)
    }
}

test("the run kept in the tab: keyed by the session run (a reset or another session starts clean), on /try by the page", () => {
    const sessionA1 = { kind: "session", sessionCode: "ABC123", runId: "r1" } as const
    const sessionA2 = { kind: "session", sessionCode: "ABC123", runId: "r2" } as const
    const sessionB1 = { kind: "session", sessionCode: "XYZ789", runId: "r1" } as const
    // the session page's path is the same in every session: the key is the run context
    const keyA1 = tiRunStorageKey(sessionA1, "/en/task")
    const keyA2 = tiRunStorageKey(sessionA2, "/en/task")
    const keyB1 = tiRunStorageKey(sessionB1, "/en/task")
    assert.equal(keyA1, `${TI_RUN_STORAGE_PREFIX}session:ABC123:r1`)
    assert.equal(tiRunStorageKey({ ...sessionA1, testLane: true }, "/en/task"), `${TI_RUN_STORAGE_PREFIX}session:ABC123:r1:test`)
    assert.equal(tiRunStorageKey({ kind: "session", sessionCode: "ABC123" }, "/en/task"), `${TI_RUN_STORAGE_PREFIX}session:ABC123:-`)
    assert.equal(tiRunStorageKey({ kind: "try" }, "/en/try/transitive_inference"), `${TI_RUN_STORAGE_PREFIX}path:/en/try/transitive_inference`)
    assert.equal(tiRunStorageKey(undefined, "/de/try/transitive_inference"), `${TI_RUN_STORAGE_PREFIX}path:/de/try/transitive_inference`)
    assert.equal(new Set([keyA1, keyA2, keyB1]).size, 3)

    const store = new MemoryStore()
    let draws = 0
    const draw = () => {
        draws += 1
        return drawRankOrder(seededRandom(draws))
    }
    // the first start: a draw, stored, the learning not begun
    const first = tiLoadRun(store, keyA1, draw)
    assert.equal(first.reloadRestart, false)
    assert.deepEqual(parseTiStoredRun(store.getItem(keyA1)), { order: first.order, started: false })
    // a reload before the learning: the same ranking, no restart
    assert.deepEqual(tiLoadRun(store, keyA1, draw), { order: first.order, reloadRestart: false })
    // the learning began; a reload: the same ranking, a restart
    tiWriteRun(store, keyA1, { order: first.order, started: true })
    assert.deepEqual(tiLoadRun(store, keyA1, draw), { order: first.order, reloadRestart: true })
    assert.equal(draws, 1)
    // a reset of the session (a new run) and another session in the same tab: clean starts with a new draw
    assert.equal(tiLoadRun(store, keyA2, draw).reloadRestart, false)
    assert.equal(draws, 2)
    // the entry of the earlier run is gone
    assert.equal(store.getItem(keyA1), null)
    assert.equal(store.length, 1)
    assert.equal(tiLoadRun(store, keyB1, draw).reloadRestart, false)
    assert.equal(draws, 3)
    // the end of a run clears its entry: the next start draws again
    tiClearRun(store, keyB1)
    assert.equal(tiLoadRun(store, keyB1, draw).reloadRestart, false)
    assert.equal(draws, 4)
    // a broken or foreign entry is ignored
    store.setItem(keyA1, "{not json")
    assert.equal(tiLoadRun(store, keyA1, draw).reloadRestart, false)
    store.setItem(keyA1, JSON.stringify({ order: ["Naro", "Veku"], started: true }))
    assert.equal(tiLoadRun(store, keyA1, draw).reloadRestart, false)
    // blocked storage: the ranking lives in memory only
    const fail = (): never => {
        throw new Error("blocked")
    }
    const blocked = { get length(): number { return fail() }, key: fail, getItem: fail, setItem: fail, removeItem: fail }
    assert.equal(isRankOrder(tiLoadRun(blocked, keyA1, draw).order), true)
    assert.equal(tiLoadRun(null, keyA1, draw).reloadRestart, false)

    // prior exposure: a restart or the marker in a session; /try has no class and no flag
    assert.equal(tiIsRepeat(sessionA1, false, true), true)
    assert.equal(tiIsRepeat(sessionA1, true, false), true)
    assert.equal(tiIsRepeat(sessionA1, false, false), false)
    assert.equal(tiIsRepeat({ kind: "try" }, false, true), false)
    assert.equal(tiIsRepeat(undefined, true, true), false)
})

// --- the class --------------------------------------------------------------------------------

function person(level: "reached" | "notReached", innerPct: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
    return {
        criterionReached: level === "reached",
        criterionBlock: level === "reached" ? 2 : null,
        learningComplete: true,
        blocksCompleted: level === "reached" ? 2 : 4,
        testComplete: true,
        testValid: true,
        testTimeouts: 1,
        innerPct,
        innerBDPct: innerPct,
        innerCEPct: innerPct,
        innerBEPct: Math.min(100, innerPct + 5),
        neighbourPct: 90,
        endpointPct: 95,
        firstEncounterCorrect: 2,
        rtEligible: true,
        rtDist2: 1100,
        rtDist3: 1000,
        rtDistanceAdvantage: 100,
        qualityExclude: false,
        repeat: false,
        aborted: false,
        interrupted: false,
        durationSec: 400,
        ...extra
    }
}

test("the presenter: two descriptive groups with dots, mean and t-interval, the 50 % line, the criterion share; the hero counts the criterion group only", () => {
    const summaries = [
        ...[90, 80, 70, 85, 75, 95].map((value) => person("reached", value)),
        ...[50, 60, 55].map((value) => person("notReached", value))
    ]
    const excluded = [
        { ...person("reached", 100), aborted: true, qualityExclude: true, testComplete: false, innerPct: null },
        { ...person("reached", 100), interrupted: true, qualityExclude: true },
        { ...person("reached", 100), repeat: true, qualityExclude: true }
    ]
    const presenter = buildInstructorPresenterData("transitive_inference", summaries, {}, excluded) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.hero.metric?.mean, 82.5)
    const subgroups = presenter.subgroups!
    assert.deepEqual(subgroups.levels.map((level) => level.id), ["reached", "notReached"])
    const [reached, notReached] = subgroups.levels
    assert.equal(reached.metric?.mean, 82.5)
    assert.equal(reached.values.length, 6)
    assert.ok((reached.metric?.ciLow ?? 0) < 82.5 && (reached.metric?.ciHigh ?? 0) > 82.5)
    assert.equal(reached.smallGroup, false)
    assert.equal(notReached.metric?.mean, 55)
    assert.equal(notReached.smallGroup, true)
    assert.equal(subgroups.reference?.value, 50)
    assert.equal(subgroups.share?.count, 6)
    assert.equal(subgroups.share?.of, 9)
    assert.ok((subgroups.share?.metric?.ciLow ?? 0) > 0 && (subgroups.share?.metric?.ciHigh ?? 100) < 100)
    assert.deepEqual(subgroups.counts?.map((item) => [item.id, item.count]), [["aborted", 1], ["interrupted", 1], ["priorExposure", 1]])
    // no difference between the groups anywhere
    assert.equal(JSON.stringify(subgroups).includes("difference"), false)
    // the further figures: pair kinds per group, the criterion group's distance and time, the other group's behind a disclosure
    const ids = (presenter.supplementary ?? []).map((item) => item.id)
    assert.deepEqual(ids, ["pairTypes", "distanceReached", "rtReached", "distanceNotReached", "rtNotReached"])
    const rt = presenter.supplementary!.find((item) => item.id === "rtReached")!
    assert.equal(rt.difference?.metric?.mean, 100)
    assert.equal(presenter.supplementary!.find((item) => item.id === "distanceNotReached")?.disclosure?.id, "notReached")
    const pairTypes = presenter.supplementary!.find((item) => item.id === "pairTypes")!
    assert.equal(pairTypes.plot.groups?.length, 2)
    assert.equal(pairTypes.plot.series.find((item) => item.id === "rInner")?.metric?.count, 6)
    assert.equal(pairTypes.plot.series.find((item) => item.id === "nInner")?.metric?.count, 3)
    // the methods block
    const row = (id: string) => presenter.methods!.rows.find((item) => item.id === id)!.amount
    assert.equal(row("completed"), 9)
    assert.equal(row("reached"), 6)
    assert.equal(row("share"), 66.7)
    assert.equal(row("blocksNeeded"), 2)
    // a publication keeps the means, never the dots
    const stripped = stripPresenterIndividuals(presenter)
    assert.ok(stripped.subgroups!.levels.every((level) => level.values.length === 0))
    assert.equal(stripped.subgroups!.levels[0].metric?.mean, 82.5)
})

test("the empty states: no completed run, nobody with the criterion (the rest stays visible), no time comparison, small groups", () => {
    // only an aborted run: the specification's "no completed runs"
    const none = buildInstructorPresenterData("transitive_inference", [], {}, [{ ...person("reached", 100), aborted: true, qualityExclude: true }]) as InstructorPresenterSnapshot
    assert.equal(none.emptyKey, "pages.instructorSession.results.presenter.emptyStates.transitive_inference")
    // nobody reached the criterion: the subgroups stay, the reached group says so
    const noLearner = buildInstructorPresenterData("transitive_inference", [person("notReached", 55), person("notReached", 60)]) as InstructorPresenterSnapshot
    assert.ok(noLearner)
    assert.equal(noLearner.emptyKey, undefined)
    assert.equal(noLearner.hero.metric, null)
    assert.equal(noLearner.subgroups!.levels[0].persons, 0)
    assert.equal(noLearner.subgroups!.levels[0].emptyKey, "pages.instructorSession.results.presenter.emptyStates.transitive_inference_noLearner")
    assert.equal(noLearner.subgroups!.levels[1].metric?.count, 2)
    assert.ok((noLearner.supplementary ?? []).some((item) => item.id === "pairTypes"))
    // learners without the time comparison: the figure's own sentence
    const noRt = buildInstructorPresenterData("transitive_inference", [person("reached", 80, { rtEligible: false, rtDist2: null, rtDist3: null, rtDistanceAdvantage: null })]) as InstructorPresenterSnapshot
    const rt = noRt.supplementary!.find((item) => item.id === "rtReached")!
    assert.equal(rt.count, 0)
    assert.equal(rt.emptyKey, "pages.instructorSession.results.presenter.emptyStates.transitive_inference_rt")
    // a group of one to four: the small-group sentence
    assert.equal(noRt.subgroups!.levels[0].smallGroup, true)
    assert.equal(noRt.subgroups!.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.transitive_inference")
    // more than 9 timeouts: in the learning share, not in the figure
    const tooMany = buildInstructorPresenterData("transitive_inference", [person("reached", 80), person("reached", 70, { testValid: false, testTimeouts: 12 })]) as InstructorPresenterSnapshot
    assert.equal(tooMany.subgroups!.levels[0].persons, 2)
    assert.equal(tooMany.subgroups!.levels[0].metric?.count, 1)
    assert.equal(tooMany.subgroups!.levels[0].withoutValue, 1)
    assert.equal(tooMany.subgroups!.share?.of, 2)
    const messages = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8"))
    const de = messages("de").pages.instructorSession.results.presenter
    assert.equal(de.emptyStates.transitive_inference, "Noch keine abgeschlossenen Durchläufe.")
    assert.equal(de.emptyStates.transitive_inference_noLearner, "Bisher hat niemand das Lernkriterium erreicht. Für die Hauptauswertung fehlen ausreichend gelernte Rangfolgen.")
    assert.equal(de.emptyStates.transitive_inference_rt, "Für den Zeitvergleich fehlen genügend richtige Antworten in allen drei inneren Paaren.")
    assert.equal(de.smallGroupNotes.transitive_inference, "Sehr kleine Gruppe – der Mittelwert ist entsprechend unsicher.")
})

test("by device: five students with the criterion per device class are needed", () => {
    const group = (reached: number, notReached: number) => buildInstructorPresenterData("transitive_inference", [
        ...Array.from({ length: reached }, () => person("reached", 80)),
        ...Array.from({ length: notReached }, () => person("notReached", 55))
    ])
    const ok = evaluateDeviceSplit({ counts: { laptop: 7, phone: 6, tablet: 0, unknown: 0 }, laptop: { count: 7, presenter: group(5, 2), groups: null }, phone: { count: 6, presenter: group(5, 1), groups: null } })
    assert.equal(ok.available, true)
    // many students on the phones, but only four with the criterion
    const few = evaluateDeviceSplit({ counts: { laptop: 7, phone: 9, tablet: 0, unknown: 0 }, laptop: { count: 7, presenter: group(5, 2), groups: null }, phone: { count: 9, presenter: group(4, 5), groups: null } })
    assert.equal(few.available, false)
    assert.equal(taskDefinitions.transitive_inference.deviceSplitUnavailableKey, "pages.instructorSession.devices.taskRequirement.transitive_inference")
})

test("by device: the pair kinds apply the minimum to every criterion group (laptop: five with the criterion, one without)", () => {
    const column = (reached: number, notReached: number) => {
        const presenter = buildInstructorPresenterData("transitive_inference", [
            ...Array.from({ length: reached }, (_, index) => person("reached", 70 + index * 5)),
            ...Array.from({ length: notReached }, (_, index) => person("notReached", 50 + index * 5))
        ]) as InstructorPresenterSnapshot
        return { presenter, pairTypes: presenter.supplementary!.find((item) => item.id === "pairTypes")! }
    }
    const laptop = column(5, 1)
    assert.equal(laptop.pairTypes.count, 6)
    assert.deepEqual(laptop.pairTypes.groupCounts, [{ id: "reached", count: 5 }, { id: "notReached", count: 1 }])
    const shown = deviceColumnFigure(laptop.pairTypes, DEVICE_MIN_PER_GROUP)
    assert.equal(shown.tooFew, false)
    assert.deepEqual(shown.plot.series.map((series) => series.id), ["rNeighbour", "rInner", "rEndpoint"])
    assert.deepEqual(shown.plot.groups?.map((group) => group.id), ["reached"])
    assert.deepEqual(shown.hiddenGroups.map((group) => [group.id, group.count, group.labelKey]), [["notReached", 1, "pages.instructorSession.results.presenter.labels.tiNotReached"]])
    // never a series of one to four persons in the column
    assert.ok(shown.plot.series.every((series) => (series.metric?.count ?? 0) >= DEVICE_MIN_PER_GROUP))
    // the combined view keeps both groups
    assert.equal(laptop.pairTypes.plot.series.length, 6)
    // three and three: no group at the minimum, the explained empty state for the figure
    const small = column(3, 3)
    const smallColumn = deviceColumnFigure(small.pairTypes, DEVICE_MIN_PER_GROUP)
    assert.equal(smallColumn.tooFew, true)
    assert.deepEqual(smallColumn.hiddenGroups.map((group) => group.id), ["reached", "notReached"])
    // five and five: both groups drawn; five and nobody: the empty group stays as in the combined view
    assert.deepEqual(deviceColumnFigure(column(5, 5).pairTypes, DEVICE_MIN_PER_GROUP).hiddenGroups, [])
    const alone = deviceColumnFigure(column(5, 0).pairTypes, DEVICE_MIN_PER_GROUP)
    assert.equal(alone.tooFew, false)
    assert.equal(alone.plot.series.length, 6)
    // the figures of one group keep the rule for the whole figure
    assert.equal(deviceColumnFigure(laptop.presenter.supplementary!.find((item) => item.id === "distanceReached")!, DEVICE_MIN_PER_GROUP).tooFew, false)
    assert.equal(deviceColumnFigure(small.presenter.supplementary!.find((item) => item.id === "distanceReached")!, DEVICE_MIN_PER_GROUP).tooFew, true)
})

test("the review's texts: plural forms, the projector caption, the full names of the pair kinds", () => {
    const presenter = buildInstructorPresenterData("transitive_inference", [person("reached", 80), person("notReached", 55)]) as InstructorPresenterSnapshot
    assert.equal(presenter.subgroups?.captionKey, "pages.instructorSession.results.presenter.subgroupCaptions.transitive_inference")
    assert.equal(presenter.supplementary!.find((item) => item.id === "pairTypes")?.legendKey, "pages.instructorSession.results.presenter.supplementaryLegends.transitive_inference_pairTypes")
    const messages = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8"))
    const en = messages("en").pages.instructorSession
    const de = messages("de").pages.instructorSession
    assert.match(en.results.presenter.supplementaryDescriptions.transitive_inference_pairTypes, /\{count, plural, one \{# person\} other \{# persons\}\} with a valid test/)
    assert.match(de.results.presenter.supplementaryDescriptions.transitive_inference_pairTypes, /\{count, plural, one \{# Person\} other \{# Personen\}\} mit gültigem Test/)
    assert.match(en.results.presenter.supplementaryDescriptions.transitive_inference_distance, /\(\{count, plural, one \{# person\} other \{# persons\}\}\)/)
    assert.match(de.results.presenter.supplementaryDescriptions.transitive_inference_distance, /\(\{count, plural, one \{# Person\} other \{# Personen\}\}\)/)
    // the specification's names of the pair kinds
    assert.match(de.results.presenter.supplementaryLegends.transitive_inference_pairTypes, /gelernte Nachbarn.*ungeübte innere Paare.*ungeübte Endpunktpaare/)
    assert.match(en.results.presenter.supplementaryLegends.transitive_inference_pairTypes, /trained neighbours.*untrained inner pairs.*untrained endpoint pairs/)
    assert.match(de.results.presenter.subgroupCaptions.transitive_inference, /selbst gebildet.*erreichtem Kriterium.*kein Effekt/)
    assert.match(de.devices.tooFewGroup, /^\{group\}: weniger als \{min\} .*\(n = \{count\}\)\.$/)
})

test("the students' class card: one mean per group, under five persons none", () => {
    const presenter = buildInstructorPresenterData("transitive_inference", [
        ...[90, 80, 70, 85, 75].map((value) => person("reached", value)),
        ...[50, 60].map((value) => person("notReached", value))
    ]) as InstructorPresenterSnapshot
    const snapshot = buildSubgroupClassResultsSnapshot(presenter.subgroups!, 7)
    assert.equal(snapshot.groups?.descriptive, true)
    assert.deepEqual(snapshot.groups?.levels.map((level) => level.id), ["reached", "notReached"])
    assert.equal(snapshot.groups?.outcomes[0].values.reached.value, 80)
    assert.equal(snapshot.groups?.outcomes[0].values.notReached.value, null)
    assert.equal(snapshot.groups?.outcomes[0].values.notReached.count, 2)
    assert.equal(snapshot.median, null)
    assert.equal(snapshot.bins, null)
    assert.equal(tiCriterionLevel({ criterionReached: null }), null)
})

test("a simulated class: fresh complete runs, both criterion groups, consistent criterion and blocks", () => {
    const seedSummary = summaryOf(completeRun())
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "transitive_inference", taskVersion: "1.0",
        summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 88, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-15T10:00:00.000Z"
    }
    const random = seededRandom(77)
    const events = Array.from({ length: 40 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    let reached = 0
    let notReached = 0
    for (const event of events) {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.testComplete, true)
        assert.equal(summary.qualityExclude, false)
        assert.ok([2, 3, 4].includes(summary.blocksCompleted as number))
        if (summary.criterionReached === true) {
            reached++
            assert.equal(summary.criterionBlock, summary.blocksCompleted)
        } else {
            notReached++
            assert.equal(summary.blocksCompleted, 4)
        }
        for (const key of ["innerPct", "neighbourPct", "endpointPct", "learnAccPct"]) {
            const value = summary[key]
            assert.ok(typeof value === "number" && value >= 0 && value <= 100, `${key} ${value}`)
        }
        assert.equal(summary.timeoutRate, 0)
    }
    assert.ok(reached > 5 && notReached > 0, `${reached} / ${notReached}`)
    const presenter = buildInstructorPresenterData("transitive_inference", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 5)
    // the reconciler alone: a whole summary, the seed's language kept
    const fresh = reconcileSimulatedTransitiveInferenceSummary({}, { uiLanguage: "de" }, seededRandom(5))
    assert.equal(fresh.materialVersion, "transitive-six-de-v1")
})

// --- metadata, texts, duration ---------------------------------------------------------------------

test("the task: experimental, neutral student name, observed headline of the criterion group, the timings of the specification", () => {
    const definition = taskDefinitions.transitive_inference
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Discover a ranking")
    assert.equal(definition.instructorName, "Transitive inference: learning a hidden order")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.measure, "observed")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.assignmentFor, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.distribution.getValue(person("reached", 80)), 80)
    assert.equal(definition.distribution.getValue(person("notReached", 80)), null)
    assert.deepEqual([TI_TIMING.LEARN_FIXATION_MS, TI_TIMING.PAIR_LIMIT_MS, TI_TIMING.FEEDBACK_MS, TI_TIMING.LEARN_BLANK_MS], [400, 4000, 800, 300])
    assert.deepEqual([TI_TIMING.TEST_FIXATION_MS, TI_TIMING.TEST_BLANK_MS, TI_TIMING.ANSWER_DELAY_MS, TI_TIMING.BLOCK_NOTE_MS], [300, 300, 200, 3000])
    assert.deepEqual([TI_THRESHOLDS.CRITERION_BLOCK_CORRECT, TI_THRESHOLDS.CRITERION_PAIR_CORRECT, TI_THRESHOLDS.RT_MIN_CORRECT], [17, 3, 4])
    const library = taskLibraryInfo.transitive_inference
    assert.equal(library.categoryId, "judgement_decision")
    assert.equal(library.discussionQuestions?.length, 3)
})

test("the duration: the specification's span with its ceiling and the introduction (11½)", () => {
    assert.deepEqual(getTaskDurationRange("transitive_inference"), { min: 6, max: 9, slowMax: 11.5, note: "introExtra" })
    const label = getTaskDurationLabel("transitive_inference")!
    const messages: Record<string, string> = {
        range: "{min}–{max} min",
        rangeSlowIntro: "{min}–{max} min, up to about {slow} plus introduction",
        rangeWithTypical: "{range} (model estimate about {minutes} min)"
    }
    const translate = (key: string, values?: Record<string, string>) => messages[key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")
    assert.equal(formatDurationLabel(label, "en", translate), "6–9 min, up to about 11½ plus introduction")
    assert.equal(formatDurationLabel(label, "en", translate, "short"), "6–9 min")
    const de = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", "de.json"), "utf8")).common.duration.rangeSlowIntro as string
    assert.equal(formatDurationLabel(label, "de", (key, values) => (key === "rangeSlowIntro" ? de : messages[key]).replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")), "6–9 Min.; bis ca. 11½ + Einführung")
})

test("the German runner and result texts follow the specification (lower-case du)", () => {
    const runner = getRuntimeReplacementTable("de", "transitive_inference", "runner")
    const summary = getRuntimeReplacementTable("de", "transitive_inference", "summary")
    const instructions = getRuntimeReplacementTable("de", "transitive_inference", "instructions")
    assert.equal(applyRuntimeReplacements("Start practice", runner), "Übung starten")
    assert.equal(applyRuntimeReplacements("Start learning", runner), "Lernphase starten")
    assert.equal(applyRuntimeReplacements("Start test", runner), "Test starten")
    assert.equal(applyRuntimeReplacements("The run will remain incomplete. End the task?", runner), "Der Durchlauf bleibt unvollständig. Aufgabe beenden?")
    assert.equal(applyRuntimeReplacements("Continue", runner), "Fortsetzen")
    assert.equal(applyRuntimeReplacements("End task", runner), "Aufgabe beenden")
    // a practice comparison answered before the pause: the next one follows (or the end of the practice)
    assert.match(applyRuntimeReplacements("The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.", runner), /Weiter mit dem nächsten Übungsvergleich\./)
    assert.match(applyRuntimeReplacements("The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.", runner), /Die Übung ist abgeschlossen\./)
    // the feedback, piece by piece around the name
    assert.equal(["Correct: ", "Naro", " ranks higher."].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Richtig: Naro steht höher.")
    assert.equal(["No answer. ", "Naro", " ranks higher."].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Keine Antwort. Naro steht höher.")
    assert.equal(["Learning block ", "1", " of at most 4"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Lernblock 1 von höchstens 4")
    assert.equal(["Comparison ", "1", " of 48"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Vergleich 1 von 48")
    assert.equal(applyRuntimeReplacements("The learning criterion was reached.", summary), "Das Lernkriterium wurde erreicht.")
    assert.equal(applyRuntimeReplacements("Show the ranking", summary), "Rangfolge ansehen")
    assert.match(applyRuntimeReplacements("Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.", instructions), /^Sechs Fantasienamen gehören zu einer festen Rangfolge\. .*Bitte verwende keine Notizen\.$/)
    for (const table of [runner, summary, instructions]) {
        for (const value of Object.values(table.exact)) assert.ok(!/\b(Sie|Ihr|Ihre|Ihnen)\b/.test(value), value)
    }
    // the words "inner pair" and "endpoint" never on the screens before the result
    for (const key of Object.keys(runner.exact)) assert.ok(!/inner|endpoint/i.test(key), key)
})
