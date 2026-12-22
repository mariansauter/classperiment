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
    buildPenTrialRecord,
    buildPriorEntryPlan,
    checkPriorEntryPresentation,
    computePriorEntrySummary,
    decodePenToken,
    decodePenTrials,
    drawSimulatedPriorEntryProfile,
    penCorrectResponse,
    penDirection,
    penFirstShape,
    penFramePlan,
    penJudgmentOfPart,
    penKeepsPlan,
    penLayoutOf,
    penLevelCounts,
    penLevelK,
    penOrderCorrectPct,
    penPlanTrial,
    penSjCentroid,
    penSjContrast,
    penSpearmanKarber,
    penToken,
    reconcileSimulatedPriorEntrySummary,
    simulatePriorEntryRecords,
    PEN_PART_CONSTRAINTS,
    PEN_SUMMARY_KEYS,
    type PenBlockOrder,
    type PenEndRecord,
    type PenFrameLog,
    type PenFramePlan,
    type PenInput,
    type PenJudgment,
    type PenPlannedTrial,
    type PenRecord,
    type PenSegment,
    type PenTrial,
    type PenTrialEnd
} from "../src/lib/tasks/priorEntryLogic"
import { PEN_CATEGORY_LABELS, PRIOR_ENTRY_PRESENTER_KEYS, priorEntryAnnotations, priorEntryLowFrameRate, priorEntryStepDeviation } from "../src/lib/tasks/priorEntryPresenter"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { GERMAN_TASK_RUNTIME_COPY as SECONDARY_TASK_RUNTIME_COPY_DE } from "../src/lib/tasks/runtimeCopy/index"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    PEN_FIXATION_MS,
    PEN_GENERATOR_VERSION,
    PEN_GEOMETRY,
    PEN_MATERIAL_VERSION,
    PEN_STAGE,
    PEN_STRUCTURE,
    PEN_THRESHOLDS,
    PEN_TIMING,
    PRIOR_ENTRY_TASK_VERSION,
    priorEntryQualifies,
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
const TASK = "prior_entry"
const PRESENTER = "pages.instructorSession.results.presenter"
const RUNNER = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/prior_entry.tsx"), "utf8")
const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
// a breakable space between a number and %, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- helpers -----------------------------------------------------------------------

const F60 = 1000 / 60
const PLAN60 = penFramePlan(F60)
const CUE_AT = 20000

// the frame log of a regular presentation of a level under a plan
function logOf(level: number, plan: PenFramePlan = PLAN60, overrides: { cue?: number[]; both?: number[] } = {}): PenFrameLog {
    const f = plan.frameMs
    const gap = CUE_AT + plan.c * f
    const firstAt = CUE_AT + (plan.c + plan.g) * f
    const lead = Math.abs(penLevelK(level)) * plan.u
    const both = firstAt + lead * f
    const log: PenFrameLog = {
        onsets: { fixation: CUE_AT - 600, cue: CUE_AT, gap, both },
        intervals: { cue: overrides.cue ?? new Array(plan.c).fill(f), gap: new Array(plan.g).fill(f), both: overrides.both ?? [f] }
    }
    if (lead > 0) {
        log.onsets.first = firstAt
        log.intervals.first = new Array(lead).fill(f)
    }
    return log
}

interface Spec {
    // the answer: "counted" names the shape in the marked box (order) or "same time" (simultaneity)
    counted?: boolean
    field?: 0 | 1
    none?: boolean
    early?: boolean
    interruption?: "h" | "z"
    method?: PenInput
    rt?: number
    pressesDuringCross?: number
}

function fieldOf(judgment: PenJudgment, planned: PenPlannedTrial, counted: boolean): 0 | 1 {
    if (judgment === "sj") return counted ? 0 : 1
    const named = counted ? planned.cuedShape : planned.cuedShape === "c" ? "q" : "c"
    return named === "c" ? 0 : 1
}

function trialOf(segment: PenSegment, judgment: PenJudgment, index: number, planned: PenPlannedTrial, spec: Spec = {}, plan: PenFramePlan = PLAN60, round = segment.startsWith("practice") ? 1 : 0): PenTrial {
    let end: PenTrialEnd
    if (spec.interruption) end = { kind: "technical", cause: spec.interruption }
    else if (spec.early) end = { kind: "early", method: spec.method ?? "key" }
    else if (spec.none) end = { kind: "timeout" }
    else end = { kind: "answer", field: spec.field ?? fieldOf(judgment, planned, spec.counted ?? true), method: spec.method ?? "key", rtMs: spec.rt ?? 700 }
    const log = spec.interruption ? { onsets: { fixation: CUE_AT - 600 }, intervals: {} } : spec.early ? { onsets: { fixation: CUE_AT - 600, cue: CUE_AT }, intervals: { cue: new Array(plan.c).fill(plan.frameMs) } } : logOf(planned.level, plan)
    return buildPenTrialRecord({ segment, judgment, round, index, planned, plan, checkFrameMs: plan.frameMs, end, log, earlyPresses: spec.pressesDuringCross ?? 0 })
}

function endRecord(overrides: Partial<PenEndRecord> = {}): PenEndRecord {
    return {
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 7,
        generatorVersion: PEN_GENERATOR_VERSION,
        materialVersion: PEN_MATERIAL_VERSION,
        blockOrder: "tojFirst",
        uiLanguage: "de",
        devicePixelRatio: 1,
        windowBlurs: 0,
        durationSec: 280,
        measurements: (["practice1", "block1", "practice2", "block2"] as const).map((segment) => ({ segment, frameMs: 16.667, switched: false })),
        ...overrides
    }
}

// A run of a plan: spec(judgment, planned, index, levelIndex) gives each main trial's answer
function runOf(options: {
    blockOrder?: PenBlockOrder
    seed?: number
    plan?: PenFramePlan
    spec?: (judgment: PenJudgment, planned: PenPlannedTrial, index: number, nthOfLevel: number) => Spec
    practice?: (judgment: PenJudgment, planned: PenPlannedTrial, index: number) => Spec
    end?: Partial<PenEndRecord>
    parts?: 0 | 1 | 2
} = {}): PenRecord[] {
    const blockOrder = options.blockOrder ?? "tojFirst"
    const plan = buildPriorEntryPlan(options.seed ?? 7, blockOrder)
    const frames = options.plan ?? PLAN60
    const records: PenRecord[] = []
    for (const part of [1, 2] as const) {
        if (part > (options.parts ?? 2)) break
        const judgment = penJudgmentOfPart(blockOrder, part)
        const practice: PenSegment = part === 1 ? "practice1" : "practice2"
        const block: PenSegment = part === 1 ? "block1" : "block2"
        plan.practice[judgment][0].forEach((planned, index) => records.push(trialOf(practice, judgment, index, planned, options.practice?.(judgment, planned, index) ?? {}, frames)))
        const seen = new Array<number>(PEN_STRUCTURE.LEVELS).fill(0)
        plan.main[judgment].forEach((planned, index) => {
            const nth = seen[planned.level]++
            records.push(trialOf(block, judgment, index, planned, options.spec?.(judgment, planned, index, nth) ?? {}, frames))
        })
    }
    records.push(endRecord({ blockOrder, ...options.end }))
    return records
}

function summaryOf(records: readonly PenRecord[]): Record<string, unknown> {
    return computePriorEntrySummary(records) as unknown as Record<string, unknown>
}

// a person whose valid answers give k of 6 counted answers per level (order and simultaneity)
const TOJ_SHIFTED = [0, 0, 1, 2, 4, 5, 6, 6, 6]
const SJ_SHIFTED = [0, 1, 3, 5, 5, 2, 0, 0, 0]
function personWith(toj: readonly number[] | null, sj: readonly number[] | null, options: { blockOrder?: PenBlockOrder; method?: PenInput; uiLanguage?: string; end?: Partial<PenEndRecord>; plan?: PenFramePlan; seed?: number } = {}): Record<string, unknown> {
    return summaryOf(runOf({
        blockOrder: options.blockOrder,
        seed: options.seed,
        plan: options.plan,
        spec: (judgment, planned, _index, nth) => {
            const counts = judgment === "toj" ? toj : sj
            if (!counts) return { none: true }
            return { counted: nth < counts[planned.level], method: options.method }
        },
        end: { uiLanguage: options.uiLanguage ?? "de", ...options.end }
    }))
}
// a toj curve shifted by m steps of a third: k = round(6 x share) of a steep curve
function shiftedToj(steps: number): number[] {
    return Array.from({ length: 9 }, (_, level) => Math.max(0, Math.min(6, Math.round(3 + 2.2 * (level - 4 + steps)))))
}

// --- the plan ------------------------------------------------------------------------

test("the plan over 300 seeds: 54 trials per part, 6 per level, 3 left / 3 right and 3 circle / 3 square in the marked box, cells (a, 3-a, 3-a, a) with mirrored levels adding to 3 and exactly two positive levels with a = 1; the run limits; the fixations; the practice; one seed one plan", () => {
    for (let seed = 1; seed <= 300; seed++) {
        const plan = buildPriorEntryPlan(seed * 7919, seed % 2 === 0 ? "tojFirst" : "sjFirst")
        for (const judgment of ["toj", "sj"] as const) {
            const trials = plan.main[judgment]
            assert.equal(trials.length, 54)
            assert.ok(satisfiesConstraints(trials.map(({ level, cue, cuedShape }) => ({ level, cue: cue as "l" | "r", cuedShape })), PEN_PART_CONSTRAINTS), `seed ${seed} ${judgment}`)
            const a = plan.cellA[judgment]
            let keySide = 0
            for (let level = 0; level < 9; level++) {
                const at = trials.filter((trial) => trial.level === level)
                assert.equal(at.length, 6)
                const cell = (cue: string, shape: string) => at.filter((trial) => trial.cue === cue && trial.cuedShape === shape).length
                assert.deepEqual([cell("l", "c"), cell("l", "q"), cell("r", "c"), cell("r", "q")], [a[level], 3 - a[level], 3 - a[level], a[level]])
                assert.ok(a[level] === 1 || a[level] === 2)
                keySide += cell("l", "c") + cell("r", "q")
            }
            for (let k = 1; k <= 4; k++) assert.equal(a[4 + k] + a[4 - k], 3)
            assert.equal([5, 6, 7, 8].filter((level) => a[level] === 1).length, 2)
            assert.ok(keySide === 26 || keySide === 28, `${keySide}`)
            for (const trial of trials) assert.ok((PEN_FIXATION_MS as readonly number[]).includes(trial.fixationMs))
        }
        for (const round of [0, 1]) {
            const toj = plan.practice.toj[round]
            assert.deepEqual(toj.map((trial) => trial.level).sort(), [0, 0, 8, 8])
            assert.ok(toj.every((trial) => trial.cue !== "n"))
            for (const level of [0, 8]) {
                const pair = toj.filter((trial) => trial.level === level)
                assert.deepEqual(pair.map((trial) => trial.cue).sort(), ["l", "r"])
                assert.deepEqual(pair.map((trial) => trial.cuedShape).sort(), ["c", "q"])
            }
            const sj = plan.practice.sj[round]
            assert.deepEqual(sj.map((trial) => trial.level).sort(), [0, 4, 4, 8])
            const zero = sj.filter((trial) => trial.level === 4)
            assert.ok(zero.every((trial) => trial.cue === "n"))
            // the circle once left, once right
            assert.deepEqual(zero.map((trial) => penLayoutOf(trial).left).sort(), ["c", "q"])
            assert.ok(sj.filter((trial) => trial.level !== 4).every((trial) => trial.cue !== "n"))
        }
    }
    assert.deepEqual(buildPriorEntryPlan(42, "sjFirst"), buildPriorEntryPlan(42, "sjFirst"))
    assert.notDeepEqual(buildPriorEntryPlan(42, "sjFirst").main.toj, buildPriorEntryPlan(43, "sjFirst").main.toj)
    // the parts do not depend on the order of the parts; penPlanTrial follows it
    assert.deepEqual(buildPriorEntryPlan(42, "sjFirst").main, buildPriorEntryPlan(42, "tojFirst").main)
    const plan = buildPriorEntryPlan(42, "sjFirst")
    assert.deepEqual(penPlanTrial(plan, "block1", 0), plan.main.sj[0])
    assert.deepEqual(penPlanTrial(plan, "practice2", 3, 2), plan.practice.toj[1][3])
})

test("the layout and the right answers: a positive level puts the marked shape first, a negative one the other; at 0 ms no first shape; with c = n nothing is marked", () => {
    const trial = (level: number, cue: "l" | "r" | "n", cuedShape: "c" | "q"): PenPlannedTrial => ({ level, cue, cuedShape, fixationMs: 500 })
    assert.deepEqual(penLayoutOf(trial(8, "r", "q")), { left: "c", right: "q", markedSide: "r", leadingSide: "r" })
    assert.deepEqual(penLayoutOf(trial(0, "r", "q")), { left: "c", right: "q", markedSide: "r", leadingSide: "l" })
    assert.deepEqual(penLayoutOf(trial(4, "n", "c")), { left: "c", right: "q", markedSide: null, leadingSide: null })
    assert.equal(penFirstShape(trial(7, "l", "c")), "c")
    assert.equal(penFirstShape(trial(1, "l", "c")), "q")
    assert.equal(penFirstShape(trial(4, "l", "c")), null)
    assert.equal(penCorrectResponse("sj", trial(4, "n", "c")), "g")
    assert.equal(penCorrectResponse("sj", trial(0, "l", "c")), "n")
    assert.deepEqual([penLevelK(0), penLevelK(4), penLevelK(8), penDirection(3), penDirection(4), penDirection(5)], [-4, 0, 4, -1, 0, 1])
})

// --- the frame plan and the presentation check ----------------------------------------

test("the frame plan: 60 Hz 3/3/2, 120 Hz 6/6/4, 50 Hz 3/2/2 (step 40 ms), 30 Hz 2/1/1 (step 33.3 ms); never 0 frames; a missing median gives the 60-Hz plan; a new measurement keeps the plan within 10 %", () => {
    const of = (frameMs: number | null) => {
        const plan = penFramePlan(frameMs)
        return [plan.c, plan.g, plan.u, Number(plan.stepMs.toFixed(1))]
    }
    assert.deepEqual(of(1000 / 60), [3, 3, 2, 33.3])
    assert.deepEqual(of(1000 / 120), [6, 6, 4, 33.3])
    assert.deepEqual(of(20), [3, 2, 2, 40])
    assert.deepEqual(of(1000 / 30), [2, 1, 1, 33.3])
    assert.deepEqual(of(null), [3, 3, 2, 33.3])
    assert.deepEqual(of(Number.NaN), [3, 3, 2, 33.3])
    for (const frameMs of [2, 5, 7, 11.1, 13.3, 16.7, 25, 40, 60, 100]) {
        const plan = penFramePlan(frameMs)
        assert.ok(plan.c >= 1 && plan.g >= 1 && plan.u >= 1, `${frameMs}`)
    }
    assert.equal(penKeepsPlan(16.667, 18.33), true)
    assert.equal(penKeepsPlan(16.667, 15.1), true)
    assert.equal(penKeepsPlan(16.667, 18.4), false)
    assert.equal(penKeepsPlan(16.667, 8.333), false)
    // a switched measurement in a main part: that part has no value ("mixedStep")
    const switched = personWith(TOJ_SHIFTED, SJ_SHIFTED, { end: { measurements: [{ segment: "practice1", frameMs: 16.667, switched: false }, { segment: "block1", frameMs: 16.667, switched: false }, { segment: "block1", frameMs: 8.333, switched: true }, { segment: "practice2", frameMs: 16.667, switched: false }, { segment: "block2", frameMs: 16.667, switched: false }] } })
    assert.equal(switched.tojStatus, "mixedStep")
    assert.equal(switched.peToj, null)
    assert.equal(switched.sjStatus, "ok")
    // two implausible measurements: the 60-Hz plan and "x" in frameMs
    const unmeasured = personWith(TOJ_SHIFTED, SJ_SHIFTED, { end: { measurements: [{ segment: "practice1", frameMs: null, switched: false }, { segment: "block1", frameMs: 16.667, switched: false }, { segment: "practice2", frameMs: 16.667, switched: false }, { segment: "block2", frameMs: null, switched: false }] } })
    assert.equal(unmeasured.frameMs, "x|16.67|16.67|x")
    assert.equal(unmeasured.framePlan, "3,3,2|3,3,2")
    assert.equal(unmeasured.stepMs, "33.3|33.3")
})

test("the presentation check (status u): a stall from the marking to both shapes, in the first interval after both, or (without it) an answer later than 1.5 frames as its lower bound; an onset difference or marking-to-shape time more than a frame off; never a pause", () => {
    const f = F60
    const check = (level: number, log: PenFrameLog, endMs: number | null = null) => checkPriorEntryPresentation({ frameMs: f, plan: PLAN60, level, log, endMs }).fault
    assert.equal(check(8, logOf(8)), null)
    assert.equal(check(4, logOf(4)), null)
    assert.ok(Math.abs((checkPriorEntryPresentation({ frameMs: f, plan: PLAN60, level: 8, log: logOf(8) }).soaMs ?? 0) - 4 * 2 * f) < 1e-6)
    assert.equal(Number(checkPriorEntryPresentation({ frameMs: f, plan: PLAN60, level: 0, log: logOf(0) }).ctiMs?.toFixed(3)), Number((6 * f).toFixed(3)))
    assert.equal(check(8, logOf(8, PLAN60, { cue: [f, 2 * f, f] })), "frameStall")
    assert.equal(check(8, logOf(8, PLAN60, { both: [1.6 * f] })), "bothInterval")
    assert.equal(check(8, logOf(8, PLAN60, { both: [] }), 1.6 * f), "bothInterval")
    assert.equal(check(8, logOf(8, PLAN60, { both: [] }), 1.4 * f), null)
    const late = logOf(6)
    late.onsets.both = (late.onsets.both as number) + 1.2 * f
    assert.equal(check(6, late), "soaDeviation")
    const shifted = logOf(6)
    shifted.onsets.cue = CUE_AT - 1.3 * f
    assert.equal(check(6, shifted), "ctiDeviation")
    // the precedence: technical (h, z) > u > a > s > v
    const planned: PenPlannedTrial = { level: 8, cue: "l", cuedShape: "c", fixationMs: 600 }
    const stalled = logOf(8, PLAN60, { cue: [f, 3 * f, f] })
    const record = (end: PenTrialEnd, log: PenFrameLog) => buildPenTrialRecord({ segment: "block1", judgment: "toj", round: 0, index: 0, planned, plan: PLAN60, checkFrameMs: f, end, log, earlyPresses: 0 })
    assert.equal(record({ kind: "technical", cause: "h" }, stalled).status, "h")
    assert.equal(record({ kind: "technical", cause: "z" }, stalled).status, "z")
    assert.equal(record({ kind: "early", method: "key" }, { onsets: { cue: CUE_AT }, intervals: { cue: [f, 3 * f] } }).status, "u")
    assert.equal(record({ kind: "early", method: "touch" }, { onsets: { cue: CUE_AT }, intervals: { cue: [f, f] } }).status, "a")
    assert.equal(record({ kind: "timeout" }, logOf(8)).status, "s")
    assert.equal(record({ kind: "answer", field: 0, method: "key", rtMs: 640.4 }, logOf(8)).status, "v")
    assert.equal(record({ kind: "answer", field: 0, method: "key", rtMs: 640.4 }, logOf(8)).rtMs, 640)
    // an answer without a logged interval after both: its time is the lower bound
    assert.equal(record({ kind: "answer", field: 0, method: "key", rtMs: 30 }, logOf(8, PLAN60, { both: [] })).status, "u")
})

// --- the answers and the tokens ---------------------------------------------------------

test("the tokens: <i><c><s><r><st><m>.<rt>.<soa>, at most 15 characters; every status, every input, c = n and a missing answer decode back", () => {
    const base = { level: 4, cue: "n" as const, cuedShape: "q" as const, response: null, status: "s" as const, method: null, rtMs: null, soaMs: 0 }
    assert.equal(penToken(base), "4nq-s-.x.0")
    assert.deepEqual(decodePenToken("4nq-s-.x.0"), { level: 4, cue: "n", cuedShape: "q", response: null, status: "s", method: null, rtMs: null, soaMs: 0 })
    const worst = penToken({ level: 8, cue: "r", cuedShape: "q", response: "q", status: "u", method: "pen", rtMs: 99999, soaMs: 4000 })
    assert.equal(worst, "8rqqup.9999.999")
    assert.equal(worst.length, 15)
    for (const status of ["v", "a", "s", "h", "z", "u"] as const) {
        for (const [method, code] of [["key", "k"], ["touch", "t"], ["mouse", "m"], ["pen", "p"], ["assistive", "x"]] as const) {
            const token = penToken({ level: 1, cue: "l", cuedShape: "c", response: "g", status, method, rtMs: 812, soaMs: 100 })
            assert.equal(token, `1lcg${status}${code}.812.100`)
            assert.deepEqual(decodePenToken(token), { level: 1, cue: "l", cuedShape: "c", response: "g", status, method, rtMs: 812, soaMs: 100 })
        }
    }
    assert.equal(decodePenToken("9lcgvk.1.1"), null)
    assert.equal(decodePenToken("1lcgvk.1"), null)
})

test("answers: F and J by judgment; a press before both shapes is too early (a), presses during the cross only counted; the practice's right answers and the feedback rule", () => {
    const planned: PenPlannedTrial = { level: 1, cue: "r", cuedShape: "c", fixationMs: 700 }
    // level 1: the marked circle comes 100 ms later, so the square came first
    const toj = trialOf("block1", "toj", 0, planned, { field: 1, pressesDuringCross: 2 })
    assert.deepEqual([toj.status, toj.response, toj.earlyPresses], ["v", "q", 2])
    assert.equal(trialOf("practice1", "toj", 0, planned, { field: 1 }).correct, true)
    assert.equal(trialOf("practice1", "toj", 0, planned, { field: 0 }).correct, false)
    const sj = trialOf("block2", "sj", 0, planned, { field: 0 })
    assert.equal(sj.response, "g")
    assert.equal(trialOf("practice2", "sj", 0, { ...planned, level: 4, cue: "n" }, { field: 0 }).correct, true)
    assert.equal(trialOf("practice2", "sj", 0, planned, { field: 1 }).correct, true)
    const early = trialOf("block1", "toj", 0, planned, { early: true, method: "touch" })
    assert.deepEqual([early.status, early.response, early.method, early.rtMs, early.soaMs], ["a", null, "touch", null, null])
    assert.equal(penToken(early), "1rc-at.x.x")
    const none = trialOf("block1", "toj", 0, planned, { none: true })
    assert.deepEqual([none.status, none.rtMs, none.soaMs], ["s", null, 100])
})

// --- the scores -------------------------------------------------------------------------

test("the order value (Spearman-Kärber, step 33.333 ms): the specification's curve gives PSS -16.7 and +16.7; 0.5 everywhere gives 0; correct orders 23/24 = 95.8 %; 17/24 noOrder; a level with 2 is tooFew, with 3 allowed; 39 valid tooFew; unequal n uses the shares; a 40-ms step scales the value", () => {
    const s = 100 / 3
    const counts = (k: number[], n: number[] = new Array(9).fill(6)) => ({ n, k })
    assert.equal(Number(penSpearmanKarber(counts(TOJ_SHIFTED), s)!.toFixed(1)), -16.7)
    assert.equal(Number(penSpearmanKarber(counts(new Array(9).fill(3)), s)!.toFixed(6)), 0)
    assert.equal(Number(penOrderCorrectPct(counts([0, 1, 3, 3, 3, 3, 3, 6, 6]))!.toFixed(1)), 95.8)
    const person = personWith(TOJ_SHIFTED, SJ_SHIFTED)
    assert.equal(person.peToj, 16.7)
    assert.equal(person.tojStatus, "ok")
    assert.equal(person.tojCuedFirst, "0/6|0/6|1/6|2/6|4/6|5/6|6/6|6/6|6/6")
    assert.equal(person.tojOrderCorrectPct, 100)
    assert.equal(person.tojAt0Pct, 66.7)
    assert.equal(priorEntryQualifies(person), true)
    assert.equal(personWith(new Array(9).fill(3), SJ_SHIFTED).tojStatus, "noOrder")
    // 17 of 24: c0 = 3, c1 = 3, c7 = 6, c8 = 5
    const seventeen = personWith([3, 3, 3, 3, 3, 3, 3, 6, 5], SJ_SHIFTED)
    assert.equal(seventeen.tojOrderCorrectPct, 70.8)
    assert.equal(seventeen.tojStatus, "noOrder")
    assert.equal(seventeen.peToj, null)
    const dropped = (perLevel: (level: number) => number) => summaryOf(runOf({
        spec: (judgment, planned, _index, nth) => (judgment === "toj" && nth < perLevel(planned.level) ? { none: true } : { counted: nth < (judgment === "toj" ? TOJ_SHIFTED : SJ_SHIFTED)[planned.level] })
    }))
    assert.equal(dropped((level) => (level === 2 ? 4 : 0)).tojStatus, "tooFew")
    const three = dropped((level) => (level === 2 ? 3 : 0))
    assert.equal(three.tojStatus, "ok")
    // level 2 keeps only its last three trials: unequal n, the shares p_i decide
    const threeCounts = String(three.tojCuedFirst).split("|")
    assert.equal(threeCounts[2].endsWith("/3"), true)
    const k2 = Number(threeCounts[2].split("/")[0])
    const shares = [0, 0, k2 / 3, 2 / 6, 4 / 6, 5 / 6, 1, 1, 1]
    assert.equal(three.peToj, Number((-(4 * s + s / 2 - s * shares.reduce((sum, p) => sum + p, 0))).toFixed(1)))
    // 15 invalid (3 at each of five levels): 39 valid
    const thirtyNine = dropped((level) => ([0, 2, 4, 6, 8].includes(level) ? 3 : 0))
    assert.equal(String(thirtyNine.trialCounts).split("|")[0], "39,0,15,0")
    assert.equal(thirtyNine.tojStatus, "tooFew")
    // a 40-ms step (50 Hz) scales the value: +20.0
    const fifty = personWith(TOJ_SHIFTED, SJ_SHIFTED, { plan: penFramePlan(20), end: { measurements: (["practice1", "block1", "practice2", "block2"] as const).map((segment) => ({ segment, frameMs: 20, switched: false })) } })
    assert.equal(fifty.peToj, 20)
    assert.equal(fifty.stepMs, "40.0|40.0")
})

test("the simultaneity value: the specification's curve gives the centre -25.0, peSj +25.0 and a contrast of 62.5 points; a symmetric curve 0; 'same time' everywhere alike is flat", () => {
    const s = 100 / 3
    const counts = { n: new Array(9).fill(6), k: SJ_SHIFTED }
    assert.equal(Number(penSjCentroid(counts, s)!.toFixed(1)), -25)
    assert.equal(Number(penSjContrast(counts)!.toFixed(1)), 62.5)
    assert.equal(penSjCentroid({ n: new Array(9).fill(6), k: [0, 1, 3, 5, 6, 5, 3, 1, 0] }, s), 0)
    const person = personWith(TOJ_SHIFTED, SJ_SHIFTED)
    assert.deepEqual([person.peSj, person.sjContrastPts, person.sjStatus, person.peDiff, person.sjAt0Pct], [25, 62.5, "ok", -8.3, 83.3])
    const flat = personWith(TOJ_SHIFTED, new Array(9).fill(3))
    assert.deepEqual([flat.sjStatus, flat.peSj, flat.peDiff], ["flat", null, null])
    assert.deepEqual(penLevelCounts([{ level: 4, status: "v", response: "g", cuedShape: "c" }, { level: 4, status: "a", response: null, cuedShape: "c" }], "sj").k[4], 1)
})

test("the run's fields: counts by outcome and cause, the inputs, the practice per round, the medians; skipped, ended and repeated runs; the 47 keys", () => {
    let main = 0
    const records = runOf({
        blockOrder: "sjFirst",
        spec: (judgment, planned, _index, nth) => {
            main++
            if (main === 3) return { interruption: "h" }
            if (main === 4) return { interruption: "z" }
            if (main === 5) return { early: true }
            if (main === 6) return { none: true }
            return { counted: nth < (judgment === "toj" ? TOJ_SHIFTED : SJ_SHIFTED)[planned.level], method: main % 3 === 0 ? "touch" : "key", rt: 600 + (main % 7) * 10, pressesDuringCross: main === 7 ? 2 : 0 }
        },
        practice: (_judgment, _planned, index) => (index === 0 ? { field: 1 } : {})
    })
    const summary = summaryOf(records)
    assert.deepEqual(Object.keys(summary), [...PEN_SUMMARY_KEYS])
    assert.equal(Object.keys(summary).length, 47)
    assert.equal(summary.blockOrder, "sjFirst")
    assert.equal(summary.trialCounts, "54,0,0,0|50,1,1,2")
    assert.equal(summary.technicalByCause, "0,0,0|1,1,0")
    assert.equal(summary.mainTrials, 108)
    assert.equal(summary.earlyPresses, 2)
    const inputs = String(summary.inputMethods).split("|").map(Number)
    // the main part's answers only: 108 - 2 technical - 1 too early - 1 without an answer
    assert.equal(inputs.reduce((sum, value) => sum + value, 0), 104)
    assert.equal(inputs[2] + inputs[3] + inputs[4], 0)
    assert.match(String(summary.practiceCorrect), /^[0-4]\|x\|[0-4]\|x$/)
    assert.equal(String(summary.practiceTrials).startsWith("t:"), true)
    assert.equal(String(summary.practiceTrials).split("|")[1].slice(2).split(";").length, 4)
    assert.equal(summary.frameMs, "16.67|16.67|16.67|16.67")
    assert.equal(summary.soaMeasuredMedians, "33,67,100,133|33,67,100,133")
    assert.equal(summary.ctiMeasuredMedian, 100)
    assert.equal(summary.qualityExclude, false)
    assert.deepEqual([summary.suspectCount, summary.timeoutRate], [0, 0])
    // the tokens decode back to the counts
    const sj = decodePenTrials(summary, "sj")
    assert.equal(sj.length, 54)
    assert.equal(sj.filter((trial) => trial.status === "h").length, 1)
    // a skipped run: no main trials, everything missing, excluded
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    assert.deepEqual([skipped.skipped, skipped.qualityExclude, skipped.peToj, skipped.tojStatus, skipped.sjStatus, skipped.practiceCorrect, skipped.frameMs], [true, true, null, "notRun", "notRun", "x|x|x|x", "-|-|-|-"])
    // ended in the second part: the first part keeps its values, excluded
    const ended = summaryOf(runOf({ parts: 1, spec: (judgment, planned, _index, nth) => ({ counted: nth < (judgment === "toj" ? TOJ_SHIFTED : SJ_SHIFTED)[planned.level] }), end: { endedEarly: true, abortPhase: "practice2" } }))
    assert.deepEqual([ended.endedEarly, ended.abortPhase, ended.qualityExclude, ended.peToj, ended.sjStatus], [true, "practice2", true, 16.7, "notRun"])
    assert.equal(priorEntryQualifies(ended), false)
    const repeat = personWith(TOJ_SHIFTED, SJ_SHIFTED, { end: { repeat: true } })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude], [true, true])
})

test("a part that did not run to its end or ran mixed-step stores none of its descriptive values: an ended run with a partly played second part, a mixed-step part; too-early presses are no answers by input", () => {
    // sjFirst: the simultaneity part finished, then 10 of the 54 order trials and "End task"
    const counted = (judgment: PenJudgment, planned: PenPlannedTrial, _index: number, nth: number): Spec => ({ counted: nth < (judgment === "toj" ? TOJ_SHIFTED : SJ_SHIFTED)[planned.level] })
    const partial = runOf({ blockOrder: "sjFirst", spec: counted, end: { endedEarly: true, abortPhase: "block2" } })
        .filter((record) => record.kind === "end" || record.segment !== "block2" || record.index < 10)
    const ended = summaryOf(partial)
    assert.deepEqual([ended.tojStatus, ended.peToj, ended.tojAt0Pct, ended.tojOrderCorrectPct, ended.circleFirstPct], ["notRun", null, null, null, null])
    assert.equal(String(ended.medianAnswerMs).split("|")[0], "x")
    // the finished simultaneity part keeps its values
    assert.equal(ended.sjStatus, "ok")
    assert.equal(typeof ended.peSj, "number")
    assert.equal(typeof ended.sjAt0Pct, "number")
    assert.equal(typeof ended.sjContrastPts, "number")
    assert.match(String(ended.medianAnswerMs).split("|")[1], /^\d+$/)
    // the raw trials stay in the CSV
    assert.equal(ended.mainTrials, 64)
    // a mixed-step part: missing values for it, the other part untouched
    const mixedSj = personWith(TOJ_SHIFTED, SJ_SHIFTED, { end: { measurements: [{ segment: "practice1", frameMs: 16.667, switched: false }, { segment: "block1", frameMs: 16.667, switched: false }, { segment: "practice2", frameMs: 16.667, switched: false }, { segment: "block2", frameMs: 16.667, switched: false }, { segment: "block2", frameMs: 8.333, switched: true }] } })
    assert.deepEqual([mixedSj.sjStatus, mixedSj.peSj, mixedSj.sjAt0Pct, mixedSj.sjContrastPts], ["mixedStep", null, null, null])
    assert.equal(String(mixedSj.medianAnswerMs).split("|")[1], "x")
    assert.equal(mixedSj.tojStatus, "ok")
    assert.equal(typeof mixedSj.tojAt0Pct, "number")
    assert.equal(typeof mixedSj.circleFirstPct, "number")
    const mixedToj = personWith(TOJ_SHIFTED, SJ_SHIFTED, { end: { measurements: [{ segment: "practice1", frameMs: 16.667, switched: false }, { segment: "block1", frameMs: 16.667, switched: false }, { segment: "block1", frameMs: 8.333, switched: true }, { segment: "practice2", frameMs: 16.667, switched: false }, { segment: "block2", frameMs: 16.667, switched: false }] } })
    assert.deepEqual([mixedToj.tojStatus, mixedToj.tojAt0Pct, mixedToj.tojOrderCorrectPct, mixedToj.circleFirstPct], ["mixedStep", null, null, null])
    assert.equal(String(mixedToj.medianAnswerMs).split("|")[0], "x")
    assert.equal(typeof mixedToj.sjAt0Pct, "number")
    // six too-early touch presses, every other answer by key: no touch answers
    let early = 0
    const presses = summaryOf(runOf({ spec: (judgment, planned, index, nth) => (index < 6 && judgment === "toj" && ++early > 0 ? { early: true, method: "touch" } : counted(judgment, planned, index, nth)) }))
    assert.equal(early, 6)
    assert.equal(presses.inputMethods, "102|0|0|0|0")
})

test("summary limits: 47 keys (at most 50), every string at most 400 characters, the trial strings at most 18 x 16 - 1 = 287, practiceTrials at most 131 after interrupted practice attempts (counted only in practiceInterrupted), the request at most 16 KB and accepted", () => {
    const plan = buildPriorEntryPlan(99, "tojFirst")
    const records: PenRecord[] = []
    const worst = (segment: PenSegment, judgment: PenJudgment, index: number, planned: PenPlannedTrial, round = 0) => {
        const log = logOf(planned.level)
        log.onsets.both = (log.onsets.first ?? log.onsets.both as number) + 4000
        log.onsets.first = (log.onsets.both as number) - 4000
        return buildPenTrialRecord({ segment, judgment, round, index, planned: { ...planned, cue: "r", cuedShape: "q" }, plan: PLAN60, checkFrameMs: F60, end: { kind: "answer", field: 1, method: "pen", rtMs: 99999 }, log, earlyPresses: 99 })
    }
    for (const part of [1, 2] as const) {
        const judgment = penJudgmentOfPart("tojFirst", part)
        const practice: PenSegment = part === 1 ? "practice1" : "practice2"
        for (const round of [1, 2]) {
            plan.practice[judgment][round - 1].forEach((planned, index) => {
                // two voided attempts before each practice trial
                records.push(trialOf(practice, judgment, index, planned, { interruption: "h" }, PLAN60, round))
                records.push(trialOf(practice, judgment, index, planned, { interruption: "z" }, PLAN60, round))
                records.push(worst(practice, judgment, index, planned, round))
            })
        }
        plan.main[judgment].forEach((planned, index) => records.push(worst(part === 1 ? "block1" : "block2", judgment, index, planned)))
    }
    records.push(endRecord({ windowBlurs: 99999, durationSec: 99999, devicePixelRatio: 3.125 }))
    const summary = summaryOf(records)
    assert.equal(Object.keys(summary).length, 47)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    // 18 tokens of at most 15 characters; a 0-ms trial's onset difference is always 0, so the bound is reached only without one
    for (const key of ["tojTrials1", "tojTrials2", "tojTrials3", "sjTrials1", "sjTrials2", "sjTrials3"]) {
        const value = summary[key] as string
        assert.equal(value.split(";").length, 18, key)
        assert.ok(value.length <= 18 * 16 - 1, `${key}: ${value.length}`)
        const zeros = value.split(";").filter((token) => token.startsWith("4")).length
        assert.equal(value.length, 18 * 16 - 1 - 2 * zeros, key)
    }
    assert.ok((summary.practiceTrials as string).length <= 131, `${(summary.practiceTrials as string).length}`)
    assert.equal(summary.practiceInterrupted, 2 * 2 * 4 * 2)
    assert.equal(countCompletedTrials(records), 108)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: PRIOR_ENTRY_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 108, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-11-06T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

// --- the class view ---------------------------------------------------------------------

function classOf(): { people: Array<Record<string, unknown>>; tojValues: number[] } {
    const people = [
        personWith(shiftedToj(0), SJ_SHIFTED), personWith(shiftedToj(1), SJ_SHIFTED, { blockOrder: "sjFirst" }), personWith(shiftedToj(-1), SJ_SHIFTED),
        personWith(shiftedToj(1), SJ_SHIFTED, { blockOrder: "sjFirst", uiLanguage: "en" }), personWith(shiftedToj(2), [0, 0, 2, 5, 6, 5, 2, 0, 0], { method: "touch" }),
        personWith(shiftedToj(0), SJ_SHIFTED, { blockOrder: "sjFirst" }), personWith(shiftedToj(1), [0, 0, 2, 5, 6, 5, 2, 0, 0]), personWith(shiftedToj(0), SJ_SHIFTED)
    ]
    return { people, tojValues: people.map((person) => person.peToj as number) }
}

test("the class view: the hero is the mean of peToj of the evaluable persons with its t-interval; the overlay of nine categories with two groups, a 50 % line, two bands and the x-axis title; the companion figure with faint lines and the difference; the cards' own people; the side table; the scatter behind a disclosure; the counts line", () => {
    const { people, tojValues } = classOf()
    const sjOnly = personWith(new Array(9).fill(3), SJ_SHIFTED)
    const tojOnly = personWith(shiftedToj(0), new Array(9).fill(3))
    const presenter = buildInstructorPresenterData(TASK, [...people, sjOnly, tojOnly]) as InstructorPresenterSnapshot
    const values = [...tojValues, tojOnly.peToj as number]
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 9)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(Math.abs(hero.mean - mean) < 1e-9)
    const sd = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1))
    assert.ok(Math.abs(hero.ciHigh - (mean + tQuantile975(values.length - 1) * sd / Math.sqrt(values.length))) < 1e-9)
    assert.equal(presenter.hero.labelKey, "tasks.meta.prior_entry.distribution.label")
    // the main figure
    const plot = presenter.plot!
    assert.equal(plot.overlay, true)
    assert.deepEqual(plot.categories!.map((category) => category.label), ["−133", "−100", "−67", "−33", "0", "+33", "+67", "+100", "+133"])
    assert.deepEqual(plot.groups!.map((group) => [group.id, group.lineStyle, group.marker?.shape, group.marker?.fill]), [["toj", "solid", "circle", "filled"], ["sj", "dashed", "square", "open"]])
    assert.deepEqual(plot.bands!.map((band) => [band.id, band.fromIndex, band.toIndex]), [["later", 0, 3], ["first", 5, 8]])
    assert.deepEqual(plot.references!.map((reference) => [reference.id, reference.value]), [["half", 50]])
    assert.equal(plot.xAxisLabelKey, `${PRESENTER}.labels.penAxis`)
    assert.equal(plot.individuals, undefined)
    assert.equal(plot.series.find((series) => series.id === "t4")!.metric!.count, 9)
    // the simultaneity line: the persons with a simultaneity value (the sj-only person in, the toj-only one out)
    assert.equal(plot.series.find((series) => series.id === "s4")!.metric!.count, 9)
    // the companion figure: both values per person, faint lines, the difference
    assert.equal(presenter.projectorCompanionId, "estimates")
    const estimates = presenter.supplementary!.find((figure) => figure.id === "estimates")!
    assert.equal(estimates.count, 8)
    assert.equal(estimates.disclosure, undefined)
    assert.equal(estimates.plot.individuals?.length, 8)
    assert.equal(estimates.difference?.metric?.count, 8)
    assert.equal(estimates.legendKey, PRIOR_ENTRY_PRESENTER_KEYS.estimatesLegend)
    // the cards: simultaneity = the n of the simultaneity line, difference = the n of the companion figure
    assert.deepEqual(presenter.cards.map((card) => [card.id, card.metric?.count]), [["sj", 9], ["diff", 8], ["at0", 9], ["orderCorrect", 10]])
    // the side table over every counted run
    const table = presenter.levelCounts!
    assert.deepEqual(table.rows.map((row) => [row.id, row.totals]), [["toj", [540, 0, 0, 0]], ["sj", [540, 0, 0, 0]]])
    assert.equal(table.participations, 10)
    assert.equal(table.evaluable, 9)
    // the scatter (below 10 persons the anonymous table), behind "Individual values"
    const scatter = presenter.scatters!.find((item) => item.id === "values")!
    assert.equal(scatter.count, 8)
    assert.equal(scatter.disclosure?.id, "individual")
    // the counts line: the person with no order by its reason
    assert.deepEqual(presenter.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["noOrder", 1]])
    // the sentence under the figure
    assert.deepEqual(presenter.annotations!.map((note) => note.key), [PRIOR_ENTRY_PRESENTER_KEYS.at0Note])
    // the class card: the same people as the hero
    const cardValues = [...people, sjOnly, tojOnly].map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.deepEqual([...cardValues].sort((a, b) => a - b), [...values].sort((a, b) => a - b))
    assert.ok(Math.abs((buildClassResultsSnapshot(cardValues, 10, cardValues.length, { centre: "mean" }).mean as number) - mean) < 1e-9)
})

test("the methods block: the specification's rows (33) with the part orders, the causes, the frame rate and the wide-window row; the two warnings (a frame rate under 50 Hz, a step more than 10 % off 33 ms)", () => {
    const { people } = classOf()
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    const presenter = buildInstructorPresenterData(TASK, people, undefined, [skipped]) as InstructorPresenterSnapshot
    const rows = presenter.methods!.rows
    assert.deepEqual(rows.map((row) => row.id), [
        "peopleOrder", "peopleSj", "peopleBoth", "completed", "tojFirstRuns", "sjFirstRuns",
        "tojByTojFirst", "tojBySjFirst", "sjByTojFirst", "sjBySjFirst", "runsDe", "runsEn",
        "sjTooFew", "sjFlat", "sjMixedStep", "validToj", "validSj", "sjWide", "step", "largestSoa", "cti",
        "frameRate", "unmeasurable", "technical", "technicalHidden", "technicalGeometry", "technicalFrames",
        "tooEarly", "noAnswer", "touch", "circleFirst", "answerTime", "duration"
    ])
    const amount = Object.fromEntries(rows.map((row) => [row.id, row.amount]))
    assert.deepEqual([amount.peopleOrder, amount.peopleSj, amount.peopleBoth, amount.completed, amount.tojFirstRuns, amount.sjFirstRuns], [8, 8, 8, 8, 5, 3])
    assert.deepEqual([amount.runsDe, amount.runsEn], [7, 1])
    assert.deepEqual([amount.validToj, amount.validSj, amount.step, amount.largestSoa, amount.cti, amount.frameRate, amount.unmeasurable], [54, 54, 33.3, 133, 100, 60, 0])
    assert.equal(amount.sjWide, 4.2)
    assert.equal(amount.touch, 12.5)
    assert.equal(amount.answerTime, 700)
    assert.deepEqual(presenter.methods!.warnings, [])
    const thirty = personWith(TOJ_SHIFTED, SJ_SHIFTED, { plan: penFramePlan(1000 / 30), end: { measurements: (["practice1", "block1", "practice2", "block2"] as const).map((segment) => ({ segment, frameMs: 33.333, switched: false })) } })
    const fifty = personWith(TOJ_SHIFTED, SJ_SHIFTED, { plan: penFramePlan(20), end: { measurements: (["practice1", "block1", "practice2", "block2"] as const).map((segment) => ({ segment, frameMs: 20, switched: false })) } })
    assert.equal(priorEntryLowFrameRate({ counted: [thirty], excluded: [] }), true)
    assert.equal(priorEntryStepDeviation({ counted: [thirty], excluded: [] }), false)
    assert.equal(priorEntryLowFrameRate({ counted: [fifty], excluded: [] }), false)
    assert.equal(priorEntryStepDeviation({ counted: [fifty], excluded: [] }), true)
    const warned = buildInstructorPresenterData(TASK, [...people, thirty, fifty]) as InstructorPresenterSnapshot
    assert.deepEqual(warned.methods!.warnings.map((warning) => warning.key), [PRIOR_ENTRY_PRESENTER_KEYS.lowFrameRate, PRIOR_ENTRY_PRESENTER_KEYS.stepDeviation])
})

test("small and empty classes: one person a single observation with its note, 2 to 9 the small-group line, 10 none; nobody with an order value the empty text with the side table (on the projector too), the companion text and the methods; every run excluded the all-excluded text with the reasons", () => {
    const one = buildInstructorPresenterData(TASK, [personWith(TOJ_SHIFTED, SJ_SHIFTED)]) as InstructorPresenterSnapshot
    assert.equal(one.hero.metric!.count, 1)
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, PRIOR_ENTRY_PRESENTER_KEYS.heroNote)
    assert.ok(!one.smallGroup)
    assert.equal(one.annotations, undefined)
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, () => personWith(TOJ_SHIFTED, SJ_SHIFTED))) as InstructorPresenterSnapshot
    assert.ok(nine.smallGroup)
    assert.equal(nine.smallGroupKey, PRIOR_ENTRY_PRESENTER_KEYS.smallGroup)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, () => personWith(TOJ_SHIFTED, SJ_SHIFTED))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    const sjOnly = personWith(new Array(9).fill(3), SJ_SHIFTED)
    const empty = buildInstructorPresenterData(TASK, [sjOnly]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, PRIOR_ENTRY_PRESENTER_KEYS.empty)
    assert.ok(empty.levelCounts)
    assert.equal(empty.levelCounts!.projectorWhenEmpty, true)
    assert.ok(empty.methods)
    const companion = empty.supplementary!.find((figure) => figure.id === "estimates")!
    assert.equal(companion.count, 0)
    assert.equal(companion.emptyKey, PRIOR_ENTRY_PRESENTER_KEYS.estimatesEmpty)
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    const ended = summaryOf(runOf({ parts: 1, end: { endedEarly: true, abortPhase: "switch" } }))
    const repeat = personWith(TOJ_SHIFTED, SJ_SHIFTED, { end: { repeat: true } })
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [skipped, ended, repeat]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, PRIOR_ENTRY_PRESENTER_KEYS.allExcluded)
    assert.ok(excluded.methods)
    assert.deepEqual(excluded.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["repeat", 1], ["skipped", 1], ["endedEarly", 1]])
})

test("the sentence under the figure: from 2 evaluable persons, the rounded mean of 'marked shape first' at 0 ms", () => {
    assert.deepEqual(priorEntryAnnotations([]), [])
    assert.deepEqual(priorEntryAnnotations([personWith(TOJ_SHIFTED, SJ_SHIFTED)]), [])
    const notes = priorEntryAnnotations([personWith(TOJ_SHIFTED, SJ_SHIFTED), personWith([0, 0, 1, 2, 3, 5, 6, 6, 6], SJ_SHIFTED)])
    // 66.7 and 50.0: 58.35 -> 58
    assert.deepEqual(notes, [{ id: "at0", key: PRIOR_ENTRY_PRESENTER_KEYS.at0Note, params: { p: "58" }, tone: "note" }])
    assert.match(lookup(en, PRIOR_ENTRY_PRESENTER_KEYS.at0Note), /^When both appeared at the same time, the marked shape was chosen first in \{p\} % of the trials on average; 50 % would mean no shift\.$/)
    assert.match(lookup(de, PRIOR_ENTRY_PRESENTER_KEYS.at0Note), /^Bei gleichzeitigem Erscheinen wurde die markierte Form im Mittel in \{p\} % der Durchgänge als erste gewählt; 50 % hieße: keine Verschiebung\.$/)
})

test("the presenter's figures are valid and their ids unique; every key it names exists in both languages; the design texts; the empty and note texts verbatim", () => {
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    // the companion figure's axis names the shift, not the platform's default "Mean RT (ms)"
    const companion = definition.supplementary!.find((figure) => figure.id === "estimates")!
    assert.equal(companion.plot.value?.axisLabelKey, "axes.priorEntryShift")
    assert.ok(companion.plot.series.every((series) => series.value?.axisLabelKey === "axes.priorEntryShift"))
    assert.deepEqual([...PEN_CATEGORY_LABELS], ["−133", "−100", "−67", "−33", "0", "+33", "+67", "+100", "+133"])
    for (const key of [...Object.values(PRIOR_ENTRY_PRESENTER_KEYS), `${PRESENTER}.axes.priorEntryShare`, `${PRESENTER}.axes.priorEntryShift`, "pages.result.classComparison.taskCaptions.prior_entry"]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.equal(lookup(de, PRIOR_ENTRY_PRESENTER_KEYS.empty), "Noch niemand hat einen Reihenfolgewert: Es braucht bei jedem Abstand mindestens 3 gültige Antworten, insgesamt mindestens 40 von 54 und bei 100 und 133 ms mindestens 75 % richtige Reihenfolgen.")
    assert.equal(lookup(en, PRIOR_ENTRY_PRESENTER_KEYS.heroNote), "A single value from a single round – it does not describe a person.")
    assert.equal(lookup(de, PRIOR_ENTRY_PRESENTER_KEYS.estimatesEmpty), "Noch niemand ist in beiden Teilen auswertbar.")
    assert.equal(lookup(de, "tasks.meta.prior_entry.distribution.label"), "Verschiebung zugunsten der markierten Form im Reihenfolgeurteil (ms)")
    assert.equal(lookup(de, `${PRESENTER}.labels.penAxis`), "Abstand: markierte Form zuerst (+) bzw. später (−) (ms)")
    assert.equal(lookup(en, `${PRESENTER}.labels.penPlotTitle`), "Answers by onset difference of the two shapes")
    const design = "pages.instructorSession.design.prior_entry"
    assert.equal(lookup(de, `${design}.factorNames.blockOrder`), "Reihenfolge der Teile")
    assert.equal(lookup(en, `${design}.levels.tojFirst.name`), "Order first")
    assert.equal(lookup(de, `${design}.levels.sjFirst.name`), "Gleichzeitigkeit zuerst")
    assert.equal(lookup(en, `${design}.factors.blockOrder`), "which part comes first: the order or the simultaneity judgment (random blocks of two)")
    // the word "Vorsprung" ("lead of") is in no text of the task
    const texts = JSON.stringify([de, en].map((messages) => [lookup(messages, "tasks.library.prior_entry.resultHint"), lookup(messages, PRIOR_ENTRY_PRESENTER_KEYS.methods)]))
    assert.doesNotMatch(texts, /Vorsprung|lead of/i)
})

test("the result page: held until the reveal (a skipped run: the finished line), the class card in whole ms, only the glossary entry 'negative'; no result hint for a skipped run", () => {
    const resultPage = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    assert.match(resultPage, /prior_entry: \["negative"\]/)
    assert.match(resultPage, /prior_entry: 0,/)
    assert.match(resultPage, /prior_entry: "resultCard\.heldAnswers"/)
    assert.match(resultPage, /prior_entry: "resultCard\.heldFinished"/)
    assert.match(RUNNER, /resultHintFor: \(summary\) => summary\.skipped !== true,/)
})

// --- rehearsal ----------------------------------------------------------------------

test("Simulate class: fresh runs of the assigned order of the parts, scored by the task's own summary; a plausibly positive order value and a positive, rather smaller simultaneity value; a skipped seed stays skipped", () => {
    const random = seededRandom(52)
    const seed = personWith(TOJ_SHIFTED, SJ_SHIFTED, { uiLanguage: "en" })
    const toj: number[] = []
    const sj: number[] = []
    const orders = new Set<string>()
    for (let index = 0; index < 25; index++) {
        const variant = { blockOrder: index % 2 === 0 ? "tojFirst" : "sjFirst" }
        const summary = reconcileSimulatedPriorEntrySummary(variant, seed, random)
        assert.equal(summary.blockOrder, variant.blockOrder)
        orders.add(summary.blockOrder as string)
        assert.equal(summary.uiLanguage, "en")
        assert.equal(summary.mainTrials, 108)
        assert.equal(summary.generatorVersion, PEN_GENERATOR_VERSION)
        assert.equal(decodePenTrials(summary, "toj").length, 54)
        if (priorEntryQualifies(summary)) toj.push(summary.peToj as number)
        if (typeof summary.peSj === "number") sj.push(summary.peSj)
    }
    assert.deepEqual([...orders].sort(), ["sjFirst", "tojFirst"])
    assert.ok(toj.length >= 20, `${toj.length}`)
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(mean(toj) > 5 && mean(toj) < 40, `toj ${mean(toj)}`)
    assert.ok(mean(sj) > 0 && mean(sj) < mean(toj), `sj ${mean(sj)}`)
    const skipped = summaryOf([endRecord({ skipped: true, measurements: [] })])
    assert.equal(reconcileSimulatedPriorEntrySummary({}, skipped, random).skipped, true)
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 108, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-11-06T10:00:00.000Z" }, { rng: seededRandom(5), assignment: { blockOrder: "sjFirst" } })
    assert.equal(event.summary?.blockOrder, "sjFirst")
    assert.equal(typeof event.summary?.tojTrials1, "string")
    const records = simulatePriorEntryRecords(seededRandom(8), drawSimulatedPriorEntryProfile(seededRandom(3)), { blockOrder: "tojFirst", uiLanguage: "de" })
    assert.equal(records.filter((record) => record.kind === "trial" && record.isPractice).length, 8)
    assert.equal(countCompletedTrials(records), 108)
})

// --- registration, duration, stage, texts -------------------------------------------------

test("the task definition: experimental, held until the reveal, closes at the reveal, ranked as an observed value without notRanked (F2-C), no settings, the server's blockOrder in blocks of two, its room; the library entry and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "First or at the Same Time?")
    assert.equal(definition.instructorName, "Prior entry: temporal order vs simultaneity judgments")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.configFields.length, 0)
    assert.deepEqual(definition.defaultConfig, {})
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "blockOrder", levels: ["tojFirst", "sjFirst"] }] })
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(lookup(de, "tasks.meta.prior_entry.displayName"), "Zuerst oder gleichzeitig?")
    assert.equal(lookup(de, "tasks.meta.prior_entry.instructorName"), "Prior Entry: Reihenfolge- vs. Gleichzeitigkeitsurteile")
    assert.equal(lookup(de, "tasks.meta.prior_entry.description"), "Zwei Formen erscheinen kurz nacheinander oder gleichzeitig; gib an, welche zuerst kam oder ob beide gleichzeitig kamen.")
    assert.equal(lookup(de, "tasks.meta.prior_entry.mobileTouchHint"), "Halte das Handy im Hochformat und ruhig; tippe auf die beiden Felder unter den Kästchen.")
    // a 336 x 370 window: a portrait phone and a 1280 x 720 laptop fit; landscape 844 x 340 does not, 844 x 390 does
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 370 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 340, windowMinimaFor(definition)), true)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(335, 844, windowMinimaFor(definition)), true)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "attention_selection")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.teachingLevel, "Advanced")
    assert.equal(library.discussionQuestions?.length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName, wish.requests, wish.area], ["built", "v0.20.6", TASK, 1, "attention"])
    assert.match(wish.buildNote!.en, /Visual only; the marking does not predict the order\.$/)
    assert.match(wish.buildNote!.de, /Rein visuell; die Markierung sagt die Reihenfolge nicht voraus\.$/)
})

test("the duration model mirrors the timing constants: 275.5 s typical, 528.1 s when every window runs out; the catalogue shows 5-6 min, slow up to 9; the dashboard 4.5 min", () => {
    assert.deepEqual([PEN_TIMING.BLANK_MS, PEN_TIMING.CUE_MS, PEN_TIMING.CTI_MS, PEN_TIMING.RESPONSE_WINDOW_MS, PEN_TIMING.PRACTICE_FEEDBACK_CORRECT_MS, PEN_TIMING.PRACTICE_FEEDBACK_ERROR_MS, PEN_TIMING.EARLY_FEEDBACK_MS, PEN_TIMING.MAIN_TIMEOUT_FEEDBACK_MS, PEN_TIMING.ARM_MS, PEN_TIMING.THANKS_MS], [400, 50, 100, 2500, 600, 1500, 1000, 500, 400, 1500])
    assert.equal(PEN_FIXATION_MS.reduce((sum: number, value: number) => sum + value, 0) / 4, 650)
    // the mean onset differences: main |k| x 33.3 over the nine levels, the practices'
    const step = PEN_TIMING.STEP_MS
    assert.equal(Number((Array.from({ length: 9 }, (_, level) => Math.abs(penLevelK(level)) * step).reduce((sum, value) => sum + value, 0) / 9).toFixed(2)), 74.07)
    assert.deepEqual([PEN_STRUCTURE.PRACTICE_TRIALS, PEN_STRUCTURE.MAIN_TRIALS, PEN_STRUCTURE.TRIALS_PER_PART * PEN_STRUCTURE.PARTS], [4, 108, 108])
    assert.equal(Math.round((estimateTaskDurationMs(TASK, {}, "typical") ?? 0) / 100) / 10, 275.5)
    assert.equal(Math.round((estimateTaskDurationMs(TASK, {}, "limit") ?? 0) / 100) / 10, 528.1)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 5, max: 6, slowMax: 9 })
    assert.equal(getTaskDurationLabel(TASK, {})?.kind, "range")
})

test("the stage: 320 x 300 with the status line within 330 (336 x 370 window); the boxes, the cross and the shapes (616 and 625 px²); the fields 140 x 64 (over 44 px) at x 10 / 170, y 220, inside the stage; the question and feedback lines", () => {
    const G = PEN_GEOMETRY
    assert.deepEqual([G.STAGE_WIDTH_PX, G.STAGE_HEIGHT_PX, PEN_STAGE.width, PEN_STAGE.height], [320, 300, 320, 330])
    assert.equal(G.STATUS_HEIGHT_PX + G.STATUS_GAP_PX + G.STAGE_HEIGHT_PX <= PEN_STAGE.height, true)
    assert.equal(Math.round(Math.PI * (G.CIRCLE_DIAMETER_PX / 2) ** 2), 616)
    assert.equal(G.SQUARE_EDGE_PX ** 2, 625)
    for (const left of G.FIELD_LEFT_PX) {
        assert.ok(left >= 0 && left + G.FIELD_WIDTH_PX <= G.STAGE_WIDTH_PX)
    }
    assert.ok(G.FIELD_TOP_PX + G.FIELD_HEIGHT_PX <= G.STAGE_HEIGHT_PX)
    assert.ok(G.FIELD_WIDTH_PX >= 44 && G.FIELD_HEIGHT_PX >= 44)
    // the boxes do not reach the fields or the question line
    assert.ok(G.CENTRE_Y + G.BOX_PX / 2 < G.FEEDBACK_Y - G.FEEDBACK_HEIGHT_PX / 2)
    assert.ok(G.FEEDBACK_Y + G.FEEDBACK_HEIGHT_PX / 2 <= G.FIELD_TOP_PX)
    assert.ok(G.QUESTION_Y + 12 < G.CENTRE_Y - G.BOX_PX / 2)
    // the stage pieces are drawn shapes without any text
    const stagePieces = RUNNER.slice(RUNNER.indexOf("const StageSvg"), RUNNER.indexOf("// the 16-px shape icon"))
    assert.doesNotMatch(stagePieces, /<text/)
    assert.equal(PEN_THRESHOLDS.SCATTER_MIN, 10)
})

test("the localisation guard: every runner line of the specification is rendered and translated, in its du-form", () => {
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    for (const [english, german] of [
        ["Which shape came first?", "Welche Form kam zuerst?"], ["Did both come at the same time?", "Kamen beide gleichzeitig?"],
        ["Circle", "Kreis"], ["Square", "Quadrat"], ["Same time", "Gleichzeitig"], ["In sequence", "Nacheinander"],
        ["Correct", "Richtig"], ["The circle came first.", "Der Kreis kam zuerst."], ["The square came first.", "Das Quadrat kam zuerst."],
        ["Both came at the same time.", "Beide kamen gleichzeitig."], ["They came one after the other.", "Sie kamen nacheinander."],
        ["No answer recorded", "Keine Antwort erfasst"], ["Too early – wait for both shapes", "Zu früh – warte auf beide Formen"],
        ["Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.", "Schau während eines Durchgangs auf das Kreuz. Die kurze Markierung eines Kästchens sagt nichts über die Reihenfolge."],
        ["Part 1 is done. Now the question changes.", "Teil 1 ist geschafft. Jetzt ändert sich die Frage."],
        ["The task paused because the page was in the background. This trial is not counted. Continue when you are ready.", "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist."],
        ["The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.", "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist."],
        ["Make sure the grey field with both answer fields is fully visible, then continue.", "Sorge dafür, dass das graue Feld mit beiden Antwortfeldern ganz zu sehen ist, und mach dann weiter."],
        ["Continue", "Weiter"], ["Keep going", "Weitermachen"], ["End task", "Aufgabe beenden"], ["End", "Beenden"], ["Skip task", "Aufgabe überspringen"],
        ["Start practice", "Übung starten"], ["Repeat practice", "Übung wiederholen"], ["Start part 1", "Teil 1 starten"], ["Start part 2", "Teil 2 starten"], ["Done – thank you!", "Geschafft – danke!"],
        ["Get ready …", "Gleich geht es los …"], [" of 2 · practice · trial ", " von 2 · Übung · Durchgang "], [" of 2 · trial ", " von 2 · Durchgang "], [" of 54", " von 54"]
    ]) {
        assert.equal(runner[english], german, english)
        assert.ok(RUNNER.includes(english), english)
    }
    assert.equal(runner["Practice is over: "], "Die Übung ist vorbei: ")
    assert.equal(runner[" of 4 correct. Now 54 trials follow without feedback."], " von 4 richtig. Jetzt folgen 54 Durchgänge ohne Rückmeldung.")
    const summary = getRuntimeReplacementTable("de", TASK, "summary").exact
    assert.equal(summary["Across all onset differences, you chose the marked shape as if it had come "], "Über alle Abstände gerechnet hast du die markierte Form so gewählt, als wäre sie ")
    assert.equal(summary[" ms earlier."], " ms früher gekommen.")
    // the simultaneity sentence keeps its own words (its period in a node of its own)
    assert.equal(summary[" ms later"], " ms später kam")
    assert.equal(summary["Onset difference:"], "Abstand:")
    assert.equal(summary["marked shape first (+) or later (−) (ms)"], "markierte Form zuerst (+) bzw. später (−) (ms)")
    assert.equal(getRuntimeReplacementTable("de", TASK, "instructions").exact["First or at the Same Time?"], "Zuerst oder gleichzeitig?")
})

test("a window blur is only counted: on the screens between trials and during the preparation and the trials, never before the start", () => {
    const counter = /if \(((?:now === "[A-Z_]+"(?: \|\| )?)+)\) blursRef\.current \+= 1/.exec(RUNNER)
    assert.ok(counter, "the blur counter")
    const phases = [...counter[1].matchAll(/now === "([A-Z_]+)"/g)].map((match) => match[1]).sort()
    assert.deepEqual(phases, ["HOLD", "PAUSED", "PRACTICE_END", "PREPARE", "SWITCH", "TRIAL"])
    // a blur never voids a trial: no blur cause in the trial statuses
    assert.doesNotMatch(RUNNER, /cause: "w"/)
})

test("texts: no breakable space between a number and its unit; nothing students see before the result names prior entry, attention, a shift, a lead, the PSS or subjective simultaneity", () => {
    for (const file of ["src/lib/tasks/prior_entry.tsx", "src/lib/tasks/priorEntryPresenter.ts", "src/lib/tasks/priorEntryLogic.ts"]) {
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
        "tasks.meta.prior_entry.description", "tasks.meta.prior_entry.mobileTouchHint", "tasks.meta.prior_entry.distribution.label",
        "tasks.library.prior_entry.studentAction", "tasks.library.prior_entry.lectureHallFit", "tasks.library.prior_entry.principle",
        "tasks.library.prior_entry.projectorOutput", "tasks.library.prior_entry.resultHint", "tasks.library.prior_entry.teachingNote",
        "pages.result.classComparison.taskCaptions.prior_entry", ...Object.values(PRIOR_ENTRY_PRESENTER_KEYS)
    ]
    for (const key of keys) {
        assert.ok(!BREAKABLE_UNIT.test(lookup(en, key)), `en ${key}`)
        assert.ok(!BREAKABLE_UNIT.test(lookup(de, key)), `de ${key}`)
    }
    const forbidden = /prior entry|Aufmerksamkeit|attention|Verschiebung|shift|Vorsprung|lead of|PSS|Gleichheitspunkt|subjective simultaneity/i
    const own = SECONDARY_TASK_RUNTIME_COPY_DE[TASK]
    for (const section of [own.instructions, own.runner]) {
        for (const [key, value] of Object.entries(section?.exact ?? {})) {
            assert.doesNotMatch(key, forbidden, key)
            assert.doesNotMatch(value, forbidden, value)
        }
    }
    for (const key of ["displayName", "description", "mobileTouchHint"]) {
        assert.doesNotMatch(lookup(en, `tasks.meta.prior_entry.${key}`), forbidden)
        assert.doesNotMatch(lookup(de, `tasks.meta.prior_entry.${key}`), forbidden)
    }
    assert.doesNotMatch(lookup(en, "tasks.library.prior_entry.principle"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.library.prior_entry.principle"), forbidden)
    // the result hint, verbatim
    assert.match(lookup(de, "tasks.library.prior_entry.resultHint"), /^In jedem Durchgang wurde kurz vor den Formen eines der Kästchen markiert – zufällig und ohne Hinweis auf die Reihenfolge\..*Der Wert beschreibt diese Runde, keine Fähigkeit\.$/)
    assert.match(lookup(en, "tasks.library.prior_entry.resultHint"), /^In each trial, one of the boxes was briefly marked just before the shapes – at random and without any hint about the order\..*The value describes this round, not an ability\.$/)
})

test("the literature check (wave 3, entry 52): the benchmark sentence 'is known'; the Weiß & Scharlau finding only as a hedged possibility; no size, latency or planning value as a finding; no verification marker (zu prüfen, to verify) in any shipped text", () => {
    const shipped = [
        ...["studentAction", "principle", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"].flatMap((key) => [lookup(en, `tasks.library.prior_entry.${key}`), lookup(de, `tasks.library.prior_entry.${key}`)]),
        ...["displayName", "instructorName", "description", "mobileTouchHint", "distribution.label"].flatMap((key) => [lookup(en, `tasks.meta.prior_entry.${key}`), lookup(de, `tasks.meta.prior_entry.${key}`)]),
        ...Object.values(PRIOR_ENTRY_PRESENTER_KEYS).flatMap((key) => [lookup(en, key), lookup(de, key)]),
        lookup(en, "pages.result.classComparison.taskCaptions.prior_entry"),
        lookup(de, "pages.result.classComparison.taskCaptions.prior_entry"),
        RUNNER,
        JSON.stringify(SECONDARY_TASK_RUNTIME_COPY_DE[TASK])
    ]
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    shipped.push(wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "")
    const tag = ["b6", "52"].join(":")
    const openMarker = `<!-- >>> ${tag} -->`
    const closeMarker = `<!-- <<< ${tag} -->`
    const guide = fs.readFileSync(path.resolve(process.cwd(), "docs/INSTRUCTOR-GUIDE.md"), "utf8")
    const marked = guide.split(openMarker).slice(1).map((part) => part.split(closeMarker)[0]).join(" ")
    // after the integration strips the markers, the whole guide stands in for the task's regions
    const guideRegion = marked || guide
    const changelog = fs.readFileSync(path.resolve(process.cwd(), "CHANGELOG.md"), "utf8")
    const markerStart = changelog.indexOf(openMarker)
    const block = markerStart >= 0 ? changelog.slice(markerStart, changelog.indexOf(closeMarker)) : changelog.slice(changelog.indexOf("## v0.20.6"), changelog.indexOf("## v0.20.5"))
    assert.ok(guideRegion.includes("First or at the Same Time?"))
    assert.ok(block.includes("First or at the Same Time?"))
    for (const text of [...shipped, guideRegion, block]) {
        assert.doesNotMatch(text, /zu prüfen|to verify/i)
        assert.doesNotMatch(text, /einige zehn Millisekunden|some tens of milliseconds|tens of milliseconds/i)
        assert.doesNotMatch(text, /Weiß & Scharlau|Weiss & Scharlau/)
        assert.doesNotMatch(text, /Spence & Parise/)
    }
    // change 1: the benchmark sentence
    assert.match(lookup(de, "tasks.library.prior_entry.lectureHallFit"), /Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt\.$/)
    assert.match(lookup(en, "tasks.library.prior_entry.lectureHallFit"), /No benchmark: no published comparison value is known for exactly this design\.$/)
    // the planning value is the task's own assumption, no literature value
    assert.match(lookup(de, "tasks.library.prior_entry.lectureHallFit"), /eigenen Planungsannahme einer Verschiebung um 20 ms \(kein Literaturwert\)/)
    assert.match(lookup(en, "tasks.library.prior_entry.lectureHallFit"), /own planning assumption of a shift of 20 ms \(not a literature value\)/)
    // change 2: the guide's sketch to question 2
    const region = guideRegion.replace(/\s+/g, " ")
    assert.match(region, /At the point where both shapes are chosen first equally often, observers need not see them as simultaneous; they may only be unsure about the order\./)
    // the only literature interval: about 300 ms with Klein (2000)
    assert.match(region, /\(from about 300 ms\) inhibition of return would be expected \(Klein, 2000\)/)
    // the citations of the library texts: only the whitelist's
    for (const locale of [en, de]) {
        for (const key of ["lectureHallFit", "teachingNote", "resultHint"]) {
            const text = lookup(locale, `tasks.library.prior_entry.${key}`)
            for (const year of text.match(/\b(19|20)\d{2}\b/g) ?? []) assert.ok(["1908", "2001", "2003"].includes(year), `${key} ${year}`)
        }
    }
    // the platform's practice pieces are reused (the frame label and its end)
    assert.match(RUNNER, /<PracticeBadge \/>/)
    assert.match(RUNNER, /reportPracticeEnded\(\)/)
    assert.match(RUNNER, /reportTaskProgress\(done, PEN_STRUCTURE\.MAIN_TRIALS\)/)
})
