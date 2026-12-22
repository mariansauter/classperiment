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
import { buildInstructorPresenterData, buildPairedContrast, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import {
    acceptsRare,
    buildOddTrialRecord,
    buildOddballPlan,
    classifyOddTrial,
    computeOddballSummary,
    decodeOddMainToken,
    decodeOddPracticeToken,
    drawSimulatedOddballProfile,
    formatOddNumber,
    isOddballEvaluable,
    oddErrorQualifies,
    oddFrameFault,
    oddInputMain,
    oddMainToken,
    oddNumberParts,
    oddPracticeToken,
    oddShapeCells,
    otherShape,
    reconcileSimulatedOddballSummary,
    recomputeOddballFromTokens,
    scoreOddballPart,
    shapeOfKind,
    simulateOddballRecords,
    ODD_PRACTICE_CONSTRAINTS,
    ODD_SUMMARY_KEYS,
    type OddAnswer,
    type OddEndRecord,
    type OddFrameLog,
    type OddInput,
    type OddInterruption,
    type OddPlannedTrial,
    type OddRecord,
    type OddScoringTrial,
    type OddSegment,
    type OddShape,
    type OddStatus,
    type OddTrial
} from "../src/lib/tasks/oddballLogic"
import { diamondPoints, polygonArea, squareRect } from "../src/lib/tasks/oddballMaterials"
import { ODDBALL_PRESENTER_KEYS, oddballAnnotations, oddballInputWarning } from "../src/lib/tasks/oddballPresenter"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { GERMAN_TASK_RUNTIME_COPY as SECONDARY_TASK_RUNTIME_COPY_DE } from "../src/lib/tasks/runtimeCopy/index"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    ODDBALL_TASK_VERSION,
    ODD_FIXATION_MS,
    ODD_GENERATOR_VERSION,
    ODD_GEOMETRY,
    ODD_MATERIAL_VERSION,
    ODD_STAGE,
    ODD_STRUCTURE,
    ODD_THRESHOLDS,
    ODD_TIMING,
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
const TASK = "oddball"
const PRESENTER = "pages.instructorSession.results.presenter"
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- helpers -----------------------------------------------------------------------

const FRAME_MS = 1000 / 60
const T0 = 20000

function logOf(shapeInterval: number | null = FRAME_MS): OddFrameLog {
    return {
        onsets: { fixation: T0 - 400, shape: T0, ...(shapeInterval !== null ? { hold: T0 + shapeInterval } : {}) },
        intervals: { fixation: Array.from({ length: 24 }, () => FRAME_MS), shape: shapeInterval !== null ? [shapeInterval] : [] }
    }
}

interface Spec {
    // the shape answered (default: the correct one)
    answer?: OddShape
    rt?: number
    method?: OddInput
    none?: boolean
    interruption?: OddInterruption
    pauseMark?: boolean
    early?: number
    shapeInterval?: number | null
}

function trialOf(segment: OddSegment, index: number, planned: OddPlannedTrial, spec: Spec = {}, round = segment === "practice" ? 1 : 0): OddTrial {
    const answer: OddAnswer | null = spec.none || spec.interruption ? null : { shape: spec.answer ?? planned.shape, method: spec.method ?? "key", rtMs: spec.rt ?? 500 }
    return buildOddTrialRecord({
        segment,
        round,
        index,
        planned,
        pauseMark: spec.pauseMark ?? false,
        answer,
        interruption: spec.interruption ?? null,
        log: spec.interruption ? { onsets: { fixation: T0 - 400 }, intervals: {} } : logOf(spec.shapeInterval === undefined ? FRAME_MS : spec.shapeInterval),
        frameMs: FRAME_MS,
        earlyPresses: spec.early ?? 0
    })
}

function endRecord(overrides: Partial<OddEndRecord> = {}): OddEndRecord {
    return {
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 7,
        generatorVersion: ODD_GENERATOR_VERSION,
        materialVersion: ODD_MATERIAL_VERSION,
        rareFirst: "square",
        uiLanguage: "de",
        devicePixelRatio: 1,
        windowBlurs: 0,
        durationSec: 250,
        practiceRounds: 1,
        measurements: [{ segment: "practice", frameMs: 16.667 }, { segment: "part1", frameMs: 16.667 }, { segment: "part2", frameMs: 16.667 }],
        ...overrides
    }
}

// A complete run of a plan: spec(part, index, planned) gives each main
// trial's answer (default: the correct key at 500 ms by key)
function runOf(options: {
    rareFirst?: OddShape
    seed?: number
    spec?: (part: 1 | 2, index: number, planned: OddPlannedTrial) => Spec
    practice?: (index: number, planned: OddPlannedTrial) => Spec
    end?: Partial<OddEndRecord>
    parts?: 1 | 2
} = {}): OddRecord[] {
    const rareFirst = options.rareFirst ?? "square"
    const plan = buildOddballPlan(options.seed ?? 7, rareFirst)
    const records: OddRecord[] = []
    plan.practice[0].forEach((planned, index) => records.push(trialOf("practice", index, planned, options.practice?.(index, planned) ?? {})))
    for (const part of [1, 2] as const) {
        if (part > (options.parts ?? 2)) break
        plan.parts[part - 1].forEach((planned, index) => records.push(trialOf(part === 1 ? "part1" : "part2", index, planned, options.spec?.(part, index, planned) ?? {})))
    }
    records.push(endRecord({ rareFirst, ...options.end }))
    return records
}

function summaryOf(records: readonly OddRecord[]): Record<string, unknown> {
    return computeOddballSummary(records) as unknown as Record<string, unknown>
}

// a person whose valid RTs are the given frequent and rare values in both
// parts (all answers valid, by key unless method says otherwise)
function classPerson(frequent: number, rare: number, options: { rareFirst?: OddShape; method?: OddInput; seed?: number; uiLanguage?: string; end?: Partial<OddEndRecord> } = {}): Record<string, unknown> {
    return summaryOf(runOf({
        rareFirst: options.rareFirst,
        seed: options.seed,
        spec: (_part, _index, planned) => ({ rt: planned.kind === "rare" ? rare : frequent, method: options.method }),
        end: { uiLanguage: options.uiLanguage ?? "de", ...options.end }
    }))
}

// --- the plan ------------------------------------------------------------------------

test("the plan over 200 seeds: practice 8 (4 squares, 4 diamonds, each cross duration once per shape, at most 2 equal shapes in a row); each part 84 = 4 lead-in trials with the frequent shape and each cross once, then four segments of 20 with exactly 4 rare (each cross once) and 16 frequent (each cross four times); never 3 rare in a row, also across segments; the rare shape of part 1 is rareFirst; one seed one plan", () => {
    for (let seed = 1; seed <= 200; seed++) {
        const rareFirst: OddShape = seed % 2 === 0 ? "square" : "diamond"
        const plan = buildOddballPlan(seed, rareFirst)
        assert.equal(plan.generatorVersion, "oddball-gen-1")
        for (const round of plan.practice) {
            assert.equal(round.length, 8)
            assert.equal(round.filter((trial) => trial.shape === "square").length, 4)
            for (const shape of ["square", "diamond"] as const) {
                assert.deepEqual(round.filter((trial) => trial.shape === shape).map((trial) => trial.fixIndex).sort(), [0, 1, 2, 3])
            }
            assert.ok(longestRun(round, (trial) => trial.shape) <= 2, `seed ${seed}`)
            assert.ok(satisfiesConstraints(round, ODD_PRACTICE_CONSTRAINTS))
            assert.ok(round.every((trial) => trial.kind === "practice"))
        }
        plan.parts.forEach((part, partIndex) => {
            const rare = partIndex === 0 ? rareFirst : otherShape(rareFirst)
            assert.equal(part.length, 84)
            const leadIn = part.slice(0, 4)
            assert.ok(leadIn.every((trial) => trial.kind === "leadIn" && trial.shape === otherShape(rare)))
            assert.deepEqual(leadIn.map((trial) => trial.fixIndex).sort(), [0, 1, 2, 3])
            for (let segment = 0; segment < 4; segment++) {
                const items = part.slice(4 + segment * 20, 4 + (segment + 1) * 20)
                const rares = items.filter((trial) => trial.kind === "rare")
                const frequents = items.filter((trial) => trial.kind === "frequent")
                assert.equal(rares.length, 4)
                assert.equal(frequents.length, 16)
                assert.deepEqual(rares.map((trial) => trial.fixIndex).sort(), [0, 1, 2, 3])
                for (const fix of [0, 1, 2, 3]) assert.equal(frequents.filter((trial) => trial.fixIndex === fix).length, 4)
                assert.ok(rares.every((trial) => trial.shape === rare))
                assert.ok(frequents.every((trial) => trial.shape === otherShape(rare)))
            }
            // never three rare in a row anywhere in the part
            part.forEach((trial, index) => {
                if (index >= 2) assert.ok(!(trial.kind === "rare" && part[index - 1].kind === "rare" && part[index - 2].kind === "rare"), `seed ${seed} part ${partIndex + 1} at ${index}`)
            })
        })
        assert.deepEqual(buildOddballPlan(seed, rareFirst), plan)
    }
    // the kinds do not depend on rareFirst; the shapes follow it
    const square = buildOddballPlan(42, "square")
    const diamond = buildOddballPlan(42, "diamond")
    assert.deepEqual(square.parts.map((part) => part.map((trial) => `${trial.kind}${trial.fixIndex}`)), diamond.parts.map((part) => part.map((trial) => `${trial.kind}${trial.fixIndex}`)))
    assert.deepEqual([shapeOfKind("square", 1, "rare"), shapeOfKind("square", 2, "rare"), shapeOfKind("diamond", 1, "leadIn")], ["square", "diamond", "square"])
    // the repeat round draws a new order
    const differs = Array.from({ length: 20 }, (_, index) => buildOddballPlan(index + 1, "square")).filter((plan) => JSON.stringify(plan.practice[0]) !== JSON.stringify(plan.practice[1])).length
    assert.ok(differs >= 18, String(differs))
    // the accept rule: a third rare shape in a row is refused, frequent runs are free
    assert.equal(acceptsRare([{ kind: "rare" }, { kind: "rare" }], { kind: "rare" }), false)
    assert.equal(acceptsRare([{ kind: "frequent" }, { kind: "rare" }], { kind: "rare" }), true)
    assert.equal(acceptsRare(Array.from({ length: 30 }, () => ({ kind: "frequent" as const })), { kind: "frequent" }), true)
})

// --- trials --------------------------------------------------------------------------

test("the classification: rounded RT 149 too early (either key), 150 and 1500 valid, a reported 1500.5 (1501) no answer with - and x; the other key an error; the precedence technical > u > a > s > e > v", () => {
    const of = (answer: OddAnswer | null, extra: { interruption?: OddInterruption | null; frameFault?: boolean } = {}) => classifyOddTrial({ shape: "square", answer, interruption: extra.interruption ?? null, frameFault: extra.frameFault ?? false })
    assert.equal(of({ shape: "square", method: "key", rtMs: 149.4 }).status, "a")
    assert.equal(of({ shape: "diamond", method: "key", rtMs: 100 }).status, "a")
    assert.equal(of({ shape: "square", method: "key", rtMs: 149.5 }).status, "v")
    assert.equal(of({ shape: "square", method: "key", rtMs: 1500 }).status, "v")
    assert.equal(of({ shape: "square", method: "key", rtMs: 1500.4 }).rtMs, 1500)
    const late = of({ shape: "square", method: "touch", rtMs: 1500.5 })
    assert.deepEqual([late.status, late.method, late.rtMs, late.response], ["s", null, null, null])
    assert.equal(of(null).status, "s")
    const wrong = of({ shape: "diamond", method: "mouse", rtMs: 600 })
    assert.deepEqual([wrong.status, wrong.response, wrong.method, wrong.rtMs], ["e", "diamond", "mouse", 600])
    assert.equal(of({ shape: "square", method: "key", rtMs: 600 }).status, "v")
    // precedence
    assert.equal(of({ shape: "diamond", method: "key", rtMs: 100 }, { interruption: "h" }).status, "h")
    assert.equal(of({ shape: "diamond", method: "key", rtMs: 100 }, { frameFault: true }).status, "u")
    assert.equal(of(null, { interruption: "w", frameFault: true }).status, "w")
    // u keeps the answer it got
    assert.deepEqual(of({ shape: "square", method: "pen", rtMs: 420 }, { frameFault: true }), { status: "u", response: "square", method: "pen", rtMs: 420 })
})

test("the irregular-frame rule u: the shape's first frame interval over 1.5 median frames; a long cross interval alone is no u; without that interval the trial's end is a lower bound", () => {
    assert.equal(oddFrameFault(logOf(FRAME_MS), FRAME_MS, 500).fault, false)
    assert.equal(oddFrameFault(logOf(25.1), FRAME_MS, 500).fault, true)
    assert.equal(oddFrameFault(logOf(24.9), FRAME_MS, 500).fault, false)
    const longCross: OddFrameLog = { onsets: { fixation: 0, shape: 400, hold: 416.7 }, intervals: { fixation: [16.7, 80, 16.7], shape: [16.7] } }
    assert.equal(oddFrameFault(longCross, FRAME_MS, 500).fault, false)
    const noNext: OddFrameLog = { onsets: { fixation: 0, shape: 400 }, intervals: { shape: [] } }
    assert.equal(oddFrameFault(noNext, FRAME_MS, 20).fault, false)
    assert.equal(oddFrameFault(noNext, FRAME_MS, 1500).fault, true)
    // no shape drawn (an interruption during the cross): no judgement
    assert.equal(oddFrameFault({ onsets: { fixation: 0 }, intervals: {} }, FRAME_MS, null).fault, false)
    const record = trialOf("part1", 6, { kind: "rare", shape: "square", fixIndex: 2 }, { shapeInterval: 40, rt: 480 })
    assert.equal(record.status, "u")
    assert.equal(record.shapeIntervalMs, 40)
})

test("the tokens: main <k><i><st><m><rt> with the upper-case pause mark, practice <s><i><st><m><rt>; every status and input decodes back; at most 8 characters", () => {
    const planned: OddPlannedTrial = { kind: "rare", shape: "diamond", fixIndex: 2 }
    const valid = trialOf("part1", 9, planned, { rt: 512 })
    assert.equal(oddMainToken(valid), "r2vk512")
    const marked = trialOf("part2", 20, { kind: "frequent", shape: "square", fixIndex: 0 }, { rt: 431, method: "touch", pauseMark: true })
    assert.equal(oddMainToken(marked), "F0vt431")
    assert.deepEqual(decodeOddMainToken("F0vt431"), { trialKind: "frequent", pauseMark: true, fixIndex: 0, status: "v", method: "touch", rtMs: 431 })
    assert.deepEqual(decodeOddMainToken("L3s-x"), { trialKind: "leadIn", pauseMark: true, fixIndex: 3, status: "s", method: null, rtMs: null })
    const statuses: OddStatus[] = ["v", "e", "s", "a", "h", "w", "z", "u"]
    const inputs: Array<OddInput | null> = ["key", "mouse", "touch", "pen", "assistive", null]
    for (const status of statuses) {
        for (const method of inputs) {
            for (const kind of ["leadIn", "rare", "frequent"] as const) {
                for (const pauseMark of [false, true]) {
                    const token = oddMainToken({ trialKind: kind, fixIndex: 3, status, method, rtMs: method ? 1500 : null, pauseMark })
                    assert.ok(token.length <= 8, token)
                    const decoded = decodeOddMainToken(token)!
                    assert.deepEqual([decoded.trialKind, decoded.status, decoded.method, decoded.rtMs, decoded.pauseMark], [kind, status, method, method ? 1500 : null, pauseMark])
                }
            }
            const practice = oddPracticeToken({ shape: "square", fixIndex: 1, status, method, rtMs: method ? 999 : null })
            const decoded = decodeOddPracticeToken(practice)!
            assert.deepEqual([decoded.shape, decoded.fixIndex, decoded.status, decoded.method, decoded.rtMs], ["square", 1, status, method, method ? 999 : null])
        }
    }
    assert.equal(decodeOddMainToken("q1vk500"), null)
    assert.equal(decodeOddPracticeToken("r1vk500"), null)
})

// --- the scoring ---------------------------------------------------------------------

test("the specification's worked examples: part 1 rare 520 / frequent 470, part 2 rare 540 / frequent 480 give 55; the medians 460.5, 460, 501, 500 give 460.25, 500.5 and 40.25 exactly (tile +40 ms); 0.25 shows as 0 without a sign and picks the 'just as fast' sentence", () => {
    const first = summaryOf(runOf({ spec: (part, _index, planned) => ({ rt: planned.kind === "rare" ? (part === 1 ? 520 : 540) : (part === 1 ? 470 : 480) }) }))
    assert.equal(first.rtByPart, "470|520|480|540")
    assert.equal(first.oddballEffect, 55)
    assert.equal(first.rtFrequent, 475)
    assert.equal(first.rtRare, 530)
    assert.equal(first.effectReason, null)
    assert.equal(first.validByPart, "64|16|64|16")
    // f1 460.5 (half 460, half 461), f2 460, r1 501, r2 500
    let frequentCount = 0
    const second = summaryOf(runOf({
        spec: (part, _index, planned) => {
            if (planned.kind === "rare") return { rt: part === 1 ? 501 : 500 }
            if (planned.kind === "leadIn") return { rt: 470 }
            if (part === 2) return { rt: 460 }
            frequentCount += 1
            return { rt: frequentCount % 2 === 0 ? 461 : 460 }
        }
    }))
    assert.equal(second.rtByPart, "460.5|501|460|500")
    assert.deepEqual([second.rtFrequent, second.rtRare, second.oddballEffect], [460.25, 500.5, 40.25])
    assert.equal((second.rtRare as number) - (second.rtFrequent as number), second.oddballEffect)
    assert.equal(formatOddNumber(40.25, "en", 0, true), "+40")
    assert.equal(formatOddNumber(-12.5, "de", 0, true), "−13")
    assert.equal(formatOddNumber(0.25, "en", 0, true), "0")
    assert.deepEqual(oddNumberParts(0.25, "de", 0), { text: "0", sign: 0 })
    assert.equal(formatOddNumber(9.4, "de", 1), "9,4")
    // 0.25: f1 = r1 = r2 = 460.5 (half 460, half 461), f2 460
    const counters: Record<string, number> = {}
    const alternate = (group: string) => {
        counters[group] = (counters[group] ?? 0) + 1
        return counters[group] % 2 === 0 ? 461 : 460
    }
    const tiny = summaryOf(runOf({
        spec: (part, _index, planned) => {
            if (planned.kind === "leadIn") return { rt: 470 }
            if (part === 2 && planned.kind === "frequent") return { rt: 460 }
            return { rt: alternate(`${part}${planned.kind}`) }
        }
    }))
    assert.equal(tiny.rtByPart, "460.5|460.5|460|460.5")
    assert.equal(tiny.oddballEffect, 0.25)
    assert.equal(oddNumberParts(tiny.oddballEffect as number, "en", 0).sign, 0)
})

test("the thresholds: 9 valid rare answers in one part leave the difference, both RT means and the switch value null with the reason fewValid; lead-in trials enter nothing; a missing value is never 0", () => {
    let rareInPart1 = 0
    const thin = summaryOf(runOf({
        spec: (part, _index, planned) => {
            if (part === 1 && planned.kind === "rare") {
                rareInPart1 += 1
                return rareInPart1 <= 7 ? { answer: otherShape(planned.shape), rt: 520 } : { rt: 520 }
            }
            return { rt: planned.kind === "rare" ? 530 : 470 }
        }
    }))
    assert.equal(thin.validByPart, "64|9|64|16")
    assert.deepEqual([thin.oddballEffect, thin.rtRare, thin.rtFrequent, thin.switchEffect, thin.rtRareSwitch, thin.rtFrequentSwitch], [null, null, null, null, null, null])
    assert.equal(thin.rtByPart, "470|x|470|530")
    assert.equal(thin.effectReason, "fewValid")
    // the error shares still stand for the complete run
    assert.equal(thin.errRarePct, Number(((7 / 32) * 100).toFixed(1)))
    // lead-in trials: their times change no median
    const slowLeadIn = summaryOf(runOf({ spec: (_part, _index, planned) => ({ rt: planned.kind === "leadIn" ? 1400 : planned.kind === "rare" ? 520 : 470 }) }))
    assert.equal(slowLeadIn.rtByPart, "470|520|470|520")
    assert.equal(slowLeadIn.statusFrequent, "128|0|0|0|0")
    // 39 valid frequent in one part: no difference
    let frequentInPart2 = 0
    const fewFrequent = summaryOf(runOf({
        spec: (part, _index, planned) => {
            if (part === 2 && planned.kind === "frequent" && ++frequentInPart2 <= 25) return { none: true }
            return { rt: planned.kind === "rare" ? 520 : 470 }
        }
    }))
    assert.equal(fewFrequent.validByPart, "64|16|39|16")
    assert.equal(fewFrequent.oddballEffect, null)
    assert.equal(fewFrequent.effectReason, "fewValid")
})

test("the switch cells: a scored trial counts only after a valid trial of the other shape and without a pause mark (one case each after e, s, a, h, w, z, u and with the mark is left out); lead-in trials count as the previous trial", () => {
    const t = (trialKind: OddScoringTrial["trialKind"], shape: OddShape, status: OddStatus, rtMs: number | null = 500, pauseMark = false): OddScoringTrial => ({ trialKind, shape, status, rtMs, pauseMark })
    // the lead-in (diamond frequent) before a rare square: counted (rare after frequent)
    const base = scoreOddballPart([t("leadIn", "diamond", "v"), t("rare", "square", "v", 600), t("frequent", "diamond", "v", 520), t("frequent", "diamond", "v", 480)])
    assert.deepEqual([base.rareAfterChange, base.frequentAfterChange], [[600], [520]])
    for (const status of ["e", "s", "a", "h", "w", "z", "u"] as const) {
        const after = scoreOddballPart([t("leadIn", "diamond", "v"), t("frequent", "diamond", status), t("rare", "square", "v", 600), t("frequent", "diamond", "v", 520)])
        assert.deepEqual(after.rareAfterChange, [], status)
        assert.deepEqual(after.frequentAfterChange, [520], status)
        const afterRare = scoreOddballPart([t("leadIn", "diamond", "v"), t("rare", "square", status, status === "s" ? null : 600), t("frequent", "diamond", "v", 520)])
        assert.deepEqual(afterRare.frequentAfterChange, [], status)
    }
    const marked = scoreOddballPart([t("leadIn", "diamond", "v"), t("rare", "square", "v", 600, true), t("frequent", "diamond", "v", 520, true)])
    assert.deepEqual([marked.rareAfterChange, marked.frequentAfterChange], [[], []])
    // a repetition is no change; an invalid trial itself adds no RT
    const repeat = scoreOddballPart([t("leadIn", "diamond", "v"), t("frequent", "diamond", "v", 500), t("rare", "square", "e", 600), t("frequent", "diamond", "v", 450)])
    assert.deepEqual([repeat.rareAfterChange, repeat.frequentAfterChange], [[], []])
    // the summary: medians of the two cells over both parts, the counts "rare after frequent|frequent after rare"
    const person = classPerson(470, 530)
    const [rareCell, frequentCell] = String(person.switchCounts).split("|").map(Number)
    assert.ok(rareCell >= 20 && frequentCell >= 20, String(person.switchCounts))
    assert.deepEqual([person.rtRareSwitch, person.rtFrequentSwitch, person.switchEffect], [530, 470, 60])
    // with the pause mark on every trial the cells are empty and the switch value null
    const allMarked = summaryOf(runOf({ spec: (_part, _index, planned) => ({ rt: planned.kind === "rare" ? 530 : 470, pauseMark: true }) }))
    assert.equal(allMarked.switchCounts, "0|0")
    assert.equal(allMarked.switchEffect, null)
    assert.equal(allMarked.oddballEffect, 60)
})

test("the error shares use v + e + s (too early and technical trials left out) over complete runs, per part as well; an ended run has none", () => {
    let frequentCount = 0
    let rareCount = 0
    const records = runOf({
        spec: (_part, _index, planned) => {
            if (planned.kind === "frequent") {
                frequentCount += 1
                if (frequentCount <= 4) return { answer: otherShape(planned.shape), rt: 400 }
                if (frequentCount <= 6) return { none: true }
                if (frequentCount <= 9) return { rt: 100 }
                if (frequentCount <= 11) return { interruption: "z" }
                return { rt: 470 }
            }
            if (planned.kind === "rare") {
                rareCount += 1
                if (rareCount <= 6) return { answer: otherShape(planned.shape), rt: 450 }
                return { rt: 520 }
            }
            return {}
        }
    })
    const summary = summaryOf(records)
    // frequent: 128 scored, 3 too early, 2 technical: denominator 123 with 4 wrong
    assert.equal(summary.statusFrequent, "117|4|2|3|2")
    assert.equal(summary.errFrequentPct, Number(((4 / 123) * 100).toFixed(1)))
    assert.equal(summary.statusRare, "26|6|0|0|0")
    assert.equal(summary.errRarePct, Number(((6 / 32) * 100).toFixed(1)))
    assert.equal(summary.errorEffect, Number(((summary.errRarePct as number) - (summary.errFrequentPct as number)).toFixed(1)))
    assert.equal(summary.technicalByCause, "0|0|2|0")
    assert.match(String(summary.errByPart), /^\d+\.\d\|\d+\.\d\|\d+\.\d\|\d+\.\d$/)
    // an ended run: no shares, no difference, the reason "ended"
    const ended = summaryOf(runOf({ parts: 1, end: { endedEarly: true, abortPhase: "break" } }))
    assert.deepEqual([ended.errFrequentPct, ended.errRarePct, ended.errorEffect, ended.oddballEffect, ended.effectReason, ended.complete, ended.qualityExclude, ended.abortPhase], [null, null, null, null, "ended", false, true, "break"])
    assert.equal(ended.mainTrials, 84)
})

test("the input rule at 168 answers: 17 mouse or pen answers make 'pointer' (10 x 17 > 168), 16 do not; 152 keys 'keys'; 151 keys and 17 touches 'mixed'; 152 touches 'touch'; no answer null", () => {
    assert.equal(oddInputMain([151, 17, 0, 0, 0]), "pointer")
    assert.equal(oddInputMain([151, 0, 0, 17, 0]), "pointer")
    assert.equal(oddInputMain([152, 16, 0, 0, 0]), "keys")
    assert.equal(oddInputMain([152, 0, 16, 0, 0]), "keys")
    assert.equal(oddInputMain([151, 0, 17, 0, 0]), "mixed")
    assert.equal(oddInputMain([16, 0, 152, 0, 0]), "touch")
    assert.equal(oddInputMain([0, 0, 0, 0, 0]), null)
    assert.equal(oddInputMain([150, 0, 0, 0, 18]), "mixed")
    // the run: every first answer of the main part counts (lead-in, errors and too early ones included)
    let mouse = 0
    const pointer = summaryOf(runOf({ spec: (_part, _index, planned) => ({ rt: planned.kind === "rare" ? 600 : 450, method: ++mouse <= 17 ? "mouse" : "key" }) }))
    assert.equal(pointer.inputMethods, "151|17|0|0|0")
    assert.equal(pointer.inputMain, "pointer")
    assert.equal(pointer.qualityExclude, false)
    assert.ok(typeof pointer.oddballEffect === "number")
    assert.equal(isOddballEvaluable(pointer), false)
    assert.equal(taskDefinitions[TASK].distribution.getValue(pointer), null)
    assert.equal(oddErrorQualifies(pointer), true)
    const touch = classPerson(470, 520, { method: "touch" })
    assert.equal(touch.inputMain, "touch")
    assert.equal(taskDefinitions[TASK].distribution.getValue(touch), 50)
})

test("the run's other fields: practice (the last attempt per place counts; interrupted attempts shown again are superseded), practiceCorrect k1|k2, trialsPractice of the last round; skipped, repeat and ended runs; frame times per section (the last measurement counts)", () => {
    const plan = buildOddballPlan(11, "diamond")
    const records: OddRecord[] = []
    plan.practice[0].forEach((planned, index) => {
        if (index === 2) records.push(trialOf("practice", index, planned, { interruption: "h" }))
        records.push(trialOf("practice", index, planned, index === 5 ? { answer: otherShape(planned.shape), rt: 640 } : { rt: 700, method: index === 1 ? "mouse" : "key" }))
    })
    plan.practice[1].forEach((planned, index) => records.push(trialOf("practice", index, planned, { rt: 650 }, 2)))
    plan.parts.forEach((part, partIndex) => part.forEach((planned, index) => records.push(trialOf(partIndex === 0 ? "part1" : "part2", index, planned, { rt: planned.kind === "rare" ? 560 : 480 }))))
    records.push(endRecord({ rareFirst: "diamond", practiceRounds: 2, measurements: [{ segment: "practice", frameMs: 16.7 }, { segment: "part1", frameMs: 16.667 }, { segment: "part1", frameMs: 8.333 }, { segment: "part2", frameMs: null }] }))
    const summary = summaryOf(records)
    assert.equal(summary.practiceCorrect, "7|8")
    assert.equal(String(summary.trialsPractice).split(";").length, 8)
    assert.ok(String(summary.trialsPractice).split(";").every((token) => /^[qd][0-3]vk650$/.test(token)))
    assert.equal(summary.frameMs, "16.7|8.3|x")
    assert.equal(summary.rareFirst, "diamond")
    assert.equal(summary.mainTrials, 168)
    assert.equal(summary.complete, true)
    assert.equal(countCompletedTrials(records), 168)
    // a skipped run
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: 0, measurements: [] })])
    assert.deepEqual([skipped.skipped, skipped.effectReason, skipped.qualityExclude, skipped.mainTrials, skipped.inputMain, skipped.practiceCorrect, skipped.trialsPractice, skipped.rtByPart], [true, "skipped", true, 0, null, "x|x", "", "x|x|x|x"])
    // a repeat keeps its values and leaves the class result
    const repeat = classPerson(470, 520, { end: { repeat: true } })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, repeat.oddballEffect], [true, true, 50])
    assert.equal(taskDefinitions[TASK].distribution.getValue(repeat), null)
    assert.equal(skipped.suspectCount, 0)
    assert.equal(skipped.timeoutRate, 0)
})

test("a practice round counts once it showed a trial: a repeat round begun and ended during its frame measurement is x and leaves trialsPractice to the round that ran; a first round without a trial gives x|x, as a skipped run", () => {
    const plan = buildOddballPlan(11, "square")
    const roundOne = plan.practice[0].map((planned, index) => trialOf("practice", index, planned, { rt: 600 }))
    // "Repeat practice", then "End task" during the round's frame measurement: two rounds begun, one ran
    const repeatBegun = summaryOf([...roundOne, endRecord({ endedEarly: true, abortPhase: "practice", practiceRounds: 2, measurements: [{ segment: "practice", frameMs: 16.667 }] })])
    assert.equal(repeatBegun.practiceCorrect, "8|x")
    assert.equal(repeatBegun.trialsPractice, roundOne.map(oddPracticeToken).join(";"))
    // the repeat round ended after three trials: it ran, with its own tokens
    const roundTwo = plan.practice[1].slice(0, 3).map((planned, index) => trialOf("practice", index, planned, { rt: 640 }, 2))
    const repeatPartly = summaryOf([...roundOne, ...roundTwo, endRecord({ endedEarly: true, abortPhase: "practice", practiceRounds: 2 })])
    assert.equal(repeatPartly.practiceCorrect, "8|3")
    assert.equal(repeatPartly.trialsPractice, roundTwo.map(oddPracticeToken).join(";"))
    // the first round begun and ended during its frame measurement: no round ran
    const firstBegun = summaryOf([endRecord({ endedEarly: true, abortPhase: "practice", practiceRounds: 1, measurements: [] })])
    assert.deepEqual([firstBegun.practiceCorrect, firstBegun.trialsPractice, firstBegun.effectReason, firstBegun.qualityExclude], ["x|x", "", "ended", true])
})

test("summary limits: 44 keys (at most 50), every string at most 400 characters (trial strings 42 x 9 - 1 = 377 with upper-case tokens, trialsPractice 71 with exactly 8 tokens), the request at most 16 KB and accepted", () => {
    const plan = buildOddballPlan(99, "square")
    const records: OddRecord[] = []
    plan.practice[0].forEach((planned, index) => records.push(trialOf("practice", index, planned, { rt: 1499, method: "assistive" })))
    plan.parts.forEach((part, partIndex) => part.forEach((planned, index) => records.push(trialOf(partIndex === 0 ? "part1" : "part2", index, planned, { rt: 1500, method: "pen", pauseMark: true, early: 99 }))))
    records.push(endRecord({ windowBlurs: 99999, durationSec: 99999, devicePixelRatio: 3.125 }))
    const summary = summaryOf(records)
    const keys = Object.keys(summary)
    assert.equal(keys.length, 44)
    assert.deepEqual(keys, [...ODD_SUMMARY_KEYS])
    for (const key of keys) {
        const value = summary[key]
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    for (const key of ["trials1a", "trials1b", "trials2a", "trials2b"]) {
        assert.equal((summary[key] as string).length, 42 * 9 - 1, key)
        assert.ok((summary[key] as string).split(";").every((token) => /^[RFL][0-3]vp1500$/.test(token)), key)
    }
    assert.equal((summary.trialsPractice as string).length, 8 * 9 - 1)
    assert.equal((summary.trialsPractice as string).split(";").length, 8)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: ODDBALL_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 168, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-11-01T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

test("the tokens rebuild the part medians, the difference, the switch cells and the error shares exactly (the guide's decoding), for both rareFirst levels", () => {
    for (const rareFirst of ["square", "diamond"] as const) {
        const random = seededRandom(rareFirst === "square" ? 3 : 4)
        for (let index = 0; index < 6; index++) {
            const summary = summaryOf(simulateOddballRecords(random, drawSimulatedOddballProfile(random), { rareFirst }))
            const rebuilt = recomputeOddballFromTokens(summary)
            assert.deepEqual(
                [rebuilt.rtByPart, rebuilt.validByPart, rebuilt.switchCounts, rebuilt.oddballEffect, rebuilt.rtFrequent, rebuilt.rtRare, rebuilt.switchEffect, rebuilt.errFrequentPct, rebuilt.errRarePct, rebuilt.errorEffect],
                [summary.rtByPart, summary.validByPart, summary.switchCounts, summary.oddballEffect, summary.rtFrequent, summary.rtRare, summary.switchEffect, summary.errFrequentPct, summary.errRarePct, summary.errorEffect]
            )
        }
    }
    // each shape when rare and when frequent, from rtByPart and rareFirst
    assert.deepEqual(oddShapeCells({ rtByPart: "460|500|470|520", rareFirst: "square" }), { squareRare: 500, squareFrequent: 470, diamondRare: 520, diamondFrequent: 460 })
    assert.deepEqual(oddShapeCells({ rtByPart: "460|500|470|520", rareFirst: "diamond" }), { squareRare: 520, squareFrequent: 460, diamondRare: 500, diamondFrequent: 470 })
})

// --- the class view ------------------------------------------------------------------

test("the class view: the mean difference of the evaluable persons with its t-interval; the paired header (all trials leading, right after a change of shape with its own n) whose pairs match it; the overlay of two groups over two categories with individual lines and no x-axis title; the wrong-key figure with its difference, the projector's companion beside the main figure where there is room (v0.21.0); the breakdown; the cards; the counts line with the pointer reason", () => {
    const people = [
        classPerson(470, 520), classPerson(460, 530, { rareFirst: "diamond" }), classPerson(480, 500), classPerson(450, 510, { rareFirst: "diamond", uiLanguage: "en" }),
        classPerson(500, 560, { method: "touch" }), classPerson(470, 470), classPerson(490, 540, { rareFirst: "diamond" }), classPerson(455, 515)
    ]
    const effects = [50, 70, 20, 60, 60, 0, 50, 60]
    let mouse = 0
    const pointer = summaryOf(runOf({ spec: (_part, _index, planned) => ({ rt: planned.kind === "rare" ? 700 : 450, method: ++mouse <= 30 ? "mouse" : "key" }) }))
    let rare = 0
    const tooFew = summaryOf(runOf({ spec: (_part, _index, planned) => (planned.kind === "rare" && ++rare <= 10 ? { none: true } : { rt: planned.kind === "rare" ? 520 : 470 }) }))
    const presenter = buildInstructorPresenterData(TASK, [...people, pointer, tooFew]) as InstructorPresenterSnapshot
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 8)
    const mean = effects.reduce((sum, value) => sum + value, 0) / 8
    assert.ok(Math.abs(hero.mean - mean) < 1e-9)
    const sd = Math.sqrt(effects.reduce((sum, value) => sum + (value - mean) ** 2, 0) / 7)
    assert.ok(Math.abs(hero.ciHigh - (mean + tQuantile975(7) * sd / Math.sqrt(8))) < 1e-9)
    assert.equal(presenter.hero.labelKey, "tasks.meta.oddball.distribution.label")
    // the paired header
    const paired = presenter.pairedMeasures!
    assert.equal(paired.emphasis, "first")
    assert.equal(paired.showCounts, true)
    assert.deepEqual(paired.measures.map((measure) => [measure.id, measure.metric?.count]), [["all", 8], ["switch", 8]])
    const contrast = buildPairedContrast(TASK, [...people, pointer, tooFew])!
    const allPairs = contrast.measures!.find((measure) => measure.id === "all")!
    assert.deepEqual(allPairs.pairs.map(([a, b]) => b - a).sort((a, b) => a - b), [...effects].sort((a, b) => a - b))
    assert.deepEqual([allPairs.labelAKey, allPairs.labelBKey], ["pages.instructorSession.results.presenter.labels.oddSideFrequent", "pages.instructorSession.results.presenter.labels.oddSideRare"])
    const switchPairs = contrast.measures!.find((measure) => measure.id === "switch")!
    assert.equal(switchPairs.labelAKey, "pages.instructorSession.results.presenter.labels.oddSideFrequentAfterRare")
    // the main figure
    const plot = presenter.plot!
    assert.equal(plot.overlay, true)
    assert.deepEqual(plot.categories!.map((category) => category.labelKey), ["pages.instructorSession.results.presenter.labels.oddCategoryFrequent", "pages.instructorSession.results.presenter.labels.oddCategoryRare"])
    assert.deepEqual(plot.groups!.map((group) => [group.id, group.lineStyle, group.marker?.shape, group.marker?.fill]), [["all", "solid", "circle", "filled"], ["switch", "dashed", "square", "open"]])
    assert.equal(plot.xAxisLabel, undefined)
    assert.equal(plot.individuals?.length, 8)
    assert.equal(plot.series.find((series) => series.id === "allRare")!.metric!.count, 8)
    // the wrong-key figure of every complete counted run (pointer and too-few runs included); v0.21.0: the
    // projector's companion, beside the main figure on a wide projector (as a second row at 1280 x 720 it drew
    // both figures under 13 px, so a lower screen shows the main figure alone; A2 gives its means there)
    assert.equal(presenter.projectorCompanionId, "errors")
    assert.equal(presenter.projectorCompanionLayout, "beside")
    assert.equal(getPresenterDefinition(TASK)?.projectorCompanion, "errors")
    assert.equal(getPresenterDefinition(TASK)?.projectorCompanionLayout, "beside")
    const errors = presenter.supplementary!.find((figure) => figure.id === "errors")!
    assert.equal(errors.count, 10)
    assert.equal(errors.disclosure, undefined)
    assert.equal(errors.difference?.metric?.count, 10)
    assert.deepEqual(presenter.supplementary!.map((figure) => [figure.id, figure.disclosure?.id ?? null]), [["errors", null], ["shapes", "breakdown"], ["parts", "breakdown"]])
    // the cards
    assert.deepEqual(presenter.cards.map((card) => [card.id, card.metric?.count]), [["part1", 8], ["part2", 8], ["tooSlow", 10], ["tooEarly", 10], ["technical", 10]])
    // the counts line: the pointer run and the too-few run by their reasons
    assert.deepEqual(presenter.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["pointer", 1], ["tooFew", 1]])
    // the sentences A1 and A2
    assert.deepEqual(presenter.annotations!.map((note) => note.key), [ODDBALL_PRESENTER_KEYS.switchNote, ODDBALL_PRESENTER_KEYS.errorNote])
    // the class card: the same people as the hero
    const values = [...people, pointer, tooFew].map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.deepEqual(values.sort((a, b) => a - b), [...effects].sort((a, b) => a - b))
    const snapshot = buildClassResultsSnapshot(values, 10, values.length, { centre: "mean" })
    assert.equal(snapshot.mean, mean)
})

test("the methods block: the rows in the specification's order, the counts by outcome and cause, the inputs, the difference by main input and the pointer runs' mean; the input warning as soon as a counted run was not mainly by keys", () => {
    const people = [classPerson(470, 520), classPerson(460, 530, { rareFirst: "diamond", method: "touch" }), classPerson(480, 500, { uiLanguage: "en" })]
    let mouse = 0
    const pointer = summaryOf(runOf({ spec: (_part, _index, planned) => ({ rt: planned.kind === "rare" ? 700 : 450, method: ++mouse <= 30 ? "mouse" : "key" }) }))
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: 0, measurements: [] })])
    const presenter = buildInstructorPresenterData(TASK, [...people, pointer], undefined, [skipped]) as InstructorPresenterSnapshot
    const rows = presenter.methods!.rows
    assert.deepEqual(rows.map((row) => row.id), [
        "evaluable", "evaluableSwitch", "complete", "rareFirstSquare", "rareFirstDiamond", "runsDe", "runsEn",
        "scored", "scoredValid", "scoredWrongFrequent", "scoredWrongRare", "scoredSlow", "scoredEarly",
        "technical", "technicalHidden", "technicalBlur", "technicalGeometry", "technicalFrame",
        "validRare", "earlyPresses", "blurs", "frameRate", "inputKey", "inputTouch", "inputPointer",
        "byInputKeys", "byInputTouch", "byInputMixed", "pointerRuns", "duration"
    ])
    const amount = Object.fromEntries(rows.map((row) => [row.id, row.amount]))
    assert.deepEqual([amount.evaluable, amount.evaluableSwitch, amount.complete, amount.rareFirstSquare, amount.rareFirstDiamond], [3, 3, 4, 3, 1])
    assert.deepEqual([amount.runsDe, amount.runsEn], [4, 1])
    assert.deepEqual([amount.scored, amount.scoredValid, amount.validRare], [4 * 160, 4 * 160, 32])
    assert.deepEqual([amount.inputKey, amount.inputTouch, amount.inputPointer], [2 * 168 + 138, 168, 30])
    assert.deepEqual([amount.byInputKeys, amount.byInputTouch, amount.byInputMixed, amount.pointerRuns], [35, 70, null, 250])
    assert.equal(rows.find((row) => row.id === "byInputKeys")?.count, 2)
    assert.equal(amount.frameRate, 60)
    assert.deepEqual(presenter.methods!.warnings.map((warning) => warning.key), [ODDBALL_PRESENTER_KEYS.inputs])
    assert.equal(oddballInputWarning({ counted: [classPerson(470, 520)], excluded: [] }), false)
    assert.equal(oddballInputWarning({ counted: [classPerson(470, 520, { method: "touch" })], excluded: [] }), true)
})

test("small and empty classes: one person a single observation with its note, 2 to 9 the small-group line, 10 none; nobody evaluable the empty text with the error figure, the counts and the methods; every run excluded the all-excluded text", () => {
    const one = buildInstructorPresenterData(TASK, [classPerson(470, 520)]) as InstructorPresenterSnapshot
    assert.equal(one.hero.metric!.count, 1)
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, ODDBALL_PRESENTER_KEYS.heroNote)
    assert.ok(!one.smallGroup)
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, (_, index) => classPerson(470, 500 + index * 5))) as InstructorPresenterSnapshot
    assert.ok(nine.smallGroup)
    assert.equal(nine.smallGroupKey, ODDBALL_PRESENTER_KEYS.smallGroup)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, (_, index) => classPerson(470, 500 + index * 5))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    let rare = 0
    const tooFew = summaryOf(runOf({ spec: (_part, _index, planned) => (planned.kind === "rare" && ++rare <= 10 ? { none: true } : { rt: planned.kind === "rare" ? 520 : 470 }) }))
    const empty = buildInstructorPresenterData(TASK, [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, ODDBALL_PRESENTER_KEYS.empty)
    assert.deepEqual(empty.supplementary!.map((figure) => figure.id), ["errors"])
    assert.ok(empty.methods)
    assert.equal(empty.mainResult!.valid, 0)
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: 0, measurements: [] })])
    const ended = summaryOf(runOf({ parts: 1, end: { endedEarly: true, abortPhase: "break" } }))
    const repeat = classPerson(470, 520, { end: { repeat: true } })
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [skipped, ended, repeat]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, ODDBALL_PRESENTER_KEYS.allExcluded)
    assert.ok(excluded.methods)
    assert.deepEqual(excluded.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["repeat", 1], ["skipped", 1], ["endedEarly", 1]])
})

test("the sentences A1 and A2: from 2 persons with the switch value (whole ms, signed, its own people's mean of all trials) and from 2 complete runs (one decimal, the count in the plural form)", () => {
    assert.deepEqual(oddballAnnotations([]), [])
    assert.deepEqual(oddballAnnotations([classPerson(470, 520)]), [])
    const notes = oddballAnnotations([classPerson(470, 520), classPerson(470, 490)])
    const switchNote = notes.find((note) => note.id === "switch")!
    assert.deepEqual(switchNote.params, { switch: "+35", all: "+35" })
    const errorNote = notes.find((note) => note.id === "errors")!
    assert.deepEqual(errorNote.params, { rare: "0.0", frequent: "0.0", diff: "0.0", count: 2 })
    // negative and zero signs
    const negative = oddballAnnotations([classPerson(520, 470), classPerson(500, 490)])
    assert.equal(negative.find((note) => note.id === "switch")!.params!.switch, "-30")
    for (const messages of [en, de]) {
        assert.match(lookup(messages, ODDBALL_PRESENTER_KEYS.switchNote), /\{switch\} ms.*\{all\} ms/)
        assert.match(lookup(messages, ODDBALL_PRESENTER_KEYS.errorNote), /\{rare\} %.*\{frequent\} %.*\{diff\} (points|Punkte).*\{count, plural, one/)
    }
})

test("the presenter's figures are valid and their ids unique; every key it names exists in both languages; the design texts are neutral", () => {
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    assert.equal(definition.plot!.xAxisLabel, undefined)
    for (const key of [...Object.values(ODDBALL_PRESENTER_KEYS), `${PRESENTER}.axes.oddballRt`, `${PRESENTER}.axes.oddballWrongKey`, "pages.result.classComparison.taskCaptions.oddball"]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    // the specification's sentences, verbatim
    assert.equal(lookup(de, ODDBALL_PRESENTER_KEYS.allExcluded), "Alle eingegangenen Durchläufe sind Wiederholungen, übersprungen oder vorzeitig beendet; sie zählen nicht zum Klassenergebnis.")
    assert.equal(lookup(en, ODDBALL_PRESENTER_KEYS.heroNote), "A single value from a single round – it does not describe a person.")
    assert.equal(lookup(de, ODDBALL_PRESENTER_KEYS.smallGroup), "Kleine Gruppe – Mittelwerte und Intervalle können deutlich schwanken.")
    assert.equal(lookup(de, "tasks.meta.oddball.distribution.label"), "Seltene minus häufige Form (ms)")
    assert.equal(lookup(en, `${PRESENTER}.labels.oddPairTitle`), "Rare minus frequent shape (ms)")
    // the session page shows the design before the reveal: neutral words only
    const design = ["factorNames.rareFirst", "factors.rareFirst", "levels.square.name", "levels.diamond.name"].map((key) => `pages.instructorSession.design.oddball.${key}`)
    for (const key of design) {
        assert.doesNotMatch(lookup(en, key), /rare|frequent|often|expect|oddball/i, key)
        assert.doesNotMatch(lookup(de, key), /selten|häufig|Erwartung|oddball/i, key)
    }
    assert.equal(lookup(de, "pages.instructorSession.design.oddball.levels.diamond.name"), "Raute")
})

test("the result page: held until the reveal (skipped runs: the finished line), the class card in whole ms, the neutral glossary", () => {
    const resultPage = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    assert.match(resultPage, /oddball: \["rt", "median", "negative", "points"\]/)
    assert.match(resultPage, /oddball: 0,/)
    assert.match(resultPage, /oddball: "resultCard\.heldAnswers"/)
    assert.match(resultPage, /oddball: "resultCard\.heldFinished"/)
    // a skipped run gets no result hint (Lane G, piece A); an ended and a complete run keep it
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/oddball.tsx"), "utf8")
    assert.match(runner, /resultHintFor: \(summary\) => summary\.skipped !== true,/)
})

// --- rehearsal ----------------------------------------------------------------------

test("Simulate class: fresh runs of the assigned rare shape, scored by the task's own summary (the tokens rebuild the values); a plausibly positive class difference, a smaller switch value and more wrong keys on the rare shape; keys or touch, never a pointer; a skipped seed stays skipped", () => {
    const random = seededRandom(50)
    const seed = classPerson(470, 520, { uiLanguage: "en" })
    const effects: number[] = []
    const switches: number[] = []
    let rareErrors = 0
    let frequentErrors = 0
    const shapes = new Set<string>()
    for (let index = 0; index < 25; index++) {
        const variant = { rareFirst: index % 2 === 0 ? "square" : "diamond" }
        const summary = reconcileSimulatedOddballSummary(variant, seed, random)
        assert.equal(summary.rareFirst, variant.rareFirst)
        shapes.add(summary.rareFirst as string)
        assert.equal(summary.uiLanguage, "en")
        assert.equal(summary.mainTrials, 168)
        assert.equal(summary.generatorVersion, ODD_GENERATOR_VERSION)
        assert.ok(summary.inputMain === "keys" || summary.inputMain === "touch", String(summary.inputMain))
        const rebuilt = recomputeOddballFromTokens(summary)
        assert.deepEqual([rebuilt.oddballEffect, rebuilt.switchEffect, rebuilt.errorEffect], [summary.oddballEffect, summary.switchEffect, summary.errorEffect])
        if (isOddballEvaluable(summary)) effects.push(summary.oddballEffect as number)
        if (typeof summary.switchEffect === "number") switches.push(summary.switchEffect)
        rareErrors += summary.errRarePct as number
        frequentErrors += summary.errFrequentPct as number
    }
    assert.deepEqual([...shapes].sort(), ["diamond", "square"])
    assert.ok(effects.length >= 22, `${effects.length}`)
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(mean(effects) > 20 && mean(effects) < 80, `mean ${mean(effects)}`)
    assert.ok(mean(switches) < mean(effects), `switch ${mean(switches)}`)
    assert.ok(rareErrors > frequentErrors * 1.5, `${rareErrors} ${frequentErrors}`)
    // a skipped seed stays skipped
    const skipped = summaryOf([endRecord({ skipped: true, practiceRounds: 0, measurements: [] })])
    assert.equal(reconcileSimulatedOddballSummary({}, skipped, random).skipped, true)
    // through the platform's simulator, with the assignment applied before the reconciler
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 168, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-11-01T10:00:00.000Z" }, { rng: seededRandom(5), assignment: { rareFirst: "diamond" } })
    assert.equal(event.summary?.rareFirst, "diamond")
    assert.equal(typeof event.summary?.trials1a, "string")
    const records = simulateOddballRecords(seededRandom(8), drawSimulatedOddballProfile(seededRandom(3)), { rareFirst: "square", uiLanguage: "de" })
    assert.equal(records.filter((record) => record.kind === "trial" && record.isPractice).length, 8)
    assert.equal(countCompletedTrials(records), 168)
})

// --- registration, duration, material, texts -----------------------------------------

test("the task definition: experimental, held until the reveal, closes at the reveal, ranked as an observed value without notRanked (F2-C), no settings, the server's rareFirst in blocks of two, its room; the library entry and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Square or Diamond?")
    assert.equal(definition.instructorName, "Oddball task: rare and frequent shapes")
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
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "rareFirst", levels: ["square", "diamond"] }] })
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(lookup(de, "tasks.meta.oddball.displayName"), "Quadrat oder Raute?")
    assert.equal(lookup(de, "tasks.meta.oddball.description"), "In der Mitte erscheint eine Form: Gib so schnell wie möglich an, ob es ein Quadrat oder eine Raute ist.")
    assert.equal(lookup(en, "tasks.meta.oddball.description"), "A shape appears in the middle: indicate as quickly as you can whether it is a square or a diamond.")
    assert.equal(lookup(de, "tasks.meta.oddball.mobileTouchHint"), "Tippe auf das linke Feld für das Quadrat und auf das rechte für die Raute, sobald die Form erscheint. Halte das Handy aufrecht mit beiden Händen und lass über jedem Feld einen Daumen bereit.")
    // a 336 x 370 window: a portrait phone and a 1280 x 720 laptop fit; a phone in landscape below 370 px does not
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 370 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 360, windowMinimaFor(definition)), true)
    assert.equal(isViewportTooSmall(335, 844, windowMinimaFor(definition)), true)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "attention_selection")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.teachingLevel, "Introductory")
    assert.equal(library.discussionQuestions?.length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName, wish.requests, wish.area], ["built", "v0.20.3", TASK, 1, "attention"])
    assert.match(wish.buildNote!.en, /No EEG \(no P300\); the apparent lengthening of rare stimuli \(the temporal oddball effect\) is not built\.$/)
    assert.match(wish.buildNote!.de, /Keine Hirnstrommessung \(keine P300\)/)
})

test("the duration model mirrors the timing constants: 245.6 s typical, 512.8 s when every window runs out; the catalogue shows 4-5 min, slow up to 9", () => {
    assert.deepEqual([ODD_TIMING.BLANK_MS, ODD_TIMING.RESPONSE_LIMIT_MS, ODD_TIMING.MAIN_FEEDBACK_MS, ODD_TIMING.PRACTICE_FEEDBACK_CORRECT_MS, ODD_TIMING.PRACTICE_FEEDBACK_ERROR_MS, ODD_TIMING.THANKS_MS, ODD_TIMING.BLUR_CLASSIFY_MS, ODD_TIMING.ARM_MS], [300, 1500, 500, 600, 1500, 1500, 100, 400])
    assert.equal(ODD_FIXATION_MS.reduce((sum: number, value: number) => sum + value, 0) / 4, 450)
    // the practice feedback times are the platform's (practice.tsx is read as text)
    const practice = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/practice.tsx"), "utf8")
    const constant = (name: string) => Number(new RegExp(`${name} = (\\d+)`).exec(practice)?.[1])
    assert.equal(constant("PRACTICE_FEEDBACK_CORRECT_MS"), ODD_TIMING.PRACTICE_FEEDBACK_CORRECT_MS)
    assert.equal(constant("PRACTICE_FEEDBACK_ERROR_MS"), ODD_TIMING.PRACTICE_FEEDBACK_ERROR_MS)
    assert.deepEqual([ODD_STRUCTURE.PRACTICE_TRIALS, ODD_STRUCTURE.MAIN_TRIALS, ODD_STRUCTURE.TRIALS_PER_PART * ODD_STRUCTURE.PARTS], [8, 168, 168])
    assert.equal(estimateTaskDurationMs(TASK, {}, "typical"), 245600)
    assert.equal(estimateTaskDurationMs(TASK, {}, "limit"), 512800)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 4, max: 5, slowMax: 9 })
    assert.equal(getTaskDurationLabel(TASK, {})?.kind, "range")
})

test("the stage and the shapes: 320 x 300 with the status line within 330 (336 x 370 window); the square (132, 82)-(188, 138), the diamond the same square turned (vertices 70.4 / 199.6 / 149.6 / 120.4, the same area 3136 px²); the fields 140 x 64 at x 10 / 170, y 220; the contrast over 15:1", () => {
    const G = ODD_GEOMETRY
    assert.deepEqual([G.STAGE_WIDTH_PX, G.STAGE_HEIGHT_PX, G.CENTRE_X, G.CENTRE_Y, G.SHAPE_EDGE_PX], [320, 300, 160, 110, 56])
    assert.ok(G.STATUS_HEIGHT_PX + G.STATUS_GAP_PX + G.STAGE_HEIGHT_PX <= ODD_STAGE.height)
    assert.deepEqual([ODD_STAGE.width + ODD_STAGE.chrome.width, ODD_STAGE.height + ODD_STAGE.chrome.height], [336, 370])
    const square = squareRect()
    assert.deepEqual([square.x, square.y, square.x + square.width, square.y + square.height], [132, 82, 188, 138])
    const diamond = diamondPoints()
    assert.deepEqual(diamond.map(([x, y]) => [Number(x.toFixed(1)), Number(y.toFixed(1))]), [[160, 70.4], [199.6, 110], [160, 149.6], [120.4, 110]])
    assert.ok(Math.abs(polygonArea(diamond) - 3136) < 1e-9)
    assert.equal(square.width * square.height, 3136)
    // the edge of the diamond equals the square's
    const [top, right] = diamond
    assert.ok(Math.abs(Math.hypot(right[0] - top[0], right[1] - top[1]) - 56) < 1e-9)
    assert.deepEqual([...G.FIELD_LEFT_PX, G.FIELD_TOP_PX, G.FIELD_WIDTH_PX, G.FIELD_HEIGHT_PX], [10, 170, 220, 140, 64])
    assert.equal(G.FIELD_LEFT_PX[1] + G.FIELD_WIDTH_PX / 2 - (G.FIELD_LEFT_PX[0] + G.FIELD_WIDTH_PX / 2), 160)
    assert.ok(G.FIELD_TOP_PX + G.FIELD_HEIGHT_PX <= G.STAGE_HEIGHT_PX)
    const luminance = (hex: string) => {
        const channel = (value: number) => {
            const v = value / 255
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
        }
        const [r, g, b] = [1, 3, 5].map((index) => channel(parseInt(hex.slice(index, index + 2), 16)))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    assert.ok((luminance(G.BACKGROUND) + 0.05) / (luminance(G.INK) + 0.05) > 15)
})

const RUNNER = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/oddball.tsx"), "utf8")
const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]

test("the localisation guard: the stimuli are drawn shapes without any text; every runner line of the specification is rendered and translated", () => {
    // the stage's layers hold SVG shapes only (no <text>)
    const stagePieces = RUNNER.slice(RUNNER.indexOf("const FixationCross"), RUNNER.indexOf("// the small icon of a field"))
    assert.doesNotMatch(stagePieces, /<text/)
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    for (const [english, german] of [
        ["Correct", "Richtig"], ["Wrong key – that was the square (F)", "Falsche Taste – das war das Quadrat (F)"], ["Wrong key – that was the diamond (J)", "Falsche Taste – das war die Raute (J)"],
        ["Wrong key", "Falsche Taste"], ["Too slow", "Zu langsam"], ["Too early", "Zu früh"],
        ["Square", "Quadrat"], ["Diamond", "Raute"], ["Square: key F or left field", "Quadrat: Taste F oder linkes Feld"], ["Diamond: key J or right field", "Raute: Taste J oder rechtes Feld"],
        ["The task is paused.", "Die Aufgabe ist pausiert."], ["The last trial does not count.", "Der letzte Durchgang zählt nicht."],
        ["Make sure the grey field with both answer fields is fully visible, then continue.", "Sorge dafür, dass das graue Feld mit beiden Antwortfeldern ganz zu sehen ist, und mache dann weiter."],
        ["Break. Part 1 of 2 is done. Continue when you are ready.", "Pause. Teil 1 von 2 ist geschafft. Weiter, sobald du bereit bist."],
        ["Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.", "Antworte im Hauptteil bitte nicht mit Maus, Touchpad oder Stift: am Laptop mit F und J (je ein Zeigefinger), auf Handy oder Tablet mit je einem Finger über jedem Feld."],
        ["Resume", "Fortsetzen"], ["Continue", "Weiter"], ["Keep going", "Weitermachen"], ["End task", "Aufgabe beenden"], ["End", "Beenden"], ["Skip task", "Aufgabe überspringen"],
        ["Start practice", "Übung starten"], ["Repeat practice", "Übung wiederholen"], ["Start part 1", "Teil 1 starten"], ["Start part 2", "Teil 2 starten"], ["Done – thank you!", "Geschafft – danke!"],
        ["Get ready …", "Gleich geht es los …"], ["Practice · trial ", "Übung · Durchgang "], [" of 2 · trial ", " von 2 · Durchgang "], [" of 84", " von 84"]
    ]) {
        assert.equal(runner[english], german, english)
        assert.ok(RUNNER.includes(english), english)
    }
    // the practice-end line in its own text nodes (the score between them)
    assert.equal(runner["Practice is over: "], "Die Übung ist vorbei: ")
    assert.match(runner[" of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly."], /^ von 8 Durchgängen waren richtig\. Jetzt beginnt Teil 1 mit 84 Durchgängen\./)
    const summary = getRuntimeReplacementTable("de", TASK, "summary").exact
    assert.equal(summary["Averaged over both parts, you answered the same shape "], "Dieselbe Form hast du, über beide Teile gemittelt, ")
    assert.equal(summary[" ms more slowly when it was rare than when it was frequent."], " ms langsamer beantwortet, wenn sie selten war, als wenn sie häufig war.")
    assert.equal(summary["In part 1 the square was rare, in part 2 the diamond."], "In Teil 1 war das Quadrat selten, in Teil 2 die Raute.")
    assert.equal(summary["varies a lot: fewer trials"], "schwankt stark: weniger Durchgänge")
})

test("a window blur outside the critical window is counted on every screen between trials, the pause page and the visibility notice included, and not before the start or after the end", () => {
    const counter = /if \(((?:now === "[A-Z_]+"(?: \|\| )?)+)\) blursRef\.current \+= 1/.exec(RUNNER)
    assert.ok(counter, "the blur counter")
    const phases = [...counter[1].matchAll(/now === "([A-Z_]+)"/g)].map((match) => match[1]).sort()
    assert.deepEqual(phases, ["BREAK", "HOLD", "PAUSED", "PRACTICE_END", "PREPARE", "TRIAL"])
})

test("texts: no breakable space between a number and its unit in the task's files and keys; nothing students see before the result names rarity, frequency, expectation, the oddball or the P300", () => {
    for (const file of ["src/lib/tasks/oddball.tsx", "src/lib/tasks/oddballPresenter.ts", "src/lib/tasks/oddballLogic.ts", "src/lib/tasks/oddballMaterials.ts"]) {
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
        "tasks.meta.oddball.description", "tasks.meta.oddball.mobileTouchHint", "tasks.meta.oddball.distribution.label",
        "tasks.library.oddball.studentAction", "tasks.library.oddball.lectureHallFit", "tasks.library.oddball.principle",
        "tasks.library.oddball.projectorOutput", "tasks.library.oddball.resultHint", "tasks.library.oddball.teachingNote",
        "pages.result.classComparison.taskCaptions.oddball", ...Object.values(ODDBALL_PRESENTER_KEYS)
    ]
    for (const key of keys) {
        assert.ok(!BREAKABLE_UNIT.test(lookup(en, key)), `en ${key}`)
        assert.ok(!BREAKABLE_UNIT.test(lookup(de, key)), `de ${key}`)
    }
    // before the result: the instructions, the runner's screens (the input
    // hint and the visibility notice included) and the catalogue texts students see
    const forbidden = /selten|häufig|Häufigkeit|Wahrscheinlich|Erwartung|Oddball|P300|Standardreiz|Zielreiz|rare|frequen|expect|probab|oddball/i
    const own = SECONDARY_TASK_RUNTIME_COPY_DE[TASK]
    for (const section of [own.instructions, own.runner]) {
        for (const [key, value] of Object.entries(section?.exact ?? {})) {
            assert.doesNotMatch(key, forbidden, key)
            assert.doesNotMatch(value, forbidden, value)
        }
    }
    for (const key of ["displayName", "description", "mobileTouchHint"]) {
        assert.doesNotMatch(lookup(en, `tasks.meta.oddball.${key}`), forbidden)
        assert.doesNotMatch(lookup(de, `tasks.meta.oddball.${key}`), forbidden)
    }
    assert.doesNotMatch(lookup(en, "tasks.library.oddball.principle"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.library.oddball.principle"), forbidden)
    // (the smoke test makes every rendered runner string a key of these tables)
})

test("the literature check (Step L, wave 2, entry 50): its changes 1, 2 and 6-8 and the suggestion 1 in the shipped texts; no unconfirmed source, design detail or verification marker in any shipped text", () => {
    const shipped = [
        ...["studentAction", "principle", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"].flatMap((key) => [lookup(en, `tasks.library.oddball.${key}`), lookup(de, `tasks.library.oddball.${key}`)]),
        ...Object.values(ODDBALL_PRESENTER_KEYS).flatMap((key) => [lookup(en, key), lookup(de, key)]),
        lookup(en, "pages.result.classComparison.taskCaptions.oddball"),
        lookup(de, "pages.result.classComparison.taskCaptions.oddball"),
        RUNNER
    ]
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    shipped.push(wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "")
    const guide = fs.readFileSync(path.resolve(process.cwd(), "docs/INSTRUCTOR-GUIDE.md"), "utf8")
    // this task's regions of the guide and its CHANGELOG block (the marker strings composed, so the marker check does not read them)
    const tag = ["b6", "50"].join(":")
    const openMarker = `<!-- >>> ${tag} -->`
    const closeMarker = `<!-- <<< ${tag} -->`
    const marked = guide.split(openMarker).slice(1).map((part) => part.split(closeMarker)[0]).join(" ")
    // after the integration strips the markers, the whole guide stands in for the task's regions
    const guideRegion = marked || guide
    const changelog = fs.readFileSync(path.resolve(process.cwd(), "CHANGELOG.md"), "utf8")
    const markerStart = changelog.indexOf(openMarker)
    const block = markerStart >= 0 ? changelog.slice(markerStart, changelog.indexOf(closeMarker)) : changelog.slice(changelog.indexOf("## v0.20.3"), changelog.indexOf("## v0.20.2"))
    for (const text of [...shipped, guideRegion, block]) {
        assert.doesNotMatch(text, /zu prüfen|to verify/i)
        assert.doesNotMatch(text, /Miller,? \(?1998|LaBerge|Tweedy|Hinrichs|Krainz|Remington|Warnreiz|warning stimul/i)
        assert.doesNotMatch(text, /einige zehn Millisekunden|some tens of milliseconds|54 → 169|87 %|1[.,]5–3[.,]5/)
    }
    // change 1: the benchmark sentence
    assert.match(lookup(de, "tasks.library.oddball.lectureHallFit"), /Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt\.$/)
    assert.match(lookup(en, "tasks.library.oddball.lectureHallFit"), /No benchmark: no published comparison value is known for exactly this design\.$/)
    // suggestion 1: Squires, Squires & Hillyard (1975) in the bracket
    assert.match(lookup(de, "tasks.library.oddball.lectureHallFit"), /\(Sutton et al\., 1965; Squires, Squires & Hillyard, 1975; Polich, 2007\)/)
    assert.match(lookup(en, "tasks.library.oddball.lectureHallFit"), /\(Sutton et al\., 1965; Squires, Squires & Hillyard, 1975; Polich, 2007\)/)
    // change 2: the touch sentence of the input warning
    assert.match(lookup(de, ODDBALL_PRESENTER_KEYS.inputs), /^Ein Tempounterschied zwischen Touch- und Tastenantworten verschiebt beide Formen gleich\./)
    assert.match(lookup(en, ODDBALL_PRESENTER_KEYS.inputs), /^A difference in speed between touch and key answers shifts both shapes alike\./)
    assert.doesNotMatch(lookup(de, ODDBALL_PRESENTER_KEYS.inputs), /meist langsamer/)
    // the guide, once written: change 3 (Gehring et al. without Miller 1998 and the behavioural designs' sources), 5 (Miller 1988 for the bias only), 6, 7
    if (marked.trim()) {
        const region = guideRegion.replace(/\s+/g, " ")
        assert.match(region, /Gehring et al\. \(1992\) separated effects on stimulus evaluation and response preparation with brain measures; behaviourally it works with designs in which two stimuli share a key\. This task cannot do it\./)
        assert.match(region, /\(Miller, 1988\) – here, by the own planning simulation, by a few milliseconds/)
        assert.match(region, /Countermeasures that were tried help only to a limited extent \(Wolfe et al\., 2007\)/)
        assert.match(region, /\(Kornblum, 1969\)/)
    }
    // the citations of the library texts: only the whitelist's
    for (const locale of [en, de]) {
        for (const key of ["lectureHallFit", "teachingNote", "resultHint"]) {
            const text = lookup(locale, `tasks.library.oddball.${key}`)
            for (const year of text.match(/\d{4}\)/g) ?? []) assert.ok(["2007)", "2018)"].includes(year), `${key} ${year}`)
            for (const year of text.match(/\d{4};/g) ?? []) assert.ok(["1965;", "1975;", "1952;", "1953;"].includes(year), `${key} ${year}`)
        }
    }
})
