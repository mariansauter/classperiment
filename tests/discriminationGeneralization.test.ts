import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { captureStage } from "../src/lib/tasks/stageGuard"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { windowMinimumFor } from "../src/lib/taskRoom"
import { DG_CS_PLUS_SIZES, DG_DIAMETERS, DG_GEOMETRY, DG_MATERIAL_VERSIONS, DG_STAGE, DG_STRUCTURE, DG_THRESHOLDS, DG_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import {
    buildDgRun,
    computeDiscriminationGeneralizationSummary,
    decodeDgTrials,
    dgAssignmentFrom,
    dgCauseAfterHidden,
    dgClearRun,
    dgCompletedLearning,
    dgContingencyWording,
    dgCriterion,
    dgDistanceOf,
    dgEndsMonotoneRun,
    dgIsRepeat,
    dgLearnerCurve,
    dgLoadRun,
    dgNonLearnerCurve,
    dgPhysicalAtDistance,
    dgPhysicalValue,
    dgRatingChar,
    dgRunStorageKey,
    dgSectionMeans,
    dgTrainingOutcome,
    dgTransferContrast,
    dgTrialDeviationMs,
    dgViewportLabel,
    dgWindowChange,
    dgWriteRun,
    dgZoomChange,
    DG_BLUR_TO_HIDDEN_MS,
    DG_RUN_STORAGE_PREFIX,
    DG_TEST_CONSTRAINTS,
    DG_TRAINING_CONSTRAINTS,
    encodeDgTestTrial,
    encodeDgTrainingTrial,
    reconcileSimulatedDiscriminationGeneralizationSummary,
    type DgCsPlusSize,
    type DgEndRecord,
    type DgRecord,
    type DgRunStore,
    type DgSummary,
    type DgTrialRecord
} from "../src/lib/tasks/discriminationGeneralizationLogic"
import { dgCircleGeometry, dgMaterialVersion, dgPracticeSquareGeometry } from "../src/lib/tasks/discriminationGeneralizationMaterials"
import { discriminationGeneralizationAnnotations } from "../src/lib/tasks/discriminationGeneralizationPresenter"

// --- helpers ----------------------------------------------------------------------------------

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
const NB = "\u00a0"
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// a rating per trial: a value 0-100, null (no choice in time) or "technical"
type Rate = (phase: "training" | "test", position: number, physical: number, distance: number) => number | null | "technical"

function trial(phase: "practice" | "training" | "test", position: number, physical: number | null, csPlusSize: DgCsPlusSize, rating: number | null | "technical", outcome: "star" | "none" | null): DgTrialRecord {
    const technical = rating === "technical"
    return {
        kind: "trial",
        phase,
        isPractice: phase === "practice",
        position,
        section: phase === "practice" ? 0 : Math.floor((position - 1) / (phase === "training" ? 8 : 7)) + 1,
        physical,
        diameterPx: physical === null ? null : DG_DIAMETERS[physical],
        distance: physical === null ? null : dgDistanceOf(physical, csPlusSize),
        outcome,
        result: technical ? "technical" : rating === null ? "missing" : "answer",
        rating: technical ? null : rating,
        rtMs: technical || rating === null ? null : 900 + position,
        inputMode: technical || rating === null ? null : "pointer",
        laterPresses: 0,
        earlyPresses: 0,
        measured: technical ? null : { fixation: 301, cue: 499, rating: phase === "test" ? 900 : 3004, outcome: 700, blank: 300 },
        timingFaults: [],
        deviationMs: technical ? null : 4,
        technicalReason: technical ? "hidden" : null
    }
}

function endRecord(seed: number, csPlusSize: DgCsPlusSize, overrides: Partial<DgEndRecord> = {}): DgEndRecord {
    const prepared = buildDgRun(seed)
    return {
        kind: "end",
        materialVersion: DG_MATERIAL_VERSIONS.en,
        uiLanguage: "en",
        csPlusSize,
        seed,
        training: prepared.training,
        test: prepared.test,
        skipped: false,
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptPhase: null,
        interruptReason: null,
        interruptTrial: null,
        repeat: false,
        reloadRestart: false,
        durationSec: 280,
        viewport: "1280x720@1",
        ...overrides
    }
}

// a learner: 100 after the circle with the star, 0 after the other one; the
// test follows `curve` (the rating at each distance, four times)
const LEARNER_TRAINING: Rate = (phase, _position, _physical, distance) => (distance === 0 ? 100 : 0)
function curveRate(curve: number[]): Rate {
    return (phase, position, physical, distance) => (phase === "training" ? LEARNER_TRAINING(phase, position, physical, distance) : curve[distance])
}

function run(rate: Rate, options: { seed?: number; csPlusSize?: DgCsPlusSize; trainingShown?: number; testShown?: number; end?: Partial<DgEndRecord> } = {}): DgRecord[] {
    const seed = options.seed ?? 11
    const csPlusSize = options.csPlusSize ?? "small"
    const prepared = buildDgRun(seed)
    const records: DgRecord[] = prepared.practice.map((outcome, index) => trial("practice", index + 1, null, csPlusSize, 50, outcome))
    prepared.training.flat().slice(0, options.trainingShown ?? 32).forEach((physical, index) => {
        records.push(trial("training", index + 1, physical, csPlusSize, rate("training", index + 1, physical, dgDistanceOf(physical, csPlusSize)), dgTrainingOutcome(physical, csPlusSize)))
    })
    prepared.test.flat().slice(0, options.testShown ?? 28).forEach((physical, index) => {
        records.push(trial("test", index + 1, physical, csPlusSize, rate("test", index + 1, physical, dgDistanceOf(physical, csPlusSize)), null))
    })
    records.push(endRecord(seed, csPlusSize, options.end))
    return records
}

const summaryOf = (records: DgRecord[]): Record<string, unknown> => computeDiscriminationGeneralizationSummary(records) as unknown as Record<string, unknown>
const GRADIENT = [100, 80, 70, 50, 30, 20, 0]

// --- material and geometry ---------------------------------------------------------------------

test("the material: seven outer diameters 40-130 px, a 3-px stroke, one centre, a 200-px box; the 80-px practice square", () => {
    assert.deepEqual([...DG_DIAMETERS], [40, 55, 70, 85, 100, 115, 130])
    assert.equal(DG_GEOMETRY.STROKE_PX, 3)
    assert.ok(DG_GEOMETRY.BOX_PX >= 180)
    DG_DIAMETERS.forEach((diameter, physical) => {
        const circle = dgCircleGeometry(physical)!
        assert.equal(circle.diameterPx, diameter)
        // the stroke's outer edge lies at half the outer diameter
        assert.equal(circle.radiusPx + circle.strokePx / 2, diameter / 2)
        assert.equal(circle.centrePx, DG_GEOMETRY.BOX_PX / 2)
        assert.ok(circle.radiusPx + circle.strokePx / 2 <= DG_GEOMETRY.BOX_PX / 2)
    })
    assert.equal(dgCircleGeometry(7), null)
    const square = dgPracticeSquareGeometry()
    assert.equal(square.outerPx, 80)
    assert.equal(square.offsetPx - square.strokePx / 2, (DG_GEOMETRY.BOX_PX - 80) / 2)
    assert.equal(square.sidePx + square.strokePx, 80)
    assert.equal(dgMaterialVersion("de"), "generalization-circle-de-v1")
    assert.equal(dgMaterialVersion("en"), "generalization-circle-en-v1")
    assert.equal(dgMaterialVersion("fr"), "generalization-circle-en-v1")
})

// --- the plan ----------------------------------------------------------------------------------

test("the plan over 3,000 seeds: practice star then none; 32 learning trials 4 x (4 + 4) of 40 and 130 px, at most 3 equal in a row across the sections; 28 test questions, 4 permutations, no repeat across a boundary, no sorted run of four", () => {
    for (let seed = 1; seed <= 3000; seed++) {
        const run = buildDgRun(seed)
        assert.deepEqual(run.practice, ["star", "none"])
        assert.equal(run.training.length, 4)
        for (const section of run.training) {
            assert.equal(section.length, 8)
            assert.equal(section.filter((physical) => physical === 0).length, 4)
            assert.equal(section.filter((physical) => physical === 6).length, 4)
        }
        const training = run.training.flat()
        assert.equal(training.length, 32)
        assert.ok(longestRun(training, (physical) => physical) <= DG_STRUCTURE.MAX_SIZE_RUN, `seed ${seed}`)
        assert.ok(satisfiesConstraints(training, DG_TRAINING_CONSTRAINTS))
        assert.equal(run.test.length, 4)
        for (const section of run.test) assert.deepEqual([...section].sort(), [0, 1, 2, 3, 4, 5, 6])
        const testOrder = run.test.flat()
        assert.equal(testOrder.length, 28)
        for (let index = 1; index < testOrder.length; index++) assert.notEqual(testOrder[index], testOrder[index - 1], `seed ${seed}`)
        for (let index = 3; index < testOrder.length; index++) {
            assert.ok(!dgEndsMonotoneRun(testOrder.slice(0, index), testOrder[index]), `seed ${seed} at ${index}`)
        }
        assert.ok(satisfiesConstraints(testOrder, DG_TEST_CONSTRAINTS))
        // the five sizes in between never appear in the learning phase
        assert.ok(training.every((physical) => physical === 0 || physical === 6))
    }
    // the same seed gives the same run
    assert.deepEqual(buildDgRun(42), buildDgRun(42))
    assert.notDeepEqual(buildDgRun(42).test, buildDgRun(43).test)
    // the monotone rule: runs of three are fine, of four not (rising or falling)
    assert.equal(dgEndsMonotoneRun([1, 2], 3), false)
    assert.equal(dgEndsMonotoneRun([1, 2, 3], 4), true)
    assert.equal(dgEndsMonotoneRun([6, 4, 2], 0), true)
    assert.equal(dgEndsMonotoneRun([1, 3, 2], 5), false)
})

test("the distances: 0 is the own circle with the star, the large CS+ mirrors the order (115 px = 1, 55 px = 5), 85 px is always 3; the outcomes are 16/16 and 0/16", () => {
    assert.equal(dgDistanceOf(5, "large"), 1)
    assert.equal(dgDistanceOf(1, "large"), 5)
    assert.equal(dgDistanceOf(5, "small"), 5)
    assert.equal(dgDistanceOf(1, "small"), 1)
    for (const size of DG_CS_PLUS_SIZES) {
        assert.equal(dgDistanceOf(3, size), 3)
        for (let distance = 0; distance < 7; distance++) assert.equal(dgDistanceOf(dgPhysicalAtDistance(distance, size), size), distance)
    }
    assert.equal(dgTrainingOutcome(0, "small"), "star")
    assert.equal(dgTrainingOutcome(6, "small"), "none")
    assert.equal(dgTrainingOutcome(0, "large"), "none")
    assert.equal(dgTrainingOutcome(6, "large"), "star")
    for (const size of DG_CS_PLUS_SIZES) {
        const training = buildDgRun(9).training.flat()
        const stars = training.filter((physical) => dgTrainingOutcome(physical, size) === "star")
        assert.equal(stars.length, 16)
        assert.ok(stars.every((physical) => dgDistanceOf(physical, size) === 0))
    }
    // the assignment: the server's level, else a draw
    assert.deepEqual(dgAssignmentFrom({ csPlusSize: "large" }), { csPlusSize: "large" })
    assert.ok(DG_CS_PLUS_SIZES.includes(dgAssignmentFrom({ csPlusSize: "huge" }, seededRandom(3)).csPlusSize))
})

// --- scoring -----------------------------------------------------------------------------------

test("the learning criterion: 80/10 with 4/4 valid reached, 60/10 not reached, only 2 valid ratings after the circle with the star not determinable; 70/30 reached", () => {
    const late = (plus: Array<number | null>, minus: Array<number | null>) => [
        ...plus.map((rating) => ({ outcome: "star" as const, result: rating === null ? "missing" as const : "answer" as const, rating })),
        ...minus.map((rating) => ({ outcome: "none" as const, result: rating === null ? "missing" as const : "answer" as const, rating }))
    ]
    assert.equal(dgCriterion(late([80, 80, 80, 80], [10, 10, 10, 10])).status, "reached")
    assert.equal(dgCriterion(late([60, 60, 60, 60], [10, 10, 10, 10])).status, "notReached")
    assert.equal(dgCriterion(late([90, 90, null, null], [10, 10, 10, 10])).status, "undeterminable")
    assert.equal(dgCriterion(late([70, 70, 70, null], [30, 30, 30, 30])).status, "reached")
    assert.equal(dgCriterion(late([70, 70, 70, 70], [40, 30, 30, 30])).status, "notReached")
    // the whole run: the criterion reads the last 8 learning trials only
    const early = summaryOf(run((phase, position, physical, distance) => (phase === "training" ? (position <= 24 ? 50 : distance === 0 ? 80 : 10) : 50)))
    assert.equal(early.criterionStatus, "reached")
    assert.equal(early.lateCsPlusMean, 80)
    assert.equal(early.lateCsMinusMean, 10)
    assert.equal(early.lateValid, "4|4")
    // every rating after the circle with the star in the last 8 learning
    // trials missing: a complete learning phase whose status cannot be
    // determined; it counts among the completed learning phases and, with a
    // complete test curve, in the separate curve
    const missing = summaryOf(run((phase, position, physical, distance) => (phase === "training" ? (position > 24 && distance === 0 ? null : distance === 0 ? 90 : 0) : 50)))
    assert.equal(missing.trainingComplete, true)
    assert.equal(missing.missingTraining, 4)
    assert.equal(missing.lateValid, "0|4")
    assert.equal(missing.criterionStatus, "undeterminable")
    assert.equal(missing.lateCsPlusMean, null)
    assert.equal(missing.lateCsMinusMean, 0)
    assert.equal(missing.qualityExclude, false)
    assert.ok(dgCompletedLearning(missing))
    assert.ok(dgNonLearnerCurve(missing))
    assert.ok(!dgLearnerCurve(missing))
    // the test string holds the whole prepared sequence of 28 questions
    assert.equal(decodeDgTrials(missing.trialsTest).length, 28)
})

test("the transfer contrast: near 80/70, far 30/20 gives +50 points; a reversed gradient stays negative; < 3 valid at a distance: no complete curve, no headline", () => {
    assert.deepEqual(dgTransferContrast([100, 80, 70, 50, 30, 20, 0]), { near: 75, far: 25, contrast: 50 })
    const summary = summaryOf(run(curveRate(GRADIENT)))
    assert.equal(summary.curveComplete, true)
    assert.equal(summary.criterionStatus, "reached")
    assert.deepEqual([summary.d0, summary.d1, summary.d2, summary.d3, summary.d4, summary.d5, summary.d6], GRADIENT)
    assert.equal(summary.nearMean, 75)
    assert.equal(summary.farMean, 25)
    assert.equal(summary.transferContrast, 50)
    assert.equal(summary.validByDistance, "4|4|4|4|4|4|4")
    assert.equal(taskDefinitions.discrimination_generalization.distribution.getValue(summary), 50)
    const reversed = summaryOf(run(curveRate([100, 20, 30, 50, 70, 80, 0])))
    assert.equal(reversed.transferContrast, -50)
    assert.equal(taskDefinitions.discrimination_generalization.distribution.getValue(reversed), -50)
    // two of four ratings at distance 2: no value there, no complete curve
    let seen = 0
    const sparse = summaryOf(run((phase, position, physical, distance) => {
        if (phase === "training") return distance === 0 ? 100 : 0
        if (distance === 2 && seen++ < 2) return null
        return GRADIENT[distance]
    }))
    assert.equal(sparse.d2, null)
    assert.equal(sparse.curveComplete, false)
    assert.equal(sparse.transferContrast, null)
    assert.equal(sparse.nearMean, null)
    assert.equal(sparse.validByDistance, "4|4|2|4|4|4|4")
    assert.equal(taskDefinitions.discrimination_generalization.distribution.getValue(sparse), null)
    // three of four are enough
    let one = 0
    const three = summaryOf(run((phase, position, physical, distance) => {
        if (phase === "training") return distance === 0 ? 100 : 0
        if (distance === 1 && one++ < 1) return null
        return GRADIENT[distance]
    }))
    assert.equal(three.curveComplete, true)
    assert.equal(three.missingTest, 1)
    assert.equal(three.d1, 80)
    assert.equal(three.validByDistance, "4|3|4|4|4|4|4")
})

test("a missing rating is missing, never 0: it is left out of the means and counted", () => {
    // the first rating after the circle without the star in the last 8 learning
    // trials and the first test rating at distance 6 missing
    let lateMissing = 0
    let testMissing = 0
    const summary = summaryOf(run((phase, position, physical, distance) => {
        if (phase === "training") {
            if (position > 24 && distance === 6 && lateMissing++ === 0) return null
            return distance === 0 ? 90 : 20
        }
        if (distance === 6 && testMissing++ === 0) return null
        return GRADIENT[distance]
    }))
    assert.equal(summary.missingTraining, 1)
    assert.equal(summary.lateValid, "4|3")
    assert.equal(summary.criterionStatus, "reached")
    assert.equal(summary.missingTest, 1)
    // the CS− mean of the valid ratings only (20), never pulled towards 0
    assert.equal(summary.lateCsMinusMean, 20)
    assert.equal(summary.d6, 0)
    const decoded = decodeDgTrials(summary.trialsTest).filter((entry) => entry.state === "missing")
    assert.equal(decoded.length, 1)
    assert.equal(decoded[0].rating, null)
})

test("skipped, ended, interrupted and repeated runs: the quality rule and the share of completed learning phases", () => {
    const skipped = summaryOf(run(LEARNER_TRAINING, { trainingShown: 0, testShown: 0, end: { skipped: true, abortPhase: "start" } }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.qualityExclude, true)
    assert.equal(skipped.trainingComplete, false)
    assert.equal(skipped.criterionStatus, null)
    assert.equal(skipped.abortPhase, "start")
    assert.equal(decodeDgTrials(skipped.trialsTraining).filter((entry) => entry.state === "notShown").length, 32)
    // ended in the learning phase: out of every figure
    const endedEarly = summaryOf(run(LEARNER_TRAINING, { trainingShown: 10, testShown: 0, end: { aborted: true, abortPhase: "training" } }))
    assert.equal(endedEarly.qualityExclude, true)
    assert.equal(endedEarly.criterionStatus, null)
    // interrupted in the learning phase: the trial on screen technical, out of every figure
    const interruptedTraining = summaryOf(run((phase, position, physical, distance) => (position === 12 ? "technical" : LEARNER_TRAINING(phase, position, physical, distance)), { trainingShown: 12, testShown: 0, end: { interrupted: true, interruptPhase: "training", interruptReason: "blur", interruptTrial: 12 } }))
    assert.equal(interruptedTraining.qualityExclude, true)
    assert.equal(interruptedTraining.studyInterrupted, true)
    assert.equal(interruptedTraining.interruptReason, "blur")
    assert.equal(decodeDgTrials(interruptedTraining.trialsTraining)[11].state, "technical")
    // interrupted in the test: the learning status counts, no curve, not excluded
    const interruptedTest = summaryOf(run((phase, position, physical, distance) => (phase === "test" && position === 9 ? "technical" : curveRate(GRADIENT)(phase, position, physical, distance)), { testShown: 9, end: { interrupted: true, interruptPhase: "test", interruptReason: "zoom", interruptTrial: 9 } }))
    assert.equal(interruptedTest.qualityExclude, false)
    assert.equal(interruptedTest.trainingComplete, true)
    assert.equal(interruptedTest.testComplete, false)
    assert.equal(interruptedTest.criterionStatus, "reached")
    assert.equal(interruptedTest.curveComplete, false)
    assert.equal(interruptedTest.d0, null)
    assert.ok(dgCompletedLearning(interruptedTest))
    assert.ok(!dgLearnerCurve(interruptedTest))
    // ended (skipped) before the test: the same
    const endedBeforeTest = summaryOf(run(LEARNER_TRAINING, { testShown: 0, end: { aborted: true, abortPhase: "transition" } }))
    assert.equal(endedBeforeTest.qualityExclude, false)
    assert.equal(endedBeforeTest.criterionStatus, "reached")
    assert.equal(endedBeforeTest.testComplete, false)
    // a repeat: excluded, whatever it holds
    const repeat = summaryOf(run(curveRate(GRADIENT), { end: { repeat: true, reloadRestart: true } }))
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.curveComplete, true)
    assert.equal(taskDefinitions.discrimination_generalization.distribution.getValue(repeat), null)
    // the platform's rules never remove a run
    for (const summary of [skipped, endedEarly, interruptedTraining, interruptedTest, repeat]) {
        assert.equal(summary.suspectCount, 0)
        assert.equal(summary.timeoutRate, 0)
    }
    // the personal result names the contingencies as shown ("For you ... 16
    // of 16 times") only after a complete learning phase; a skipped run or
    // one ended or interrupted in the learning phase gets the planned design
    assert.equal(dgContingencyWording(skipped), "planned")
    assert.equal(dgContingencyWording(endedEarly), "planned")
    assert.equal(dgContingencyWording(interruptedTraining), "planned")
    assert.equal(dgContingencyWording(interruptedTest), "shown")
    assert.equal(dgContingencyWording(endedBeforeTest), "shown")
    assert.equal(dgContingencyWording(repeat), "shown")
    assert.equal(dgContingencyWording({ csPlusSize: null, trainingComplete: true }), null)
    const view = source("src/lib/tasks/discrimination_generalization.tsx")
    assert.match(view, /const contingency = dgContingencyWording\(summary\)/)
    assert.match(view, /contingency === "shown"\s*\?\s*\(cs === "small"\s*\?\s*<span>In the learning phase only two sizes appeared\. For you/)
})

test("the trial strings: every prepared trial, decoded back; the worst case keeps the server's limits (≤ 50 keys, ≤ 400 characters, ≤ 16 KB)", () => {
    assert.equal(dgRatingChar(0), "0")
    assert.equal(dgRatingChar(90), "9")
    assert.equal(dgRatingChar(100), "A")
    assert.equal(encodeDgTrainingTrial(6, "small", { result: "answer", rating: 80, rtMs: 1234.4, laterPresses: 2 }), "66n81234+2")
    assert.equal(encodeDgTrainingTrial(0, "small", { result: "missing", rating: null, rtMs: null, laterPresses: 0 }), "00s-")
    assert.equal(encodeDgTrainingTrial(0, "large", null), "06n.")
    assert.equal(encodeDgTestTrial(4, "large", { result: "answer", rating: 100, rtMs: 1520 }), "42A1520")
    assert.equal(encodeDgTestTrial(1, "small", { result: "technical", rating: null, rtMs: null }), "11x")
    assert.deepEqual(decodeDgTrials("66n81234+2|qs5900|42A1520|33-"), [
        { physical: 6, distance: 6, outcome: "none", state: "answer", rating: 80, rtMs: 1234, laterPresses: 2 },
        { physical: null, distance: null, outcome: "star", state: "answer", rating: 50, rtMs: 900, laterPresses: 0 },
        { physical: 4, distance: 2, outcome: null, state: "answer", rating: 100, rtMs: 1520, laterPresses: 0 },
        { physical: 3, distance: 3, outcome: null, state: "missing", rating: null, rtMs: null, laterPresses: 0 }
    ])
    const summary = summaryOf(run(curveRate(GRADIENT), { csPlusSize: "large" }))
    const training = decodeDgTrials(summary.trialsTraining)
    const prepared = buildDgRun(11)
    assert.equal(training.length, 32)
    training.forEach((entry, index) => {
        assert.equal(entry.physical, prepared.training.flat()[index])
        assert.equal(entry.distance, dgDistanceOf(entry.physical as number, "large"))
        assert.equal(entry.outcome, entry.distance === 0 ? "star" : "none")
    })
    assert.equal(decodeDgTrials(summary.trialsTest).length, 28)
    assert.equal(decodeDgTrials(summary.trialsPractice).length, 2)
    // the worst case: the longest times, 9 further presses on every learning trial
    const worst = computeDiscriminationGeneralizationSummary(run(curveRate(GRADIENT)).map((record) => (record.kind === "trial"
        ? { ...record, rtMs: record.rtMs === null ? null : 9999, laterPresses: record.phase === "test" ? 0 : 9 }
        : { ...record, viewport: "99999x99999@10.25", uiLanguage: "en" }))) as unknown as Record<string, unknown>
    const keys = Object.keys(worst)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.ok((worst.trialsTraining as string).length > 300)
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "discrimination_generalization", taskVersion: "1.0", summary: worst,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 60, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    // the learning course from the string: section means from at least 3 of 4 ratings
    const course = dgSectionMeans(summary)
    assert.deepEqual(course.plus, [100, 100, 100, 100])
    assert.deepEqual(course.minus, [0, 0, 0, 0])
    assert.equal(dgPhysicalValue(summary, 6), GRADIENT[0])
    assert.equal(dgPhysicalValue(summary, 0), GRADIENT[6])
})

test("the run kept in the tab: the same seed after a reload, a restart once the learning phase began, keyed by the session run; /try is never a repeat", () => {
    const entries = new Map<string, string>()
    const store: DgRunStore = {
        getItem: (key) => entries.get(key) ?? null,
        setItem: (key, value) => void entries.set(key, value),
        removeItem: (key) => void entries.delete(key),
        key: (index) => [...entries.keys()][index] ?? null,
        get length() {
            return entries.size
        }
    }
    const session = { kind: "session" as const, sessionCode: "ABCD", runId: "r1" }
    const key = dgRunStorageKey(session, "/en/task")
    assert.equal(key, `${DG_RUN_STORAGE_PREFIX}session:ABCD:r1`)
    assert.equal(dgRunStorageKey({ ...session, testLane: true }, "/x"), `${DG_RUN_STORAGE_PREFIX}session:ABCD:r1:test`)
    assert.equal(dgRunStorageKey({ kind: "try" }, "/en/try/x"), `${DG_RUN_STORAGE_PREFIX}path:/en/try/x`)
    const first = dgLoadRun(store, key, () => 777)
    assert.deepEqual(first, { seed: 777, reloadRestart: false })
    assert.deepEqual(dgLoadRun(store, key, () => 1), { seed: 777, reloadRestart: false })
    dgWriteRun(store, key, { seed: 777, started: true })
    assert.deepEqual(dgLoadRun(store, key, () => 1), { seed: 777, reloadRestart: true })
    // another run's entry goes when a new one is drawn
    dgLoadRun(store, dgRunStorageKey({ ...session, runId: "r2" }, "/"), () => 5)
    assert.equal(entries.has(key), false)
    dgClearRun(store, dgRunStorageKey({ ...session, runId: "r2" }, "/"))
    assert.equal(entries.size, 0)
    assert.equal(dgIsRepeat(session, false, true), true)
    assert.equal(dgIsRepeat(session, true, false), true)
    assert.equal(dgIsRepeat(session, false, false), false)
    assert.equal(dgIsRepeat({ kind: "try" }, true, true), false)
})

test("the window: the viewport label, a zoom change between the phases, a window change while the end dialog was open; the blur-then-hidden cause", () => {
    const start = captureStage({ innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1.25, visualViewport: { scale: 1 } }, { orientation: "landscape-primary", stage: { left: 300, width: 640, height: 400 } })
    assert.equal(dgViewportLabel(start), "1280x720@1.25")
    assert.equal(dgZoomChange(start, captureStage({ innerWidth: 1000, innerHeight: 600, devicePixelRatio: 1.25 })), null)
    assert.equal(dgZoomChange(start, captureStage({ innerWidth: 1024, innerHeight: 576, devicePixelRatio: 1.5 })), "zoom")
    assert.equal(dgZoomChange(start, captureStage({ innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1.25, visualViewport: { scale: 1.4 } })), "pinch")
    // the stage's own position is not compared after the dialog (a scroll bar may have come)
    assert.equal(dgWindowChange(start, captureStage({ innerWidth: 1280, innerHeight: 700, devicePixelRatio: 1.25 }, { orientation: "landscape-primary", stage: { left: 292, width: 640, height: 400 } })), null)
    assert.equal(dgWindowChange(start, captureStage({ innerWidth: 1100, innerHeight: 720, devicePixelRatio: 1.25 }, { orientation: "landscape-primary" })), "width")
    assert.equal(dgWindowChange(start, captureStage({ innerWidth: 720, innerHeight: 1280, devicePixelRatio: 1.25 }, { orientation: "portrait-primary" })), "orientation")
    assert.equal(dgCauseAfterHidden("blur", DG_BLUR_TO_HIDDEN_MS - 1), "hidden")
    assert.equal(dgCauseAfterHidden("blur", DG_BLUR_TO_HIDDEN_MS + 1), "blur")
    assert.equal(dgCauseAfterHidden("zoom", 10), "zoom")
    // the timing: the largest deviation of a planned phase (the test's rating only past its limit)
    assert.equal(dgTrialDeviationMs("training", { fixation: 317, cue: 500, rating: 3000, outcome: 690, blank: 300 }), 17)
    assert.equal(dgTrialDeviationMs("test", { fixation: 300, cue: 500, rating: 1500, blank: 300 }), 0)
    assert.equal(dgTrialDeviationMs("test", { fixation: 300, cue: 500, rating: 4060, blank: 300 }), 60)
    assert.equal(dgTrialDeviationMs("test", null), null)
})

// --- the class view --------------------------------------------------------------------------

function classOf(): Array<Record<string, unknown>> {
    const people: Array<Record<string, unknown>> = []
    // six learners with the small, four with the large circle with the star
    for (let index = 0; index < 10; index++) {
        const shift = (index % 3) * 10
        people.push(summaryOf(run(curveRate([100, 80 - shift, 70 - shift, 50, 30, 20, 0]), { seed: 100 + index, csPlusSize: index < 6 ? "small" : "large" })))
    }
    // a non-learner with a complete curve, one not determinable with a complete curve
    people.push(summaryOf(run((phase, position, physical, distance) => (phase === "training" ? 50 : 50), { seed: 300 })))
    people.push(summaryOf(run((phase, position, physical, distance) => (phase === "training" ? (position > 24 && distance === 0 ? null : distance === 0 ? 90 : 0) : GRADIENT[distance]), { seed: 301 })))
    return people
}

test("the presenter: the headline over the learners with a complete curve, seven distance means with the trained endpoints marked, individual lines, the separate curve as the projector companion, the learning status", () => {
    const people = classOf()
    const presenter = buildInstructorPresenterData("discrimination_generalization", people) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 10)
    const contrasts = people.filter(dgLearnerCurve).map((summary) => summary.transferContrast as number)
    assert.ok(Math.abs(presenter.hero.metric!.mean - contrasts.reduce((a, b) => a + b, 0) / contrasts.length) < 1e-9)
    const plot = presenter.plot!
    assert.equal(plot.series.length, 7)
    assert.deepEqual(plot.series.map((item) => item.label), ["0", "1", "2", "3", "4", "5", "6"])
    assert.deepEqual(plot.series[0].marker, { shape: "square", fill: "open" })
    assert.deepEqual(plot.series[6].marker, { shape: "square", fill: "open" })
    assert.equal(plot.series[3].marker, undefined)
    assert.equal(plot.markerLegend?.labelKey, "pages.instructorSession.results.presenter.labels.dgTrainedLegend")
    assert.equal(plot.series[0].metric?.mean, 100)
    assert.equal(plot.series[6].metric?.mean, 0)
    assert.equal(plot.individuals?.length, 10)
    assert.equal(plot.titleKey, "pages.instructorSession.results.presenter.labels.dgMainTitle")
    // the separate curve: the two persons, as the companion
    const companion = presenter.supplementary!.find((item) => item.id === "nonLearners")!
    assert.equal(companion.count, 2)
    // it names its axis like the main figure (also on the projector, where it stands alone under it)
    assert.equal(plot.xAxisLabelKey, "pages.instructorSession.results.presenter.labels.dgDistanceAxis")
    assert.equal(companion.plot.xAxisLabelKey, plot.xAxisLabelKey)
    assert.equal(presenter.projectorCompanionId, "nonLearners")
    assert.ok(people.filter(dgNonLearnerCurve).length === 2)
    // the disclosures: by circle size (overlay per circle with the star) and the learning course
    const byDiameter = presenter.supplementary!.find((item) => item.id === "byDiameter")!
    assert.equal(byDiameter.plot.overlay, true)
    assert.equal(byDiameter.disclosure?.id, "more")
    assert.equal(byDiameter.plot.series.find((item) => item.id === "s0")?.metric?.mean, 100)
    assert.equal(byDiameter.plot.series.find((item) => item.id === "l0")?.metric?.mean, 0)
    assert.equal(byDiameter.plot.series.find((item) => item.id === "l6")?.metric?.mean, 100)
    const course = presenter.supplementary!.find((item) => item.id === "course")!
    assert.equal(course.count, 12)
    // the learning status table (three rows, so four projector columns): 10 reached, 1 not reached, 1 not determinable of 12 completed
    const counts = presenter.levelCounts!
    assert.deepEqual(counts.rows.map((row) => row.id), ["completed", "curve", "noCurve"])
    assert.deepEqual(counts.rows.find((row) => row.id === "completed")!.totals, [10, 1, 1])
    assert.deepEqual(counts.rows.find((row) => row.id === "curve")!.totals, [10, 1, 1])
    assert.deepEqual(counts.rows.find((row) => row.id === "noCurve")!.totals, [0, 0, 0])
    // the share card (Wilson) over the completed learning phases
    const share = presenter.cards.find((item) => item.id === "criterionShare")!
    assert.equal(share.metric?.count, 12)
    assert.ok(Math.abs(share.metric!.mean - (10 / 12) * 100) < 1e-6)
    // the sentences: both directions with n, the share with the undeterminable count
    const annotations = presenter.annotations ?? []
    assert.deepEqual(annotations.map((item) => item.id), ["direction", "criterion"])
    assert.deepEqual(annotations.find((item) => item.id === "direction")?.params, { small: 6, large: 4 })
    assert.deepEqual(annotations.find((item) => item.id === "criterion")?.params, { reached: 10, completed: 12, undeterminable: 1 })
    // the reasons: five short ones
    assert.deepEqual(presenter.mainResult?.reasons?.map((item) => [item.id, item.count]), [["repeat", 0], ["learning", 0], ["test", 0], ["curveIncomplete", 0], ["nonLearner", 2]])
    // the methods block counts the languages and both circles with the star
    const methods = presenter.methods!.rows
    assert.equal(methods.find((row) => row.id === "small")?.amount, 6 + 2)
    assert.equal(methods.find((row) => row.id === "english")?.amount, 12)
    // never published: the individual lines go
    const published = stripPresenterIndividuals(presenter) as InstructorPresenterSnapshot
    assert.equal(published.plot?.individuals, undefined)
})

test("the plot options are valid (Lane P validator) and the figure ids unique", () => {
    const definition = getPresenterDefinition("discrimination_generalization")!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const item of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(item.plot), [], item.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
})

test("the empty and small states: no complete curve, curves without a learner, everything excluded; one learner a single observation, 2-9 the small-group line", () => {
    const empty = (people: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData("discrimination_generalization", people, undefined, excluded) as InstructorPresenterSnapshot
    // the test ended for everyone: no complete curve
    const ended = [summaryOf(run(LEARNER_TRAINING, { testShown: 0, end: { aborted: true, abortPhase: "transition" } }))]
    const noCurve = empty(ended)
    assert.equal(noCurve.emptyKey, "pages.instructorSession.results.presenter.emptyStates.discrimination_generalization_noCurve")
    // the learning statistics stay: the share sentence and the table
    assert.ok(noCurve.annotations?.some((item) => item.id === "criterion"))
    assert.ok(noCurve.levelCounts)
    // a non-learner with a complete curve only: no learner yet, the separate curve stays
    const noLearner = empty([summaryOf(run(() => 50, { seed: 5 }))])
    assert.equal(noLearner.emptyKey, "pages.instructorSession.results.presenter.emptyStates.discrimination_generalization_noLearner")
    assert.equal(noLearner.supplementary?.find((item) => item.id === "nonLearners")?.count, 1)
    // every run left out
    const allExcluded = empty([], [summaryOf(run(LEARNER_TRAINING, { trainingShown: 3, testShown: 0, end: { aborted: true, abortPhase: "training" } }))])
    assert.equal(allExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.discrimination_generalization_allExcluded")
    // one learner: a single observation; three: the small-group line; ten: none
    const learner = (seed: number) => summaryOf(run(curveRate(GRADIENT), { seed }))
    const single = empty([learner(1)])
    assert.equal(single.singleObservation, true)
    assert.notEqual(single.smallGroup, true)
    const small = empty([learner(1), learner(2), learner(3)])
    assert.equal(small.smallGroup, true)
    assert.equal(small.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.discrimination_generalization")
    const ten = empty(Array.from({ length: 10 }, (_, index) => learner(index + 1)))
    assert.notEqual(ten.smallGroup, true)
    // the separate curve keeps its text while non-learners have no complete curve
    const keep = discriminationGeneralizationAnnotations([summaryOf(run(() => 50, { seed: 5, testShown: 4, end: { aborted: true, abortPhase: "test" } }))])
    assert.ok(keep.some((item) => item.id === "criterion"))
    const kept = empty([learner(1), summaryOf(run(() => 50, { seed: 5, testShown: 4, end: { aborted: true, abortPhase: "test" } }))])
    assert.equal(kept.supplementary?.find((item) => item.id === "nonLearners")?.count, 0)
    assert.equal(kept.supplementary?.find((item) => item.id === "nonLearners")?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.discrimination_generalization_noCurve")
})

test("a simulated class: fresh complete runs of the assigned circle, consistent criterion, curve and strings", () => {
    const seedSummary = summaryOf(run(curveRate(GRADIENT)))
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "discrimination_generalization", taskVersion: "1.0",
        summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 60, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    const random = seededRandom(77)
    const events = Array.from({ length: 40 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random, assignment: { csPlusSize: index % 2 === 0 ? "small" : "large" } }))
    let learners = 0
    events.forEach((event, index) => {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.csPlusSize, index % 2 === 0 ? "small" : "large")
        assert.equal(summary.trainingComplete, true)
        assert.equal(summary.qualityExclude, false)
        assert.equal(decodeDgTrials(summary.trialsTest).length, 28)
        if (dgLearnerCurve(summary)) {
            learners++
            // the contrast from the unrounded means; the two rounded means differ from it by rounding only
            assert.ok(Math.abs((summary.transferContrast as number) - ((summary.nearMean as number) - (summary.farMean as number))) <= 0.011)
        }
    })
    assert.ok(learners >= 25, `${learners}`)
    const presenter = buildInstructorPresenterData("discrimination_generalization", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 25)
    assert.ok(presenter.hero.metric!.mean > 0)
    const fresh = reconcileSimulatedDiscriminationGeneralizationSummary({ csPlusSize: "large" }, { uiLanguage: "de" }, seededRandom(5))
    assert.equal(fresh.materialVersion, "generalization-circle-de-v1")
    assert.equal(fresh.csPlusSize, "large")
})

// --- metadata, texts, duration -----------------------------------------------------------------

test("the task: experimental, the owner's names, held until the reveal, closing at the reveal, not ranked, csPlusSize in blocks of two, the stage", () => {
    const definition = taskDefinitions.discrimination_generalization
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Similar shapes, similar expectations")
    assert.equal(definition.instructorName, "Discrimination and generalization: judging similar circles")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "csPlusSize", levels: ["small", "large"] }] })
    assert.deepEqual(definition.minStage, { width: DG_STAGE.width, height: DG_STAGE.height, chrome: { ...DG_STAGE.chrome } })
    // a 320-px phone in portrait passes the room gate and the runner's own
    // check (the runner reclaims the task page's and the stage's padding,
    // the main column's 32 px stay), and the scale's six columns keep 44 px
    assert.deepEqual(windowMinimumFor(definition), { width: 320, height: DG_STAGE.height + DG_STAGE.chrome.height })
    assert.ok((DG_STAGE.width - 5 * 4) / 6 >= 44)
    assert.match(source("src/lib/tasks/discrimination_generalization.tsx"), /className="-mx-7 flex w-\[calc\(100%\+3\.5rem\)\] max-w-2xl flex-col items-center gap-4 sm:mx-0 sm:w-full"/)
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.equal(lookup(de, "tasks.meta.discrimination_generalization.displayName"), "Ähnliche Formen, ähnliche Erwartungen")
    assert.equal(lookup(de, "tasks.meta.discrimination_generalization.instructorName"), "Diskrimination und Generalisierung: ähnliche Kreise beurteilen")
    const library = taskLibraryInfo.discrimination_generalization
    assert.equal(library.categoryId, "learning_exec")
    assert.equal(library.discussionQuestions?.length, 3)
    // the spec's timing and thresholds
    assert.deepEqual([DG_TIMING.FIXATION_MS, DG_TIMING.CUE_ALONE_MS, DG_TIMING.TRAINING_RATING_MS, DG_TIMING.OUTCOME_MS, DG_TIMING.BLANK_MS, DG_TIMING.TEST_LIMIT_MS], [300, 500, 3000, 700, 300, 4000])
    assert.deepEqual([DG_STRUCTURE.PRACTICE_TRIALS, DG_STRUCTURE.TRAINING_TRIALS, DG_STRUCTURE.TEST_TRIALS, DG_STRUCTURE.LATE_TRIALS], [2, 32, 28, 8])
    assert.deepEqual([DG_THRESHOLDS.MIN_LATE_VALID, DG_THRESHOLDS.CS_PLUS_MIN, DG_THRESHOLDS.CS_MINUS_MAX, DG_THRESHOLDS.MIN_VALID_PER_DISTANCE, DG_THRESHOLDS.SMALL_GROUP_LIMIT], [3, 70, 30, 3, 10])
    // the specification's totals: training 153.6 s, practice 9.6 s, the test at most 142.8 s, 306 s in all
    const learningTrial = DG_TIMING.FIXATION_MS + DG_TIMING.CUE_ALONE_MS + DG_TIMING.TRAINING_RATING_MS + DG_TIMING.OUTCOME_MS + DG_TIMING.BLANK_MS
    const testTrial = DG_TIMING.FIXATION_MS + DG_TIMING.CUE_ALONE_MS + DG_TIMING.TEST_LIMIT_MS + DG_TIMING.BLANK_MS
    assert.equal(32 * learningTrial, 153_600)
    assert.equal(2 * learningTrial, 9_600)
    assert.equal(28 * testTrial, 142_800)
    assert.equal(34 * learningTrial + 28 * testTrial, 306_000)
})

test("the duration: the model follows the timing, the catalogue shows the specification's 4-6 min", () => {
    const screens = 8000 + 6000 + 8000 + 1500
    const learningTrial = DG_TIMING.FIXATION_MS + DG_TIMING.CUE_ALONE_MS + DG_TIMING.TRAINING_RATING_MS + DG_TIMING.OUTCOME_MS + DG_TIMING.BLANK_MS
    assert.equal(estimateTaskDurationMs("discrimination_generalization", undefined, "limit"), screens + 34 * learningTrial + 28 * (DG_TIMING.FIXATION_MS + DG_TIMING.CUE_ALONE_MS + DG_TIMING.TEST_LIMIT_MS + DG_TIMING.BLANK_MS))
    assert.equal(estimateTaskDurationMs("discrimination_generalization"), screens + 34 * learningTrial + 28 * (DG_TIMING.FIXATION_MS + DG_TIMING.CUE_ALONE_MS + 1500 + DG_TIMING.BLANK_MS))
    assert.deepEqual(getTaskDurationRange("discrimination_generalization"), { min: 4, max: 6 })
})

test("the German texts follow the specification (lower-case du); the student copy before the end of the test names neither the phenomena nor CS+ / CS−", () => {
    const runner = getRuntimeReplacementTable("de", "discrimination_generalization", "runner")
    const instructions = getRuntimeReplacementTable("de", "discrimination_generalization", "instructions")
    const summary = getRuntimeReplacementTable("de", "discrimination_generalization", "summary")
    assert.equal(applyRuntimeReplacements("Similar shapes, similar expectations", instructions), "Ähnliche Formen, ähnliche Erwartungen")
    assert.equal(applyRuntimeReplacements("Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.", instructions), "Beobachte, was nach den Kreisen geschieht. Schätze bei jedem Kreis, wie wahrscheinlich danach ein Stern erscheint. Du lernst die Zusammenhänge durch die Ereignisse auf dem Bildschirm. Die Ereignisse hängen nicht von deiner Antwort ab.")
    assert.equal(applyRuntimeReplacements("How likely is a star to appear now?", runner), "Wie wahrscheinlich erscheint gleich ein Stern?")
    assert.equal(applyRuntimeReplacements("How likely would a star be with this circle?", runner), "Wie wahrscheinlich wäre bei diesem Kreis ein Stern?")
    assert.equal(applyRuntimeReplacements("Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.", runner), "Jetzt siehst du bekannte und neue Kreisgrößen. Schätze, wie wahrscheinlich ein Stern zu dieser Größe wäre. Du bekommst dabei keine Rückmeldung über das Ereignis.")
    assert.equal(applyRuntimeReplacements("Try the procedure", runner), "Ablauf ausprobieren")
    assert.equal(applyRuntimeReplacements("Start the learning phase", runner), "Lernphase starten")
    assert.equal(applyRuntimeReplacements("Start the test", runner), "Test starten")
    assert.equal(applyRuntimeReplacements("Skip task", runner), "Aufgabe überspringen")
    assert.equal(applyRuntimeReplacements("Star appeared", runner), "Stern erschienen")
    assert.equal(applyRuntimeReplacements("No star", runner), "Kein Stern")
    assert.equal(applyRuntimeReplacements(`0${NB}% – certainly no star`, runner), `0${NB}% – sicher kein Stern`)
    assert.equal(applyRuntimeReplacements(`100${NB}% – certainly a star`, runner), `100${NB}% – sicher ein Stern`)
    assert.equal(["Comparison ", "1", " of 28"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Vergleich 1 von 28")
    assert.equal(["Trial ", "5", " of 32"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Durchgang 5 von 32")
    // the instruction line names the test as its own part
    assert.equal(applyRuntimeReplacements("2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons", instructions), "2 Übungsdurchgänge, eine Lernphase mit 32 Kreisen, danach ein Test mit 28 Vergleichen")
    // "Durchgang n von 32" is a trial; the whole run is a "Durchlauf"
    assert.equal(applyRuntimeReplacements("Run interrupted", runner), "Durchlauf unterbrochen")
    assert.equal(applyRuntimeReplacements("The question follows after this trial.", runner), "Die Rückfrage folgt nach diesem Durchgang.")
    for (const [english, german] of [...Object.entries(runner.exact), ...Object.entries(summary.exact)]) {
        if (/\b(this|the|one|your) run\b/i.test(english)) {
            assert.match(german, /Durchlauf/, german)
            assert.doesNotMatch(german, /Durchgang\b/, german)
        }
    }
    assert.match(lookup(de, "pages.result.resultCard.heldDiscriminationGeneralizationInterrupted"), /^Dieser Durchlauf wurde unterbrochen/)
    assert.equal(applyRuntimeReplacements("In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.", summary), "In der vollständigen Lernphase kommen nur zwei Größen vor. Für deinen Durchlauf war der Stern jedes Mal nach dem kleinen Kreis (40 px) vorgesehen, 16 von 16 Mal, nach dem großen Kreis (130 px) nie, 0 von 16 Mal.")
    assert.equal(applyRuntimeReplacements("In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.", summary), "In der vollständigen Lernphase kommen nur zwei Größen vor. Für deinen Durchlauf war der Stern jedes Mal nach dem großen Kreis (130 px) vorgesehen, 16 von 16 Mal, nach dem kleinen Kreis (40 px) nie, 0 von 16 Mal.")
    assert.equal(applyRuntimeReplacements("The learning status cannot be determined because ratings are missing.", summary), "Der Lernstatus ist wegen fehlender Ratings nicht bestimmbar.")
    assert.equal(applyRuntimeReplacements("The curve needs at least three ratings per circle size.", summary), "Für die Kurve fehlen mindestens drei Bewertungen je Kreisgröße.")
    const forbidden = /CS\+|CS−|CS-|Diskrimination|Generalisierung|discrimination|generali[sz]ation|16 of 16|16 von 16/
    for (const table of [runner, instructions]) {
        for (const [english, german] of Object.entries(table.exact)) {
            assert.doesNotMatch(english, forbidden, english)
            assert.doesNotMatch(german, forbidden, german)
            assert.ok(!/\b(Sie|Ihr|Ihre|Ihnen)\b/.test(german), german)
        }
    }
    assert.doesNotMatch(lookup(en, "tasks.meta.discrimination_generalization.description"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.meta.discrimination_generalization.description"), forbidden)
    assert.doesNotMatch(lookup(de, "tasks.library.discrimination_generalization.principle"), forbidden)
    // the result view names them (after the test)
    assert.ok(Object.keys(summary.exact).some((key) => key.includes("CS+")))
})

test("the messages: the specification's empty texts, the small-group sentence, the teaching note verbatim; no breakable space between a number and its unit", () => {
    const presenter = (lookup: (key: string) => string) => (key: string) => lookup(`pages.instructorSession.results.presenter.${key}`)
    const pde = presenter((key) => lookup(de, key))
    assert.equal(pde("emptyStates.discrimination_generalization_noLearner"), "Bisher hat niemand mit vollständiger Testkurve das Lernkriterium erreicht.")
    assert.equal(pde("emptyStates.discrimination_generalization_noCurve"), "Für die Kurve fehlen mindestens drei Bewertungen je Kreisgröße.")
    assert.equal(pde("smallGroupNotes.discrimination_generalization"), "Kleine Gruppe – der Verlauf kann deutlich schwanken")
    assert.equal(pde("labels.dgNonLearnersTitle"), "Lernkriterium nicht erreicht/fehlend")
    assert.ok(pde("annotations.discrimination_generalization_criterion").startsWith("Lernkriterium erreicht: {reached} von {completed} abgeschlossenen Lernphasen"))
    assert.match(pde("annotations.discrimination_generalization_criterion"), /Der Lernstatus ist wegen fehlender Ratings nicht bestimmbar|Lernstatus wegen fehlender Ratings nicht bestimmbar/)
    assert.equal(lookup(de, "tasks.library.discrimination_generalization.resultHint"), "Im Training unterschieden sich zwei Kreisgrößen darin, ob ein Stern folgte. Im Test kamen Zwischenstufen hinzu. Der Verlauf zeigt, wie Erwartungen auf ähnliche Reize übertragen wurden. Ähnlichkeit, bewusste Regeln und die Testfrage können beitragen. Die neuen Größen hatten im Test keine festgelegte Ereigniswahrscheinlichkeit. Habituation und Sensitivierung haben wir in dieser Runde nicht gemessen.")
    // the student-facing strings and the task's sources keep the number with its unit
    for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
        for (const [english, german] of Object.entries(getRuntimeReplacementTable("de", "discrimination_generalization", section).exact)) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
        }
    }
    for (const messages of [en, de]) {
        for (const key of [
            "pages.result.resultCard.heldDiscriminationGeneralizationInterrupted",
            "pages.result.classComparison.taskCaptions.discrimination_generalization",
            "tasks.meta.discrimination_generalization.mobileTouchHint",
            "tasks.meta.discrimination_generalization.description",
            "tasks.library.discrimination_generalization.studentAction",
            "tasks.library.discrimination_generalization.lectureHallFit",
            "pages.instructorSession.results.presenter.methodsDescriptions.discrimination_generalization",
            "pages.instructorSession.results.presenter.labels.dgMissingTraining",
            "pages.instructorSession.results.presenter.labels.dgEarlyPresses"
        ]) assert.doesNotMatch(lookup(messages, key), BREAKABLE_UNIT, key)
    }
    for (const file of ["src/lib/tasks/discrimination_generalization.tsx", "src/lib/tasks/discriminationGeneralizationMaterials.ts"]) {
        source(file).split(/\r?\n/).forEach((line, index) => {
            if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            assert.doesNotMatch(line, BREAKABLE_UNIT, `${file}:${index + 1}`)
            assert.doesNotMatch(line, /\}\s[%€]|<span> [%€]|"\s%"/, `${file}:${index + 1}`)
        })
    }
})

test("the wishlist: discrimination and generalisation built in v0.18.12; habituation and sensitisation a wish of its own, built in v0.19.5", () => {
    const built = FEATURE_REQUESTS.find((entry) => entry.id === "habituation_generalisation")!
    assert.equal(built.status, "built")
    assert.equal(built.builtIn, "v0.18.12")
    assert.equal(built.taskName, "discrimination_generalization")
    assert.match(built.buildNote!.en, /Habituation and sensitisation followed in v0\.19\.5 as a task of their own/)
    assert.match(built.buildNote!.de, /Habituation und Sensitivierung folgten in v0\.19\.5 als eigene Aufgabe/)
    assert.doesNotMatch(`${built.description.en} ${built.buildNote!.en}`, /Still open/)
    assert.doesNotMatch(`${built.description.de} ${built.buildNote!.de}`, /Noch offen/)
    const own = FEATURE_REQUESTS.find((entry) => entry.id === "habituation_sensitisation")!
    assert.equal(own.status, "built")
    assert.equal(own.area, "learning")
    assert.equal(own.builtIn, "v0.19.5")
    assert.equal(own.taskName, "habituation_sensitisation")
})

test("the summary of a run that skipped at the start still names every key and the material of its language", () => {
    const summary: DgSummary = computeDiscriminationGeneralizationSummary([endRecord(5, "large", { skipped: true, abortPhase: "start", uiLanguage: "de", materialVersion: DG_MATERIAL_VERSIONS.de })])
    assert.equal(summary.materialVersion, "generalization-circle-de-v1")
    assert.equal(summary.uiLanguage, "de")
    assert.equal(summary.csPlusSize, "large")
    assert.equal(summary.trialsPractice, null)
    assert.equal(summary.transferContrast, null)
    assert.equal(summary.qualityExclude, true)
})
