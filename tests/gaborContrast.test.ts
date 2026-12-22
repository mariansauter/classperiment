import assert from "node:assert/strict"
import test from "node:test"

import { checkFramedPresentation, framesForDuration } from "../src/lib/tasks/frameTiming"
import {
    backingStoreSize,
    bracketingGap,
    buildGaborPlan,
    buildGaborTrialRecord,
    computeGaborSummary,
    countLongIntervals,
    decodeTrialLog,
    devicePixelShift,
    drawSimulatedProfile,
    endsMonotoneRun,
    GABOR_ACCURACY_KEYS,
    GABOR_SEQUENCE_CONSTRAINTS,
    hasEnoughAtSomeLevel,
    outcomeOf,
    parsePipe,
    realisedContrastPercent,
    reconcileSimulatedGaborSummary,
    renderBlank,
    renderFixation,
    renderGabor,
    simulateGaborRecords,
    simulatedPercentCorrect,
    trialCodeOf,
    type GaborDirection,
    type GaborEndRecord,
    type GaborImage,
    type GaborItem,
    type GaborRecord,
    type GaborTrial,
    type GaborTrialEnd
} from "../src/lib/tasks/gaborLogic"
import type { SummaryEvent } from "../src/lib/apiContract"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { missingRequiredSummaryKeys } from "../src/lib/taskVersionCompat"
import { buildInstructorPresenterData, gaborAnnotations } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { GABOR_GEOMETRY, GABOR_STRUCTURE, GABOR_THRESHOLDS, GABOR_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { arrangeSequence, longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"

// --- the image ---------------------------------------------------------------

function pixel(image: GaborImage, column: number, row: number): number {
    return image.data[(row * image.size + column) * 4]
}

// the summed squared difference between each pixel of the central region
// and its neighbour one device pixel along (dx, dy): small along the
// stripes, large across them
function directionalEnergy(image: GaborImage, dx: number, dy: number): number {
    const centre = image.size / 2
    const reach = Math.floor(40 * (image.size / GABOR_GEOMETRY.STAGE_PX))
    let energy = 0
    for (let row = Math.floor(centre - reach); row < centre + reach; row++) {
        for (let column = Math.floor(centre - reach); column < centre + reach; column++) {
            const difference = pixel(image, column + dx, row + dy) - pixel(image, column, row)
            energy += difference * difference
        }
    }
    return energy
}

const DPRS = [1, 1.5, 2, 3]

test("the stripes run in the labelled direction at every pixel density", () => {
    for (const dpr of DPRS) {
        for (const phase of [0, 1.1, 2.9, 4.4]) {
            const right = renderGabor({ contrast: 0.32, direction: "right", phase, dpr })
            const left = renderGabor({ contrast: 0.32, direction: "left", phase, dpr })
            // "/" runs from bottom left to top right: on the screen (y grows
            // downwards) that is the direction (1, -1)
            const rightAlong = directionalEnergy(right, 1, -1)
            const rightAcross = directionalEnergy(right, 1, 1)
            assert.ok(rightAlong * 8 < rightAcross, `dpr ${dpr} "/": ${rightAlong} along vs ${rightAcross} across`)
            // "\" runs from top left to bottom right: (1, 1)
            const leftAlong = directionalEnergy(left, 1, 1)
            const leftAcross = directionalEnergy(left, 1, -1)
            assert.ok(leftAlong * 8 < leftAcross, `dpr ${dpr} "\\": ${leftAlong} along vs ${leftAcross} across`)
        }
    }
})

test("one cycle of the stripes spans 16 CSS pixels at every pixel density", () => {
    for (const dpr of DPRS) {
        const image = renderGabor({ contrast: 0.32, direction: "right", phase: 0.3, dpr })
        const scale = image.size / GABOR_GEOMETRY.STAGE_PX
        const centre = image.size / 2
        // across the "/" stripes: along (1, 1); every diagonal step is
        // sqrt 2 device pixels; record the upward zero crossings
        const crossings: number[] = []
        let previous: number | null = null
        const reach = Math.floor(50 * scale)
        for (let step = -reach; step <= reach; step++) {
            const value = pixel(image, Math.floor(centre) + step, Math.floor(centre) + step) - GABOR_GEOMETRY.MEAN_8BIT
            if (previous !== null && previous < 0 && value >= 0) crossings.push(step)
            previous = value
        }
        assert.ok(crossings.length >= 3, `dpr ${dpr}: ${crossings.length} crossings`)
        const spacing = (crossings[crossings.length - 1] - crossings[0]) / (crossings.length - 1)
        const cycleCss = (spacing * Math.SQRT2) / scale
        assert.ok(Math.abs(cycleCss - GABOR_GEOMETRY.PERIOD_PX) < 1.2, `dpr ${dpr}: a cycle of ${cycleCss} CSS px`)
    }
})

test("the backing store follows the pixel density; the field keeps 192 CSS px, the background stays 128 beyond 96 px", () => {
    assert.equal(backingStoreSize(1), 320)
    assert.equal(backingStoreSize(1.5), 480)
    assert.equal(backingStoreSize(2), 640)
    assert.equal(backingStoreSize(3), 960)
    assert.equal(backingStoreSize(1.3333), 427)
    assert.equal(backingStoreSize(0), 320)
    assert.equal(backingStoreSize(Number.NaN), 320)
    for (const dpr of DPRS) {
        const image = renderGabor({ contrast: 0.32, direction: "left", phase: 0.7, dpr })
        const scale = image.size / GABOR_GEOMETRY.STAGE_PX
        const centre = GABOR_GEOMETRY.STAGE_PX / 2
        let outside = 0
        let differentInside = 0
        let maxRadius = 0
        for (let row = 0; row < image.size; row++) {
            for (let column = 0; column < image.size; column++) {
                const value = pixel(image, column, row)
                assert.ok(value >= 0 && value <= 255)
                const x = (column + 0.5) / scale - centre
                const y = (row + 0.5) / scale - centre
                const radius = Math.hypot(x, y)
                if (radius > GABOR_GEOMETRY.RADIUS_PX) {
                    outside += 1
                    assert.equal(value, GABOR_GEOMETRY.MEAN_8BIT, `dpr ${dpr}: (${column}, ${row}) outside the field`)
                } else if (value !== GABOR_GEOMETRY.MEAN_8BIT) {
                    differentInside += 1
                    maxRadius = Math.max(maxRadius, radius)
                }
                assert.equal(image.data[(row * image.size + column) * 4 + 3], 255)
            }
        }
        assert.ok(outside > 0 && differentInside > 0)
        // the visible pattern stays inside the 192 px field
        assert.ok(maxRadius <= GABOR_GEOMETRY.FIELD_PX / 2, `dpr ${dpr}: modulated up to ${maxRadius} px`)
        // the corners are background
        assert.equal(pixel(image, 0, 0), GABOR_GEOMETRY.MEAN_8BIT)
        assert.equal(pixel(image, image.size - 1, image.size - 1), GABOR_GEOMETRY.MEAN_8BIT)
    }
})

test("the six contrasts change only the strength of the modulation", () => {
    const phase = 2.2
    const images = GABOR_STRUCTURE.LEVELS.map((contrast) => renderGabor({ contrast, direction: "right", phase, dpr: 2 }))
    const strongest = images[images.length - 1]
    for (const [index, image] of images.entries()) {
        assert.equal(image.size, strongest.size)
        assert.ok(image.min >= 0 && image.max <= 255)
        // the mean grey of the pattern equals the background
        let sum = 0
        let count = 0
        for (let row = 0; row < image.size; row++) {
            for (let column = 0; column < image.size; column++) {
                sum += pixel(image, column, row)
                count += 1
            }
        }
        assert.ok(Math.abs(sum / count - GABOR_GEOMETRY.MEAN_8BIT) < 0.05, `level ${index}: mean ${sum / count}`)
        // the zero-crossing map is the same: wherever the weaker image
        // deviates from 128, the strongest deviates the same way
        for (let row = 0; row < image.size; row += 3) {
            for (let column = 0; column < image.size; column += 3) {
                const weak = pixel(image, column, row) - GABOR_GEOMETRY.MEAN_8BIT
                const strong = pixel(strongest, column, row) - GABOR_GEOMETRY.MEAN_8BIT
                if (weak !== 0) assert.equal(Math.sign(weak), Math.sign(strong))
            }
        }
    }
    // the amplitude grows with C (before rounding: 128 C at the centre)
    const amplitudes = images.map((image) => image.max - image.min)
    for (let index = 1; index < amplitudes.length; index++) assert.ok(amplitudes[index] > amplitudes[index - 1], `${amplitudes}`)
    // 1 % is not uniform after 8-bit rounding, and its realised contrast is reported
    assert.ok(images[0].max > images[0].min)
    const realised = images.map(realisedContrastPercent)
    assert.ok(realised[0] > 0 && realised[0] < 2, `1 %: ${realised[0]}`)
    assert.ok(Math.abs(realised[5] - 32) < 1.5, `32 %: ${realised[5]}`)
})

test("blank and fixation images: the same grey, a dark dot in the middle", () => {
    for (const dpr of DPRS) {
        const blank = renderBlank(dpr)
        const fixation = renderFixation(dpr)
        assert.equal(blank.size, backingStoreSize(dpr))
        assert.ok(blank.data.every((value, index) => (index % 4 === 3 ? value === 255 : value === GABOR_GEOMETRY.MEAN_8BIT)))
        const middle = Math.floor(fixation.size / 2)
        assert.equal(pixel(fixation, middle, middle), GABOR_GEOMETRY.FIXATION_8BIT)
        assert.equal(pixel(fixation, middle + Math.ceil(10 * dpr), middle), GABOR_GEOMETRY.MEAN_8BIT)
    }
})

test("the canvas edge goes back to a whole device pixel", () => {
    assert.equal(devicePixelShift(100, 1), 0)
    assert.equal(devicePixelShift(100.5, 2), 0)
    assert.ok(Math.abs(devicePixelShift(100.25, 1.5) - (0.375 / 1.5)) < 1e-9)
    assert.ok(Math.abs(devicePixelShift(10.2, 1) - 0.2) < 1e-9)
    assert.equal(devicePixelShift(Number.NaN, 2), 0)
})

// --- the sequence ---------------------------------------------------------------

const SEED_COUNT = 10000

test("10,000 seeds: 8 practice trials, 60 main trials with the balance and the order rules", () => {
    for (let seed = 1; seed <= SEED_COUNT; seed++) {
        const plan = buildGaborPlan(seed)
        assert.equal(plan.practice.length, GABOR_STRUCTURE.PRACTICE_TRIALS)
        assert.ok(plan.practice.every((item) => item.contrast === GABOR_STRUCTURE.PRACTICE_CONTRAST))
        assert.equal(plan.practice.filter((item) => item.direction === "left").length, 4)
        assert.ok(longestRun(plan.practice, (item) => item.direction) <= 3)
        assert.equal(plan.main.length, GABOR_STRUCTURE.MAIN_TRIALS)
        const blocks = [plan.main.slice(0, 30), plan.main.slice(30)]
        for (const block of blocks) {
            assert.equal(block.filter((item) => item.direction === "left").length, 15, `seed ${seed}`)
            for (let level = 0; level < 6; level++) assert.equal(block.filter((item) => item.level === level).length, 5)
        }
        for (let level = 0; level < 6; level++) {
            const left1 = blocks[0].filter((item) => item.level === level && item.direction === "left").length
            const left2 = blocks[1].filter((item) => item.level === level && item.direction === "left").length
            assert.ok(left1 === 2 || left1 === 3)
            assert.equal(left1 + left2, 5)
            assert.equal(plan.main.filter((item) => item.level === level && item.direction === "right").length, 5)
        }
        assert.equal(plan.leftFirstLevels.length, 3)
        // across the block boundary too
        assert.ok(longestRun(plan.main, (item) => item.direction) <= 3, `seed ${seed}: direction run`)
        for (let index = 1; index < plan.main.length; index++) assert.notEqual(plan.main[index].level, plan.main[index - 1].level, `seed ${seed}: level twice`)
        for (let index = 3; index < plan.main.length; index++) {
            const run = plan.main.slice(index - 3, index + 1).map((item) => item.level)
            const rising = run.every((value, at) => at === 0 || value > run[at - 1])
            const falling = run.every((value, at) => at === 0 || value < run[at - 1])
            assert.ok(!rising && !falling, `seed ${seed}: monotone run ${run}`)
        }
        assert.ok(satisfiesConstraints(plan.main, GABOR_SEQUENCE_CONSTRAINTS))
        for (const item of [...plan.practice, ...plan.main]) assert.ok(item.phase >= 0 && item.phase < 2 * Math.PI)
        assert.equal(plan.main.every((item) => item.contrast === GABOR_STRUCTURE.LEVELS[item.level]), true)
    }
})

test("the same seed rebuilds the same plan; the phases are spread over the circle", () => {
    assert.deepEqual(buildGaborPlan(4242), buildGaborPlan(4242))
    assert.notDeepEqual(buildGaborPlan(4242).main, buildGaborPlan(4243).main)
    const phases = Array.from({ length: 200 }, (_, seed) => buildGaborPlan(seed + 1).main.map((item) => item.phase)).flat()
    const quarters = [0, 0, 0, 0]
    for (const phase of phases) quarters[Math.min(3, Math.floor(phase / (Math.PI / 2)))] += 1
    for (const count of quarters) assert.ok(Math.abs(count / phases.length - 0.25) < 0.02, `${quarters}`)
})

test("the sequencer keeps a free rule and the rules across a prefix", () => {
    assert.equal(endsMonotoneRun([{ level: 0 }, { level: 1 }, { level: 2 }], { level: 3 }), true)
    assert.equal(endsMonotoneRun([{ level: 5 }, { level: 3 }, { level: 1 }], { level: 0 }), true)
    assert.equal(endsMonotoneRun([{ level: 0 }, { level: 2 }, { level: 1 }], { level: 3 }), false)
    assert.equal(endsMonotoneRun([{ level: 0 }, { level: 1 }], { level: 2 }), false)
    // a prefix ending with two "a": the order may start with at most one more
    const items = ["a", "a", "b", "b", "b", "a"]
    const random = seededRandom(7)
    for (let attempt = 0; attempt < 200; attempt++) {
        const order = arrangeSequence(items, { runs: [{ value: (item: string) => item, maxRun: 2 }] }, random, { prefix: ["b", "a", "a"] })
        assert.equal(order.length, items.length)
        assert.notEqual(order[0], "a")
        assert.ok(satisfiesConstraints(order, { runs: [{ value: (item: string) => item, maxRun: 2 }] }, ["b", "a", "a"]))
    }
    // a free rule: never "c" right after "b"
    const accept = (placed: readonly string[], candidate: string) => !(placed[placed.length - 1] === "b" && candidate === "c")
    for (let attempt = 0; attempt < 100; attempt++) {
        const order = arrangeSequence(["a", "b", "c", "a", "b", "c"], { accept }, random)
        for (let index = 1; index < order.length; index++) assert.ok(!(order[index - 1] === "b" && order[index] === "c"), order.join(""))
    }
})

// --- frame timing and the trial record --------------------------------------------

test("60 intervals give 6 frames at 60 Hz, 12 at 120, 14 at 144 and 3 at 30 Hz", () => {
    assert.equal(framesForDuration(GABOR_TIMING.PATTERN_MS, 16.67), 6)
    assert.equal(framesForDuration(GABOR_TIMING.PATTERN_MS, 8.33), 12)
    assert.equal(framesForDuration(GABOR_TIMING.PATTERN_MS, 6.94), 14)
    assert.equal(framesForDuration(GABOR_TIMING.PATTERN_MS, 33.3), 3)
    assert.equal(countLongIntervals([16.7, 16.6, 30, 16.7, 24.9], 16.67), 1)
    assert.equal(countLongIntervals([16.7], null), 0)
})

const ITEM: GaborItem = { level: 2, contrast: 0.04, direction: "right", phase: 2.2214 }

function recordFor(end: GaborTrialEnd, options: { intervals?: number[]; blankAt?: number; early?: number } = {}): GaborTrial {
    const frameMs = 1000 / 60
    const intervals = options.intervals ?? Array.from({ length: 6 }, () => frameMs)
    const patternAt = 1000
    const blankAt = options.blankAt ?? patternAt + intervals.reduce((sum, value) => sum + value, 0)
    return buildGaborTrialRecord({
        item: ITEM,
        stage: "main",
        index: 31,
        end,
        responseOnsetMs: blankAt + 200,
        frameMs,
        frames: 6,
        log: { onsets: { fixation: 500, pattern: patternAt, blank: blankAt, response: blankAt + 200 }, intervals: { pattern: intervals } },
        earlyPresses: options.early ?? 0,
        realisedContrast: 3.91,
        timestampIso: "2026-10-14T10:00:00.000Z"
    })
}

test("a trial record: answer, timeout, interruption, a stalled frame, a duration off by more than a frame", () => {
    const frameMs = 1000 / 60
    const answered = recordFor({ kind: "answer", response: "right", atMs: 1100 + 200 + 642, method: "key" })
    assert.equal(answered.block, 2)
    assert.equal(answered.correct, true)
    assert.equal(answered.timeout, false)
    assert.equal(answered.technical, null)
    assert.equal(outcomeOf(answered), "valid")
    assert.equal(answered.measuredMs, 100)
    assert.equal(answered.fixationMs, 500)
    assert.equal(answered.blankMs, 200)
    const wrong = recordFor({ kind: "answer", response: "left", atMs: 1700, method: "touch" })
    assert.equal(wrong.correct, false)
    assert.equal(wrong.inputMethod, "touch")
    const timeout = recordFor({ kind: "timeout" })
    assert.equal(timeout.response, null)
    assert.equal(timeout.correct, null)
    assert.equal(timeout.timeout, true)
    assert.equal(outcomeOf(timeout), "timeout")
    // an answer after the limit (a late timer) is a timeout
    const late = recordFor({ kind: "answer", response: "right", atMs: 1300 + GABOR_TIMING.RESPONSE_LIMIT_MS + 5, method: "key" })
    assert.equal(late.response, null)
    assert.equal(late.timeout, true)
    const hidden = recordFor({ kind: "technical", reason: "hidden" })
    assert.equal(hidden.technical, "hidden")
    assert.equal(hidden.timeout, false)
    assert.equal(outcomeOf(hidden), "technical")
    // one interval over 1.5 median frames
    const stalled = recordFor({ kind: "answer", response: "right", atMs: 1500, method: "key" }, { intervals: [frameMs, frameMs, 30, frameMs, frameMs, frameMs] })
    assert.equal(stalled.technical, "frameStall")
    assert.equal(stalled.response, "right")
    assert.equal(outcomeOf(stalled), "technical")
    // no answer in time on a trial with a stalled pattern frame: technical
    // only (timeout marks technically valid trials), outcome code f
    const stalledTimeout = recordFor({ kind: "timeout" }, { intervals: [frameMs, frameMs, 30, frameMs, frameMs, frameMs] })
    assert.equal(stalledTimeout.technical, "frameStall")
    assert.equal(stalledTimeout.response, null)
    assert.equal(stalledTimeout.timeout, false)
    assert.equal(outcomeOf(stalledTimeout), "technical")
    assert.equal(trialCodeOf(stalledTimeout), "3R127-xxxxf0")
    // the measured duration more than a median frame off the plan
    const off = recordFor({ kind: "answer", response: "right", atMs: 1500, method: "key" }, { intervals: Array.from({ length: 6 }, () => frameMs * 1.2), blankAt: 1000 + 6 * frameMs + 18 })
    assert.equal(off.technical, "durationDeviation")
    const check = checkFramedPresentation({ frames: 6, frameMs, onsetMs: 0, offsetMs: 100, intervals: Array.from({ length: 6 }, () => frameMs) })
    assert.equal(check.fault, null)
    assert.equal(recordFor({ kind: "timeout" }, { early: 2 }).earlyPresses, 2)
})

test("the compact log: 13 characters per trial, decoded back", () => {
    const record = recordFor({ kind: "answer", response: "left", atMs: 1100 + 200 + 642, method: "key" }, { early: 1 })
    assert.equal(trialCodeOf(record), "3R127L0642v1")
    assert.equal(trialCodeOf(recordFor({ kind: "timeout" })), "3R127-xxxxo0")
    assert.equal(trialCodeOf(recordFor({ kind: "technical", reason: "hidden" })), "3R127-xxxxh0")
    assert.deepEqual(decodeTrialLog("3R127L0642v1,6L000-xxxxo0"), [
        { level: 2, direction: "right", phaseDegrees: 127, response: "left", rtMs: 642, outcome: "v", earlyPresses: 1 },
        { level: 5, direction: "left", phaseDegrees: 0, response: null, rtMs: null, outcome: "o", earlyPresses: 0 }
    ])
    assert.deepEqual(decodeTrialLog(""), [])
})

// --- the summary --------------------------------------------------------------------

// a complete run from a plan: answer(item, index) decides every main trial
function runOf(answer: (item: GaborItem, index: number) => GaborTrialEnd, options: { practice?: (item: GaborItem) => GaborTrialEnd; skipped?: boolean; mainCount?: number; realised?: (item: GaborItem) => number | null } = {}): GaborRecord[] {
    const plan = buildGaborPlan(99)
    const records: GaborRecord[] = []
    const frameMs = 1000 / 60
    const make = (item: GaborItem, stage: "practice" | "main", index: number, end: GaborTrialEnd) => buildGaborTrialRecord({
        item,
        stage,
        index,
        end,
        responseOnsetMs: 1000,
        frameMs,
        frames: 6,
        log: { onsets: { fixation: 200, pattern: 700, blank: 800, response: 1000 }, intervals: { pattern: Array.from({ length: 6 }, () => frameMs) } },
        earlyPresses: 0,
        realisedContrast: options.realised ? options.realised(item) : Number((item.contrast * 100 * 0.98).toFixed(2)),
        timestampIso: "2026-10-14T10:00:00.000Z"
    })
    plan.practice.forEach((item, index) => records.push(make(item, "practice", index, options.practice ? options.practice(item) : { kind: "answer", response: item.direction, atMs: 1500, method: "key" })))
    plan.main.slice(0, options.mainCount ?? 60).forEach((item, index) => records.push(make(item, "main", index, answer(item, index))))
    const end: GaborEndRecord = {
        kind: "end",
        skipped: options.skipped === true,
        seed: 99,
        generatorVersion: plan.generatorVersion,
        uiLanguage: "de",
        devicePixelRatio: 2,
        canvasPx: 640,
        measurements: [
            { segment: "practice", frameMs: 16.667, frames: 6, longIntervals: 0 },
            { segment: "block1", frameMs: 16.66, frames: 6, longIntervals: 1 },
            { segment: "block2", frameMs: 16.7, frames: 6, longIntervals: 0 }
        ]
    }
    records.push(end)
    return records
}

const correctAnswer = (item: GaborItem): GaborTrialEnd => ({ kind: "answer", response: item.direction, atMs: 1600, method: "key" })
const wrongAnswer = (item: GaborItem): GaborTrialEnd => ({ kind: "answer", response: item.direction === "left" ? "right" : "left", atMs: 1600, method: "key" })

test("the summary: per level the share correct among the valid answers; timeouts and technical failures apart", () => {
    // levels 1 % and 2 %: every second answer wrong; one timeout at 4 %, one technical at 8 %
    let timeoutGiven = false
    let technicalGiven = false
    const counters = [0, 0, 0, 0, 0, 0]
    const records = runOf((item) => {
        counters[item.level] += 1
        if (item.level === 2 && !timeoutGiven) {
            timeoutGiven = true
            return { kind: "timeout" }
        }
        if (item.level === 3 && !technicalGiven) {
            technicalGiven = true
            return { kind: "technical", reason: "hidden" }
        }
        if (item.level <= 1 && counters[item.level] % 2 === 0) return wrongAnswer(item)
        return correctAnswer(item)
    })
    const summary = computeGaborSummary(records)
    assert.equal(summary.validByLevel, "10|10|9|9|10|10")
    assert.equal(summary.correctByLevel, "5|5|9|9|10|10")
    assert.equal(summary.timeoutsByLevel, "0|0|1|0|0|0")
    assert.equal(summary.technicalByLevel, "0|0|0|1|0|0")
    assert.deepEqual([summary.acc1, summary.acc2, summary.acc4, summary.acc8, summary.acc16, summary.acc32], [50, 50, 100, 100, 100, 100])
    assert.equal(summary.evaluable, true)
    assert.equal(summary.accuracy, 83.3)
    assert.equal(summary.validTotal, 58)
    assert.equal(summary.timeoutCount, 1)
    assert.equal(summary.technicalCount, 1)
    assert.equal(summary.techHidden, 1)
    assert.equal(summary.accInclOmissions, Number(((48 / 59) * 100).toFixed(1)))
    assert.equal(summary.practiceCorrect, 8)
    assert.equal(summary.frameMs, "16.67|16.66|16.7")
    assert.equal(summary.framesPlanned, "6|6|6")
    assert.equal(summary.measureLongIntervals, "0|1|0")
    assert.equal(summary.durationMedianMs, 100)
    // the platform's quality gate never applies; the omission share has its own key
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.omissionPct, Number(((1 / 60) * 100).toFixed(1)))
    assert.equal(summary.mainTrials, 60)
    assert.equal(summary.skipped, false)
    assert.equal(summary.endedEarly, false)
    assert.equal(summary.seed, 99)
    assert.equal(summary.canvasPx, 640)
    // the median realised contrast per level (C x 100 x 0.98 in this run)
    assert.equal(summary.realisedContrast, "0.98|1.96|3.92|7.84|15.68|31.36")
    const withoutAt8 = computeGaborSummary(runOf(correctAnswer, { realised: (item) => (item.level === 3 ? null : 5) }))
    assert.equal(withoutAt8.realisedContrast, "5|5|5|x|5|5")
    // the logs: 30 codes of 13 characters, at most 400 characters
    for (const log of [summary.trialsBlock1, summary.trialsBlock2]) {
        assert.equal(log.split(",").length, 30)
        assert.ok(log.length <= 400, `${log.length}`)
        assert.equal(decodeTrialLog(log).length, 30)
    }
    // flat, within the ingest limits
    const entries = Object.entries(summary)
    assert.ok(entries.length <= 60, `${entries.length} keys`)
    for (const [key, value] of entries) {
        assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value), key)
        if (typeof value === "string") assert.ok(value.length <= 400, key)
    }
})

test("evaluable only with at least 8 valid answers at every level; otherwise no headline", () => {
    // three timeouts at 32 %: 7 valid there
    let timeouts = 0
    const summary = computeGaborSummary(runOf((item) => {
        if (item.level === 5 && timeouts < 3) {
            timeouts += 1
            return { kind: "timeout" }
        }
        return correctAnswer(item)
    }))
    assert.equal(summary.validByLevel, "10|10|10|10|10|7")
    assert.equal(summary.evaluable, false)
    assert.equal(summary.accuracy, null)
    // the level accuracies stay for the student's own view
    assert.equal(summary.acc32, 100)
    // exactly 8 valid at every level is enough
    const perLevel = [0, 0, 0, 0, 0, 0]
    const eight = computeGaborSummary(runOf((item) => {
        perLevel[item.level] += 1
        return perLevel[item.level] > 8 ? { kind: "technical", reason: "frameStall" } : correctAnswer(item)
    }))
    assert.equal(eight.validByLevel, "8|8|8|8|8|8")
    assert.equal(eight.evaluable, true)
    assert.equal(eight.accuracy, 100)
    assert.equal(eight.techTiming, 12)
})

test("the same answer everywhere, pure omissions, all technical: no invented values", () => {
    // always "right": 50 % at every level
    const always = computeGaborSummary(runOf((item) => ({ kind: "answer", response: "right" as GaborDirection, atMs: 1500, method: "key" })))
    assert.deepEqual(GABOR_ACCURACY_KEYS.map((key) => always[key]), [50, 50, 50, 50, 50, 50])
    assert.equal(always.accLeft, 0)
    assert.equal(always.accRight, 100)
    assert.equal(always.accuracy, 50)
    const omissions = computeGaborSummary(runOf(() => ({ kind: "timeout" })))
    assert.deepEqual(GABOR_ACCURACY_KEYS.map((key) => omissions[key]), [null, null, null, null, null, null])
    assert.equal(omissions.evaluable, false)
    // pure omissions: the share is 100 %, the platform's timeout gate stays shut (timeoutRate 0)
    assert.equal(omissions.omissionPct, 100)
    assert.equal(omissions.timeoutRate, 0)
    assert.equal(omissions.accInclOmissions, 0)
    const technical = computeGaborSummary(runOf(() => ({ kind: "technical", reason: "stage" })))
    assert.equal(technical.validTotal, 0)
    assert.equal(technical.technicalCount, 60)
    assert.equal(technical.techGeometry, 60)
    assert.equal(technical.timeoutRate, 0)
    assert.equal(technical.omissionPct, 0)
    assert.equal(technical.accInclOmissions, null)
})

test("a skipped task and a task ended early", () => {
    const skipped = computeGaborSummary(runOf(correctAnswer, { skipped: true, mainCount: 0 }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.endedEarly, false)
    assert.equal(skipped.evaluable, false)
    assert.equal(skipped.mainTrials, 0)
    assert.equal(skipped.omissionPct, null)
    assert.equal(skipped.trialsBlock1, "")
    const ended = computeGaborSummary(runOf(correctAnswer, { skipped: true, mainCount: 30 }))
    assert.equal(ended.skipped, false)
    assert.equal(ended.endedEarly, true)
    assert.equal(ended.evaluable, false)
    assert.equal(ended.trialsBlock2, "")
})

// --- the class view ----------------------------------------------------------------

test("the 75 % range: exactly one bracketing gap, never interpolated (the specification's control cases)", () => {
    // a clean bracket between 4 % and 8 %
    assert.equal(bracketingGap([50, 55, 70, 80, 95, 99]), 2)
    // the same answers at every level: flat at 50 %
    assert.equal(bracketingGap([50, 50, 50, 50, 50, 50]), null)
    // entirely below 75
    assert.equal(bracketingGap([50, 52, 55, 60, 65, 74.9]), null)
    // entirely at or above 75
    assert.equal(bracketingGap([75, 80, 85, 90, 95, 99]), null)
    // several crossings
    assert.equal(bracketingGap([50, 80, 60, 85, 90, 95]), null)
    assert.equal(bracketingGap([50, 60, 80, 70, 90, 95]), null)
    // the upper end must be at or above 75 as well
    assert.equal(bracketingGap([50, 60, 70, 80, 90, 74]), null)
    // a missing point (pure omissions at a level)
    assert.equal(bracketingGap([50, null, 70, 80, 90, 95]), null)
    // compared unrounded: 74.96 and 74.99 are below 75, 75.0 is on it
    assert.equal(bracketingGap([50, 60, 74.96, 80, 90, 95]), 2)
    assert.equal(bracketingGap([50, 60, 74.99, 80, 90, 95]), 2)
    assert.equal(bracketingGap([50, 60, 75.0, 80, 90, 95]), 1)
    // a mean of one-decimal values that is exactly 75 (float noise 74.99999999999999) counts as 75
    const exact = [90, 100, 88.9, 75, 66.7, 37.5, 87.5, 44.4, 60, 100].reduce((sum, value) => sum + value, 0) / 10
    assert.ok(exact < 75)
    assert.equal(bracketingGap([50, 60, exact, 80, 90, 95]), 1)
    // the first gap and the last gap
    assert.equal(bracketingGap([60, 76, 80, 85, 90, 95]), 0)
    assert.equal(bracketingGap([50, 52, 55, 60, 65, 80]), 4)
})

test("the second empty text needs 8 valid answers at some level", () => {
    assert.equal(hasEnoughAtSomeLevel([{ validByLevel: "0|0|0|0|0|0" }, { validByLevel: "7|7|7|7|7|7" }]), false)
    assert.equal(hasEnoughAtSomeLevel([{ validByLevel: "0|0|0|0|0|8" }]), true)
    assert.equal(hasEnoughAtSomeLevel([{ validByLevel: 12 }]), false)
    assert.deepEqual(parsePipe("1|x||3"), [1, null, null, 3, null, null])
})

// --- rehearsal -----------------------------------------------------------------------

test("simulated students: a logistic curve, consistent counts, some not evaluable", () => {
    const profile = { thresholdPercent: 6, slope: 2, lapse: 0, timeoutRate: 0, technicalRate: 0 }
    assert.ok(Math.abs(simulatedPercentCorrect(profile, 6) - 75) < 1e-9)
    assert.ok(simulatedPercentCorrect(profile, 1) < 60)
    assert.ok(simulatedPercentCorrect(profile, 32) > 95)
    const random = seededRandom(12345)
    const seed = computeGaborSummary(simulateGaborRecords(seededRandom(1), profile)) as unknown as Record<string, unknown>
    let evaluable = 0
    const curves: number[][] = []
    for (let student = 0; student < 200; student++) {
        const summary = reconcileSimulatedGaborSummary({ ...seed, accuracy: 3 }, seed, random)
        const valid = parsePipe(summary.validByLevel) as number[]
        const correct = parsePipe(summary.correctByLevel) as number[]
        const timeouts = parsePipe(summary.timeoutsByLevel) as number[]
        const technical = parsePipe(summary.technicalByLevel) as number[]
        for (let level = 0; level < 6; level++) {
            assert.equal(valid[level] + timeouts[level] + technical[level], 10)
            assert.ok(correct[level] <= valid[level])
        }
        assert.equal(summary.evaluable, valid.every((value) => value >= 8))
        if (summary.evaluable === true) {
            evaluable += 1
            curves.push(GABOR_ACCURACY_KEYS.map((key) => summary[key] as number))
            assert.equal(typeof summary.accuracy, "number")
        } else {
            assert.equal(summary.accuracy, null)
        }
        assert.equal(decodeTrialLog(summary.trialsBlock1 as string).length + decodeTrialLog(summary.trialsBlock2 as string).length, 60)
        assert.equal(summary.frameMs, seed.frameMs)
    }
    assert.ok(evaluable > 150 && evaluable < 200, `${evaluable} evaluable`)
    // the class curve rises: low contrasts near chance, high near ceiling
    const classMean = (level: number) => curves.reduce((sum, curve) => sum + curve[level], 0) / curves.length
    assert.ok(classMean(0) < 65 && classMean(5) > 90, `${classMean(0)} ${classMean(5)}`)
    for (let level = 1; level < 6; level++) assert.ok(classMean(level) > classMean(level - 1) - 2)
    // a skipped seed stays skipped
    assert.deepEqual(reconcileSimulatedGaborSummary({}, { skipped: true, mainTrials: 0 }, random), { skipped: true, mainTrials: 0 })
    const drawn = drawSimulatedProfile(seededRandom(3))
    assert.ok(drawn.thresholdPercent >= 3 && drawn.thresholdPercent <= 10)
    assert.equal(GABOR_THRESHOLDS.MIN_VALID_PER_LEVEL, 8)
})

// --- the presenter --------------------------------------------------------------------

// a hand-made summary with the given percent correct per level (10 valid
// answers each unless validPerLevel says otherwise)
function personWith(levels: number[], validPerLevel: number[] = [10, 10, 10, 10, 10, 10]): Record<string, unknown> {
    const correct = levels.map((share, index) => Math.round((share / 100) * validPerLevel[index]))
    const acc = correct.map((value, index) => (validPerLevel[index] > 0 ? Number(((value / validPerLevel[index]) * 100).toFixed(1)) : null))
    const evaluable = validPerLevel.every((value) => value >= GABOR_THRESHOLDS.MIN_VALID_PER_LEVEL)
    const timeouts = validPerLevel.map((value) => 10 - value)
    const summary: Record<string, unknown> = {
        validByLevel: validPerLevel.join("|"),
        correctByLevel: correct.join("|"),
        timeoutsByLevel: timeouts.join("|"),
        technicalByLevel: "0|0|0|0|0|0",
        evaluable,
        accuracy: evaluable ? Number((acc.reduce((sum: number, value) => sum + (value ?? 0), 0) / 6).toFixed(1)) : null,
        accLeft: 80,
        accRight: 70,
        technicalCount: 1,
        timeoutCount: timeouts.reduce((sum, value) => sum + value, 0),
        mainTrials: 60,
        skipped: false,
        endedEarly: false
    }
    GABOR_ACCURACY_KEYS.forEach((key, index) => {
        summary[key] = acc[index]
    })
    return summary
}

const RISING = [50, 60, 70, 80, 90, 100]

test("the presenter: six points, each the mean of the evaluable persons' accuracies, the same n everywhere", () => {
    const people = [personWith([50, 50, 60, 80, 90, 100]), personWith([50, 70, 80, 90, 100, 100]), personWith([60, 60, 70, 90, 90, 100])]
    // not evaluable (7 valid at 32 %): no point of the curve
    const partial = personWith([100, 100, 100, 100, 100, 100], [10, 10, 10, 10, 10, 7])
    const presenter = buildInstructorPresenterData("gabor_contrast", [...people, partial])
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 3)
    assert.ok(presenter.plot)
    const means = presenter.plot.series.map((item) => item.metric?.mean)
    assert.deepEqual(means.map((value) => Number(value?.toFixed(4))), [53.3333, 60, 70, 86.6667, 93.3333, 100])
    assert.deepEqual(presenter.plot.series.map((item) => item.metric?.count), [3, 3, 3, 3, 3, 3])
    assert.deepEqual(presenter.plot.series.map((item) => item.label), ["1 %", "2 %", "4 %", "8 %", "16 %", "32 %"])
    // intervals inside 0-100
    for (const item of presenter.plot.series) {
        assert.ok(item.metric && item.metric.ciLow >= 0 && item.metric.ciHigh <= 100)
    }
    // the hero: the mean of the persons' six-level means = the mean of the six points
    const pointMean = means.reduce((sum: number, value) => sum + (value ?? 0), 0) / 6
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - pointMean) < 0.06)
    // the reference lines and the x-axis title travel with the figure
    assert.deepEqual(presenter.plot.references?.map((reference) => [reference.id, reference.value]), [["chance", 50], ["threshold", 75]])
    assert.equal(presenter.plot.xAxisLabel, "Nominal image contrast (log scale)")
    assert.equal(presenter.plot.xAxisLabelKey, "pages.instructorSession.results.presenter.labels.gcContrastAxis")
    assert.equal(presenter.plot.domain, "percent")
    // the class totals per level count every counted participation
    assert.ok(presenter.levelCounts)
    assert.deepEqual(presenter.levelCounts.rows.find((row) => row.id === "valid")?.totals, [40, 40, 40, 40, 40, 37])
    assert.deepEqual(presenter.levelCounts.rows.find((row) => row.id === "timeouts")?.totals, [0, 0, 0, 0, 0, 3])
    // the omissions as a share of the trials per level: 3 of 40 at 32 %
    assert.deepEqual(presenter.levelCounts.shares?.map((share) => [share.id, share.values]), [["omissionShare", [0, 0, 0, 0, 0, 7.5]]])
    assert.equal(presenter.levelCounts.participations, 4)
    assert.equal(presenter.levelCounts.evaluable, 3)
    // small group (2 to 9)
    assert.deepEqual(presenter.annotations?.map((annotation) => annotation.id), ["smallGroup"])
    // the cards: side accuracy over the evaluable, technical failures over everyone
    assert.equal(presenter.cards.find((card) => card.id === "accLeft")?.metric?.count, 3)
    assert.equal(presenter.cards.find((card) => card.id === "technical")?.metric?.count, 4)
    // the reasons of the run outside the curve
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["skipped", 0], ["ended", 0], ["tooFew", 1]])
})

test("technical failures per person: only runs with main trials count, skipped runs stay out", () => {
    const withSix = () => ({ ...personWith(RISING), technicalCount: 6 })
    const skipped = { ...personWith([0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]), technicalCount: 0, mainTrials: 0, skipped: true, evaluable: false, accuracy: null }
    const presenter = buildInstructorPresenterData("gabor_contrast", [withSix(), withSix(), skipped, { ...skipped }])
    const card = presenter?.cards.find((item) => item.id === "technical")
    assert.equal(card?.metric?.count, 2)
    assert.equal(card?.metric?.mean, 6)
    assert.equal(card?.label, "Technical failures per person (of at most 60 trials)")
    // a run ended early counts with the trials it saw
    const ended = { ...personWith(RISING, [5, 5, 5, 5, 5, 5]), technicalCount: 2, mainTrials: 30, endedEarly: true }
    const mixed = buildInstructorPresenterData("gabor_contrast", [withSix(), ended])
    assert.equal(mixed?.cards.find((item) => item.id === "technical")?.metric?.count, 2)
    assert.equal(mixed?.cards.find((item) => item.id === "technical")?.metric?.mean, 4)
})

test("the sentences: one person, a small group, the 75 % range from ten, never interpolated", () => {
    const one = buildInstructorPresenterData("gabor_contrast", [personWith(RISING)])
    assert.equal(one?.singleObservation, true)
    assert.equal(one?.plot?.singleObservation, true)
    assert.deepEqual(one?.annotations?.map((annotation) => annotation.id), ["provisional"])
    const nine = buildInstructorPresenterData("gabor_contrast", Array.from({ length: 9 }, () => personWith(RISING)))
    assert.deepEqual(nine?.annotations?.map((annotation) => annotation.id), ["smallGroup"])
    // ten with one clean bracket between 4 % and 8 %
    const ten = buildInstructorPresenterData("gabor_contrast", Array.from({ length: 10 }, () => personWith(RISING)))
    assert.deepEqual(ten?.annotations, [{ id: "range", key: "pages.instructorSession.results.presenter.annotations.gabor_contrast_range", params: { low: 4, high: 8 }, tone: "note" }])
    assert.deepEqual(gaborAnnotations(10, ten?.plot ?? null), ten?.annotations)
    // the control cases with ten people: flat, all below, all above, several crossings
    for (const levels of [[50, 50, 50, 50, 50, 50], [50, 50, 60, 60, 70, 70], [80, 80, 90, 90, 100, 100], [50, 80, 60, 90, 100, 100]]) {
        const presenter = buildInstructorPresenterData("gabor_contrast", Array.from({ length: 10 }, () => personWith(levels)))
        assert.deepEqual(presenter?.annotations?.map((annotation) => annotation.id), ["noRange"], `${levels}`)
    }
    // the small-group line never names a range
    assert.ok(!nine?.annotations?.some((annotation) => annotation.id === "range"))
})

test("the two empty texts: nobody with 8 valid answers anywhere, or some levels but nobody at all six", () => {
    const nothing = buildInstructorPresenterData("gabor_contrast", [personWith([50, 50, 50, 50, 50, 50], [2, 2, 2, 2, 2, 2])])
    assert.equal(nothing?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.gabor_contrast")
    assert.equal(nothing?.plot, null)
    assert.equal(nothing?.annotations, undefined)
    // the counts row stays in the empty state
    assert.deepEqual(nothing?.levelCounts?.rows.find((row) => row.id === "valid")?.totals, [2, 2, 2, 2, 2, 2])
    const partial = buildInstructorPresenterData("gabor_contrast", [personWith([50, 50, 50, 50, 50, 100], [2, 2, 2, 2, 2, 9])])
    assert.equal(partial?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.gabor_contrast_partial")
    // every run left out by a quality rule (the task itself reports
    // timeoutRate 0, so only a repeat or another platform rule can): the first text
    const excluded = buildInstructorPresenterData("gabor_contrast", [], undefined, [personWith(RISING, [3, 3, 3, 3, 3, 3])])
    assert.equal(excluded?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.gabor_contrast")
})

test("by device: the same rules per group; the split needs 5 evaluable per device", () => {
    const laptops = Array.from({ length: 10 }, () => personWith(RISING))
    const phones = Array.from({ length: 6 }, () => personWith(RISING))
    const laptopPresenter = buildInstructorPresenterData("gabor_contrast", laptops)
    const phonePresenter = buildInstructorPresenterData("gabor_contrast", phones)
    assert.equal(laptopPresenter?.annotations?.[0]?.id, "range")
    // a range needs ten within the device class too
    assert.equal(phonePresenter?.annotations?.[0]?.id, "smallGroup")
    const evaluation = evaluateDeviceSplit({
        counts: { laptop: 10, phone: 6, tablet: 1, unknown: 0 },
        laptop: { count: 10, presenter: laptopPresenter, groups: null },
        phone: { count: 6, presenter: phonePresenter, groups: null }
    })
    assert.equal(evaluation.available, true)
    assert.equal(evaluation.smallGroups, true)
    assert.deepEqual(evaluation.evaluable, { laptop: 10, phone: 6 })
    const fewPhones = evaluateDeviceSplit({
        counts: { laptop: 10, phone: 6, tablet: 0, unknown: 0 },
        laptop: { count: 10, presenter: laptopPresenter, groups: null },
        // four evaluable phones and two that are not
        phone: { count: 6, presenter: buildInstructorPresenterData("gabor_contrast", [...phones.slice(0, 4), personWith(RISING, [10, 10, 10, 10, 10, 5]), personWith(RISING, [6, 10, 10, 10, 10, 10])]), groups: null }
    })
    assert.equal(fewPhones.available, false)
    assert.equal(fewPhones.evaluable.phone, 4)
})

test("the task: experimental, no settings, held until the reveal, never ranked, the room of the field", () => {
    const definition = taskDefinitions.gabor_contrast
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Spot the Stripes")
    assert.equal(definition.instructorName, "Gabor patches: contrast and detectability")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.assignmentFor, undefined)
    assert.deepEqual(definition.minStage, { width: 320, height: 410, chrome: { width: 16, height: 40 } })
    // a new task at its first version: no required keys (they only catch
    // pages of an earlier version, tests/taskVersionIngest.test.ts)
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.deepEqual(missingRequiredSummaryKeys("gabor_contrast", "1.0", {}), [])
    // only tasks that ask for it stay out of the rankings
    const notRankedTasks = [
        "gabor_contrast",
        // >>> b3:21
        "false_consensus",
        // <<< b3:21
        // >>> b3:22a
        // <<< b3:22a
        // >>> b3:22b
        "repeated_pair_choices",
        // <<< b3:22b
        // >>> b3:23
        // <<< b3:23
        // >>> b3:24
        "ease_of_retrieval",
        // <<< b3:24
        // >>> b3:25
        // <<< b3:25
        // >>> b3:26
        "line_bisection",
        // <<< b3:26
        // >>> b3:27
        // <<< b3:27
        // >>> b3:28
        // <<< b3:28
        // >>> b3:29
        // <<< b3:29
        // >>> b3:30
        "endowment_hypothetical",
        // <<< b3:30
        // >>> b4:31
        "cancellation_task",
        // <<< b4:31
        // >>> b4:32
        // <<< b4:32
        // >>> b4:33
        // <<< b4:33
        // >>> b4:34
        // <<< b4:34
        // >>> b4:35
        // <<< b4:35
        // >>> b4:36
        "operant_fixed_schedules",
        // <<< b4:36
        // >>> b4:37
        // <<< b4:37
        // >>> b4:38
        // <<< b4:38
        // >>> b4:39
        "emotional_dot_probe",
        // <<< b4:39
        // >>> b4:40
        "emotional_face_search",
        // <<< b4:40
        // >>> b4:41
        // <<< b4:41
        // >>> b4:42
        "discrimination_generalization",
        // <<< b4:42
        // >>> b5:43
        "paired_associate_interference",
        // <<< b5:43
        // >>> b5:44
        "retrieval_induced_forgetting",
        // <<< b5:44
        // >>> b5:45
        "wason_selection",
        // <<< b5:45
        // >>> b5:46
        "psychological_refractory_period",
        // <<< b5:46
        // >>> b5:47
        "habituation_sensitisation",
        // <<< b5:47
        // >>> b6:48
        // <<< b6:48
        // >>> b6:49
        // <<< b6:49
        // >>> b6:50
        // <<< b6:50
        // >>> b6:51
        // <<< b6:51
        // >>> b6:52
        // <<< b6:52
        // >>> b6:53
        "counting_bounces",
        // <<< b6:53
        // >>> b6:54
        // <<< b6:54
        // >>> b6:55
        // <<< b6:55
        // visual_foraging: publishable since v0.31.2 (an owner's decision)
    ]
    const notRanked = Object.entries(taskDefinitions).filter(([, task]) => task.notRanked === true).map(([name]) => name)
    assert.deepEqual([...notRanked].sort(), [...notRankedTasks].sort())
    // the headline: only for an evaluable person
    assert.equal(definition.distribution.getValue({ evaluable: true, accuracy: 81.5 }), 81.5)
    assert.equal(definition.distribution.getValue({ evaluable: false, accuracy: 81.5 }), null)
    assert.equal(definition.distribution.getValue({ evaluable: true, accuracy: null }), null)
    // the window a phone needs: 336 x 450 CSS px (a 320 px phone gets the room message)
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 450 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(320, 640, windowMinimaFor(definition)), true)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), true)
    // the duration: 3-4 min, slow up to about 5 in the catalogue; the model between 2 and 4 min
    assert.deepEqual(getTaskDurationRange("gabor_contrast"), { min: 3, max: 4, slowMax: 5 })
    const typical = estimateTaskDurationMs("gabor_contrast") ?? 0
    const slow = estimateTaskDurationMs("gabor_contrast", undefined, "limit") ?? 0
    assert.ok(typical >= 120000 && typical <= 240000, `${typical}`)
    assert.ok(slow >= 120000 && slow <= 240000, `${slow}`)
})

test("a simulated class: summaries through the ingest rules, a rising class curve", () => {
    const seedRecords = simulateGaborRecords(seededRandom(5), { thresholdPercent: 5, slope: 2, lapse: 0.01, timeoutRate: 0.01, technicalRate: 0 })
    const seedSummary = computeGaborSummary(seedRecords) as unknown as Record<string, unknown>
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "seed",
        summaryId: "seed",
        taskName: "gabor_contrast",
        taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0.01, completedTrials: 60, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-14T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    for (const event of events) {
        const parsed = parseSummaryEvent(event)
        assert.ok(parsed.ok, JSON.stringify(parsed))
    }
    const presenter = buildInstructorPresenterData("gabor_contrast", events.map((event) => event.summary as Record<string, unknown>))
    assert.ok(presenter?.plot)
    const means = presenter.plot.series.map((item) => item.metric?.mean ?? 0)
    assert.ok(means[0] < 70 && means[5] > 90, `${means}`)
    assert.ok((presenter.hero.metric?.count ?? 0) >= 15)
})
