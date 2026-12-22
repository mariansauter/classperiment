import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { isAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import {
    buildCeRun,
    ceAssignmentFrom,
    ceCauseAfterHidden,
    ceDirectionCounts,
    ceFlatTrials,
    ceIsPracticeFlag,
    ceIsRepeat,
    ceLateQualifies,
    ceSectionCounts,
    ceSectionItems,
    ceSectionOfTrial,
    ceShapeOf,
    ceShownCount,
    ceTimingFault,
    computeClassicalExpectancySummary,
    CE_PRACTICE_OUTCOMES,
    CE_SEQUENCE_CONSTRAINTS,
    decodeCeTrials,
    drawCeSimulationProfile,
    encodeCeDialogGaps,
    reconcileSimulatedClassicalExpectancySummary,
    simulateCeRecords,
    type CeEndRecord,
    type CeRecord,
    type CeRole,
    type CeShape,
    type CeTrialRecord
} from "../src/lib/tasks/classicalExpectancyLogic"
import { ceMaterialVersion, ceShapeArea, ceShapeFits } from "../src/lib/tasks/classicalExpectancyMaterials"
import { classicalExpectancyAnnotations, classicalExpectancyPresenter } from "../src/lib/tasks/classicalExpectancyPresenter"
import { expectancyMaxDurationMs, expectancyPhasePlan } from "../src/lib/tasks/expectancyTrialLogic"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { CE_BOX_PX, CE_MATERIAL_VERSIONS, CE_SHAPES, CE_STRUCTURE, CE_THRESHOLDS, CE_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"

// v0.18.5: Classical conditioning: differential expectancy learning ("Shapes
// announce events"): the sequence (spec §2, §3, §9), the summary and its
// minimum rules (§5), the trial strings, the presenter (§7, §8), the
// reconciler, the registration and the texts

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

type Answer = number | "missing" | "technical" | null
// a rating per main trial (0-based index, role, outcome); null = not shown
type Responder = (index: number, role: CeRole, outcome: "star" | "none") => Answer

function end(seed: number, csPlusShape: CeShape, overrides: Partial<CeEndRecord> = {}): CeEndRecord {
    const run = buildCeRun(seed)
    return {
        kind: "end",
        materialVersion: CE_MATERIAL_VERSIONS.en,
        uiLanguage: "en",
        csPlusShape,
        seed,
        baselineOrder: run.baselineOrder,
        sections: run.sections,
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptReason: null,
        interruptTrial: null,
        repeat: false,
        durationSec: 232,
        dialogGaps: [],
        ...overrides
    }
}

function trial(stage: CeTrialRecord["stage"], index: number, fields: Partial<CeTrialRecord>): CeTrialRecord {
    return {
        kind: "trial",
        stage,
        isPractice: ceIsPracticeFlag(stage),
        index,
        section: stage === "main" ? ceSectionOfTrial(index) : 0,
        shape: "square",
        role: null,
        outcome: null,
        rating: null,
        rtMs: null,
        inputMode: null,
        earlyPresses: 0,
        laterPresses: 0,
        technical: false,
        technicalReason: null,
        cueToOutcomeMs: 3500,
        totalMs: 4800,
        timingFault: false,
        ...fields
    }
}

// a whole run: the practice, the two initial estimates and the main trials as the responder answers
function run(responder: Responder, options: { seed?: number; csPlusShape?: CeShape; base?: [Answer, Answer]; end?: Partial<CeEndRecord> } = {}): CeRecord[] {
    const seed = options.seed ?? 12345
    const csPlusShape = options.csPlusShape ?? "circle"
    const prepared = buildCeRun(seed)
    const records: CeRecord[] = []
    CE_PRACTICE_OUTCOMES.forEach((outcome, index) => records.push(trial("practice", index + 1, { outcome, rating: 50, rtMs: 1100, inputMode: "pointer" })))
    prepared.baselineOrder.forEach((shape, index) => {
        const role: CeRole = shape === csPlusShape ? "plus" : "minus"
        const answer = (options.base ?? [50, 50])[role === "plus" ? 0 : 1]
        records.push(trial("baseline", index + 1, { shape, role, rating: typeof answer === "number" ? answer : null, rtMs: typeof answer === "number" ? 1800 : null, cueToOutcomeMs: null, totalMs: null }))
    })
    ceFlatTrials(prepared.sections).forEach((item, offset) => {
        const answer = responder(offset, item.role, item.outcome)
        if (answer === null) return
        const technical = answer === "technical"
        records.push(trial("main", offset + 1, {
            shape: ceShapeOf(item.role, csPlusShape),
            role: item.role,
            outcome: item.outcome,
            rating: typeof answer === "number" ? answer : null,
            rtMs: typeof answer === "number" ? 900 : null,
            inputMode: typeof answer === "number" ? "pointer" : null,
            technical,
            technicalReason: technical ? "hidden" : null
        }))
    })
    records.push(end(seed, csPlusShape, options.end))
    return records
}

const summaryOf = (records: CeRecord[]) => computeClassicalExpectancySummary(records) as unknown as Record<string, unknown>

// a person whose estimates are the given value per role and section (sections 1-6)
function person(plus: number[], minus: number[], options: { seed?: number; csPlusShape?: CeShape; base?: [Answer, Answer] } = {}): Record<string, unknown> {
    return summaryOf(run((index, role) => (role === "plus" ? plus : minus)[ceSectionOfTrial(index + 1) - 1], options))
}

// --- material and sequence ---------------------------------------------------------------------

test("the material: own shapes of about the same area in the 96-px box, versions by language", () => {
    const circle = ceShapeArea("circle")
    const triangle = ceShapeArea("triangle")
    const square = ceShapeArea("square")
    assert.ok(Math.abs(circle - triangle) / triangle < 0.02, `${circle} ${triangle}`)
    assert.ok(Math.abs(square - triangle) / triangle < 0.02, `${square} ${triangle}`)
    for (const shape of ["circle", "triangle", "square"] as const) assert.ok(ceShapeFits(shape), shape)
    assert.equal(CE_BOX_PX, 96)
    assert.deepEqual([...CE_SHAPES], ["circle", "triangle"])
    assert.equal(ceMaterialVersion("de"), "classical-expectancy-de-v1")
    assert.equal(ceMaterialVersion("en"), "classical-expectancy-en-v1")
    assert.equal(ceMaterialVersion("fr"), "classical-expectancy-en-v1")
})

test("the specification's entries per section: CS+ 4 times with 3 stars, CS- 4 times with 1 star; sections 5-6 without a star", () => {
    for (let section = 1; section <= 6; section++) {
        const items = ceSectionItems(section)
        const plus = items.filter((item) => item.role === "plus")
        const minus = items.filter((item) => item.role === "minus")
        assert.equal(plus.length, 4)
        assert.equal(minus.length, 4)
        assert.equal(plus.filter((item) => item.outcome === "star").length, section <= 4 ? 3 : 0)
        assert.equal(minus.filter((item) => item.outcome === "star").length, section <= 4 ? 1 : 0)
    }
})

test("the sequence over 5,000 seeds: 16 acquisition trials per shape with exactly 12 / 4 stars, none in trials 33-48, at most 3 equal shapes in a row across the sections", () => {
    for (let seed = 1; seed <= 5000; seed++) {
        const prepared = buildCeRun(seed)
        assert.equal(prepared.sections.length, 6)
        const flat = ceFlatTrials(prepared.sections)
        assert.equal(flat.length, 48)
        const acquisition = flat.slice(0, 32)
        const withheld = flat.slice(32)
        assert.equal(acquisition.filter((item) => item.role === "plus").length, 16)
        assert.equal(acquisition.filter((item) => item.role === "minus").length, 16)
        assert.equal(acquisition.filter((item) => item.role === "plus" && item.outcome === "star").length, 12)
        assert.equal(acquisition.filter((item) => item.role === "minus" && item.outcome === "star").length, 4)
        assert.equal(withheld.filter((item) => item.outcome === "star").length, 0)
        assert.equal(withheld.filter((item) => item.role === "plus").length, 8)
        assert.ok(longestRun(flat, (item) => item.role) <= 3, `seed ${seed}`)
        assert.ok(satisfiesConstraints(flat, CE_SEQUENCE_CONSTRAINTS), `seed ${seed}`)
        prepared.sections.forEach((section, index) => {
            assert.equal(section.filter((item) => item.role === "plus").length, 4)
            assert.equal(section.filter((item) => item.outcome === "star").length, index < 4 ? 4 : 0)
        })
        assert.deepEqual([...prepared.baselineOrder].sort(), ["circle", "triangle"])
    }
})

test("the same seed gives the same run; both baseline orders occur", () => {
    assert.deepEqual(buildCeRun(4242), buildCeRun(4242))
    const orders = new Set(Array.from({ length: 50 }, (_, seed) => buildCeRun(seed + 1).baselineOrder.join("-")))
    assert.deepEqual([...orders].sort(), ["circle-triangle", "triangle-circle"])
    assert.deepEqual([...CE_PRACTICE_OUTCOMES], ["star", "none"])
})

test("the trial timing: 4,800 ms whatever the answer (cue to outcome 3,500 ms), the initial estimate at most 6,200 ms", () => {
    const main = expectancyPhasePlan({ fixationMs: CE_TIMING.FIXATION_MS, cueAloneMs: CE_TIMING.CUE_ALONE_MS, rating: { kind: "fixed", ms: CE_TIMING.RATING_MS }, outcome: "star", outcomeMs: CE_TIMING.OUTCOME_MS, blankMs: CE_TIMING.BLANK_MS })
    assert.deepEqual(main.map((step) => [step.id, step.durationMs]), [["fixation", 300], ["cue", 500], ["rating", 3000], ["outcome", 700], ["blank", 300]])
    assert.equal(expectancyMaxDurationMs(main), CE_TIMING.TRIAL_MS)
    assert.equal(CE_TIMING.CUE_ALONE_MS + CE_TIMING.RATING_MS, CE_TIMING.CUE_TO_OUTCOME_MS)
    const baseline = expectancyPhasePlan({ fixationMs: 0, cueAloneMs: 0, rating: { kind: "untilAnswer", limitMs: CE_TIMING.BASELINE_LIMIT_MS }, outcome: null, blankMs: CE_TIMING.BASELINE_BLANK_MS })
    assert.deepEqual(baseline.map((step) => step.id), ["rating", "blank"])
    assert.equal(expectancyMaxDurationMs(baseline), 6200)
    // the specification's totals: 48 x 4.8 = 230.4 s, practice 9.6 s, baseline at most 12.4 s
    assert.equal(CE_STRUCTURE.MAIN_TRIALS * CE_TIMING.TRIAL_MS, 230400)
    assert.equal(CE_STRUCTURE.PRACTICE_TRIALS * CE_TIMING.TRIAL_MS + CE_STRUCTURE.BASELINE_ITEMS * expectancyMaxDurationMs(baseline) + CE_STRUCTURE.MAIN_TRIALS * CE_TIMING.TRIAL_MS, 252400)
    // a timing fault: the cue to outcome or the whole trial off by more than 50 ms
    assert.equal(ceTimingFault(3500, 4800), false)
    assert.equal(ceTimingFault(3550, 4850), false)
    assert.equal(ceTimingFault(3551, 4800), true)
    assert.equal(ceTimingFault(3500, 4860), true)
    assert.equal(ceTimingFault(null, 4800), true)
})

test("the assignment: the server balances csPlusShape (circle, triangle) in blocks of two; the factor key is the summary key", () => {
    const design = taskDefinitions.classical_expectancy.assignmentFor?.({})
    assert.ok(design && isAssignmentDesign(design))
    assert.deepEqual(design!.counterbalance, [{ key: "csPlusShape", levels: ["circle", "triangle"] }])
    assert.equal(design!.condition, undefined)
    assert.deepEqual(ceAssignmentFrom({ csPlusShape: "triangle" }), { csPlusShape: "triangle" })
    assert.ok(CE_SHAPES.includes(ceAssignmentFrom({ csPlusShape: "square" }, seededRandom(3)).csPlusShape))
    const summary = person([50, 60, 70, 80, 60, 40], [50, 40, 30, 20, 20, 20], { csPlusShape: "triangle" })
    assert.equal(summary.csPlusShape, "triangle")
    assert.equal(ceShapeOf("plus", "triangle"), "triangle")
    assert.equal(ceShapeOf("minus", "triangle"), "circle")
})

// --- the summary ---------------------------------------------------------------------------

test("the specification's test case: late means 80/30 give +50 points; a CS+ mean of 20 in the last section gives a decrease of 60", () => {
    const summary = person([50, 60, 80, 80, 40, 20], [50, 40, 30, 30, 20, 10])
    assert.equal(summary.latePlus, 80)
    assert.equal(summary.lateMinus, 30)
    assert.equal(summary.lateDiff, 50)
    assert.equal(summary.decreasePlus, 60)
    assert.equal(summary.decreaseMinus, 20)
    assert.equal(summary.plusS6, 20)
    assert.equal(summary.complete, true)
    assert.equal(summary.lateEvaluable, true)
    assert.equal(summary.curveEvaluable, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.basePlus, 50)
    // a difference of 0 is an observed value
    const flat = person([50, 50, 50, 50, 50, 50], [50, 50, 50, 50, 50, 50])
    assert.equal(flat.lateDiff, 0)
    assert.equal(flat.lateEvaluable, true)
    assert.equal(ceLateQualifies(flat), true)
})

test("0 % and a missing estimate stay apart; a missing estimate never enters a mean", () => {
    // in trials 17-32: CS+ answers 0 % twice and misses twice; the rest 80
    let plusLate = 0
    const summary = summaryOf(run((index, role) => {
        if (role === "plus" && index >= 16 && index < 32) {
            plusLate += 1
            if (plusLate <= 2) return 0
            if (plusLate <= 4) return "missing"
            return 80
        }
        return role === "plus" ? 80 : 20
    }))
    // 6 valid CS+ estimates: 0, 0, 80, 80, 80, 80 -> 53.3
    assert.equal(summary.latePlus, 53.3)
    assert.equal(summary.missingPlus, 2)
    assert.equal(summary.missingMinus, 0)
    const decoded = [...decodeCeTrials(summary.trialsB)]
    assert.equal(decoded.filter((item) => item.state === "missing").length, 2)
    assert.equal(decoded.filter((item) => item.state === "answer" && item.rating === 0).length, 2)
    assert.match(String(summary.trialsB), /P[01]0:900/)
    assert.match(String(summary.trialsB), /P[01]-/)
})

test("the minimum rules: 5 valid late estimates of a shape give no late value; a section needs 3 of 4; the curve needs all twelve", () => {
    let misses = 0
    const fewLate = summaryOf(run((index, role) => {
        if (role === "minus" && index >= 16 && index < 32 && misses < 3) {
            misses += 1
            return "missing"
        }
        return role === "plus" ? 80 : 20
    }))
    assert.equal(fewLate.lateMinus, null)
    assert.equal(fewLate.lateDiff, null)
    assert.equal(fewLate.lateEvaluable, false)
    assert.equal(fewLate.qualityExclude, false)
    // two misses of CS- in section 2: no section value there, no curve, the late view kept
    let sectionMisses = 0
    const fewSection = summaryOf(run((index, role) => {
        if (role === "minus" && ceSectionOfTrial(index + 1) === 2 && sectionMisses < 2) {
            sectionMisses += 1
            return "missing"
        }
        return role === "plus" ? 70 : 30
    }))
    assert.equal(fewSection.minusS2, null)
    assert.equal(fewSection.minusS1, 30)
    assert.equal(fewSection.curveEvaluable, false)
    assert.equal(fewSection.lateEvaluable, true)
    // one miss in a section: the value of the other three
    let oneMiss = 0
    const oneMissing = summaryOf(run((index, role) => {
        if (role === "plus" && ceSectionOfTrial(index + 1) === 1) {
            oneMiss += 1
            return oneMiss === 1 ? "missing" : [60, 70, 80][oneMiss - 2]
        }
        return role === "plus" ? 70 : 30
    }))
    assert.equal(oneMissing.plusS1, 70)
    assert.equal(oneMissing.curveEvaluable, true)
    // the decrease needs 3 of 4 in section 6
    let lastMisses = 0
    const noLast = summaryOf(run((index, role) => {
        if (role === "plus" && ceSectionOfTrial(index + 1) === 6 && lastMisses < 2) {
            lastMisses += 1
            return "missing"
        }
        return role === "plus" ? 70 : 30
    }))
    assert.equal(noLast.decreasePlus, null)
    assert.equal(noLast.decreaseMinus, 0)
    // a missing initial estimate is no 0
    const noBase = person([60, 60, 60, 60, 60, 60], [40, 40, 40, 40, 40, 40], { base: ["missing", 0] })
    assert.equal(noBase.basePlus, null)
    assert.equal(noBase.baseMinus, 0)
})

test("ended, interrupted and repeated runs: out of every class figure; the trial on screen technical, the rest recorded as not shown", () => {
    const ended = summaryOf(run((index, role) => (index < 20 ? (role === "plus" ? 70 : 30) : null), { end: { aborted: true, abortPhase: "main" } }))
    assert.equal(ended.aborted, true)
    assert.equal(ended.abortPhase, "main")
    assert.equal(ended.complete, false)
    assert.equal(ended.qualityExclude, true)
    assert.equal(ended.lateEvaluable, false)
    assert.equal(ceShownCount(ended as never), 20)
    assert.equal(decodeCeTrials(ended.trialsC).every((item) => item.state === "notShown"), true)
    assert.equal(decodeCeTrials(ended.trialsB).filter((item) => item.state === "notShown").length, 12)
    const interrupted = summaryOf(run((index, role) => (index < 25 ? (role === "plus" ? 70 : 30) : index === 25 ? "technical" : null), { end: { interrupted: true, interruptReason: "blur", interruptTrial: 26 } }))
    assert.equal(interrupted.interrupted, true)
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.interruptReason, "blur")
    assert.equal(interrupted.interruptTrial, 26)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(decodeCeTrials(interrupted.trialsB).filter((item) => item.state === "technical").length, 1)
    assert.equal(interrupted.missingPlus, 0)
    const repeat = summaryOf(run((_index, role) => (role === "plus" ? 70 : 30), { end: { repeat: true } }))
    assert.equal(repeat.complete, true)
    assert.equal(repeat.lateEvaluable, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(ceLateQualifies(repeat), false)
    // the repeat rule: a session marker on the device; /try never
    assert.equal(ceIsRepeat({ kind: "session", sessionCode: "ABCD", runId: "r1" }, true), true)
    assert.equal(ceIsRepeat({ kind: "session", sessionCode: "ABCD", runId: "r1" }, false), false)
    assert.equal(ceIsRepeat({ kind: "try" }, true), false)
    // a hidden page right after the blur of a tab switch is "hidden"
    assert.equal(ceCauseAfterHidden("blur", 300), "hidden")
    assert.equal(ceCauseAfterHidden("blur", 1500), "blur")
    assert.equal(ceCauseAfterHidden("width", 10), "width")
})

test("the platform's trial count: 48 for a complete run (the practice and the initial estimates are not among the trials), the trials shown for an interrupted run", () => {
    assert.equal(ceIsPracticeFlag("practice"), true)
    assert.equal(ceIsPracticeFlag("baseline"), true)
    assert.equal(ceIsPracticeFlag("main"), false)
    const complete = run((_index, role) => (role === "plus" ? 70 : 30))
    assert.equal(complete.filter((record) => record.kind === "trial").length, 52)
    // "Trials: 48 completed" on the result page and quality.completedTrials = 48
    assert.equal(countCompletedTrials(complete), 48)
    assert.equal(ceShownCount(summaryOf(complete) as never), 48)
    // the stage decides the scoring: the initial estimates still count as such
    assert.equal(summaryOf(complete).basePlus, 50)
    const interrupted = run((index, role) => (index < 25 ? (role === "plus" ? 70 : 30) : index === 25 ? "technical" : null), { end: { interrupted: true, interruptReason: "blur", interruptTrial: 26 } })
    assert.equal(countCompletedTrials(interrupted), 26)
    assert.equal(countCompletedTrials(interrupted), ceShownCount(summaryOf(interrupted) as never))
    // the simulated runs record the same flags
    const simulated = simulateCeRecords(seededRandom(7), drawCeSimulationProfile(seededRandom(8)), { assignment: { csPlusShape: "triangle" } })
    assert.equal(simulated.filter((record) => record.kind === "trial" && record.stage === "baseline" && record.isPractice).length, 2)
    assert.equal(countCompletedTrials(simulated), 48)
})

test("answer independence: the outcomes in the strings follow the seed, never the estimates", () => {
    const early100 = summaryOf(run(() => 100, { seed: 99 }))
    const none = summaryOf(run(() => "missing", { seed: 99 }))
    const strip = (value: unknown) => decodeCeTrials(value).map((item) => `${item.role}${item.outcome}`)
    for (const key of ["trialsA", "trialsB", "trialsC"]) assert.deepEqual(strip(early100[key]), strip(none[key]))
    const prepared = ceFlatTrials(buildCeRun(99).sections)
    const decoded = [...decodeCeTrials(none.trialsA), ...decodeCeTrials(none.trialsB), ...decodeCeTrials(none.trialsC)]
    assert.deepEqual(decoded.map((item) => [item.role, item.outcome]), prepared.map((item) => [item.role, item.outcome]))
    assert.equal(none.missingPlus, 24)
    assert.equal(none.lateDiff, null)
})

test("the trial strings: 16 entries each, decoded back, the practice and the initial estimates; the summary within the server's limits (worst case)", () => {
    const summary = summaryOf(run((index, role) => (role === "plus" ? 90 : 10)))
    for (const key of ["trialsA", "trialsB", "trialsC"]) {
        const decoded = decodeCeTrials(summary[key])
        assert.equal(decoded.length, 16, key)
        assert.ok(decoded.every((item) => item.stage === "main" && item.state === "answer"))
    }
    const pre = decodeCeTrials(summary.trialsPre)
    assert.deepEqual(pre.map((item) => item.stage), ["practice", "practice", "baseline", "baseline"])
    assert.deepEqual(pre.slice(0, 2).map((item) => item.outcome), ["star", "none"])
    assert.ok(pre.slice(2).every((item) => item.shape !== null && item.role !== null))
    // the worst case: every rating 100 after the longest time, a timing fault on every trial,
    // every string at its maximum, a dialog-gap string capped at 400 characters
    const worst = computeClassicalExpectancySummary(run(() => 100).map((record) => (record.kind === "trial" ? { ...record, rtMs: 99999, timingFault: record.stage === "main" } : { ...record, dialogGaps: Array.from({ length: 200 }, (_, index) => ({ after: 40 + (index % 8), ms: 999999 })) }))) as unknown as Record<string, unknown>
    const keys = Object.keys(worst)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.match(String(worst.dialogGaps), /\|\+$/)
    assert.match(String(worst.trialsA), /^[PM][01]100:99999!/)
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "classical_expectancy", taskVersion: "1.0",
        summary: worst, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "x".repeat(300), viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
    assert.equal(encodeCeDialogGaps([]), null)
    assert.equal(encodeCeDialogGaps([{ after: 12, ms: 3400.4 }, { after: 30, ms: 900 }]), "12:3400|30:900")
})

test("the counts per section from the strings: valid and missing per role, the initial estimate first; technical and not shown count in neither", () => {
    let missingDone = false
    const summary = summaryOf(run((index, role) => {
        if (index === 30) return "technical"
        if (index > 30) return null
        if (role === "minus" && ceSectionOfTrial(index + 1) === 1 && !missingDone) {
            missingDone = true
            return "missing"
        }
        return 50
    }, { base: [40, "missing"], end: { interrupted: true, interruptReason: "hidden", interruptTrial: 31 } }))
    const counts = ceSectionCounts(summary)
    assert.deepEqual(counts.validPlus.slice(0, 1), [1])
    assert.deepEqual(counts.missingMinus.slice(0, 2), [1, 1])
    assert.equal(counts.validMinus[1], 3)
    assert.deepEqual(counts.validPlus.slice(5), [0, 0])
    // section 4: 6 shown with an answer, one technical, one not shown
    const section4 = (counts.validPlus[4] ?? 0) + (counts.validMinus[4] ?? 0)
    assert.equal(section4, 6)
})

// --- the class view ------------------------------------------------------------------------

const rising = (offset = 0): Record<string, unknown> => person([50 + offset, 60, 70, 80, 60, 40], [50, 40, 30, 20, 20, 20 - Math.min(offset, 20)])

test("the presenter: the late headline over its persons, the overlay curve over the same persons (bands, groups, own n), the late companion, the initial figure, the counts table", () => {
    const curvePeople = [rising(0), rising(5), rising(10)]
    // a person with a late value but no curve (two misses of CS+ in section 1)
    let misses = 0
    const lateOnly = summaryOf(run((index, role) => {
        if (role === "plus" && ceSectionOfTrial(index + 1) === 1 && misses < 2) {
            misses += 1
            return "missing"
        }
        return role === "plus" ? 90 : 10
    }))
    assert.equal(lateOnly.curveEvaluable, false)
    assert.equal(lateOnly.lateEvaluable, true)
    const summaries = [...curvePeople, lateOnly]
    const presenter = buildInstructorPresenterData("classical_expectancy", summaries) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 4)
    const diffs = summaries.map((summary) => summary.lateDiff as number)
    assert.ok(Math.abs(presenter.hero.metric!.mean - diffs.reduce((a, b) => a + b, 0) / diffs.length) < 1e-9)
    // the curve: two overlaid lines of six sections, the same three persons
    const plot = presenter.plot!
    assert.equal(plot.overlay, true)
    assert.equal(plot.series.length, 12)
    assert.ok(plot.series.every((item) => item.metric?.count === 3))
    assert.deepEqual(plot.groups?.map((group) => [group.id, group.lineStyle, group.marker]), [["plus", "solid", { shape: "circle", fill: "filled" }], ["minus", "dashed", { shape: "square", fill: "open" }]])
    assert.deepEqual(plot.bands?.map((band) => [band.id, band.fromIndex, band.toIndex, band.labelKey]), [
        ["acquisition", 0, 3, `${PRESENTER}.labels.ceBandAcquisition`],
        ["withheld", 4, 5, `${PRESENTER}.labels.ceBandWithheld`]
    ])
    assert.deepEqual(plot.categories?.map((category) => category.label), ["1", "2", "3", "4", "5", "6"])
    assert.equal(plot.domain, "percent")
    assert.equal(plot.individuals?.length, 3)
    assert.equal(plot.titleKey, `${PRESENTER}.labels.ceCurveTitle`)
    const p1 = curvePeople.map((summary) => summary.plusS1 as number)
    assert.ok(Math.abs(plot.series[0].metric!.mean - p1.reduce((a, b) => a + b, 0) / 3) < 1e-9)
    // the late view: the headline's four persons, its difference
    const late = presenter.supplementary?.find((item) => item.id === "late")
    assert.equal(late?.count, 4)
    assert.equal(late?.difference?.metric?.count, 4)
    assert.equal(presenter.projectorCompanionId, "late")
    // the initial estimates: their own persons, behind a disclosure on the dashboard
    const initial = presenter.supplementary?.find((item) => item.id === "initial")
    assert.equal(initial?.count, 4)
    assert.equal(initial?.disclosure?.id, "initial")
    // the counts table: initial and six sections
    assert.deepEqual(presenter.levelCounts?.columns.map((column) => column.id), ["initial", "s1", "s2", "s3", "s4", "s5", "s6"])
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "validPlus")?.totals, [4, 16, 16, 16, 16, 16, 16].map((value, index) => (index === 1 ? value - 2 : value)))
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "missingPlus")?.totals, [0, 2, 0, 0, 0, 0, 0])
    // the curve's 3 persons under the headline's 4: the generic small-group line covers both
    assert.equal(presenter.annotations?.some((annotation) => annotation.id === "curveSmall"), false)
    assert.ok(presenter.annotations?.some((annotation) => annotation.id === "direction"))
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, `${PRESENTER}.smallGroupNotes.classical_expectancy`)
    // a publication keeps the means, never the lines
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.methods, undefined)
    assert.equal(stripped.plot?.bands?.length, 2)
})

test("the plot options are valid (Lane P validator) for the main figure and every further figure", () => {
    const definition = getPresenterDefinition("classical_expectancy")
    assert.equal(definition, classicalExpectancyPresenter)
    assert.deepEqual(validatePlotOptions(definition!.plot!), [])
    for (const figure of definition!.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
})

test("the empty and small-group states: nobody late (the specification's text), one person (single observation), 2-9 the small-group line, 10 none; a headline without a curve gets the curve's empty line", () => {
    let misses = 0
    const noLate = summaryOf(run((index, role) => {
        if (role === "plus" && index >= 16 && index < 32 && misses < 3) {
            misses += 1
            return "missing"
        }
        return 50
    }))
    const zero = buildInstructorPresenterData("classical_expectancy", [noLate]) as InstructorPresenterSnapshot
    assert.equal(zero.emptyKey, `${PRESENTER}.emptyStates.classical_expectancy`)
    assert.equal(zero.mainResult?.reasons?.find((reason) => reason.id === "tooFew")?.count, 1)
    const ended = summaryOf(run((index) => (index < 10 ? 50 : null), { end: { aborted: true, abortPhase: "main" } }))
    const allOut = buildInstructorPresenterData("classical_expectancy", [], {}, [ended]) as InstructorPresenterSnapshot
    assert.equal(allOut.emptyKey, `${PRESENTER}.emptyStates.classical_expectancy`)
    assert.equal(allOut.mainResult?.reasons?.find((reason) => reason.id === "aborted")?.count, 1)
    const one = buildInstructorPresenterData("classical_expectancy", [rising()]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.hero.metric?.count, 1)
    assert.equal(one.smallGroup, undefined)
    const group = (count: number) => Array.from({ length: count }, (_, index) => rising(index))
    assert.equal((buildInstructorPresenterData("classical_expectancy", group(2)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("classical_expectancy", group(9)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("classical_expectancy", group(10)) as InstructorPresenterSnapshot).smallGroup, undefined)
    // a headline without anybody in the curve
    let sectionMisses = 0
    const lateNoCurve = () => {
        sectionMisses = 0
        return summaryOf(run((index, role) => {
            if (role === "minus" && ceSectionOfTrial(index + 1) === 6 && sectionMisses < 2) {
                sectionMisses += 1
                return "missing"
            }
            return role === "plus" ? 80 : 20
        }))
    }
    const annotations = classicalExpectancyAnnotations(2, [lateNoCurve(), lateNoCurve()])
    assert.equal(annotations[0].key, `${PRESENTER}.annotations.classical_expectancy_curveEmpty`)
    const single = classicalExpectancyAnnotations(3, [rising(), lateNoCurve(), lateNoCurve()])
    assert.equal(single[0].key, `${PRESENTER}.annotations.classical_expectancy_curveSingle`)
    // the curve's persons equal the headline's: no extra line
    assert.deepEqual(classicalExpectancyAnnotations(2, [rising(), rising(4)]).map((annotation) => annotation.id), ["direction"])
    // ten or more in the headline, under ten in the curve: the curve's own small-group line
    const many = [...Array.from({ length: 8 }, (_, index) => rising(index)), lateNoCurve(), lateNoCurve()]
    const own = classicalExpectancyAnnotations(10, many).find((annotation) => annotation.id === "curveSmall")
    assert.deepEqual(own?.params, { count: 8 })
    assert.equal(lookup(de, `${PRESENTER}.annotations.classical_expectancy_curveSmall`), "Die Kurve beruht auf {count} Personen. Kleine Gruppe – der Verlauf kann deutlich schwanken.")
    // under ten in both: the generic line alone
    assert.equal(classicalExpectancyAnnotations(9, many.slice(1)).some((annotation) => annotation.id === "curveSmall"), false)
})

test("the direction count: persons with CS+ above, equal to or below CS- in trials 17-32, from two persons", () => {
    const people = [person([60, 60, 60, 60, 60, 60], [40, 40, 40, 40, 40, 40]), person([40, 40, 40, 40, 40, 40], [60, 60, 60, 60, 60, 60]), person([50, 50, 50, 50, 50, 50], [50, 50, 50, 50, 50, 50])]
    assert.deepEqual(ceDirectionCounts(people), { higher: 1, equal: 1, lower: 1, count: 3 })
    const annotation = classicalExpectancyAnnotations(3, people).find((item) => item.id === "direction")
    assert.deepEqual(annotation?.params, { higher: 1, equal: 1, lower: 1, count: 3 })
    assert.equal(classicalExpectancyAnnotations(1, people.slice(0, 1)).find((item) => item.id === "direction"), undefined)
})

test("a simulated class: fresh complete runs of the assigned shape, consistent sections, late values and strings", () => {
    const seedSummary = summaryOf(run((_index, role) => (role === "plus" ? 70 : 30)))
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "classical_expectancy", taskVersion: "1.0",
        summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    const random = seededRandom(77)
    const events = Array.from({ length: 40 }, (_, index) => buildSimulatedSummaryEvent(seed, {
        clientId: `c${index}`, summaryId: `s${index}`, rng: random, assignment: { csPlusShape: index % 2 === 0 ? "circle" : "triangle" }
    }))
    let late = 0
    events.forEach((event, index) => {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.csPlusShape, index % 2 === 0 ? "circle" : "triangle")
        assert.equal(summary.complete, true)
        assert.equal(summary.qualityExclude, false)
        assert.equal(summary.timeoutRate, 0)
        if (summary.lateEvaluable === true) {
            late++
            assert.equal(summary.lateDiff, Number(((summary.latePlus as number) - (summary.lateMinus as number)).toFixed(1)))
        }
        for (const key of ["plusS1", "minusS6", "latePlus", "basePlus"]) {
            const value = summary[key]
            assert.ok(value === null || (typeof value === "number" && value >= 0 && value <= 100), `${key} ${value}`)
        }
        assert.equal(decodeCeTrials(summary.trialsC).length, 16)
    })
    assert.ok(late >= 30, `${late}`)
    const presenter = buildInstructorPresenterData("classical_expectancy", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 30)
    // a plausible class: CS+ above CS- late on average, a decrease for CS+
    assert.ok(presenter.hero.metric!.mean > 20, `${presenter.hero.metric!.mean}`)
    const plus6 = presenter.plot!.series.find((item) => item.id === "p6")!.metric!.mean
    const plus4 = presenter.plot!.series.find((item) => item.id === "p4")!.metric!.mean
    assert.ok(plus6 < plus4, `${plus4} -> ${plus6}`)
    // the reconciler alone: the seed's language kept
    const fresh = reconcileSimulatedClassicalExpectancySummary({ csPlusShape: "triangle" }, { uiLanguage: "de" }, seededRandom(5))
    assert.equal(fresh.materialVersion, "classical-expectancy-de-v1")
    assert.equal(fresh.csPlusShape, "triangle")
})

// --- metadata, texts, duration ---------------------------------------------------------------------

test("the task: experimental, neutral student name, no settings, held until the reveal, closed at the reveal, an effect larger first", () => {
    const definition = taskDefinitions.classical_expectancy
    assert.equal(definition.status, "experimental")
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.displayName, "Shapes announce events")
    assert.equal(definition.instructorName, "Classical conditioning: differential expectancy learning")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(definition.distribution.getValue(rising()), rising().lateDiff)
    assert.equal(definition.distribution.getValue({ ...rising(), qualityExclude: true }), null)
    const library = taskLibraryInfo.classical_expectancy
    assert.equal(library.categoryId, "learning_exec")
    assert.equal(library.isCoreTask, false)
    assert.ok(library.discussionQuestions && library.discussionQuestions.length >= 3)
    // German names and the specification's sentences
    assert.equal(lookup(de, "tasks.meta.classical_expectancy.displayName"), "Formen kündigen Ereignisse an")
    assert.equal(lookup(de, "tasks.meta.classical_expectancy.instructorName"), "Klassische Konditionierung: differenzielles Erwartungslernen")
    assert.equal(lookup(de, "tasks.library.classical_expectancy.resultHint"), "Die beiden Formen kündigten den Stern unterschiedlich oft an. Deine Bewertungen zeigen, wie sich Erwartungen durch diese Erfahrung entwickeln können. Später blieb der Stern bei beiden Formen aus. Beobachte, ob die Erwartungen darauf reagieren. Wir haben hier bewusste Vorhersagen gemessen; Körperreaktionen oder Reflexe gehörten nicht zur Aufgabe.")
    assert.deepEqual(lookup(de, "tasks.library.classical_expectancy.discussionQuestions").split("\n").slice(0, 2), [
        "Warum sollte das angekündigte Ereignis unabhängig von deiner Antwort auftreten?",
        "Was könnte eine zusätzliche Gruppe ohne Vorhersagezusammenhang klären?"
    ])
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.classical_expectancy`), "Für den späten Erwerbsvergleich fehlen mindestens sechs Bewertungen je Form.")
    assert.equal(lookup(de, `${PRESENTER}.annotations.classical_expectancy_curveEmpty`), "Für die vollständige Kurve fehlen ausreichende Bewertungen in einem Abschnitt.")
    assert.equal(lookup(de, `${PRESENTER}.smallGroupNotes.classical_expectancy`), "Kleine Gruppe – der Verlauf kann deutlich schwanken")
    assert.equal(lookup(de, `${PRESENTER}.labels.ceBandAcquisition`), "Erwerb")
    assert.equal(lookup(de, `${PRESENTER}.labels.ceBandWithheld`), "Outcome bleibt aus")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.classical_expectancy"), "Zuordnung und Häufigkeiten")
    assert.ok(lookup(en, "pages.result.resultCard.heldClassicalExpectancyInterrupted").length > 0)
})

test("the duration: the model follows the timing (262.9 s typical, 270.9 s at the limit), the catalogue shows 4-6 min", () => {
    assert.equal(estimateTaskDurationMs("classical_expectancy", {}, "typical"), 262900)
    assert.equal(estimateTaskDurationMs("classical_expectancy", {}, "limit"), 270900)
    assert.deepEqual(getTaskDurationRange("classical_expectancy", {}), { min: 4, max: 6 })
    // the model's literal copies
    const model = source("src/lib/tasks/taskDuration.ts")
    const start = model.indexOf("classical_expectancy: (_config")
    const block = model.slice(start, model.indexOf("+ DONE_MS", start))
    assert.match(block, new RegExp(`TRIAL_MS = ${CE_TIMING.TRIAL_MS}\\b`))
    assert.match(block, new RegExp(`BASELINE_LIMIT_MS = ${CE_TIMING.BASELINE_LIMIT_MS}\\b`))
    assert.match(block, new RegExp(`BASELINE_BLANK_MS = ${CE_TIMING.BASELINE_BLANK_MS}\\b`))
    assert.match(block, new RegExp(`DONE_MS = ${CE_TIMING.DONE_MS}\\b`))
    assert.match(block, new RegExp(`MAIN_TRIALS = ${CE_STRUCTURE.MAIN_TRIALS}\\b`))
    assert.match(block, new RegExp(`PRACTICE_TRIALS = ${CE_STRUCTURE.PRACTICE_TRIALS}\\b`))
    assert.equal(CE_THRESHOLDS.LATE_MIN, 6)
    assert.equal(CE_THRESHOLDS.SECTION_MIN, 3)
})

test("the German runner and result texts follow the specification (lower-case du), the student never sees CS+, a frequency or a phase name before the end", () => {
    const runner = getRuntimeReplacementTable("de", "classical_expectancy", "runner").exact
    assert.equal(runner["Start practice"], "Übung starten")
    assert.equal(runner["Give initial expectations"], "Anfangserwartungen angeben")
    assert.equal(runner["Start 48 trials"], "48 Durchgänge starten")
    assert.equal(runner["How likely is a star to appear now?"], "Wie wahrscheinlich erscheint gleich ein Stern?")
    assert.equal(runner[`0${NB}% – certainly no star`], `0${NB}% – sicher kein Stern`)
    assert.equal(runner[`100${NB}% – certainly a star`], `100${NB}% – sicher ein Stern`)
    assert.equal(runner["Star appeared"], "Stern erschienen")
    assert.equal(runner["No star"], "Kein Stern")
    assert.equal(runner["Trial "], "Durchgang ")
    assert.equal(runner[" of 48"], " von 48")
    assert.equal(runner["End task"], "Aufgabe beenden")
    // a trial's question begins with the shape's name for screen readers (the
    // group's accessible name, read when the scale takes the focus)
    assert.match(source("src/lib/tasks/classical_expectancy.tsx"), /question=\{<CueQuestion shape=\{shape\} \/>\}/)
    assert.deepEqual([runner.circle, runner.triangle, runner.square], ["Kreis", "Dreieck", "Quadrat"])
    const instructions = getRuntimeReplacementTable("de", "classical_expectancy", "instructions").exact
    assert.equal(instructions["Shapes announce events"], "Formen kündigen Ereignisse an")
    // the introduction names both windows: 3 s, the two initial estimates up to 6 s
    assert.equal(instructions["Tap or click a value, or move with the arrow keys and press Enter. Each estimate has 3 seconds, the two initial estimates up to 6 seconds; your first choice counts."], "Tippe oder klicke auf einen Wert, oder wähle ihn mit den Pfeiltasten und drücke die Eingabetaste. Für jede Schätzung hast du 3 Sekunden, für die beiden Anfangsschätzungen bis zu 6 Sekunden; deine erste Auswahl zählt.")
    assert.ok(Object.values(instructions).includes(`Du siehst nacheinander zwei Formen. Manchmal erscheint danach ein Stern. Schätze bei jeder Form, wie wahrscheinlich der Stern diesmal ist. Wähle einen Wert von 0${NB}% bis 100${NB}%. Der Stern erscheint unabhängig von deiner Antwort. Beobachte die Zusammenhänge; sie können sich im Verlauf ändern.`))
    // nothing of the runner's visible texts names CS+/CS-, a frequency or a phase
    const visible = [...Object.keys(runner), ...Object.values(runner), ...Object.keys(instructions), ...Object.values(instructions)]
    for (const text of visible) {
        assert.doesNotMatch(text, /CS[+−-]|75\s?%|25\s?%|Erwerb|Acquisition|Outcome|Löschung|Extinktion|extinction/, text)
    }
    // the drafted initial-estimate screen promises no star
    assert.match(runner["First, give your expectation for each of the two shapes once, before you have seen an outcome. No outcome is shown for these two estimates."], /kein Ergebnis gezeigt/)
    // lower-case du, never Sie
    for (const value of Object.values(runner)) assert.doesNotMatch(value, /\b(Sie|Ihre?)\b/, value)
})

test("no heading, figure title, card, band, legend or hero label names heart rate, a reflex, fear or physiological conditioning as measured", () => {
    const forbidden = /Herz|heart|Reflex|reflex|Angst|fear|physiolog/i
    const presenterSource = source("src/lib/tasks/classicalExpectancyPresenter.ts")
    const labelKeys = [...presenterSource.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => match[1])
    assert.ok(labelKeys.length > 40)
    const keys = [
        ...labelKeys.map((key) => `${PRESENTER}.labels.${key}`),
        `${PRESENTER}.axes.ceExpectancy`,
        `${PRESENTER}.emptyStates.classical_expectancy`,
        `${PRESENTER}.smallGroupNotes.classical_expectancy`,
        `${PRESENTER}.annotations.classical_expectancy_curveEmpty`,
        `${PRESENTER}.annotations.classical_expectancy_curveSingle`,
        `${PRESENTER}.annotations.classical_expectancy_curveSmall`,
        `${PRESENTER}.annotations.classical_expectancy_direction`,
        `${PRESENTER}.supplementaryDescriptions.classical_expectancy_late`,
        `${PRESENTER}.supplementaryDescriptions.classical_expectancy_initial`,
        `${PRESENTER}.levelCountsDescriptions.classical_expectancy`,
        "pages.instructorSession.projector.taskPanel.classical_expectancy",
        "pages.result.resultCard.heldClassicalExpectancyInterrupted",
        "pages.result.classComparison.taskCaptions.classical_expectancy",
        "tasks.meta.classical_expectancy.displayName",
        "tasks.meta.classical_expectancy.instructorName",
        "tasks.meta.classical_expectancy.distribution.label",
        "tasks.library.classical_expectancy.principle"
    ]
    for (const messages of [en, de]) {
        for (const key of keys) assert.doesNotMatch(lookup(messages, key), forbidden, key)
    }
    // the result view's and the projector panel's own texts
    const summary = getRuntimeReplacementTable("de", "classical_expectancy", "summary").exact
    for (const [english, german] of Object.entries(summary)) {
        assert.doesNotMatch(english, forbidden, english)
        assert.doesNotMatch(german, forbidden, german)
    }
    // the only mention is the Lehrhinweis's negation
    assert.match(lookup(de, "tasks.library.classical_expectancy.resultHint"), /Körperreaktionen oder Reflexe gehörten nicht zur Aufgabe/)
})

test("numbers and units never break apart in the task's own files and texts", () => {
    for (const file of ["src/lib/tasks/classical_expectancy.tsx", "src/lib/tasks/classicalExpectancyPresenter.ts"]) {
        const text = source(file)
        // the visible strings: JSX text and string literals (comments may say "3-s")
        const strings = [...text.matchAll(/"([^"\n]*)"|>([^<>{}\n]+)</g)].map((match) => match[1] ?? match[2]).filter(Boolean)
        for (const value of strings) assert.doesNotMatch(value.replace(/&nbsp;/g, NB), BREAKABLE_UNIT, `${file}: ${value}`)
    }
    const tables = (["instructions", "runner", "summary"] as const).map((section) => getRuntimeReplacementTable("de", "classical_expectancy", section).exact)
    for (const table of tables) {
        for (const [english, german] of Object.entries(table)) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
        }
    }
    for (const messages of [en, de]) {
        for (const key of ["tasks.library.classical_expectancy.studentAction", "tasks.library.classical_expectancy.lectureHallFit", "tasks.library.classical_expectancy.teachingNote", `${PRESENTER}.labels.ceMissingMain`, `${PRESENTER}.labels.ceTimingFaults`, `${PRESENTER}.methodsDescriptions.classical_expectancy`]) {
            assert.doesNotMatch(lookup(messages, key), BREAKABLE_UNIT, key)
        }
    }
})

test("the wishes: classical_conditioning built in v0.18.5 with the open parts named; the physiological wish left the list in v0.29", () => {
    const built = FEATURE_REQUESTS.find((entry) => entry.id === "classical_conditioning")
    assert.equal(built?.status, "built")
    assert.equal(built?.builtIn, "v0.18.5")
    assert.equal(built?.taskName, "classical_expectancy")
    assert.match(built!.buildNote!.en, /physiological conditioning, the evaluation of the outcome, tests of inhibition and a group with a truly uncontingent outcome stay open/)
    assert.match(built!.buildNote!.de, /bleiben offen/)
    // v0.18.16 listed physiological conditioning as a wish of its own, not
    // planned; v0.29 removed it from the list on the owner's word
    // (tests/featureRequests.test.ts)
    assert.equal(FEATURE_REQUESTS.find((entry) => entry.id === "physiological_classical_conditioning"), undefined)
})
