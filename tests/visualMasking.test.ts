import assert from "node:assert/strict"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildClassResultsSnapshot, classCentreValue } from "../src/lib/classResults"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { toCsv } from "../src/lib/server/csv"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { buildInstructorPresenterData, buildPairedContrast, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { tQuantile975 } from "../src/lib/tasks/statUtils"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { MSK_GENERATOR_VERSION, MSK_GEOMETRY, MSK_MATERIAL_VERSION, MSK_STAGE, MSK_STRUCTURE, MSK_THRESHOLDS, MSK_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import {
    buildVisualMaskingPlan,
    buildVisualMaskingTrialRecord,
    checkMaskingPresentation,
    computeVisualMaskingSummary,
    conditionAccuracy,
    countCrossings,
    decodeVisualMaskingCodes,
    digitOf,
    directionForKey,
    drawMask,
    drawSimulatedMaskingProfile,
    framePlanCode,
    framePlanFor,
    irregularDisplay,
    isEvaluable,
    MSK_CONDITIONS,
    MSK_DIRECTIONS,
    MSK_SEQUENCE_CONSTRAINTS,
    mskTrialsByCondition,
    omissionPctOf,
    reconcileSimulatedVisualMaskingSummary,
    refreshTooSlow,
    rotationOf,
    scoreCells,
    segmentCrossesSquare,
    showsEndedEarlyLine,
    simulateVisualMaskingRecords,
    strokeCorners,
    strokeInside,
    trialFramesFor,
    tStrokes,
    validityCodeOf,
    weakMaskingLine,
    type MskCondition,
    type MskDirection,
    type MskEndRecord,
    type MskFrameLog,
    type MskAngle,
    type MskItem,
    type MskRecord,
    type MskStroke,
    type MskTrial,
    type MskTrialEnd,
    type MskTrialFrames
} from "../src/lib/tasks/visualMaskingLogic"
import { visualMaskingAnnotations } from "../src/lib/tasks/visualMaskingPresenter"

const F60 = 1000 / 60
const PLAN60 = framePlanFor(F60)

// --- the material ----------------------------------------------------------------

test("the plan over 600 seeds: 64 main trials with the exact balance, each mask once per condition, the Latin rotation, 8 practice trials", () => {
    for (let seed = 1; seed <= 600; seed++) {
        const plan = buildVisualMaskingPlan(seed)
        assert.equal(plan.generatorVersion, MSK_GENERATOR_VERSION)
        assert.equal(plan.materialVersion, MSK_MATERIAL_VERSION)
        assert.equal(plan.masks.length, 16)
        assert.equal(plan.practiceMasks.length, 4)
        assert.equal(plan.main.length, 64)
        const blocks = [plan.main.slice(0, 32), plan.main.slice(32)]
        for (const condition of MSK_CONDITIONS) {
            const ofCondition = plan.main.filter((item) => item.condition === condition)
            assert.equal(ofCondition.length, 16)
            // each of the 16 masks exactly once per condition (the unmasked planning index included)
            assert.deepEqual(ofCondition.map((item) => item.maskIndex).sort((a, b) => a - b), Array.from({ length: 16 }, (_, index) => index))
            for (const direction of MSK_DIRECTIONS) {
                assert.equal(ofCondition.filter((item) => item.direction === direction).length, 4, `${seed} ${condition} ${direction}`)
                for (const block of blocks) {
                    assert.equal(block.filter((item) => item.condition === condition && item.direction === direction).length, 2, `${seed} block`)
                }
            }
        }
        // the Latin rotation: every mask meets every direction once over the four conditions
        for (let mask = 0; mask < 16; mask++) {
            const directions = plan.main.filter((item) => item.maskIndex === mask).map((item) => item.direction)
            assert.deepEqual([...directions].sort(), [...MSK_DIRECTIONS].sort(), `${seed} mask ${mask}`)
            MSK_CONDITIONS.forEach((condition, index) => {
                const item = plan.main.find((entry) => entry.maskIndex === mask && entry.condition === condition) as MskItem
                assert.equal(MSK_DIRECTIONS.indexOf(item.direction), (plan.baseMapping[mask] + index) % 4)
            })
        }
        // the practice: each direction once unmasked and once with the 150 ms ISI, its own four masks
        assert.equal(plan.practice.length, 8)
        for (const direction of MSK_DIRECTIONS) {
            assert.deepEqual(plan.practice.filter((item) => item.direction === direction).map((item) => item.condition).sort(), ["isi150", "unmasked"])
        }
        assert.deepEqual(plan.practice.filter((item) => item.condition === "isi150").map((item) => item.maskIndex).sort(), [0, 1, 2, 3])
        assert.ok(satisfiesConstraints(plan.practice, MSK_SEQUENCE_CONSTRAINTS), `practice ${seed}`)
    }
    // the same seed gives the same plan and masks
    assert.deepEqual(buildVisualMaskingPlan(4711), buildVisualMaskingPlan(4711))
    assert.notDeepEqual(buildVisualMaskingPlan(4711).main, buildVisualMaskingPlan(4712).main)
})

test("the order over 3,000 seeds: at most 3 equal conditions or directions in a row, never the same mask index in neighbouring trials, across the block boundary", () => {
    for (let seed = 1; seed <= 3000; seed++) {
        const { main } = buildVisualMaskingPlan(seed * 7919)
        assert.ok(satisfiesConstraints(main, MSK_SEQUENCE_CONSTRAINTS), `seed ${seed}`)
        assert.ok(longestRun(main, (item) => item.condition) <= 3, `condition run ${seed}`)
        assert.ok(longestRun(main, (item) => item.direction) <= 3, `direction run ${seed}`)
        for (let index = 1; index < main.length; index++) assert.notEqual(main[index].maskIndex, main[index - 1].maskIndex, `mask ${seed} ${index}`)
    }
})

test("the masks: 32 strokes of 24 x 4 px, 8 per angle, centres on whole pixels in [-22, 22], inside the 72 x 72 square, at least 12 through the 28 x 28 square", () => {
    for (let seed = 1; seed <= 400; seed++) {
        const plan = buildVisualMaskingPlan(seed)
        for (const mask of [...plan.masks, ...plan.practiceMasks]) {
            assert.equal(mask.strokes.length, 32)
            for (const angle of MSK_GEOMETRY.MASK_ANGLES) assert.equal(mask.strokes.filter((stroke) => stroke.angle === angle).length, 8)
            for (const stroke of mask.strokes) {
                assert.ok(Number.isInteger(stroke.x) && Number.isInteger(stroke.y))
                assert.ok(Math.abs(stroke.x) <= 22 && Math.abs(stroke.y) <= 22)
                assert.ok(strokeInside(stroke), JSON.stringify(stroke))
            }
            assert.equal(mask.crossings, countCrossings(mask.strokes))
            assert.ok(mask.crossings >= 12, `${seed}: ${mask.crossings}`)
        }
    }
    // a stroke's rectangle: length 24 along its angle, width 4 across it
    const corners = strokeCorners({ x: 0, y: 0, angle: 0 })
    assert.deepEqual(corners.map((corner) => [Math.round(corner.x), Math.round(corner.y)]), [[-12, 2], [-12, -2], [12, 2], [12, -2]])
    // the extreme centre: a horizontal stroke at x = 22 ends at 34, inside 36
    assert.ok(strokeInside({ x: 22, y: 22, angle: 0 }))
    assert.ok(!strokeInside({ x: 26, y: 0, angle: 0 }))
    // Liang-Barsky: through, beside, touching the edge, a diagonal past the corner
    assert.equal(segmentCrossesSquare(-30, 0, 30, 0, 14), true)
    assert.equal(segmentCrossesSquare(-30, 20, 30, 20, 14), false)
    assert.equal(segmentCrossesSquare(14, -5, 20, -5, 14), true)
    assert.equal(segmentCrossesSquare(10, 30, 30, 10, 14), false)
    assert.equal(segmentCrossesSquare(0, 0, 1, 1, 14), true)
    // an adversarial generator ends and still gives 12 crossings (the deterministic fallback)
    for (const value of [0, 0.999999, 0.5]) {
        const mask = drawMask(() => value)
        assert.equal(mask.strokes.length, 32)
        assert.ok(mask.crossings >= 12, `constant ${value}: ${mask.crossings}`)
        assert.ok(mask.strokes.every((stroke) => strokeInside(stroke)))
    }
    // the fallback path itself: a constant 0 or 0.999999 puts every centre at
    // (-22, -22) or (22, 22), where the plain draw stays below 12 crossings;
    // only the completion (centres moved to 14/22 of their place) reaches 12
    for (const [value, corner] of [[0, -22], [0.999999, 22]] as const) {
        const plain: MskStroke[] = MSK_GEOMETRY.MASK_ANGLES.flatMap((angle) => Array.from({ length: MSK_GEOMETRY.MASK_STROKES_PER_ANGLE }, () => ({ x: corner, y: corner, angle: angle as MskAngle })))
        assert.ok(countCrossings(plain) < 12, `plain ${value}: ${countCrossings(plain)}`)
        const mask = drawMask(() => value)
        const moved = mask.strokes.filter((stroke) => stroke.x === Math.sign(corner) * 14 && stroke.y === Math.sign(corner) * 14)
        assert.ok(moved.length > 0, `constant ${value}: no stroke moved`)
        assert.ok(mask.strokes.every((stroke) => (stroke.x === corner && stroke.y === corner) || moved.includes(stroke)))
    }
    // a centre draw needs no completion: every stroke stays where it was drawn
    assert.ok(drawMask(() => 0.5).strokes.every((stroke) => stroke.x === 0 && stroke.y === 0))
})

test("the T: bar (-12,-12)-(12,-12), stem (0,-12)-(0,12), 4 px, butt ends; 0/90/180/270 degrees put the crossbar up, right, down, left; digits 1-4", () => {
    assert.deepEqual(tStrokes(), [{ x1: -12, y1: -12, x2: 12, y2: -12 }, { x1: 0, y1: -12, x2: 0, y2: 12 }])
    assert.equal(MSK_GEOMETRY.T_STROKE_PX, 4)
    assert.equal(MSK_GEOMETRY.STAGE_PX, 320)
    assert.equal(MSK_GEOMETRY.BACKGROUND, "#EEEEEE")
    assert.deepEqual(MSK_DIRECTIONS.map(rotationOf), [0, 90, 180, 270])
    assert.deepEqual(MSK_DIRECTIONS.map(digitOf), ["1", "2", "3", "4"])
    // the bar's centre (0, -12) rotated clockwise on the screen: (12, 0) at 90 degrees, (0, 12) at 180, (-12, 0) at 270
    const rotate = (degrees: number) => {
        const radians = (degrees * Math.PI) / 180
        return [Math.round(12 * Math.sin(radians)) + 0, Math.round(-12 * Math.cos(radians)) + 0]
    }
    assert.deepEqual(rotate(0), [0, -12])
    assert.deepEqual(rotate(90), [12, 0])
    assert.deepEqual(rotate(180), [0, 12])
    assert.deepEqual(rotate(270), [-12, 0])
})

// --- frames ------------------------------------------------------------------------

test("whole frames per segment (T / ISI 50 / ISI 150 / mask / to the answer): 60, 50, 75, 120 and 144 Hz", () => {
    const plan = (hz: number) => {
        const p = framePlanFor(1000 / hz)
        return [p.target, p.isi50, p.isi150, p.mask, p.toAnswer]
    }
    assert.deepEqual(plan(60), [2, 3, 9, 6, 18])
    assert.deepEqual(plan(50), [2, 3, 8, 5, 15])
    assert.deepEqual(plan(120), [4, 6, 18, 12, 36])
    assert.deepEqual(plan(144), [5, 7, 22, 14, 43])
    assert.deepEqual(plan(75), [3, 4, 11, 8, 23])
    assert.equal(framePlanCode(PLAN60), "2,3,9,6,18")
    assert.equal(framePlanCode(null), "x")
    // per condition at 60 Hz: ISI 0 has no blank step between the T and the mask, the answer always 18 frames after the T's end
    assert.deepEqual(trialFramesFor("unmasked", PLAN60), { target: 2, isi: 0, mask: 0, blank: 18, toAnswer: 18 })
    assert.deepEqual(trialFramesFor("isi0", PLAN60), { target: 2, isi: 0, mask: 6, blank: 12, toAnswer: 18 })
    assert.deepEqual(trialFramesFor("isi50", PLAN60), { target: 2, isi: 3, mask: 6, blank: 9, toAnswer: 18 })
    assert.deepEqual(trialFramesFor("isi150", PLAN60), { target: 2, isi: 9, mask: 6, blank: 3, toAnswer: 18 })
    for (const hz of [50, 60, 75, 90, 120, 144, 165, 240]) {
        const p = framePlanFor(1000 / hz)
        for (const condition of MSK_CONDITIONS) {
            const frames = trialFramesFor(condition, p)
            assert.equal(frames.isi + frames.mask + frames.blank, frames.toAnswer, `${hz} ${condition}`)
            assert.equal(frames.toAnswer, p.toAnswer, `${hz} ${condition}: the same answer onset`)
            assert.ok(frames.blank >= 0)
        }
    }
    // the nominal SOA with ISI 50 at 60 Hz: 33.3 + 50 = 83.3 ms
    const frames = trialFramesFor("isi50", PLAN60)
    assert.equal(Number(((frames.target + frames.isi) * F60).toFixed(1)), 83.3)
})

test("the 50 Hz boundary: refused only below 49.5 frames per second; no plausible measurement refuses", () => {
    assert.equal(refreshTooSlow(20), false)
    assert.equal(refreshTooSlow(1000 / 49.6), false)
    assert.equal(refreshTooSlow(1000 / 49.4), true)
    assert.equal(refreshTooSlow(1000 / 30), true)
    assert.equal(refreshTooSlow(null), true)
    assert.equal(refreshTooSlow(F60), false)
    // the irregular-display notice: 3 long intervals, or a quarter of the previous part technical
    assert.equal(irregularDisplay(3, 0, 0), true)
    assert.equal(irregularDisplay(2, 32, 7), false)
    assert.equal(irregularDisplay(2, 32, 8), true)
    assert.equal(irregularDisplay(0, 8, 2), true)
    assert.equal(irregularDisplay(0, 0, 0), false)
})

// a frame log as the sequence would record it, with optional changes
function logFor(condition: MskCondition, frames: MskTrialFrames, frameMs = F60, changes: { stall?: "target" | "isi" | "mask" | "blank"; jitter?: number; extraTargetFrames?: number; isiShift?: number; maskShift?: number; blankShift?: number } = {}): MskFrameLog {
    const onsets: MskFrameLog["onsets"] = { fixation: 0 }
    const intervals: MskFrameLog["intervals"] = { fixation: Array.from({ length: 30 }, () => frameMs) }
    let at = 30 * frameMs
    const add = (step: "target" | "isi" | "mask" | "blank", count: number) => {
        if (count <= 0) return
        onsets[step] = at
        const list = Array.from({ length: count }, () => frameMs)
        if (changes.stall === step) list[list.length - 1] = frameMs * 2
        // a late frame below the stall rule (the last interval before the answer)
        if (step === "blank" && changes.jitter) list[list.length - 1] = frameMs * changes.jitter
        intervals[step] = list
        at += list.reduce((sum, value) => sum + value, 0)
    }
    add("target", frames.target + (changes.extraTargetFrames ?? 0))
    add("isi", frames.isi + (changes.isiShift ?? 0))
    if (isMaskedCondition(condition)) add("mask", frames.mask + (changes.maskShift ?? 0))
    add("blank", frames.blank + (changes.blankShift ?? 0))
    onsets.response = at
    return { onsets, intervals }
}
const isMaskedCondition = (condition: MskCondition) => condition !== "unmasked"

test("the timing rules over the same window in every condition: a stalled frame, the T's duration, the mask's onset and duration, the answer's onset", () => {
    for (const condition of MSK_CONDITIONS) {
        const frames = trialFramesFor(condition, PLAN60)
        const clean = checkMaskingPresentation({ condition, frameMs: F60, frames, log: logFor(condition, frames) })
        assert.equal(clean.fault, null, condition)
        assert.equal(clean.intervals.length, frames.target + frames.toAnswer, `${condition}: the same number of checked intervals`)
        assert.ok(Math.abs((clean.answerOnsetMs as number) - 300) < 1e-9)
        assert.ok(Math.abs((clean.targetMs as number) - 2 * F60) < 1e-9)
        // a stalled frame anywhere in the window
        for (const step of ["target", "isi", "mask", "blank"] as const) {
            if ((step === "isi" && frames.isi === 0) || (step === "mask" && frames.mask === 0) || (step === "blank" && frames.blank === 0)) continue
            assert.equal(checkMaskingPresentation({ condition, frameMs: F60, frames, log: logFor(condition, frames, F60, { stall: step }) }).fault, "frameStall", `${condition} ${step}`)
        }
        // the T two frames too long (no single long interval): its duration
        assert.equal(checkMaskingPresentation({ condition, frameMs: F60, frames, log: logFor(condition, frames, F60, { extraTargetFrames: 2 }) }).fault, "targetDuration", condition)
        // the answer two frames late
        assert.equal(checkMaskingPresentation({ condition, frameMs: F60, frames, log: logFor(condition, frames, F60, { blankShift: 2 }) }).fault, "answerOnset", condition)
        // a late frame below 1.5 medians (0.4 of a frame later) is still within the rules
        assert.equal(checkMaskingPresentation({ condition, frameMs: F60, frames, log: logFor(condition, frames, F60, { jitter: 1.4 }) }).fault, null, condition)
    }
    const isi50 = trialFramesFor("isi50", PLAN60)
    assert.equal(checkMaskingPresentation({ condition: "isi50", frameMs: F60, frames: isi50, log: logFor("isi50", isi50, F60, { isiShift: 2, blankShift: -2 }) }).fault, "maskOnset")
    assert.equal(checkMaskingPresentation({ condition: "isi50", frameMs: F60, frames: isi50, log: logFor("isi50", isi50, F60, { maskShift: 2, blankShift: -2 }) }).fault, "maskDuration")
    // ISI 0: the mask starts on the frame that hides the T; the SOA is the T's duration
    const isi0 = trialFramesFor("isi0", PLAN60)
    const check = checkMaskingPresentation({ condition: "isi0", frameMs: F60, frames: isi0, log: logFor("isi0", isi0) })
    assert.equal(check.maskOnsetMs, 0)
    assert.ok(Math.abs((check.soaMs as number) - 2 * F60) < 1e-9)
    assert.ok(Math.abs((check.maskMs as number) - 100) < 1e-9)
    // without the answer's onset nothing is judged (an interruption decides)
    const unfinished = logFor("isi50", isi50)
    delete unfinished.onsets.response
    assert.equal(checkMaskingPresentation({ condition: "isi50", frameMs: F60, frames: isi50, log: unfinished }).fault, null)
})

// --- records ----------------------------------------------------------------------

const ITEM: MskItem = { condition: "isi50", direction: "right", maskIndex: 3 }

function record(item: MskItem, end: MskTrialEnd, options: { stage?: "practice" | "main"; index?: number; rt?: number; log?: MskFrameLog; early?: number } = {}): MskTrial {
    const frames = trialFramesFor(item.condition, PLAN60)
    const log = options.log ?? logFor(item.condition, frames)
    const onset = log.onsets.response ?? null
    // a choice 600 ms after the answer's onset unless the test says otherwise
    const resolved: MskTrialEnd = end.kind === "answer" && onset !== null ? { ...end, atMs: onset + (options.rt ?? 600) } : end
    return buildVisualMaskingTrialRecord({
        item,
        stage: options.stage ?? "main",
        index: options.index ?? 0,
        end: resolved,
        responseOnsetMs: onset,
        frameMs: F60,
        frames,
        log,
        earlyPresses: options.early ?? 0,
        timestampIso: "2026-10-20T00:00:00.000Z"
    })
}

test("a trial record: the first valid choice, a late or early choice is an omission, technical trials never scored, the planned and measured times", () => {
    const right = record(ITEM, { kind: "answer", response: "right", atMs: 0, method: "key" }, { rt: 640, early: 2 })
    assert.equal(right.correct, true)
    assert.equal(right.rtMs, 640)
    assert.equal(right.omission, false)
    assert.equal(right.earlyPresses, 2)
    assert.equal(right.targetFrames, 2)
    assert.equal(right.isiFrames, 3)
    assert.equal(right.maskFrames, 6)
    assert.equal(right.answerFrames, 18)
    assert.equal(right.isiPlannedMs, 50)
    assert.equal(right.soaPlannedMs, 83.3)
    assert.equal(right.soaMs, 83.3)
    assert.equal(right.answerOnsetMs, 300)
    assert.equal(validityCodeOf(right), "v")
    const wrong = record(ITEM, { kind: "answer", response: "left", atMs: 0, method: "touch" }, { rt: 900 })
    assert.equal(wrong.correct, false)
    assert.equal(wrong.inputMethod, "touch")
    // keyboard and touch record the same direction code
    assert.equal(record(ITEM, { kind: "answer", response: "up", atMs: 0, method: "key" }, { rt: 500 }).response, record(ITEM, { kind: "answer", response: "up", atMs: 0, method: "touch" }, { rt: 500 }).response)
    // after 2,000 ms: an omission (a late timer), never a 25 % guess
    const late = record(ITEM, { kind: "answer", response: "right", atMs: 0, method: "key" }, { rt: 2001 })
    assert.equal(late.response, null)
    assert.equal(late.correct, null)
    assert.equal(late.omission, true)
    assert.equal(validityCodeOf(late), "o")
    const timeout = record(ITEM, { kind: "timeout" })
    assert.equal(timeout.omission, true)
    assert.equal(timeout.technical, null)
    // a choice stamped before the answer's onset is not an answer
    assert.equal(record(ITEM, { kind: "answer", response: "right", atMs: 0, method: "key" }, { rt: -5 }).response, null)
    // an interruption: technical, no answer, never scored
    const hidden = record(ITEM, { kind: "technical", reason: "hidden" })
    assert.equal(hidden.technical, "hidden")
    assert.equal(hidden.omission, false)
    assert.equal(hidden.correct, null)
    assert.equal(validityCodeOf(hidden), "h")
    // a stalled frame: technical; the choice stays in the record, unscored
    const stalled = record(ITEM, { kind: "answer", response: "right", atMs: 0, method: "key" }, { rt: 600, log: logFor("isi50", trialFramesFor("isi50", PLAN60), F60, { stall: "mask" }) })
    assert.equal(stalled.technical, "frameStall")
    assert.equal(stalled.response, "right")
    assert.equal(stalled.correct, null)
    assert.equal(validityCodeOf(stalled), "f")
    // the unmasked control: no ISI and no mask frames
    const control = record({ condition: "unmasked", direction: "up", maskIndex: 0 }, { kind: "answer", response: "up", atMs: 0, method: "key" }, { rt: 500 })
    assert.equal(control.isiFrames, null)
    assert.equal(control.maskFrames, null)
    assert.equal(control.soaMs, null)
    assert.equal(control.blankFrames, 18)
})

test("the digit keys 1-4 of the top row and the numeric keypad select the four fields in the order up, right, down, left", () => {
    assert.equal(directionForKey({ key: "1", code: "Digit1" }), "up")
    assert.equal(directionForKey({ key: "2", code: "Digit2" }), "right")
    assert.equal(directionForKey({ key: "3", code: "Numpad3" }), "down")
    assert.equal(directionForKey({ key: "4", code: "Numpad4" }), "left")
    // a layout that types another character on the digit key: the physical key decides
    assert.equal(directionForKey({ key: "&", code: "Digit1" }), "up")
    assert.equal(directionForKey({ key: "1" }), "up")
    assert.equal(directionForKey({ key: "5", code: "Digit5" }), null)
    assert.equal(directionForKey({ key: "1", code: "Digit0" }), null)
    assert.equal(directionForKey({ key: "ArrowUp", code: "ArrowUp" }), null)
    assert.equal(directionForKey({ key: "a", code: "KeyA" }), null)
})

// --- the summary ------------------------------------------------------------------

// a complete run of hand-made trials: answer(item, index) decides each trial
function run(answer: (item: MskItem, index: number) => { end: MskTrialEnd; rt?: number }, options: { seed?: number; end?: Partial<MskEndRecord>; mainCount?: number } = {}): MskRecord[] {
    const plan = buildVisualMaskingPlan(options.seed ?? 99)
    const records: MskRecord[] = []
    plan.practice.forEach((item, index) => records.push(record(item, { kind: "answer", response: item.direction, atMs: 0, method: "key" }, { stage: "practice", index, rt: 700 })))
    plan.main.slice(0, options.mainCount ?? 64).forEach((item, index) => {
        const { end, rt } = answer(item, index)
        records.push(record(item, end, { index, rt: rt ?? 600 }))
    })
    records.push({
        kind: "end",
        skipped: false,
        slowDisplay: false,
        seed: plan.seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: plan.materialVersion,
        uiLanguage: "en",
        devicePixelRatio: 2,
        measurements: (["practice", "block1", "block2"] as const).map((segment) => ({ segment, frameMs: F60, refreshHz: 60, plan: PLAN60, longIntervals: 0, refused: false, irregular: false })),
        ...options.end
    })
    return records
}

const answerWith = (direction: MskDirection): MskTrialEnd => ({ kind: "answer", response: direction, atMs: 0, method: "key" })
const wrongOf = (direction: MskDirection): MskDirection => MSK_DIRECTIONS[(MSK_DIRECTIONS.indexOf(direction) + 1) % 4]

test("the specification's check: 100 % unmasked and 50 % at ISI 0 give +50 points; omissions never enter and are never 25 %", () => {
    const counters: Record<MskCondition, Record<MskDirection, number>> = Object.fromEntries(MSK_CONDITIONS.map((condition) => [condition, { up: 0, right: 0, down: 0, left: 0 }])) as Record<MskCondition, Record<MskDirection, number>>
    const records = run((item) => {
        const seen = counters[item.condition][item.direction]++
        if (item.condition === "isi0") return { end: answerWith(seen % 2 === 0 ? item.direction : wrongOf(item.direction)) }
        if (item.condition === "isi150" && seen === 3) return { end: { kind: "timeout" } }
        return { end: answerWith(item.direction) }
    })
    const summary = computeVisualMaskingSummary(records)
    assert.equal(summary.accUnmaskedPct, 100)
    assert.equal(summary.accIsi0Pct, 50)
    assert.equal(summary.maskingEffectPp, 50)
    assert.equal(summary.effectReason, null)
    // the four omissions at ISI 150 leave its 12 valid answers at 100 %, not a mix with 25 %
    assert.equal(summary.accIsi150Pct, 100)
    assert.equal(summary.omissionsByCondition, "0|0|0|4")
    assert.equal(summary.validByCondition, "16|16|16|12")
    assert.equal(summary.omissionPctByCondition, "0|0|0|25")
    assert.equal(summary.omissionCount, 4)
    assert.equal(summary.validCount, 60)
    assert.equal(summary.technicalCount, 0)
    assert.equal(summary.practiceCorrect, 8)
    // the platform's quality fields stay 0: no exclusion for omissions
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.suspectCount, 0)
    const event: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "c",
        summaryId: "s",
        taskName: "visual_masking",
        taskVersion: "1.0",
        summary: summary as unknown as Record<string, unknown>,
        quality: { suspectRate: 0, timeoutRate: summary.timeoutRate / 100, completedTrials: 64, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    assert.equal(isQualityExcluded(event), false)
    assert.equal(omissionPctOf(summary as unknown as Record<string, unknown>, "isi150"), 25)
    assert.equal(omissionPctOf(summary as unknown as Record<string, unknown>, "unmasked"), 0)
})

test("the accuracy of a condition is the unweighted mean of its direction rates; 11 valid answers or 1 in a direction are too few", () => {
    // direction rates 100/100/50/50 with unequal valid counts: 75.0 (the pooled share would be 66.7)
    const trials: MskTrial[] = []
    const add = (direction: MskDirection, correct: number, wrong: number) => {
        for (let index = 0; index < correct; index++) trials.push(record({ condition: "isi0", direction, maskIndex: 0 }, answerWith(direction)))
        for (let index = 0; index < wrong; index++) trials.push(record({ condition: "isi0", direction, maskIndex: 0 }, answerWith(wrongOf(direction))))
    }
    add("up", 2, 0)
    add("right", 2, 0)
    add("down", 4, 4)
    add("left", 1, 1)
    const cells = scoreCells(trials)
    assert.equal(conditionAccuracy(cells, "isi0"), 75)
    // the rule: 12 per condition and 2 per direction in every condition
    const cellsOf = (perDirection: number[]) => MSK_CONDITIONS.flatMap((condition) => MSK_DIRECTIONS.map((direction, index) => ({ condition, direction, valid: perDirection[index], correct: 0, rate: 0 })))
    assert.equal(isEvaluable(cellsOf([3, 3, 3, 3])), true)
    assert.equal(isEvaluable(cellsOf([3, 3, 3, 2])), false)
    assert.equal(isEvaluable(cellsOf([4, 4, 3, 1])), false)
    assert.equal(isEvaluable(cellsOf([2, 2, 2, 2])), false)
    // in a real run: five technical trials at ISI 0 leave 11 valid answers
    let technicalAtIsi0 = 0
    const tooFew = computeVisualMaskingSummary(run((item) => {
        if (item.condition === "isi0" && technicalAtIsi0 < 5) {
            technicalAtIsi0++
            return { end: { kind: "technical", reason: "hidden" } }
        }
        return { end: answerWith(item.direction) }
    }))
    assert.equal(tooFew.effectReason, "tooFewValid")
    assert.equal(tooFew.maskingEffectPp, null)
    assert.equal(tooFew.technicalCount, 5)
    assert.equal(tooFew.invalidHidden, 5)
    assert.equal(tooFew.validByCondition, "16|11|16|16")
    // technical trials count as neither right nor wrong
    assert.equal(tooFew.accIsi0Pct, 100)
})

test("skipped, ended at the display check, ended early; the summary within the ingest limits", () => {
    const plan = buildVisualMaskingPlan(5)
    const skipped = computeVisualMaskingSummary([{ kind: "end", skipped: true, slowDisplay: false, seed: plan.seed, generatorVersion: plan.generatorVersion, materialVersion: plan.materialVersion, uiLanguage: "de", devicePixelRatio: 1, measurements: [] }])
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.effectReason, "skipped")
    assert.equal(skipped.mainTrials, 0)
    const slow = computeVisualMaskingSummary([{ kind: "end", skipped: true, slowDisplay: true, seed: plan.seed, generatorVersion: plan.generatorVersion, materialVersion: plan.materialVersion, uiLanguage: "de", devicePixelRatio: 1, measurements: [{ segment: "practice", frameMs: 33.3, refreshHz: 30, plan: framePlanFor(33.3), longIntervals: 0, refused: true, irregular: false }] }])
    assert.equal(slow.effectReason, "displayTooSlow")
    assert.equal(slow.slowDisplayCount, 1)
    assert.equal(slow.frameMs, "x|x|x")
    const ended = computeVisualMaskingSummary(run((item) => ({ end: answerWith(item.direction) }), { mainCount: 20, end: { skipped: true } }))
    assert.equal(ended.endedEarly, true)
    assert.equal(ended.skipped, false)
    assert.equal(ended.effectReason, "endedEarly")
    assert.equal(ended.mainTrials, 20)
    assert.equal(showsEndedEarlyLine(ended), true)
    assert.equal(showsEndedEarlyLine({ endedEarly: true, effectReason: "displayTooSlow" }), false)
    // the denominators after an early end: the trials shown per condition
    const shown = mskTrialsByCondition(ended as unknown as Record<string, unknown>)
    assert.equal(shown.reduce((sum, value) => (sum ?? 0) + (value ?? 0), 0), 20)
    // the summary of a complete run: at most 50 keys, strings of at most 400 characters
    const full = computeVisualMaskingSummary(run((item, index) => ({ end: index % 9 === 4 ? { kind: "timeout" } : answerWith(item.direction), rt: 1999 })))
    const raw = full as unknown as Record<string, unknown>
    assert.ok(Object.keys(raw).length <= 50, `${Object.keys(raw).length} keys`)
    for (const [key, value] of Object.entries(raw)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.equal(full.frameMs, "16.67|16.67|16.67")
    assert.equal(full.framePlan, "2,3,9,6,18|2,3,9,6,18|2,3,9,6,18")
    assert.equal(full.targetMsMedian, 33.3)
    assert.equal(full.soaMsMedians, "33.3|83.3|183.3")
    assert.equal(full.maskMsMedian, 100)
    assert.equal(full.answerOnsetMsMedian, 300)
    assert.equal(full.uiLanguage, "en")
})

test("an early end with enough valid answers enters the class; a display check refused before block 2 keeps its own reason", () => {
    // a run ended during block 2 after 56 main trials: still at least 12 valid answers per condition and 2 per direction
    const seen: Record<MskCondition, number> = { unmasked: 0, isi0: 0, isi50: 0, isi150: 0 }
    const late = computeVisualMaskingSummary(run((item) => {
        const count = seen[item.condition]++
        return { end: answerWith(item.condition === "isi0" && count % 2 === 1 ? wrongOf(item.direction) : item.direction) }
    }, { mainCount: 56, end: { skipped: true } }))
    assert.equal(late.mainTrials, 56)
    assert.equal(late.endedEarly, true)
    assert.equal(late.skipped, false)
    assert.equal(late.effectReason, null)
    assert.ok(late.validByCondition.split("|").every((value) => Number(value) >= 12), late.validByCondition)
    assert.equal(typeof late.maskingEffectPp, "number")
    assert.equal(late.maskingEffectPp, Number(((late.accUnmaskedPct as number) - (late.accIsi0Pct as number)).toFixed(1)))
    assert.ok((late.maskingEffectPp as number) > 0)
    // the personal paragraph keeps the difference and says "ended early"
    assert.equal(showsEndedEarlyLine(late), true)
    // the display check refused block 2 after block 1: 32 main trials, too few, the reason is the display
    const slow = computeVisualMaskingSummary(run((item) => ({ end: answerWith(item.direction) }), {
        mainCount: 32,
        end: {
            skipped: true,
            slowDisplay: true,
            measurements: [
                { segment: "practice", frameMs: F60, refreshHz: 60, plan: PLAN60, longIntervals: 0, refused: false, irregular: false },
                { segment: "block1", frameMs: F60, refreshHz: 60, plan: PLAN60, longIntervals: 0, refused: false, irregular: false },
                { segment: "block2", frameMs: 33.3, refreshHz: 30, plan: framePlanFor(33.3), longIntervals: 0, refused: true, irregular: false }
            ]
        }
    }))
    assert.equal(slow.mainTrials, 32)
    assert.equal(slow.endedEarly, true)
    assert.equal(slow.effectReason, "displayTooSlow")
    assert.equal(slow.maskingEffectPp, null)
    assert.equal(slow.slowDisplayCount, 1)
    assert.equal(showsEndedEarlyLine(slow), false)
    // the class view: the late run is one of the people, the slow run is counted under its own reason
    const presenter = buildInstructorPresenterData("visual_masking", [late as unknown as Record<string, unknown>, slow as unknown as Record<string, unknown>, person(90, 60), person(85, 55)]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 3)
    assert.equal(presenter.plot?.series[0].metric?.count, 3)
    assert.equal(presenter.mainResult?.valid, 3)
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "displayTooSlow")?.count, 1)
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "endedEarly")?.count ?? 0, 0)
    assert.equal(presenter.methods?.rows.find((row) => row.id === "ended")?.amount, 2)
    assert.equal(presenter.methods?.rows.find((row) => row.id === "slow")?.amount, 1)
})

test("the codes rebuild every main trial from the seed: condition, mask and direction, the answer, the validity, the time", () => {
    let index = 0
    const records = run((item) => {
        index++
        if (index === 3) return { end: { kind: "technical", reason: "width" } }
        if (index === 7) return { end: { kind: "timeout" } }
        if (index === 9) return { end: answerWith(wrongOf(item.direction)), rt: 812 }
        return { end: answerWith(item.direction), rt: 640 }
    }, { seed: 31337 })
    const summary = computeVisualMaskingSummary(records)
    const raw = summary as unknown as Record<string, unknown>
    assert.ok(/^[UABC]\d{2}[1-4](\|[UABC]\d{2}[1-4]){63}$/.test(summary.trialPlan))
    assert.equal(summary.validity.length, 64)
    assert.equal(summary.responses.split("|").length, 64)
    assert.equal(summary.responseTimes.split("|").length, 64)
    assert.equal(summary.validity[2], "g")
    assert.equal(summary.validity[6], "o")
    assert.equal(summary.responses.split("|")[6], "x")
    for (const key of ["trialPlan", "responses", "validity", "responseTimes", "framePlan", "frameMs", "soaMsMedians", "validByCell"]) {
        assert.ok(!/^[=+\-@]/.test(raw[key] as string), key)
    }
    const decoded = decodeVisualMaskingCodes(raw)
    const plan = buildVisualMaskingPlan(summary.seed as number)
    assert.equal(decoded.length, 64)
    decoded.forEach((trial, at) => {
        assert.equal(trial.condition, plan.main[at].condition)
        assert.equal(trial.direction, plan.main[at].direction)
        assert.equal(trial.maskIndex, plan.main[at].maskIndex)
    })
    assert.equal(decoded[8].response, wrongOf(decoded[8].direction))
    assert.equal(decoded[8].rtMs, 812)
    assert.equal(decoded[0].rtMs, 640)
    assert.equal(decoded[2].rtMs, null)
    assert.equal(decoded[6].response, null)
    // the cells: condition by condition, up|right|down|left within each
    const valid = summary.validByCell.split("|").map(Number)
    assert.equal(valid.length, 16)
    assert.equal(valid.reduce((sum, value) => sum + value, 0), summary.validCount)
})

test("a complete run without a missed answer: no code cell reads as a number in a spreadsheet, and the CSV keeps every answer", () => {
    const summary = computeVisualMaskingSummary(run((item) => ({ end: answerWith(item.direction), rt: 512 }), { seed: 4711 }))
    const raw = summary as unknown as Record<string, unknown>
    assert.ok(!summary.responses.includes("x"))
    assert.ok(!summary.responseTimes.includes("x"))
    for (const key of ["trialPlan", "responses", "validity", "responseTimes"]) {
        const value = raw[key] as string
        assert.ok(Number.isNaN(Number(value)), key)
        // a plain digit string, or three-digit groups with commas (a number with thousands separators)
        assert.ok(!/^\d+$/.test(value) && !/^\d{1,3}(,\d{3})+$/.test(value), key)
    }
    for (const germanLocale of [false, true]) {
        const csv = toCsv(["responses", "responseTimes"], [raw], { germanLocale })
        const cells = csv.split("\r\n")[1]
        // written as they are: no quoting, no decimal comma, no apostrophe
        assert.equal(cells, [summary.responses, summary.responseTimes].join(germanLocale ? ";" : ","))
    }
    const decoded = decodeVisualMaskingCodes(raw)
    assert.equal(decoded.length, 64)
    assert.ok(decoded.every((trial) => trial.response === trial.direction && trial.rtMs === 512))
})

// --- the class view -----------------------------------------------------------------

function person(unmasked: number, isi0: number, isi50 = (unmasked + isi0) / 2, isi150 = unmasked, extra: Record<string, unknown> = {}): Record<string, unknown> {
    return {
        accUnmaskedPct: unmasked,
        accIsi0Pct: isi0,
        accIsi50Pct: isi50,
        accIsi150Pct: isi150,
        maskingEffectPp: Number((unmasked - isi0).toFixed(1)),
        effectReason: null,
        validByCondition: "16|15|16|14",
        omissionsByCondition: "0|1|0|1",
        technicalByCondition: "0|0|0|1",
        omissionPctByCondition: "0|6.3|0|6.7",
        mainTrials: 64,
        validCount: 61,
        omissionCount: 2,
        technicalCount: 1,
        invalidHidden: 0,
        invalidGeometry: 0,
        invalidTiming: 1,
        earlyPresses: 1,
        frameMs: "16.67|16.67|16.67",
        targetMsMedian: 33.3,
        soaMsMedians: "33.4|83.3|183.4",
        maskMsMedian: 100.1,
        answerOnsetMsMedian: 300.1,
        slowDisplayCount: 0,
        irregularNotices: 0,
        skipped: false,
        endedEarly: false,
        timeoutRate: 0,
        suspectCount: 0,
        ...extra
    }
}

test("the class view: the control apart, the ISI group connected, the chance line at 25 %, the same people everywhere, the paired panel", () => {
    const people = [person(95, 50, 70, 90), person(90, 60, 65, 85), person(85, 55, 75, 80), person(100, 40, 60, 95), person(80, 65, 70, 75), person(90, 45, 80, 70)]
    const tooFew = { ...person(90, 50), maskingEffectPp: null, accIsi0Pct: null, effectReason: "tooFewValid" }
    const presenter = buildInstructorPresenterData("visual_masking", [...people, tooFew]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 6)
    for (const series of presenter.plot?.series ?? []) assert.equal(series.metric?.count, 6, series.id)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - (presenter.plot!.series[0].metric!.mean - presenter.plot!.series[1].metric!.mean)) < 1e-9)
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.connection, "ordered")
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["unmasked", "isi0", "isi50", "isi150"])
    assert.deepEqual(presenter.plot?.groups?.map((group) => group.seriesIds), [["unmasked"], ["isi0", "isi50", "isi150"]])
    assert.deepEqual(presenter.plot?.references?.map((reference) => reference.value), [25])
    assert.equal(presenter.plot?.xAxisLabelKey, "pages.instructorSession.results.presenter.labels.visualMaskingIsiAxis")
    // one row of personal values per person over all four series
    assert.equal(presenter.plot?.individuals?.length, 6)
    assert.deepEqual(presenter.plot?.individuals?.[0], [95, 50, 70, 90])
    assert.equal(presenter.hero.value.unitLabelKey, "pages.instructorSession.results.presenter.units.points")
    // the paired panel: unmasked minus ISI 0, in points
    const paired = buildPairedContrast("visual_masking", [...people, tooFew])
    assert.ok(paired)
    assert.equal(paired?.pairs.length, 6)
    assert.equal(paired?.differenceOrder, "aMinusB")
    assert.ok(Math.abs((paired?.stats?.meanDiff ?? 0) - (presenter.hero.metric?.mean ?? 0)) < 1e-9)
    // under 10: the specification's small-group line; a clear loss: no weak-masking line
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.visual_masking")
    assert.equal(presenter.annotations, undefined)
    // the class totals per condition with the omissions' share of the intact trials (three value
    // columns on the projector, so the share fits beside the figure; the technical failures per
    // condition stand in the methods block)
    const counts = presenter.levelCounts
    assert.deepEqual(counts?.rows.map((row) => row.id), ["valid", "omissions"])
    assert.deepEqual(counts?.rows.find((row) => row.id === "valid")?.totals, [112, 105, 112, 98])
    assert.deepEqual(counts?.rows.find((row) => row.id === "omissions")?.totals, [0, 7, 0, 7])
    assert.deepEqual(counts?.shares?.[0].values, [0, 6.3, 0, 6.7])
    assert.equal((counts?.rows.length ?? 0) + (counts?.shares?.length ?? 0), 3)
    assert.equal(counts?.evaluable, 6)
    assert.equal(counts?.participations, 7)
    // the four class accuracies as numbers: the figure's people and means
    for (const [index, id] of ["acc_unmasked", "acc_isi0", "acc_isi50", "acc_isi150"].entries()) {
        const card = presenter.cards.find((entry) => entry.id === id)
        assert.equal(card?.metric?.count, 6, id)
        assert.ok(Math.abs((card?.metric?.mean ?? 0) - (presenter.plot!.series[index].metric!.mean as number)) < 1e-9, id)
        assert.equal(card?.labelKey, `pages.instructorSession.results.presenter.labels.visualMaskingAcc${["Unmasked", "Isi0", "Isi50", "Isi150"][index]}`)
    }
    // the cards over everyone: the omission shares per condition and the technical failures
    assert.equal(presenter.cards.find((card) => card.id === "omission_isi0")?.metric?.count, 7)
    assert.ok(Math.abs((presenter.cards.find((card) => card.id === "omission_isi0")?.metric?.mean ?? 0) - 6.3) < 1e-9)
    assert.equal(presenter.cards.find((card) => card.id === "technical")?.metric?.mean, 1)
    // the counts line and the methods block
    assert.equal(presenter.mainResult?.valid, 6)
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "tooFew")?.count, 1)
    const methods = presenter.methods
    assert.equal(methods?.rows.find((row) => row.id === "evaluable")?.amount, 6)
    assert.equal(methods?.rows.find((row) => row.id === "mainTotal")?.amount, 448)
    assert.equal(methods?.rows.find((row) => row.id === "omissionTotal")?.amount, 14)
    assert.equal(methods?.rows.find((row) => row.id === "refresh")?.amount, 60)
    assert.equal(methods?.rows.find((row) => row.id === "soa50")?.amount, 83.3)
    assert.deepEqual(MSK_CONDITIONS.map((condition) => methods?.rows.find((row) => row.id === `technical_${condition}`)?.amount), [0, 0, 0, 7])
    // the publication keeps no single person's values
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.methods, undefined)
    // from ten persons no small-group line
    const ten = buildInstructorPresenterData("visual_masking", Array.from({ length: 10 }, (_, index) => person(80 + index, 50))) as InstructorPresenterSnapshot
    assert.equal(ten.smallGroup, undefined)
})

test("no clamping and no drawn curve: a class mean of 10 % stays at 10 %, a non-monotone pattern stays as it is", () => {
    const low = buildInstructorPresenterData("visual_masking", [person(40, 10, 12, 30), person(44, 10, 8, 26)]) as InstructorPresenterSnapshot
    assert.equal(low.plot?.series[1].metric?.mean, 10)
    // ISI 150 below ISI 0: shown unchanged
    const odd = buildInstructorPresenterData("visual_masking", [person(90, 60, 50, 40), person(85, 62, 52, 38)]) as InstructorPresenterSnapshot
    assert.deepEqual(odd.plot?.series.map((series) => series.metric?.mean), [87.5, 61, 51, 39])
})

test("nobody, one person, a small group; the weak-masking line from two persons when the lower bound is at most 0", () => {
    const empty = buildInstructorPresenterData("visual_masking", [{ ...person(90, 50), maskingEffectPp: null, effectReason: "tooFewValid" }]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.visual_masking")
    assert.equal(empty.plot, null)
    const one = buildInstructorPresenterData("visual_masking", [person(90, 85)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.plot?.singleObservation, true)
    // the specification's small-group line applies from one person; never the weak-masking line for one
    assert.equal(one.smallGroup, true)
    assert.equal(one.annotations, undefined)
    // two persons with a flat contrast: the line
    const flat = buildInstructorPresenterData("visual_masking", [person(90, 92), person(88, 80)]) as InstructorPresenterSnapshot
    assert.deepEqual(flat.annotations?.map((annotation) => annotation.key), ["pages.instructorSession.results.presenter.annotations.visual_masking_noClearLoss"])
    // the rule itself: the lower t-bound of the mean difference at most 0
    assert.equal(weakMaskingLine([10, 12, 11], tQuantile975), false)
    assert.equal(weakMaskingLine([10, -5, 2], tQuantile975), true)
    assert.equal(weakMaskingLine([5], tQuantile975), false)
    assert.equal(weakMaskingLine([0, 0], tQuantile975), true)
    assert.equal(visualMaskingAnnotations([person(90, 50), person(85, 55), person(90, 55), { maskingEffectPp: null }]).length, 0)
    // two persons: the interval is wide, so the line stands unless both agree closely
    assert.equal(visualMaskingAnnotations([person(90, 50), person(85, 55)]).length, 1)
    // all excluded by the quality rule: the empty text with the counts
    const excluded = buildInstructorPresenterData("visual_masking", [], undefined, [person(90, 50)]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.visual_masking")
})

test("the class value is the mean of the personal differences: hero, student class card and publication", () => {
    const definition = taskDefinitions.visual_masking
    assert.equal(definition.distribution.classCentre, "mean")
    const people = [person(90, 70), person(90, 85), person(80, 40), person(95, 75), person(70, 72)]
    const differences = people.map((summary) => definition.distribution.getValue(summary) as number)
    assert.deepEqual(differences, [20, 5, 40, 20, -2])
    const presenter = buildInstructorPresenterData("visual_masking", people) as InstructorPresenterSnapshot
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - 16.6) < 1e-9)
    assert.ok(Math.abs((classCentreValue(differences, definition.distribution.classCentre) as number) - 16.6) < 1e-9)
    const snapshot = buildClassResultsSnapshot(differences, 5, undefined, { centre: definition.distribution.classCentre })
    assert.equal(snapshot.centre, "mean")
})

test("by device: 5 complete persons per device class enable the view, 4 do not", () => {
    const laptops = buildInstructorPresenterData("visual_masking", Array.from({ length: 5 }, () => person(90, 60)))
    const phones = buildInstructorPresenterData("visual_masking", Array.from({ length: 5 }, () => person(85, 55)))
    const evaluation = evaluateDeviceSplit({
        counts: { laptop: 5, phone: 5, tablet: 1, unknown: 1 },
        laptop: { count: 5, presenter: laptops, groups: null },
        phone: { count: 5, presenter: phones, groups: null }
    })
    assert.equal(evaluation.available, true)
    assert.deepEqual(evaluation.evaluable, { laptop: 5, phone: 5 })
    const fewPhones = evaluateDeviceSplit({
        counts: { laptop: 5, phone: 5, tablet: 0, unknown: 0 },
        laptop: { count: 5, presenter: laptops, groups: null },
        phone: { count: 5, presenter: buildInstructorPresenterData("visual_masking", [...Array.from({ length: 4 }, () => person(85, 55)), { ...person(85, 55), maskingEffectPp: null, effectReason: "tooFewValid" }]), groups: null }
    })
    assert.equal(fewPhones.available, false)
})

test("a simulated class: fresh runs through the ingest rules, the masking effect equals unmasked minus ISI 0, a positive mean", () => {
    const seedSummary = computeVisualMaskingSummary(simulateVisualMaskingRecords(seededRandom(5), drawSimulatedMaskingProfile(seededRandom(6)))) as unknown as Record<string, unknown>
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "seed",
        summaryId: "seed",
        taskName: "visual_masking",
        taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 64, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    for (const event of events) {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        for (const key of ["accUnmaskedPct", "accIsi0Pct", "accIsi50Pct", "accIsi150Pct"]) {
            const value = summary[key]
            if (typeof value === "number") assert.ok(value >= 0 && value <= 100, `${key} ${value}`)
        }
        if (typeof summary.maskingEffectPp === "number") {
            assert.ok(Math.abs(summary.maskingEffectPp - Number(((summary.accUnmaskedPct as number) - (summary.accIsi0Pct as number)).toFixed(1))) < 1e-9)
        }
        // the codes agree with the counts
        const validity = summary.validity as string
        assert.equal(validity.length, summary.mainTrials)
        assert.equal(validity.split("").filter((code) => code === "v").length, summary.validCount)
        assert.equal(validity.split("").filter((code) => code === "o").length, summary.omissionCount)
        assert.equal(summary.timeoutRate, 0)
        assert.equal(summary.frameMs, seedSummary.frameMs)
    }
    const presenter = buildInstructorPresenterData("visual_masking", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 20)
    assert.ok((presenter.hero.metric?.mean ?? 0) > 10)
    const means = presenter.plot!.series.map((series) => series.metric!.mean)
    // ISI 0 lowest, the control highest on average
    assert.ok(means[1] < means[2] && means[1] < means[3] && means[0] > means[1], JSON.stringify(means))
    // a skipped seed stays skipped
    assert.deepEqual(reconcileSimulatedVisualMaskingSummary({}, { skipped: true, effectReason: "skipped" }, seededRandom(1)), { skipped: true, effectReason: "skipped" })
})

// --- the task ----------------------------------------------------------------------

test("the task: experimental, neutral name, held until the reveal, ranked as an effect, the room of the stage, the duration", () => {
    const definition = taskDefinitions.visual_masking
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Recognising Brief Shapes")
    assert.equal(definition.instructorName, "Visual masking: backward pattern mask")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.assignmentFor, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.getValue({ maskingEffectPp: 31.3 }), 31.3)
    assert.equal(definition.distribution.getValue({ maskingEffectPp: null }), null)
    assert.deepEqual(definition.configFields, [])
    assert.equal("requiredSummaryKeys" in definition, false)
    // the stage, the status line and the 2 x 2 fields: 20 + 6 + 320 + 8 + 2 x 56 + 8
    assert.equal(20 + 6 + 320 + 8 + 2 * 56 + 8, MSK_STAGE.height)
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 514 })
    assert.deepEqual(windowMinimaFor(definition), [{ width: 336, height: 514 }, { width: 532, height: 386 }])
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(320, 568, windowMinimaFor(definition)), true)
    // the duration: the specification's 3-5 min; the model follows the task's constants
    assert.deepEqual(getTaskDurationRange("visual_masking"), { min: 3, max: 5 })
    const lead = MSK_TIMING.FIXATION_MS + MSK_TIMING.TARGET_MS + MSK_TIMING.ANSWER_ONSET_MS
    const expected = (answer: number) => 5000 + 1100 + MSK_STRUCTURE.PRACTICE_TRIALS * (lead + answer + MSK_TIMING.FEEDBACK_MS + MSK_TIMING.ITI_MS)
        + 4000 + MSK_STRUCTURE.BLOCKS * 1100 + MSK_STRUCTURE.MAIN_TRIALS * (lead + answer + MSK_TIMING.ITI_MS) + (MSK_STRUCTURE.BLOCKS - 1) * 5000 + MSK_TIMING.THANKS_MS
    assert.ok(Math.abs((estimateTaskDurationMs("visual_masking") as number) - expected(800)) < 1e-6)
    assert.ok(Math.abs((estimateTaskDurationMs("visual_masking", undefined, "limit") as number) - expected(MSK_TIMING.RESPONSE_LIMIT_MS)) < 1e-6)
    assert.deepEqual(getTaskDurationLabel("visual_masking"), { kind: "range", min: 3, max: 5, typicalMinutes: 3 })
    assert.equal(MSK_THRESHOLDS.CHANCE_PERCENT, 25)
    // the library: the specification's teaching note and its question, perception
    const info = taskLibraryInfo.visual_masking
    assert.equal(info.categoryId, "perception_spatial")
    assert.equal(info.discussionQuestions?.length, 3)
    assert.ok(info.teachingNote?.startsWith("A stimulus that appears only after a shape can also make that shape harder to identify."))
    assert.ok(info.lectureHallFit.includes("Turvey (1973"))
})

test("the German runtime copy: the specification's sentences in the du-form", () => {
    const instructions = getRuntimeReplacementTable("de", "visual_masking", "instructions")
    assert.equal(instructions.exact["Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure."], "Schaue auf den Punkt in der Mitte. Gleich erscheint kurz ein T. Merke dir, in welche Richtung sein Querbalken zeigt. Danach können Linien auftauchen. Wähle anschließend das passende T. Entscheide dich auch dann, wenn du unsicher bist.")
    assert.equal(instructions.exact["Recognising Brief Shapes"], "Kurz gezeigte Formen erkennen")
    const runner = getRuntimeReplacementTable("de", "visual_masking", "runner")
    assert.deepEqual(["up", "right", "down", "left"].map((word) => runner.exact[word]), ["oben", "rechts", "unten", "links"])
    assert.equal(runner.exact["A match"], "Passend")
    assert.equal(runner.exact["This T was shown"], "Dieses T war zu sehen")
    assert.equal(runner.exact["No answer recorded"], "Keine Antwort erfasst")
    assert.equal(runner.exact["Skip task"], "Aufgabe überspringen")
    const summary = getRuntimeReplacementTable("de", "visual_masking", "summary")
    assert.equal(summary.exact["Visual masking: backward pattern mask"], "Visuelle Maskierung: Rückwärts-Mustermaske")
})
