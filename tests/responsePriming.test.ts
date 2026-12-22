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
import {
    buildResponsePrimingPlan,
    buildRprTrialRecord,
    checkRprPresentation,
    classifyRprMainTrial,
    computeResponsePrimingSummary,
    decodeRprIdToken,
    decodeRprMainToken,
    decodeRprMainTrials,
    drawSimulatedRprProfile,
    isRprEndRecord,
    recomputeResponsePrimingFromTokens,
    reconcileSimulatedResponsePrimingSummary,
    rprCountLongIntervals,
    rprDeadlineFrame,
    rprFramePlan,
    rprFramePlanCode,
    rprIdToken,
    rprIrregularDisplay,
    rprMainToken,
    rprRefreshTooSlow,
    rprStepOrder,
    simulateResponsePrimingRecords,
    RPR_MAIN_CONSTRAINTS,
    RPR_SUMMARY_KEYS,
    type RprAnswer,
    type RprEndRecord,
    type RprFrameLog,
    type RprFramePlan,
    type RprInput,
    type RprInterruption,
    type RprMeasurement,
    type RprPlannedTrial,
    type RprRecord,
    type RprSegment,
    type RprSequenceStep
} from "../src/lib/tasks/responsePrimingLogic"
import { chevronAngles, chevronBox, fixationStrokes, generateRprMasks, rprCountCrossings, rprMasks, rprStrokeInside, targetAngles } from "../src/lib/tasks/responsePrimingMaterials"
import { formatRprSigned, responsePrimingAnnotations, rprInterval, RESPONSE_PRIMING_PRESENTER_KEYS } from "../src/lib/tasks/responsePrimingPresenter"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { GERMAN_TASK_RUNTIME_COPY as SECONDARY_TASK_RUNTIME_COPY_DE } from "../src/lib/tasks/runtimeCopy/index"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    RESPONSE_PRIMING_TASK_VERSION,
    RPR_GENERATOR_VERSION,
    RPR_GEOMETRY,
    RPR_MATERIAL_VERSION,
    RPR_STAGE,
    RPR_STRUCTURE,
    RPR_THRESHOLDS,
    RPR_TIMING,
    responsePrimingQualifies,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { tQuantile975 } from "../src/lib/tasks/statUtils"
import { countCompletedTrials } from "../src/lib/trialCount"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value === "string") return value
    if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value.join("\n")
    throw new Error(`missing message ${key}`)
}
const TASK = "response_priming"
const PRESENTER = "pages.instructorSession.results.presenter"
const RUNNER = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/response_priming.tsx"), "utf8")
const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
// a breakable space between a number and %, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
const NB = " "

// --- helpers -----------------------------------------------------------------------

const F60 = 1000 / 60
const PLAN60 = rprFramePlan(F60)

// the frame log of a regular presentation (prime and mask / empty field as planned)
function logOf(planned: RprPlannedTrial, identification: boolean, plan: RprFramePlan = PLAN60, frameMs = F60, stall = false): RprFrameLog {
    const onsets: Partial<Record<RprSequenceStep, number>> = {}
    const intervals: Partial<Record<RprSequenceStep, number[]>> = {}
    let time = 20000
    for (const step of rprStepOrder(planned.condition, identification)) {
        onsets[step] = time
        const frames = step === "fixation" ? 24 : step === "prime" ? plan.prime : step === "blankAfter" ? 12 : step === "after" || step === "question" ? 0 : plan.mask
        const values = Array.from({ length: frames }, () => frameMs)
        // a stall: one interval of three frames in the prime (the next step one frame late)
        if (stall && step === "prime") {
            values[0] = 3 * frameMs
            time += 2 * frameMs
        }
        intervals[step] = values
        time += frames * frameMs
    }
    return { onsets, intervals }
}

interface Spec {
    // the answer: right (default) or wrong direction, its time from the target
    wrong?: boolean
    rt?: number
    none?: boolean
    early?: boolean
    interruption?: RprInterruption
    stall?: boolean
    method?: RprInput
    presses?: number
}

function trialOf(segment: RprSegment, index: number, planned: RprPlannedTrial, spec: Spec = {}, round = segment === "practice" ? 1 : 0) {
    const identification = segment === "id"
    const right = identification ? planned.prime : planned.target
    const other = right === "l" ? "r" : "l"
    let answer: RprAnswer | null = null
    if (!spec.none && !spec.interruption) {
        answer = { direction: spec.wrong ? other : right, method: spec.method ?? "key", timeMs: spec.early ? null : spec.rt ?? 500 }
    }
    const log = spec.interruption ? { onsets: { fixation: 19000 }, intervals: {} } : logOf(planned, identification, PLAN60, F60, spec.stall)
    return buildRprTrialRecord({ segment, round, index, planned, answer, interruption: spec.interruption ?? null, log, frameMs: F60, plan: PLAN60, earlyPresses: spec.presses ?? 0 })
}

function measurement(segment: RprSegment, frameMs = 16.667, overrides: Partial<RprMeasurement> = {}): RprMeasurement {
    return { segment, frameMs, plan: rprFramePlanCode(rprFramePlan(frameMs)), longIntervals: 0, refused: false, irregular: false, ...overrides }
}

function endRecord(overrides: Partial<RprEndRecord> = {}): RprEndRecord {
    return {
        kind: "end",
        skipped: false,
        displayTooSlow: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 7,
        generatorVersion: RPR_GENERATOR_VERSION,
        materialVersion: RPR_MATERIAL_VERSION,
        uiLanguage: "de",
        devicePixelRatio: 1,
        durationSec: 350,
        practiceRounds: 1,
        measurements: (["practice", "block1", "block2", "id"] as const).map((segment) => measurement(segment)),
        ...overrides
    }
}

// A run of a plan: main(planned, nthInCell) and id(planned, nthInCondition) give each trial's answer
function runOf(options: {
    seed?: number
    main?: (planned: RprPlannedTrial, nthInCell: number) => Spec
    id?: (planned: RprPlannedTrial, nthInCondition: number) => Spec
    blocks?: 0 | 1 | 2
    blockTrials?: number
    idTrials?: number
    end?: Partial<RprEndRecord>
} = {}): RprRecord[] {
    const plan = buildResponsePrimingPlan(options.seed ?? 7)
    const records: RprRecord[] = []
    plan.practice[0].forEach((planned, index) => records.push(trialOf("practice", index, planned)))
    const seen = new Map<string, number>()
    for (const block of [0, 1] as const) {
        if (block >= (options.blocks ?? 2)) break
        const segment: RprSegment = block === 0 ? "block1" : "block2"
        plan.blocks[block].slice(0, block === (options.blocks ?? 2) - 1 ? options.blockTrials ?? 84 : 84).forEach((planned, index) => {
            const cell = `${planned.condition}${planned.compat}`
            const nth = seen.get(cell) ?? 0
            seen.set(cell, nth + 1)
            records.push(trialOf(segment, index, planned, options.main?.(planned, nth) ?? {}))
        })
    }
    const seenId = new Map<string, number>()
    plan.id.slice(0, options.idTrials ?? ((options.blocks ?? 2) === 2 ? 24 : 0)).forEach((planned, index) => {
        const nth = seenId.get(planned.condition) ?? 0
        seenId.set(planned.condition, nth + 1)
        records.push(trialOf("id", index, planned, options.id?.(planned, nth) ?? {}))
    })
    records.push(endRecord(options.end))
    return records
}

function summaryOf(records: readonly RprRecord[]): Record<string, unknown> {
    return computeResponsePrimingSummary(records) as unknown as Record<string, unknown>
}

// the median of a cell is exactly base (+ effect when incompatible): the jitter -10/0/+10 is symmetric
function personWith(options: { base?: number; effects?: { v: number; k: number; l: number }; id?: { v: number; k: number; l: number }; method?: RprInput; uiLanguage?: string; end?: Partial<RprEndRecord>; seed?: number; main?: (planned: RprPlannedTrial, nth: number) => Spec | null } = {}): Record<string, unknown> {
    const base = options.base ?? 500
    const effects = options.effects ?? { v: 45, k: 20, l: -10 }
    const id = options.id ?? { v: 8, k: 5, l: 4 }
    return summaryOf(runOf({
        seed: options.seed,
        main: (planned, nth) => options.main?.(planned, nth) ?? { rt: base + (planned.compat === "i" ? effects[planned.condition] : 0) + ((nth % 3) - 1) * 10, method: options.method },
        id: (planned, nth) => ({ wrong: nth >= id[planned.condition], rt: 900, method: options.method }),
        end: { uiLanguage: options.uiLanguage ?? "de", ...options.end }
    }))
}

// --- the plan ------------------------------------------------------------------------

test("the plan over 200 seeds: 2 x 84 with v 12, k 36, l 36 per block, halves per cell, directions and places balanced; the run limits across the block boundary; never the same mask twice in a row; the practice and the identification part; one seed one plan", () => {
    for (let seed = 1; seed <= 200; seed++) {
        const plan = buildResponsePrimingPlan(seed * 7919)
        assert.equal(plan.generatorVersion, RPR_GENERATOR_VERSION)
        for (const block of plan.blocks) {
            assert.equal(block.length, 84)
            for (const [condition, count] of [["v", 12], ["k", 36], ["l", 36]] as const) {
                const trials = block.filter((trial) => trial.condition === condition)
                assert.equal(trials.length, count)
                for (const compat of ["c", "i"] as const) {
                    const cell = trials.filter((trial) => trial.compat === compat)
                    assert.equal(cell.length, count / 2)
                    assert.equal(cell.filter((trial) => trial.target === "l").length, count / 4)
                    assert.equal(cell.filter((trial) => trial.position === "a").length, count / 4)
                }
            }
            for (const trial of block) {
                assert.equal(trial.prime === trial.target, trial.compat === "c")
                assert.equal(trial.mask === null, trial.condition === "v")
            }
        }
        const main = [...plan.blocks[0], ...plan.blocks[1]]
        assert.equal(satisfiesConstraints(main, RPR_MAIN_CONSTRAINTS), true, `seed ${seed}`)
        const runOfAt = (key: (trial: RprPlannedTrial) => string) => {
            let longest = 1
            let current = 1
            for (let index = 1; index < main.length; index++) {
                current = key(main[index]) === key(main[index - 1]) ? current + 1 : 1
                longest = Math.max(longest, current)
            }
            return longest
        }
        assert.ok(runOfAt((trial) => trial.condition) <= 3)
        assert.ok(runOfAt((trial) => trial.compat) <= 4)
        assert.ok(runOfAt((trial) => trial.target) <= 4)
        assert.ok(runOfAt((trial) => trial.position) <= 4)
        const masked = main.filter((trial) => trial.mask !== null)
        for (let index = 1; index < masked.length; index++) assert.notEqual(masked[index].mask, masked[index - 1].mask)
        for (const practice of plan.practice) {
            assert.equal(practice.length, 12)
            assert.deepEqual(practice.slice(0, 2).map((trial) => trial.condition), ["v", "v"])
            for (const condition of ["v", "k", "l"] as const) assert.equal(practice.filter((trial) => trial.condition === condition).length, 4)
            for (let index = 2; index < practice.length; index++) {
                assert.ok(!(practice[index].condition === practice[index - 1].condition && practice[index].condition === practice[index - 2].condition))
            }
        }
        assert.equal(plan.id.length, 24)
        for (const condition of ["v", "k", "l"] as const) {
            const trials = plan.id.filter((trial) => trial.condition === condition)
            assert.equal(trials.length, 8)
            for (const prime of ["l", "r"] as const) {
                for (const compat of ["c", "i"] as const) {
                    const cell = trials.filter((trial) => trial.prime === prime && trial.compat === compat)
                    assert.equal(cell.length, 2)
                    assert.deepEqual(cell.map((trial) => trial.position).sort(), ["a", "b"])
                }
            }
        }
    }
    assert.deepEqual(buildResponsePrimingPlan(4242), buildResponsePrimingPlan(4242))
    assert.notDeepEqual(buildResponsePrimingPlan(4242).blocks[0], buildResponsePrimingPlan(4243).blocks[0])
})

test("the material: 24 masks, the same at every call; 20 strokes of 10-20 px inside the 48 x 48 square, at least 10 crossing the prime's square; the generator ends with an edge-only random source; the arrows' geometry", () => {
    const masks = generateRprMasks()
    assert.equal(masks.length, 24)
    assert.deepEqual(masks, generateRprMasks())
    assert.deepEqual(rprMasks(), masks)
    for (const mask of masks) {
        assert.equal(mask.strokes.length, 20)
        assert.ok(mask.crossings >= 10)
        assert.equal(rprCountCrossings(mask.strokes), mask.crossings)
        for (const stroke of mask.strokes) {
            assert.ok(Number.isInteger(stroke.length) && stroke.length >= 10 && stroke.length <= 20)
            assert.ok(Number.isInteger(stroke.angle) && stroke.angle >= 0 && stroke.angle <= 179)
            assert.ok(Number.isInteger(stroke.x) && Number.isInteger(stroke.y))
            assert.ok(rprStrokeInside(stroke))
        }
    }
    // only edge values (0 or almost 1): it still ends with 24 masks of 10 crossings
    let flip = 0
    const edges = generateRprMasks(() => (flip++ % 2 === 0 ? 0 : 0.999999), 24)
    assert.equal(edges.length, 24)
    for (const mask of edges) assert.ok(mask.crossings >= 10 && mask.strokes.every((stroke) => rprStrokeInside(stroke)))
    // the prime 24 x 24 at (160, 92); the targets 48 x 48 above (y 12-60) and below (y 124-172), 8 px from the mask square (68-116)
    const G = RPR_GEOMETRY
    assert.deepEqual(chevronBox(G.CENTRE_X, G.CENTRE_Y, G.PRIME_HALF_PX), { left: 148, right: 172, top: 80, bottom: 104 })
    assert.deepEqual(chevronBox(G.CENTRE_X, G.TARGET_Y.a, G.TARGET_HALF_PX), { left: 136, right: 184, top: 12, bottom: 60 })
    assert.deepEqual(chevronBox(G.CENTRE_X, G.TARGET_Y.b, G.TARGET_HALF_PX), { left: 136, right: 184, top: 124, bottom: 172 })
    assert.equal(G.CENTRE_Y - G.MASK_HALF_PX - (G.TARGET_Y.a + G.TARGET_HALF_PX), 8)
    assert.equal(G.TARGET_Y.b - G.TARGET_HALF_PX - (G.CENTRE_Y + G.MASK_HALF_PX), 8)
    // pointing right: angle A's tip at the centre, angle B's at centre + W; left mirrored
    assert.deepEqual(chevronAngles(160, 92, 12, "r").map((angle) => angle[1].x), [160, 172])
    assert.deepEqual(chevronAngles(160, 92, 12, "l").map((angle) => angle[1].x), [160, 148])
    assert.deepEqual(targetAngles("l", "b")[1][1], { x: 136, y: 148 })
    assert.deepEqual(fixationStrokes(), [{ x1: 154, y1: 92, x2: 166, y2: 92 }, { x1: 160, y1: 86, x2: 160, y2: 98 }])
})

// --- frames --------------------------------------------------------------------------

test("the frame plan: nominal rates 50-240 Hz (2/5, 2/6, 3/8, 3/9, 3/10, 4/12, 5/14, 6/17, 8/24), also for jittered medians; no nominal rate gives R = x; the display check below 49.5 frames per second; long intervals and the irregular-display rule", () => {
    const expected: Array<[number, number, number]> = [[50, 2, 5], [60, 2, 6], [75, 3, 8], [90, 3, 9], [100, 3, 10], [120, 4, 12], [144, 5, 14], [165, 6, 17], [240, 8, 24]]
    for (const [rate, prime, mask] of expected) {
        assert.deepEqual(rprFramePlan(1000 / rate), { rate, prime, mask }, `${rate} Hz`)
        assert.equal(rprFramePlanCode(rprFramePlan(1000 / rate)), `${rate}:${prime},${mask}`)
    }
    for (const [median, code] of [[11.1, "90:3,9"], [11.12, "90:3,9"], [13.32, "75:3,8"], [13.34, "75:3,8"], [6.05, "165:6,17"], [6.07, "165:6,17"], [16.6, "60:2,6"], [16.73, "60:2,6"], [18.0, "x:2,6"]] as const) {
        assert.equal(rprFramePlanCode(rprFramePlan(median)), code, `${median}`)
    }
    // the display check: a 50-Hz display passes, 30 Hz is refused; no plausible median is refused
    assert.equal(rprRefreshTooSlow(20), false)
    assert.equal(rprRefreshTooSlow(1000 / 49.6), false)
    assert.equal(rprRefreshTooSlow(1000 / 49.4), true)
    assert.equal(rprRefreshTooSlow(33.333), true)
    assert.equal(rprRefreshTooSlow(null), true)
    assert.equal(rprCountLongIntervals([16.7, 16.7, 26, 16.7, 40, 30], 16.667), 3)
    assert.equal(rprIrregularDisplay(3, 0, 0), true)
    assert.equal(rprIrregularDisplay(2, 84, 20), false)
    assert.equal(rprIrregularDisplay(2, 84, 21), true)
    assert.equal(rprIrregularDisplay(0, 0, 0), false)
})

test("the deadline: at 60 Hz the window closes at the frame at 1500.0 ms, at 75 Hz at 1506.7 ms, never earlier; an answer at 1503 ms is too slow with its direction and time; the identification closes after 4 s", () => {
    const frames = (hz: number) => Array.from({ length: Math.ceil(hz * 3) }, (_, index) => (index * 1000) / hz)
    assert.ok(Math.abs((rprDeadlineFrame(0, frames(60), 1500) as number) - 1500) < 1e-9)
    assert.ok(Math.abs((rprDeadlineFrame(0, frames(75), 1500) as number) - 1506.667) < 1e-3)
    for (const hz of [50, 60, 75, 90, 100, 120, 144, 165]) assert.ok((rprDeadlineFrame(0, frames(hz), 1500) as number) >= 1500)
    const late = classifyRprMainTrial({ target: "r", answer: { direction: "l", method: "key", timeMs: 1503 }, interruption: null, frameFault: false })
    assert.deepEqual(late, { status: "s", response: "l", method: "key", rtMs: 1503 })
    assert.equal(RPR_TIMING.ID_LIMIT_MS, 4000)
    assert.equal(RPR_TIMING.RESPONSE_LIMIT_MS, 1500)
    // the runner's own frame loop ends the window, the hook has no closing time
    assert.match(RUNNER, /startDeadline\(timestamp, RPR_TIMING\.RESPONSE_LIMIT_MS, presentationId\)/)
    assert.match(RUNNER, /startDeadline\(timestamp, RPR_TIMING\.ID_LIMIT_MS, presentationId\)/)
    assert.match(RUNNER, /if \(timestamp - onset >= limit\)/)
})

test("the classification: technical (h, w, z, then u) > a (before the target or under 150 ms) > s > f > v; the presentation check gives u for a stall in the prime or the mask window; the measured durations and SOAs", () => {
    const classify = (answer: RprAnswer | null, interruption: RprInterruption | null = null, frameFault = false) => classifyRprMainTrial({ target: "l", answer, interruption, frameFault }).status
    assert.equal(classify({ direction: "l", method: "key", timeMs: 500 }), "v")
    assert.equal(classify({ direction: "r", method: "key", timeMs: 500 }), "f")
    assert.equal(classify({ direction: "l", method: "key", timeMs: 149 }), "a")
    assert.equal(classify({ direction: "l", method: "key", timeMs: 150 }), "v")
    assert.equal(classify({ direction: "l", method: "touch", timeMs: null }), "a")
    assert.equal(classify({ direction: "l", method: "key", timeMs: 1500 }), "v")
    assert.equal(classify(null), "s")
    assert.equal(classify({ direction: "l", method: "key", timeMs: 500 }, "w", true), "w")
    assert.equal(classify({ direction: "l", method: "key", timeMs: 500 }, null, true), "u")
    for (const condition of ["v", "k", "l"] as const) {
        const planned: RprPlannedTrial = { condition, compat: "c", target: "l", prime: "l", position: "a", mask: condition === "v" ? null : 3 }
        const regular = checkRprPresentation({ condition, identification: false, plan: PLAN60, frameMs: F60, log: logOf(planned, false) })
        assert.equal(regular.fault, false, condition)
        assert.ok(Math.abs((regular.primeMs as number) - 33.333) < 0.01)
        assert.ok(Math.abs((regular.maskMs as number) - 100) < 0.01)
        assert.ok(Math.abs((regular.soaMs as number) - (condition === "k" ? 33.333 : 133.333)) < 0.01, condition)
        assert.equal(checkRprPresentation({ condition, identification: false, plan: PLAN60, frameMs: F60, log: logOf(planned, false, PLAN60, F60, true) }).fault, true, condition)
        assert.equal(trialOf("block1", 0, planned, { stall: true }).status, "u")
    }
    assert.deepEqual(rprStepOrder("k", true), ["fixation", "prime", "maskTarget", "blankAfter", "question"])
    assert.deepEqual(rprStepOrder("v", false), ["fixation", "prime", "blank", "target", "after"])
    assert.deepEqual(rprStepOrder("l", false), ["fixation", "prime", "mask", "target", "after"])
})

// --- tokens and limits ---------------------------------------------------------------

test("the tokens: <b><c><t><o><r><st><m><rt> and <b><c><p><o><r><st><m><ms>, at most 11 characters; every status, every input, no answer and rt over 1500 decode back", () => {
    const base = { condition: "k" as const, compat: "i" as const, target: "r" as const, prime: "l" as const, position: "b" as const }
    const statuses = ["v", "f", "a", "s", "h", "w", "z", "u"] as const
    const inputs = ["key", "touch", "mouse", "pen", "assistive"] as const
    for (const status of statuses) {
        for (const method of inputs) {
            const token = rprMainToken({ ...base, response: "r", status, method, rtMs: 1712 })
            assert.ok(token.length <= 11)
            assert.deepEqual(decodeRprMainToken(token), { condition: "k", compat: "i", target: "r", position: "b", response: "r", status, method, rtMs: 1712 })
        }
    }
    assert.equal(rprMainToken({ ...base, response: null, status: "s", method: null, rtMs: null }), "kirb-s-x")
    assert.deepEqual(decodeRprMainToken("kirb-s-x"), { condition: "k", compat: "i", target: "r", position: "b", response: null, status: "s", method: null, rtMs: null })
    const idToken = rprIdToken({ ...base, response: "l", status: "v", method: "touch", rtMs: 1234 })
    assert.equal(idToken, "kilblvt1234")
    assert.deepEqual(decodeRprIdToken(idToken), { condition: "k", compat: "i", prime: "l", position: "b", response: "l", status: "v", method: "touch", ms: 1234 })
    assert.equal(decodeRprIdToken("kilblft1234"), null)
    assert.equal(decodeRprMainToken("xxxx"), null)
})

test("summary limits: 48 keys (at most 50), every string at most 400 characters (trials1 at most 335, trialsPractice 143 after interrupted practice trials, trialsId 287), the request at most 16 KB and accepted", () => {
    const plan = buildResponsePrimingPlan(99)
    const records: RprRecord[] = []
    const worst = (segment: RprSegment, index: number, planned: RprPlannedTrial, round = 0) => trialOf(segment, index, planned, { rt: 99999, method: "assistive", presses: 99 }, round)
    for (const round of [1, 2]) {
        plan.practice[round - 1].forEach((planned, index) => {
            // three voided attempts before each practice trial
            records.push(trialOf("practice", index, planned, { interruption: "h" }, round), trialOf("practice", index, planned, { interruption: "w" }, round), trialOf("practice", index, planned, { interruption: "z" }, round))
            records.push(worst("practice", index, planned, round))
        })
    }
    plan.blocks[0].forEach((planned, index) => records.push(worst("block1", index, planned)))
    plan.blocks[1].forEach((planned, index) => records.push(worst("block2", index, planned)))
    plan.id.forEach((planned, index) => records.push(worst("id", index, planned)))
    const measurements = (["practice", "practice", "block1", "block1", "block1", "block2", "id"] as const).map((segment, index) => measurement(segment, index % 2 === 0 ? 16.667 : 8.333))
    records.push(endRecord({ durationSec: 99999, devicePixelRatio: 3.125, practiceRounds: 2, measurements }))
    const summary = summaryOf(records)
    assert.equal(Object.keys(summary).length, 48)
    assert.deepEqual(Object.keys(summary), [...RPR_SUMMARY_KEYS])
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    for (const key of ["trials1", "trials2", "trials3", "trials4", "trials5", "trials6"]) {
        const value = summary[key] as string
        assert.equal(value.split(";").length, 28, key)
        assert.equal(value.length, 335, key)
    }
    assert.equal((summary.trialsPractice as string).split(";").length, 12)
    assert.equal((summary.trialsPractice as string).length, 143)
    assert.equal((summary.trialsId as string).length, 287)
    // a plan changed within a segment: first>last
    assert.equal(summary.framePlan, "60:2,6>120:4,12|60:2,6>60:2,6|120:4,12|60:2,6")
    assert.equal(countCompletedTrials(records), 192)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: RESPONSE_PRIMING_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 192, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-11-06T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

// --- scoring -------------------------------------------------------------------------

test("the scoring: hand-made trials give the cell medians, the three effects (incompatible minus compatible), statusByCell, technicalByCause, the identification values; the tokens rebuild the same effects", () => {
    const summary = personWith({ id: { v: 8, k: 4, l: 6 } })
    assert.deepEqual([summary.rtVisC, summary.rtVisI, summary.rtShortC, summary.rtShortI, summary.rtLongC, summary.rtLongI], [500, 545, 500, 520, 500, 490])
    assert.deepEqual([summary.effectVisible, summary.effectMaskedShort, summary.effectMaskedLong], [45, 20, -10])
    assert.equal(summary.validByCell, "12|12|36|36|36|36")
    assert.equal(summary.statusByCell, "12|0|0|0|0;12|0|0|0|0;36|0|0|0|0;36|0|0|0|0;36|0|0|0|0;36|0|0|0|0")
    assert.equal(summary.idPctByCondition, "100|50|75")
    // 10 of 16 = 62.5 -> 63
    assert.equal(summary.idMaskedPct, 63)
    const cells = (summary.idByCell as string).split("|").map((cell) => cell.split("/").map(Number))
    assert.deepEqual(cells.map(([, total]) => total), [4, 4, 4, 4, 4, 4])
    assert.equal(cells[0][0] + cells[1][0], 8)
    assert.equal(cells[2][0] + cells[3][0], 4)
    assert.equal(cells[4][0] + cells[5][0], 6)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.qualityExclude, false)
    assert.equal(responsePrimingQualifies(summary), true)
    assert.equal(taskDefinitions[TASK].distribution.getValue(summary), 20)
    const rebuilt = recomputeResponsePrimingFromTokens(summary)
    assert.deepEqual(rebuilt.effects, { effectMaskedShort: 20, effectMaskedLong: -10, effectVisible: 45 })
    assert.equal(decodeRprMainTrials(summary).length, 168)
    // the statuses of one cell: f, a, s, h, w, z, u in the unmasked incompatible cell
    const mixed = personWith({
        main: (planned, nth) => {
            if (planned.condition !== "v" || planned.compat !== "i") return null
            const specs: Spec[] = [{ wrong: true }, { early: true }, { none: true }, { interruption: "h" }, { interruption: "w" }, { interruption: "z" }, { stall: true }, { rt: 120 }, { rt: 1600 }]
            return specs[nth] ?? { rt: 545 }
        }
    })
    assert.equal((mixed.statusByCell as string).split(";")[1], "3|1|2|2|4")
    assert.equal(mixed.technicalByCause, "1|1|1|1")
    // 3 valid of 12: the effect without a mask is empty, the masked ones stay
    assert.equal(mixed.effectVisible, null)
    assert.deepEqual([mixed.effectMaskedShort, mixed.effectMaskedLong], [20, -10])
    // "large arrow correct" over the intact trials; the token of the late answer keeps r and rt
    assert.ok(decodeRprMainTrials(mixed).some((trial) => trial.status === "s" && trial.rtMs === 1600 && trial.response !== null))
})

test("the minimums: 21 valid in a masked cell empty both masked effects (tooFew, not excluded); 5 valid in an unmasked cell empty only the effect without a mask; 22 and 6 are enough; a missing value is never 0", () => {
    const masked21 = personWith({ main: (planned, nth) => (planned.condition === "k" && planned.compat === "c" && nth >= 21 ? { wrong: true } : null) })
    assert.deepEqual([masked21.effectMaskedShort, masked21.effectMaskedLong, masked21.effectVisible], [null, null, null])
    assert.equal(masked21.effectReason, "tooFew")
    assert.equal(masked21.qualityExclude, false)
    assert.equal(masked21.rtShortC, null)
    assert.equal(taskDefinitions[TASK].distribution.getValue(masked21), null)
    const masked22 = personWith({ main: (planned, nth) => (planned.condition === "l" && planned.compat === "i" && nth >= 22 ? { wrong: true } : null) })
    assert.equal(typeof masked22.effectMaskedLong, "number")
    const visible5 = personWith({ main: (planned, nth) => (planned.condition === "v" && planned.compat === "c" && nth >= 5 ? { wrong: true } : null) })
    assert.equal(visible5.effectVisible, null)
    assert.deepEqual([visible5.effectMaskedShort, visible5.effectMaskedLong], [20, -10])
    assert.equal(visible5.effectReason, null)
    const visible6 = personWith({ main: (planned, nth) => (planned.condition === "v" && planned.compat === "i" && nth >= 6 ? { wrong: true } : null) })
    assert.equal(typeof visible6.effectVisible, "number")
    for (const summary of [masked21, visible5]) {
        for (const key of ["effectMaskedShort", "effectMaskedLong", "effectVisible", "rtVisC", "rtVisI", "rtShortC", "rtShortI", "rtLongC", "rtLongI"]) assert.notEqual(summary[key], 0)
    }
})

test("the run's outcomes: skipped, skipped at the display check, ended in block 1 / at the practice end / before the identification part / in it, a repeat; a changed plan old>new; refusals and notices counted", () => {
    const skipped = summaryOf([endRecord({ skipped: true, abortPhase: null, measurements: [] })])
    assert.deepEqual([skipped.skipped, skipped.effectReason, skipped.qualityExclude, skipped.mainTrials, skipped.abortPhase], [true, "skipped", true, 0, null])
    const slow = summaryOf([endRecord({ skipped: true, displayTooSlow: true, abortPhase: "practice", measurements: [measurement("practice", 33.333, { refused: true })] })])
    assert.deepEqual([slow.skipped, slow.effectReason, slow.qualityExclude, slow.abortPhase, slow.slowDisplayCount], [true, "displayTooSlow", true, "practice", 1])
    assert.equal(slow.framePlan, "x:1,3|x|x|x")
    const block1 = summaryOf(runOf({ blocks: 1, blockTrials: 40, end: { endedEarly: true, abortPhase: "block1" } }))
    assert.deepEqual([block1.endedEarly, block1.abortPhase, block1.effectReason, block1.qualityExclude, block1.mainTrials], [true, "block1", "endedEarly", true, 40])
    assert.equal(block1.effectMaskedShort, null)
    const practiceEnd = summaryOf(runOf({ blocks: 0, end: { endedEarly: true, abortPhase: "practice" } }))
    assert.deepEqual([practiceEnd.abortPhase, practiceEnd.effectReason, practiceEnd.qualityExclude], ["practice", "endedEarly", true])
    // ended on the screen before the identification part or in it: the main values stay
    for (const idTrials of [0, 10]) {
        const summary = personWith({ end: { endedEarly: true, abortPhase: "id" }, main: () => null })
        const ended = summaryOf(runOf({ idTrials, main: (planned, nth) => ({ rt: 500 + (planned.compat === "i" ? ({ v: 45, k: 20, l: -10 } as const)[planned.condition] : 0) + ((nth % 3) - 1) * 10 }), end: { endedEarly: true, abortPhase: "id" } }))
        assert.deepEqual([ended.endedEarly, ended.abortPhase, ended.effectReason, ended.qualityExclude], [true, "id", null, false])
        assert.deepEqual([ended.effectMaskedShort, ended.effectMaskedLong, ended.effectVisible], [20, -10, 45])
        assert.deepEqual([ended.idByCell, ended.idPctByCondition, ended.idMaskedPct], [null, null, null])
        assert.equal(responsePrimingQualifies(ended), true)
        assert.equal(summary.qualityExclude, false)
    }
    const repeat = personWith({ end: { repeat: true } })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, repeat.effectMaskedShort], [true, true, 20])
    assert.equal(taskDefinitions[TASK].distribution.getValue(repeat), null)
    const changed = personWith({ end: { measurements: [measurement("practice"), measurement("block1"), measurement("block1", 16.667, { longIntervals: 3, irregular: true }), measurement("block2", 8.333), measurement("id", 8.333)] } })
    assert.equal(changed.framePlan, "60:2,6|60:2,6|120:4,12|120:4,12")
    assert.equal(changed.frameMs, "16.667|16.667|8.333|8.333")
    assert.equal(changed.irregularNotices, 1)
})

// --- the class view -------------------------------------------------------------------

function classOf(): Array<Record<string, unknown>> {
    return [
        personWith(), personWith({ effects: { v: 60, k: 30, l: -20 } }), personWith({ effects: { v: 30, k: 10, l: 0 }, uiLanguage: "en" }),
        personWith({ effects: { v: 50, k: 25, l: -15 }, method: "touch", base: 560 }), personWith({ effects: { v: 40, k: 15, l: -5 }, id: { v: 7, k: 4, l: 3 } }),
        personWith({ effects: { v: 55, k: 20, l: -25 } }), personWith({ effects: { v: 45, k: 5, l: 10 } }),
        // no value without a mask (5 valid in vC)
        personWith({ main: (planned, nth) => (planned.condition === "v" && planned.compat === "c" && nth >= 5 ? { wrong: true } : null) })
    ]
}

test("the class view: the hero is the mean of effectMaskedShort of the evaluable persons with its t-interval; the figure with the control as its own mark and its own n, the zero line and faint lines; the companion figure; the cards' people; the side table by condition; the counts line; the class card", () => {
    const people = classOf()
    const tooFew = personWith({ main: (planned, nth) => (planned.condition === "k" && planned.compat === "i" && nth >= 10 ? { wrong: true } : null) })
    const presenter = buildInstructorPresenterData(TASK, [...people, tooFew]) as InstructorPresenterSnapshot
    const values = people.map((person) => person.effectMaskedShort as number)
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 8)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(Math.abs(hero.mean - mean) < 1e-9)
    const sd = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1))
    assert.ok(Math.abs(hero.ciHigh - (mean + tQuantile975(values.length - 1) * sd / Math.sqrt(values.length))) < 1e-9)
    assert.equal(presenter.hero.labelKey, "tasks.meta.response_priming.distribution.label")
    const plot = presenter.plot!
    assert.deepEqual(plot.series.map((series) => [series.id, series.metric?.count]), [["ev", 7], ["ek", 8], ["el", 8]])
    assert.deepEqual(plot.groups!.map((group) => [group.id, group.seriesIds]), [["control", ["ev"]], ["masked", ["ek", "el"]]])
    assert.deepEqual(plot.references!.map((reference) => [reference.id, reference.value]), [["zero", 0]])
    assert.equal(plot.xAxisLabelKey, `${PRESENTER}.labels.rprAxis`)
    assert.equal(plot.showCounts, true)
    assert.ok((plot.individuals?.length ?? 0) >= 7)
    // the companion: the identification per condition, 0-100 %, the guessing line
    assert.equal(presenter.projectorCompanionId, "identification")
    const identification = presenter.supplementary!.find((figure) => figure.id === "identification")!
    assert.equal(identification.count, 8)
    assert.deepEqual(identification.plot.references!.map((reference) => [reference.id, reference.value]), [["guess", 50]])
    assert.equal(identification.descriptionKey, RESPONSE_PRIMING_PRESENTER_KEYS.identification)
    // the cards: the effect without a mask from its own 7 people, the run counts over everyone
    const cards = Object.fromEntries(presenter.cards.map((card) => [card.id, card.metric?.count]))
    assert.deepEqual([cards.long, cards.visible, cards.errorV, cards.idK, cards.idL, cards.idV, cards.idMasked, cards.technical, cards.early], [8, 7, 8, 8, 8, 8, 8, 9, 9])
    const idK = presenter.cards.find((card) => card.id === "idK")!.metric!
    assert.ok(Math.abs(idK.mean - people.reduce((sum, person) => sum + Number((person.idPctByCondition as string).split("|")[1]), 0) / 8) < 1e-9)
    // the side table: the conditions as rows, four outcome columns
    const table = presenter.levelCounts!
    assert.deepEqual(table.rows.map((row) => row.id), ["v", "k", "l"])
    assert.equal(table.rows[0].totals.length, 4)
    assert.deepEqual(table.rows[1].totals, [72 * 9 - 26, 26, 0, 0])
    assert.equal(table.projectorWhenEmpty, true)
    // the counts line: the person without masked values by its reason
    assert.deepEqual(presenter.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["tooFew", 1]])
    // the class card: the same people as the hero
    const cardValues = [...people, tooFew].map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.deepEqual([...cardValues].sort((a, b) => a - b), [...values].sort((a, b) => a - b))
    assert.ok(Math.abs((buildClassResultsSnapshot(cardValues, 9, cardValues.length, { centre: "mean" }).mean as number) - mean) < 1e-9)
})

test("the methods block: the specification's rows with the counts, the valid trials, the frame rate, the measured durations and SOAs, the causes and the inputs", () => {
    const people = classOf()
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    const idEnded = summaryOf(runOf({ idTrials: 4, main: (planned, nth) => ({ rt: 500 + (planned.compat === "i" ? 20 : 0) + ((nth % 3) - 1) * 10 }), end: { endedEarly: true, abortPhase: "id" } }))
    const presenter = buildInstructorPresenterData(TASK, [...people, idEnded], undefined, [skipped]) as InstructorPresenterSnapshot
    const rows = presenter.methods!.rows
    assert.deepEqual(rows.map((row) => row.id), [
        "people", "noVisible", "completed", "runsDe", "runsEn", "endedBeforeEnd", "idEnded", "idCompleted",
        "validV", "validK", "validL", "frameRate", "primeMs", "maskMs", "soaV", "soaK", "soaL",
        "technical", "technicalHidden", "technicalWindow", "technicalGeometry", "technicalFrames",
        "inputKey", "inputTouch", "inputOther", "earlyPresses", "refusals", "irregular", "duration"
    ])
    const amount = Object.fromEntries(rows.map((row) => [row.id, row.amount]))
    assert.deepEqual([amount.people, amount.noVisible, amount.completed, amount.runsDe, amount.runsEn, amount.endedBeforeEnd, amount.idEnded, amount.idCompleted], [9, 1, 9, 8, 1, 0, 1, 8])
    assert.deepEqual([amount.validK, amount.validL, amount.frameRate], [72, 72, 60])
    assert.equal(amount.primeMs, 33.3)
    assert.equal(amount.maskMs, 100)
    assert.deepEqual([amount.soaV, amount.soaK, amount.soaL], [133.3, 33.3, 133.3])
    assert.equal(amount.inputTouch, Number((100 / 9).toFixed(1)))
    assert.equal(amount.technical, 0)
})

test("the sentences under the figure: interval sentences from 10 evaluable people (reversed, open, positive), never below; the cautions about a weak mask and an uncertain display from 2 values", () => {
    const spread = [-5, 5, -3, 3, -1, 1, -4, 4, -2, 2, 0, 0]
    const person = (short: number, long: number, id: string | null = null) => ({ qualityExclude: false, effectMaskedShort: short, effectMaskedLong: long, idPctByCondition: id })
    const ids = (notes: ReturnType<typeof responsePrimingAnnotations>) => notes.map((note) => note.id)
    // the headline above 0: no note; the long effect below 0: reversed
    assert.deepEqual(ids(responsePrimingAnnotations(spread.map((offset) => person(20 + offset, -20 + offset)))), ["longReversed"])
    assert.deepEqual(ids(responsePrimingAnnotations(spread.map((offset) => person(20 + offset, 20 + offset)))), ["longPositive"])
    assert.deepEqual(ids(responsePrimingAnnotations(spread.map((offset) => person(-20 + offset, 6 * offset)))), ["shortReversed", "longOpen"])
    const open = responsePrimingAnnotations(spread.map((offset) => person(6 * offset, 6 * offset)))
    assert.deepEqual(ids(open), ["shortOpen", "longOpen"])
    assert.equal(open[0].tone, "note")
    const values = spread.map((offset) => 6 * offset)
    const interval = rprInterval(values)!
    assert.deepEqual(open[0].params, { x: formatRprSigned(interval.mean), lo: formatRprSigned(interval.lo), hi: formatRprSigned(interval.hi) })
    assert.equal(open[0].params!.x, "0")
    assert.match(String(open[0].params!.lo), /^-\d+$/)
    assert.match(String(open[0].params!.hi), /^\+\d+$/)
    const reversed = responsePrimingAnnotations(spread.map((offset) => person(-20 + offset, 20 + offset)))
    assert.deepEqual(reversed.map((note) => [note.id, note.tone]), [["shortReversed", "caution"], ["longPositive", "note"]])
    assert.equal(reversed[0].params!.x, "-20")
    // 9 evaluable people: no interval sentence
    assert.deepEqual(responsePrimingAnnotations(spread.slice(0, 9).map((offset) => person(-20 + offset, -20 + offset))), [])
    // excluded runs do not count
    assert.deepEqual(responsePrimingAnnotations(spread.map((offset) => ({ ...person(-20 + offset, -20 + offset), qualityExclude: true }))), [])
    // the cautions: 80 % and 62 % with the mask -> maskWeak with both values; 70 % without -> visibleLow
    const cautions = responsePrimingAnnotations([person(10, 0, "70|80|62"), person(12, 2, "70|80|62")])
    assert.deepEqual(cautions, [
        { id: "maskWeak", key: RESPONSE_PRIMING_PRESENTER_KEYS.maskWeak, params: { p: "80", q: "62" }, tone: "caution" },
        { id: "visibleLow", key: RESPONSE_PRIMING_PRESENTER_KEYS.visibleLow, params: { p: "70" }, tone: "caution" }
    ])
    // one value of a condition shows the dash; a low first condition does not hide a high second one
    assert.deepEqual(responsePrimingAnnotations([person(10, 0, "95|80|x"), person(12, 2, "95|90|50"), person(12, 2, "95|80|x")])[0].params, { p: "83", q: "—" })
    assert.deepEqual(responsePrimingAnnotations([person(10, 0, "95|40|80"), person(12, 2, "95|50|90")]).map((note) => [note.id, note.params]), [["maskWeak", { p: "45", q: "85" }]])
    assert.deepEqual(responsePrimingAnnotations([person(10, 0, "95|40|50")]), [])
    assert.equal(formatRprSigned(-0.4), "0")
    assert.equal(formatRprSigned(12.6), "+13")
})

test("small and empty classes: one person a single observation with its note, 2 to 9 the small-group line, 10 none; nobody evaluable the empty text with the side table (on the projector too) and the methods; every run excluded the all-excluded text with the reasons", () => {
    const one = buildInstructorPresenterData(TASK, [personWith()]) as InstructorPresenterSnapshot
    assert.equal(one.hero.metric!.count, 1)
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, RESPONSE_PRIMING_PRESENTER_KEYS.heroNote)
    assert.ok(!one.smallGroup)
    const two = buildInstructorPresenterData(TASK, [personWith(), personWith()]) as InstructorPresenterSnapshot
    assert.ok(two.smallGroup)
    assert.equal(two.smallGroupKey, RESPONSE_PRIMING_PRESENTER_KEYS.smallGroup)
    const person = personWith()
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, () => person)) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    const tooFew = personWith({ main: (planned, nth) => (planned.condition === "k" && planned.compat === "i" && nth >= 10 ? { wrong: true } : null) })
    const empty = buildInstructorPresenterData(TASK, [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, RESPONSE_PRIMING_PRESENTER_KEYS.empty)
    assert.ok(empty.levelCounts)
    assert.equal(empty.levelCounts!.projectorWhenEmpty, true)
    assert.ok(empty.methods)
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    const slow = summaryOf([endRecord({ skipped: true, displayTooSlow: true, abortPhase: "block1", measurements: [] })])
    const ended = summaryOf(runOf({ blocks: 1, blockTrials: 30, end: { endedEarly: true, abortPhase: "block1" } }))
    const repeat = personWith({ end: { repeat: true } })
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [skipped, slow, ended, repeat]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, RESPONSE_PRIMING_PRESENTER_KEYS.allExcluded)
    assert.ok(excluded.methods)
    assert.deepEqual(excluded.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["repeat", 1], ["skipped", 1], ["displayTooSlow", 1], ["endedEarly", 1]])
    // the companion keeps its text while someone is evaluable but nobody finished the identification part
    const noId = summaryOf(runOf({ idTrials: 0, main: (planned, nth) => ({ rt: 500 + (planned.compat === "i" ? 20 : 0) + ((nth % 3) - 1) * 10 }), end: { endedEarly: true, abortPhase: "id" } }))
    const companion = (buildInstructorPresenterData(TASK, [noId]) as InstructorPresenterSnapshot).supplementary!.find((figure) => figure.id === "identification")!
    assert.equal(companion.count, 0)
    assert.equal(companion.emptyKey, RESPONSE_PRIMING_PRESENTER_KEYS.identificationEmpty)
})

test("the presenter's figures are valid and their ids unique; every key it names exists in both languages; the empty, note and annotation texts verbatim", () => {
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    assert.equal(definition.plot!.value?.axisLabelKey, "axes.rprEffect")
    assert.equal(definition.supplementary![0].plot.value?.axisLabelKey, "axes.rprIdentified")
    const labelKeys = JSON.stringify(definition).match(/pages\.instructorSession\.results\.presenter\.labels\.rpr\w+/g) ?? []
    for (const key of [...new Set(labelKeys), ...Object.values(RESPONSE_PRIMING_PRESENTER_KEYS), `${PRESENTER}.axes.rprEffect`, `${PRESENTER}.axes.rprIdentified`, "pages.result.classComparison.taskCaptions.response_priming"]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.ok(labelKeys.length >= 50)
    assert.equal(lookup(de, RESPONSE_PRIMING_PRESENTER_KEYS.empty), "Noch niemand hat in allen vier Zellen mit Maske genug gültige Durchgänge (je mindestens 22 von 36).")
    assert.equal(lookup(en, RESPONSE_PRIMING_PRESENTER_KEYS.identificationEmpty), "Nobody has completed the part about the small arrow yet (at least 6 answers per condition).")
    assert.equal(lookup(en, RESPONSE_PRIMING_PRESENTER_KEYS.heroNote), "A single value from a single round – it does not describe a person.")
    assert.equal(lookup(de, RESPONSE_PRIMING_PRESENTER_KEYS.smallGroup), "Kleine Gruppe – Mittelwerte und Intervalle können deutlich schwanken.")
    assert.equal(lookup(de, "tasks.meta.response_priming.distribution.label"), "Priming-Effekt, Muster mit großem Pfeil: Gegenrichtung minus gleiche Richtung (ms)")
    assert.equal(lookup(en, "tasks.meta.response_priming.distribution.label"), "Priming effect, pattern with the large arrow: opposite minus same direction (ms)")
    assert.equal(lookup(en, RESPONSE_PRIMING_PRESENTER_KEYS.shortOpen), `Mask with the large arrow: mean {x}${NB}ms (95${NB}% interval {lo} to {hi}${NB}ms). The direction is open at this group size.`)
    assert.equal(lookup(de, RESPONSE_PRIMING_PRESENTER_KEYS.maskWeak), `Die kleinen Pfeile mit Maske wurden im Mittel zu {p}${NB}% (Maske mit Ziel) und zu {q}${NB}% (Maske vor Ziel) richtig erkannt: Die Maske hat sie in dieser Runde nur teilweise verborgen.`)
    assert.equal(lookup(de, `${PRESENTER}.labels.rprAxis`), "Abstand vom Maskenbeginn zum großen Pfeil (Maske–Ziel-SOA)")
    assert.equal(lookup(en, `${PRESENTER}.labels.rprPlotTitle`), "Priming effect by condition")
    assert.equal(lookup(de, `${PRESENTER}.labels.rprCountsTitle`), "Durchgänge nach Ergebnis (Klassensummen)")
    assert.equal(lookup(en, "pages.result.classComparison.taskCaptions.response_priming"), "Response time when the pattern came with the large arrow: opposite minus same direction. Positive: the small arrow prepared the response in its direction; negative: the reverse. Not a performance.")
})

test("the result page: held until the reveal (a skipped run: the finished line), the class card in whole ms, the glossary rt / median / negative; no result hint for a skipped run", () => {
    const resultPage = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    assert.match(resultPage, /response_priming: \["rt", "median", "negative"\]/)
    assert.match(resultPage, /response_priming: 0,/)
    assert.match(resultPage, /response_priming: "resultCard\.heldAnswers"/)
    assert.match(resultPage, /response_priming: "resultCard\.heldFinished"/)
    assert.match(RUNNER, /resultHintFor: \(summary\) => summary\.skipped !== true,/)
})

// --- rehearsal ----------------------------------------------------------------------

test("Simulate class: fresh complete runs scored by the task's own summary; without a mask clearly positive, with the mask together with the target positive, before it around 0 or negative; identification high without and lower with a mask; a skipped seed stays skipped", () => {
    const random = seededRandom(51)
    const seed = personWith({ uiLanguage: "en" })
    const values: Record<"v" | "k" | "l" | "idV" | "idK", number[]> = { v: [], k: [], l: [], idV: [], idK: [] }
    for (let index = 0; index < 25; index++) {
        const summary = reconcileSimulatedResponsePrimingSummary({}, seed, random)
        assert.equal(summary.uiLanguage, "en")
        assert.equal(summary.mainTrials, 168)
        assert.equal(summary.generatorVersion, RPR_GENERATOR_VERSION)
        assert.equal(decodeRprMainTrials(summary).length, 168)
        if (!responsePrimingQualifies(summary)) continue
        values.k.push(summary.effectMaskedShort as number)
        values.l.push(summary.effectMaskedLong as number)
        if (typeof summary.effectVisible === "number") values.v.push(summary.effectVisible)
        const ids = String(summary.idPctByCondition).split("|").map(Number)
        values.idV.push(ids[0])
        values.idK.push(ids[1])
    }
    const mean = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length
    assert.ok(values.k.length >= 22, `${values.k.length}`)
    assert.ok(mean(values.v) > 25, `v ${mean(values.v)}`)
    assert.ok(mean(values.k) > 5 && mean(values.k) < mean(values.v), `k ${mean(values.k)}`)
    assert.ok(mean(values.l) < 5, `l ${mean(values.l)}`)
    assert.ok(mean(values.idV) > 80 && mean(values.idK) < 75, `id ${mean(values.idV)} ${mean(values.idK)}`)
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    assert.equal(reconcileSimulatedResponsePrimingSummary({}, skipped, random).skipped, true)
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 192, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-11-06T10:00:00.000Z" }, { rng: seededRandom(5) })
    assert.equal(typeof event.summary?.trials1, "string")
    const records = simulateResponsePrimingRecords(seededRandom(8), drawSimulatedRprProfile(seededRandom(3)), { uiLanguage: "de" })
    assert.equal(records.filter((record) => !isRprEndRecord(record) && record.isPractice).length, 12)
    assert.equal(countCompletedTrials(records), 192)
})

// --- registration, duration, stage, texts -------------------------------------------------

test("the task definition: experimental, held until the reveal, closes at the reveal, ranked as an observed value without notRanked (F2-C), no settings, no server factor, its room; the library entry and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Arrows and Patterns")
    assert.equal(definition.instructorName, "Response priming with arrows: visible and masked primes")
    assert.equal(definition.description, "A small arrow flashes briefly, then a large one follows: indicate as quickly as you can which way the large arrow points.")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.assignmentFor, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.configFields.length, 0)
    assert.deepEqual(definition.defaultConfig, {})
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(lookup(de, "tasks.meta.response_priming.displayName"), "Pfeile und Muster")
    assert.equal(lookup(de, "tasks.meta.response_priming.instructorName"), "Response Priming mit Pfeilen: sichtbare und maskierte Primes")
    assert.equal(lookup(de, "tasks.meta.response_priming.description"), "Ein kleiner Pfeil blitzt kurz auf, dann folgt ein großer: Gib so schnell wie möglich an, wohin der große Pfeil zeigt.")
    assert.equal(lookup(de, "tasks.meta.response_priming.mobileTouchHint"), "Tippe auf das linke oder rechte Feld unter dem Bild, sobald der große Pfeil erscheint. Schau dabei auf die Mitte. Hochformat ist in Ordnung; halte das Gerät ruhig.")
    // a 336 x 374 window: a portrait phone and a 1280 x 720 laptop fit
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 374 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(335, 844, windowMinimaFor(definition)), true)
    assert.equal(isViewportTooSmall(844, 373, windowMinimaFor(definition)), true)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "conflict_control")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.teachingLevel, "Intermediate")
    assert.equal(library.discussionQuestions?.length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName, wish.requests, wish.area], ["built", "v0.20.7", TASK, 1, "attention"])
    assert.match(wish.buildNote!.en, /a short identification part shows how visible the small arrows were\.$/)
    assert.match(wish.buildNote!.de, /ein kurzer Erkennungsteil zeigt, wie gut die kleinen Pfeile zu sehen waren\.$/)
})

test("the duration model mirrors the timing constants: 344.6 s typical, 724.1 s when every window runs out; the catalogue shows 6-7 min, slow up to 13", () => {
    assert.deepEqual([RPR_TIMING.ITI_MS, RPR_TIMING.FIXATION_MS, RPR_TIMING.RESPONSE_LIMIT_MS, RPR_TIMING.FEEDBACK_PRACTICE_CORRECT_MS, RPR_TIMING.FEEDBACK_PRACTICE_ERROR_MS, RPR_TIMING.FEEDBACK_MAIN_MS, RPR_TIMING.ID_BLANK_MS, RPR_TIMING.ID_LIMIT_MS, RPR_TIMING.ID_TIMEOUT_NOTE_MS, RPR_TIMING.THANKS_MS], [300, 400, 1500, 500, 1000, 800, 200, 4000, 500, 1500])
    const prime = 1000 / RPR_TIMING.PRIME_PER_SECOND
    const mask = 1000 / RPR_TIMING.MASK_PER_SECOND
    // prime onset -> target onset: k the prime, v and l prime + mask / empty field; to the question: + target + 200 ms
    const lead = { v: prime + mask, k: prime, l: prime + mask }
    assert.equal(Number(((24 * lead.v + 72 * lead.k + 72 * lead.l) / 168).toFixed(2)), 90.48)
    assert.equal(Number(((lead.v + lead.k + lead.l) / 3).toFixed(2)), 100)
    assert.deepEqual([RPR_STRUCTURE.PRACTICE_TRIALS, RPR_STRUCTURE.MAIN_TRIALS, RPR_STRUCTURE.ID_TRIALS], [12, 168, 24])
    assert.equal(Math.round((estimateTaskDurationMs(TASK, {}, "typical") ?? 0) / 100) / 10, 344.6)
    assert.equal(Math.round((estimateTaskDurationMs(TASK, {}, "limit") ?? 0) / 100) / 10, 724.1)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 6, max: 7, slowMax: 13 })
    assert.equal(getTaskDurationLabel(TASK, {})?.kind, "range")
})

test("the stage: 320 x 304 with the status line within 334 (336 x 374 window); the fields 140 x 64 (over 44 px) at x 10 / 170, y 222, 18 px from the bottom; the line between the arrows and the fields; no text on the stage; touch-none on stage, line and fields", () => {
    const G = RPR_GEOMETRY
    assert.deepEqual([G.STAGE_WIDTH_PX, G.STAGE_HEIGHT_PX, RPR_STAGE.width, RPR_STAGE.height], [320, 304, 320, 334])
    assert.equal(G.STATUS_HEIGHT_PX + G.STATUS_GAP_PX + G.STAGE_HEIGHT_PX, RPR_STAGE.height)
    for (const left of G.FIELD_LEFT_PX) assert.ok(left >= 0 && left + G.FIELD_WIDTH_PX <= G.STAGE_WIDTH_PX)
    assert.equal(G.STAGE_HEIGHT_PX - (G.FIELD_TOP_PX + G.FIELD_HEIGHT_PX), 18)
    assert.ok(G.FIELD_WIDTH_PX >= 44 && G.FIELD_HEIGHT_PX >= 44)
    assert.ok(G.TARGET_Y.b + G.TARGET_HALF_PX <= G.LINE_TOP_PX)
    assert.ok(G.LINE_TOP_PX + G.LINE_HEIGHT_PX <= G.FIELD_TOP_PX)
    const stagePieces = RUNNER.slice(RUNNER.indexOf("const LINE_STYLE"), RUNNER.indexOf("const InstructionsComp"))
    assert.doesNotMatch(stagePieces, /<text/)
    // touch-none: the stage, the feedback line, the field wrappers and the fields; the gesturestart fallback
    assert.match(RUNNER, /const TOUCH_NONE = "touch-none"/)
    assert.ok((RUNNER.match(/TOUCH_NONE\)/g) ?? []).length >= 4)
    assert.match(RUNNER, /addEventListener\("gesturestart", prevent, \{ passive: false \}\)/)
    assert.match(RUNNER, /aria-label=\{direction === "l" \? "Left \(F\)" : "Right \(J\)"\}/)
    assert.match(RUNNER, /\[forced-color-adjust:none\]/)
})

test("the runner's pieces: the layers hidden before the trial, the data hooks, the practice label, the progress over 192 answers, the repeat marker at block 1, a window blur voids the trial (h within 100 ms, else w)", () => {
    for (const hook of ["rprStep", "rprOnsetPrime", "rprOnsetMask", "rprOnsetTarget", "rprStatus", "rprFrameMs", "rprFramePlan", "rprCondition", "rprCompat", "rprPosition", "rprMask", "rprSegment", "rprTrial", "rprPhase"]) {
        assert.ok(RUNNER.includes(`dataset.${hook}`) || RUNNER.includes(`"${hook}"`), hook)
    }
    for (const layer of ["fixation", "prime", "mask", "target"]) assert.match(RUNNER, new RegExp(`style=\\{HIDDEN\\} aria-hidden="true" data-rpr-layer="${layer}"`))
    assert.match(RUNNER, /data-rpr-question=""/)
    assert.match(RUNNER, /<PracticeBadge \/>/)
    assert.match(RUNNER, /reportPracticeEnded\(\)/)
    assert.match(RUNNER, /reportTaskProgress\(done, PROGRESS_TOTAL\)/)
    assert.match(RUNNER, /const PROGRESS_TOTAL = RPR_STRUCTURE\.MAIN_TRIALS \+ RPR_STRUCTURE\.ID_TRIALS/)
    assert.match(RUNNER, /presented\.segment === "block1" && !markerSetRef\.current/)
    assert.match(RUNNER, /cause: pending\.hidden \|\| document\.hidden \? "h" : "w"/)
    assert.match(RUNNER, /RPR_TIMING\.BLUR_CLASSIFY_MS/)
    assert.match(RUNNER, /createScreenWakeLock/)
    assert.equal(RPR_THRESHOLDS.ANNOTATION_MIN_PEOPLE, 10)
})

test("the localisation guard: every runner line of the specification is rendered and translated, in its du-form", () => {
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    for (const [english, german] of [
        ["left", "links"], ["right", "rechts"], ["Left (F)", "Links (F)"], ["Right (J)", "Rechts (J)"],
        ["Which way did the small arrow point?", "Wohin zeigte der kleine Pfeil?"],
        ["Correct", "Richtig"], ["Wrong direction", "Falsche Richtung"], ["Too early", "Zu früh"], ["Too slow", "Zu langsam"], ["No answer recorded", "Keine Antwort erfasst"],
        ["Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.", "Lege dein Gerät stabil ab oder halte es ruhig. Stell die Helligkeit nicht zu dunkel und lass sie während der Aufgabe unverändert."],
        ["The brief display could not be shown reliably just now. Close other active windows or try the task on another device.", "Die kurze Anzeige konnte gerade nicht zuverlässig dargestellt werden. Schließe andere aktive Fenster oder versuche die Aufgabe auf einem anderen Gerät."],
        ["Turn off power-saving mode.", "Schalte den Energiesparmodus aus."], ["Try again", "Erneut versuchen"], ["Skip today", "Heute überspringen"],
        ["The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.", "Die kurze Anzeige lief gerade unregelmäßig. Schließe andere Fenster, schalte den Energiesparmodus aus und lass diese Seite im Vordergrund."],
        ["Continue when you are ready.", "Weiter, sobald du bereit bist."], ["Continue", "Weiter"], ["Resume", "Fortsetzen"], ["Keep going", "Weitermachen"],
        ["End task", "Aufgabe beenden"], ["End", "Beenden"], ["Skip task", "Aufgabe überspringen"], ["Start practice", "Übung starten"], ["Repeat practice", "Übung wiederholen"],
        ["Start the main part", "Hauptteil starten"], ["Start the identification part", "Erkennungsteil starten"], ["Done – thank you!", "Geschafft – danke!"],
        ["Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.", "Pause. Block 1 von 2 ist geschafft. Antworte weiter nur auf den großen Pfeil, so schnell und genau wie möglich."],
        ["The task is paused.", "Die Aufgabe ist pausiert."], ["The last trial does not count.", "Der letzte Durchgang zählt nicht."],
        ["To continue, set the zoom back to how it was when this block began.", "Um weiterzumachen, stelle den Zoom wieder so ein wie zu Beginn dieses Blocks."],
        ["End the task? Your answers so far will then not count towards the class result.", "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis."],
        ["End the identification part? Your answers from the main part stay saved.", "Erkennungsteil beenden? Deine Antworten aus dem Hauptteil bleiben gespeichert."],
        ["The question about ending appears after this trial.", "Die Frage zum Beenden erscheint nach diesem Durchgang."],
        ["Get ready …", "Gleich geht es los …"], ["Practice · trial ", "Übung · Durchgang "], ["Identification · trial ", "Erkennen · Durchgang "], [" of 2 · trial ", " von 2 · Durchgang "], [" of 84", " von 84"],
        ["Practice is over: ", "Die Übung ist vorbei: "]
    ]) {
        assert.equal(runner[english], german, english)
        assert.ok(RUNNER.includes(english), english)
    }
    const summary = getRuntimeReplacementTable("de", TASK, "summary").exact
    assert.equal(summary["When the pattern came together with the large arrow, your median answer was "], "Wenn das Muster zusammen mit dem großen Pfeil kam, hast du im Median ")
    assert.equal(summary[`${NB}ms slower when the small arrow pointed the other way than when it pointed the same way.`], `${NB}ms langsamer geantwortet, wenn der kleine Pfeil in die Gegenrichtung zeigte, als wenn er in dieselbe Richtung zeigte.`)
    assert.equal(summary["Pattern with the large arrow"], "Muster mit großem Pfeil")
    assert.equal(summary["Small arrow identified – without pattern"], "Kleinen Pfeil erkannt – ohne Muster")
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions").exact
    assert.equal(instructions["Arrows and Patterns"], "Pfeile und Muster")
    assert.equal(instructions["12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow"], "12 Übungsdurchgänge, dann 168 Durchgänge in 2 Blöcken und 24 Durchgänge zum kleinen Pfeil")
    assert.equal(instructions["large arrow (above or below)"], "großer Pfeil (oben oder unten)")
})

test("texts: no breakable space between a number and its unit; nothing students see before the result names priming, a prime, a mask, compatibility or the unconscious", () => {
    for (const file of ["src/lib/tasks/response_priming.tsx", "src/lib/tasks/responsePrimingPresenter.ts", "src/lib/tasks/responsePrimingLogic.ts"]) {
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
        "tasks.meta.response_priming.description", "tasks.meta.response_priming.mobileTouchHint", "tasks.meta.response_priming.distribution.label",
        "tasks.library.response_priming.studentAction", "tasks.library.response_priming.lectureHallFit", "tasks.library.response_priming.principle",
        "tasks.library.response_priming.projectorOutput", "tasks.library.response_priming.resultHint", "tasks.library.response_priming.teachingNote",
        "pages.result.classComparison.taskCaptions.response_priming", ...Object.values(RESPONSE_PRIMING_PRESENTER_KEYS)
    ]
    for (const key of keys) {
        assert.ok(!BREAKABLE_UNIT.test(lookup(en, key)), `en ${key}`)
        assert.ok(!BREAKABLE_UNIT.test(lookup(de, key)), `de ${key}`)
    }
    const forbidden = /prime|priming|mask|maske|compatib|kompatib|unconscious|unbewusst/i
    const own = SECONDARY_TASK_RUNTIME_COPY_DE[TASK]
    for (const section of [own.instructions, own.runner]) {
        for (const [key, value] of Object.entries(section?.exact ?? {})) {
            assert.doesNotMatch(key, forbidden, key)
            assert.doesNotMatch(value, forbidden, value)
        }
    }
    for (const key of ["displayName", "description", "mobileTouchHint"]) {
        assert.doesNotMatch(lookup(en, `tasks.meta.response_priming.${key}`), forbidden)
        assert.doesNotMatch(lookup(de, `tasks.meta.response_priming.${key}`), forbidden)
    }
    assert.doesNotMatch(lookup(en, "tasks.library.response_priming.principle"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.library.response_priming.principle"), forbidden)
    // the result hint, verbatim
    assert.match(lookup(de, "tasks.library.response_priming.resultHint"), /^Vor jedem großen Pfeil erschien in der Mitte kurz ein kleiner Pfeil, der Prime\..*aussagekräftig ist der Mittelwert der Klasse\.$/)
    assert.match(lookup(en, "tasks.library.response_priming.resultHint"), /^Before each large arrow a small arrow appeared briefly in the middle: the prime\..*the class mean is more informative\.$/)
    // no personal statement on how rare a score is under guessing
    assert.doesNotMatch(RUNNER, /chance of|probability|Wahrscheinlichkeit/i)
})

test("the literature check (wave 4, entry 51): Atas & Cleeremans only for the time course; 'is known'; the Schlaghecken & Eimer sentence; touch and key 'can differ in speed'; the hedged power-saving note; no Eimer (1999), no figures from the cited works, no verification marker", () => {
    const shipped = [
        ...["studentAction", "principle", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"].flatMap((key) => [lookup(en, `tasks.library.response_priming.${key}`), lookup(de, `tasks.library.response_priming.${key}`)]),
        ...["displayName", "instructorName", "description", "mobileTouchHint", "distribution.label"].flatMap((key) => [lookup(en, `tasks.meta.response_priming.${key}`), lookup(de, `tasks.meta.response_priming.${key}`)]),
        ...Object.values(RESPONSE_PRIMING_PRESENTER_KEYS).flatMap((key) => [lookup(en, key), lookup(de, key)]),
        lookup(en, "pages.result.classComparison.taskCaptions.response_priming"),
        lookup(de, "pages.result.classComparison.taskCaptions.response_priming"),
        RUNNER,
        JSON.stringify(SECONDARY_TASK_RUNTIME_COPY_DE[TASK])
    ]
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    shipped.push(wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "")
    const tag = ["b6", "51"].join(":")
    const openMarker = `<!-- >>> ${tag} -->`
    const closeMarker = `<!-- <<< ${tag} -->`
    const guide = fs.readFileSync(path.resolve(process.cwd(), "docs/INSTRUCTOR-GUIDE.md"), "utf8")
    const marked = guide.split(openMarker).slice(1).map((part) => part.split(closeMarker)[0]).join(" ")
    const changelog = fs.readFileSync(path.resolve(process.cwd(), "CHANGELOG.md"), "utf8")
    const block = changelog.includes(openMarker) ? changelog.slice(changelog.indexOf(openMarker), changelog.indexOf(closeMarker)) : changelog.slice(changelog.indexOf("## v0.20.7"), changelog.indexOf("## v0.20.6"))
    // after the integration strips the markers: from each mention of the task's name to the lead of the task that
    // follows it in every list of the guide (prior entry), which is exactly the task's own regions
    const fallback = guide.split("Arrows and Patterns").slice(1).map((part) => "Arrows and Patterns" + part.split("First or at the Same Time?")[0]).join(" ")
    const region = (marked || fallback).replace(/\s+/g, " ")
    assert.ok(region.includes("Arrows and Patterns"))
    assert.ok(block.includes("Arrows and Patterns"))
    for (const text of [...shipped, region, block]) {
        assert.doesNotMatch(text, /zu prüfen|to verify|to be checked/i)
        assert.doesNotMatch(text, /Eimer,? \(?1999/)
        assert.doesNotMatch(text, /S\. 30[0-9]|p\. 30[0-9]|S\. 296|p\. 296/)
        assert.doesNotMatch(text, /Touch-Antworten sind meist langsamer|Touch answers are usually slower/)
        assert.doesNotMatch(text, /in der Anordnung von Atas|in the arrangement of Atas/)
        assert.doesNotMatch(text, /Angele/)
        assert.doesNotMatch(text, /(16|30) ms|(16|30) ms/)
    }
    // change 1 (teaching note), change 2 (lectureHallFit), change 4 (methods), change 3 and 5 (guide)
    assert.match(lookup(de, "tasks.library.response_priming.teachingNote"), /wenn eine Maske den kleinen Pfeil kaum erkennbar macht und der große Pfeil zusammen mit ihr erscheint \(Atas & Cleeremans, 2015\)/)
    assert.match(lookup(en, "tasks.library.response_priming.teachingNote"), /in the lab even when a mask makes the small arrow hard to see and the large arrow appears together with it \(Atas & Cleeremans, 2015\)/)
    assert.match(lookup(de, "tasks.library.response_priming.lectureHallFit"), /maskierten Pfeil-Primings nach dem Zeitverlauf von Atas und Cleeremans \(2015\)/)
    assert.match(lookup(de, "tasks.library.response_priming.lectureHallFit"), /Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt\.$/)
    assert.match(lookup(en, "tasks.library.response_priming.lectureHallFit"), /after the time course reported by Atas and Cleeremans \(2015\)/)
    assert.match(lookup(en, "tasks.library.response_priming.lectureHallFit"), /No benchmark: no published comparison value is known for exactly this design\.$/)
    assert.match(lookup(de, RESPONSE_PRIMING_PRESENTER_KEYS.methods), /Touch- und Tastenantworten können verschieden schnell sein; der Priming-Effekt ist ein Unterschied innerhalb der Person\./)
    assert.match(lookup(en, RESPONSE_PRIMING_PRESENTER_KEYS.methods), /Touch and key answers can differ in speed; the priming effect is a difference within each person\./)
    assert.match(region, /Eimer and Schlaghecken defend the inhibition account against this criticism \(Schlaghecken & Eimer, 2006\)\./)
    assert.match(region, /power-saving mode off \(otherwise the display check may refuse\)/)
    // the citations of the library texts: only the whitelist's years
    for (const locale of [en, de]) {
        for (const key of ["lectureHallFit", "teachingNote", "resultHint"]) {
            const text = lookup(locale, `tasks.library.response_priming.${key}`)
            for (const year of text.match(/\b(19|20)\d{2}\b/g) ?? []) assert.ok(["1998", "2003", "2004", "2006", "2015", "2020"].includes(year), `${key} ${year}`)
        }
    }
})
