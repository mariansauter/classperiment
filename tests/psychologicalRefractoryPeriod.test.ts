import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import {
    buildPrpPlan,
    buildPrpTrialRecord,
    classifyPrpTrial,
    computePrpSummary,
    decodePrpToken,
    decodePrpTrials,
    drawSimulatedPrpProfile,
    isPrpCompatible,
    isPrpEvaluable,
    isPrpPointerRun,
    prpBlockItems,
    prpFrameFault,
    prpInitialAnswerState,
    prpOnArrowFrame,
    prpOnPress,
    prpOnShapeFrame,
    prpOutcomeColumns,
    prpParsePipe,
    prpPlannedSoaMs,
    prpPracticeCorrect,
    prpSoaFramesFor,
    prpToken,
    PRP_SEQUENCE_CONSTRAINTS,
    reconcileSimulatedPrpSummary,
    recomputePrpFromTokens,
    simulatePrpRecords,
    type PrpEndRecord,
    type PrpFrameLog,
    type PrpInputMethod,
    type PrpInterruption,
    type PrpItem,
    type PrpKey,
    type PrpObservation,
    type PrpRecord,
    type PrpSegment,
    type PrpStatus,
    type PrpTrial
} from "../src/lib/tasks/psychologicalRefractoryPeriodLogic"
import { PRP_GEOMETRY, prpArrowPoints } from "../src/lib/tasks/psychologicalRefractoryPeriodMaterials"
import { psychologicalRefractoryPeriodAnnotations, PRP_PRESENTER_KEYS } from "../src/lib/tasks/psychologicalRefractoryPeriodPresenter"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    PRP_GENERATOR_VERSION,
    PRP_MATERIAL_VERSION,
    PRP_SOAS,
    PRP_STAGE,
    PRP_STRUCTURE,
    PRP_THRESHOLDS,
    PRP_TIMING,
    PSYCHOLOGICAL_REFRACTORY_PERIOD_TASK_VERSION,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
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
const TASK = "psychological_refractory_period"
const PRESENTER = "pages.instructorSession.results.presenter"
const NB = String.fromCharCode(160)
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- helpers -----------------------------------------------------------------------

const FRAME_MS = 1000 / 60
const FRAMES = prpSoaFramesFor(FRAME_MS)

interface PressSpec {
    key: PrpKey
    // R1: ms from the shape's frame; R2: ms from the arrow's frame; order: ms from the shape's frame
    at: number
    method?: PrpInputMethod
}

interface TrialSpec {
    r1?: PressSpec
    r2?: PressSpec
    order?: PressSpec
    // an arrow key after R1 before the arrow's frame (the arrow never drawn)
    early?: Omit<PressSpec, "at">
    interruption?: PrpInterruption
    // a stalled frame in the shape phase
    stall?: boolean
    // the arrow's frame never came (an interruption before it)
    noArrow?: boolean
}

const T1 = 10000

function observationOf(item: PrpItem, spec: TrialSpec): PrpObservation {
    const frames = FRAMES[item.soaIndex]
    const arrowDrawn = !spec.noArrow && !spec.early
    const t2 = arrowDrawn ? T1 + frames * FRAME_MS : null
    const intervals = Array.from({ length: frames }, () => FRAME_MS)
    if (spec.stall) intervals[0] = FRAME_MS * 1.9
    const log: PrpFrameLog = {
        onsets: { fixation: T1 - 500, s1: T1, ...(t2 !== null ? { s2: t2 } : {}) },
        intervals: { s1: t2 !== null ? intervals : intervals.slice(0, 1) }
    }
    if (spec.order) {
        return { t1: T1, t2, r1: null, arrow: { key: spec.order.key, method: spec.order.method ?? "key", stamp: T1 + spec.order.at }, arrowRole: "order", interruption: spec.interruption ?? null, log }
    }
    const r1 = spec.r1 ? { key: spec.r1.key, method: spec.r1.method ?? "key", stamp: T1 + spec.r1.at } : null
    if (spec.early) {
        return { t1: T1, t2: null, r1, arrow: { key: spec.early.key, method: spec.early.method ?? "key", stamp: Number.NaN }, arrowRole: "early", interruption: spec.interruption ?? null, log }
    }
    const arrow = spec.r2 && t2 !== null ? { key: spec.r2.key, method: spec.r2.method ?? "key", stamp: t2 + spec.r2.at } : null
    return { t1: T1, t2, r1, arrow, arrowRole: arrow ? "answer" : null, interruption: spec.interruption ?? null, log }
}

let indexCounter = 0
function trial(item: PrpItem, spec: TrialSpec, segment: PrpSegment = "block1", extras: { early?: number; extra?: number; round?: number; index?: number } = {}): PrpTrial {
    return buildPrpTrialRecord({
        item,
        segment,
        round: extras.round ?? (segment === "practice" ? 1 : 0),
        index: extras.index ?? indexCounter++ % 40,
        observation: observationOf(item, spec),
        frameMs: FRAME_MS,
        soaFrames: FRAMES[item.soaIndex],
        earlyPresses: extras.early ?? 0,
        extraPresses: extras.extra ?? 0
    })
}

const ITEM = (soaIndex: number, shape: "c" | "s" = "c", arrow: "l" | "r" = "l"): PrpItem => ({ soaIndex: soaIndex as PrpItem["soaIndex"], shape, arrow })
const shapeKey = (item: PrpItem): PrpKey => (item.shape === "c" ? "d" : "f")
const arrowKey = (item: PrpItem): PrpKey => (item.arrow === "l" ? "j" : "k")

// a correct trial with RT1 and RT2 (ms from each sign)
function valid(item: PrpItem, rt1: number, rt2: number, method: PrpInputMethod = "key"): PrpTrial {
    return trial(item, { r1: { key: shapeKey(item), at: rt1, method }, r2: { key: arrowKey(item), at: rt2, method } })
}

function endRecord(overrides: Partial<PrpEndRecord> = {}): PrpEndRecord {
    return {
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 4242,
        generatorVersion: PRP_GENERATOR_VERSION,
        materialVersion: PRP_MATERIAL_VERSION,
        uiLanguage: "de",
        devicePixelRatio: 1,
        windowBlurs: 0,
        durationSec: 250,
        measurements: (["practice", "block1", "block2"] as const).map((segment) => ({ segment, frameMs: FRAME_MS, refreshHz: 60, soaFrames: FRAMES })),
        ...overrides
    }
}

// a person: per SOA `count` valid trials around the medians rt1[i] and rt2[i] (exact medians)
function person(rt1: number[], rt2: number[], options: { count?: number[]; method?: PrpInputMethod; end?: Partial<PrpEndRecord>; extra?: PrpTrial[] } = {}): PrpRecord[] {
    const records: PrpRecord[] = []
    for (let soaIndex = 0; soaIndex < 4; soaIndex++) {
        const count = options.count?.[soaIndex] ?? 20
        for (let k = 0; k < count; k++) {
            const item = ITEM(soaIndex, k % 2 === 0 ? "c" : "s", k % 4 < 2 ? "l" : "r")
            const offset = (k - (count - 1) / 2) * 2
            records.push(valid(item, rt1[soaIndex] + offset, rt2[soaIndex] + offset, options.method ?? "key"))
        }
    }
    records.push(...(options.extra ?? []))
    records.push(endRecord(options.end))
    return records
}

function summaryOf(records: PrpRecord[]): Record<string, unknown> {
    return computePrpSummary(records) as unknown as Record<string, unknown>
}

const BASE_RT1 = [650, 640, 630, 630]
const BASE_RT2 = [900, 610, 560, 550]

// --- plan ---------------------------------------------------------------------------

test("the plan: practice in the fixed SOA order with every combination twice, 2 x 40 main trials with 10 per SOA and block (5/5 shapes, 5/5 arrows), 5 per SOA x shape x arrow, run limits also across the blocks, one seed one plan", () => {
    for (let seed = 1; seed <= 200; seed++) {
        const plan = buildPrpPlan(seed * 7919)
        assert.equal(plan.generatorVersion, PRP_GENERATOR_VERSION)
        for (const round of plan.practice) {
            assert.equal(round.length, PRP_STRUCTURE.PRACTICE_TRIALS)
            assert.deepEqual(round.map((item) => PRP_SOAS[item.soaIndex]), [950, 650, 350, 50, 650, 50, 950, 350])
            for (const shape of ["c", "s"] as const) {
                for (const arrow of ["l", "r"] as const) assert.equal(round.filter((item) => item.shape === shape && item.arrow === arrow).length, 2, `seed ${seed}`)
            }
        }
        const [block1, block2] = plan.blocks
        assert.equal(block1.length, PRP_STRUCTURE.TRIALS_PER_BLOCK)
        assert.equal(block2.length, PRP_STRUCTURE.TRIALS_PER_BLOCK)
        for (const block of plan.blocks) {
            for (let soaIndex = 0; soaIndex < 4; soaIndex++) {
                const atSoa = block.filter((item) => item.soaIndex === soaIndex)
                assert.equal(atSoa.length, 10)
                assert.equal(atSoa.filter((item) => item.shape === "c").length, 5)
                assert.equal(atSoa.filter((item) => item.arrow === "l").length, 5)
                const cl = atSoa.filter((item) => item.shape === "c" && item.arrow === "l").length
                assert.ok(cl === 2 || cl === 3)
            }
        }
        const all = [...block1, ...block2]
        for (let soaIndex = 0; soaIndex < 4; soaIndex++) {
            for (const shape of ["c", "s"] as const) {
                for (const arrow of ["l", "r"] as const) assert.equal(all.filter((item) => item.soaIndex === soaIndex && item.shape === shape && item.arrow === arrow).length, PRP_STRUCTURE.PER_CELL)
            }
            assert.equal(all.filter((item) => item.soaIndex === soaIndex && isPrpCompatible(item)).length, 10)
        }
        assert.ok(satisfiesConstraints(all, PRP_SEQUENCE_CONSTRAINTS), `seed ${seed}`)
        assert.ok(longestRun(all, (item) => item.soaIndex) <= 3)
        assert.ok(longestRun(all, (item) => item.shape) <= 4)
        assert.ok(longestRun(all, (item) => item.arrow) <= 4)
    }
    assert.deepEqual(buildPrpPlan(31337), buildPrpPlan(31337))
    assert.notDeepEqual(buildPrpPlan(31337).blocks, buildPrpPlan(31338).blocks)
    // block 2 is block 1's complement per SOA: 3/2/2/3 against 2/3/3/2
    const splits = ["A", "B", "A", "B"] as const
    const first = prpBlockItems([...splits], 1)
    const second = prpBlockItems([...splits], 2)
    assert.equal(first.filter((item) => item.soaIndex === 0 && item.shape === "c" && item.arrow === "l").length, 3)
    assert.equal(second.filter((item) => item.soaIndex === 0 && item.shape === "c" && item.arrow === "l").length, 2)
})

test("frames: the SOAs in whole frames of the measured median (60 Hz 3/21/39/57, 120 Hz 6/42/78/114; 45 Hz rounds 50 ms to 2 frames)", () => {
    assert.deepEqual(prpSoaFramesFor(1000 / 60), [3, 21, 39, 57])
    assert.deepEqual(prpSoaFramesFor(1000 / 120), [6, 42, 78, 114])
    assert.equal(prpSoaFramesFor(1000 / 45)[0], 2)
    assert.equal(prpPlannedSoaMs(2, 1000 / 45), 44)
    assert.equal(prpPlannedSoaMs(2, 1000 / 30), 67)
    assert.equal(prpPlannedSoaMs(3, 1000 / 60), 50)
    // irregular frames in the shape phase: a stall, or the SOA more than a frame off its plan
    const log = (intervals: number[], s2: number): PrpFrameLog => ({ onsets: { s1: 0, s2 }, intervals: { s1: intervals } })
    assert.equal(prpFrameFault(log([FRAME_MS, FRAME_MS, FRAME_MS], 3 * FRAME_MS), 3, FRAME_MS), false)
    assert.equal(prpFrameFault(log([FRAME_MS, 2 * FRAME_MS, FRAME_MS], 4 * FRAME_MS), 3, FRAME_MS), true)
    assert.equal(prpFrameFault(log([FRAME_MS, FRAME_MS, FRAME_MS], 5.2 * FRAME_MS), 3, FRAME_MS), true)
    // a shape phase cut short by the trial's end is judged on its intervals only
    assert.equal(prpFrameFault({ onsets: { s1: 0 }, intervals: { s1: [FRAME_MS] } }, 21, FRAME_MS), false)
    assert.equal(prpFrameFault({ onsets: {}, intervals: {} }, 21, FRAME_MS), false)
})

// --- the answer logic of a trial ----------------------------------------------------------

test("the two openings: R1 before the arrow opens B with the arrow's frame; R1 after it opens B at once against t2; an arrow key first is an order error, after R1 but before the arrow too early", () => {
    // R1 before t2
    let state = prpOnShapeFrame(prpInitialAnswerState(), 1000).state
    assert.equal(state.opening, "A")
    let step = prpOnPress(state, "answer", "d", "key", 1400)
    assert.deepEqual([step.state.opening, step.end, step.openArrowWindow, step.state.r1?.stamp], ["A-answered", null, null, 1400])
    step = prpOnArrowFrame(step.state, 1650)
    assert.deepEqual([step.state.opening, step.openArrowWindow, step.state.t2], ["B", 1650, 1650])
    // a further shape key in B is only counted and B opens again with the same values
    step = prpOnPress(step.state, "answer", "f", "key", 1700)
    assert.deepEqual([step.state.extra, step.openArrowWindow, step.end, step.state.r1?.key], [1, 1650, null, "d"])
    step = prpOnPress(step.state, "answer", "j", "touch", 2100)
    assert.deepEqual([step.end, step.state.arrow?.key, step.state.arrowRole], ["answer", "j", "answer"])
    // R1 after t2: B opens at once against t2 (R2 is still counted from the arrow)
    state = prpOnArrowFrame(prpOnShapeFrame(prpInitialAnswerState(), 1000).state, 1050).state
    assert.equal(state.opening, "A")
    step = prpOnPress(state, "answer", "d", "key", 1600)
    assert.deepEqual([step.state.opening, step.openArrowWindow], ["B", 1050])
    step = prpOnPress(step.state, "answer", "k", "key", 1900)
    const record = buildPrpTrialRecord({ item: ITEM(0, "c", "r"), segment: "block1", round: 0, index: 0, observation: { ...step.state, interruption: null, log: { onsets: { s1: 1000, s2: 1050 }, intervals: { s1: [FRAME_MS, FRAME_MS, FRAME_MS] } } }, frameMs: FRAME_MS, soaFrames: 3, earlyPresses: 0, extraPresses: 0 })
    assert.deepEqual([record.rt1, record.rt2, record.iriMs, record.soaMs, record.status], [600, 850, 300, 50, "v"])
    // an arrow key before the shape answer: order
    step = prpOnPress(prpOnShapeFrame(prpInitialAnswerState(), 1000).state, "answer", "j", "key", 1300)
    assert.deepEqual([step.end, step.state.arrowRole], ["order", "order"])
    // an arrow key after R1 but before the arrow's frame: too early (no RT2)
    state = prpOnPress(prpOnShapeFrame(prpInitialAnswerState(), 1000).state, "answer", "f", "key", 1300).state
    step = prpOnPress(state, "extra", "j", "key", Number.NaN)
    assert.deepEqual([step.end, step.state.arrowRole, Number.isNaN(step.state.arrow?.stamp ?? 0)], ["early", "early", true])
    // a further shape key after R1 before the arrow: counted, R1 stays
    step = prpOnPress(state, "extra", "d", "key", Number.NaN)
    assert.deepEqual([step.end, step.state.extra, step.state.r1?.key], [null, 1, "f"])
})

test("presses before an opening's onset: during the fixation counted as early, before the arrow's frame with B open an arrow key is too early and a shape key extra; late presses change nothing", () => {
    let state = prpInitialAnswerState()
    state = prpOnPress(state, "early", "d", "key", Number.NaN).state
    state = prpOnPress(state, "early", "j", "key", Number.NaN).state
    assert.equal(state.early, 2)
    state = prpOnShapeFrame(state, 1000).state
    // stamped before t1 but handled after the shape's frame
    state = prpOnPress(state, "early", "f", "key", Number.NaN).state
    assert.equal(state.early, 3)
    state = prpOnPress(state, "answer", "d", "key", 1500).state
    state = prpOnArrowFrame(state, 1950).state
    assert.equal(state.opening, "B")
    const shapeEarly = prpOnPress(state, "early", "f", "key", Number.NaN)
    assert.deepEqual([shapeEarly.end, shapeEarly.state.extra], [null, 1])
    const arrowEarly = prpOnPress(state, "early", "k", "key", Number.NaN)
    assert.deepEqual([arrowEarly.end, arrowEarly.state.arrowRole], ["early", "early"])
    // an extra press when nothing is answered is ignored
    assert.equal(prpOnPress(prpInitialAnswerState(), "extra", "j", "key", 0).end, null)
    assert.equal(prpOnPress(prpInitialAnswerState(), "answer", "j", "key", 0).end, null)
})

// --- classification -----------------------------------------------------------------

test("statuses: valid, the three error kinds, order, too slow, too early, grouped, one pointer for both; the precedence technical > a > o > s > errors > e > g > v", () => {
    const item = ITEM(1, "c", "l")
    const status = (spec: TrialSpec) => trial(item, spec).status
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "j", at: 500 } }), "v")
    assert.equal(status({ r1: { key: "f", at: 600 }, r2: { key: "j", at: 500 } }), "1")
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "k", at: 500 } }), "2")
    assert.equal(status({ r1: { key: "f", at: 600 }, r2: { key: "k", at: 500 } }), "b")
    assert.equal(status({ order: { key: "j", at: 400 } }), "o")
    assert.equal(status({ r1: { key: "d", at: 600 } }), "s")
    assert.equal(status({}), "s")
    assert.equal(status({ r1: { key: "d", at: 2600 }, r2: { key: "j", at: 2400 } }), "s")
    assert.equal(status({ r1: { key: "d", at: 2500 }, r2: { key: "j", at: 2400 } }), "v")
    assert.equal(status({ r1: { key: "d", at: 120 }, r2: { key: "j", at: 500 } }), "a")
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "j", at: 140 } }), "a")
    assert.equal(status({ r1: { key: "d", at: 600 }, early: { key: "j" } }), "a")
    // grouped: the two answers 60 ms apart (RT2 = RT1 - SOA + 60), 150 ms apart is valid
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "j", at: 600 - 350 + 60 } }), "g")
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "j", at: 600 - 350 + 150 } }), "v")
    // one pointer for both answers (mouse or pen) is invalid; a key and a mouse, or two touches, are not
    assert.equal(status({ r1: { key: "d", at: 600, method: "mouse" }, r2: { key: "j", at: 650, method: "mouse" } }), "e")
    assert.equal(status({ r1: { key: "d", at: 600, method: "pen" }, r2: { key: "j", at: 650, method: "mouse" } }), "e")
    assert.equal(status({ r1: { key: "d", at: 600, method: "key" }, r2: { key: "j", at: 650, method: "mouse" } }), "v")
    assert.equal(status({ r1: { key: "d", at: 600, method: "touch" }, r2: { key: "j", at: 650, method: "touch" } }), "v")
    // precedence
    assert.equal(status({ r1: { key: "d", at: 600, method: "mouse" }, r2: { key: "j", at: 300, method: "mouse" } }), "e")
    assert.equal(status({ r1: { key: "f", at: 600, method: "mouse" }, r2: { key: "j", at: 300, method: "mouse" } }), "1")
    assert.equal(status({ r1: { key: "d", at: 100 } }), "a")
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "j", at: 500 }, stall: true }), "u")
    assert.equal(status({ r1: { key: "d", at: 600 }, interruption: "w", noArrow: true }), "w")
    assert.equal(status({ r1: { key: "d", at: 600 }, r2: { key: "j", at: 500 }, interruption: "z", stall: true }), "z")
    assert.equal(classifyPrpTrial(item, { ...observationOf(item, { order: { key: "j", at: 400 } }), interruption: "h" }).status, "h")
})

test("the times of a trial: RT1 from the shape's frame, RT2 from the arrow's (only for a press from it on), the measured SOA, the answers' distance; an early or order arrow has no RT2 before the arrow", () => {
    const item = ITEM(3, "s", "r")
    const valid1 = trial(item, { r1: { key: "f", at: 612 }, r2: { key: "k", at: 488 } })
    assert.deepEqual([valid1.rt1, valid1.rt2, valid1.soaMs, valid1.iriMs, valid1.a1, valid1.a2, valid1.m1, valid1.m2], [612, 488, 950, 826, "f", "k", "key", "key"])
    const early = trial(item, { r1: { key: "f", at: 400 }, early: { key: "k", method: "touch" } })
    assert.deepEqual([early.status, early.rt2, early.soaMs, early.a2, early.m2], ["a", null, null, "k", "touch"])
    assert.match(prpToken(early), /\.x\.x$/)
    // an order error at 50 ms after the arrow appeared keeps the arrow's RT
    const order = trial(ITEM(0), { order: { key: "j", at: 300 } })
    assert.deepEqual([order.status, order.a1, order.a2, order.rt1, order.rt2, order.soaMs], ["o", null, "j", null, 250, 50])
})

// --- tokens -------------------------------------------------------------------------

test("the token round trip: every field, the x rules, the 9999 cap, at most 23 characters; compatibility from f and p", () => {
    const statuses: PrpStatus[] = ["v", "1", "2", "b", "o", "g", "s", "a", "e", "h", "w", "z", "u"]
    const inputs: PrpInputMethod[] = ["key", "touch", "mouse", "pen", "assistive"]
    statuses.forEach((status, index) => {
        const source = { soaIndex: (index % 4) as PrpItem["soaIndex"], shape: index % 2 === 0 ? "c" as const : "s" as const, arrow: index % 3 === 0 ? "l" as const : "r" as const, a1: index % 2 === 0 ? "d" as const : null, a2: index % 3 === 0 ? "k" as const : null, status, m1: index % 2 === 0 ? inputs[index % 5] : null, m2: index % 3 === 0 ? inputs[(index + 2) % 5] : null, rt1: index % 2 === 0 ? 123 + index : null, rt2: index % 3 === 0 ? 45678 : null, soaMs: index % 4 === 3 ? null : 950 }
        const token = prpToken(source)
        assert.ok(token.length <= 23, token)
        const decoded = decodePrpToken(token)
        assert.ok(decoded, token)
        assert.deepEqual(
            [decoded!.soaIndex, decoded!.shape, decoded!.arrow, decoded!.a1, decoded!.a2, decoded!.status, decoded!.m1, decoded!.m2, decoded!.rt1, decoded!.rt2, decoded!.soaMs],
            [source.soaIndex, source.shape, source.arrow, source.a1, source.a2, source.status, source.m1, source.m2, source.rt1, source.rt2 === null ? null : 9999, source.soaMs]
        )
        assert.equal(decoded!.compatible, isPrpCompatible(source))
    })
    assert.equal(prpToken({ soaIndex: 3, shape: "s", arrow: "l", a1: "f", a2: "j", status: "u", m1: "pen", m2: "assistive", rt1: 99999, rt2: 99999, soaMs: 99999 }), "3slfjupx.9999.9999.9999")
    assert.equal(decodePrpToken("4clddvkk.1.1.1"), null)
    assert.equal(isPrpCompatible({ shape: "c", arrow: "l" }), true)
    assert.equal(isPrpCompatible({ shape: "s", arrow: "r" }), true)
    assert.equal(isPrpCompatible({ shape: "c", arrow: "r" }), false)
})

// --- the summary -------------------------------------------------------------------------

test("the summary: per-SOA medians of the valid trials, the PRP effect, the shape's difference, the drop from 50 to 350 ms, and the counts by status, cause and input", () => {
    const extra: PrpTrial[] = [
        // grouped at 50 ms (60 ms apart), a one-pointer trial, errors, order, slow, early and technical trials
        trial(ITEM(0), { r1: { key: "d", at: 700 }, r2: { key: "j", at: 700 - 50 + 60 } }),
        trial(ITEM(0), { r1: { key: "d", at: 700 }, r2: { key: "j", at: 700 - 50 + 70 } }),
        trial(ITEM(1), { r1: { key: "d", at: 600, method: "mouse" }, r2: { key: "j", at: 500, method: "mouse" } }),
        trial(ITEM(2), { r1: { key: "f", at: 600 }, r2: { key: "j", at: 500 } }),
        trial(ITEM(2), { r1: { key: "d", at: 600 }, r2: { key: "k", at: 500 } }),
        trial(ITEM(3), { r1: { key: "f", at: 600 }, r2: { key: "k", at: 500 } }),
        trial(ITEM(0), { order: { key: "j", at: 300 } }),
        trial(ITEM(3), { r1: { key: "d", at: 650 } }),
        trial(ITEM(3), { r1: { key: "d", at: 300 }, early: { key: "j" } }),
        trial(ITEM(1), { r1: { key: "d", at: 600 }, interruption: "h", noArrow: true }),
        trial(ITEM(1), { interruption: "w", noArrow: true }),
        trial(ITEM(2), { interruption: "z", noArrow: true }),
        trial(ITEM(2), { r1: { key: "d", at: 600 }, r2: { key: "j", at: 500 }, stall: true })
    ]
    // exactly 80 main trials: 17, 17, 17 and 16 valid ones and the 13 others
    const summary = summaryOf(person(BASE_RT1, BASE_RT2, { extra, count: [17, 17, 17, 16] }))
    assert.deepEqual([summary.rt1Soa50, summary.rt1Soa350, summary.rt1Soa650, summary.rt1Soa950], BASE_RT1)
    assert.deepEqual([summary.rt2Soa50, summary.rt2Soa350, summary.rt2Soa650, summary.rt2Soa950], BASE_RT2)
    assert.equal(summary.prpEffect, 900 - 550)
    assert.equal(summary.rt1Effect, 650 - 630)
    assert.equal(summary.rt2Drop, 900 - 610)
    assert.equal(summary.validBySoa, "17|17|17|16")
    assert.equal(summary.mainTrials, 80)
    assert.equal(summary.orderErrorCount, 1)
    assert.equal(summary.technicalByCause, "1|1|1|1")
    // g / (v + g): 2 of 69 overall, 2 of 19 at 50 ms
    assert.equal(summary.groupedPct, Math.round((2 / 69) * 100))
    assert.equal(prpParsePipe(summary.groupedBySoa, 4)[0], Math.round((2 / 19) * 100))
    assert.equal(prpParsePipe(summary.groupedBySoa, 4)[1], 0)
    // statuses per SOA: v|1|2|b|o|g|s|a|e|t
    assert.equal(summary.statusBySoa, "17|0|0|0|1|2|0|0|0|0;17|0|0|0|0|0|0|0|1|2;17|1|1|0|0|0|0|0|0|2;16|0|0|1|0|0|1|1|0|0")
    assert.deepEqual(prpOutcomeColumns(summary, 2), [17, 2, 0, 2])
    // shape accuracy: trials with R1 without h w z u a o; arrow accuracy: R1 and R2 without h w z u a
    // shape: 67 v + 2 g + 1 e + 3 (1, 2, b) + 1 s with R1 = 74 trials, 2 wrong (1 and b)
    assert.equal(summary.accT1Pct, Math.round((72 / 74) * 100))
    // arrow: 67 v + 2 g + 1 e + 3 errors = 73 trials, 2 wrong (2 and b)
    assert.equal(summary.accT2Pct, Math.round((71 / 73) * 100))
    assert.equal(summary.iriSoa50, 900 + 50 - 650)
    // inputs: every R1 and R2 of the main part, key|touch|mouse|pen|assistive
    const inputs = prpParsePipe(summary.inputMethods, 5)
    assert.equal(inputs[2], 2)
    assert.equal(inputs[1], 0)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.uiLanguage, "de")
    assert.equal(summary.materialVersion, "prp-visual-1")
    assert.equal(summary.generatorVersion, "prp-gen-1")
    assert.equal(summary.frameMs, "16.67|16.67|16.67")
    assert.equal(summary.soaFrames, "3,21,39,57|3,21,39,57|3,21,39,57")
    assert.equal(summary.soaMeasuredMedians, "50|350|650|950")
    assert.equal(summary.practiceCorrect, "x|x")
    // the tokens rebuild every value
    const decoded = decodePrpTrials(summary)
    assert.equal(decoded.length, 80)
    assert.deepEqual(decoded.slice(-13).map((entry) => entry.status), extra.map((entry) => entry.status))
    const rebuilt = recomputePrpFromTokens(summary)
    assert.deepEqual([rebuilt.prpEffect, rebuilt.rt1Effect, rebuilt.rt2Drop], [summary.prpEffect, summary.rt1Effect, summary.rt2Drop])
    assert.deepEqual(rebuilt.rt2, BASE_RT2)
    assert.ok(isPrpEvaluable(summary))
})

test("7 valid trials at any one SOA (also at 350 or 650 ms): that median and all three differences are missing, never 0; an ended run has no differences", () => {
    for (const soaIndex of [0, 1, 2, 3]) {
        const count = [20, 20, 20, 20]
        count[soaIndex] = 7
        const summary = summaryOf(person(BASE_RT1, BASE_RT2, { count }))
        assert.equal(summary[["rt2Soa50", "rt2Soa350", "rt2Soa650", "rt2Soa950"][soaIndex]], null)
        assert.equal(summary[["rt1Soa50", "rt1Soa350", "rt1Soa650", "rt1Soa950"][soaIndex]], null)
        assert.deepEqual([summary.prpEffect, summary.rt1Effect, summary.rt2Drop], [null, null, null], `SOA ${soaIndex}`)
        assert.equal(isPrpEvaluable(summary), false)
        assert.equal(taskDefinitions[TASK].distribution.getValue(summary), null)
    }
    // 8 valid trials everywhere are enough
    const eight = summaryOf(person(BASE_RT1, BASE_RT2, { count: [8, 8, 8, 8] }))
    assert.equal(eight.prpEffect, 350)
    // an equal median gives 0 (a value), not a missing one
    const flat = summaryOf(person([400, 400, 400, 400], [600, 600, 600, 600]))
    assert.equal(flat.prpEffect, 0)
    assert.equal(taskDefinitions[TASK].distribution.getValue(flat), 0)
    const ended = summaryOf(person(BASE_RT1, BASE_RT2, { end: { endedEarly: true, abortPhase: "block2" } }))
    assert.deepEqual([ended.prpEffect, ended.rt1Effect, ended.rt2Drop, ended.endedEarly, ended.abortPhase, ended.qualityExclude], [null, null, null, true, "block2", true])
    assert.equal(typeof ended.rt2Soa50, "number")
})

test("the task's quality rule: a repeat, a skipped or an ended run, and a run with more than half of its answers by mouse or pen leave the class result; touch counts; repeats and pointer runs keep their values", () => {
    const skipped = summaryOf([endRecord({ skipped: true })])
    assert.deepEqual([skipped.skipped, skipped.qualityExclude, skipped.mainTrials, skipped.prpEffect, skipped.trials1], [true, true, 0, null, ""])
    const repeat = summaryOf(person(BASE_RT1, BASE_RT2, { end: { repeat: true } }))
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, repeat.prpEffect], [true, true, 350])
    assert.equal(taskDefinitions[TASK].distribution.getValue(repeat), null)
    const event = (summary: Record<string, unknown>) => ({ version: "1.0", sessionCode: "A", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 80, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z" })
    assert.equal(isQualityExcluded(event(repeat)), true)
    // mouse for every answer: more than 50 % pointer (the trials are e, so there is no effect either)
    const mouse = summaryOf(person(BASE_RT1, BASE_RT2, { method: "mouse" }))
    assert.deepEqual([mouse.qualityExclude, isPrpPointerRun(mouse), mouse.prpEffect], [true, true, null])
    // key R1 and mouse R2: valid trials, exactly half of the answers by mouse: counted
    const records: PrpRecord[] = []
    for (let soaIndex = 0; soaIndex < 4; soaIndex++) {
        for (let k = 0; k < 20; k++) records.push(trial(ITEM(soaIndex), { r1: { key: "d", at: BASE_RT1[soaIndex], method: "key" }, r2: { key: "j", at: BASE_RT2[soaIndex], method: "mouse" } }))
    }
    records.push(endRecord())
    const half = summaryOf(records)
    assert.deepEqual([half.qualityExclude, isPrpPointerRun(half), half.prpEffect], [false, false, 350])
    // touch is no pointer
    const touch = summaryOf(person(BASE_RT1, BASE_RT2, { method: "touch" }))
    assert.deepEqual([touch.qualityExclude, isPrpPointerRun(touch), touch.prpEffect], [false, false, 350])
    assert.equal(isQualityExcluded(event(touch)), false)
})

test("the practice: the last attempt per place counts (an interrupted trial comes again), k1|k2, the last round's tokens", () => {
    const records: PrpRecord[] = []
    const plan = buildPrpPlan(5)
    // RT1 500 and RT2 600 ms: the answers at least 150 ms apart at every SOA; place 3 with an RT2 under 150 ms (too early)
    const correct = (item: PrpItem): TrialSpec => ({ r1: { key: shapeKey(item), at: 500 }, r2: { key: arrowKey(item), at: 600 } })
    plan.practice[0].forEach((item, index) => records.push(trial(item, index === 2 ? { r1: { key: shapeKey(item), at: 500 }, r2: { key: arrowKey(item), at: 120 } } : correct(item), "practice", { round: 1, index })))
    // place 5 interrupted (h) and shown again, correct
    records.push(trial(plan.practice[0][4], { interruption: "h", noArrow: true }, "practice", { round: 1, index: 4 }))
    records.push(trial(plan.practice[0][4], correct(plan.practice[0][4]), "practice", { round: 1, index: 4 }))
    plan.practice[1].forEach((item, index) => records.push(trial(item, correct(item), "practice", { round: 2, index })))
    records.push(endRecord())
    const trials = records.filter((record): record is PrpTrial => record.kind === "trial")
    assert.equal(prpPracticeCorrect(trials, 1), 7)
    assert.equal(prpPracticeCorrect(trials, 2), 8)
    const summary = summaryOf(records)
    assert.equal(summary.practiceCorrect, "7|8")
    assert.equal((summary.trialsPractice as string).split(";").length, 8)
    assert.equal(summary.mainTrials, 0)
})

test("the platform's trial count (countCompletedTrials): practice trials carry isPractice, so a complete run counts its 80 main trials, also after a practice trial shown again and the repeat round; a run ended in the practice counts none", () => {
    // a simulated complete run: 8 practice and 80 main trials, "Trials: 80 completed" and quality.completedTrials = 80
    const simulated = simulatePrpRecords(seededRandom(31), drawSimulatedPrpProfile(seededRandom(32)))
    const simulatedTrials = simulated.filter((record): record is PrpTrial => record.kind === "trial")
    assert.equal(simulatedTrials.length, 88)
    assert.deepEqual(simulatedTrials.map((record) => record.isPractice), simulatedTrials.map((record) => record.segment === "practice"))
    assert.equal(simulatedTrials.filter((record) => record.isPractice).length, 8)
    assert.equal(countCompletedTrials(simulated), 80)
    assert.equal(summaryOf(simulated).mainTrials, 80)
    // round 1 with place 3 voided (h) and shown again, the repeat round, then the main part: 17 practice records
    const plan = buildPrpPlan(12)
    const correct = (item: PrpItem): TrialSpec => ({ r1: { key: shapeKey(item), at: 500 }, r2: { key: arrowKey(item), at: 600 } })
    const practice: PrpRecord[] = []
    plan.practice[0].forEach((item, index) => {
        if (index === 2) practice.push(trial(item, { interruption: "h", noArrow: true }, "practice", { round: 1, index }))
        practice.push(trial(item, correct(item), "practice", { round: 1, index }))
    })
    plan.practice[1].forEach((item, index) => practice.push(trial(item, correct(item), "practice", { round: 2, index })))
    assert.equal(practice.length, 17)
    const main = plan.blocks.flatMap((block, blockIndex) => block.map((item, index) => trial(item, correct(item), blockIndex === 0 ? "block1" : "block2", { index })))
    const repeated = [...practice, ...main, endRecord()]
    assert.equal(countCompletedTrials(repeated), 80)
    const summary = summaryOf(repeated)
    assert.deepEqual([summary.mainTrials, summary.practiceCorrect], [80, "8|8"])
    // ended during the practice: no main trial, nothing counted; skipped on the start screen: only the end record
    assert.equal(countCompletedTrials([...practice.slice(0, 5), endRecord({ endedEarly: true, abortPhase: "practice" })]), 0)
    assert.equal(countCompletedTrials([endRecord({ skipped: true })]), 0)
})

test("summary limits: 49 keys (at most 50), every string at most 400 characters (statusBySoa at most 119), the request at most 16 KB, also at the worst case", () => {
    const records: PrpRecord[] = []
    const plan = buildPrpPlan(77)
    // every token at its longest: two answers, two inputs, three four-digit times
    plan.blocks.forEach((block, blockIndex) => block.forEach((item, index) => records.push(buildPrpTrialRecord({
        item,
        segment: blockIndex === 0 ? "block1" : "block2",
        round: 0,
        index,
        observation: { t1: 0, t2: 9999.4, r1: { key: "d", method: "assistive", stamp: 2499 }, arrow: { key: "k", method: "assistive", stamp: 9999.4 + 9999 }, arrowRole: "answer", interruption: null, log: { onsets: { s1: 0, s2: 9999.4 }, intervals: { s1: [9999.4] } } },
        frameMs: FRAME_MS,
        soaFrames: 57,
        earlyPresses: 99,
        extraPresses: 99
    }))))
    plan.practice[0].forEach((item, index) => records.push(buildPrpTrialRecord({ item, segment: "practice", round: 1, index, observation: { t1: 0, t2: 9999.4, r1: { key: "f", method: "pen", stamp: 9999 }, arrow: { key: "j", method: "pen", stamp: 19999 }, arrowRole: "answer", interruption: null, log: { onsets: {}, intervals: {} } }, frameMs: FRAME_MS, soaFrames: 57, earlyPresses: 0, extraPresses: 0 })))
    records.push(endRecord({ endedEarly: true, abortPhase: "block2", windowBlurs: 99999, durationSec: 99999, uiLanguage: "en", devicePixelRatio: 3.125 }))
    const summary = summaryOf(records)
    const keys = Object.keys(summary)
    assert.equal(keys.length, 49)
    for (const key of keys) {
        const value = summary[key]
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    for (const key of ["trials1", "trials2", "trials3", "trials4", "trials5"]) {
        assert.equal((summary[key] as string).split(";").length, 16)
        assert.equal((summary[key] as string).length, 16 * 23 + 15, key)
    }
    // the longest status string: two-digit counts in every column
    const statusRow = Array.from({ length: 10 }, () => "20").join("|")
    assert.equal([statusRow, statusRow, statusRow, statusRow].join(";").length, 119)
    assert.ok((summary.statusBySoa as string).length <= 119)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: PSYCHOLOGICAL_REFRACTORY_PERIOD_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 80, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-10-30T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

// --- the class view -------------------------------------------------------------------

function classPerson(prp: number, rt1Effect = 20, options: { uiLanguage?: string; method?: PrpInputMethod; drop?: number } = {}): Record<string, unknown> {
    const drop = options.drop ?? 290
    const rt2 = [550 + prp, 550 + prp - drop, 560, 550]
    const rt1 = [630 + rt1Effect, 640, 630, 630]
    return summaryOf(person(rt1, rt2, { method: options.method, end: { uiLanguage: options.uiLanguage ?? "de" } }))
}

test("the class view: the mean PRP effect of the evaluable persons, the paired header (arrow first), the overlay of both lines with individual lines, the side table, the cards, the methods block and its warning", () => {
    const people = [classPerson(300), classPerson(400, 10, { uiLanguage: "en" }), classPerson(350, 30, { method: "touch" })]
    const tooFew = summaryOf(person(BASE_RT1, BASE_RT2, { count: [7, 20, 20, 20] }))
    const presenter = buildInstructorPresenterData(TASK, [...people, tooFew]) as InstructorPresenterSnapshot
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 3)
    assert.equal(hero.mean, 350)
    assert.equal(presenter.hero.labelKey, "tasks.meta.psychological_refractory_period.distribution.label")
    // the paired header: the arrow's difference leads, the shape's follows, over the same persons
    const paired = presenter.pairedMeasures!
    assert.equal(paired.emphasis, "first")
    assert.deepEqual(paired.measures.map((measure) => measure.id), ["arrow", "shape"])
    assert.equal(paired.measures[0].metric!.mean, 350)
    assert.equal(paired.measures[1].metric!.mean, 20)
    assert.equal(paired.measures[1].metric!.count, 3)
    // the overlay: two groups over the four SOAs, solid circles and dashed open squares
    const plot = presenter.plot!
    assert.equal(plot.overlay, true)
    assert.deepEqual(plot.categories!.map((category) => category.label), PRP_SOAS.map((soa) => `${soa}${NB}ms`))
    assert.deepEqual(plot.groups!.map((group) => [group.id, group.lineStyle, group.marker?.shape, group.marker?.fill]), [["t1", "solid", "circle", "filled"], ["t2", "dashed", "square", "open"]])
    assert.equal(plot.series.find((series) => series.id === "t2_50")!.metric!.mean, 900)
    assert.equal(plot.series.find((series) => series.id === "t2_950")!.metric!.mean, 550)
    assert.equal(plot.individuals!.length, 3)
    assert.ok(!stripPresenterIndividuals(presenter).plot?.individuals)
    // the cards: the drop with the 300-ms note, the accuracies and the grouped share over everyone counted
    const cards = Object.fromEntries(presenter.cards.map((card) => [card.id, card.metric]))
    assert.equal(cards.rt2Drop!.mean, 290)
    assert.equal(cards.grouped!.count, 4)
    assert.deepEqual(presenter.annotations, [{ id: "drop", key: PRP_PRESENTER_KEYS.dropPositive, params: { drop: 290 }, tone: "note" }])
    // the side table: four SOA rows, four outcome columns over every counted run
    const counts = presenter.levelCounts!
    assert.deepEqual(counts.rows.map((row) => row.id), ["soa50", "soa350", "soa650", "soa950"])
    assert.deepEqual(counts.columns.map((column) => column.id), ["valid", "errors", "together", "other"])
    assert.deepEqual(counts.rows[0].totals, [3 * 20 + 7, 0, 0, 0])
    assert.equal(counts.projectorWhenEmpty, true)
    // the counts line: one run without a valid value, by its reason
    assert.deepEqual(presenter.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["tooFew", 1]])
    // the methods block
    const rows = Object.fromEntries(presenter.methods!.rows.map((row) => [row.id, row.amount]))
    assert.equal(rows.evaluable, 3)
    assert.equal(rows.completed, 3)
    assert.equal(rows.runsDe, 3)
    assert.equal(rows.runsEn, 1)
    assert.equal(rows.valid50, 20)
    assert.equal(rows.measured950, 950)
    assert.equal(rows.frameRate, 60)
    assert.equal(rows.technical, 0)
    assert.equal(rows.inputTouch, 160)
    // the persons' medians 250, 360 and 290 ms (the fourth has too few valid trials at 50 ms)
    assert.equal(rows.iri50, 290)
    assert.deepEqual(presenter.methods!.warnings, [])
    // the dashboard's further figures behind one disclosure, no projector companion
    assert.deepEqual(presenter.supplementary!.map((figure) => [figure.id, figure.disclosure?.id, figure.count]), [["accuracy", "accuracy", 3], ["grouped", "accuracy", 3]])
    assert.equal(presenter.projectorCompanionId, undefined)
    assert.equal(presenter.smallGroupKey, `${PRESENTER}.smallGroupNotes.psychological_refractory_period`)
    // below 50 Hz in a part of a counted run: the warning
    const slow = summaryOf(person(BASE_RT1, BASE_RT2, { end: { measurements: [{ segment: "block2", frameMs: 1000 / 30, refreshHz: 30, soaFrames: prpSoaFramesFor(1000 / 30) }] } }))
    const warned = buildInstructorPresenterData(TASK, [...people, slow]) as InstructorPresenterSnapshot
    assert.deepEqual(warned.methods!.warnings.map((warning) => warning.key), [PRP_PRESENTER_KEYS.lowFrameRate])
})

test("small and empty classes: one person a single observation with the round's note, 2 to 9 the small-group line, nobody evaluable the empty text with the side table, every run excluded the all-excluded text with counts and methods", () => {
    const one = buildInstructorPresenterData(TASK, [classPerson(320)]) as InstructorPresenterSnapshot
    assert.equal(one.hero.metric!.count, 1)
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, PRP_PRESENTER_KEYS.heroNote)
    assert.ok(!one.smallGroup)
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, (_, index) => classPerson(300 + index * 10))) as InstructorPresenterSnapshot
    assert.ok(nine.smallGroup)
    assert.equal(nine.heroNoteKey, undefined)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, (_, index) => classPerson(300 + index * 10))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    // nobody evaluable: the empty text, the side table, the counts and the methods stay
    const tooFew = summaryOf(person(BASE_RT1, BASE_RT2, { count: [20, 20, 7, 20] }))
    const empty = buildInstructorPresenterData(TASK, [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, PRP_PRESENTER_KEYS.empty)
    assert.ok(empty.levelCounts)
    assert.ok(empty.methods)
    assert.equal(empty.mainResult!.valid, 0)
    // every run left out by the quality rule: the all-excluded text, the counts with their reasons, the methods
    const skipped = summaryOf([endRecord({ skipped: true })])
    const mouse = summaryOf(person(BASE_RT1, BASE_RT2, { method: "mouse" }))
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [skipped, mouse]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, PRP_PRESENTER_KEYS.allExcluded)
    assert.ok(excluded.methods)
    assert.equal(excluded.levelCounts, undefined)
    assert.deepEqual(excluded.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["skipped", 1], ["pointer", 1]])
    // the drop note: from two evaluable persons, its own sentence when the mean drop is not positive
    assert.deepEqual(psychologicalRefractoryPeriodAnnotations([classPerson(300)]), [])
    assert.deepEqual(psychologicalRefractoryPeriodAnnotations([classPerson(300, 20, { drop: -10 }), classPerson(300, 20, { drop: -30 })]), [{ id: "drop", key: PRP_PRESENTER_KEYS.dropNotPositive, params: { drop: -20 }, tone: "note" }])
    assert.deepEqual(psychologicalRefractoryPeriodAnnotations([classPerson(300, 20, { drop: 1 }), classPerson(300, 20, { drop: -1 })]).map((note) => note.key), [PRP_PRESENTER_KEYS.dropNotPositive])
})

test("the presenter's figures are valid and their ids unique; every key it names exists in both languages with its placeholders", () => {
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    for (const key of [...Object.values(PRP_PRESENTER_KEYS), `${PRESENTER}.axes.prpRt`, `${PRESENTER}.axes.prpCorrect`, `${PRESENTER}.axes.prpTogether`, "pages.result.classComparison.taskCaptions.psychological_refractory_period"]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    for (const messages of [en, de]) {
        assert.match(lookup(messages, PRP_PRESENTER_KEYS.dropPositive), /\{drop\}/)
        assert.match(lookup(messages, PRP_PRESENTER_KEYS.dropNotPositive), /\{drop\}/)
    }
    // the specification's sentences, verbatim
    assert.equal(lookup(de, PRP_PRESENTER_KEYS.empty), "Noch niemand hat bei allen vier Abständen mindestens 8 gültige Durchgänge (beide Antworten richtig, zuerst die Form, nicht gleichzeitig).")
    assert.equal(lookup(en, PRP_PRESENTER_KEYS.heroNote), "A single value from a single round – it does not describe a person.")
    assert.equal(lookup(de, PRP_PRESENTER_KEYS.smallGroup), "Kleine Gruppe – Mittelwerte und Intervalle können deutlich schwanken.")
    assert.equal(lookup(en, PRP_PRESENTER_KEYS.allExcluded), "Every run received was a repeat, skipped, ended early or answered mostly with the mouse or a pen; these runs do not count towards the class result.")
})

test("the students' class card shows the class mean in whole ms of the evaluable persons only", () => {
    const people = [classPerson(300), classPerson(400), classPerson(350), classPerson(250, 20, { uiLanguage: "en" }), classPerson(450, 20, { method: "touch" }), classPerson(320, 20, { method: "mouse" })]
    const values = people.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.deepEqual(values, [300, 400, 350, 250, 450])
    const snapshot = buildClassResultsSnapshot(values, people.length, values.length, { centre: "mean" })
    assert.equal(snapshot.mean, 350)
    assert.equal(snapshot.scoredCount, 5)
})

// --- rehearsal ----------------------------------------------------------------------

test("Simulate class: fresh runs answered by a bottleneck model (a clearly positive PRP effect, a nearly flat shape line), scored by the task's own summary; the seed's language and frame time kept, a skipped seed stays skipped", () => {
    const random = seededRandom(91)
    const seed = classPerson(300, 20, { uiLanguage: "en" })
    const effects: number[] = []
    const shapeEffects: number[] = []
    for (let index = 0; index < 25; index++) {
        const summary = reconcileSimulatedPrpSummary({}, seed, random)
        assert.equal(summary.uiLanguage, "en")
        assert.equal(summary.mainTrials, 80)
        assert.equal(summary.generatorVersion, PRP_GENERATOR_VERSION)
        const rebuilt = recomputePrpFromTokens(summary)
        assert.deepEqual([rebuilt.prpEffect, rebuilt.rt1Effect, rebuilt.rt2Drop], [summary.prpEffect, summary.rt1Effect, summary.rt2Drop])
        assert.equal(summary.statusBySoa && (summary.statusBySoa as string).split(";").length, 4)
        assert.ok(!isPrpPointerRun(summary))
        if (isPrpEvaluable(summary)) {
            effects.push(summary.prpEffect as number)
            shapeEffects.push(summary.rt1Effect as number)
        }
    }
    assert.ok(effects.length >= 20, `${effects.length}`)
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(mean(effects) > 200, `PRP ${mean(effects)}`)
    assert.ok(Math.abs(mean(shapeEffects)) < 80, `RT1 ${mean(shapeEffects)}`)
    assert.ok(mean(effects) > 3 * Math.abs(mean(shapeEffects)))
    // a skipped seed stays skipped; a tiny posted frame time is not used
    const skipped = summaryOf([endRecord({ skipped: true })])
    assert.equal(reconcileSimulatedPrpSummary({}, skipped, random).skipped, true)
    const tiny = reconcileSimulatedPrpSummary({}, { ...seed, frameMs: "0.001|0.001|0.001" }, seededRandom(4))
    assert.equal(tiny.soaFrames, "3,21,39,57|3,21,39,57|3,21,39,57")
    // through the platform's simulator
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 80, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z" }, { rng: seededRandom(5) })
    assert.equal(typeof event.summary?.trials1, "string")
    assert.equal(event.summary?.qualityExclude, false)
    const profile = drawSimulatedPrpProfile(seededRandom(3))
    const records = simulatePrpRecords(seededRandom(8), profile, 1000 / 60, { uiLanguage: "de" })
    assert.equal(records.filter((record) => record.kind === "trial" && record.segment === "practice").length, 8)
})

// --- registration, duration, texts --------------------------------------------------

test("the task definition: experimental, held until the reveal, closes at the reveal, never ranked and in no rankings list, no settings, no assignment, its room; the library entry and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Shape and Arrow")
    assert.equal(definition.instructorName, "Psychological refractory period (PRP): two tasks in quick succession")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    // DECISIONS-B5 (F2): in no observed or preference list
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.configFields.length, 0)
    assert.deepEqual(definition.defaultConfig, {})
    assert.equal(definition.assignmentFor, undefined)
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(lookup(de, "tasks.meta.psychological_refractory_period.displayName"), "Form und Pfeil")
    assert.equal(lookup(de, "tasks.meta.psychological_refractory_period.description"), "Zwei Zeichen erscheinen kurz nacheinander; beantworte beide in der richtigen Reihenfolge.")
    // a 336 x 352 window: a portrait phone and a 1280 x 720 laptop fit, a landscape phone does not
    assert.deepEqual(windowMinimumFor(definition), { width: PRP_STAGE.width + PRP_STAGE.chrome.width, height: PRP_STAGE.height + PRP_STAGE.chrome.height })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(1280, 650, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 330, windowMinimaFor(definition)), true)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "attention_selection")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.teachingLevel, "Intermediate")
    assert.equal(library.discussionQuestions?.length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName], ["built", "v0.19.4", TASK])
    assert.match(wish.buildNote!.en, /Built with two visual tasks; a tone version is not built\.$/)
    assert.match(wish.buildNote!.de, /Gebaut mit zwei visuellen Aufgaben; eine Fassung mit Ton gibt es nicht\.$/)
})

test("the duration model mirrors the timing constants: 247.2 s typical, 526.4 s when every window runs out; the catalogue shows 4-6 min, slow up to 9", () => {
    assert.deepEqual([PRP_TIMING.ITI_MS, PRP_TIMING.FIXATION_MS, PRP_TIMING.DEADLINE_AFTER_S2_MS, PRP_TIMING.MAIN_FEEDBACK_MS, PRP_TIMING.PRACTICE_FEEDBACK_CORRECT_MS, PRP_TIMING.PRACTICE_FEEDBACK_ERROR_MS, PRP_TIMING.THANKS_MS], [700, 500, 3000, 1000, 600, 1500, 1500])
    assert.deepEqual([PRP_STRUCTURE.PRACTICE_TRIALS, PRP_STRUCTURE.MAIN_TRIALS, PRP_STRUCTURE.BLOCKS], [8, 80, 2])
    // the mean planned SOA of the four levels
    assert.equal(PRP_SOAS.reduce((sum, soa) => sum + soa, 0) / PRP_SOAS.length, 500)
    assert.equal(estimateTaskDurationMs(TASK, {}, "typical"), 247200)
    assert.equal(estimateTaskDurationMs(TASK, {}, "limit"), 526400)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 4, max: 6, slowMax: 9 })
    assert.equal(getTaskDurationLabel(TASK, {})?.kind, "range")
    assert.equal(PRP_THRESHOLDS.GROUPING_IRI_MS, 100)
    assert.equal(PRP_THRESHOLDS.MIN_VALID_PER_SOA, 8)
})

test("the material: the field, the frames and the arrow polygon of the specification in fixed CSS px", () => {
    assert.deepEqual([PRP_GEOMETRY.STAGE_WIDTH_PX, PRP_GEOMETRY.STAGE_HEIGHT_PX, PRP_GEOMETRY.FRAME_SIZE_PX, PRP_GEOMETRY.CIRCLE_DIAMETER_PX, PRP_GEOMETRY.SQUARE_SIDE_PX], [320, 136, 96, 56, 50])
    assert.deepEqual([...PRP_GEOMETRY.FRAME_CENTRES_X, PRP_GEOMETRY.CENTRE_Y], [80, 240, 68])
    assert.equal(prpArrowPoints("r", 28, 20), "0,14 32,14 32,0 56,20 32,40 32,26 0,26")
    assert.equal(prpArrowPoints("l", 28, 20), "56,14 24,14 24,0 0,20 24,40 24,26 56,26")
    // the fields: 64 x 56, two pairs under their frames (x 12-148 and 172-308), 24 px between the pairs
    assert.deepEqual(PRP_GEOMETRY.FIELD_LEFT_PX, [12, 84, 172, 244])
    assert.equal(PRP_GEOMETRY.FIELD_LEFT_PX[1] + PRP_GEOMETRY.FIELD_WIDTH_PX, 148)
    assert.equal(PRP_GEOMETRY.FIELD_LEFT_PX[2] - (PRP_GEOMETRY.FIELD_LEFT_PX[1] + PRP_GEOMETRY.FIELD_WIDTH_PX), 24)
})

const RUNNER = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/psychological_refractory_period.tsx"), "utf8")

test("texts: no breakable space between a number and its unit in the task's files and keys; the runner's student strings before the result name neither the effect nor the design", () => {
    for (const file of ["src/lib/tasks/psychological_refractory_period.tsx", "src/lib/tasks/psychologicalRefractoryPeriodMaterials.ts", "src/lib/tasks/psychologicalRefractoryPeriodPresenter.ts"]) {
        const text = fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
        text.split("\n").forEach((line, index) => {
            if (line.trim().startsWith("//")) return
            assert.ok(!BREAKABLE_UNIT.test(line), `${file}:${index + 1}: ${line.trim()}`)
        })
    }
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    for (const section of sections) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [key, value] of Object.entries(table.exact)) {
            assert.ok(!BREAKABLE_UNIT.test(key), key)
            assert.ok(!BREAKABLE_UNIT.test(value), value)
        }
    }
    const keys = [
        "tasks.meta.psychological_refractory_period.description", "tasks.meta.psychological_refractory_period.mobileTouchHint", "tasks.meta.psychological_refractory_period.distribution.label",
        "tasks.library.psychological_refractory_period.studentAction", "tasks.library.psychological_refractory_period.lectureHallFit", "tasks.library.psychological_refractory_period.principle",
        "tasks.library.psychological_refractory_period.projectorOutput", "tasks.library.psychological_refractory_period.resultHint", "tasks.library.psychological_refractory_period.teachingNote",
        "pages.result.classComparison.taskCaptions.psychological_refractory_period", PRP_PRESENTER_KEYS.levelCounts, PRP_PRESENTER_KEYS.methods, PRP_PRESENTER_KEYS.dropPositive, PRP_PRESENTER_KEYS.groupedFigure
    ]
    for (const key of keys) {
        assert.ok(!BREAKABLE_UNIT.test(lookup(en, key)), `en ${key}`)
        assert.ok(!BREAKABLE_UNIT.test(lookup(de, key)), `de ${key}`)
    }
    // before the result: the instructions, the runner's screens and the catalogue texts students see
    const forbidden = /PRP|Refrakt|refractory|Flaschenhals|bottleneck|SOA|Doppelaufgabe|dual task|dual-task/i
    for (const section of ["instructions", "runner"] as const) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [key, value] of Object.entries(table.exact)) {
            assert.doesNotMatch(key, forbidden, key)
            assert.doesNotMatch(value, forbidden, value)
        }
    }
    for (const key of ["displayName", "description", "mobileTouchHint"]) {
        assert.doesNotMatch(lookup(en, `tasks.meta.psychological_refractory_period.${key}`), forbidden)
        assert.doesNotMatch(lookup(de, `tasks.meta.psychological_refractory_period.${key}`), forbidden)
    }
    assert.doesNotMatch(lookup(en, "tasks.library.psychological_refractory_period.principle"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.library.psychological_refractory_period.principle"), forbidden)
    // every feedback line of the specification is rendered and translated
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    for (const [english, german] of [
        ["Shape: wrong key", "Form: falsche Taste"], ["Arrow: wrong key", "Pfeil: falsche Taste"], ["Shape first, then the arrow", "Zuerst die Form, dann den Pfeil"], ["Too slow", "Zu langsam"], ["Too early", "Zu früh"],
        ["Almost at the same time – answer the shape right away, without waiting for the arrow", "Fast gleichzeitig – antworte auf die Form sofort, ohne auf den Pfeil zu warten"],
        ["One pointer for both answers does not count – use the keys D, F, J, K or two fingers", "Ein Zeiger für beide Antworten zählt nicht – nutze die Tasten D, F, J, K oder zwei Finger"],
        ["The task is paused. The last trial does not count.", "Die Aufgabe ist pausiert. Der letzte Durchgang zählt nicht."],
        ["Continue", "Weiter"], ["Resume", "Fortsetzen"], ["Keep going", "Weitermachen"], ["End task", "Aufgabe beenden"], ["End", "Beenden"], ["Skip task", "Aufgabe überspringen"]
    ]) {
        assert.equal(runner[english], german, english)
        assert.ok(RUNNER.includes(english), english)
    }
})

test("the literature check (Step L, entry 46): no Hosang et al. in any shipped text, Pashler (1994) the only citation of the library texts, Ruthruff, Pashler and Klaassen in full in the guide; no verification marker", () => {
    const shipped = [
        ...["studentAction", "principle", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"].flatMap((key) => [lookup(en, `tasks.library.psychological_refractory_period.${key}`), lookup(de, `tasks.library.psychological_refractory_period.${key}`)]),
        ...Object.values(PRP_PRESENTER_KEYS).flatMap((key) => [lookup(en, key), lookup(de, key)]),
        lookup(en, "pages.result.classComparison.taskCaptions.psychological_refractory_period"),
        lookup(de, "pages.result.classComparison.taskCaptions.psychological_refractory_period"),
        RUNNER
    ]
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    shipped.push(wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "")
    for (const text of shipped) {
        assert.doesNotMatch(text, /Hosang/)
        assert.doesNotMatch(text, /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i)
    }
    for (const locale of [en, de]) {
        const library = lookup(locale, "tasks.library.psychological_refractory_period.lectureHallFit")
        assert.match(library, /Pashler \(1994\)/)
        assert.deepEqual(library.match(/\(\d{4}\)|\d{4}\)/g), ["(1994)"])
    }
    const guide = fs.readFileSync(path.resolve(process.cwd(), "docs/INSTRUCTOR-GUIDE.md"), "utf8")
    // every region of this task in the guide, with its line breaks as spaces (the
    // marker strings are composed so the marker check does not read them as markers)
    const tag = ["b5", "46"].join(":")
    const openMarker = `<!-- >>> ${tag} -->`
    const closeMarker = `<!-- <<< ${tag} -->`
    // after the integration strips the markers, the whole guide stands in for the task's regions
    const marked = guide.split(openMarker).slice(1).map((part) => part.split(closeMarker)[0]).join(" ")
    const region = (marked || guide).replace(/\s+/g, " ")
    assert.match(region, /Ruthruff, Pashler & Klaassen, 2001/)
    assert.doesNotMatch(region, /Ruthruff et al\./)
    assert.doesNotMatch(region, /Hosang/)
    const changelog = fs.readFileSync(path.resolve(process.cwd(), "CHANGELOG.md"), "utf8")
    const markerStart = changelog.indexOf(openMarker)
    const block = markerStart >= 0
        ? changelog.slice(markerStart, changelog.indexOf(closeMarker))
        : changelog.slice(changelog.indexOf("## v0.19.4"), changelog.indexOf("## v0.19.3"))
    assert.doesNotMatch(block, /Hosang/)
})
