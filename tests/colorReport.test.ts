import assert from "node:assert/strict"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { fitStageLayout, isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import {
    binsOf,
    buildCcrTrialRecord,
    buildColorReportPlan,
    circularDistance,
    computeColorReportSummary,
    drawLoadOrder,
    effectReasonFor,
    errorBinOf,
    isRingPress,
    outcomeOf,
    paletteAngleFor,
    positionOffset,
    qualityCodeOf,
    reconcileSimulatedColorReportSummary,
    responseCodeOf,
    screenAngleOf,
    screenAngleOfPalette,
    signedError,
    simulatedBins,
    stepSelection,
    topSegment,
    CCR_BIN_KEYS,
    type CcrEndRecord,
    type CcrItem,
    type CcrLoad,
    type CcrRecord,
    type CcrStage,
    type CcrTechnical,
    type CcrTrial,
    type CcrTrialRecordInput
} from "../src/lib/tasks/colorReportLogic"
import { CCR_PALETTE, deriveColorReportPalette, linearSrgbOfHue, paletteColor } from "../src/lib/tasks/colorReportMaterials"
import { checkFramedPresentation, framesForDuration, frameIntervals, isFrameDue, medianFrameMs } from "../src/lib/tasks/frameTiming"
import {
    buildInstructorPresenterData,
    buildPairedContrast,
    buildPresenterPlotAxis,
    stripPresenterIndividuals,
    type InstructorPresenterSnapshot
} from "../src/lib/tasks/instructorPresenter"
import { createRng } from "../src/lib/tasks/taskMath"
import { createRng as lplCreateRng } from "../src/lib/tasks/locationProbabilityLogic"
import { captureStage, compareStage } from "../src/lib/tasks/stageGuard"
import { CCR_GENERATOR_VERSION, CCR_STAGE, CCR_STRUCTURE, CCR_THRESHOLDS, CCR_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.16.2: the continuous colour report with two or six colours

// --- helpers ------------------------------------------------------------------

function item(load: CcrLoad, targetColor = 100, rotation = 0, targetPosition = 1): CcrItem {
    const positions = load === 2 ? [targetPosition, (targetPosition % 8) + 1] : [1, 2, 3, 4, 5, 6].map((index) => ((targetPosition + index - 2) % 8) + 1)
    const sorted = [...positions].sort((a, b) => a - b)
    return { load, positions: sorted, colors: sorted.map((position, index) => (position === targetPosition ? targetColor : (targetColor + 60 * (index + 1)) % 360)), targetPosition, targetColor, rotation }
}

function trial(load: CcrLoad, options: { response?: number | null; target?: number; technical?: CcrTechnical | null; stage?: CcrStage; index?: number; confirmMs?: number; method?: CcrTrial["inputMethod"] } = {}): CcrTrial {
    const target = options.target ?? 100
    const response = options.response === undefined ? target : options.response
    const technical = options.technical ?? null
    const answered = technical === "hidden" || technical === "width" || technical === "zoom" || technical === "pinch" || technical === "stage" || technical === "orientation" ? null : response
    const signed = answered === null ? null : signedError(target, answered)
    const stage = options.stage ?? "main"
    const index = options.index ?? 0
    return {
        kind: "trial",
        ...item(load, target),
        stage,
        isPractice: stage !== "main",
        trialIndex: index,
        block: stage === "main" ? (index < 24 ? 1 : 2) : 0,
        response: answered,
        signedError: signed,
        absError: signed === null ? null : Math.abs(signed),
        omission: technical === null && answered === null,
        technical,
        confirmMs: answered === null ? null : options.confirmMs ?? 2000,
        firstSelectMs: answered === null ? null : 900,
        selectionChanges: answered === null ? 0 : 2,
        inputMethod: answered === null ? null : options.method ?? "mouse",
        frameMs: 16.667,
        arrayFrames: 12,
        arrayPlannedMs: 200,
        arrayMs: 200.1,
        arrayLongestFrameMs: 17.1,
        arrayIntervals: Array(12).fill(16.67),
        fixationMs: 500,
        retentionMs: 900,
        timestampIso: "2026-10-14T10:00:00.000Z"
    }
}

function end(overrides: Partial<CcrEndRecord> = {}): CcrEndRecord {
    return { kind: "end", skipped: false, seed: 4242, generatorVersion: CCR_GENERATOR_VERSION, uiLanguage: "de", frameMsPractice: 16.67, frameMsBlock1: 16.668, frameMsBlock2: 16.665, ...overrides }
}

// a complete run: 24 trials per load with the given absolute errors (cycled),
// alternating loads, the first 24 in block 1
function run(errors2: number[], errors6: number[], options: { omit2?: number; omit6?: number; tech2?: number; tech6?: number } = {}): CcrRecord[] {
    const records: CcrRecord[] = []
    let index = 0
    for (let k = 0; k < 24; k++) {
        for (const load of [2, 6] as const) {
            const errors = load === 2 ? errors2 : errors6
            const omitted = k < (load === 2 ? options.omit2 ?? 0 : options.omit6 ?? 0)
            const technical = !omitted && k >= 24 - (load === 2 ? options.tech2 ?? 0 : options.tech6 ?? 0)
            const error = errors[k % errors.length]
            records.push(trial(load, { index, response: omitted ? null : (100 + error) % 360, technical: technical ? "hidden" : null }))
            index++
        }
    }
    records.push(end())
    return records
}

function summaryOf(records: CcrRecord[]): Record<string, unknown> {
    return computeColorReportSummary(records) as unknown as Record<string, unknown>
}

// --- palette ------------------------------------------------------------------------

test("palette: 180 hues on the CIELAB circle, frozen, inside sRGB without clipping, all distinct", () => {
    assert.equal(CCR_PALETTE.length, 180)
    assert.deepEqual([...CCR_PALETTE], deriveColorReportPalette())
    for (let hue = 0; hue < 360; hue += 2) {
        for (const channel of linearSrgbOfHue(hue)) {
            assert.ok(channel > 0 && channel < 1, `hue ${hue}: linear channel ${channel}`)
        }
    }
    assert.equal(new Set(CCR_PALETTE).size, 180)
    for (const color of CCR_PALETTE) assert.match(color, /^#[0-9a-f]{6}$/)
    assert.equal(paletteColor(0), CCR_PALETTE[0])
    assert.equal(paletteColor(358), CCR_PALETTE[179])
    assert.equal(paletteColor(360), CCR_PALETTE[0])
    assert.equal(paletteColor(-2), CCR_PALETTE[179])
})

// --- angles -------------------------------------------------------------------------

test("angles: rotation first, then rounding to the even palette angle, ties clockwise", () => {
    // the specification's examples
    assert.equal(paletteAngleFor(47, 37), 10)
    assert.equal(paletteAngleFor(48, 37), 12)
    // a boundary belongs to the next segment clockwise
    assert.equal(paletteAngleFor(1, 0), 2)
    assert.equal(paletteAngleFor(0.999, 0), 0)
    assert.equal(paletteAngleFor(359, 0), 0)
    assert.equal(paletteAngleFor(358.9, 0), 358)
    // the screen angle is not rounded before the rotation is taken off
    assert.equal(paletteAngleFor(47.6, 37), 10)
    // screen angles: 0 at the top, clockwise
    assert.equal(screenAngleOf(0, -10), 0)
    assert.equal(screenAngleOf(10, 0), 90)
    assert.equal(screenAngleOf(0, 10), 180)
    assert.equal(screenAngleOf(-10, 0), 270)
    // the segment at the screen angle of (target + rotation) has the target's colour, for every rotation
    for (let rotation = 0; rotation < 360; rotation++) {
        for (const target of [0, 2, 100, 178, 180, 358]) {
            assert.equal(paletteAngleFor(screenAngleOfPalette(target, rotation), rotation), target, `${target} @ ${rotation}`)
            assert.equal(paletteAngleFor(screenAngleOfPalette(target, rotation) + 0.99, rotation), target)
            assert.equal(paletteAngleFor(screenAngleOfPalette(target, rotation) - 0.99, rotation), target)
        }
    }
    // the marker sits at (palette + rotation) mod 360
    assert.equal(screenAngleOfPalette(350, 20), 10)
})

test("keyboard: the first arrow starts at the segment nearest the top and moves one step from it; every press moves 2 (Shift 10) degrees and wraps", () => {
    assert.equal(topSegment(0), 0)
    assert.equal(topSegment(37), 324)
    assert.equal(topSegment(1), 0)
    assert.equal(topSegment(359), 2)
    // the specification: "startet beim Farbsegment ... und bewegt sich um den jeweiligen Schritt"
    assert.equal(stepSelection(null, 37, 1, false), 326)
    assert.equal(stepSelection(null, 37, -1, false), 322)
    assert.equal(stepSelection(null, 37, 1, true), 334)
    assert.equal(stepSelection(null, 37, -1, true), 314)
    assert.equal(stepSelection(null, 0, -1, false), 358)
    assert.equal(stepSelection(null, 0, 1, true), 10)
    assert.equal(stepSelection(324, 37, 1, false), 326)
    assert.equal(stepSelection(358, 0, 1, false), 0)
    assert.equal(stepSelection(0, 0, -1, false), 358)
    assert.equal(stepSelection(354, 0, 1, true), 4)
    assert.equal(stepSelection(4, 0, -1, true), 354)
    // mouse, touch and keys reaching the same segment give the same answer
    const rotation = 123
    const keyed = [1, 1, 1].reduce<number | null>((selection) => stepSelection(selection, rotation, 1, false), null)
    assert.equal(paletteAngleFor(screenAngleOfPalette(keyed as number, rotation), rotation), keyed)
})

test("errors: shortest circular difference, signed in [-180, 180), absolute 0 to 180", () => {
    assert.equal(signedError(358, 0), 2)
    assert.equal(Math.abs(signedError(358, 0)), 2)
    assert.equal(signedError(0, 358), -2)
    assert.equal(signedError(100, 100), 0)
    assert.equal(signedError(0, 180), -180)
    assert.equal(circularDistance(0, 180), 180)
    assert.equal(circularDistance(90, 270), 180)
    const random = createRng(9)
    for (let index = 0; index < 2000; index++) {
        const a = 2 * Math.floor(random() * 180)
        const b = 2 * Math.floor(random() * 180)
        const error = signedError(a, b)
        assert.ok(error >= -180 && error < 180, `${a} -> ${b}: ${error}`)
        assert.equal(((a + error) % 360 + 360) % 360, b)
    }
    assert.deepEqual([0, 29, 30, 59, 60, 149, 150, 178, 180].map(errorBinOf), [0, 0, 1, 1, 2, 4, 5, 5, 5])
})

test("geometry: eight positions on radius 80, position 1 at the top, clockwise; a press counts on the ring or up to 12 px outside", () => {
    const top = positionOffset(1)
    assert.ok(Math.abs(top.x) < 1e-9 && Math.abs(top.y + 80) < 1e-9)
    const right = positionOffset(3)
    assert.ok(Math.abs(right.x - 80) < 1e-9 && Math.abs(right.y) < 1e-9)
    assert.ok(Math.abs(positionOffset(5).y - 80) < 1e-9)
    assert.equal(isRingPress(0, -107), false)
    assert.equal(isRingPress(0, -108), true)
    assert.equal(isRingPress(132, 0), true)
    assert.equal(isRingPress(144, 0), true)
    assert.equal(isRingPress(144.5, 0), false)
})

// --- the generator ---------------------------------------------------------------------

function checkPlan(seed: number) {
    const plan = buildColorReportPlan(seed)
    assert.equal(plan.generatorVersion, CCR_GENERATOR_VERSION)
    assert.equal(plan.demo.load, 2)
    assert.equal(plan.practice.length, CCR_STRUCTURE.PRACTICE_TRIALS)
    assert.equal(plan.practice.filter((entry) => entry.load === 2).length, 3)
    assert.equal(plan.main.length, CCR_STRUCTURE.MAIN_TRIALS)
    const loads = plan.main.map((entry) => entry.load)
    let run = 1
    for (let index = 1; index < loads.length; index++) {
        run = loads[index] === loads[index - 1] ? run + 1 : 1
        assert.ok(run <= CCR_STRUCTURE.MAX_RUN, `seed ${seed}: run of ${run}`)
    }
    for (const block of [0, 1]) {
        const slice = plan.main.slice(block * 24, block * 24 + 24)
        assert.equal(slice.filter((entry) => entry.load === 2).length, 12, `seed ${seed} block ${block}`)
    }
    for (const load of [2, 6] as const) {
        const trials = plan.main.filter((entry) => entry.load === load)
        assert.equal(trials.length, 24)
        for (let position = 1; position <= 8; position++) {
            assert.equal(trials.filter((entry) => entry.targetPosition === position).length, 3, `seed ${seed} load ${load} position ${position}`)
        }
        for (let sector = 0; sector < 12; sector++) {
            assert.equal(trials.filter((entry) => Math.floor(entry.targetColor / 30) === sector).length, 2, `seed ${seed} load ${load} sector ${sector}`)
        }
    }
    for (const entry of [plan.demo, ...plan.practice, ...plan.main]) {
        assert.equal(entry.positions.length, entry.load)
        assert.equal(new Set(entry.positions).size, entry.load)
        assert.ok(entry.positions.every((position) => Number.isInteger(position) && position >= 1 && position <= 8))
        assert.deepEqual(entry.positions, [...entry.positions].sort((a, b) => a - b))
        assert.ok(entry.positions.includes(entry.targetPosition))
        assert.equal(entry.colors[entry.positions.indexOf(entry.targetPosition)], entry.targetColor)
        assert.ok(entry.colors.every((color) => Number.isInteger(color) && color % 2 === 0 && color >= 0 && color <= 358))
        for (let a = 0; a < entry.colors.length; a++) {
            for (let b = a + 1; b < entry.colors.length; b++) {
                assert.ok(circularDistance(entry.colors[a], entry.colors[b]) >= 30, `seed ${seed}: ${entry.colors}`)
            }
        }
        assert.ok(Number.isInteger(entry.rotation) && entry.rotation >= 0 && entry.rotation <= 359)
    }
}

test("generator: 1000 seeds keep every count and balance rule; the same seed and version give the same sequence", () => {
    for (let seed = 1; seed <= 1000; seed++) checkPlan(seed * 7919)
    assert.deepEqual(buildColorReportPlan(123456), buildColorReportPlan(123456))
    assert.notDeepEqual(buildColorReportPlan(1).main, buildColorReportPlan(2).main)
    // rotations are drawn independently: they spread over the circle
    const rotations = buildColorReportPlan(77).main.map((entry) => entry.rotation)
    assert.ok(new Set(rotations).size > 30)
})

test("generator: the load order keeps 12 per load per block and at most three in a row, across the block boundary too", () => {
    for (let seed = 1; seed <= 300; seed++) {
        const order = drawLoadOrder(createRng(seed))
        assert.equal(order.length, 48)
        assert.equal(order.slice(0, 24).filter((load) => load === 2).length, 12)
        assert.equal(order.slice(24).filter((load) => load === 2).length, 12)
        let run = 1
        for (let index = 1; index < 48; index++) {
            run = order[index] === order[index - 1] ? run + 1 : 1
            assert.ok(run <= 3)
        }
    }
})

test("the seeded generator moved to taskMath and still serves Letter Search", () => {
    assert.equal(lplCreateRng, createRng)
    const a = createRng(42)
    const b = createRng(42)
    for (let index = 0; index < 10; index++) assert.equal(a(), b())
})

// --- scoring ----------------------------------------------------------------------------

test("scoring: all valid; the difference is 6 minus 2; bins, counts and strings", () => {
    const summary = computeColorReportSummary(run([10, 20], [40, 60]))
    assert.equal(summary.err2, 15)
    assert.equal(summary.err6, 50)
    assert.equal(summary.loadEffect, 35)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.valid2, 24)
    assert.equal(summary.omit2, 0)
    assert.equal(summary.tech6, 0)
    assert.equal(summary.confirmed2Pct, 100)
    assert.equal(summary.e2b1Pct, 100)
    assert.equal(summary.e6b2Pct, 50)
    assert.equal(summary.e6b3Pct, 50)
    assert.equal(summary.mainTrials, 48)
    assert.equal(summary.responses.split(",").length, 48)
    assert.equal(summary.qualityCodes, "v".repeat(48))
    assert.equal(summary.confirmTimes.split(",").length, 48)
    // the per-trial first selections and measured array durations
    assert.deepEqual(summary.firstSelectTimes.split(","), Array(48).fill("900"))
    assert.deepEqual(summary.arrayDurations.split(","), Array(48).fill("200.1"))
    // no cell starts with a minus sign: the CSV would guard it as a formula
    assert.equal(computeColorReportSummary(run([10], [40], { omit2: 3 })).confirmTimes.startsWith("x"), true)
    assert.equal(computeColorReportSummary(run([10], [40], { omit2: 3 })).confirmTimes.includes("-"), false)
    assert.equal(summary.seed, 4242)
    assert.equal(summary.generatorVersion, CCR_GENERATOR_VERSION)
    assert.equal(summary.frameMsB1, 16.67)
    assert.equal(summary.arrayFramesB1, 12)
    assert.equal(summary.inputMouse, 48)
    assert.equal(summary.rt2, 2000)
    // a negative difference is kept as such
    assert.equal(computeColorReportSummary(run([40], [30])).loadEffect, -10)
})

test("scoring: omissions only at 6 colours (9 of 24 leave 15 valid): no personal difference, the reason named", () => {
    const summary = computeColorReportSummary(run([10], [40], { omit6: 9 }))
    assert.equal(summary.valid6, 15)
    assert.equal(summary.omit6, 9)
    assert.equal(summary.loadEffect, null)
    assert.equal(summary.effectReason, "tooFewValid6")
    // the means of the valid answers are still reported
    assert.equal(summary.err6, 40)
    assert.equal(summary.confirmed6Pct, 62.5)
    assert.equal(summary.qualityCodes.split("").filter((code) => code === "o").length, 9)
    // exactly 16 valid answers qualify
    assert.equal(computeColorReportSummary(run([10], [40], { omit6: 8 })).effectReason, null)
    assert.equal(effectReasonFor(15, 15), "tooFewValidBoth")
    assert.equal(effectReasonFor(15, 16), "tooFewValid2")
})

test("scoring: technical trials count in the denominators, never as 0 or 180 degrees", () => {
    const summary = computeColorReportSummary(run([20], [50], { tech2: 4 }))
    assert.equal(summary.tech2, 4)
    assert.equal(summary.valid2, 20)
    assert.equal(summary.err2, 20)
    assert.equal(summary.loadEffect, 30)
    assert.equal(summary.techHidden, 4)
    // the hidden page interrupted 4 answer phases: no confirmation, no omission
    assert.equal(summary.confirmed2Pct, 83.3)
    assert.equal(summary.omit2, 0)
    assert.ok(summary.responses.split(",").includes("t"))
    // a frame fault keeps the response in the record but not in the scoring
    const timing = [trial(2, { response: 0, target: 100, technical: "frameStall" }), trial(2, { response: 110, target: 100 }), end()]
    const scored = computeColorReportSummary(timing)
    assert.equal(scored.err2, 10)
    assert.equal(scored.techTiming, 1)
    assert.equal(scored.qualityCodes, "fv")
    // its confirmation counts as confirmed (the technical trial has a card of its own), and its angle stays in the answers
    assert.equal(scored.valid2, 1)
    assert.equal(scored.tech2, 1)
    assert.equal(scored.confirmed2Pct, 100)
    assert.equal(scored.responses, "t0,110")
    assert.equal(responseCodeOf({ technical: "durationDeviation", response: 12 }), "t12")
    assert.equal(responseCodeOf({ technical: "hidden", response: null }), "t")
    assert.equal(responseCodeOf({ technical: null, response: null }), "o")
    assert.equal(responseCodeOf({ technical: null, response: 358 }), "358")
    // with frame faults and omissions only, confirmed + omissions = 24
    const mixed = computeColorReportSummary([
        ...Array.from({ length: 6 }, (_, index) => trial(6, { index, response: 120, technical: "frameStall" })),
        ...Array.from({ length: 6 }, (_, index) => trial(6, { index: 6 + index, response: null })),
        ...Array.from({ length: 12 }, (_, index) => trial(6, { index: 12 + index, response: 130 })),
        end()
    ])
    assert.equal(mixed.confirmed6Pct, 75)
    assert.equal(mixed.omit6, 6)
    assert.equal(mixed.tech6, 6)
    assert.equal(mixed.valid6, 12)
    assert.equal(qualityCodeOf({ technical: "durationDeviation", response: 4 }), "d")
    assert.equal(qualityCodeOf({ technical: "zoom", response: null }), "z")
    assert.equal(qualityCodeOf({ technical: "orientation", response: null }), "g")
})

function recordInput(overrides: Partial<CcrTrialRecordInput> = {}): CcrTrialRecordInput {
    const frame = 1000 / 60
    return {
        item: item(6, 100, 37),
        stage: "main",
        index: 30,
        end: { kind: "confirm" },
        selection: 112,
        responseOnsetMs: 10000,
        endMs: 12500,
        input: { firstSelectMs: 900, changes: 3, method: "mouse" },
        frameMs: frame,
        arrayFrames: 12,
        log: { onsets: { fixation: 8400, array: 8900, retention: 8900 + 12 * frame, response: 8900 + 12 * frame + 900 }, intervals: { array: Array(12).fill(frame) } },
        timestampIso: "2026-10-14T10:00:00.000Z",
        ...overrides
    }
}

test("trial records: only a colour confirmed within 8 s is an answer; an interruption voids the answer phase; a frame fault keeps the confirmed angle", () => {
    // a valid confirmation
    const valid = buildCcrTrialRecord(recordInput())
    assert.equal(valid.response, 112)
    assert.equal(valid.signedError, 12)
    assert.equal(valid.absError, 12)
    assert.equal(valid.omission, false)
    assert.equal(valid.technical, null)
    assert.equal(valid.confirmMs, 2500)
    assert.equal(valid.firstSelectMs, 900)
    assert.equal(valid.inputMethod, "mouse")
    assert.equal(valid.block, 2)
    assert.equal(valid.arrayMs, 200)
    assert.equal(valid.arrayPlannedMs, 200)
    assert.equal(valid.fixationMs, 500)
    assert.equal(valid.retentionMs, 900)
    assert.equal(outcomeOf(valid), "valid")
    // exactly at the limit still counts
    assert.equal(buildCcrTrialRecord(recordInput({ endMs: 10000 + CCR_TIMING.RESPONSE_LIMIT_MS })).response, 112)
    // the time limit with a selection on the wheel: an omission, the selection is not taken
    const timeout = buildCcrTrialRecord(recordInput({ end: { kind: "timeout" }, endMs: 18000 }))
    assert.equal(timeout.response, null)
    assert.equal(timeout.omission, true)
    assert.equal(timeout.technical, null)
    assert.equal(timeout.confirmMs, null)
    assert.equal(timeout.inputMethod, null)
    assert.equal(timeout.firstSelectMs, 900)
    assert.equal(outcomeOf(timeout), "omission")
    // a confirmation after 8000 ms (a late timer): an omission
    const late = buildCcrTrialRecord(recordInput({ endMs: 10000 + CCR_TIMING.RESPONSE_LIMIT_MS + 1 }))
    assert.equal(late.response, null)
    assert.equal(late.omission, true)
    assert.equal(late.confirmMs, null)
    // an interruption with a selection on the wheel: technically invalid, never an omission
    const hidden = buildCcrTrialRecord(recordInput({ end: { kind: "technical", reason: "hidden" } }))
    assert.equal(hidden.response, null)
    assert.equal(hidden.omission, false)
    assert.equal(hidden.technical, "hidden")
    assert.equal(responseCodeOf(hidden), "t")
    // a stalled array frame: technically invalid, the confirmed angle kept
    const frame = 1000 / 60
    const stalled = buildCcrTrialRecord(recordInput({ log: { onsets: { fixation: 8400, array: 8900, retention: 8900 + 13 * frame, response: 8900 + 13 * frame + 900 }, intervals: { array: [...Array(11).fill(frame), 2 * frame] } } }))
    assert.equal(stalled.technical, "frameStall")
    assert.equal(stalled.response, 112)
    assert.equal(stalled.omission, false)
    assert.equal(outcomeOf(stalled), "technical")
    assert.equal(responseCodeOf(stalled), "t112")
    assert.equal(qualityCodeOf(stalled), "f")
    // the untimed try-out has no limit and no frame check
    const demo = buildCcrTrialRecord(recordInput({ stage: "demo", index: 0, frameMs: null, arrayFrames: null, endMs: 40000, log: { onsets: { response: 10000 }, intervals: {} } }))
    assert.equal(demo.response, 112)
    assert.equal(demo.technical, null)
    assert.equal(demo.isPractice, true)
    assert.equal(demo.block, 0)
    assert.equal(demo.arrayMs, null)
})

test("scoring: a selection without confirmation at the deadline is an omission; practice and demo never reach a value", () => {
    const omitted = buildCcrTrialRecord(recordInput({ end: { kind: "timeout" }, endMs: 18000 }))
    assert.equal(omitted.omission, true)
    const records: CcrRecord[] = [
        ...Array.from({ length: 6 }, (_, index) => trial(index % 2 === 0 ? 2 : 6, { stage: "practice", index, response: 280 })),
        trial(2, { stage: "demo", response: 280 }),
        ...run([10], [30]).filter((record) => record.kind === "trial")
    ]
    records.push(end())
    const summary = computeColorReportSummary(records)
    assert.equal(summary.err2, 10)
    assert.equal(summary.err6, 30)
    assert.equal(summary.mainTrials, 48)
})

test("scoring: a skipped task gives no values and the reason", () => {
    const summary = computeColorReportSummary([end({ skipped: true })])
    assert.equal(summary.skipped, true)
    assert.equal(summary.effectReason, "skipped")
    assert.equal(summary.loadEffect, null)
    assert.equal(summary.valid2, null)
    assert.equal(summary.omit6, null)
    assert.equal(summary.mainTrials, 0)
    assert.equal(summary.responses, "")
})

test("summary: flat, at most 60 keys, strings of at most 400 characters; it passes the ingest", () => {
    const summary = summaryOf(run([10, 178], [60, 179]))
    assert.ok(Object.keys(summary).length <= 60, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value), key)
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    // the longest strings: a confirmed angle of three digits after "t", the capped times
    const longest = summaryOf([
        ...Array.from({ length: 48 }, (_, index) => ({ ...trial(index % 2 === 0 ? 2 : 6, { index, target: 100, response: 358, technical: "frameStall" }), firstSelectMs: 123456, arrayMs: 123456.78 })),
        end()
    ])
    assert.equal(longest.responses, Array(48).fill("t358").join(","))
    assert.equal(longest.firstSelectTimes, Array(48).fill("99999").join(","))
    assert.equal(longest.arrayDurations, Array(48).fill("9999.9").join(","))
    for (const key of ["responses", "qualityCodes", "confirmTimes", "firstSelectTimes", "arrayDurations"]) {
        assert.ok((longest[key] as string).length <= 400, `${key}: ${(longest[key] as string).length}`)
    }
    // a missing time is x, never a negative number
    const missing = summaryOf([{ ...trial(2, { response: null }), firstSelectMs: null, arrayMs: null }, { ...trial(2), firstSelectMs: -3 }, end()])
    assert.equal(missing.firstSelectTimes, "x,0")
    assert.equal(missing.arrayDurations, "x,200.1")
    const payload = {
        version: "1.0",
        sessionCode: "CCR123",
        clientId: "client-1",
        summaryId: "summary-1",
        taskName: "color_report",
        taskVersion: "1.0",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: new Date().toISOString()
    }
    assert.equal(parseSummaryEvent(payload).ok, true)
})

test("summary: no quality rates of its own (the task's 16-answer rule decides), and never qualityExclude", () => {
    const summary = summaryOf(run([10], [40], { omit2: 20, omit6: 20 }))
    assert.equal("timeoutRate" in summary, false)
    assert.equal("suspectCount" in summary, false)
    assert.equal("qualityExclude" in summary, false)
})

// --- presentation timing -------------------------------------------------------------------

test("frame timing: the median of the intervals, frames for 200 ms, and the technical rules", () => {
    const at60 = Array.from({ length: 61 }, (_, index) => index * (1000 / 60))
    const median = medianFrameMs(frameIntervals(at60))
    assert.ok(median !== null && Math.abs(median - 16.667) < 0.01)
    assert.equal(framesForDuration(CCR_TIMING.ARRAY_MS, 1000 / 60), 12)
    assert.equal(framesForDuration(CCR_TIMING.ARRAY_MS, 1000 / 120), 24)
    assert.equal(framesForDuration(CCR_TIMING.ARRAY_MS, 1000 / 50), 10)
    assert.equal(framesForDuration(CCR_TIMING.ARRAY_MS, 1000 / 144), 29)
    assert.equal(medianFrameMs([]), null)
    assert.equal(medianFrameMs([500, 500, 500]), null)
    const frame = 1000 / 60
    const regular = checkFramedPresentation({ frames: 12, frameMs: frame, onsetMs: 1000, offsetMs: 1000 + 12 * frame, intervals: Array(12).fill(frame) })
    assert.equal(regular.fault, null)
    assert.ok(Math.abs(regular.plannedMs - 200) < 1e-9)
    // one stalled frame: an interval over 1.5 median frames
    const stalled = checkFramedPresentation({ frames: 12, frameMs: frame, onsetMs: 1000, offsetMs: 1000 + 13 * frame, intervals: [...Array(11).fill(frame), 2 * frame] })
    assert.equal(stalled.fault, "frameStall")
    // no single long interval, but the total misses the plan by more than a frame
    const drifting = checkFramedPresentation({ frames: 12, frameMs: frame, onsetMs: 1000, offsetMs: 1000 + 12 * 1.15 * frame, intervals: Array(12).fill(1.15 * frame) })
    assert.equal(drifting.fault, "durationDeviation")
    const slightlyLong = checkFramedPresentation({ frames: 12, frameMs: frame, onsetMs: 1000, offsetMs: 1000 + 12 * 1.05 * frame, intervals: Array(12).fill(1.05 * frame) })
    assert.equal(slightlyLong.fault, null)
    // a timed step switches at the frame boundary nearest to its plan
    assert.equal(isFrameDue(0, 891.7, frame, 900), true)
    assert.equal(isFrameDue(0, 883.3, frame, 900), false)
})

test("stage guard: the stimulus area's size and horizontal position and the orientation count; a height change alone does not", () => {
    const start = captureStage({ innerWidth: 390, innerHeight: 844, devicePixelRatio: 3, visualViewport: { scale: 1 } }, { stage: { left: 35, width: 320, height: 320 }, orientation: "portrait-primary" })
    assert.deepEqual(start.stage, { left: 35, width: 320, height: 320 })
    assert.equal(compareStage(start, { ...start, height: 760 }), null)
    assert.equal(compareStage(start, { ...start, stage: { left: 35.2, width: 320, height: 320 } }), null)
    assert.equal(compareStage(start, { ...start, stage: { left: 20, width: 320, height: 320 } }), "stage")
    assert.equal(compareStage(start, { ...start, stage: { left: 35, width: 300, height: 300 } }), "stage")
    assert.equal(compareStage(start, { ...start, orientation: "landscape-primary", width: 844, height: 390 }), "orientation")
    assert.equal(compareStage(start, { ...start, devicePixelRatio: 3.3 }), "zoom")
    // a snapshot without the area or the orientation compares as before
    const plain = captureStage({ innerWidth: 1366, innerHeight: 768 })
    assert.deepEqual(plain, { width: 1366, height: 768, devicePixelRatio: 1, scale: 1 })
    assert.equal(compareStage(plain, { ...plain, stage: { left: 0, width: 1, height: 1 } }), null)
})

test("room: the 320 x 320 field with its confirm row, or the landscape layout; a 336 px window passes", () => {
    const definition = taskDefinitions.color_report
    assert.deepEqual(definition.minStage, { width: 320, height: 420, landscape: { width: 480, height: 340 }, chrome: { width: 16, height: 40 } })
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 460 })
    const minima = windowMinimaFor(definition)
    assert.deepEqual(minima, [{ width: 336, height: 460 }, { width: 496, height: 380 }])
    assert.equal(isViewportTooSmall(336, 700, minima), false)
    assert.equal(isViewportTooSmall(320, 700, minima), true)
    assert.equal(isViewportTooSmall(390, 844, minima), false)
    // a landscape phone passes with the landscape layout, a tiny window with none
    assert.equal(isViewportTooSmall(844, 390, minima), false)
    assert.equal(isViewportTooSmall(600, 360, minima), true)
    // tasks without a landscape layout keep one minimum
    assert.equal(windowMinimaFor(taskDefinitions.font_size_jol).length, 1)
    assert.equal(fitStageLayout(336, 700, CCR_STAGE), "portrait")
    assert.equal(fitStageLayout(800, 390, CCR_STAGE), "landscape")
    assert.equal(fitStageLayout(470, 390, CCR_STAGE), null)
    assert.equal(fitStageLayout(300, 900, CCR_STAGE), null)
})

// --- the class ----------------------------------------------------------------------------

function personSummary(err2: number, err6: number, extras: Record<string, unknown> = {}): Record<string, unknown> {
    return { ...summaryOf(run([err2], [err6])), ...extras }
}

test("presenter: the headline is the mean of the personal differences; both series use exactly those people", () => {
    const people = [personSummary(10, 40), personSummary(20, 60), personSummary(30, 50), summaryOf(run([10], [40], { omit6: 9 })), summaryOf([end({ skipped: true })])]
    const presenter = buildInstructorPresenterData("color_report", people) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 3)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - 30) < 1e-9)
    assert.equal(presenter.plot?.series[0].metric?.count, 3)
    assert.equal(presenter.plot?.series[1].metric?.count, 3)
    assert.ok(Math.abs((presenter.plot?.series[0].metric?.mean ?? 0) - 20) < 1e-9)
    assert.ok(Math.abs((presenter.plot?.series[1].metric?.mean ?? 0) - 50) < 1e-9)
    assert.equal(presenter.plot?.domain, "fixed")
    assert.deepEqual(presenter.plot?.range, { min: 0, max: 180 })
    assert.deepEqual(presenter.plot?.individuals, [[10, 40], [20, 60], [30, 50]])
    // the omissions and confirmed shares count everyone who did not skip
    const omissions = presenter.cards.find((card) => card.id === "omit6")
    assert.equal(omissions?.metric?.count, 4)
    assert.ok(Math.abs((omissions?.metric?.mean ?? 0) - 9 / 4) < 1e-9)
    // the profile: the same three people, the denominators summed
    assert.equal(presenter.profile?.count, 3)
    assert.equal(presenter.profile?.series[0].denominator, 72)
    // all answers of the first two people lie in 0-29 degrees, those of the third (30) in 30-59
    assert.ok(Math.abs((presenter.profile?.series[0].metrics[0]?.mean ?? 0) - 200 / 3) < 1e-9)
    assert.ok(Math.abs((presenter.profile?.series[0].metrics[1]?.mean ?? 0) - 100 / 3) < 1e-9)
    assert.equal(presenter.profile?.bins.length, 6)
    // counts and reasons
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["skipped", 1], ["tooFew", 1]])
    assert.equal(presenter.mainResult?.valid, 3)
    // small group (2 to 9), no single observation, no "not clearly visible" (30 degrees)
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.color_report")
    assert.equal(presenter.singleObservation, undefined)
    assert.equal(presenter.heroNoteKey, undefined)
})

test("presenter: one person is a single observation; ten have no small-group line; under 5 degrees the sentence shows", () => {
    const one = buildInstructorPresenterData("color_report", [personSummary(10, 40)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, undefined)
    // the figure is that person's line, marked as such: no class means, no separate individual line, no profile
    assert.equal(one.plot?.singleObservation, true)
    assert.equal(one.plot?.individuals, undefined)
    assert.deepEqual(one.plot?.series.map((series) => series.metric?.mean), [10, 40])
    assert.equal(one.profile, undefined)
    // with a second person who is not evaluable it stays a single observation
    const oneOfTwo = buildInstructorPresenterData("color_report", [personSummary(10, 40), summaryOf(run([10], [40], { omit6: 10 }))]) as InstructorPresenterSnapshot
    assert.equal(oneOfTwo.plot?.singleObservation, true)
    assert.equal(oneOfTwo.profile, undefined)
    // from two evaluable people: class means, the individual lines and the profile
    const two = buildInstructorPresenterData("color_report", [personSummary(10, 40), personSummary(20, 50)]) as InstructorPresenterSnapshot
    assert.equal(two.singleObservation, undefined)
    assert.equal(two.plot?.singleObservation, undefined)
    assert.equal(two.plot?.individuals?.length, 2)
    assert.equal(two.profile?.count, 2)
    const ten = buildInstructorPresenterData("color_report", Array.from({ length: 10 }, (_, index) => personSummary(10 + index, 40 + index))) as InstructorPresenterSnapshot
    assert.equal(ten.smallGroup, undefined)
    assert.equal(ten.singleObservation, undefined)
    const unclear = buildInstructorPresenterData("color_report", [personSummary(20, 22), personSummary(20, 24)]) as InstructorPresenterSnapshot
    assert.equal(unclear.heroNoteKey, "pages.instructorSession.results.presenter.heroNotes.color_report")
    const reversed = buildInstructorPresenterData("color_report", [personSummary(30, 22), personSummary(30, 24)]) as InstructorPresenterSnapshot
    assert.equal(reversed.heroNoteKey, "pages.instructorSession.results.presenter.heroNotes.color_report")
    assert.ok(CCR_THRESHOLDS.UNCLEAR_EFFECT_DEG === 5)
})

test("presenter: with nobody evaluable only the specification's empty text", () => {
    const presenter = buildInstructorPresenterData("color_report", [summaryOf(run([10], [40], { omit2: 10 }))]) as InstructorPresenterSnapshot
    assert.equal(presenter.emptyKey, "pages.instructorSession.results.presenter.emptyStates.color_report")
    assert.equal(presenter.plot, null)
    assert.equal(presenter.profile, undefined)
})

test("presenter: every person weighs equally whatever the number of valid answers (pooling would differ)", () => {
    // A: 24 of 24 valid, 10 and 40 degrees (difference 30), all answers at 2 colours in 0-29 degrees
    const a = summaryOf(run([10], [40]))
    // B: 16 of 16 valid, 25 and 35 degrees (difference 10), at 2 colours 8 answers in 0-29 and 8 in 30-59 degrees
    const b = summaryOf(run([10, 40], [35], { omit2: 8, omit6: 8 }))
    assert.equal(a.valid2, 24)
    assert.equal(b.valid2, 16)
    assert.equal(b.valid6, 16)
    assert.equal(b.err2, 25)
    assert.equal(b.loadEffect, 10)
    assert.equal(b.e2b1Pct, 50)
    assert.equal(b.e2b2Pct, 50)
    const presenter = buildInstructorPresenterData("color_report", [a, b]) as InstructorPresenterSnapshot
    // the mean of the personal differences: (30 + 10) / 2 = 20; pooled answers would give 38 - 16 = 22
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - 20) < 1e-9)
    assert.ok(Math.abs((presenter.plot?.series[0].metric?.mean ?? 0) - 17.5) < 1e-9)
    assert.ok(Math.abs((presenter.plot?.series[1].metric?.mean ?? 0) - 37.5) < 1e-9)
    // the profile averages personal shares: bin 1 at 2 colours (100 + 50) / 2 = 75 %; pooled (24 + 8) / 40 would be 80 %
    assert.ok(Math.abs((presenter.profile?.series[0].metrics[0]?.mean ?? 0) - 75) < 1e-9)
    assert.ok(Math.abs((presenter.profile?.series[0].metrics[1]?.mean ?? 0) - 25) < 1e-9)
    assert.equal(presenter.profile?.series[0].denominator, 40)
})

test("presenter: the headline, the difference of the plotted class means and the paired panel give the same number", () => {
    // 21 answers at 10 and 3 at 12 degrees: 10.25, shown as 10.3; at 6 colours 20.0; the difference from the shown means is 9.7
    const rounded = summaryOf(run([...Array(21).fill(10), 12, 12, 12], [20]))
    assert.equal(rounded.err2, 10.3)
    assert.equal(rounded.err6, 20)
    assert.equal(rounded.loadEffect, 9.7)
    const people = [
        rounded,
        summaryOf(run([...Array(21).fill(10), 12, 12, 12], [...Array(23).fill(36), 37])),
        summaryOf(run([20], [...Array(22).fill(41), 44, 44])),
        personSummary(14, 31)
    ]
    const presenter = buildInstructorPresenterData("color_report", people) as InstructorPresenterSnapshot
    const paired = buildPairedContrast("color_report", people)
    const hero = presenter.hero.metric?.mean ?? NaN
    const seriesDifference = (presenter.plot?.series[1].metric?.mean ?? NaN) - (presenter.plot?.series[0].metric?.mean ?? NaN)
    assert.ok(Math.abs(hero - seriesDifference) < 1e-9, `${hero} vs ${seriesDifference}`)
    assert.ok(Math.abs(hero - (paired?.stats?.meanDiff ?? NaN)) < 1e-9, `${hero} vs ${paired?.stats?.meanDiff}`)
    assert.equal(paired?.stats?.n, 4)
})

test("presenter: the paired panel in degrees, and nothing per person in a publication", () => {
    const people = [personSummary(10, 40), personSummary(20, 60), personSummary(30, 45), personSummary(15, 50)]
    const paired = buildPairedContrast("color_report", people)
    assert.ok(paired && paired.stats)
    assert.equal(paired!.value?.unitLabel, "°")
    assert.ok(Math.abs(paired!.stats!.meanDiff - 30) < 1e-9)
    assert.equal(paired!.pairs.length, 4)
    const presenter = buildInstructorPresenterData("color_report", people) as InstructorPresenterSnapshot
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published.plot?.individuals, undefined)
    assert.equal(JSON.stringify(published).includes("individuals"), false)
    // the live snapshot keeps them
    assert.equal(presenter.plot?.individuals?.length, 4)
    assert.equal(stripPresenterIndividuals(null), null)
    // a fixed axis whatever the data
    const axis = buildPresenterPlotAxis(12, 44, "fixed", { format: "number" }, { min: 0, max: 180 })
    assert.equal(axis.domainMin, 0)
    assert.equal(axis.domainMax, 180)
    assert.deepEqual(axis.ticks, [180, 135, 90, 45, 0])
})

test("device split: available with 5 evaluable laptops and 5 phones; tablets and unknown counted apart", () => {
    const group = (count: number) => {
        const summaries = Array.from({ length: count }, (_, index) => personSummary(10 + index, 40 + index))
        return { count, presenter: buildInstructorPresenterData("color_report", summaries) as InstructorPresenterSnapshot, groups: null }
    }
    const five = evaluateDeviceSplit({ counts: { laptop: 5, phone: 5, tablet: 1, unknown: 1 }, laptop: group(5), phone: group(5) })
    assert.equal(five.available, true)
    assert.equal(five.smallGroups, true)
    assert.equal(five.restCount, 2)
    const short = evaluateDeviceSplit({ counts: { laptop: 6, phone: 4, tablet: 0, unknown: 0 }, laptop: group(6), phone: group(4) })
    assert.equal(short.available, false)
})

// --- rehearsal ------------------------------------------------------------------------------

test("simulation: the load effect follows the means, the bins sum to 100, the counts stay whole and within 24", () => {
    const seedSummary = summaryOf(run([12, 24], [40, 70], { omit6: 2, tech2: 1 }))
    const random = createRng(5)
    for (let index = 0; index < 50; index++) {
        const variant = reconcileSimulatedColorReportSummary({ ...seedSummary, err2: 999, loadEffect: 5 }, seedSummary, random)
        const err2 = variant.err2 as number
        const err6 = variant.err6 as number
        assert.equal(variant.loadEffect, Math.round((err6 - err2) * 10) / 10)
        for (const load of [2, 6] as const) {
            const total = binsOf(variant, load).reduce<number>((sum, value) => sum + (value ?? 0), 0)
            assert.ok(Math.abs(total - 100) < 0.05, `${load}: ${total}`)
        }
        assert.equal(variant.valid6, 22)
        assert.equal(variant.omit6, 2)
        assert.equal(variant.tech2, 1)
        assert.equal(variant.seed, seedSummary.seed)
        assert.equal(variant.responses, seedSummary.responses)
    }
    const shares = simulatedBins(20)
    assert.ok(shares[0] > shares[5])
    assert.equal(Math.round(shares.reduce((sum, share) => sum + share, 0) * 10) / 10, 100)
    // a skipped seed stays skipped
    const skipped = summaryOf([end({ skipped: true })])
    assert.equal(reconcileSimulatedColorReportSummary({ ...skipped }, skipped, random).skipped, true)
    // through the platform's simulation: a plausible class with the seed's pattern
    const event = {
        version: "1.0", sessionCode: "CCR1", clientId: "seed", summaryId: "seed-1", taskName: "color_report", taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "x", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: new Date().toISOString()
    } as SummaryEvent
    const effects = Array.from({ length: 30 }, (_, index) => buildSimulatedSummaryEvent(event, { rng: createRng(100 + index) }).summary.loadEffect as number)
    assert.ok(effects.every((value) => typeof value === "number"))
    const meanEffect = effects.reduce((sum, value) => sum + value, 0) / effects.length
    assert.ok(meanEffect > 15, `simulated class mean ${meanEffect}`)
    for (const key of CCR_BIN_KEYS[2]) assert.ok(key in seedSummary)
})

test("definition: experimental, neutral student name, the reveal closes collection, results held, ranked larger first", () => {
    const definition = taskDefinitions.color_report
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Colours in Memory")
    assert.equal(definition.instructorName, "Continuous colour report: two or six colours")
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.getValue({ loadEffect: 12.5 }), 12.5)
    assert.equal(definition.distribution.getValue({ loadEffect: null }), null)
    assert.equal(definition.assignmentFor, undefined)
    // v0.33.0: one setting, the larger load (tests/colorReportLargerLoad.test.ts)
    assert.deepEqual(definition.configFields.map((field) => field.key), ["largerLoad"])
})
