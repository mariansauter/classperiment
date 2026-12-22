import assert from "node:assert/strict"
import test from "node:test"
import fs from "node:fs"
import path from "node:path"

import {
    adjustCodeOf,
    buildLbTrialRecord,
    buildLineBisectionPlan,
    cellCodeOf,
    cellOfCode,
    computeLineBisectionSummary,
    decodeAdjustCode,
    decodeAdjustLog,
    decodeMainTrials,
    decodeTrialCode,
    directionOf,
    drawSimulatedLbProfile,
    inAnswerBand,
    LB_BAND,
    LB_CELLS,
    LB_SEQUENCE_CONSTRAINTS,
    lengthCounts,
    lineEndpoints,
    locatePress,
    magnifiedStrip,
    markingOf,
    onDevicePixelEdge,
    onMarkerHandle,
    pixelCentreOffset,
    pixelSnapShift,
    reconcileSimulatedLineBisectionSummary,
    scoreCell,
    signedDeviation,
    simulateLineBisectionRecords,
    stripHalfRange,
    stripReach,
    trialCodeOf,
    type LbEndRecord,
    type LbInputMethod,
    type LbItem,
    type LbRecord,
    type LbSide,
    type LbTrial,
    type LbTrialEnd
} from "../src/lib/tasks/lineBisectionLogic"
import { LINE_BISECTION_LABEL_KEYS, lineBisectionAnnotations, lineBisectionPresenter } from "../src/lib/tasks/lineBisectionPresenter"
import { buildHeroDotsStripAxis, buildInstructorPresenterData, buildPresenterPlotAxis, formatPresenterNumber, stripPresenterIndividuals, type PresenterValueSpec } from "../src/lib/tasks/instructorPresenter"
import { LB_CONFIG_FIELDS, LB_GEOMETRY, LB_MARKER, LB_STAGE, LB_STAGE_MARKER, LB_STRUCTURE, LB_THRESHOLDS, LB_TIMING, taskDefinitions, validateLineBisectionConfig } from "../src/lib/tasks/taskMetadata"
import { getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { fitStageLayout, isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import type { SummaryEvent } from "../src/lib/apiContract"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { ALL_LOCALES, BASE_LOCALES, loadMerged } from "./helpers/messages"

// --- helpers ------------------------------------------------------------------------

const ANNOTATION = "pages.instructorSession.results.presenter.annotations"

function item(length: number, midpoint: number, side: LbSide, stage: LbItem["stage"] = "main"): LbItem {
    return { stage, length, midpoint, side }
}

// a valid marking at a given signed deviation (touch: the coordinate is used as reported)
function marked(target: LbItem, deviation: number, index = 0, method: LbInputMethod = "touch"): LbTrial {
    const x = target.midpoint + (deviation * target.length) / 100
    return buildLbTrialRecord({
        item: target,
        index,
        end: { kind: "press", atMs: 1000 + 800, clientX: 100 + x, clientY: 50 + LB_GEOMETRY.LINE_Y, stageLeft: 100, stageTop: 50, devicePixelRatio: 1, method },
        onsetMs: 1000,
        runStartMs: 0,
        readyInput: method,
        outsidePresses: 0,
        earlyPresses: 0,
        devicePixelRatio: 1,
        timestampIso: "2026-10-20T10:00:00.000Z"
    })
}

function ended(target: LbItem, end: LbTrialEnd, index = 0): LbTrial {
    return buildLbTrialRecord({ item: target, index, end, onsetMs: 1000, runStartMs: 0, readyInput: "mouse", outsidePresses: 0, earlyPresses: 0, devicePixelRatio: 1, timestampIso: "2026-10-20T10:00:00.000Z" })
}

function endRecord(skipped = false): LbEndRecord {
    return { kind: "end", skipped, seed: 12345, generatorVersion: "lb-gen-1", geometryVersion: "lb-geom-1", uiLanguage: "en", viewport: "1280x800", stageSnapPx: 0.5, durationSec: 95.2 }
}

// a complete run: every main trial marked at the deviation the function gives
function completeRun(deviationOf: (target: LbItem, index: number) => number): LbRecord[] {
    const plan = buildLineBisectionPlan(7)
    return [
        ...plan.practice.map((target, index) => marked(target, 0, index)),
        ...plan.main.map((target, index) => marked(target, deviationOf(target, index), index)),
        endRecord()
    ]
}

// a summary of a complete person with a given personal value (all markings at it)
function person(value: number): Record<string, unknown> {
    return computeLineBisectionSummary(completeRun(() => value)) as unknown as Record<string, unknown>
}

// --- the plan ------------------------------------------------------------------------

test("the main plan: 24 trials, every length x midpoint x Ready side twice, Ready 12 left and 12 right, runs of at most 3 (1000 seeds)", () => {
    for (let seed = 1; seed <= 1000; seed++) {
        const plan = buildLineBisectionPlan(seed)
        assert.equal(plan.main.length, LB_STRUCTURE.MAIN_TRIALS)
        assert.equal(plan.generatorVersion, "lb-gen-1")
        const counts = new Map<string, number>()
        for (const trial of plan.main) {
            const key = `${trial.length}|${trial.midpoint}|${trial.side}`
            counts.set(key, (counts.get(key) ?? 0) + 1)
        }
        assert.equal(counts.size, 12)
        assert.ok([...counts.values()].every((count) => count === 2), `${seed}`)
        assert.equal(plan.main.filter((trial) => trial.side === "L").length, 12)
        assert.ok(longestRun(plan.main, (trial) => trial.length) <= 3, `${seed} length run`)
        assert.ok(longestRun(plan.main, (trial) => trial.side) <= 3, `${seed} side run`)
        assert.ok(satisfiesConstraints(plan.main, LB_SEQUENCE_CONSTRAINTS))
        assert.ok(plan.main.every((trial) => trial.stage === "main"))
        // the practice: 150/210 x 152/168 once each, each length and each midpoint from both sides
        assert.equal(plan.practice.length, LB_STRUCTURE.PRACTICE_TRIALS)
        assert.deepEqual(plan.practice.map((trial) => `${trial.length}|${trial.midpoint}`).sort(), ["150|152", "150|168", "210|152", "210|168"])
        for (const length of LB_GEOMETRY.PRACTICE_LENGTHS) assert.deepEqual(plan.practice.filter((trial) => trial.length === length).map((trial) => trial.side).sort(), ["L", "R"])
        for (const midpoint of LB_GEOMETRY.PRACTICE_MIDPOINTS) assert.deepEqual(plan.practice.filter((trial) => trial.midpoint === midpoint).map((trial) => trial.side).sort(), ["L", "R"])
    }
    // the same seed rebuilds the same order
    assert.deepEqual(buildLineBisectionPlan(4242), buildLineBisectionPlan(4242))
    assert.notDeepEqual(buildLineBisectionPlan(4242).main, buildLineBisectionPlan(4243).main)
})

test("the geometry: whole-pixel endpoints, the cells and their codes, the band 22 px beyond the stroke's edges", () => {
    for (const length of [...LB_GEOMETRY.LENGTHS, ...LB_GEOMETRY.PRACTICE_LENGTHS]) {
        for (const midpoint of [...LB_GEOMETRY.MIDPOINTS, ...LB_GEOMETRY.PRACTICE_MIDPOINTS]) {
            const { left, right } = lineEndpoints({ length, midpoint })
            assert.ok(Number.isInteger(left) && Number.isInteger(right))
            assert.ok(left >= 0 && right <= LB_GEOMETRY.STAGE_PX)
            assert.deepEqual(cellOfCode(cellCodeOf({ length, midpoint })), { length, midpoint })
        }
    }
    assert.deepEqual(LB_CELLS.map((cell) => cell.code), ["1a", "1b", "2a", "2b", "3a", "3b"])
    assert.deepEqual(LB_BAND, { top: 107, bottom: 153 })
    const target = { length: 120, midpoint: 144 }
    // inside, the ends and the band's edges included
    assert.equal(inAnswerBand(144, 130, target), true)
    assert.equal(inAnswerBand(84, 107, target), true)
    assert.equal(inAnswerBand(204, 153, target), true)
    // just outside the ends or the band
    assert.equal(inAnswerBand(83.99, 130, target), false)
    assert.equal(inAnswerBand(204.01, 130, target), false)
    assert.equal(inAnswerBand(144, 106.99, target), false)
    assert.equal(inAnswerBand(144, 153.01, target), false)
    assert.equal(inAnswerBand(Number.NaN, 130, target), false)
})

test("the deviation: 0 at the true middle, -50 and +50 at the ends, 2 px left on 200 px is -1 %", () => {
    for (const cell of LB_CELLS) {
        const { left, right } = lineEndpoints(cell)
        assert.equal(signedDeviation(cell.midpoint, cell.midpoint, cell.length), 0)
        assert.equal(signedDeviation(left, cell.midpoint, cell.length), -50)
        assert.equal(signedDeviation(right, cell.midpoint, cell.length), 50)
    }
    assert.equal(signedDeviation(98, 100, 200), -1)
    // a record of the same relative coordinate gives the same value for mouse (between pixel edges) and touch
    const target = item(240, 176, "L")
    const touch = marked(target, -1.25, 0, "touch")
    const mouse = buildLbTrialRecord({
        item: target, index: 0, end: { kind: "press", atMs: 1500, clientX: 273.3, clientY: 180, stageLeft: 100.3, stageTop: 50, devicePixelRatio: 1, method: "mouse" },
        onsetMs: 1000, runStartMs: 0, readyInput: "mouse", outsidePresses: 0, earlyPresses: 0, devicePixelRatio: 1, timestampIso: ""
    })
    assert.equal(touch.deviation, -1.25)
    assert.equal(mouse.deviation, -1.25)
    assert.equal(mouse.corrected, false)
})

test("the half-pixel convention: mouse and pen coordinates on a device-pixel edge move to the pixel's centre, touch never", () => {
    assert.equal(onDevicePixelEdge(143, 1), true)
    assert.equal(onDevicePixelEdge(143.5, 1), false)
    assert.equal(onDevicePixelEdge(143.5, 2), true)
    assert.equal(onDevicePixelEdge(100.8, 1.25), true)
    assert.equal(onDevicePixelEdge(100.7, 1.25), false)
    assert.equal(pixelCentreOffset(143, 1, "mouse"), 0.5)
    assert.equal(pixelCentreOffset(143, 1, "pen"), 0.5)
    assert.equal(pixelCentreOffset(143, 1, "touch"), 0)
    assert.equal(pixelCentreOffset(143.5, 2, "mouse"), 0.25)
    assert.ok(Math.abs(pixelCentreOffset(100.8, 1.25, "mouse") - 0.4) < 1e-9)
    assert.equal(pixelCentreOffset(143.37, 1, "mouse"), 0)
    // a press: the field's corner at 100/50, the mouse at the pixel 143 of the field
    const located = locatePress({ clientX: 243, clientY: 180, stageLeft: 100, stageTop: 50, devicePixelRatio: 1, method: "mouse" })
    assert.deepEqual(located, { xRaw: 143, yRaw: 130, x: 143.5, y: 130.5, corrected: true })
    // the two pixels beside the true middle 144 at ratio 1 become symmetric (-0.5 and +0.5 px)
    const target = item(120, 144, "R")
    const leftPixel = ended(target, { kind: "press", atMs: 1500, clientX: 243, clientY: 180, stageLeft: 100, stageTop: 50, devicePixelRatio: 1, method: "mouse" })
    const rightPixel = ended(target, { kind: "press", atMs: 1500, clientX: 244, clientY: 180, stageLeft: 100, stageTop: 50, devicePixelRatio: 1, method: "mouse" })
    assert.equal(leftPixel.xRaw, 143)
    assert.equal(leftPixel.x, 143.5)
    assert.ok(Math.abs((leftPixel.deviation as number) + (rightPixel.deviation as number)) < 1e-9)
    assert.equal(leftPixel.corrected, true)
    // the field's corner snapped onto a whole device pixel
    assert.equal(pixelSnapShift(100, 1), 0)
    assert.equal(pixelSnapShift(100.5, 1), 0.5)
    assert.ok(Math.abs(pixelSnapShift(100.3, 2) - 0.3) < 1e-9)
    assert.ok(Math.abs((100.3 - pixelSnapShift(100.3, 2)) * 2 - Math.round((100.3 - pixelSnapShift(100.3, 2)) * 2)) < 1e-9)
})

test("trial records: a marking, a late press, a timeout and an interruption; nothing becomes 0 or the true middle", () => {
    const target = item(180, 176, "L")
    const valid = marked(target, 2)
    assert.equal(valid.outcome, "valid")
    assert.equal(valid.deviation, 2)
    assert.equal(valid.rtMs, 800)
    assert.equal(valid.onsetMs, 1000)
    assert.equal(valid.cell, "2b")
    // a press reported after the 10 s (a late timer) is no marking
    const late = ended(target, { kind: "press", atMs: 1000 + LB_TIMING.LINE_LIMIT_MS + 5, clientX: 276, clientY: 180, stageLeft: 100, stageTop: 50, devicePixelRatio: 1, method: "mouse" })
    assert.equal(late.outcome, "omission")
    assert.equal(late.x, null)
    assert.equal(late.deviation, null)
    const timeout = ended(target, { kind: "timeout" })
    assert.equal(timeout.outcome, "omission")
    assert.equal(timeout.deviation, null)
    const hidden = ended(target, { kind: "technical", reason: "hidden" })
    assert.equal(hidden.outcome, "technical")
    assert.equal(hidden.technical, "hidden")
    assert.equal(hidden.deviation, null)
    // extreme markings inside the line stay valid
    assert.equal(marked(target, -49).deviation, -49)
    assert.equal(marked(target, 49.5).deviation, 49.5)
})

test("a combination needs 3 of 4 valid markings with both Ready sides; the sides are weighted equally before the combinations", () => {
    const L = (deviation: number | null) => ({ side: "L" as const, outcome: deviation === null ? "omission" as const : "valid" as const, deviation })
    const R = (deviation: number | null) => ({ side: "R" as const, outcome: deviation === null ? "omission" as const : "valid" as const, deviation })
    // three valid, all after Ready on the left: incomplete
    const oneSide = scoreCell("1a", [L(1), L(2), L(3), { side: "R", outcome: "technical", deviation: null }])
    assert.equal(oneSide.complete, false)
    assert.equal(oneSide.signed, null)
    // 3 of 4 with both sides: complete, side means first (left 2, right -2) -> 0, not the pooled mean
    const unequal = scoreCell("1a", [L(1), L(3), R(-2), R(null)])
    assert.equal(unequal.complete, true)
    assert.equal(unequal.signed, 0)
    assert.notEqual(unequal.signed, (1 + 3 - 2) / 3)
    assert.equal(unequal.abs, 2)
    // two valid: incomplete
    assert.equal(scoreCell("1a", [L(1), R(1), L(null), R(null)]).complete, false)

    // a person: left start -1, right start +3 everywhere -> +1; lengths equal; context means by side
    const summary = computeLineBisectionSummary(completeRun((target) => (target.side === "L" ? -1 : 3)))
    assert.equal(summary.complete, true)
    assert.equal(summary.signedDev, 1)
    assert.equal(summary.absDev, 2)
    assert.equal(summary.sideLeftStart, -1)
    assert.equal(summary.sideRightStart, 3)
    assert.deepEqual([summary.signed120, summary.signed180, summary.signed240], [1, 1, 1])
    // lengths: both midpoints weighted equally (120 px: midpoint 144 at -2, 176 at +4 -> +1)
    const byLength = computeLineBisectionSummary(completeRun((target) => (target.length === 120 ? (target.midpoint === 144 ? -2 : 4) : target.length === 180 ? 0.5 : -0.5)))
    assert.equal(byLength.signed120, 1)
    assert.equal(byLength.signed180, 0.5)
    assert.equal(byLength.signed240, -0.5)
    assert.equal(byLength.signedDev, Number(((1 + 0.5 - 0.5) / 3).toFixed(2)))
    assert.equal(byLength.cellMeans, "1a:-2.00|1b:4.00|2a:0.50|2b:0.50|3a:-0.50|3b:-0.50")
})

test("omissions and technical failures are counted apart and never become 0; an incomplete or skipped run has no value", () => {
    const plan = buildLineBisectionPlan(11)
    // every 120 px line at midpoint 144 missed except one: that combination fails
    let missed = 0
    const records: LbRecord[] = plan.main.map((target, index) => {
        if (target.length === 120 && target.midpoint === 144) {
            missed += 1
            if (missed === 1) return ended(target, { kind: "technical", reason: "width" }, index)
            if (missed === 2) return ended(target, { kind: "technical", reason: "zoom" }, index)
            if (missed === 3) return ended(target, { kind: "timeout" }, index)
        }
        return marked(target, -1, index)
    })
    const summary = computeLineBisectionSummary([...records, endRecord()])
    assert.equal(summary.complete, false)
    assert.equal(summary.incompleteCells, 1)
    assert.equal(summary.signedDev, null)
    assert.equal(summary.signed120, null)
    assert.equal(summary.validCount, 21)
    assert.equal(summary.omissionCount, 1)
    assert.equal(summary.technicalCount, 2)
    assert.equal(summary.techGeometry, 1)
    assert.equal(summary.techZoom, 1)
    assert.equal(summary.techHidden, 0)
    assert.equal(taskDefinitions.line_bisection.distribution.getValue(summary as unknown as Record<string, unknown>), null)
    // the cell means name the failing combination with x
    assert.ok(summary.cellMeans.startsWith("1a:"))
    // skipped on the first screen: no trials, no value, the reason "skipped"
    const skipped = computeLineBisectionSummary([endRecord(true)])
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.endedEarly, false)
    assert.equal(skipped.signedDev, null)
    assert.equal(skipped.incompleteCells, null)
    assert.equal(skipped.trialsMain1, "")
    // skipped later: ended early
    const early = computeLineBisectionSummary([...records.slice(0, 5), endRecord(true)])
    assert.equal(early.skipped, false)
    assert.equal(early.endedEarly, true)
    assert.equal(early.mainTrials, 5)
    // practice markings never count
    const withPractice = computeLineBisectionSummary([...plan.practice.map((target, index) => marked(target, 30, index)), ...plan.main.map((target, index) => marked(target, 0, index)), endRecord()])
    assert.equal(withPractice.signedDev, 0)
    assert.equal(withPractice.validCount, 24)
})

test("the summary: at most 50 keys, every string under 400 characters, the trial strings decode back (worst case)", () => {
    const plan = buildLineBisectionPlan(99)
    // long coordinates, many outside presses, slow markings, onsets late in a long run
    const records: LbTrial[] = plan.main.map((target, index) => buildLbTrialRecord({
        item: target,
        index,
        end: { kind: "press", atMs: 9_000_000 + index * 20000 + 9999, clientX: 1000.123 + lineEndpoints(target).right - 0.37, clientY: 400.777 + LB_BAND.bottom - 0.5, stageLeft: 1000.123, stageTop: 400.777, devicePixelRatio: 1.25, method: "pen" },
        onsetMs: 9_000_000 + index * 20000,
        runStartMs: 0,
        readyInput: "keyboard",
        outsidePresses: 150,
        earlyPresses: 7,
        devicePixelRatio: 1.25,
        timestampIso: "2026-10-20T10:00:00.000Z"
    }))
    const practice = plan.practice.map((target, index) => ended(target, { kind: "technical", reason: "orientation" }, index))
    const summary = computeLineBisectionSummary([...practice, ...records, endRecord()]) as unknown as Record<string, unknown>
    assert.ok(Object.keys(summary).length <= 50, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") {
            assert.ok(value.length <= 400, `${key}: ${value.length}`)
            assert.ok(!value.startsWith("-"), key)
        }
    }
    const decoded = decodeMainTrials(summary)
    assert.equal(decoded.length, 24)
    decoded.forEach((trial, index) => {
        const original = records[index]
        assert.equal(trial.cell, original.cell)
        assert.equal(trial.side, original.side)
        assert.equal(trial.outcome, "v")
        assert.equal(trial.method, "p")
        assert.equal(trial.ready, "k")
        assert.equal(trial.outsidePresses, 99)
        assert.ok(Math.abs((trial.x as number) - (original.x as number)) <= 0.005)
        assert.ok(Math.abs((trial.deviation as number) - (original.deviation as number)) < 0.01)
    })
    // a summary event with it passes the ingest rules
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "line_bisection", taskVersion: "1.0", summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    // one code read by hand: 180 px at midpoint 176 after Ready on the left
    const code = trialCodeOf(marked(item(180, 176, "L"), -25, 3, "mouse"))
    assert.match(code, /^2bL:v:/)
    assert.deepEqual(decodeTrialCode("2bL:v:131.00:131.50:mm:41.2:1534:0"), {
        cell: "2b", length: 180, midpoint: 176, side: "L", outcome: "v", xRaw: 131, x: 131.5, deviation: signedDeviation(131.5, 176, 180), method: "m", ready: "m", onsetS: 41.2, rtMs: 1534, outsidePresses: 0
    })
    assert.equal(decodeTrialCode("2bL:o:x:x:-k:12.0:x:2")?.x, null)
    assert.equal(decodeTrialCode("garbage"), null)
    assert.deepEqual(lengthCounts(summary), { valid: [8, 8, 8], omission: [0, 0, 0], technical: [0, 0, 0] })
})

// --- the class view -----------------------------------------------------------------

test("the class view: the specification's empty text, provisional at n = 1, the small-group line at 2-9, none from 10", () => {
    const incomplete = computeLineBisectionSummary([endRecord(true)]) as unknown as Record<string, unknown>
    const empty = buildInstructorPresenterData("line_bisection", [incomplete])
    assert.equal(empty?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.line_bisection")
    assert.equal(empty?.mainResult?.reasons?.find((reason) => reason.id === "skipped")?.count, 1)

    const one = buildInstructorPresenterData("line_bisection", [person(-1.5), incomplete])
    assert.equal(one?.hero.metric?.count, 1)
    assert.deepEqual(one?.annotations?.map((note) => note.id), ["provisional", "magnified"])
    assert.equal(one?.annotations?.[0].key, `${ANNOTATION}.line_bisection_provisional`)
    // no platform marker of its own: the wording is the specification's
    assert.equal(one?.singleObservation, undefined)
    assert.equal(one?.smallGroup, undefined)

    const five = buildInstructorPresenterData("line_bisection", [-2, -1, -0.5, 0.5, -1].map(person))
    assert.deepEqual(five?.annotations?.map((note) => note.key), [`${ANNOTATION}.line_bisection_smallGroup`, `${ANNOTATION}.line_bisection_left`, `${ANNOTATION}.line_bisection_magnified`])
    const ten = buildInstructorPresenterData("line_bisection", [-8, -1, -0.5, 0.5, 1, 2, 3, 0, -2, 1.5].map(person))
    assert.equal(ten?.hero.metric?.count, 10)
    // the mean -0.35 lies left of zero; one value beyond 5 % widens the axis: no magnification note
    assert.deepEqual(ten?.annotations?.map((note) => note.id), ["direction"])
    assert.equal(ten?.annotations?.[0].key, `${ANNOTATION}.line_bisection_left`)
    assert.equal(directionOf(0.04), "zero")
    assert.equal(directionOf(-0.05), "left")
    assert.equal(directionOf(0.06), "right")
    assert.deepEqual(lineBisectionAnnotations(2, [person(0.2), person(0.4)]).map((note) => note.key), [`${ANNOTATION}.line_bisection_smallGroup`, `${ANNOTATION}.line_bisection_right`, `${ANNOTATION}.line_bisection_magnified`])
    assert.deepEqual(lineBisectionAnnotations(0, []), [])
})

test("the magnified-axis note follows the strip as drawn: values within +-5 %, the strip within +-10 %", () => {
    const within = LB_THRESHOLDS.MAGNIFIED_WITHIN_PERCENT
    const axisMax = LB_THRESHOLDS.MAGNIFIED_AXIS_MAX_PERCENT
    const cases: Array<[number[], boolean]> = [
        [[-1.5], true],
        [[0.2, 0.4], true],
        [[-2, -1, -0.5, 0.5, -1], true],
        [[-4.5, -4, -3.8, -4.2, -4.1, -3.9], true],
        // the interval reaches past 5 %: the strip widens a little, still magnified
        [[4.9, 4.8, 4.7], true],
        [[-3, 0, 3], true],
        // two or three persons with a wide interval: the strip is not magnified
        [[-3, 3], false],
        [[-1, 3], false],
        [[-4, 0, 4], false],
        // a value beyond 5 %
        [[-8, -1, 0.5], false]
    ]
    for (const [values, expected] of cases) {
        const presenter = buildInstructorPresenterData("line_bisection", values.map(person))
        assert.ok(presenter?.hero.metric && presenter.heroDots)
        // the strip the dashboard and the projector draw (HeroDotsStrip)
        const axis = buildHeroDotsStripAxis(presenter.heroDots.values, presenter.heroDots.reference, presenter.hero.metric, presenter.heroDots.minSpan)
        assert.ok(Math.abs(stripHalfRange(values) - axis.domainMax) < 1e-6, `${values}: ${stripHalfRange(values)} vs ${axis.domainMax}`)
        const metric = presenter.hero.metric
        assert.ok(Math.abs(stripReach(values) - Math.max(...[...values, metric.ciLow, metric.ciHigh].map((value) => Math.abs(value)))) < 1e-6, `${values}`)
        const drawnRule = values.every((value) => Math.abs(value) <= within) && axis.domainMax <= axisMax
        assert.equal(drawnRule, expected, `${values}: strip +-${axis.domainMax}`)
        assert.equal(magnifiedStrip(values), expected, `${values}`)
        assert.equal(presenter.annotations?.some((note) => note.id === "magnified"), expected, `${values}`)
    }
    // two persons at -1 and +3 %: interval about -24.4 to +26.4, the strip about +-28.5, no note
    const two = buildInstructorPresenterData("line_bisection", [person(-1), person(3)])
    assert.ok((two?.hero.metric?.ciHigh ?? 0) > 26 && (two?.hero.metric?.ciLow ?? 0) < -24)
    assert.deepEqual(two?.annotations?.map((note) => note.id), ["smallGroup", "direction"])
    assert.equal(magnifiedStrip([]), false)
})

test("a class mean that rounds to zero reads 0.0 without a sign, beside the sentence \"Class mean at zero\"", () => {
    const cases: Array<[number[], string, "left" | "right" | "zero"]> = [[[-0.3, 0.25], "0.0", "zero"], [[0.06, 0], "0.0", "zero"], [[-0.06, -0.06], "−0.1", "left"], [[0.2, 0.4], "+0.3", "right"]]
    for (const [values, shown, direction] of cases) {
        const presenter = buildInstructorPresenterData("line_bisection", values.map(person))
        assert.ok(presenter?.hero.metric)
        assert.equal(formatPresenterNumber(presenter.hero.metric.mean, presenter.hero.value), shown, `${values}`)
        assert.equal(directionOf(presenter.hero.metric.mean), direction)
        assert.ok(presenter.annotations?.some((note) => note.key === `${ANNOTATION}.line_bisection_${direction}`), `${values}`)
    }
    // the length means, the interval bounds and the Ready-side rows alike (two decimals)
    const presenter = buildInstructorPresenterData("line_bisection", [person(-0.3), person(0.25)])
    const lengthSpec = presenter!.plot!.series[0].value
    assert.equal(formatPresenterNumber(-0.004, lengthSpec), "0.00")
    assert.equal(formatPresenterNumber(-0.006, lengthSpec), "−0.01")
    assert.equal(formatPresenterNumber(-0.03, presenter!.hero.value), "0.0")
    assert.equal(formatPresenterNumber(0, presenter!.hero.value), "0.0")
    // v0.17.11: the same for every signed value, with or without the old opt-in
    const plain: PresenterValueSpec = { format: "number", signed: true, decimals: 1 }
    assert.equal(formatPresenterNumber(-0.03, plain), "0.0")
    assert.equal(formatPresenterNumber(0.03, plain), "0.0")
    assert.equal(formatPresenterNumber(-0.06, plain), "−0.1")
})

test("a run left through Skip on a pause screen: evaluated by the 3-of-4 rule; ended early only with lines still missing", () => {
    const plan = buildLineBisectionPlan(7)
    const main = plan.main.map((target, index) => marked(target, -1, index))
    for (const shown of [12, 21, 22, 23]) {
        const summary = computeLineBisectionSummary([...main.slice(0, shown), endRecord(true)])
        assert.equal(summary.endedEarly, true, `${shown}`)
        assert.equal(summary.skipped, false)
        assert.equal(summary.mainTrials, shown)
        const byRule = LB_CELLS.every((cell) => scoreCell(cell.code, main.slice(0, shown).filter((trial) => trial.cell === cell.code)).complete)
        assert.equal(summary.complete, byRule, `${shown}`)
        assert.equal(summary.signedDev, byRule ? -1 : null)
        // a complete run left early is in the class result; an incomplete one is counted as "task ended early"
        const presenter = buildInstructorPresenterData("line_bisection", [summary as unknown as Record<string, unknown>, person(1)])
        assert.equal(presenter?.hero.metric?.count, byRule ? 2 : 1)
        assert.equal(presenter?.mainResult?.reasons?.find((reason) => reason.id === "ended")?.count ?? 0, byRule ? 0 : 1)
    }
    // one line missing leaves every combination with 3 of 4, both sides among them
    assert.equal(computeLineBisectionSummary([...main.slice(0, 23), endRecord(true)]).complete, true)
    assert.equal(computeLineBisectionSummary([...main.slice(0, 12), endRecord(true)]).complete, false)
    // the 24th line voided by a hidden page, then "Skip task" on that pause screen: every line was shown
    const voided = [...main.slice(0, 23), ended(plan.main[23], { kind: "technical", reason: "hidden" }, 23)]
    const lastSkipped = computeLineBisectionSummary([...voided, endRecord(true)])
    assert.equal(lastSkipped.endedEarly, false)
    assert.equal(lastSkipped.skipped, false)
    assert.equal(lastSkipped.mainTrials, 24)
    assert.equal(lastSkipped.techHidden, 1)
    assert.equal(lastSkipped.complete, true)
    assert.equal(lastSkipped.signedDev, -1)
})

test("the class view: hero, dots, length figure and absolute figure from the same complete persons; the zero line; the interval clamped to +-50", () => {
    const values = [-3, -1, 0, 1.5, -2, 0.5]
    const summaries = [...values.map(person), computeLineBisectionSummary([endRecord(true)]) as unknown as Record<string, unknown>]
    const presenter = buildInstructorPresenterData("line_bisection", summaries)
    assert.ok(presenter)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - mean) < 1e-9)
    assert.equal(presenter.hero.metric?.count, 6)
    // the headline's number carries a bare "%" (its label names the line length); every other value the long unit
    assert.equal(presenter.hero.value.unitLabel, "%")
    assert.equal(presenter.hero.value.unitLabelKey, undefined)
    assert.ok(presenter.plot?.series.every((series) => series.value.unitLabelKey === "pages.instructorSession.results.presenter.units.lineLengthPercent"))
    assert.equal(presenter.cards.find((card) => card.id === "absDev")?.value.unitLabelKey, "pages.instructorSession.results.presenter.units.lineLengthPercent")
    // the horizontal strip with the specification's axis label and end labels
    assert.equal(presenter.heroDots?.orientation, "horizontal")
    assert.deepEqual([...(presenter.heroDots?.values ?? [])].sort((a, b) => a - b), [...values].sort((a, b) => a - b))
    assert.equal(presenter.heroDots?.reference, 0)
    assert.equal(presenter.heroDots?.minSpan, LB_THRESHOLDS.MIN_SPAN_PERCENT)
    assert.equal(presenter.heroDots?.axisLabelKey, "pages.instructorSession.results.presenter.labels.lbAxis")
    assert.deepEqual(presenter.heroDots?.endLabels, { negative: "left", negativeKey: "pages.instructorSession.results.presenter.labels.lbLeft", positive: "right", positiveKey: "pages.instructorSession.results.presenter.labels.lbRight" })
    // the lengths and the absolute figure: the same six persons, the zero line on the signed figure
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [6, 6, 6])
    assert.deepEqual(presenter.plot?.references?.map((reference) => reference.value), [0])
    // the length figure has no x-axis title (its row cost the projector's device columns their figure); the absolute one has
    assert.equal(presenter.plot?.xAxisLabel, undefined)
    // whole-number ticks with one on the zero line, for small and wide ranges alike
    for (const [low, high] of [[-6.9, 5.5], [-0.8, 0.6], [-30, 12]]) {
        const axis = buildPresenterPlotAxis(low, high, presenter.plot!.domain, presenter.plot!.value)
        assert.ok(axis.ticks.includes(0), `${low} ${high}: ${axis.ticks}`)
        assert.ok(axis.ticks.every((tick) => Number.isInteger(tick)), `${axis.ticks}`)
        assert.ok(axis.domainMin <= low && axis.domainMax >= high)
    }
    const absolute = presenter.supplementary?.find((figure) => figure.id === "absolute")
    assert.equal(absolute?.count, 6)
    assert.deepEqual(absolute?.plot.series.map((series) => series.metric?.count), [6, 6, 6])
    assert.ok(presenter.cards.find((card) => card.id === "absDev")?.metric)
    // the counts per length over every counted run
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "valid")?.totals, [48, 48, 48])
    assert.equal(presenter.levelCounts?.evaluable, 6)
    assert.equal(presenter.levelCounts?.participations, 7)
    // the methods block
    assert.equal(presenter.methods?.rows.find((row) => row.id === "personsUsed")?.amount, 6)
    assert.equal(presenter.methods?.rows.find((row) => row.id === "markingsUsed")?.amount, 144)
    // never published with the dots or the methods
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped?.heroDots, undefined)
    assert.equal(stripped?.methods, undefined)
    // two persons far apart: the t-interval stops at the ends of the line
    const wide = buildInstructorPresenterData("line_bisection", [person(-45), person(45)])
    assert.equal(wide?.hero.metric?.ciLow, -50)
    assert.equal(wide?.hero.metric?.ciHigh, 50)
})

test("by device: the platform's rule (5 evaluable per device class) counts the hero's persons", () => {
    const laptops = buildInstructorPresenterData("line_bisection", [-1, -2, 0, 1, -0.5, -1].map(person))
    const phones = buildInstructorPresenterData("line_bisection", [0.5, 1, -1, 2].map(person))
    const evaluation = evaluateDeviceSplit({
        counts: { laptop: 6, phone: 4, tablet: 0, unknown: 0 },
        laptop: { count: 6, presenter: laptops, groups: null },
        phone: { count: 4, presenter: phones, groups: null }
    })
    assert.equal(evaluation.available, false)
    const phones5 = buildInstructorPresenterData("line_bisection", [0.5, 1, -1, 2, 0].map(person))
    const ok = evaluateDeviceSplit({
        counts: { laptop: 6, phone: 5, tablet: 1, unknown: 0 },
        laptop: { count: 6, presenter: laptops, groups: null },
        phone: { count: 5, presenter: phones5, groups: null }
    })
    assert.equal(ok.available, true)
})

test("a simulated class: summaries through the ingest rules, plausible small deviations", () => {
    const seedSummary = computeLineBisectionSummary(simulateLineBisectionRecords(seededRandom(3), { bias: -0.6, noise: 2, sideShift: 0.2, omissionRate: 0.01, technicalRate: 0 }, { method: "mouse", devicePixelRatio: 1, uiLanguage: "en", viewport: "1280x800" })) as unknown as Record<string, unknown>
    assert.equal(seedSummary.complete, true)
    // a mouse at ratio 1: every marking on a pixel edge, moved to the centre
    assert.equal(seedSummary.correctedCount, seedSummary.validCount)
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "line_bisection", taskVersion: "1.0", summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 30 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    for (const event of events) assert.ok(parseSummaryEvent(event).ok)
    const summaries = events.map((event) => event.summary as Record<string, unknown>)
    const presenter = buildInstructorPresenterData("line_bisection", summaries)
    assert.ok(presenter?.hero.metric)
    assert.ok(presenter.hero.metric.count >= 20 && presenter.hero.metric.count <= 30, `${presenter.hero.metric.count}`)
    assert.ok(Math.abs(presenter.hero.metric.mean) < 2.5, `${presenter.hero.metric.mean}`)
    assert.ok(summaries.every((summary) => summary.uiLanguage === "en" && summary.viewport === "1280x800"))
    // the reconciler keeps a skipped seed as it is
    const skipped = computeLineBisectionSummary([endRecord(true)]) as unknown as Record<string, unknown>
    assert.deepEqual(reconcileSimulatedLineBisectionSummary({}, skipped, seededRandom(1)), skipped)
    // profiles stay small
    const profiles = Array.from({ length: 200 }, () => drawSimulatedLbProfile(random))
    assert.ok(profiles.every((profile) => Math.abs(profile.bias) < 6 && profile.noise >= 1.5 && profile.noise <= 3.5))
})

// --- registration -------------------------------------------------------------------

test("the task is registered as experimental (1.1), held until the reveal, never ranked, with the marking setting and without assignment", () => {
    const definition = taskDefinitions.line_bisection
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    // 1.1 (v0.20.9): the adjustable marker; sessions from 1.0 do not continue
    assert.equal(definition.taskVersion, "1.1")
    assert.equal(definition.displayName, "Mark the Middle")
    assert.equal(definition.instructorName, "Line bisection: midpoint and lateral bias")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.assignmentFor, undefined)
    const plain = (fields: readonly { key: string; label: string; min: number; max: number; step?: number; description?: string }[]) => fields.map(({ key, label, min, max, step, description }) => ({ key, label, min, max, step, description }))
    assert.deepEqual(plain(definition.configFields), plain(LB_CONFIG_FIELDS))
    assert.deepEqual(definition.configFields.map((item) => [item.key, item.min, item.max]), [["marking", 0, 1]])
    assert.deepEqual(definition.defaultConfig, { marking: 1 })
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal("requiredSummaryKeys" in definition, false)
    // the platform's window: 336 x 390 CSS px, the area both markings need (it sees no
    // session config; the runner checks the "Confirm" row of marking 1 itself, with
    // "Skip task"); a phone in portrait passes, a landscape phone does not
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 390 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 360, windowMinimaFor(definition)), true)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimaFor(definition)), false)
    // the presenter: the hero is signed with the line's bounds
    assert.equal(lineBisectionPresenter.heroValue.signed, true)
    assert.deepEqual(lineBisectionPresenter.heroValue.bounds, { min: -50, max: 50 })
    // the library: perception, the specification's teaching note, three questions
    const library = getTaskLibraryInfo("line_bisection")
    assert.equal(library?.categoryId, "perception_spatial")
    assert.ok(library?.teachingNote?.startsWith("In line bisection, small leftward deviations"))
    assert.equal(library?.discussionQuestions?.length, 3)
    assert.ok(library?.discussionQuestions?.[0].startsWith("Why do we divide the deviation by the line length?"))
    // the wish is built
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "line_bisection")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.17.6")
    assert.equal(wish?.taskName, "line_bisection")
})

test("the duration model follows the runner's timers (LB_TIMING) and the catalogue shows the specification's span", () => {
    const READY_MS = 900
    const CONFIRM_MS = 1200
    const typicalLine = READY_MS + LB_TIMING.BLANK_MS + 1500 + LB_TIMING.ITI_MS
    const slowLine = READY_MS + LB_TIMING.BLANK_MS + LB_TIMING.LINE_LIMIT_MS + LB_TIMING.OMISSION_NOTE_MS + LB_TIMING.ITI_MS
    const lines = LB_STRUCTURE.PRACTICE_TRIALS + LB_STRUCTURE.MAIN_TRIALS
    // 1.1: the marker's adjustment and "Confirm" after every first press (the default)
    assert.equal(estimateTaskDurationMs("line_bisection"), 4000 + lines * (typicalLine + CONFIRM_MS) + 3000 + LB_TIMING.THANKS_MS)
    // "limit": the slower line, a first press after 1.5 s and a marker that waits out its 20 s
    const markerLine = typicalLine + LB_TIMING.ADJUST_LIMIT_MS
    assert.ok(markerLine > slowLine)
    assert.equal(estimateTaskDurationMs("line_bisection", { marking: 1 }, "limit"), 4000 + lines * markerLine + 3000 + LB_TIMING.THANKS_MS)
    // marking 0: the 1.0 model
    assert.equal(estimateTaskDurationMs("line_bisection", { marking: 0 }), 4000 + lines * typicalLine + 3000 + LB_TIMING.THANKS_MS)
    assert.equal(estimateTaskDurationMs("line_bisection", { marking: 0 }, "limit"), 4000 + lines * slowLine + 3000 + LB_TIMING.THANKS_MS)
    assert.deepEqual(getTaskDurationRange("line_bisection"), { min: 2, max: 3, slowMax: 11 })
    assert.deepEqual(getTaskDurationRange("line_bisection", { marking: 0 }), { min: 2, max: 3, slowMax: 6 })
})

test("every German runtime and message text the task needs exists in both catalogs", () => {
    const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale)
        const presenter = messages.pages.instructorSession.results.presenter
        for (const key of ["line_bisection_provisional", "line_bisection_smallGroup", "line_bisection_left", "line_bisection_right", "line_bisection_zero", "line_bisection_magnified"]) {
            assert.equal(typeof presenter.annotations[key], "string", `${locale} ${key}`)
        }
        assert.equal(typeof presenter.emptyStates.line_bisection, "string")
        assert.equal(typeof presenter.levelCountsDescriptions.line_bisection, "string")
        assert.equal(typeof presenter.supplementaryDescriptions.line_bisection_absolute, "string")
        assert.equal(typeof presenter.methodsDescriptions.line_bisection, "string")
        assert.equal(typeof presenter.units.lineLengthPercent, "string")
        assert.equal(typeof presenter.axes.lbSigned, "string")
        assert.equal(typeof presenter.axes.lbAbsolute, "string")
        assert.equal(typeof messages.pages.result.glossary.lineBisectionDeviation.term, "string")
        // the class card's caption: a signed deviation is neither speed nor accuracy
        assert.equal(typeof messages.pages.result.classComparison.taskCaptions.line_bisection, "string")
        // the name itself is a text rule: live locales only (the others read English, or their transform of it)
        if ((BASE_LOCALES as readonly string[]).includes(locale)) assert.equal(messages.tasks.meta.line_bisection.displayName, locale === "de" ? "Die Mitte markieren" : "Mark the Middle")
    }
    const de = read("de")
    // the specification's sentences, verbatim
    assert.equal(de.pages.instructorSession.results.presenter.emptyStates.line_bisection, "Noch kein vollständiges Ergebnis. Pro Kombination aus Länge und Lage fehlen ausreichend gültige Markierungen.")
    assert.equal(de.pages.instructorSession.results.presenter.annotations.line_bisection_smallGroup, "Kleine Gruppe – kleine Seitenabweichungen können zufällig schwanken")
    assert.equal(de.pages.instructorSession.results.presenter.labels.lbAxis, "links ← Abweichung in % der gesamten Linienlänge → rechts")
    assert.equal(de.tasks.library.line_bisection.teachingNote, "Bei Linienhalbierungen wurden häufig kleine Linksabweichungen gefunden, die Pseudoneglect genannt werden. Ihre Größe hängt von Aufgabe, Darstellung und Bedienung ab. In unserer kurzen Runde kann der Mittelwert auch bei null oder rechts liegen. Ein Klassenmittel und die Streuung einzelner Schätzungen beantworten verschiedene Fragen.")
    assert.ok(de.tasks.library.line_bisection.discussionQuestions.startsWith("Weshalb teilen wir die Abweichung durch die Linienlänge? Könnte dieselbe Verschiebung in Bildpunkten bei einer kurzen Linie stärker ins Gewicht fallen?"))
})
// --- 1.1 (v0.20.9): the adjustable marker (a lecturer's wish) -----------------

// the marker of one line: the first press at `first` % and the confirmed marker at `final` % of the
// line from its middle, `adjustments` moves, confirmed `adjustMs` after the first press
function confirmed(target: LbItem, first: number, final: number, options: { index?: number; adjustments?: number; adjustMs?: number; limit?: boolean; firstAtMs?: number; finalX?: number } = {}): LbTrial {
    const xAt = (deviation: number) => target.midpoint + (deviation * target.length) / 100
    const press = (x: number) => ({ clientX: 100 + x, clientY: 50 + LB_GEOMETRY.LINE_Y, stageLeft: 100, stageTop: 50, devicePixelRatio: 1, method: "touch" as const })
    const firstAt = options.firstAtMs ?? 1000 + 900
    return buildLbTrialRecord({
        item: target,
        index: options.index ?? 0,
        end: { kind: "confirm", atMs: firstAt + (options.adjustMs ?? 1500), first: { ...press(xAt(first)), atMs: firstAt }, final: { ...press(options.finalX ?? xAt(final)), clientY: 50 + 10 }, adjustments: options.adjustments ?? (first === final ? 0 : 1), limit: options.limit ?? false },
        onsetMs: 1000,
        runStartMs: 0,
        readyInput: "touch",
        outsidePresses: 0,
        earlyPresses: 0,
        devicePixelRatio: 1,
        timestampIso: "2026-11-07T10:00:00.000Z",
        marking: "adjust"
    })
}

function adjustEnd(skipped = false): LbEndRecord {
    return { ...endRecord(skipped), marking: "adjust" }
}

test("the marking setting: 1 (the adjustable marker) by default, 0 the 1.0 protocol; clamped", () => {
    assert.equal(markingOf(undefined), "adjust")
    assert.equal(markingOf({ marking: 1 }), "adjust")
    assert.equal(markingOf({ marking: 0 }), "first")
    assert.equal(markingOf({ marking: "0" }), "first")
    assert.deepEqual(validateLineBisectionConfig({ marking: 5 }), { marking: 1 })
    assert.deepEqual(validateLineBisectionConfig({ marking: -1 }), { marking: 0 })
    assert.deepEqual(validateLineBisectionConfig(null), { marking: 1 })
    // the marker's own room: the "Confirm" row (44 px, 6 px below the field)
    assert.equal(LB_STAGE_MARKER.height, LB_STAGE.height + LB_MARKER.CONFIRM_GAP_PX + LB_MARKER.CONFIRM_ROW_PX)
    assert.equal(LB_MARKER.CONFIRM_ROW_PX >= 44, true)
    assert.equal(fitStageLayout(374, 844, LB_STAGE_MARKER), "portrait")
    assert.equal(fitStageLayout(374, 420, LB_STAGE_MARKER), null)
    assert.equal(fitStageLayout(374, 420, LB_STAGE), "portrait")
    // the marker stands above the band and reaches below the line; its cap is above the band
    assert.ok(LB_MARKER.CAP_TOP_Y < LB_MARKER.TOP_Y && LB_MARKER.TOP_Y < LB_BAND.top && LB_MARKER.BOTTOM_Y > LB_GEOMETRY.LINE_Y && LB_MARKER.BOTTOM_Y <= LB_BAND.bottom)
    assert.equal(LB_TIMING.ADJUST_LIMIT_MS, 20000)
})

test("the marker's handle: the cap and the stroke above the band grab the marker; the band keeps its own rule", () => {
    const markerX = 150
    // the cap (y 64 to 80) and the stroke above the band (y 80 to 106), within 22 px of the marker
    for (const y of [LB_MARKER.CAP_TOP_Y, 70, LB_MARKER.TOP_Y, 100, LB_BAND.top - 0.5]) {
        assert.equal(onMarkerHandle(markerX, y, markerX), true, String(y))
        assert.equal(onMarkerHandle(markerX + LB_MARKER.HANDLE_HALF_WIDTH_PX, y, markerX), true, String(y))
        assert.equal(onMarkerHandle(markerX - LB_MARKER.HANDLE_HALF_WIDTH_PX, y, markerX), true, String(y))
        assert.equal(onMarkerHandle(markerX + LB_MARKER.HANDLE_HALF_WIDTH_PX + 1, y, markerX), false, String(y))
    }
    // 8 px of slack above the cap, nothing higher
    assert.equal(onMarkerHandle(markerX, LB_MARKER.CAP_TOP_Y - LB_MARKER.HANDLE_SLACK_PX, markerX), true)
    assert.equal(onMarkerHandle(markerX, LB_MARKER.CAP_TOP_Y - LB_MARKER.HANDLE_SLACK_PX - 1, markerX), false)
    // the band (y 107 to 153) is never the handle: a press there moves the marker as before
    for (const y of [LB_BAND.top, LB_GEOMETRY.LINE_Y, LB_BAND.bottom]) assert.equal(onMarkerHandle(markerX, y, markerX), false, String(y))
    // without a marker there is no handle
    assert.equal(onMarkerHandle(markerX, 70, null), false)
    assert.equal(onMarkerHandle(Number.NaN, 70, markerX), false)
    // the handle lies outside the answer band: without it such a press would count as outside
    assert.equal(inAnswerBand(markerX, 70, { length: 180, midpoint: 144 }), false)
})

test("a confirmed marker: scored at the confirmed x exactly as 1.0 scored the first press; the first press, the adjustments and the time to Confirm in the record", () => {
    const target = item(180, 176, "L")
    const trial = confirmed(target, -10, -2, { adjustments: 2, adjustMs: 2340 })
    assert.equal(trial.outcome, "valid")
    assert.equal(trial.marking, "adjust")
    assert.ok(Math.abs((trial.deviation as number) + 2) < 1e-9)
    assert.equal(trial.firstX, 176 - 18)
    assert.equal(trial.x, 176 - 3.6)
    assert.equal(trial.adjustments, 2)
    assert.equal(trial.adjustMs, 2340)
    assert.equal(trial.adjustLimit, false)
    // the time to the first press stays the 1.0 rtMs
    assert.equal(trial.rtMs, 900)
    assert.equal(trial.inputMethod, "touch")
    // the same marking with the 1.0 protocol gives the same deviation
    assert.equal(marked(target, -2).deviation, trial.deviation)
    // a drag beyond an end leaves the marker at that end (y anywhere while dragging)
    const beyond = confirmed(target, 10, 0, { finalX: 400 })
    assert.equal(beyond.x, lineEndpoints(target).right)
    assert.equal(beyond.deviation, 50)
    // the 20 s limit: the marker counts where it stands, flagged
    const limit = confirmed(target, 3, 3, { adjustMs: LB_TIMING.ADJUST_LIMIT_MS, limit: true })
    assert.equal(limit.outcome, "valid")
    assert.equal(limit.adjustLimit, true)
    assert.equal(limit.adjustMs, 20000)
    // a first press later than the 10 s, or outside the band, is no marking
    assert.equal(confirmed(target, 0, 0, { firstAtMs: 1000 + LB_TIMING.LINE_LIMIT_MS + 1 }).outcome, "omission")
    assert.equal(confirmed(target, 0, 0, { firstAtMs: 1000 + LB_TIMING.LINE_LIMIT_MS + 1 }).firstX, null)
    // the 1.0 protocol: the first press is the estimate and its own first press
    const first = marked(target, 4)
    assert.equal(first.marking, "first")
    assert.equal(first.firstX, first.x)
    assert.equal(first.adjustments, 0)
    assert.equal(first.adjustMs, null)
    // an interruption after the first press is technically invalid, never a marking
    const voided = buildLbTrialRecord({ item: target, index: 0, end: { kind: "technical", reason: "hidden" }, onsetMs: 1000, runStartMs: 0, readyInput: "touch", outsidePresses: 0, earlyPresses: 0, devicePixelRatio: 1, timestampIso: "2026-11-07T10:00:00.000Z", marking: "adjust" })
    assert.equal(voided.outcome, "technical")
    assert.equal(voided.marking, "adjust")
    assert.equal(voided.firstX, null)
})

test("the summary with the marker: the marking, the share of adjusted markings, the mean adjustment, the limit count and the adjustment log (at most 50 keys, every string under 400)", () => {
    const plan = buildLineBisectionPlan(7)
    // every other line moved from +4 % to 0 %; the others confirmed where they were placed
    const main = plan.main.map((target, index) => (index % 2 === 0 ? confirmed(target, 4, 0, { index, adjustments: 1, adjustMs: 1200 }) : confirmed(target, 0, 0, { index, adjustMs: 800 })))
    const summary = computeLineBisectionSummary([...plan.practice.map((target, index) => confirmed(target, 0, 0, { index })), ...main, adjustEnd()]) as unknown as Record<string, unknown>
    assert.equal(summary.marking, "adjust")
    assert.equal(summary.signedDev, 0)
    assert.equal(summary.adjustedShare, 50)
    assert.equal(summary.adjustMean, 2)
    assert.equal(summary.adjustLimit, 0)
    const log = decodeAdjustLog(summary)
    assert.equal(log.length, 24)
    assert.equal(log[0]?.adjustments, 1)
    assert.equal(log[0]?.adjustMs, 1200)
    assert.equal(log[1]?.adjustments, 0)
    assert.ok(Math.abs((log[0]?.firstX as number) - (plan.main[0].midpoint + 0.04 * plan.main[0].length)) <= 0.005)
    assert.ok(Object.keys(summary).length <= 50, `${Object.keys(summary).length} keys`)
    // the worst case of the log: two-digit adjustments, the 20 s limit on every line, x near the field's edge
    const worst = plan.main.map((target, index) => confirmed(target, 49, -49, { index, adjustments: 150, adjustMs: LB_TIMING.ADJUST_LIMIT_MS, limit: true }))
    const worstSummary = computeLineBisectionSummary([...worst, adjustEnd()]) as unknown as Record<string, unknown>
    assert.equal(worstSummary.adjustLimit, 24)
    for (const [key, value] of Object.entries(worstSummary)) {
        if (typeof value === "string") {
            assert.ok(value.length <= 400, `${key}: ${value.length}`)
            assert.ok(!value.startsWith("-"), key)
        }
    }
    assert.deepEqual(decodeAdjustCode("131.50:2:153"), { firstX: 131.5, adjustments: 2, adjustMs: 1530, limit: false })
    assert.deepEqual(decodeAdjustCode("131.50:99:2000!"), { firstX: 131.5, adjustments: 99, adjustMs: 20000, limit: true })
    assert.equal(decodeAdjustCode("x"), null)
    assert.equal(adjustCodeOf(marked(item(120, 144, "R"), 0)), "x")
    // the 1.0 protocol: no adjustment values, an empty log
    const firstRun = computeLineBisectionSummary(completeRun(() => 0)) as unknown as Record<string, unknown>
    assert.equal(firstRun.marking, "first")
    assert.equal(firstRun.adjustedShare, null)
    assert.equal(firstRun.adjustMean, null)
    assert.equal(firstRun.adjustLimit, 0)
    assert.equal(firstRun.adjustLog, "")
    assert.deepEqual(decodeAdjustLog(firstRun), [])
    // the summary passes the ingest rules
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "line_bisection", taskVersion: "1.1", summary: worstSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 390, viewportHeight: 844 }, sentAtIso: "2026-11-07T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
})

test("the methods block names the marking and shows the adjustments (never a tile); a simulated class keeps the seed run's marking", () => {
    const plan = buildLineBisectionPlan(7)
    const adjusted = (shift: number) => computeLineBisectionSummary([...plan.main.map((target, index) => confirmed(target, shift, 0, { index, adjustments: shift === 0 ? 0 : 1 })), adjustEnd()]) as unknown as Record<string, unknown>
    const data = buildInstructorPresenterData("line_bisection", [adjusted(2), adjusted(0), person(0)])
    const rows = Object.fromEntries((data?.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.markingAdjust, 2)
    assert.equal(rows.markingFirst, 1)
    assert.equal(rows.adjustedShare, 50)
    assert.equal(rows.adjustMean, 1)
    assert.equal(rows.adjustLimit, 0)
    assert.ok(!lineBisectionPresenter.cards.some((card) => /adjust/i.test(card.id)))
    const random = seededRandom(17)
    for (let index = 0; index < 20; index++) {
        const summary = reconcileSimulatedLineBisectionSummary({}, adjusted(2), random)
        assert.equal(summary.marking, "adjust")
        assert.equal(decodeAdjustLog(summary).length, summary.mainTrials)
        const first = reconcileSimulatedLineBisectionSummary({}, person(0), random)
        // a summary from before 1.1 carries no marking: simulated with the 1.0 protocol
        const { marking: _absent, ...older } = adjusted(2)
        assert.equal(reconcileSimulatedLineBisectionSummary({}, older, random).marking, "first")
        assert.equal(first.marking, "first")
        assert.equal(first.adjustLog, "")
    }
    const records = simulateLineBisectionRecords(seededRandom(3), drawSimulatedLbProfile(seededRandom(3)), { method: "mouse", devicePixelRatio: 1, uiLanguage: "de", viewport: "1280x800" })
    const summary = computeLineBisectionSummary(records)
    assert.equal(summary.marking, "adjust")
    assert.ok((summary.validCount as number) > 0)
})

test("the marker's texts in both languages: the instruction, the start screen, the explanation, Confirm, the setting and the methods rows", () => {
    const instructions = getRuntimeReplacementTable("de", "line_bisection", "instructions")
    assert.equal(instructions.exact["Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast."], "Markiere möglichst genau die Mitte der Linie. Tippe oder klicke dort; es erscheint eine Markierung. Du kannst sie ziehen oder noch einmal tippen, um sie zu verschieben. Wähle dann „Bestätigen“. Benutze für alle Linien dieselbe Hand und dieselbe Eingabemethode. Es geht um deine Schätzung; du musst nicht besonders schnell sein.")
    const runner = getRuntimeReplacementTable("de", "line_bisection", "runner")
    assert.equal(runner.exact.Confirm, "Bestätigen")
    assert.equal(runner.exact["Tap the line, move the marker if needed, then confirm."], "Tippe auf die Linie, verschiebe die Markierung bei Bedarf und bestätige dann.")
    assert.equal(typeof runner.exact["Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines."], "string")
    const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
    const lookup = (messages: Record<string, unknown>, key: string): unknown => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    for (const locale of BASE_LOCALES) {
        const messages = read(locale)
        for (const key of LINE_BISECTION_LABEL_KEYS) assert.equal(typeof lookup(messages, key), "string", `${locale} ${key}`)
        assert.equal(typeof messages.tasks.meta.line_bisection.configFields.marking.label, "string")
        assert.equal(typeof messages.tasks.meta.line_bisection.configFields.marking.description, "string")
        // a number and its unit never break apart
        assert.doesNotMatch(String(lookup(messages, "pages.instructorSession.results.presenter.labels.lbAdjustLimit")), /\d (s|ms)(?![\p{L}\d])/u)
        assert.doesNotMatch(messages.tasks.library.line_bisection.studentAction, /\d (s|ms)(?![\p{L}\d])/u)
    }
    assert.equal(read("de").tasks.meta.line_bisection.configFields.marking.label, "Markieren")
})
