import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { buildInstructorPresenterData, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { GERMAN_TASK_RUNTIME_COPY as SECONDARY_TASK_RUNTIME_COPY_DE } from "../src/lib/tasks/runtimeCopy/index"
import {
    buildSnarcPlan,
    buildSnarcTrialRecord,
    classifySnarcTrial,
    computeSnarcSummary,
    correctSideOf,
    decodeSnarcToken,
    drawSimulatedSnarcProfile,
    isEvenDigit,
    isSmallDigit,
    isSnarcEvaluable,
    isSnarcPointerRun,
    mappingOfPart,
    parityOfSide,
    reconcileSimulatedSnarcSummary,
    recomputeSnarcFromTokens,
    simulateSnarcRecords,
    snarcBalancedMean,
    snarcContrastOf,
    snarcFittedAt,
    snarcFrameFault,
    snarcMarcOf,
    snarcMeanInterval,
    snarcOutcomeRow,
    snarcSlopeOf,
    snarcToken,
    SNARC_PRACTICE_CONSTRAINTS,
    SNARC_SEQUENCE_CONSTRAINTS,
    type SnarcDigit,
    type SnarcEndRecord,
    type SnarcFrameLog,
    type SnarcInputMethod,
    type SnarcInterruption,
    type SnarcMapping,
    type SnarcRecord,
    type SnarcSegment,
    type SnarcSide,
    type SnarcStatus,
    type SnarcTrial
} from "../src/lib/tasks/snarcLogic"
import { snarcAnnotations, snarcOrderImbalance, SNARC_PRESENTER_KEYS } from "../src/lib/tasks/snarcPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    SNARC_DIGITS,
    SNARC_FALLBACK_FRAME_MS,
    SNARC_GENERATOR_VERSION,
    SNARC_GEOMETRY,
    SNARC_MATERIAL_VERSION,
    SNARC_PERSONAL_PLOT,
    SNARC_STAGE,
    SNARC_STRUCTURE,
    SNARC_TASK_VERSION,
    SNARC_THRESHOLDS,
    SNARC_TIMING,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { tQuantile975 } from "../src/lib/tasks/statUtils"
import { countCompletedTrials } from "../src/lib/trialCount"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const TASK = "snarc"
const PRESENTER = "pages.instructorSession.results.presenter"
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- helpers -----------------------------------------------------------------------

const FRAME_MS = 1000 / 60
const T0 = 20000

function logOf(options: { digitInterval?: number | null; fixationIntervals?: number[] } = {}): SnarcFrameLog {
    const digitInterval = options.digitInterval === undefined ? FRAME_MS : options.digitInterval
    return {
        onsets: { fixation: T0 - SNARC_TIMING.FIXATION_MS, digit: T0, ...(digitInterval !== null ? { hold: T0 + digitInterval } : {}) },
        intervals: { fixation: options.fixationIntervals ?? Array.from({ length: 24 }, () => FRAME_MS), digit: digitInterval !== null ? [digitInterval] : [] }
    }
}

interface AnswerSpec {
    side?: SnarcSide
    rt?: number
    method?: SnarcInputMethod
    // no answer (the time limit)
    none?: boolean
    interruption?: SnarcInterruption
}

function trial(segment: SnarcSegment, index: number, digit: SnarcDigit, mapping: SnarcMapping, spec: AnswerSpec = {}, extras: { round?: number; early?: number; log?: SnarcFrameLog } = {}): SnarcTrial {
    const correct = correctSideOf(digit, mapping)
    const answer = spec.none || spec.interruption ? null : { side: spec.side ?? correct, method: spec.method ?? "key", rtMs: spec.rt ?? 600 }
    return buildSnarcTrialRecord({
        segment,
        round: extras.round ?? (segment === "practice1" || segment === "practice2" ? 1 : 0),
        index,
        digit,
        mapping,
        answer,
        interruption: spec.interruption ?? null,
        log: extras.log ?? (spec.interruption ? { onsets: { fixation: T0 - 400 }, intervals: {} } : logOf()),
        frameMs: FRAME_MS,
        earlyPresses: extras.early ?? 0
    })
}

function endRecord(overrides: Partial<SnarcEndRecord> = {}): SnarcEndRecord {
    return {
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 7,
        generatorVersion: SNARC_GENERATOR_VERSION,
        materialVersion: SNARC_MATERIAL_VERSION,
        firstMapping: "evenLeft",
        uiLanguage: "de",
        devicePixelRatio: 1,
        windowBlurs: 0,
        durationSec: 300,
        practiceRounds: [1, 1],
        measurements: [{ segment: "practice1", frameMs: 16.667 }, { segment: "block1", frameMs: 16.667 }, { segment: "practice2", frameMs: 16.667 }, { segment: "block2", frameMs: 16.667 }],
        ...overrides
    }
}

const digitIndex = (digit: number) => (SNARC_DIGITS as readonly number[]).indexOf(digit)

// A complete run whose valid RTs make every cell exactly the given value:
// the left cell of digit d is left[d], the right cell right[d]. options:
// spec(part, index, digit) may change a trial (an error, a timeout, an input)
function runFromCells(left: readonly number[], right: readonly number[], options: {
    firstMapping?: SnarcMapping
    seed?: number
    method?: SnarcInputMethod
    spec?: (part: 1 | 2, index: number, digit: SnarcDigit, side: SnarcSide) => AnswerSpec | null
    end?: Partial<SnarcEndRecord>
    practice?: boolean
} = {}): SnarcRecord[] {
    const firstMapping = options.firstMapping ?? "evenLeft"
    const plan = buildSnarcPlan(options.seed ?? 7)
    const records: SnarcRecord[] = []
    for (const part of [1, 2] as const) {
        const mapping = mappingOfPart(firstMapping, part)
        if (options.practice !== false) {
            plan.practice[part - 1][0].forEach((digit, index) => records.push(trial(part === 1 ? "practice1" : "practice2", index, digit, mapping, { rt: 700, method: options.method }, { round: 1 })))
        }
        plan.parts[part - 1].forEach((digit, index) => {
            const side = correctSideOf(digit, mapping)
            const value = side === "L" ? left[digitIndex(digit)] : right[digitIndex(digit)]
            const changed = options.spec?.(part, index, digit, side) ?? null
            records.push(trial(part === 1 ? "block1" : "block2", index, digit, mapping, changed ?? { rt: value, method: options.method }))
        })
    }
    records.push(endRecord({ firstMapping, ...options.end }))
    return records
}

function summaryOf(records: SnarcRecord[]): Record<string, unknown> {
    return computeSnarcSummary(records) as unknown as Record<string, unknown>
}

// the person's right-minus-left differences of a slope and a parity effect (whole ms)
function drtFor(slope: number, marc: number): number[] {
    return SNARC_DIGITS.map((digit) => slope * (digit - 5) + (isEvenDigit(digit) ? marc / 2 : -marc / 2))
}

function classPerson(slope: number, options: { marc?: number; firstMapping?: SnarcMapping; method?: SnarcInputMethod; uiLanguage?: string; base?: number } = {}): Record<string, unknown> {
    const drt = drtFor(slope, options.marc ?? 0)
    const base = options.base ?? 600
    return summaryOf(runFromCells(SNARC_DIGITS.map(() => base), drt.map((value) => base + value), { firstMapping: options.firstMapping, method: options.method, end: { uiLanguage: options.uiLanguage ?? "de" } }))
}

// --- the plan ------------------------------------------------------------------------

test("the plan over 200 seeds: per part 80 trials in 5 cycles of 16 with every digit twice per cycle, every digit 10 times per part and per side over the run; no digit twice in a row, at most 4 equal sides and size halves in a row across the cycles; practice 8 with every digit once and at most 3 equal sides; one seed one plan", () => {
    for (let seed = 1; seed <= 200; seed++) {
        const plan = buildSnarcPlan(seed)
        assert.equal(plan.generatorVersion, SNARC_GENERATOR_VERSION)
        for (const part of [0, 1]) {
            const order = plan.parts[part]
            assert.equal(order.length, SNARC_STRUCTURE.TRIALS_PER_PART)
            for (let cycle = 0; cycle < SNARC_STRUCTURE.CYCLES_PER_PART; cycle++) {
                const items = order.slice(cycle * 16, cycle * 16 + 16)
                for (const digit of SNARC_DIGITS) assert.equal(items.filter((item) => item === digit).length, 2, `seed ${seed} part ${part} cycle ${cycle} digit ${digit}`)
            }
            for (const digit of SNARC_DIGITS) assert.equal(order.filter((item) => item === digit).length, 10)
            assert.ok(satisfiesConstraints(order, SNARC_SEQUENCE_CONSTRAINTS), `seed ${seed} part ${part}`)
            assert.ok(longestRun(order, (digit) => digit) <= 1)
            assert.ok(longestRun(order, (digit) => isEvenDigit(digit)) <= SNARC_STRUCTURE.MAX_SIDE_RUN)
            assert.ok(longestRun(order, (digit) => isSmallDigit(digit)) <= SNARC_STRUCTURE.MAX_SIZE_RUN)
            for (const round of [0, 1]) {
                const practice = plan.practice[part][round]
                assert.deepEqual([...practice].sort((a, b) => a - b), [...SNARC_DIGITS])
                assert.ok(satisfiesConstraints(practice, SNARC_PRACTICE_CONSTRAINTS))
                assert.ok(longestRun(practice, (digit) => isEvenDigit(digit)) <= SNARC_STRUCTURE.PRACTICE_MAX_SIDE_RUN)
            }
        }
        // every cell (digit x side) exactly 10 times over both parts, for both first assignments
        for (const firstMapping of ["evenLeft", "evenRight"] as const) {
            const cells = new Map<string, number>()
            for (const part of [1, 2] as const) {
                const mapping = mappingOfPart(firstMapping, part)
                for (const digit of plan.parts[part - 1]) {
                    const key = `${digit}${correctSideOf(digit, mapping)}`
                    cells.set(key, (cells.get(key) ?? 0) + 1)
                }
            }
            assert.equal(cells.size, 16)
            for (const count of cells.values()) assert.equal(count, SNARC_STRUCTURE.PER_CELL)
        }
    }
    assert.deepEqual(buildSnarcPlan(4242), buildSnarcPlan(4242))
    assert.notDeepEqual(buildSnarcPlan(4242).parts, buildSnarcPlan(4243).parts)
    // part 2 uses the other assignment; the sides follow parity and assignment
    assert.equal(mappingOfPart("evenLeft", 2), "evenRight")
    assert.equal(mappingOfPart("evenRight", 2), "evenLeft")
    assert.deepEqual([correctSideOf(2, "evenLeft"), correctSideOf(7, "evenLeft"), correctSideOf(2, "evenRight"), correctSideOf(7, "evenRight")], ["L", "R", "R", "L"])
    assert.deepEqual([parityOfSide("L", "evenLeft"), parityOfSide("R", "evenLeft"), parityOfSide("L", "evenRight")], ["even", "odd", "odd"])
})

// --- timing and classification -----------------------------------------------------

test("the classification: rounded RT 199 too early, 200 and 1500 valid, a reported 1500.5 (1501) no answer with - and x; the wrong side an error; the precedence technical > a > s > e > v", () => {
    const base = { digit: 2, mapping: "evenLeft" as const, interruption: null, frameFault: false }
    const at = (rtMs: number, side: SnarcSide = "L") => classifySnarcTrial({ ...base, answer: { side, method: "key", rtMs } })
    assert.equal(at(199).status, "a")
    assert.equal(at(199.4).status, "a")
    assert.equal(at(199.5).status, "v")
    assert.deepEqual(at(200), { status: "v", response: "L", method: "key", rtMs: 200 })
    assert.deepEqual(at(1500), { status: "v", response: "L", method: "key", rtMs: 1500 })
    assert.deepEqual(at(1500.4), { status: "v", response: "L", method: "key", rtMs: 1500 })
    assert.deepEqual(at(1500.5), { status: "s", response: null, method: null, rtMs: null })
    assert.deepEqual(at(1501), { status: "s", response: null, method: null, rtMs: null })
    assert.equal(at(150, "R").status, "a")
    assert.equal(at(650, "R").status, "e")
    assert.equal(classifySnarcTrial({ ...base, answer: null }).status, "s")
    // technical first: a cause beats everything, u beats a too-early answer
    assert.equal(classifySnarcTrial({ ...base, answer: null, interruption: "w" }).status, "w")
    assert.equal(classifySnarcTrial({ ...base, answer: { side: "L", method: "key", rtMs: 150 }, frameFault: true }).status, "u")
    // a u trial keeps its answer in the token
    const stalled = trial("block1", 0, 4, "evenLeft", { rt: 534 }, { log: logOf({ digitInterval: 40 }) })
    assert.equal(stalled.status, "u")
    assert.equal(snarcToken(stalled), "4Luk534")
    // the window: an answer is reported until t0 + 1501 (the runner opens the fields with closesAt = t0 + 1501)
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/snarc.tsx"), "utf8")
    assert.match(runner, /fields\.open\(timestamp, \{ closesAt: timestamp \+ SNARC_TIMING\.RESPONSE_LIMIT_MS \+ 1 \}\)/)
    assert.deepEqual([SNARC_TIMING.BLANK_MS, SNARC_TIMING.FIXATION_MS, SNARC_TIMING.RESPONSE_LIMIT_MS, SNARC_TIMING.MAIN_FEEDBACK_MS], [300, 400, 1500, 500])
    assert.deepEqual([SNARC_THRESHOLDS.MIN_RT_MS, SNARC_THRESHOLDS.MAX_RT_MS], [200, 1500])
})

test("the irregular-frame rule u: the digit's first frame interval over 1.5 median frames; a long fixation interval alone is no u; without that interval the trial's end is a lower bound", () => {
    assert.deepEqual(snarcFrameFault(logOf({ digitInterval: 40 }), FRAME_MS, 600), { fault: true, digitIntervalMs: 40 })
    assert.equal(snarcFrameFault(logOf({ digitInterval: 24 }), FRAME_MS, 600).fault, false)
    assert.equal(snarcFrameFault(logOf({ digitInterval: FRAME_MS, fixationIntervals: [FRAME_MS, 90, FRAME_MS] }), FRAME_MS, 600).fault, false)
    // the trial ended before the next frame: the end from t0 decides
    assert.equal(snarcFrameFault(logOf({ digitInterval: null }), FRAME_MS, 30).fault, true)
    assert.equal(snarcFrameFault(logOf({ digitInterval: null }), FRAME_MS, 20).fault, false)
    assert.equal(snarcFrameFault(logOf({ digitInterval: null }), FRAME_MS, null).fault, false)
    // the digit never drawn (an interruption during the fixation): never u
    assert.equal(snarcFrameFault({ onsets: { fixation: 1 }, intervals: { fixation: [200] } }, FRAME_MS, 600).fault, false)
    // through the record: a timeout without the next frame is u; a measurement that failed twice uses 1000/60
    const timeout = buildSnarcTrialRecord({ segment: "block1", round: 0, index: 0, digit: 3, mapping: "evenLeft", answer: null, interruption: null, log: logOf({ digitInterval: null }), frameMs: null, earlyPresses: 0 })
    assert.equal(timeout.status, "u")
    assert.equal(timeout.frameMs, Number(SNARC_FALLBACK_FRAME_MS.toFixed(3)))
    const plain = trial("block1", 0, 3, "evenLeft", { none: true })
    assert.equal(plain.status, "s")
    assert.equal(snarcToken(plain), "3-s-x")
})

test("the token round trip: every status (h, w, z, u included), every input, the x rules; at most 8 characters", () => {
    const cases: Array<[SnarcTrial, string]> = [
        [trial("block1", 0, 7, "evenLeft", { rt: 534, method: "touch" }), "7Rvt534"],
        [trial("block1", 1, 2, "evenLeft", { rt: 1234, side: "R", method: "mouse" }), "2Rem1234"],
        [trial("block1", 2, 9, "evenLeft", { rt: 150, method: "pen" }), "9Rap150"],
        [trial("block1", 3, 1, "evenLeft", { rt: 640, method: "assistive" }), "1Rvx640"],
        [trial("block1", 4, 6, "evenLeft", { interruption: "h" }), "6-h-x"],
        [trial("block1", 5, 6, "evenLeft", { interruption: "w" }), "6-w-x"],
        [trial("block1", 6, 8, "evenRight", { interruption: "z" }), "8-z-x"],
        [trial("block1", 7, 4, "evenRight", { rt: 1500 }, { log: logOf({ digitInterval: 30 }) }), "4Ruk1500"]
    ]
    for (const [record, token] of cases) {
        assert.equal(snarcToken(record), token)
        assert.ok(token.length <= 8)
        const decoded = decodeSnarcToken(token)
        assert.ok(decoded, token)
        assert.deepEqual([decoded.digit, decoded.response, decoded.status, decoded.method, decoded.rtMs], [record.digit, record.response, record.status, record.method, record.rtMs])
    }
    assert.equal(decodeSnarcToken("5Lvk500"), null)
    assert.equal(decodeSnarcToken("7Lqk500"), null)
})

// --- arithmetic ----------------------------------------------------------------------

test("the specification's worked example: dRT 20/15/10/5/-5/-10/-15/-20 gives slope -5.00, contrast -25.00, MARC 0.00; 10 ms less on the even digits leaves slope and contrast and gives MARC -10.00", () => {
    const drt = [20, 15, 10, 5, -5, -10, -15, -20]
    assert.equal(snarcSlopeOf(drt), -5)
    assert.equal(snarcContrastOf(drt), -25)
    assert.equal(snarcMarcOf(drt), 0)
    const shifted = drt.map((value, index) => (isEvenDigit(SNARC_DIGITS[index]) ? value - 10 : value))
    assert.deepEqual(shifted, [20, 5, 10, -5, -15, -10, -25, -20])
    assert.equal(snarcSlopeOf(shifted), -5)
    assert.equal(snarcContrastOf(shifted), -25)
    assert.equal(snarcMarcOf(shifted), -10)
    // the denominator 60 and the fitted line through the mean
    assert.equal(SNARC_DIGITS.reduce((sum, digit) => sum + (digit - 5) ** 2, 0), 60)
    assert.equal(snarcFittedAt(drt, 1), 20)
    assert.equal(snarcFittedAt(drt, 9), -20)
    // through the cells of a whole run
    const summary = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), drt.map((value) => 600 + value)))
    assert.deepEqual([summary.snarcSlope, summary.snarcContrast, summary.marcContrast], [-5, -25, 0])
    assert.deepEqual([summary.drt1, summary.drt2, summary.drt3, summary.drt4, summary.drt6, summary.drt7, summary.drt8, summary.drt9], drt)
    assert.equal(summary.rtLeft, "600.0|600.0|600.0|600.0|600.0|600.0|600.0|600.0")
    assert.equal(summary.rtRight, "620.0|615.0|610.0|605.0|595.0|590.0|585.0|580.0")
    assert.equal(summary.validByCell, "10|10|10|10|10|10|10|10/10|10|10|10|10|10|10|10")
    const evenShifted = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), shifted.map((value) => 600 + value), { firstMapping: "evenRight" }))
    assert.deepEqual([evenShifted.snarcSlope, evenShifted.snarcContrast, evenShifted.marcContrast], [-5, -25, -10])
})

test("the cells: the median of the valid RTs with one decimal (a median of whole ms ends in .0 or .5), drt = right minus left exactly; a cell with 4 valid answers leaves all eleven main values null, never 0", () => {
    // in the right cell of digit 7 two RTs differ: the median of 10 values is the mean of the middle two
    const records = runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 640), {
        spec: (part, index, digit, side) => {
            if (digit === 7 && side === "R") return { rt: index % 2 === 0 ? 641 : 640 }
            return null
        }
    })
    const summary = summaryOf(records)
    const right = (summary.rtRight as string).split("|")
    assert.ok(["640.0", "640.5", "641.0"].includes(right[digitIndex(7)]))
    assert.equal(summary.drt7, Number(right[digitIndex(7)]) - 600)
    // a cell with 4 valid answers (6 wrong-side answers of digit 3 on the left)
    let wrong = 0
    const tooFew = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600), {
        spec: (part, index, digit, side) => {
            if (digit === 3 && side === "L" && wrong < 6) {
                wrong += 1
                return { side: "R", rt: 600 }
            }
            return null
        }
    }))
    assert.equal(wrong, 6)
    for (const key of ["snarcSlope", "snarcContrast", "marcContrast", "drt1", "drt2", "drt3", "drt4", "drt6", "drt7", "drt8", "drt9"]) assert.equal(tooFew[key], null, key)
    assert.equal((tooFew.rtLeft as string).split("|")[digitIndex(3)], "x")
    assert.equal((tooFew.validByCell as string).split("/")[0].split("|")[digitIndex(3)], "4")
    assert.equal(tooFew.qualityExclude, false)
    assert.equal(taskDefinitions[TASK].distribution.getValue(tooFew), null)
    // 5 valid answers are enough
    let five = 0
    const enough = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600), {
        spec: (part, index, digit, side) => {
            if (digit === 3 && side === "L" && five < 5) {
                five += 1
                return { none: true }
            }
            return null
        }
    }))
    assert.equal(enough.snarcSlope, 0)
    assert.equal(enough.drt3, 0)
})

test("the summary: accuracy over v, e, a and s, per part, the medians, the status counts per part, the inputs and the pointer share, early presses, the identity keys", () => {
    const records = runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 620), {
        firstMapping: "evenRight",
        spec: (part, index) => {
            if (part === 1 && index === 0) return { side: "L", rt: 600 }
            if (part === 1 && index === 1) return { rt: 150 }
            if (part === 1 && index === 2) return { none: true }
            if (part === 2 && index === 3) return { interruption: "h" }
            if (part === 2 && index === 4) return { interruption: "w" }
            if (part === 2 && index === 5) return { interruption: "z" }
            if (part === 2 && index === 6) return { rt: 700, method: "touch" }
            return null
        }
    })
    const summary = summaryOf(records)
    // part 1: 77 v, 1 e (or a v when the wrong-side answer happened to be correct), 1 a, 1 s
    const [part1, part2] = (summary.statusByBlock as string).split(";").map((row) => row.split("|").map(Number))
    assert.equal(part1.reduce((sum, count) => sum + count, 0), 80)
    assert.equal(part2.reduce((sum, count) => sum + count, 0), 80)
    assert.deepEqual(part2.slice(4), [1, 1, 1, 0])
    assert.equal(part1[2], 1)
    assert.equal(part1[3], 1)
    const valid = part1[0] + part2[0]
    const counted = valid + part1[1] + part2[1] + part1[2] + part2[2] + part1[3] + part2[3]
    assert.equal(summary.accuracyPct, Number(((valid / counted) * 100).toFixed(1)))
    assert.equal(summary.mainTrials, 160)
    assert.equal(summary.firstMapping, "evenRight")
    assert.equal(summary.generatorVersion, SNARC_GENERATOR_VERSION)
    assert.equal(summary.materialVersion, SNARC_MATERIAL_VERSION)
    assert.equal(summary.uiLanguage, "de")
    assert.equal(summary.frameMs, "16.67|16.67")
    assert.equal(summary.practiceRounds, "1|1")
    assert.equal(summary.practiceCorrect, "8|8")
    assert.equal(summary.practiceInterruptions, 0)
    // inputs: every answered main trial (v, e, a and u keep their input)
    const inputs = (summary.inputMethods as string).split("|").map(Number)
    assert.equal(inputs[1], 1)
    assert.equal(inputs.reduce((sum, count) => sum + count, 0), 160 - 1 - 3)
    assert.equal(summary.pointerSharePct, 0)
    const validRts = records.filter((record): record is SnarcTrial => record.kind === "trial" && !record.isPractice && record.status === "v").map((record) => record.rtMs as number).sort((a, b) => a - b)
    const middle = Math.floor(validRts.length / 2)
    assert.equal(summary.medianRt, Math.round(validRts.length % 2 === 1 ? validRts[middle] : (validRts[middle - 1] + validRts[middle]) / 2))
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // the side table: the rows by assignment (part 1 ran evenRight here)
    assert.deepEqual(snarcOutcomeRow(summary, "evenRight"), [part1[0], part1[1], part1[3], part1[2] + part1[4] + part1[5] + part1[6] + part1[7]])
    assert.deepEqual(snarcOutcomeRow(summary, "evenLeft"), [part2[0], part2[1], part2[3], part2[2] + 3])
    // the platform's trial count: practice trials carry isPractice
    assert.equal(countCompletedTrials(records), 160)
})

test("the practice: the last attempt per place counts (an interrupted attempt is shown again, missing from trialsPractice and counted), rounds in run order, k1|k2 of the last round of each assignment", () => {
    const plan = buildSnarcPlan(7)
    const records: SnarcRecord[] = []
    const practiceRound = (part: 1 | 2, round: number, interrupted: boolean, wrongAt: number | null) => {
        const mapping = mappingOfPart("evenLeft", part)
        plan.practice[part - 1][round - 1].forEach((digit, index) => {
            const segment: SnarcSegment = part === 1 ? "practice1" : "practice2"
            if (interrupted) {
                records.push(trial(segment, index, digit, mapping, { interruption: "h" }, { round }))
                records.push(trial(segment, index, digit, mapping, { interruption: "z" }, { round }))
            }
            records.push(trial(segment, index, digit, mapping, index === wrongAt ? { side: correctSideOf(digit, mapping) === "L" ? "R" : "L" } : {}, { round }))
        })
    }
    practiceRound(1, 1, true, 0)
    practiceRound(1, 2, false, null)
    practiceRound(2, 1, false, 3)
    records.push(endRecord({ practiceRounds: [2, 1] }))
    const summary = summaryOf(records)
    assert.equal(summary.practiceInterruptions, 16)
    assert.equal(summary.practiceRounds, "2|1")
    assert.equal(summary.practiceCorrect, "8|7")
    const rounds = (summary.trialsPractice as string).split("/")
    assert.equal(rounds.length, 3)
    for (const round of rounds) assert.equal(round.split(";").length, 8)
    assert.ok(rounds.every((round) => !/[hwz]/.test(round.split(";").map((token) => token[2]).join(""))))
    assert.equal(countCompletedTrials(records), 0)
})

test("the quality rule: a repeat, a skipped or an ended run and more than 50 % mouse or pen answers leave the class result (51 % yes, 50 % no); touch and assistive technology are no pointer; repeats and pointer runs keep their values", () => {
    const cells = [SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600)] as const
    const base = summaryOf(runFromCells(cells[0], cells[1]))
    assert.equal(base.qualityExclude, false)
    assert.ok(isSnarcEvaluable(base))
    const repeat = summaryOf(runFromCells(cells[0], cells[1], { end: { repeat: true } }))
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.snarcSlope, 0)
    assert.equal(taskDefinitions[TASK].distribution.getValue(repeat), null)
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: [0, 0], measurements: [] })])
    assert.deepEqual([skipped.skipped, skipped.qualityExclude, skipped.snarcSlope, skipped.mainTrials, skipped.trialsPractice, skipped.practiceCorrect], [true, true, null, 0, "", "x|x"])
    const ended = summaryOf(runFromCells(cells[0], cells[1], { end: { endedEarly: true, abortPhase: "block2" } }))
    assert.deepEqual([ended.endedEarly, ended.abortPhase, ended.qualityExclude], [true, "block2", true])
    // the pointer share over the main-part answers
    const share = (pointers: number) => {
        let count = 0
        return summaryOf(runFromCells(cells[0], cells[1], {
            spec: (part, index, digit, side) => {
                count += 1
                return { rt: 600, side, method: count <= pointers ? "mouse" : "key" }
            }
        }))
    }
    // 160 answers: 82 pointer answers are 51 %, 80 are 50 %
    const fiftyOne = share(82)
    assert.equal(fiftyOne.pointerSharePct, 51)
    assert.equal(fiftyOne.qualityExclude, true)
    assert.ok(isSnarcPointerRun(fiftyOne))
    assert.equal(fiftyOne.snarcSlope, 0)
    const fifty = share(80)
    assert.equal(fifty.pointerSharePct, 50)
    assert.equal(fifty.qualityExclude, false)
    const touch = summaryOf(runFromCells(cells[0], cells[1], { method: "touch" }))
    assert.deepEqual([touch.pointerSharePct, touch.qualityExclude], [0, false])
    const assistive = summaryOf(runFromCells(cells[0], cells[1], { method: "assistive" }))
    assert.deepEqual([assistive.pointerSharePct, assistive.qualityExclude], [0, false])
})

test("summary limits: 47 keys (at most 50), every string at most 400 characters (trials 359, trialsPractice 287 with every practice trial of 4 rounds interrupted twice, rtLeft/rtRight 55, statusByBlock 47), the request at most 16 KB", () => {
    const plan = buildSnarcPlan(99)
    const records: SnarcRecord[] = []
    // 4 practice rounds, every practice trial interrupted twice before its last attempt
    for (const part of [1, 2] as const) {
        for (const round of [1, 2]) {
            plan.practice[part - 1][round - 1].forEach((digit, index) => {
                const segment: SnarcSegment = part === 1 ? "practice1" : "practice2"
                const mapping = mappingOfPart("evenLeft", part)
                records.push(trial(segment, index, digit, mapping, { interruption: "w" }, { round }))
                records.push(trial(segment, index, digit, mapping, { interruption: "h" }, { round }))
                records.push(trial(segment, index, digit, mapping, { rt: 1499, method: "assistive" }, { round }))
            })
        }
    }
    // every main token at its longest: an answer, an input and a four-digit RT
    for (const part of [1, 2] as const) {
        plan.parts[part - 1].forEach((digit, index) => records.push(trial(part === 1 ? "block1" : "block2", index, digit, mappingOfPart("evenLeft", part), { rt: 1500, method: "pen" }, { early: 99 })))
    }
    records.push(endRecord({ endedEarly: true, abortPhase: "block2", windowBlurs: 99999, durationSec: 99999, devicePixelRatio: 3.125, practiceRounds: [2, 2] }))
    const summary = summaryOf(records)
    const keys = Object.keys(summary)
    assert.equal(keys.length, 47)
    for (const key of keys) {
        const value = summary[key]
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    for (const key of ["trials1", "trials2", "trials3", "trials4"]) assert.equal((summary[key] as string).length, 40 * 8 + 39, key)
    assert.equal(summary.practiceInterruptions, 64)
    assert.equal((summary.trialsPractice as string).split("/").length, 4)
    assert.equal((summary.trialsPractice as string).length, 4 * (8 * 8 + 7) + 3)
    assert.equal(summary.rtRight, Array.from({ length: 8 }, () => "1500.0").join("|"))
    assert.equal((summary.rtRight as string).length, 55)
    const twoDigit = Array.from({ length: 8 }, () => "10").join("|")
    assert.equal(`${twoDigit};${twoDigit}`.length, 47)
    assert.ok((summary.statusByBlock as string).length <= 47)
    assert.ok((summary.validByCell as string).length <= 47)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: SNARC_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 160, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-10-31T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

test("the tokens rebuild the cells and the three main values exactly (the guide's decoding)", () => {
    const records = runFromCells(SNARC_DIGITS.map((digit) => 580 + digit), SNARC_DIGITS.map((digit) => 640 - digit * 3), { firstMapping: "evenRight" })
    const summary = summaryOf(records)
    const rebuilt = recomputeSnarcFromTokens(summary)
    assert.deepEqual([rebuilt.slope, rebuilt.contrast, rebuilt.marc], [summary.snarcSlope, summary.snarcContrast, summary.marcContrast])
    assert.deepEqual(rebuilt.left.map((value) => (value === null ? "x" : value.toFixed(1))).join("|"), summary.rtLeft)
})

// --- the class view -------------------------------------------------------------------

test("the balanced parity effect: the mean of the two start groups with a Welch interval (6 : 3 against a hand calculation), null below 2 per group, the bounds equal the estimate without spread", () => {
    const left = [-60, -70, -50, -65, -55, -80]
    const right = [50, 60, 40]
    const result = snarcBalancedMean(left, right)!
    // by hand: m_L = -63.333, m_R = 50, s_L^2 = 583.333 / 5, s_R^2 = 200 / 2
    const a = 583.3333333333334 / 5 / 6
    const b = 100 / 3
    const se = 0.5 * Math.sqrt(a + b)
    const df = (a + b) ** 2 / (a ** 2 / 5 + b ** 2 / 2)
    assert.ok(Math.abs(result.estimate - (-63.333333333333336 + 50) / 2) < 1e-9)
    assert.ok(Math.abs(result.se - se) < 1e-9)
    assert.ok(Math.abs((result.df as number) - df) < 1e-9)
    assert.ok(Math.abs(df - 4.413) < 0.001, String(df))
    const t = tQuantile975(df)
    assert.ok(t > 2.571 && t < 2.776, String(t))
    assert.ok(Math.abs(result.lower - (result.estimate - t * se)) < 1e-9)
    assert.ok(Math.abs(result.upper - (result.estimate + t * se)) < 1e-9)
    assert.equal(snarcBalancedMean([1], [2, 3]), null)
    assert.equal(snarcBalancedMean([1, 2], [3]), null)
    assert.deepEqual(snarcBalancedMean([4, 4], [6, 6]), { estimate: 5, lower: 5, upper: 5, df: null, se: 0 })
})

test("the class view: the mean slope of the evaluable persons with its t-interval, the dot strip, the grouped figure with the zero line, four cards without a MARC card, the side table by assignment, the further views, the 36 methods rows with the start groups and the balanced MARC, the imbalance warning (6 : 2)", () => {
    const people = [
        classPerson(-5, { marc: -40, firstMapping: "evenLeft" }),
        classPerson(-8, { marc: -60, firstMapping: "evenLeft" }),
        classPerson(-2, { marc: -50, firstMapping: "evenLeft" }),
        classPerson(3, { marc: -70, firstMapping: "evenLeft" }),
        classPerson(-6, { marc: 50, firstMapping: "evenRight", uiLanguage: "en" }),
        classPerson(-4, { marc: 60, firstMapping: "evenRight", method: "touch" }),
        classPerson(-10, { marc: 40, firstMapping: "evenRight" }),
        classPerson(0, { marc: 70, firstMapping: "evenRight" })
    ]
    const tooFew = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600), { spec: (part, index, digit) => (digit === 1 ? { none: true } : null) }))
    const presenter = buildInstructorPresenterData(TASK, [...people, tooFew]) as InstructorPresenterSnapshot
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 8)
    assert.equal(hero.mean, -4)
    const interval = snarcMeanInterval([-5, -8, -2, 3, -6, -4, -10, 0])!
    assert.ok(Math.abs(hero.ciLow - interval.low) < 1e-9 && Math.abs(hero.ciHigh - interval.high) < 1e-9)
    assert.equal(presenter.hero.labelKey, "tasks.meta.snarc.distribution.label")
    assert.equal(presenter.hero.value.unitLabelKey, SNARC_PRESENTER_KEYS.unit)
    // the dot strip of the personal slopes around 0
    assert.equal(presenter.heroDots?.orientation, "horizontal")
    assert.equal(presenter.heroDots?.reference, 0)
    assert.equal(presenter.heroDots?.minSpan, 20)
    // the figure: eight digits in two groups side by side, the zero line
    const plot = presenter.plot!
    assert.deepEqual(plot.series.map((series) => series.label), ["1", "2", "3", "4", "6", "7", "8", "9"])
    assert.deepEqual(plot.groups!.map((group) => [group.id, group.seriesIds.length]), [["small", 4], ["large", 4]])
    assert.ok(!plot.overlay)
    assert.deepEqual(plot.references!.map((reference) => reference.value), [0])
    const d1 = plot.series.find((series) => series.id === "d1")!.metric!
    assert.equal(d1.count, 8)
    // dRT(1) = -4 * slope -/+ marc / 2 per person: the class mean of the eight
    const expected = people.map((summary) => summary.drt1 as number).reduce((sum, value) => sum + value, 0) / 8
    assert.ok(Math.abs(d1.mean - expected) < 1e-9)
    assert.equal(plot.individuals, undefined)
    // four cards, no MARC card
    assert.deepEqual(presenter.cards.map((card) => card.id), ["contrast", "negativeShare", "accuracy", "medianRt"])
    const cards = Object.fromEntries(presenter.cards.map((card) => [card.id, card.metric]))
    assert.equal(cards.contrast!.count, 8)
    assert.equal(cards.negativeShare!.mean, 75)
    // the side table: the rows by assignment over every counted run
    const counts = presenter.levelCounts!
    assert.deepEqual(counts.rows.map((row) => row.id), ["evenLeft", "evenRight"])
    assert.deepEqual(counts.columns.map((column) => column.id), ["valid", "wrong", "tooSlow", "other"])
    assert.equal(counts.rows[0].totals[0] + counts.rows[1].totals[0], 9 * 160 - 20)
    assert.equal(counts.projectorWhenEmpty, true)
    // the counts line: one run without a slope, by its reason
    assert.deepEqual(presenter.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["tooFew", 1]])
    // the further views behind one disclosure, no projector companion
    assert.deepEqual(presenter.supplementary!.map((figure) => [figure.id, figure.disclosure?.id, figure.count]), [["sides", "further", 8], ["parity", "further", 8]])
    assert.equal(presenter.projectorCompanionId, undefined)
    // the methods block: 36 rows in the specification's order, one number each (the row of assistive technology left with the audit of the legal texts, 2026-11)
    const rows = presenter.methods!.rows
    assert.equal(rows.length, 36)
    assert.deepEqual(rows.map((row) => row.id), [
        "evaluable", "completed", "startEvenLeft", "startEvenRight", "slopeEvenLeft", "slopeEvenRight", "marcEvenLeft", "marcEvenRight",
        "marcBalanced", "marcBalancedLower", "marcBalancedUpper", "validCellMin", "accPart1", "accPart2", "rtPart1", "rtPart2",
        "tooEarly", "tooSlow", "wrongSide", "technical", "technicalHidden", "technicalBlur", "technicalGeometry", "technicalFrame",
        "inputKey", "inputTouch", "inputPointer", "earlyPresses", "blurs", "practiceRepeats", "practiceInterruptions",
        "refresh1", "refresh2", "runsDe", "runsEn", "duration"
    ])
    const amount = Object.fromEntries(rows.map((row) => [row.id, row.amount]))
    assert.deepEqual([amount.evaluable, amount.completed, amount.startEvenLeft, amount.startEvenRight], [8, 9, 4, 4])
    assert.equal(amount.slopeEvenLeft, -3)
    assert.equal(amount.slopeEvenRight, -5)
    assert.equal(amount.marcEvenLeft, -55)
    assert.equal(amount.marcEvenRight, 55)
    assert.equal(amount.marcBalanced, 0)
    const welch = snarcBalancedMean([-40, -60, -50, -70], [50, 60, 40, 70])!
    assert.equal(amount.marcBalancedLower, Number(welch.lower.toFixed(1)))
    assert.equal(amount.marcBalancedUpper, Number(welch.upper.toFixed(1)))
    assert.equal(amount.validCellMin, 10)
    assert.equal(amount.inputTouch, 160)
    assert.equal(amount.inputKey, 7 * 160 + 140)
    assert.deepEqual([amount.runsDe, amount.runsEn], [8, 1])
    assert.equal(amount.refresh1, 60)
    assert.equal(amount.duration, 5)
    assert.deepEqual(presenter.methods!.warnings, [])
    // 6 : 2 start assignments: the warning
    const uneven = [...people.slice(0, 4), classPerson(-3, { firstMapping: "evenLeft" }), classPerson(-7, { firstMapping: "evenLeft" }), ...people.slice(4, 6)]
    const warned = buildInstructorPresenterData(TASK, uneven) as InstructorPresenterSnapshot
    assert.deepEqual(warned.methods!.warnings.map((warning) => warning.key), [SNARC_PRESENTER_KEYS.orderImbalance])
    assert.equal(snarcOrderImbalance({ counted: uneven, excluded: [] }), true)
    // fewer than 2 in a start group: the balanced rows are missing with their reason
    const lopsided = buildInstructorPresenterData(TASK, [classPerson(-5), classPerson(-4), classPerson(-3, { firstMapping: "evenRight" })]) as InstructorPresenterSnapshot
    const balanced = lopsided.methods!.rows.find((row) => row.id === "marcBalanced")!
    assert.equal(balanced.amount, null)
    assert.equal(balanced.missingKey, SNARC_PRESENTER_KEYS.marcMissing)
})

test("small and empty classes: one person a single observation with its note, 2 to 19 the small-group line, 20 none; nobody evaluable the empty text with the side table, every run excluded the all-excluded text with the counts and the methods", () => {
    const one = buildInstructorPresenterData(TASK, [classPerson(-5)]) as InstructorPresenterSnapshot
    assert.equal(one.hero.metric!.count, 1)
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, SNARC_PRESENTER_KEYS.heroNote)
    assert.ok(!one.smallGroup)
    const nineteen = buildInstructorPresenterData(TASK, Array.from({ length: 19 }, (_, index) => classPerson(-6 + (index % 5)))) as InstructorPresenterSnapshot
    assert.ok(nineteen.smallGroup)
    assert.equal(nineteen.smallGroupKey, SNARC_PRESENTER_KEYS.smallGroup)
    const twenty = buildInstructorPresenterData(TASK, Array.from({ length: 20 }, (_, index) => classPerson(-6 + (index % 5)))) as InstructorPresenterSnapshot
    assert.ok(!twenty.smallGroup)
    const tooFew = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600), { spec: (part, index, digit) => (digit === 9 ? { none: true } : null) }))
    const empty = buildInstructorPresenterData(TASK, [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, SNARC_PRESENTER_KEYS.empty)
    assert.ok(empty.levelCounts)
    assert.ok(empty.methods)
    assert.equal(empty.mainResult!.valid, 0)
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: [0, 0], measurements: [] })])
    const mouse = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600), { method: "mouse" }))
    const repeat = summaryOf(runFromCells(SNARC_DIGITS.map(() => 600), SNARC_DIGITS.map(() => 600), { end: { repeat: true } }))
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [skipped, mouse, repeat]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, SNARC_PRESENTER_KEYS.allExcluded)
    assert.ok(excluded.methods)
    assert.deepEqual(excluded.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["repeat", 1], ["skipped", 1], ["pointer", 1]])
})

test("the class view's sentences: the reading line from one person, the direction of the shown class mean (negative, positive, 0.0) from two, the interval sentence from 20 when the t-interval at its shown decimal includes zero", () => {
    assert.deepEqual(snarcAnnotations(0, []), [])
    assert.deepEqual(snarcAnnotations(1, [classPerson(-5)]).map((note) => note.key), [SNARC_PRESENTER_KEYS.reading])
    const negative = snarcAnnotations(2, [classPerson(-5), classPerson(-3)])
    assert.deepEqual(negative.map((note) => [note.key, note.params?.slope]), [[SNARC_PRESENTER_KEYS.reading, undefined], [SNARC_PRESENTER_KEYS.negative, "4.0"]])
    const positive = snarcAnnotations(2, [classPerson(3), classPerson(2)])
    assert.deepEqual(positive.map((note) => [note.key, note.params?.slope]), [[SNARC_PRESENTER_KEYS.reading, undefined], [SNARC_PRESENTER_KEYS.positive, "2.5"]])
    const zero = snarcAnnotations(2, [classPerson(1), classPerson(-1)])
    assert.deepEqual(zero.map((note) => note.key), [SNARC_PRESENTER_KEYS.reading, SNARC_PRESENTER_KEYS.zero])
    // 20 persons: clearly below zero, no interval sentence; spread around zero: the caution
    const clear = Array.from({ length: 20 }, (_, index) => classPerson(-6 + (index % 3)))
    assert.ok(!snarcAnnotations(20, clear).some((note) => note.key === SNARC_PRESENTER_KEYS.intervalZero))
    const spread = Array.from({ length: 20 }, (_, index) => classPerson(index % 2 === 0 ? -9 : 7))
    const notes = snarcAnnotations(20, spread)
    assert.deepEqual(notes.find((note) => note.key === SNARC_PRESENTER_KEYS.intervalZero)?.tone, "caution")
    assert.ok(!snarcAnnotations(19, spread.slice(0, 19)).some((note) => note.key === SNARC_PRESENTER_KEYS.intervalZero))
    // the boundary: the decision uses the interval's bounds at the shown decimal,
    // like the headline: an upper bound of -0.03 is shown as 0.0 and counts as zero
    const spreadHalf = 10
    const margin = tQuantile975(19) * Math.sqrt(20 / 19) * spreadHalf / Math.sqrt(20)
    const centre = -(margin + 0.03)
    const values = Array.from({ length: 20 }, (_, index) => centre + (index % 2 === 0 ? -spreadHalf : spreadHalf))
    const interval = snarcMeanInterval(values)!
    assert.ok(interval.high < 0 && interval.high > -0.05, String(interval.high))
    const summaries = values.map((slope) => ({ snarcSlope: slope, qualityExclude: false }))
    assert.ok(snarcAnnotations(20, summaries).some((note) => note.key === SNARC_PRESENTER_KEYS.intervalZero))
    const below = values.map((slope) => ({ snarcSlope: slope - 0.1, qualityExclude: false }))
    assert.ok(!snarcAnnotations(20, below).some((note) => note.key === SNARC_PRESENTER_KEYS.intervalZero))
    // the sentences carry their placeholder in both languages
    for (const messages of [en, de]) {
        assert.match(lookup(messages, SNARC_PRESENTER_KEYS.negative), /\{slope\}\u00a0ms/)
        assert.match(lookup(messages, SNARC_PRESENTER_KEYS.positive), /\{slope\}\u00a0ms/)
    }
})

test("the presenter's figures are valid and their ids unique; every key it names exists in both languages", () => {
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    const sides = definition.supplementary!.find((figure) => figure.id === "sides")!
    assert.equal(sides.plot.overlay, true)
    assert.deepEqual(sides.plot.bands!.map((band) => [band.fromIndex, band.toIndex]), [[0, 3], [4, 7]])
    for (const key of [...Object.values(SNARC_PRESENTER_KEYS), `${PRESENTER}.axes.snarcDifference`, `${PRESENTER}.axes.snarcRt`, "pages.result.classComparison.taskCaptions.snarc",
        "pages.instructorSession.design.snarc.factorNames.firstMapping", "pages.instructorSession.design.snarc.factors.firstMapping",
        "pages.instructorSession.design.snarc.levels.evenLeft.name", "pages.instructorSession.design.snarc.levels.evenRight.name"]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.match(lookup(en, SNARC_PRESENTER_KEYS.levelCounts), /\{evaluable\}.*\{participations\}/)
    assert.match(lookup(de, SNARC_PRESENTER_KEYS.levelCounts), /\{evaluable\}.*\{participations\}/)
    // the specification's sentences, verbatim
    assert.equal(lookup(de, SNARC_PRESENTER_KEYS.empty), "Noch niemand hat für jede Ziffer auf beiden Seiten mindestens 5 gültige Antworten.")
    assert.equal(lookup(en, SNARC_PRESENTER_KEYS.heroNote), "A single value from a single round – it does not describe a person.")
    assert.equal(lookup(de, SNARC_PRESENTER_KEYS.smallGroup), "Weniger als 20 Personen: Der Effekt ist klein, das Intervall deshalb breit; es schließt die Null oft ein, auch wenn der Effekt besteht.")
    assert.equal(lookup(de, "tasks.meta.snarc.distribution.label"), "SNARC-Steigung (ms je Zahlenschritt)")
    assert.equal(lookup(en, "pages.instructorSession.design.snarc.levels.evenLeft.name"), "even left")
    assert.equal(lookup(de, "pages.instructorSession.design.snarc.factorNames.firstMapping"), "Zuordnung im ersten Teil")
})

test("the students' class card: the class mean of the evaluable persons' slopes with one decimal", () => {
    const people = [classPerson(-5), classPerson(-3), classPerson(-7, { firstMapping: "evenRight" }), classPerson(1, { method: "touch" }), classPerson(-1, { uiLanguage: "en" }), classPerson(-4, { method: "mouse" })]
    const values = people.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.deepEqual(values, [-5, -3, -7, 1, -1])
    const snapshot = buildClassResultsSnapshot(values, people.length, values.length, { centre: "mean" })
    assert.equal(snapshot.mean, -3)
    assert.equal(snapshot.scoredCount, 5)
    const resultPage = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    assert.match(resultPage, /snarc: 1,/)
    assert.match(resultPage, /snarc: \["rt", "median", "negative"\]/)
    assert.match(resultPage, /snarc: "resultCard\.heldAnswers"/)
    assert.match(resultPage, /snarc: "resultCard\.heldFinished"/)
})

// --- rehearsal ----------------------------------------------------------------------

test("Simulate class: fresh runs of the assigned first assignment, scored by the task's own summary (the tokens rebuild the values); a plausibly negative class mean with both assignments; a skipped seed stays skipped", () => {
    const random = seededRandom(55)
    const seed = classPerson(-5, { uiLanguage: "en" })
    const slopes: number[] = []
    const mappings = new Set<string>()
    for (let index = 0; index < 25; index++) {
        const variant = { firstMapping: index % 2 === 0 ? "evenLeft" : "evenRight" }
        const summary = reconcileSimulatedSnarcSummary(variant, seed, random)
        assert.equal(summary.firstMapping, variant.firstMapping)
        mappings.add(summary.firstMapping as string)
        assert.equal(summary.uiLanguage, "en")
        assert.equal(summary.mainTrials, 160)
        assert.equal(summary.generatorVersion, SNARC_GENERATOR_VERSION)
        const rebuilt = recomputeSnarcFromTokens(summary)
        assert.deepEqual([rebuilt.slope, rebuilt.contrast, rebuilt.marc], [summary.snarcSlope, summary.snarcContrast, summary.marcContrast])
        if (isSnarcEvaluable(summary)) slopes.push(summary.snarcSlope as number)
    }
    assert.deepEqual([...mappings].sort(), ["evenLeft", "evenRight"])
    assert.ok(slopes.length >= 20, `${slopes.length}`)
    const mean = slopes.reduce((sum, value) => sum + value, 0) / slopes.length
    assert.ok(mean < -1 && mean > -12, `mean ${mean}`)
    assert.ok(slopes.some((value) => value > 0), "some reversed personal slopes")
    // about one person in 30 answers mostly with the mouse and is left out
    const profiles = Array.from({ length: 600 }, () => drawSimulatedSnarcProfile(random))
    const mouse = profiles.filter((profile) => profile.input === "mouse").length
    assert.ok(mouse > 5 && mouse < 45, String(mouse))
    // a skipped seed stays skipped
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: [0, 0], measurements: [] })])
    assert.equal(reconcileSimulatedSnarcSummary({}, skipped, random).skipped, true)
    // through the platform's simulator, with the assignment applied before the reconciler
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 160, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-31T10:00:00.000Z" }, { rng: seededRandom(5), assignment: { firstMapping: "evenRight" } })
    assert.equal(event.summary?.firstMapping, "evenRight")
    assert.equal(typeof event.summary?.trials1, "string")
    const records = simulateSnarcRecords(seededRandom(8), drawSimulatedSnarcProfile(seededRandom(3)), { firstMapping: "evenLeft", uiLanguage: "de" })
    assert.equal(records.filter((record) => record.kind === "trial" && record.isPractice).length, 16)
    assert.equal(countCompletedTrials(records), 160)
})

// --- registration, duration, material, texts -----------------------------------------

test("the task definition: experimental, held until the reveal, closes at the reveal, ranked as an observed value without notRanked (F2-C), no settings, the server's firstMapping in blocks of two, its room; the library entry and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Even or Odd?")
    assert.equal(definition.instructorName, "SNARC effect: numbers and space in parity judgments")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "lower")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.configFields.length, 0)
    assert.deepEqual(definition.defaultConfig, {})
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "firstMapping", levels: ["evenLeft", "evenRight"] }] })
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(lookup(de, "tasks.meta.snarc.displayName"), "Gerade oder ungerade?")
    assert.equal(lookup(de, "tasks.meta.snarc.description"), "Ziffern erscheinen einzeln: Entscheide so schnell wie möglich, ob sie gerade oder ungerade sind.")
    assert.equal(lookup(en, "tasks.meta.snarc.mobileTouchHint"), "Hold the phone upright with both hands: left thumb for the left field, right thumb for the right one.")
    // a 336 x 328 window: a portrait phone and a 1280 x 720 laptop fit, 844 x 320 does not, 844 x 390 does
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 328 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 320, windowMinimaFor(definition)), true)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "perception_spatial")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.teachingLevel, "Intermediate")
    assert.equal(library.discussionQuestions?.length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName, wish.requests, wish.area], ["built", "v0.20.2", TASK, 2, "perception"])
    assert.match(wish.buildNote!.en, /Handedness and reading direction are not asked\.$/)
    assert.match(wish.buildNote!.de, /Händigkeit und Leserichtung werden nicht erfragt\.$/)
    assert.doesNotMatch(`${wish.description.en} ${wish.buildNote!.en}`, /hand,|left hand|right hand/)
})

test("the duration model mirrors the timing constants: 292.3 s typical, 521.1 s when every window runs out; the catalogue shows 4-6 min, slow up to 9", () => {
    assert.deepEqual([SNARC_TIMING.BLANK_MS, SNARC_TIMING.FIXATION_MS, SNARC_TIMING.RESPONSE_LIMIT_MS, SNARC_TIMING.MAIN_FEEDBACK_MS, SNARC_TIMING.PRACTICE_FEEDBACK_CORRECT_MS, SNARC_TIMING.PRACTICE_FEEDBACK_ERROR_MS, SNARC_TIMING.THANKS_MS], [300, 400, 1500, 500, 600, 1500, 1500])
    // the practice feedback times are the platform's (PracticeFeedback; practice.tsx is read as text)
    const practice = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/practice.tsx"), "utf8")
    const constant = (name: string) => Number(new RegExp(`${name} = (\\d+)`).exec(practice)?.[1])
    assert.equal(constant("PRACTICE_FEEDBACK_CORRECT_MS"), SNARC_TIMING.PRACTICE_FEEDBACK_CORRECT_MS)
    assert.equal(constant("PRACTICE_FEEDBACK_ERROR_MS"), SNARC_TIMING.PRACTICE_FEEDBACK_ERROR_MS)
    assert.deepEqual([SNARC_STRUCTURE.PRACTICE_TRIALS * SNARC_STRUCTURE.PARTS, SNARC_STRUCTURE.MAIN_TRIALS, SNARC_STRUCTURE.TRIALS_PER_PART * SNARC_STRUCTURE.PARTS], [16, 160, 160])
    assert.equal(estimateTaskDurationMs(TASK, {}, "typical"), 292300)
    assert.equal(estimateTaskDurationMs(TASK, {}, "limit"), 521100)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 4, max: 6, slowMax: 9 })
    assert.equal(getTaskDurationLabel(TASK, {})?.kind, "range")
})

test("the stage: the fixed heights add up to the 288 px of minStage (336 x 328 window); the digit centred on y = 70; the fields 148 x 80 with 24 px between; the personal figure's axes", () => {
    const G = SNARC_GEOMETRY
    assert.equal(G.STATUS_HEIGHT_PX + G.GAP_PX + G.FIELD_HEIGHT_PX + G.GAP_PX + G.FEEDBACK_HEIGHT_PX + G.GAP_PX + G.ANSWER_HEIGHT_PX, 288)
    assert.equal(SNARC_STAGE.height, 288)
    assert.equal(taskDefinitions[TASK].minStage?.height, 288)
    assert.deepEqual([SNARC_STAGE.width + SNARC_STAGE.chrome.width, SNARC_STAGE.height + SNARC_STAGE.chrome.height], [336, 328])
    assert.deepEqual([G.FIELD_WIDTH_PX, G.FIELD_HEIGHT_PX, G.CENTRE_X, G.CENTRE_Y, G.DIGIT_FONT_PX], [320, 140, 160, 70, 64])
    assert.ok(Math.abs(G.CENTRE_Y + (G.CAP_HEIGHT_EM * G.DIGIT_FONT_PX) / 2 - 92.336) < 1e-9)
    assert.deepEqual([...G.ANSWER_LEFT_PX, G.ANSWER_WIDTH_PX, G.ANSWER_HEIGHT_PX], [0, 172, 148, 80])
    assert.equal(G.ANSWER_LEFT_PX[1] - (G.ANSWER_LEFT_PX[0] + G.ANSWER_WIDTH_PX), 24)
    assert.ok(G.ANSWER_WIDTH_PX >= 44 && G.ANSWER_HEIGHT_PX >= 44)
    const P = SNARC_PERSONAL_PLOT
    assert.deepEqual([P.LEFT + P.STEP_X * 0, P.LEFT + P.STEP_X * 8], [44, 308])
    assert.equal((P.TOP + P.BOTTOM) / 2, P.ZERO_Y)
})

const RUNNER = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/snarc.tsx"), "utf8")
const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]

test("the localisation guard: no digit equals a runtime-copy key or contains a substring key (shared tables included); every runner line of the specification is rendered and translated", () => {
    for (const section of SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const digit of SNARC_DIGITS) {
            const text = String(digit)
            assert.ok(!(text in table.exact), `${section}: ${text}`)
            assert.ok(!table.substringEntries.some(([key]) => text.includes(key)), `${section}: ${text}`)
        }
    }
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    for (const [english, german] of [
        ["Wrong", "Falsch"], ["Too early", "Zu früh"], ["Too slow", "Zu langsam"], ["Correct", "Richtig"],
        ["Left: even · Right: odd", "Links: gerade · Rechts: ungerade"], ["Left: odd · Right: even", "Links: ungerade · Rechts: gerade"],
        ["Too early – wait until the digit appears.", "Zu früh – warte, bis die Ziffer erscheint."],
        ["Left side – key F: even · Right side – key J: odd", "Linke Seite – Taste F: gerade · Rechte Seite – Taste J: ungerade"],
        ["Left field – left thumb: even · Right field – right thumb: odd", "Linkes Feld – linker Daumen: gerade · Rechtes Feld – rechter Daumen: ungerade"],
        ["The task is paused.", "Die Aufgabe ist pausiert."], ["The last trial does not count.", "Der letzte Durchgang zählt nicht."],
        ["Part 1 is done – take a short break. Now the assignment switches:", "Teil 1 ist geschafft – kurze Pause. Jetzt wechselt die Zuordnung:"],
        ["Resume", "Fortsetzen"], ["Keep going", "Weitermachen"], ["End task", "Aufgabe beenden"], ["End", "Beenden"], ["Skip task", "Aufgabe überspringen"],
        ["Start practice", "Übung starten"], ["Repeat practice", "Übung wiederholen"], ["Start part 1", "Teil 1 starten"], ["Done – thank you!", "Geschafft – danke!"],
        ["even", "gerade"], ["odd", "ungerade"], ["Get ready …", "Gleich geht es los …"]
    ]) {
        assert.equal(runner[english], german, english)
        assert.ok(RUNNER.includes(english), english)
    }
    // the practice-end line in its own text nodes (k and p between them), German order kept
    assert.equal(runner["Practice is over: "], "Übung beendet: ")
    assert.equal(runner[" of 8 correct. Part "], " von 8 richtig. Jetzt beginnt Teil ")
})

test("texts: no breakable space between a number and its unit in the task's files and keys; nothing students see before the result names SNARC, MARC, the number line or the size of the digits; the preview shows no parity assignment", () => {
    for (const file of ["src/lib/tasks/snarc.tsx", "src/lib/tasks/snarcPresenter.ts", "src/lib/tasks/snarcLogic.ts"]) {
        const text = fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
        text.split("\n").forEach((line, index) => {
            if (line.trim().startsWith("//")) return
            assert.ok(!BREAKABLE_UNIT.test(line), `${file}:${index + 1}: ${line.trim()}`)
        })
    }
    for (const section of SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [key, value] of Object.entries(table.exact)) {
            assert.ok(!BREAKABLE_UNIT.test(key), key)
            assert.ok(!BREAKABLE_UNIT.test(value), value)
        }
    }
    const keys = [
        "tasks.meta.snarc.description", "tasks.meta.snarc.mobileTouchHint", "tasks.meta.snarc.distribution.label",
        "tasks.library.snarc.studentAction", "tasks.library.snarc.lectureHallFit", "tasks.library.snarc.principle",
        "tasks.library.snarc.projectorOutput", "tasks.library.snarc.resultHint", "tasks.library.snarc.teachingNote",
        "pages.result.classComparison.taskCaptions.snarc", ...Object.values(SNARC_PRESENTER_KEYS)
    ]
    for (const key of keys) {
        assert.ok(!BREAKABLE_UNIT.test(lookup(en, key)), `en ${key}`)
        assert.ok(!BREAKABLE_UNIT.test(lookup(de, key)), `de ${key}`)
    }
    // before the result: the instructions, the runner's screens and the catalogue texts students see
    const forbidden = /SNARC|MARC|Zahlenstrahl|number line|Größe|size|magnitude|klein|small|groß|large|Raum|space/i
    const own = SECONDARY_TASK_RUNTIME_COPY_DE[TASK]
    for (const section of [own.instructions, own.runner]) {
        for (const [key, value] of Object.entries(section?.exact ?? {})) {
            assert.doesNotMatch(key, forbidden, key)
            assert.doesNotMatch(value, forbidden, value)
        }
    }
    for (const key of ["displayName", "description", "mobileTouchHint"]) {
        assert.doesNotMatch(lookup(en, `tasks.meta.snarc.${key}`), forbidden)
        assert.doesNotMatch(lookup(de, `tasks.meta.snarc.${key}`), forbidden)
    }
    assert.doesNotMatch(lookup(en, "tasks.library.snarc.principle"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.library.snarc.principle"), forbidden)
    // the preview: "left (F)" and "right (J)", no parity on its fields
    const preview = RUNNER.slice(RUNNER.indexOf("const PreviewComp"), RUNNER.indexOf("// --- runner"))
    assert.match(preview, /left \(F\)/)
    assert.match(preview, /right \(J\)/)
    assert.doesNotMatch(preview, /ParityWord|>even<|>odd</)
})

test("the literature check (Step L, entry 55): its changes 1, 2, 4 and 5 in the shipped texts, no unconfirmed source or verification marker in any shipped text, no literature number", () => {
    const shipped = [
        ...["studentAction", "principle", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"].flatMap((key) => [lookup(en, `tasks.library.snarc.${key}`), lookup(de, `tasks.library.snarc.${key}`)]),
        ...Object.values(SNARC_PRESENTER_KEYS).flatMap((key) => [lookup(en, key), lookup(de, key)]),
        lookup(en, "pages.result.classComparison.taskCaptions.snarc"),
        lookup(de, "pages.result.classComparison.taskCaptions.snarc"),
        RUNNER
    ]
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    shipped.push(wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "")
    const guide = fs.readFileSync(path.resolve(process.cwd(), "docs/INSTRUCTOR-GUIDE.md"), "utf8")
    // this task's regions of the guide (the marker strings composed, so the marker check does not read them)
    const tag = ["b6", "55"].join(":")
    const openMarker = `<!-- >>> ${tag} -->`
    const closeMarker = `<!-- <<< ${tag} -->`
    const marked = guide.split(openMarker).slice(1).map((part) => part.split(closeMarker)[0]).join(" ")
    // after the integration strips the markers, the whole guide stands in for the task's regions
    const guideRegion = marked || guide
    const changelog = fs.readFileSync(path.resolve(process.cwd(), "CHANGELOG.md"), "utf8")
    const markerStart = changelog.indexOf(openMarker)
    const block = markerStart >= 0 ? changelog.slice(markerStart, changelog.indexOf(closeMarker)) : changelog.slice(changelog.indexOf("## v0.20.2"), changelog.indexOf("## v0.20.1"))
    for (const text of [...shipped, guideRegion, block]) {
        assert.doesNotMatch(text, /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i)
        assert.doesNotMatch(text, /Viarouge|van Dijck, Georges|Cipora, van Dijck|weniger als in vielen Laborstudien|fewer than in many lab studies/)
    }
    // change 1 and 5 (lectureHallFit), 2 (teachingNote), 4 (methods description)
    assert.match(lookup(de, "tasks.library.snarc.lectureHallFit"), /10 Durchgänge je Ziffer und Seite, für den Hörsaal kurz gehalten\./)
    assert.match(lookup(en, "tasks.library.snarc.lectureHallFit"), /10 trials per digit and side, kept short for the lecture hall\./)
    assert.match(lookup(de, "tasks.library.snarc.lectureHallFit"), /Für genau dieses Design ist kein publizierter Vergleichswert bekannt\.$/)
    assert.match(lookup(en, "tasks.library.snarc.lectureHallFit"), /no published reference value is known for exactly this design\.$/)
    assert.match(lookup(de, "tasks.library.snarc.teachingNote"), /Wie deutlich und in welche Richtung sich der Effekt zeigt, hängt mit Lese- und Zählgewohnheiten zusammen \(Shaki, Fischer & Petrusic, 2009; Fischer, 2008\), und er lässt sich durch den Kontext verschieben;/)
    assert.match(lookup(en, "tasks.library.snarc.teachingNote"), /How clearly and in which direction the effect shows is linked to reading and counting habits \(Shaki, Fischer & Petrusic, 2009; Fischer, 2008\), and it can be shifted by context;/)
    assert.match(lookup(de, SNARC_PRESENTER_KEYS.methods), /Für Touch nimmt die Planungssimulation mehr Streuung an; die Steigung ist ein Unterschied innerhalb der Person\./)
    assert.match(lookup(en, SNARC_PRESENTER_KEYS.methods), /For touch the planning simulation assumes more variable answers; the slope is a difference within each person\./)
    assert.doesNotMatch(lookup(de, SNARC_PRESENTER_KEYS.methods), /Touch-Antworten sind meist langsamer/)
    // change 3: the guide's sketch to question 3 names the own planning simulation, not the check
    if (marked.trim()) {
        const region = guideRegion.replace(/\s+/g, " ")
        assert.match(region, /own planning simulation: split-half depending on the assumption about 0\.3–0\.5/)
        assert.doesNotMatch(region, /literature check/i)
    }
    // the citations of the library texts: only the whitelist's
    for (const locale of [en, de]) {
        for (const key of ["lectureHallFit", "teachingNote"]) {
            const text = lookup(locale, `tasks.library.snarc.${key}`)
            for (const year of text.match(/\d{4}\)/g) ?? []) assert.ok(["1993)", "1996)", "2008)"].includes(year), year)
        }
    }
})
