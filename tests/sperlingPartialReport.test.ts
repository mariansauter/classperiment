import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildClassResultsSnapshot, classCentreValue } from "../src/lib/classResults"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { framesForDuration } from "../src/lib/tasks/frameTiming"
import { backspaceSlot, DONT_KNOW, emptySlotState, enterSlotValue, selectSlot, slotsComplete, slotValueForKey } from "../src/lib/tasks/letterSlots"
import { buildInstructorPresenterData, buildPairedContrast, sperlingAnnotations, sperlingSessionSettings, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import {
    buildDelayFields,
    buildSperlingPlan,
    buildSperlingTrialRecord,
    checkSperlingPresentation,
    computeSperlingSummary,
    decodeSperlingCodes,
    directionCounts,
    drawSimulatedSperlingProfile,
    fieldsCollide,
    isEvaluable,
    meanEmptySlotPct,
    reconcileSimulatedSperlingSummary,
    recipeField,
    refreshTooSlow,
    scoreSlots,
    showsEndedEarlyLine,
    simulateSperlingRecords,
    sprTrialsByDelay,
    SPR_DELAYS,
    SPR_POOL,
    SPR_ROWS,
    targetsOf,
    type SprDelay,
    type SprEndRecord,
    type SprFrameLog,
    type SprItem,
    type SprRecord,
    type SprRow,
    type SprStage,
    type SprTrial,
    type SprTrialEnd,
    validityCodeOf,
    columnsOf,
    isDefaultSperlingSettings,
    isSprEndRecord,
    responseCodeOf,
    sperlingSettingsOf
} from "../src/lib/tasks/sperlingLogic"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { SPR_GENERATOR_VERSION, SPR_STAGE, SPR_STRUCTURE, SPR_TIMING, taskDefinitions, validateSperlingConfig } from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"

const F60 = 1000 / 60

// --- the material ------------------------------------------------------------

test("the recipe: per delay every letter once at each of the 12 positions, every row queried 6 times, every letter once per queried column", () => {
    const base = "BCDFGHJKLMNPRSTVWZ"
    const fields = buildDelayFields(base, "immediate")
    assert.equal(fields.length, 18)
    // field s holds the base order's entry (s + p) mod 18 at position p, row s mod 3
    assert.deepEqual(recipeField(base, 0), { letters: "BCDFGHJKLMNP", row: 0 })
    assert.deepEqual(recipeField(base, 7), { letters: "KLMNPRSTVWZB", row: 1 })
    assert.equal(recipeField(base, 17).letters, "ZBCDFGHJKLMN")
    for (let position = 0; position < 12; position++) {
        assert.deepEqual(fields.map((field) => field.letters[position]).sort(), [...SPR_POOL].sort(), `position ${position}`)
    }
    for (const row of SPR_ROWS) assert.equal(fields.filter((field) => field.row === row).length, 6)
    for (let column = 0; column < 4; column++) {
        assert.deepEqual(fields.map((field) => targetsOf(field)[column]).sort(), [...SPR_POOL].sort(), `column ${column}`)
    }
    // each letter four times as a target per delay
    const targets = fields.map((field) => targetsOf(field)).join("")
    for (const letter of SPR_POOL) assert.equal(targets.split(letter).length - 1, 4, letter)
})

test("the plan over 2,000 seeds: 3 examples, 6 practice trials, 36 main trials with the exact balance and independent base orders", () => {
    for (let seed = 1; seed <= 2000; seed++) {
        const plan = buildSperlingPlan(seed)
        assert.equal(plan.generatorVersion, SPR_GENERATOR_VERSION)
        for (const delay of SPR_DELAYS) assert.deepEqual(plan.baseOrders[delay].split("").sort(), [...SPR_POOL].sort())
        assert.equal(fieldsCollide(plan.baseOrders.immediate, plan.baseOrders.delayed), false)
        assert.deepEqual(plan.examples.map((item) => item.row), [0, 1, 2])
        assert.equal(plan.practice.length, 6)
        assert.deepEqual(plan.practice.map((item) => `${item.delay}${item.row}`).sort(), ["delayed0", "delayed1", "delayed2", "immediate0", "immediate1", "immediate2"])
        assert.equal(plan.main.length, 36)
        for (const item of [...plan.examples, ...plan.practice, ...plan.main]) {
            assert.equal(item.letters.length, 12)
            assert.equal(new Set(item.letters).size, 12, item.letters)
            for (const letter of item.letters) assert.ok(SPR_POOL.includes(letter))
        }
        for (const delay of SPR_DELAYS) {
            const ofDelay = plan.main.filter((item) => item.delay === delay)
            assert.equal(ofDelay.length, 18)
            // every shift once, each field exactly the recipe's
            assert.deepEqual(ofDelay.map((item) => item.shift).sort((a, b) => (a as number) - (b as number)), Array.from({ length: 18 }, (_, index) => index))
            for (const item of ofDelay) assert.deepEqual({ letters: item.letters, row: item.row }, recipeField(plan.baseOrders[delay], item.shift as number))
            for (const row of SPR_ROWS) assert.equal(ofDelay.filter((item) => item.row === row).length, 6)
            for (let position = 0; position < 12; position++) assert.equal(new Set(ofDelay.map((item) => item.letters[position])).size, 18)
        }
        for (let block = 0; block < 3; block++) {
            const items = plan.main.slice(block * 12, block * 12 + 12)
            for (const delay of SPR_DELAYS) for (const row of SPR_ROWS) assert.equal(items.filter((item) => item.delay === delay && item.row === row).length, 2)
        }
        // no full field equal across the delays
        const immediate = new Set(plan.main.filter((item) => item.delay === "immediate").map((item) => item.letters))
        assert.ok(plan.main.filter((item) => item.delay === "delayed").every((item) => !immediate.has(item.letters)))
    }
})

test("the order over 10,000 seeds: never more than 3 equal delays or 2 equal rows in a row, across the block boundaries", () => {
    for (let seed = 1; seed <= 10000; seed++) {
        const plan = buildSperlingPlan(seed * 7919)
        assert.ok(longestRun(plan.main, (item) => item.delay) <= SPR_STRUCTURE.MAX_DELAY_RUN, `seed ${seed}`)
        assert.ok(longestRun(plan.main, (item) => item.row) <= SPR_STRUCTURE.MAX_ROW_RUN, `seed ${seed}`)
        assert.ok(longestRun(plan.practice, (item) => item.row) <= SPR_STRUCTURE.MAX_ROW_RUN, `seed ${seed}`)
        assert.ok(satisfiesConstraints(plan.main, { runs: [{ value: (item: SprItem) => item.delay, maxRun: 3 }, { value: (item: SprItem) => item.row, maxRun: 2 }] }))
    }
    // the same seed gives the same plan; another seed another one
    assert.deepEqual(buildSperlingPlan(42), buildSperlingPlan(42))
    assert.notDeepEqual(buildSperlingPlan(42).main, buildSperlingPlan(43).main)
})

// --- frames --------------------------------------------------------------------

test("whole frames: 3/60/12 at 60 Hz, 6/120/24 at 120 Hz, 7 at 144 Hz, 5 at 90 Hz; below 50 frames per second refused", () => {
    const plan = (frameMs: number) => [framesForDuration(SPR_TIMING.FIELD_MS, frameMs), framesForDuration(SPR_TIMING.LONG_DELAY_MS, frameMs), framesForDuration(SPR_TIMING.CUE_MS, frameMs)]
    assert.deepEqual(plan(16.67), [3, 60, 12])
    assert.deepEqual(plan(8.33), [6, 120, 24])
    assert.equal(framesForDuration(SPR_TIMING.FIELD_MS, 6.94), 7)
    assert.ok(Math.abs(7 * 6.94 - 48.6) < 0.1)
    assert.equal(framesForDuration(SPR_TIMING.FIELD_MS, 11.1), 5)
    assert.ok(Math.abs(5 * 11.1 - 55.5) < 0.1)
    assert.equal(refreshTooSlow(20.5), true)
    assert.equal(refreshTooSlow(33.3), true)
    assert.equal(refreshTooSlow(20), false)
    assert.equal(refreshTooSlow(F60), false)
    assert.equal(refreshTooSlow(null), true)
})

test("the 50 Hz boundary: half a frame per second of tolerance, refused only below 49.5 frames per second", () => {
    assert.equal(SPR_TIMING.MIN_REFRESH_HZ - SPR_TIMING.REFRESH_TOLERANCE_HZ, 49.5)
    // a 50 Hz panel's medians (the rAF timestamps' rounding) are accepted
    assert.equal(refreshTooSlow(20.0), false)
    assert.equal(refreshTooSlow(20.01), false)
    assert.equal(refreshTooSlow(20.1), false)
    // 1000 / 20.2 = 49.505 frames per second: still accepted
    assert.equal(refreshTooSlow(20.2), false)
    // 1000 / 20.21 = 49.48, 1000 / 20.3 = 49.26, 1000 / 20.5 = 48.78: refused
    assert.equal(refreshTooSlow(20.21), true)
    assert.equal(refreshTooSlow(20.3), true)
    assert.equal(refreshTooSlow(20.5), true)
    assert.equal(refreshTooSlow(0), true)
    assert.equal(refreshTooSlow(Number.NaN), true)
})

// a frame log as the sequence records it: fixation, the field for its frames, the blank, the cue, the answer
function frameLog(delay: SprDelay, options: { frameMs?: number; fieldIntervals?: number[]; blankMs?: number; cueIntervals?: number[]; fieldMs?: number; blankLast?: number } = {}): SprFrameLog {
    const frameMs = options.frameMs ?? F60
    const fieldIntervals = options.fieldIntervals ?? [frameMs, frameMs, frameMs]
    const field = 1000
    const fieldEnd = field + (options.fieldMs ?? fieldIntervals.reduce((sum, value) => sum + value, 0))
    const cue = delay === "delayed" ? fieldEnd + (options.blankMs ?? 1000) : fieldEnd
    const cueIntervals = options.cueIntervals ?? Array.from({ length: 12 }, () => frameMs)
    const blank = Array.from({ length: 60 }, () => frameMs)
    if (options.blankLast !== undefined) blank[blank.length - 1] = options.blankLast
    return {
        onsets: { fixation: field - 500, field, ...(delay === "delayed" ? { blank: fieldEnd } : {}), cue, response: cue + cueIntervals.reduce((sum, value) => sum + value, 0) },
        intervals: { field: fieldIntervals, ...(delay === "delayed" ? { blank } : {}), cue: cueIntervals }
    }
}

test("the timing rules: the 0-ms cue on the field's offset frame, a stalled frame, a field off its plan, the delayed cue's onset", () => {
    const check = (delay: SprDelay, log: SprFrameLog) => checkSperlingPresentation({ delay, frameMs: F60, fieldFrames: 3, delayFrames: 60, log })
    const immediate = check("immediate", frameLog("immediate"))
    assert.equal(immediate.fault, null)
    assert.equal(immediate.cueOnsetMs, 0)
    assert.equal(immediate.cueOnsetPlannedMs, 0)
    assert.ok(Math.abs((immediate.field?.measuredMs ?? 0) - 50) < 0.01)
    // one interval of 1.6 median frames during the field
    assert.equal(check("immediate", frameLog("immediate", { fieldIntervals: [F60, 1.6 * F60, F60] })).fault, "frameStall")
    // the field 83 ms on screen instead of 50 at 60 Hz
    assert.equal(check("immediate", frameLog("immediate", { fieldMs: 83 })).fault, "durationDeviation")
    // the delayed cue 1,016 ms after the field: within a frame of its plan; 1,040 ms: not
    assert.equal(check("delayed", frameLog("delayed", { blankMs: 1016 })).fault, null)
    const late = check("delayed", frameLog("delayed", { blankMs: 1040 }))
    assert.equal(late.fault, "cueOnset")
    assert.ok(Math.abs((late.cueDeviationMs ?? 0) - 40) < 0.5)
    // a stalled frame into the cue or in its first frame
    assert.equal(check("delayed", frameLog("delayed", { blankLast: 26 })).fault, "frameStall")
    assert.equal(check("immediate", frameLog("immediate", { cueIntervals: [30, ...Array.from({ length: 11 }, () => F60)] })).fault, "frameStall")
})

// --- the answer ------------------------------------------------------------------

test("the letter pad's state: fill and move on, Backspace, selecting a position, the keyboard's keys", () => {
    let state = emptySlotState(4)
    assert.equal(slotsComplete(state), false)
    state = enterSlotValue(state, "B")
    state = enterSlotValue(state, "K")
    assert.deepEqual(state, { slots: ["B", "K", "", ""], current: 2 })
    // Backspace on an empty position: back one and clear it
    state = backspaceSlot(state)
    assert.deepEqual(state, { slots: ["B", "", "", ""], current: 1 })
    // a filled current position is cleared in place
    state = selectSlot(state, 0)
    state = backspaceSlot(state)
    assert.deepEqual(state, { slots: ["", "", "", ""], current: 0 })
    assert.deepEqual(backspaceSlot(state), state)
    // selecting a position allows a correction; the others never shift
    state = { slots: ["B", "", "T", "Z"], current: 1 }
    state = enterSlotValue(state, DONT_KNOW)
    assert.deepEqual(state, { slots: ["B", "?", "T", "Z"], current: 2 })
    assert.equal(slotsComplete(state), true)
    // the last position stays current
    assert.equal(enterSlotValue({ slots: ["B", "K", "T", ""], current: 3 }, "Z").current, 3)
    // the keyboard: pool letters in either case, "?", nothing else
    assert.equal(slotValueForKey("k", SPR_POOL), "K")
    assert.equal(slotValueForKey("K", SPR_POOL), "K")
    assert.equal(slotValueForKey("?", SPR_POOL), "?")
    assert.equal(slotValueForKey("A", SPR_POOL), null)
    assert.equal(slotValueForKey("e", SPR_POOL), null)
    assert.equal(slotValueForKey("Enter", SPR_POOL), null)
    assert.equal(slotValueForKey("ß", SPR_POOL), null)
})

const ITEM: SprItem = { delay: "immediate", row: 1, shift: 1, letters: "QQQQBKTZQQQQ".replace(/Q/g, "X") }

function record(item: SprItem, answers: string[], end: SprTrialEnd, options: { stage?: SprStage; index?: number; confirmMs?: number; responded?: boolean; layoutChangedInResponse?: boolean } = {}): SprTrial {
    const log = frameLog(item.delay)
    const onset = log.onsets.response as number
    return buildSperlingTrialRecord({
        item,
        stage: options.stage ?? "main",
        index: options.index ?? 0,
        end,
        answers,
        responded: options.responded ?? true,
        responseOnsetMs: onset,
        endMs: onset + (options.confirmMs ?? 3000),
        frameMs: F60,
        fieldFrames: 3,
        delayFrames: 60,
        cueFrames: 12,
        log,
        layoutChangedInResponse: options.layoutChangedInResponse ?? false,
        inputMethod: "key",
        timestampIso: "2026-10-15T10:00:00.000Z"
    })
}

test("scoring by position: a swap, an omitted middle letter, four question marks, a partial answer at the deadline, duplicates", () => {
    assert.equal(targetsOf(ITEM), "BKTZ")
    assert.deepEqual(scoreSlots("BKTZ", ["K", "B", "T", "Z"]), [0, 0, 1, 1])
    assert.deepEqual(scoreSlots("BKTZ", ["B", "", "T", "Z"]), [1, 0, 1, 1])
    assert.deepEqual(scoreSlots("BKTZ", ["?", "?", "?", "?"]), [0, 0, 0, 0])
    assert.deepEqual(scoreSlots("BKTZ", ["B", "B", "B", "B"]), [1, 0, 0, 0])
    const marks = record(ITEM, ["?", "?", "?", "?"], { kind: "confirm" })
    assert.equal(marks.technical, null)
    assert.equal(marks.score, 0)
    const partial = record(ITEM, ["B", "K", "", ""], { kind: "deadline" })
    assert.equal(partial.deadline, true)
    assert.equal(partial.technical, null)
    assert.equal(partial.score, 2)
    assert.deepEqual(partial.answers, ["B", "K", "", ""])
    // a confirmation after the 8 s (a late timer) counts as the deadline
    const late = record(ITEM, ["B", "K", "T", "Z"], { kind: "confirm" }, { confirmMs: 8200 })
    assert.equal(late.deadline, true)
    assert.equal(late.confirmMs, null)
    assert.equal(late.score, 4)
    // an interruption: technical, no deadline
    const hidden = record(ITEM, ["B"], { kind: "technical", reason: "hidden" })
    assert.equal(hidden.technical, "hidden")
    assert.equal(hidden.deadline, false)
    // the presentation is logged
    const valid = record(ITEM, ["B", "K", "T", "Z"], { kind: "confirm" })
    assert.equal(valid.fieldFrames, 3)
    assert.ok(Math.abs((valid.fieldMs ?? 0) - 50) < 0.2)
    assert.equal(valid.cueOnsetMs, 0)
    assert.equal(valid.confirmMs, 3000)
})

// a run from per-trial answers: score(trial) gives the answers, end(trial) the end
function run(make: (item: SprItem, index: number) => { answers: string[]; end: SprTrialEnd; layoutChangedInResponse?: boolean } | null, seed = 7, extras: Partial<SprEndRecord> = {}): SprRecord[] {
    const plan = buildSperlingPlan(seed)
    const records: SprRecord[] = []
    plan.main.forEach((item, index) => {
        const made = make(item, index)
        if (!made) return
        records.push(record(item, made.answers, made.end, { index, layoutChangedInResponse: made.layoutChangedInResponse }))
    })
    records.push({
        kind: "end",
        skipped: false,
        slowDisplay: false,
        seed,
        generatorVersion: plan.generatorVersion,
        baseOrderImmediate: plan.baseOrders.immediate,
        baseOrderDelayed: plan.baseOrders.delayed,
        uiLanguage: "en",
        devicePixelRatio: 2,
        measurements: (["practice", "block1", "block2", "block3"] as const).map((segment) => ({ segment, frameMs: F60, refreshHz: 60, fieldFrames: 3, delayFrames: 60, cueFrames: 12, longIntervals: 0, refused: false })),
        ...extras
    })
    return records
}

const correctCount = (item: SprItem, count: number) => targetsOf(item).split("").map((letter, index) => (index < count ? letter : "?"))

test("the summary: unweighted row rates, the advantage in points, technical trials out of every denominator, the reasons", () => {
    // immediate: 4 / 3 / 2 correct by row, delayed: 2 / 2 / 1
    const perRow = (item: SprItem) => (item.delay === "immediate" ? [4, 3, 2] : [2, 2, 1])[item.row]
    const summary = computeSperlingSummary(run((item) => ({ answers: correctCount(item, perRow(item)), end: { kind: "confirm" } })))
    assert.equal(summary.immTopPct, 100)
    assert.equal(summary.immMiddlePct, 75)
    assert.equal(summary.immBottomPct, 50)
    assert.equal(summary.accImmediatePct, 75)
    assert.equal(summary.accDelayedPct, 41.7)
    assert.equal(summary.cueAdvantagePp, 33.3)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.validImmediate, 18)
    assert.equal(summary.validByCell, "6|6|6|6|6|6")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // rows weighted equally: three of the six top-row immediate trials technically invalid
    let topSeen = 0
    const unequal = computeSperlingSummary(run((item) => {
        if (item.delay === "immediate" && item.row === 0 && topSeen++ < 3) return { answers: [], end: { kind: "technical", reason: "frameStall" } }
        return { answers: correctCount(item, item.row === 0 && item.delay === "immediate" ? 4 : 2), end: { kind: "confirm" } }
    }))
    assert.equal(unequal.validByCell, "3|6|6|6|6|6")
    assert.equal(unequal.immTopPct, 100)
    // (100 + 50 + 50) / 3, not weighted by the 3 / 6 / 6 trials
    assert.equal(unequal.accImmediatePct, 66.7)
    assert.equal(unequal.invalidCount, 3)
    assert.equal(unequal.invalidTiming, 3)
    assert.equal(unequal.technicalByDelay, "3|0")
    assert.equal(unequal.cueAdvantagePp, 16.7)
    // 11 valid with the immediate cue (6 + 3 + 2 rows: 7 invalid): no
    // advantage; this case fails on the per-row rule (2 < 3), the 12-per-delay
    // rule on its own is tested below
    let invalid = 0
    const eleven = computeSperlingSummary(run((item) => {
        if (item.delay === "immediate" && invalid < 7 && item.row !== 0) {
            invalid++
            return { answers: [], end: { kind: "technical", reason: "hidden" } }
        }
        return { answers: correctCount(item, 3), end: { kind: "confirm" } }
    }))
    assert.equal(eleven.validImmediate, 11)
    assert.equal(eleven.cueAdvantagePp, null)
    assert.equal(eleven.effectReason, "tooFewValid")
    // 2 valid in one row: no advantage although 14 valid in the delay
    let middle = 0
    const twoInRow = computeSperlingSummary(run((item) => {
        if (item.delay === "delayed" && item.row === 1 && middle++ < 4) return { answers: [], end: { kind: "technical", reason: "width" } }
        return { answers: correctCount(item, 3), end: { kind: "confirm" } }
    }))
    assert.equal(twoInRow.validDelayed, 14)
    assert.equal(twoInRow.effectReason, "tooFewValid")
    assert.equal(twoInRow.invalidGeometry, 4)
    // exactly 12 per delay and 3 per row in one cell: evaluable
    const voided = { 1: 0, 2: 0 } as Record<number, number>
    const twelve = computeSperlingSummary(run((item) => {
        if (item.delay === "delayed" && item.row !== 0 && voided[item.row]++ < 3) return { answers: [], end: { kind: "technical", reason: "zoom" } }
        return { answers: correctCount(item, 3), end: { kind: "confirm" } }
    }))
    assert.equal(twelve.validDelayed, 12)
    assert.equal(twelve.validByCell, "6|6|6|6|3|3")
    assert.equal(typeof twelve.cueAdvantagePp, "number")
})

test("deadlines, blank answers, unanswered and Don't-know positions; the platform's quality rule never applies", () => {
    // every trial runs into the 8 s with nothing entered
    const blank = computeSperlingSummary(run(() => ({ answers: ["", "", "", ""], end: { kind: "deadline" } })))
    assert.equal(blank.deadlineCount, 36)
    assert.equal(blank.deadlinePct, 100)
    assert.equal(blank.blankCount, 36)
    assert.equal(blank.emptySlotPct, 100)
    assert.equal(blank.blankByDelay, "18|18")
    // the deadline never removes a trial: the comparison stands (0 - 0)
    assert.equal(blank.cueAdvantagePp, 0)
    const event: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "c",
        summaryId: "s",
        taskName: "sperling_partial_report",
        taskVersion: "1.0",
        summary: blank as unknown as Record<string, unknown>,
        quality: { suspectRate: 0, timeoutRate: blank.timeoutRate / 100, completedTrials: 36, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-15T10:00:00.000Z"
    }
    assert.equal(isQualityExcluded(event), false)
    // question marks are answers, empty positions are not
    const mixed = computeSperlingSummary(run(() => ({ answers: ["?", "?", "", ""], end: { kind: "deadline" } })))
    assert.equal(mixed.dontKnowSlotPct, 50)
    assert.equal(mixed.emptySlotPct, 50)
    assert.equal(mixed.blankCount, 0)
})

test("the summary within the ingest limits; the codes rebuild every field and answer", () => {
    let index = 0
    const records = run((item) => {
        index++
        if (index === 5) return { answers: [], end: { kind: "technical", reason: "cueOnset" } }
        if (index === 9) return { answers: ["B", "", "", ""], end: { kind: "deadline" } }
        return { answers: correctCount(item, 2), end: { kind: "confirm" } }
    })
    // the trial voided before its answer phase
    const voided = records[4] as SprTrial
    ;(records[4] as SprTrial).responded = false
    const summary = computeSperlingSummary(records)
    const raw = summary as unknown as Record<string, unknown>
    assert.ok(Object.keys(raw).length <= 60, `${Object.keys(raw).length} keys`)
    for (const [key, value] of Object.entries(raw)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.equal(summary.baseOrderImmediate.length, 18)
    assert.equal(summary.validity.length, 36)
    assert.equal(summary.validity[4], "c")
    assert.equal(summary.validity[8], "e")
    assert.equal(summary.responses.split("|")[4], "xxxx")
    assert.equal(summary.responses.split("|")[8], "B___")
    assert.ok(/^[ID]\d{2}(\|[ID]\d{2}){35}$/.test(summary.trialPlan))
    // no cell starts with a character a spreadsheet reads as a formula
    for (const key of ["baseOrderImmediate", "baseOrderDelayed", "trialPlan", "responses", "validity", "confirmTimes"]) {
        assert.ok(!/^[=+\-@]/.test(raw[key] as string), key)
    }
    const decoded = decodeSperlingCodes(raw)
    const main = records.filter((entry): entry is SprTrial => entry.kind === "trial")
    assert.equal(decoded.length, 36)
    decoded.forEach((trial, at) => {
        assert.equal(trial.letters, main[at].letters)
        assert.equal(trial.row, main[at].row)
        assert.equal(trial.delay, main[at].delay)
        assert.equal(trial.targets, main[at].targets)
    })
    assert.equal(decoded[4].answers, null)
    assert.equal(voided.technical, "cueOnset")
    assert.deepEqual(decoded[8].answers, ["B", "", "", ""])
    assert.equal(decoded[0].confirmMs, 3000)
    assert.equal(decoded[4].confirmMs, null)
})

test("skipped, ended at the display check, ended early", () => {
    const skipped = computeSperlingSummary(run(() => null, 3, { skipped: true }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.effectReason, "skipped")
    assert.equal(skipped.validImmediate, null)
    const slow = computeSperlingSummary(run(() => null, 3, {
        skipped: true,
        slowDisplay: true,
        measurements: [{ segment: "practice", frameMs: 33.3, refreshHz: 30, fieldFrames: 2, delayFrames: 30, cueFrames: 6, longIntervals: 0, refused: true }]
    }))
    assert.equal(slow.effectReason, "displayTooSlow")
    assert.equal(slow.slowDisplayCount, 1)
    assert.equal(slow.frameMs, "x|x|x|x")
    let count = 0
    const ended = computeSperlingSummary(run(() => (count++ < 10 ? { answers: ["B", "?", "?", "?"], end: { kind: "confirm" } } : null), 3, { skipped: true }))
    assert.equal(ended.endedEarly, true)
    assert.equal(ended.effectReason, "endedEarly")
    assert.equal(ended.mainTrials, 10)
    assert.equal(showsEndedEarlyLine(ended), true)
    // the display check refuses block 2 after a complete block 1 and the
    // student chooses "Skip today": ended early at the display check; the
    // display sentence already says so, the extra line stays away
    let firstBlock = 0
    const midRun = computeSperlingSummary(run(() => (firstBlock++ < 12 ? { answers: ["B", "?", "?", "?"], end: { kind: "confirm" } } : null), 3, {
        skipped: true,
        slowDisplay: true,
        measurements: [
            { segment: "practice", frameMs: F60, refreshHz: 60, fieldFrames: 3, delayFrames: 60, cueFrames: 12, longIntervals: 0, refused: false },
            { segment: "block1", frameMs: F60, refreshHz: 60, fieldFrames: 3, delayFrames: 60, cueFrames: 12, longIntervals: 0, refused: false },
            { segment: "block2", frameMs: 33.3, refreshHz: 30, fieldFrames: 2, delayFrames: 30, cueFrames: 6, longIntervals: 0, refused: true }
        ]
    }))
    assert.equal(midRun.skipped, false)
    assert.equal(midRun.endedEarly, true)
    assert.equal(midRun.effectReason, "displayTooSlow")
    assert.equal(midRun.cueAdvantagePp, null)
    assert.equal(midRun.mainTrials, 12)
    assert.equal(midRun.slowDisplayCount, 1)
    assert.equal(showsEndedEarlyLine(midRun), false)
    // a complete run shows no such line
    assert.equal(showsEndedEarlyLine(computeSperlingSummary(run(() => ({ answers: ["B", "?", "?", "?"], end: { kind: "confirm" } })))), false)
})

test("the 12-valid-per-delay rule on its own: every row with at least 3, 11 or 9 valid trials are too few, 12 are enough", () => {
    // void so many immediate trials per row (seed 7: six per row and delay)
    const voidRows = (perRow: [number, number, number]) => {
        const voided = [0, 0, 0]
        return computeSperlingSummary(run((item) => {
            if (item.delay === "immediate" && voided[item.row] < perRow[item.row]) {
                voided[item.row]++
                return { answers: [], end: { kind: "technical", reason: "frameStall" } }
            }
            return { answers: correctCount(item, item.delay === "immediate" ? 3 : 2), end: { kind: "confirm" } }
        }))
    }
    // rows 3 / 4 / 4: 11 valid, every row at least 3
    const eleven = voidRows([3, 2, 2])
    assert.equal(eleven.validByCell, "3|4|4|6|6|6")
    assert.equal(eleven.validImmediate, 11)
    assert.equal(eleven.effectReason, "tooFewValid")
    assert.equal(eleven.cueAdvantagePp, null)
    // rows 3 / 3 / 3: 9 valid
    const nine = voidRows([3, 3, 3])
    assert.equal(nine.validByCell, "3|3|3|6|6|6")
    assert.equal(nine.effectReason, "tooFewValid")
    assert.equal(nine.cueAdvantagePp, null)
    // rows 4 / 4 / 4: 12 valid, evaluable
    const twelve = voidRows([2, 2, 2])
    assert.equal(twelve.validByCell, "4|4|4|6|6|6")
    assert.equal(twelve.validImmediate, 12)
    assert.equal(twelve.effectReason, null)
    assert.equal(twelve.cueAdvantagePp, 25)
    // the rule on hand-made cells
    const cells = (immediate: [number, number, number], delayed: [number, number, number] = [6, 6, 6]) => [
        ...immediate.map((valid, row) => ({ delay: "immediate" as const, row, valid })),
        ...delayed.map((valid, row) => ({ delay: "delayed" as const, row, valid }))
    ]
    assert.equal(isEvaluable(cells([3, 4, 4])), false)
    assert.equal(isEvaluable(cells([3, 3, 3])), false)
    assert.equal(isEvaluable(cells([4, 4, 4])), true)
    assert.equal(isEvaluable(cells([6, 3, 3])), true)
    assert.equal(isEvaluable(cells([6, 6, 2])), false)
    assert.equal(isEvaluable(cells([6, 6, 6], [4, 4, 3])), false)
    // a delay with a missing row is never evaluable
    assert.equal(isEvaluable(cells([6, 6, 6]).filter((cell) => !(cell.delay === "delayed" && cell.row === 2))), false)
})

test("a view change during the answer: the trial stays valid and scored, marked r (R with the deadline) and counted", () => {
    const changed = record(ITEM, ["B", "K", "T", "Z"], { kind: "confirm" }, { layoutChangedInResponse: true })
    assert.equal(changed.technical, null)
    assert.equal(changed.layoutChangedInResponse, true)
    assert.equal(changed.score, 4)
    assert.equal(changed.confirmMs, 3000)
    assert.equal(validityCodeOf(changed), "r")
    const late = record(ITEM, ["B", "K", "", ""], { kind: "deadline" }, { layoutChangedInResponse: true })
    assert.equal(validityCodeOf(late), "R")
    assert.equal(late.score, 2)
    // a technical fault keeps its own code
    assert.equal(validityCodeOf({ technical: "hidden", deadline: false, layoutChangedInResponse: true }), "h")
    assert.equal(validityCodeOf(record(ITEM, ["B", "K", "T", "Z"], { kind: "confirm" })), "v")
    // in the summary: the code at that trial's position, the count, nothing else changes
    const plain = computeSperlingSummary(run((item) => ({ answers: correctCount(item, 3), end: { kind: "confirm" } })))
    const marked = computeSperlingSummary(run((item, index) => ({
        answers: correctCount(item, 3),
        end: index === 9 ? { kind: "deadline" } : { kind: "confirm" },
        layoutChangedInResponse: index === 6 || index === 9
    })))
    assert.equal(marked.validity[6], "r")
    assert.equal(marked.validity[9], "R")
    assert.equal(marked.validity.replace(/[rR]/g, "").length, 34)
    assert.equal(marked.layoutInResponseCount, 2)
    assert.equal(plain.layoutInResponseCount, 0)
    assert.equal(marked.validCount, 36)
    assert.equal(marked.invalidCount, 0)
    assert.equal(marked.invalidGeometry, 0)
    assert.equal(marked.cueAdvantagePp, plain.cueAdvantagePp)
    assert.equal(marked.deadlineCount, 1)
    // the decoder hands the raw character on
    const decoded = decodeSperlingCodes(marked as unknown as Record<string, unknown>)
    assert.equal(decoded[6].validity, "r")
    assert.equal(decoded[9].validity, "R")
    // within the ingest limits
    assert.ok(Object.keys(marked).length <= 60)
    // the methods block counts them over the class
    const presenter = buildInstructorPresenterData("sperling_partial_report", [
        person(70, 50, { layoutInResponseCount: 2 }),
        person(60, 50, { layoutInResponseCount: 1 }),
        person(65, 55)
    ]) as InstructorPresenterSnapshot
    assert.equal(presenter.methods?.rows.find((row) => row.id === "layoutInResponse")?.amount, 3)
})

test("the denominators after an early end: the trials shown per cue time, the technical failures of the main trials shown", () => {
    // the run ends after 10 main trials (Skip task at a pause); trial 4 technically invalid
    const plan = buildSperlingPlan(3)
    let count = 0
    const ended = computeSperlingSummary(run((item, index) => {
        if (count++ >= 10) return null
        if (index === 3) return { answers: [], end: { kind: "technical", reason: "hidden" } }
        return { answers: ["B", "?", "?", "?"], end: { kind: "confirm" } }
    }, 3, { skipped: true }))
    assert.equal(ended.mainTrials, 10)
    assert.equal(ended.invalidCount, 1)
    const shown = sprTrialsByDelay(ended as unknown as Record<string, unknown>)
    const firstTen = plan.main.slice(0, 10)
    assert.deepEqual(shown, {
        immediate: firstTen.filter((item) => item.delay === "immediate").length,
        delayed: firstTen.filter((item) => item.delay === "delayed").length
    })
    assert.equal((shown.immediate as number) + (shown.delayed as number), 10)
    assert.ok((ended.validImmediate as number) <= (shown.immediate as number))
    assert.ok((ended.validDelayed as number) <= (shown.delayed as number))
    assert.equal((ended.validImmediate as number) + (ended.validDelayed as number), 9)
    // a complete run: 18 per cue time
    assert.deepEqual(sprTrialsByDelay(computeSperlingSummary(run(() => ({ answers: ["B", "?", "?", "?"], end: { kind: "confirm" } }))) as unknown as Record<string, unknown>), { immediate: 18, delayed: 18 })
    // without a plan: the valid plus the technically invalid trials per delay
    assert.deepEqual(sprTrialsByDelay({ trialPlan: "", validImmediate: 5, validDelayed: 3, technicalByDelay: "1|0" }), { immediate: 6, delayed: 3 })
    assert.deepEqual(sprTrialsByDelay({ skipped: true }), { immediate: null, delayed: null })
    // the dashboard's card says "of at most 36 trials" (the Gabor precedent)
    for (const [locale, expected] of [["en", "Technical failures per person (of at most 36 trials)"], ["de", "Technische Ausfälle je Person (von höchstens 36 Durchgängen)"]] as const) {
        const messages = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8"))
        assert.equal(messages.pages.instructorSession.results.presenter.labels.sprTechnical, expected)
    }
})

// --- the class view ------------------------------------------------------------

function person(immediate: number, delayed: number, extras: Record<string, unknown> = {}): Record<string, unknown> {
    const advantage = Number((immediate - delayed).toFixed(1))
    return {
        accImmediatePct: immediate,
        accDelayedPct: delayed,
        cueAdvantagePp: advantage,
        effectReason: null,
        immTopPct: immediate,
        immMiddlePct: immediate,
        immBottomPct: immediate,
        delTopPct: delayed,
        delMiddlePct: delayed,
        delBottomPct: delayed,
        validImmediate: 18,
        validDelayed: 17,
        mainTrials: 36,
        validCount: 35,
        invalidCount: 1,
        invalidHidden: 0,
        invalidGeometry: 0,
        invalidTiming: 1,
        technicalByDelay: "0|1",
        blankByDelay: "1|2",
        deadlineByDelay: "2|3",
        deadlineCount: 5,
        deadlinePct: 14.3,
        blankCount: 3,
        emptySlotCount: 14,
        emptySlotPct: 10,
        dontKnowSlotCount: 21,
        dontKnowSlotPct: 15,
        confirmMsMedian: 3200,
        frameMs: "16.67|16.67|16.67|16.67",
        fieldMsMedian: 50,
        delayedCueMsMedian: 1000.1,
        slowDisplayCount: 0,
        skipped: false,
        endedEarly: false,
        ...extras
    }
}

test("the class view: the same people in both points and the headline, connected values, the advantage in points", () => {
    const people = [person(70, 50), person(60, 55), person(80, 60), person(55, 60), person(65, 65), person(75, 40)]
    const tooFew = { ...person(70, 50), cueAdvantagePp: null, accImmediatePct: 70, accDelayedPct: null, effectReason: "tooFewValid" }
    const presenter = buildInstructorPresenterData("sperling_partial_report", [...people, tooFew]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.plot?.series[0].metric?.count, 6)
    assert.equal(presenter.plot?.series[1].metric?.count, 6)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - (presenter.plot!.series[0].metric!.mean - presenter.plot!.series[1].metric!.mean)) < 1e-9)
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.individuals?.length, 6)
    assert.equal(presenter.hero.value.unitLabelKey, "pages.instructorSession.results.presenter.units.points")
    // the paired panel: immediate minus delayed, in points
    const paired = buildPairedContrast("sperling_partial_report", [...people, tooFew])
    assert.ok(paired)
    assert.equal(paired?.pairs.length, 6)
    assert.equal(paired?.differenceOrder, "aMinusB")
    assert.equal(paired?.value?.unitLabelKey, "pages.instructorSession.results.presenter.units.points")
    assert.ok(Math.abs((paired?.stats?.meanDiff ?? 0) - (presenter.hero.metric?.mean ?? 0)) < 1e-9)
    // under 10: the specification's small-group line; the neutral direction sentence
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.sperling_partial_report")
    const direction = presenter.annotations?.find((annotation) => annotation.id === "direction")
    assert.deepEqual(direction?.params, { positive: 4, zero: 1, negative: 1, count: 6 })
    assert.equal(presenter.annotations?.some((annotation) => annotation.id === "manyEmpty"), false)
    // the class totals per cue time with their denominators
    const counts = presenter.levelCounts
    assert.deepEqual(counts?.rows.find((row) => row.id === "valid")?.totals, [126, 119])
    assert.deepEqual(counts?.rows.find((row) => row.id === "technical")?.totals, [0, 7])
    assert.equal(counts?.evaluable, 6)
    assert.equal(counts?.participations, 7)
    // the counts line and the methods block
    assert.equal(presenter.mainResult?.valid, 6)
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "tooFew")?.count, 1)
    const methods = presenter.methods
    assert.equal(methods?.rows.find((row) => row.id === "evaluable")?.amount, 6)
    assert.equal(methods?.rows.find((row) => row.id === "mainTotal")?.amount, 252)
    assert.equal(methods?.rows.find((row) => row.id === "technicalTotal")?.amount, 7)
    assert.equal(methods?.rows.find((row) => row.id === "blankTotal")?.amount, 21)
    // the publication keeps no single person's values
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.methods, undefined)
    // from ten persons no small-group line
    const ten = buildInstructorPresenterData("sperling_partial_report", Array.from({ length: 10 }, (_, index) => person(60 + index, 50))) as InstructorPresenterSnapshot
    assert.equal(ten.smallGroup, undefined)
})

test("one person, nobody, many unanswered positions", () => {
    const one = buildInstructorPresenterData("sperling_partial_report", [person(70, 50)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.plot?.singleObservation, true)
    // the specification's small-group line applies from one person
    assert.equal(one.smallGroup, true)
    // no direction sentence for one person
    assert.equal(one.annotations?.some((annotation) => annotation.id === "direction") ?? false, false)
    const empty = buildInstructorPresenterData("sperling_partial_report", [{ ...person(70, 50), cueAdvantagePp: null, effectReason: "tooFewValid" }]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.sperling_partial_report")
    assert.equal(empty.plot, null)
    // the class mean of the unanswered positions at 20 % and over: the warning, nothing removed
    const many = [person(60, 50, { emptySlotPct: 30 }), person(60, 50, { emptySlotPct: 10 }), person(60, 50, { emptySlotPct: 20 })]
    assert.equal(meanEmptySlotPct(many), 20)
    const warned = sperlingAnnotations(many)
    assert.ok(warned.some((annotation) => annotation.id === "manyEmpty" && annotation.tone === "caution"))
    assert.equal(sperlingAnnotations([person(60, 50, { emptySlotPct: 19.9 })]).length, 0)
    // a skipped run without valid trials does not count for the mean
    assert.equal(meanEmptySlotPct([person(60, 50, { emptySlotPct: 30 }), { skipped: true, validCount: 0, emptySlotPct: null }]), 30)
    assert.deepEqual(directionCounts([person(60, 50), person(50, 60), { cueAdvantagePp: null }]), { positive: 1, zero: 0, negative: 1, count: 2 })
})

test("the class value is the mean of the personal advantages: hero, student class card and publication", () => {
    const definition = taskDefinitions.sperling_partial_report
    assert.equal(definition.distribution.classCentre, "mean")
    // advantages -20, 5, 10, 12, 40: mean 9.4, median 10
    const people = [person(60, 80), person(60, 55), person(60, 50), person(62, 50), person(90, 50)]
    const advantages = people.map((summary) => definition.distribution.getValue(summary) as number)
    assert.deepEqual(advantages, [-20, 5, 10, 12, 40])
    const presenter = buildInstructorPresenterData("sperling_partial_report", people) as InstructorPresenterSnapshot
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - 9.4) < 1e-9)
    // publish.ts: headlineMetric = classCentreValue(values, classCentre)
    assert.ok(Math.abs((classCentreValue(advantages, definition.distribution.classCentre) as number) - (presenter.hero.metric?.mean as number)) < 1e-9)
    // the student's class card (api/session: centre = distribution.classCentre)
    const snapshot = buildClassResultsSnapshot(advantages, 5, undefined, { centre: definition.distribution.classCentre })
    assert.equal(snapshot.centre, "mean")
    assert.ok(Math.abs((snapshot.mean as number) - 9.4) < 1e-9)
    // the median would have said 10
    assert.equal(classCentreValue(advantages), 10)
})

test("the specification's device-split sentence while the view by device is not available (this task; v0.16.9: transitive inference has its own)", () => {
    const key = taskDefinitions.sperling_partial_report.deviceSplitUnavailableKey
    assert.equal(key, "pages.instructorSession.devices.taskRequirement.sperling_partial_report")
    const withDeviceSplitNote = [
        "sperling_partial_report",
        "transitive_inference",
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
        // <<< b3:24
        // >>> b3:25
        // <<< b3:25
        // >>> b3:26
        // <<< b3:26
        // >>> b3:27
        // <<< b3:27
        // >>> b3:28
        // <<< b3:28
        // >>> b3:29
        // <<< b3:29
        // >>> b3:30
        // <<< b3:30
        // >>> b4:31
        // <<< b4:31
        // >>> b4:32
        // <<< b4:32
        // >>> b4:33
        "emotional_attentional_blink",
        // <<< b4:33
        // >>> b4:34
        // <<< b4:34
        // >>> b4:35
        // <<< b4:35
        // >>> b4:36
        // <<< b4:36
        // >>> b4:37
        // <<< b4:37
        // >>> b4:38
        // <<< b4:38
        // >>> b4:39
        // <<< b4:39
        // >>> b4:40
        "emotional_face_search",
        // <<< b4:40
        // >>> b4:41
        // <<< b4:41
        // >>> b4:42
        // <<< b4:42
        // >>> b5:43
        // <<< b5:43
        // >>> b5:44
        // <<< b5:44
        // >>> b5:45
        // <<< b5:45
        // >>> b5:46
        // <<< b5:46
        // >>> b5:47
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
        // <<< b6:53
        // >>> b6:54
        "change_blindness",
        // <<< b6:54
        // >>> b6:55
        // <<< b6:55
    ]
    const withNote = Object.entries(taskDefinitions).filter(([, definition]) => definition.deviceSplitUnavailableKey).map(([name]) => name)
    assert.deepEqual([...withNote].sort(), [...withDeviceSplitNote].sort())
    const lookup = (locale: string) => (key as string).split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8")))
    assert.equal(lookup("de"), "Für die getrennte Ansicht fehlen noch genügend auswertbare Personen in beiden Geräteklassen.")
    assert.equal(lookup("en"), "The separate view still lacks enough evaluable persons in both device classes.")
})

test("by device: the hero count decides (5 evaluable per device class)", () => {
    const laptops = buildInstructorPresenterData("sperling_partial_report", Array.from({ length: 6 }, () => person(70, 50)))
    const phones = buildInstructorPresenterData("sperling_partial_report", Array.from({ length: 5 }, () => person(65, 55)))
    const evaluation = evaluateDeviceSplit({
        counts: { laptop: 6, phone: 5, tablet: 1, unknown: 0 },
        laptop: { count: 6, presenter: laptops, groups: null },
        phone: { count: 5, presenter: phones, groups: null }
    })
    assert.equal(evaluation.available, true)
    assert.deepEqual(evaluation.evaluable, { laptop: 6, phone: 5 })
    const fewPhones = evaluateDeviceSplit({
        counts: { laptop: 6, phone: 5, tablet: 0, unknown: 0 },
        laptop: { count: 6, presenter: laptops, groups: null },
        phone: { count: 5, presenter: buildInstructorPresenterData("sperling_partial_report", [...Array.from({ length: 4 }, () => person(65, 55)), { ...person(65, 55), cueAdvantagePp: null }]), groups: null }
    })
    assert.equal(fewPhones.available, false)
})

test("a simulated class: fresh runs through the ingest rules, the advantage equals immediate minus delayed", () => {
    const seedSummary = computeSperlingSummary(simulateSperlingRecords(seededRandom(5), drawSimulatedSperlingProfile(seededRandom(6)))) as unknown as Record<string, unknown>
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "seed",
        summaryId: "seed",
        taskName: "sperling_partial_report",
        taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 36, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-15T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    for (const event of events) {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        for (const key of ["accImmediatePct", "accDelayedPct", "immTopPct", "delBottomPct", "emptySlotPct"]) {
            const value = summary[key]
            if (typeof value === "number") assert.ok(value >= 0 && value <= 100, `${key} ${value}`)
        }
        if (typeof summary.cueAdvantagePp === "number") {
            assert.ok(Math.abs(summary.cueAdvantagePp - Number(((summary.accImmediatePct as number) - (summary.accDelayedPct as number)).toFixed(1))) < 1e-9)
        }
        assert.equal(summary.timeoutRate, 0)
        assert.equal(summary.frameMs, seedSummary.frameMs)
    }
    const presenter = buildInstructorPresenterData("sperling_partial_report", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 20)
    assert.ok((presenter.hero.metric?.mean ?? 0) > 0)
    // a skipped seed stays skipped
    assert.deepEqual(reconcileSimulatedSperlingSummary({}, { skipped: true, effectReason: "skipped" }, seededRandom(1)), { skipped: true, effectReason: "skipped" })
})

// --- the task --------------------------------------------------------------------

test("the task: experimental, neutral name, held until the reveal, ranked, the room of the pad, the duration", () => {
    const definition = taskDefinitions.sperling_partial_report
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Letters at a Glance")
    assert.equal(definition.instructorName, "Sperling partial report: cue delay")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.getValue({ cueAdvantagePp: 12.5 }), 12.5)
    assert.equal(definition.distribution.getValue({ cueAdvantagePp: null }), null)
    // v0.20.9: three settings, the defaults the 1.0 protocol (see the settings tests)
    assert.deepEqual(definition.configFields.map((field) => field.key), ["fieldMs", "answerSeconds", "rowLength"])
    // the 284 px pad fits a 300 px window (the runner takes the page's padding back)
    assert.equal(6 * 44 + 5 * 4, SPR_STAGE.width)
    assert.deepEqual(windowMinimumFor(definition), { width: 300, height: 430 })
    assert.deepEqual(windowMinimaFor(definition), [{ width: 300, height: 430 }, { width: 606, height: 240 }])
    assert.equal(isViewportTooSmall(320, 568, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(300, 400, windowMinimaFor(definition)), true)
    // the duration: 4-5 min, slow up to about 8
    assert.deepEqual(getTaskDurationRange("sperling_partial_report"), { min: 4, max: 5, slowMax: 8 })
    assert.equal(estimateTaskDurationMs("sperling_partial_report"), 283000)
    assert.equal(estimateTaskDurationMs("sperling_partial_report", undefined, "limit"), 472000)
    assert.deepEqual(getTaskDurationLabel("sperling_partial_report"), { kind: "range", min: 4, max: 5, slowMax: 8, typicalMinutes: 4.5 })
    // the library: the specification's teaching note and three prompts, no capacity number
    const info = taskLibraryInfo.sperling_partial_report
    assert.equal(info.categoryId, "working_memory")
    assert.equal(info.discussionQuestions?.length, 3)
    assert.ok(info.lectureHallFit.includes("12 × the share of hits"))
    assert.ok(info.lectureHallFit.includes("recur three times"))
})

test("the German runtime copy: the specification's sentences in the du-form", () => {
    const runner = getRuntimeReplacementTable("de", "sperling_partial_report", "runner")
    assert.equal(runner.exact["Don’t know"], "Weiß ich nicht")
    assert.equal(runner.exact["Confirm row"], "Zeile bestätigen")
    assert.equal(runner.exact["Skip task"], "Aufgabe überspringen")
    assert.equal(runner.exact["Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers."], "Jetzt folgen 36 Durchgänge. Nach jedem Durchgang gibst du nur die markierte Zeile wieder. Während dieser Runde zeigen wir keine Lösungen.")
    assert.equal(runner.exact["Done. The results can now be looked at together."], "Fertig. Die Ergebnisse können jetzt gemeinsam angesehen werden.")
    assert.equal(runner.exact["The brief display could not be shown reliably just now. Close other active windows or try the task on another device."], "Die kurze Anzeige konnte gerade nicht zuverlässig dargestellt werden. Schließe andere aktive Fenster oder versuche die Aufgabe auf einem anderen Gerät.")
    assert.equal(runner.exact["Turn off power-saving mode."], "Schalte den Energiesparmodus aus.")
    const instructions = getRuntimeReplacementTable("de", "sperling_partial_report", "instructions")
    assert.ok(Object.values(instructions.exact).some((text) => text.startsWith("Schaue in die Mitte. Gleich erscheint sehr kurz ein Feld mit drei Zeilen.")))
    // the letters are never translated
    for (const letter of SPR_POOL) {
        assert.equal(runner.exact[letter], undefined)
        assert.equal(getRuntimeReplacementTable("de", "sperling_partial_report", "summary").exact[letter], undefined)
    }
    const rows: SprRow[] = [0, 1, 2]
    assert.equal(rows.length, 3)
})

// --- v0.20.9: the settings (a lecturer's report) ------------------------------------------------

test("settings: field 50-200 ms, 8-16 s to answer, 3 or 4 letters per row, clamped to the choices; the standard by default", () => {
    assert.deepEqual(validateSperlingConfig({}), { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
    assert.deepEqual(validateSperlingConfig(null), { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
    assert.deepEqual(validateSperlingConfig({ fieldMs: 100, answerSeconds: 12, rowLength: 3 }), { fieldMs: 100, answerSeconds: 12, rowLength: 3 })
    assert.deepEqual(validateSperlingConfig({ fieldMs: 130, answerSeconds: 15, rowLength: 2 }), { fieldMs: 150, answerSeconds: 16, rowLength: 3 })
    assert.deepEqual(validateSperlingConfig({ fieldMs: 999, answerSeconds: 1, rowLength: 9 }), { fieldMs: 200, answerSeconds: 8, rowLength: 4 })
    assert.deepEqual(validateSperlingConfig({ fieldMs: null, answerSeconds: "", rowLength: null }), { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
    assert.deepEqual(validateSperlingConfig({ fieldMs: "200", answerSeconds: "16", rowLength: "3" }), { fieldMs: 200, answerSeconds: 16, rowLength: 3 })
    const definition = taskDefinitions.sperling_partial_report
    assert.deepEqual(definition.configFields.map((field) => [field.key, field.min, field.max, field.step]), [["fieldMs", 50, 200, 50], ["answerSeconds", 8, 16, 4], ["rowLength", 3, 4, 1]])
    assert.deepEqual(definition.defaultConfig, { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
    assert.equal(definition.taskVersion, "1.0")
})

test("rows of three: the same recipe on a 3 x 3 field, every letter once at every position per delay, three answer positions", () => {
    const plan = buildSperlingPlan(4242, 3)
    assert.equal(plan.main.length, 36)
    for (const item of [...plan.main, ...plan.practice, ...plan.examples]) {
        assert.equal(item.letters.length, 9)
        assert.equal(new Set(item.letters).size, 9)
        assert.equal(targetsOf(item).length, 3)
        assert.equal(columnsOf(item.letters), 3)
    }
    for (const delay of SPR_DELAYS) {
        const fields = plan.main.filter((item) => item.delay === delay)
        assert.equal(fields.length, 18)
        for (let position = 0; position < 9; position++) assert.equal(new Set(fields.map((item) => item.letters[position])).size, 18)
        for (const row of SPR_ROWS) assert.equal(fields.filter((item) => item.row === row).length, 6)
    }
    // the default is the 1.0 generator unchanged
    assert.deepEqual(buildSperlingPlan(4242), buildSperlingPlan(4242, 4))
    assert.equal(buildSperlingPlan(4242).main[0].letters.length, 12)
    assert.equal(recipeField("BCDFGHJKLMNPRSTVWZ", 2, 3).letters, "DFGHJKLMN")
    assert.deepEqual(scoreSlots("KTB", ["K", "?", "B"]), [1, 0, 1])
})

test("settings in the records, the summary, the codes and the simulation; the deadline follows the answer time", () => {
    const plan = buildSperlingPlan(77, 3)
    const item = plan.main[0]
    const frameMs = 1000 / 60
    const log = { onsets: { fixation: 0, field: 500, ...(item.delay === "delayed" ? { blank: 600 } : {}), cue: item.delay === "delayed" ? 1600 : 600, response: item.delay === "delayed" ? 1800 : 800 }, intervals: { field: Array(6).fill(frameMs), ...(item.delay === "delayed" ? { blank: Array(60).fill(frameMs) } : {}), cue: Array(12).fill(frameMs) } }
    const base = { item, stage: "main" as const, index: 0, answers: targetsOf(item).split(""), responded: true, responseOnsetMs: 1000, frameMs, fieldFrames: 6, delayFrames: 60, cueFrames: 12, log, layoutChangedInResponse: false, inputMethod: "key" as const, timestampIso: "2026-11-07T00:00:00.000Z" }
    // a confirmation after 10 s: in time with 12 s, the deadline with the standard 8 s
    const late12 = buildSperlingTrialRecord({ ...base, end: { kind: "confirm" }, endMs: 11000, responseLimitMs: 12000 })
    assert.equal(late12.deadline, false)
    assert.equal(late12.confirmMs, 10000)
    assert.equal(late12.responseLimitMs, 12000)
    const late8 = buildSperlingTrialRecord({ ...base, end: { kind: "confirm" }, endMs: 11000 })
    assert.equal(late8.deadline, true)
    assert.equal(late8.responseLimitMs, 8000)
    assert.equal(late12.answers.length, 3)
    assert.equal(late12.score, 3)
    assert.equal(responseCodeOf(late12).length, 3)
    assert.equal(responseCodeOf({ responded: false, answers: ["", "", ""] }), "xxx")

    const settings = { fieldMs: 100, answerSeconds: 12, rowLength: 3 }
    const records = simulateSperlingRecords(seededRandom(3), { pImmediate: 0.7, pDelayed: 0.4, pDontKnow: 0.05, pEmpty: 0.02, deadlineRate: 0.02, technicalRate: 0 }, frameMs, { settings })
    const summary = computeSperlingSummary(records)
    assert.equal(summary.fieldMsSetting, 100)
    assert.equal(summary.answerSeconds, 12)
    assert.equal(summary.rowLength, 3)
    assert.equal(summary.fieldFrames, "6|6|6|6")
    assert.ok(summary.responses.split("|").every((code) => code.length === 3))
    assert.ok(Object.keys(summary).length <= 60, String(Object.keys(summary).length))
    // the codes rebuild the 3 x 3 fields
    const decoded = decodeSperlingCodes(summary as unknown as Record<string, unknown>)
    assert.equal(decoded.length, 36)
    assert.ok(decoded.every((trial) => trial.letters.length === 9 && trial.targets.length === 3))
    // a 1.0 summary without the keys reads as the standard
    assert.deepEqual(sperlingSettingsOf({}), { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
    assert.equal(isDefaultSperlingSettings(sperlingSettingsOf({})), true)
    assert.equal(isDefaultSperlingSettings(settings), false)
    // a run that recorded no settings came from the 1.0 runner, which always
    // ran the standard: never the session's settings
    const noSettings = records.map((record) => (isSprEndRecord(record) ? { ...record, settings: undefined } : record))
    const legacy = computeSperlingSummary(noSettings)
    assert.deepEqual([legacy.fieldMsSetting, legacy.answerSeconds, legacy.rowLength], [50, 8, 4])
})

test("settings in the class result: the annotation names other settings, the methods block names every one where they differ from the standard (v0.21.0), positions follow the row length", () => {
    const frameMs = 1000 / 60
    const run = (seed: number, settings?: { fieldMs: number; answerSeconds: number; rowLength: number }) => computeSperlingSummary(simulateSperlingRecords(seededRandom(seed), { pImmediate: 0.7, pDelayed: 0.4, pDontKnow: 0.05, pEmpty: 0.1, deadlineRate: 0.02, technicalRate: 0 }, frameMs, settings ? { settings } : {})) as unknown as Record<string, unknown>
    const easier = [1, 2, 3].map((seed) => run(seed, { fieldMs: 150, answerSeconds: 16, rowLength: 3 }))
    const notes = sperlingAnnotations(easier)
    const settingsNote = notes.find((note) => note.id === "settings")
    assert.ok(settingsNote)
    assert.deepEqual(settingsNote.params, { fieldMs: 150, answerSeconds: 16, rowLength: 3, longField: "yes" })
    // every run with the same settings: no line about mixed settings
    assert.equal(notes.find((note) => note.id === "mixedSettings"), undefined)
    // the standard field with a longer answer time: no clause on iconic memory
    assert.equal(sperlingAnnotations([1, 2].map((seed) => run(seed, { fieldMs: 50, answerSeconds: 16, rowLength: 3 }))).find((note) => note.id === "settings")?.params?.longField, "no")
    // a run from a page before the settings (the standard) among them: the
    // settings most runs share are named, and a line counts the other run
    const mixed = sperlingAnnotations([...easier, run(9)])
    assert.deepEqual(mixed.find((note) => note.id === "settings")?.params, { fieldMs: 150, answerSeconds: 16, rowLength: 3, longField: "yes" })
    assert.deepEqual(mixed.find((note) => note.id === "mixedSettings")?.params, { others: 1, count: 4 })
    assert.deepEqual(sperlingSessionSettings([run(9), ...easier]), { fieldMs: 150, answerSeconds: 16, rowLength: 3, others: 1, count: 4 })
    const presenter = buildInstructorPresenterData("sperling_partial_report", easier, { fieldMs: 150, answerSeconds: 16, rowLength: 3 })
    assert.ok(presenter)
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)?.amount
    assert.equal(row("settingFieldMs"), 150)
    assert.equal(row("settingAnswer"), 16)
    assert.equal(row("settingRowLength"), 3)
    // the share of empty positions over 3 x the valid trials
    const empty = easier.reduce((sum, summary) => sum + (summary.emptySlotCount as number), 0)
    const valid = easier.reduce((sum, summary) => sum + (summary.validCount as number), 0)
    assert.equal(row("emptyShare"), Number(((empty / (3 * valid)) * 100).toFixed(1)))
    // the standard: no settings line, and (v0.21.0) no settings rows, with or without the session's settings
    const standard = [4, 5, 6].map((seed) => run(seed))
    assert.equal(sperlingAnnotations(standard).find((note) => note.id === "settings"), undefined)
    const settingRows = ["settingFieldMs", "settingAnswer", "settingRowLength"]
    for (const config of [undefined, { fieldMs: 50, answerSeconds: 8, rowLength: 4 }]) {
        const plain = buildInstructorPresenterData("sperling_partial_report", standard, config)
        assert.ok(plain?.methods)
        assert.deepEqual(plain.methods.rows.filter((item) => settingRows.includes(item.id)), [])
        // the other rows stay
        assert.ok(plain.methods.rows.some((item) => item.id === "evaluable"))
    }
    // a session with other settings names them even before its runs differ (the session's settings decide)
    const configured = buildInstructorPresenterData("sperling_partial_report", standard, { fieldMs: 100, answerSeconds: 8, rowLength: 4 })
    assert.deepEqual(configured?.methods?.rows.filter((item) => settingRows.includes(item.id)).map((item) => [item.id, item.amount]), [["settingFieldMs", 50], ["settingAnswer", 8], ["settingRowLength", 4]])
    // without the session's settings, runs with other settings bring the rows (a summary names its own)
    assert.deepEqual(buildInstructorPresenterData("sperling_partial_report", easier)?.methods?.rows.filter((item) => settingRows.includes(item.id)).map((item) => item.amount), [150, 16, 3])
})

test("settings in the duration: the field and the answer limit; the slow end grows with the answer time", () => {
    assert.equal(estimateTaskDurationMs("sperling_partial_report", { fieldMs: 50, answerSeconds: 8, rowLength: 4 }), 283000)
    assert.equal(estimateTaskDurationMs("sperling_partial_report", { fieldMs: 200, answerSeconds: 8, rowLength: 4 }), 283000 + 42 * 150)
    assert.equal(estimateTaskDurationMs("sperling_partial_report", { fieldMs: 50, answerSeconds: 16, rowLength: 4 }, "limit"), 472000 + 42 * 8000)
    assert.deepEqual(getTaskDurationRange("sperling_partial_report", { fieldMs: 50, answerSeconds: 12, rowLength: 4 }), { min: 4, max: 5, slowMax: 11 })
    assert.deepEqual(getTaskDurationRange("sperling_partial_report", { fieldMs: 50, answerSeconds: 16, rowLength: 4 }), { min: 4, max: 5, slowMax: 13.5 })
    assert.ok((estimateTaskDurationMs("sperling_partial_report", { fieldMs: 50, answerSeconds: 8, rowLength: 3 }) as number) < 283000)
})
