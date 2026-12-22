import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { isAssignmentDesign } from "../src/lib/assignment"
import { buildClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { toCsv } from "../src/lib/server/csv"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimumFor } from "../src/lib/taskRoom"
import { countCompletedTrials } from "../src/lib/trialCount"
import {
    buildHabituationPlan,
    buildHabituationTrialRecord,
    checkHabituationPresentation,
    classifyHabituationAnswer,
    computeHabituationSummary,
    decodeHabituationTrials,
    drawSimulatedHabituationProfile,
    hsCellOf,
    hsEventSequence,
    hsFramePlanFor,
    hsHeroQualifies,
    hsInMain,
    hsOutliers,
    hsParsePipe,
    hsPart1Constraints,
    hsPart2Constraints,
    hsStatusCounts,
    hsTimeCode,
    hsDecodeTime,
    recomputeHabituationFromCodes,
    reconcileSimulatedHabituationSummary,
    shapeOfKind,
    simulateHabituationRecords,
    type HsCell,
    type HsEndRecord,
    type HsEventOrder,
    type HsFrameLog,
    type HsMainPart,
    type HsPlanTrial,
    type HsRecord,
    type HsStandardShape,
    type HsTrialEnd,
    type HsTrialRecord
} from "../src/lib/tasks/habituationSensitisationLogic"
import { HAB_PRESENTER_KEYS, habituationEmptyKey } from "../src/lib/tasks/habituationSensitisationPresenter"
import { buildInstructorPresenterData, buildPairedContrast, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { materialMarkerKey } from "../src/lib/tasks/repeatMarker"
import { getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    HABITUATION_SENSITISATION_TASK_VERSION,
    HS_EVENT_ORDERS,
    HS_GENERATOR_VERSION,
    HS_GEOMETRY,
    HS_MATERIAL_VERSION,
    HS_STAGE,
    HS_STANDARD_SHAPES,
    HS_STRUCTURE,
    HS_THRESHOLDS,
    HS_TIMING,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"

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
const PRESENTER = "pages.instructorSession.results.presenter"
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
const TASK = "habituation_sensitisation"

// --- helpers -----------------------------------------------------------------------

// the task's CHANGELOG block: from its heading to the next rule
function changelogBlock(): string {
    const text = source("CHANGELOG.md").split("\r\n").join("\n")
    const start = text.indexOf("### Which Way Does the Arrow Point?")
    assert.ok(start >= 0, "the CHANGELOG block")
    return text.slice(start, text.indexOf("\n---", start))
}

const FRAME_MS = 1000 / 60
const FRAMES = hsFramePlanFor(FRAME_MS)
const ASSIGNMENTS: Array<[HsStandardShape, HsEventOrder]> = HS_STANDARD_SHAPES.flatMap((shape) => HS_EVENT_ORDERS.map((order): [HsStandardShape, HsEventOrder] => [shape, order]))

// an even frame log of one trial (the shape period and the arrow on plan)
function evenLog(trial: HsPlanTrial, overrides: Partial<{ stall: number; arrowFrames: number; eventFrames: number; withEvent: boolean }> = {}): HsFrameLog {
    const fixation = 2000
    const pre = fixation + FRAMES.fixation[String(trial.fixationMs)] * FRAME_MS
    const arrow = pre + FRAMES.pre * FRAME_MS
    const arrowFrames = overrides.arrowFrames ?? FRAMES.arrow
    const blank = arrow + arrowFrames * FRAME_MS
    const arrowIntervals = Array.from({ length: arrowFrames }, () => FRAME_MS)
    if (overrides.stall !== undefined) arrowIntervals[2] = overrides.stall
    const log: HsFrameLog = {
        onsets: { fixation, pre, arrow, blank },
        intervals: { pre: Array.from({ length: FRAMES.pre }, () => FRAME_MS), arrow: arrowIntervals }
    }
    if (overrides.withEvent) {
        const eventFrames = overrides.eventFrames ?? FRAMES.event
        log.onsets = { evLead: 400, event: 700, evAfter: 700 + eventFrames * FRAME_MS, ...log.onsets }
        log.intervals = { event: Array.from({ length: eventFrames }, () => FRAME_MS), ...log.intervals }
    }
    return log
}

function recordOf(trial: HsPlanTrial, end: HsTrialEnd, extra: Partial<{ windowVoided: boolean; log: HsFrameLog; earlyPresses: number }> = {}): HsTrialRecord {
    return buildHabituationTrialRecord({
        trial,
        practiceRound: trial.part === "practice" ? 1 : null,
        windowVoided: extra.windowVoided ?? false,
        end,
        frameMs: FRAME_MS,
        frames: FRAMES,
        log: extra.log ?? evenLog(trial),
        earlyPresses: extra.earlyPresses ?? 0,
        timestampIso: "2026-10-30T10:00:00.000Z"
    })
}

function endRecord(overrides: Partial<HsEndRecord> = {}): HsEndRecord {
    return {
        kind: "end",
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        seenOnDevice: false,
        seenBefore: "no",
        seed: 4242,
        generatorVersion: HS_GENERATOR_VERSION,
        materialVersion: HS_MATERIAL_VERSION,
        uiLanguage: "de",
        standardShape: "disc",
        eventOrder: "smallFirst",
        measurements: (["practice", "p1", "p2", "p3"] as const).map((segment) => ({ segment, frameMs: 16.667, refreshHz: 60, longIntervals: 0 })),
        viewport: "1280x720",
        devicePixelRatio: 1.25,
        windowBlurs: 0,
        durationSec: 352.4,
        practiceCorrect: [8],
        ...overrides
    }
}

// paired offsets that sum to zero for every even count: a cell's mean is its centre
const OFFSETS = [-60, 60, -30, 30, -45, 45, -15, 15]

interface PersonOptions {
    seed?: number
    shape?: HsStandardShape
    order?: HsEventOrder
    end?: Partial<HsEndRecord>
    // a trial's end other than the correct answer at its cell's centre (null: the default)
    tweak?: (trial: HsPlanTrial, nth: number, rt: number) => HsTrialEnd | null
    voided?: (trial: HsPlanTrial) => boolean
    // the main trials shown (a run ended earlier)
    upTo?: number
}

// one complete run: every main trial correct at its cell's centre (+ the offsets)
function personRecords(centres: Partial<Record<HsCell, number>>, options: PersonOptions = {}): HsRecord[] {
    const plan = buildHabituationPlan(options.seed ?? 4242, options.shape ?? "disc", options.order ?? "smallFirst")
    const counters: Record<string, number> = {}
    const records: HsRecord[] = plan.practice[0].map((trial) => recordOf(trial, { kind: "answer", side: trial.direction, rtMs: 420, method: "key" }))
    const main = [...plan.part1, ...plan.part2, ...plan.part3].slice(0, options.upTo ?? HS_STRUCTURE.MAIN_TRIALS)
    for (const trial of main) {
        const cell = hsCellOf({ part: trial.part as HsMainPart, block: trial.block, kind: trial.kind, event: trial.event })
        const nth = (counters[cell] = (counters[cell] ?? 0) + 1)
        const rt = (centres[cell] ?? 440) + OFFSETS[(nth - 1) % OFFSETS.length]
        const end = options.tweak?.(trial, nth, rt) ?? { kind: "answer", side: trial.direction, rtMs: rt, method: "key" }
        records.push(recordOf(trial, end, { windowVoided: options.voided?.(trial) ?? false }))
    }
    records.push(endRecord({ standardShape: options.shape ?? "disc", eventOrder: options.order ?? "smallFirst", ...options.end }))
    return records
}

function summaryOf(records: HsRecord[]): Record<string, unknown> {
    return computeHabituationSummary(records) as unknown as Record<string, unknown>
}

// the cells of a person with the given slowings (A = 440 + cost, without = 440)
function costCells(costs: { s?: [number, number, number, number]; same?: number; newShape?: number; small?: number; large?: number }): Partial<Record<HsCell, number>> {
    const [c1, c2, c3, c4] = costs.s ?? [40, 25, 15, 5]
    return {
        A1: 440 + c1, A2: 440 + c2, A3: 440 + c3, A4: 440 + c4,
        A: 440 + (costs.same ?? 5), B: 440 + (costs.newShape ?? 30),
        kA: 440 + (costs.small ?? 5), gA: 440 + (costs.large ?? 12)
    }
}

// --- the plan ----------------------------------------------------------------------

function cellCounts<T>(items: readonly T[], key: (item: T) => string): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const item of items) counts[key(item)] = (counts[key(item)] ?? 0) + 1
    return counts
}

function spread(counts: Record<string, number>, keys: readonly (string | number)[]): number {
    const values = keys.map((key) => counts[String(key)] ?? 0)
    return Math.max(...values) - Math.min(...values)
}

test("the plan over 200 seeds per assignment: practice, part 1, part 2 and part 3 keep every rule of the specification", () => {
    for (const [shape, order] of ASSIGNMENTS) {
        for (let index = 1; index <= 200; index++) {
            const seed = index * 7919 + (shape === "cross" ? 13 : 0) + (order === "largeFirst" ? 101 : 0)
            const plan = buildHabituationPlan(seed, shape, order)
            const label = `${shape}/${order}/${seed}`
            assert.equal(plan.generatorVersion, HS_GENERATOR_VERSION)
            // practice: 8 without shapes, 4 left / 4 right, each fixation twice
            for (const round of plan.practice) {
                assert.equal(round.length, 8, label)
                assert.ok(round.every((trial) => trial.kind === "none" && trial.position === 0), label)
                assert.deepEqual(cellCounts(round, (trial) => trial.direction), { L: 4, R: 4 }, label)
                assert.equal(spread(cellCounts(round, (trial) => String(trial.fixationMs)), HS_STRUCTURE.FIXATIONS_MS), 0, label)
                assert.ok(longestRun(round, (trial) => trial.direction) <= 3, label)
            }
            // part 1
            const p1 = plan.part1
            assert.equal(p1.length, 96, label)
            assert.equal(p1[0].kind, "none", label)
            assert.ok(maxRunOf(p1, "A") <= HS_STRUCTURE.MAX_A_RUN, `${label}: A run`)
            assert.ok(maxRunOf(p1, "none") <= HS_STRUCTURE.MAX_NONE_RUN, `${label}: none run`)
            assert.ok(longestRun(p1, (trial) => trial.direction) <= 3, `${label}: directions`)
            const aTrials = p1.filter((trial) => trial.kind === "A")
            for (let at = 1; at < aTrials.length; at++) assert.notEqual(aTrials[at].position, aTrials[at - 1].position, `${label}: A place repeat`)
            for (let section = 1; section <= 4; section++) {
                const items = p1.filter((trial) => trial.block === section)
                assert.equal(items.length, 24, label)
                const a = items.filter((trial) => trial.kind === "A")
                const none = items.filter((trial) => trial.kind === "none")
                assert.equal(a.length, 8, label)
                assert.equal(none.length, 16, label)
                assert.deepEqual(cellCounts(a, (trial) => String(trial.position)), { 1: 2, 2: 2, 3: 2, 4: 2 }, label)
                assert.deepEqual(cellCounts(a, (trial) => trial.direction), { L: 4, R: 4 }, label)
                assert.deepEqual(cellCounts(none, (trial) => trial.direction), { L: 8, R: 8 }, label)
                assert.deepEqual(cellCounts(items, (trial) => String(trial.fixationMs)), { 400: 6, 500: 6, 600: 6, 700: 6 }, label)
                assert.deepEqual(cellCounts(a, (trial) => String(trial.fixationMs)), { 400: 2, 500: 2, 600: 2, 700: 2 }, label)
            }
            assert.ok(satisfiesConstraints(p1.map((trial) => ({ ...trial })), hsPart1Constraints(true)), label)
            // part 2
            const p2 = plan.part2
            assert.equal(p2.length, 36, label)
            assert.equal(p2[0].kind, "none", label)
            for (let at = 1; at < p2.length; at++) assert.ok(!(p2[at].kind === "B" && p2[at - 1].kind === "B"), `${label}: B twice`)
            const shapes2 = p2.filter((trial) => trial.kind !== "none")
            for (let at = 1; at < shapes2.length; at++) {
                assert.ok(!(shapes2[at].kind === shapes2[at - 1].kind && shapes2[at].position === shapes2[at - 1].position), `${label}: same place`)
            }
            for (let sixth = 1; sixth <= 6; sixth++) {
                const items = p2.filter((trial) => trial.block === sixth)
                assert.deepEqual(cellCounts(items, (trial) => trial.kind), { A: 2, B: 1, none: 3 }, label)
            }
            const a2 = p2.filter((trial) => trial.kind === "A")
            const b2 = p2.filter((trial) => trial.kind === "B")
            const n2 = p2.filter((trial) => trial.kind === "none")
            assert.deepEqual(cellCounts(a2, (trial) => String(trial.position)), { 1: 3, 2: 3, 3: 3, 4: 3 }, label)
            assert.deepEqual(Object.values(cellCounts(b2, (trial) => String(trial.position))).sort(), [1, 1, 2, 2], label)
            assert.deepEqual(cellCounts(a2, (trial) => trial.direction), { L: 6, R: 6 }, label)
            assert.deepEqual(cellCounts(b2, (trial) => trial.direction), { L: 3, R: 3 }, label)
            assert.deepEqual(cellCounts(n2, (trial) => trial.direction), { L: 9, R: 9 }, label)
            for (const cell of [a2, b2, n2]) assert.ok(spread(cellCounts(cell, (trial) => String(trial.fixationMs)), HS_STRUCTURE.FIXATIONS_MS) <= 1, label)
            assert.ok(longestRun(p2, (trial) => trial.direction) <= 3, label)
            assert.ok(satisfiesConstraints(p2.map((trial) => ({ ...trial })), hsPart2Constraints(true)), label)
            // part 3
            const p3 = plan.part3
            assert.equal(p3.length, 48, label)
            assert.deepEqual(plan.events, hsEventSequence(order), label)
            for (let unit = 1; unit <= 8; unit++) {
                const window = p3.filter((trial) => trial.block === unit)
                assert.equal(window.length, 6, label)
                assert.ok(window.every((trial) => trial.event === plan.events[unit - 1]), label)
                assert.deepEqual(window.map((trial) => trial.windowPos), [1, 2, 3, 4, 5, 6], label)
                assert.equal(window.slice(0, 3).filter((trial) => trial.kind === "A").length, 1, `${label}: A in 1-3`)
                assert.equal(window.slice(3).filter((trial) => trial.kind === "A").length, 1, `${label}: A in 4-6`)
            }
            for (const type of ["small", "large"] as const) {
                const a = p3.filter((trial) => trial.event === type && trial.kind === "A")
                const none = p3.filter((trial) => trial.event === type && trial.kind === "none")
                assert.deepEqual(cellCounts(a, (trial) => String(trial.position)), { 1: 2, 2: 2, 3: 2, 4: 2 }, label)
                assert.deepEqual(cellCounts(a, (trial) => trial.direction), { L: 4, R: 4 }, label)
                assert.deepEqual(cellCounts(none, (trial) => trial.direction), { L: 8, R: 8 }, label)
                assert.ok(spread(cellCounts(a, (trial) => String(trial.fixationMs)), HS_STRUCTURE.FIXATIONS_MS) <= 1, label)
                assert.ok(spread(cellCounts(none, (trial) => String(trial.fixationMs)), HS_STRUCTURE.FIXATIONS_MS) <= 1, label)
            }
            const a3 = p3.filter((trial) => trial.kind === "A")
            for (let at = 1; at < a3.length; at++) assert.notEqual(a3[at].position, a3[at - 1].position, `${label}: A place repeat in part 3`)
            assert.ok(longestRun(p3, (trial) => trial.direction) <= 3, label)
            // across the part boundaries (each part drawn after the one before as its
            // prefix): at most 3 equal directions in a row over the whole run, part 2's
            // place rule after the last A of part 1, part 3's first A not at the place
            // of part 2's last A
            assert.ok(longestRun([...p1, ...p2, ...p3], (trial) => trial.direction) <= 3, `${label}: directions across the parts`)
            assert.ok(satisfiesConstraints(p2.map((trial) => ({ ...trial })), hsPart2Constraints(true), p1.map((trial) => ({ ...trial }))), `${label}: part 2 after part 1`)
            assert.notEqual(a3[0].position, a2[a2.length - 1].position, `${label}: A place across parts 2 and 3`)
            // one third of the trials with A in every part
            assert.deepEqual([aTrials.length, a2.length, a3.length], [32, 12, 16], label)
        }
    }
    // one seed with the same assignment, one plan; the assignment does not change the order of kinds and places
    assert.deepEqual(buildHabituationPlan(4242, "disc", "smallFirst"), buildHabituationPlan(4242, "disc", "smallFirst"))
    assert.deepEqual(buildHabituationPlan(4242, "disc", "smallFirst").part1, buildHabituationPlan(4242, "cross", "smallFirst").part1)
    assert.notDeepEqual(buildHabituationPlan(4242, "disc", "smallFirst").part1, buildHabituationPlan(4243, "disc", "smallFirst").part1)
})

function maxRunOf(trials: readonly HsPlanTrial[], kind: "A" | "none"): number {
    let longest = 0
    let current = 0
    for (const trial of trials) {
        current = trial.kind === kind ? current + 1 : 0
        longest = Math.max(longest, current)
    }
    return longest
}

test("the squares of part 3 in ABBA order; the shapes: A is the assigned shape, B the other, the disc at the corners and the cross at the sides", () => {
    assert.deepEqual(hsEventSequence("smallFirst"), ["small", "large", "large", "small", "small", "large", "large", "small"])
    assert.deepEqual(hsEventSequence("largeFirst"), ["large", "small", "small", "large", "large", "small", "small", "large"])
    assert.equal(shapeOfKind("A", "disc"), "disc")
    assert.equal(shapeOfKind("B", "disc"), "cross")
    assert.equal(shapeOfKind("A", "cross"), "cross")
    assert.equal(shapeOfKind("B", "cross"), "disc")
    assert.equal(shapeOfKind("none", "disc"), null)
    // the eight places: 127.3 px (corners) and 127 px (sides) from the middle
    const distance = ([x, y]: readonly [number, number]) => Math.hypot(x - HS_GEOMETRY.CENTRE_PX, y - HS_GEOMETRY.CENTRE_PX)
    assert.deepEqual(HS_GEOMETRY.DIAGONAL_POSITIONS.map((place) => Number(distance(place).toFixed(1))), [127.3, 127.3, 127.3, 127.3])
    assert.deepEqual(HS_GEOMETRY.SIDE_POSITIONS.map((place) => distance(place)), [127, 127, 127, 127])
    // the shapes fit inside the stage at every place
    for (const [x, y] of [...HS_GEOMETRY.DIAGONAL_POSITIONS, ...HS_GEOMETRY.SIDE_POSITIONS]) {
        assert.ok(x - HS_GEOMETRY.SHAPE_PX / 2 >= 0 && x + HS_GEOMETRY.SHAPE_PX / 2 <= HS_GEOMETRY.STAGE_PX)
        assert.ok(y - HS_GEOMETRY.SHAPE_PX / 2 >= 0 && y + HS_GEOMETRY.SHAPE_PX / 2 <= HS_GEOMETRY.STAGE_PX)
    }
    // the disc ≈ 1018 px², the plus 972 px² (5 % apart)
    const disc = Math.PI * (HS_GEOMETRY.SHAPE_PX / 2) ** 2
    const plus = 2 * HS_GEOMETRY.SHAPE_PX * HS_GEOMETRY.CROSS_BAR_PX - HS_GEOMETRY.CROSS_BAR_PX ** 2
    assert.equal(Math.round(disc), 1018)
    assert.equal(plus, 972)
    assert.deepEqual([HS_GEOMETRY.LARGE_EVENT_PX, HS_GEOMETRY.SMALL_EVENT_PX, HS_GEOMETRY.MESSAGE_CENTRE_Y_PX, HS_GEOMETRY.MESSAGE_HEIGHT_PX, HS_GEOMETRY.MESSAGE_MAX_WIDTH_PX], [260, 24, 230, 36, 280])
    assert.deepEqual([HS_GEOMETRY.FIELD_WIDTH_PX, HS_GEOMETRY.FIELD_HEIGHT_PX, HS_GEOMETRY.FIELD_GAP_PX, HS_GEOMETRY.FIELD_TOP_GAP_PX], [150, 64, 20, 12])
    // the room: 24 + 320 + 12 + 64 + 4 = 424; a 336-px window, a 390 x 844 phone in portrait fit, a landscape phone does not
    assert.equal(HS_GEOMETRY.STATUS_LINE_PX + HS_GEOMETRY.STAGE_PX + HS_GEOMETRY.FIELD_TOP_GAP_PX + HS_GEOMETRY.FIELD_HEIGHT_PX + 4, HS_STAGE.height)
    const definition = taskDefinitions[TASK]
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 464 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimumFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 390, windowMinimumFor(definition)), true)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimumFor(definition)), false)
})

// --- timing and records --------------------------------------------------------------

test("the timing: whole frames of the measured median (60 and 120 Hz), the 1.5-s window and the event unit", () => {
    assert.deepEqual([HS_TIMING.PRE_TARGET_MS, HS_TIMING.ARROW_MS, HS_TIMING.RESPONSE_LIMIT_MS, HS_TIMING.ITI_MS, HS_TIMING.FEEDBACK_MS, HS_TIMING.TIMEOUT_NOTE_MS], [100, 200, 1500, 400, 500, 500])
    assert.deepEqual([HS_TIMING.EVENT_LEAD_MS, HS_TIMING.EVENT_MS, HS_TIMING.EVENT_AFTER_MS, HS_TIMING.THANKS_MS, HS_TIMING.ARM_MS], [300, 200, 1000, 1500, 400])
    assert.deepEqual(hsFramePlanFor(1000 / 60), { fixation: { 400: 24, 500: 30, 600: 36, 700: 42 }, pre: 6, arrow: 12, event: 12 })
    assert.deepEqual(hsFramePlanFor(1000 / 120), { fixation: { 400: 48, 500: 60, 600: 72, 700: 84 }, pre: 12, arrow: 24, event: 24 })
    // two large squares lie at least 8.1 s apart in the shortest case: 200 + 1000 + 6 x (400 + 100 + 200 + 400) + 300
    const shortestTrial = 400 + HS_TIMING.PRE_TARGET_MS + HS_TIMING.ARROW_MS + HS_TIMING.ITI_MS
    assert.equal(HS_TIMING.EVENT_MS + HS_TIMING.EVENT_AFTER_MS + HS_STRUCTURE.WINDOW_TRIALS * shortestTrial + HS_TIMING.EVENT_LEAD_MS, 8100)
})

test("answers: under 150 ms too early, 150 to 1500 ms valid, over 1500 a timeout; the wrong side an error; an interruption and a frame fault are technical", () => {
    const trial: HsPlanTrial = { part: "p1", index: 5, block: 1, kind: "A", position: 2, direction: "L", fixationMs: 500, event: null, windowPos: null }
    assert.equal(classifyHabituationAnswer(149.9, "L", "L"), "p")
    assert.equal(classifyHabituationAnswer(150, "L", "L"), "c")
    assert.equal(classifyHabituationAnswer(1500, "L", "L"), "c")
    assert.equal(classifyHabituationAnswer(1500.1, "L", "L"), "t")
    assert.equal(classifyHabituationAnswer(420, "R", "L"), "e")
    const correct = recordOf(trial, { kind: "answer", side: "L", rtMs: 432.26, method: "touch" })
    assert.deepEqual([correct.status, correct.rtMs, correct.inputMethod, correct.technical], ["c", 432.3, "touch", null])
    assert.ok(Math.abs((correct.preMeasuredMs ?? 0) - 100) < 0.01 && Math.abs((correct.arrowMeasuredMs ?? 0) - 200) < 0.01)
    const early = recordOf(trial, { kind: "answer", side: "L", rtMs: 90, method: "key" })
    assert.deepEqual([early.status, early.rtMs], ["p", 90])
    const timeout = recordOf(trial, { kind: "timeout" })
    assert.deepEqual([timeout.status, timeout.rtMs, timeout.response], ["t", null, null])
    const hidden = recordOf(trial, { kind: "technical", reason: "hidden" })
    assert.deepEqual([hidden.status, hidden.technical, hidden.rtMs], ["x", "h", null])
    const geometry = recordOf(trial, { kind: "technical", reason: "geometry" })
    assert.deepEqual([geometry.status, geometry.technical], ["x", "g"])
    // a long frame in the arrow, or the arrow two frames long: technical (f), the answer kept unscored
    const stalled = recordOf(trial, { kind: "answer", side: "L", rtMs: 450, method: "key" }, { log: evenLog(trial, { stall: 40 }) })
    assert.deepEqual([stalled.status, stalled.technical, stalled.response, stalled.rtMs], ["x", "f", "L", 450])
    assert.equal(checkHabituationPresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog(trial, { arrowFrames: FRAMES.arrow + 2 }) }).fault, true)
    assert.equal(checkHabituationPresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog(trial) }).fault, false)
    // part 3: a frame fault of the square voids the window, not the trial
    const windowTrial: HsPlanTrial = { part: "p3", index: 0, block: 1, kind: "none", position: 0, direction: "R", fixationMs: 400, event: "large", windowPos: 1 }
    const faultyEvent = recordOf(windowTrial, { kind: "answer", side: "R", rtMs: 400, method: "key" }, { log: evenLog(windowTrial, { withEvent: true, eventFrames: FRAMES.event + 3 }) })
    assert.deepEqual([faultyEvent.status, faultyEvent.eventFault, faultyEvent.windowVoided], ["c", true, true])
    const fineEvent = recordOf(windowTrial, { kind: "answer", side: "R", rtMs: 400, method: "key" }, { log: evenLog(windowTrial, { withEvent: true }) })
    assert.deepEqual([fineEvent.eventFault, fineEvent.windowVoided], [false, false])
    assert.ok(Math.abs((fineEvent.eventMeasuredMs ?? 0) - 200) < 0.01)
})

// --- scoring -------------------------------------------------------------------------

test("the specification's example: A1 = 480, O1 = 440, A4 = 445, O4 = 440 without outliers gives a decrease of +35.0 ms; the costs and effects follow the cells", () => {
    const summary = summaryOf(personRecords({ A1: 480, O1: 440, A2: 460, O2: 440, A3: 450, O3: 440, A4: 445, O4: 440, A: 450, B: 470, O: 440, kA: 448, kO: 440, gA: 452, gO: 440 }))
    assert.equal(summary.rtPart1, "480|440|460|440|450|440|445|440")
    assert.deepEqual([summary.costS1, summary.costS2, summary.costS3, summary.costS4], [40, 20, 10, 5])
    assert.equal(summary.habituationDecrement, 35)
    assert.deepEqual([summary.costT2Same, summary.costT2New, summary.changeEffect], [10, 30, 20])
    assert.deepEqual([summary.costT3Small, summary.costT3Large, summary.eventEffect], [8, 12, 4])
    // nothing removed: every cell "used/0"
    assert.equal(summary.validCounts, "8/0|16/0|8/0|16/0|8/0|16/0|8/0|16/0|12/0|6/0|18/0|8/0|16/0|8/0|16/0")
    assert.equal(summary.medianRtNone, 440)
    assert.equal(summary.accuracyPct, 100)
    assert.deepEqual([summary.mainTrials, summary.correctCount, summary.errorCount, summary.timeoutCount, summary.prematureCount, summary.technicalCount], [180, 180, 0, 0, 0, 0])
    assert.equal(summary.faultsByReason, "0|0|0|0")
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.qualityReason, null)
    // negative values are kept (facilitation in section 4)
    const facilitated = summaryOf(personRecords({ A1: 470, A4: 430 }))
    assert.equal(facilitated.costS4, -10)
    assert.equal(facilitated.habituationDecrement, 40)
})

test("the 2.5-SD rule per person and part: a lapse is removed (status r), counted as correct, missing from its cell and counted in validCounts; under 10 valid RTs nothing is removed", () => {
    // one lapse of 1300 ms in section 1 with shape A
    const lapse = personRecords(costCells({}), { tweak: (trial, nth) => (trial.part === "p1" && trial.kind === "A" && trial.block === 1 && nth === 3 ? { kind: "answer", side: trial.direction, rtMs: 1300, method: "key" } : null) })
    const summary = summaryOf(lapse)
    const counts = String(summary.validCounts).split("|")
    assert.equal(counts[0], "7/1")
    assert.equal(summary.correctCount, 180)
    assert.equal(summary.accuracyPct, 100)
    // the cell mean of the 7 remaining (the 3rd trial, offset -30, was replaced): 480 + 30 / 7
    assert.equal(hsParsePipe(summary.rtPart1, 8)[0], 484.3)
    assert.equal(summary.costS1, 44.3)
    // the strings carry r and the decoding keeps it apart
    const decoded = decodeHabituationTrials(summary)
    assert.equal(decoded.filter((trial) => trial.status === "r").length, 1)
    assert.equal(decoded.find((trial) => trial.status === "r")?.rtMs, 1300)
    // the median without a shape uses no rule
    assert.equal(summary.medianRtNone, 440)
    // under 10 valid RTs in a part: nothing removed, even a far value
    const trials = Array.from({ length: 9 }, (_, index) => ({ part: "p2" as const, block: 1, kind: "none" as const, event: null, voided: false, status: "c", rtMs: index === 0 ? 1450 : 400 + index }))
    assert.equal(hsOutliers(trials).size, 0)
    const ten = [...trials, { ...trials[1], rtMs: 405 }]
    assert.equal(hsOutliers(ten).size, 1)
})

test("the minimum counts after the rule: a cell under its minimum is missing (never 0), and so is every difference with it; a section of part 1 counts only when complete", () => {
    // 4 of 8 A trials of section 4 wrong: 4 valid < 5
    const errors = personRecords(costCells({}), { tweak: (trial, nth) => (trial.part === "p1" && trial.block === 4 && trial.kind === "A" && nth <= 4 ? { kind: "answer", side: trial.direction === "L" ? "R" : "L", rtMs: 450, method: "key" } : null) })
    const summary = summaryOf(errors)
    assert.equal(hsParsePipe(summary.rtPart1, 8)[6], null)
    assert.equal(String(summary.rtPart1).split("|")[6], "-")
    assert.equal(summary.costS4, null)
    assert.equal(summary.habituationDecrement, null)
    assert.equal(typeof summary.costS1, "number")
    assert.equal(summary.errorCount, 4)
    // 5 of 8 still count
    const three = summaryOf(personRecords(costCells({}), { tweak: (trial, nth) => (trial.part === "p1" && trial.block === 4 && trial.kind === "A" && nth <= 3 ? { kind: "timeout" } : null) }))
    assert.equal(typeof three.costS4, "number")
    // part 2: B needs 4 of 6
    const fewB = summaryOf(personRecords(costCells({}), { tweak: (trial, nth) => (trial.part === "p2" && trial.kind === "B" && nth <= 3 ? { kind: "timeout" } : null) }))
    assert.equal(fewB.costT2New, null)
    assert.equal(fewB.changeEffect, null)
    assert.equal(typeof fewB.costT2Same, "number")
    // ended in section 4 (trial 90): no decrease, part 2 and 3 not reached
    const ended = summaryOf(personRecords(costCells({}), { upTo: 90, end: { aborted: true, abortPhase: "part1", seenBefore: null } }))
    assert.equal(ended.costS4, null)
    assert.equal(ended.habituationDecrement, null)
    assert.equal(ended.changeEffect, null)
    assert.deepEqual([ended.aborted, ended.abortPhase, ended.qualityExclude, ended.mainTrials], [true, "part1", false, 90])
    // ended after part 1 keeps the headline
    const afterPart1 = summaryOf(personRecords(costCells({}), { upTo: 96, end: { aborted: true, abortPhase: "pause1", seenBefore: null } }))
    assert.equal(afterPart1.habituationDecrement, 35)
    assert.equal(afterPart1.changeEffect, null)
    assert.ok(hsHeroQualifies(afterPart1))
})

test("interrupted windows of part 3: the remaining trials keep their status, count for the accuracy, the median and the table, count in faultsByReason w (not technical) and leave only rtPart3", () => {
    // window 2: its trials 4-6 after an interruption of trial 3 (technical, h)
    const records = personRecords(costCells({}), {
        tweak: (trial) => (trial.part === "p3" && trial.block === 2 && trial.windowPos === 3 ? { kind: "technical", reason: "hidden" } : null),
        voided: (trial) => trial.part === "p3" && trial.block === 2 && (trial.windowPos ?? 0) > 3
    })
    const summary = summaryOf(records)
    assert.equal(summary.technicalCount, 1)
    assert.equal(summary.faultsByReason, "1|0|0|3")
    assert.equal(summary.correctCount, 179)
    assert.equal(summary.accuracyPct, 100)
    // the voided trials are out of the part-3 cells only
    const counts = String(summary.validCounts).split("|")
    const usedP3 = counts.slice(11).map((entry) => Number(entry.split("/")[0]))
    assert.equal(usedP3.reduce((sum, value) => sum + value, 0), 48 - 1 - 3)
    // the strings mark the voided trials with the upper-case role
    const p3 = String(summary.trialsP3)
    const roles = Array.from({ length: 48 }, (_, index) => p3[index * 7])
    assert.equal(roles.filter((role) => role === "K" || role === "G").length, 3)
    // the decoding keeps them in the table and out of rtPart3
    assert.deepEqual(hsStatusCounts(summary, "p3"), [47, 0, 0, 1])
    const rebuilt = recomputeHabituationFromCodes(summary)
    assert.equal(rebuilt.validCounts, summary.validCounts)
})

test("the quality rule and the markers: a repeat, under 75 % correct with at least 48 trials, the device marker and the final question; skipped runs carry status and identity only", () => {
    const repeat = summaryOf(personRecords(costCells({}), { end: { repeat: true, seenOnDevice: true } }))
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, repeat.qualityReason, repeat.seenOnDevice], [true, true, "repeat", true])
    assert.equal(hsInMain(repeat), false)
    assert.equal(isQualityExcluded({ version: "1.0", sessionCode: "A", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: repeat, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 180, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z" }), true)
    // 48 errors of 180: 73.3 % correct
    const sloppy = summaryOf(personRecords(costCells({}), { tweak: (trial) => (trial.part === "p1" && trial.index % 2 === 0 ? { kind: "answer", side: trial.direction === "L" ? "R" : "L", rtMs: 450, method: "key" } : null) }))
    assert.ok((sloppy.accuracyPct as number) < 75, String(sloppy.accuracyPct))
    assert.deepEqual([sloppy.qualityExclude, sloppy.qualityReason], [true, "accuracy"])
    // too few scored trials: no accuracy exclusion
    const short = summaryOf(personRecords(costCells({}), { upTo: 40, end: { aborted: true, abortPhase: "part1" }, tweak: (trial) => (trial.index % 2 === 0 ? { kind: "timeout" } : null) }))
    assert.deepEqual([short.qualityExclude, short.qualityReason], [false, null])
    // the device marker and "yes" in the question: out of the main result, not excluded
    const seen = summaryOf(personRecords(costCells({}), { end: { seenOnDevice: true } }))
    assert.deepEqual([seen.seenOnDevice, seen.repeat, seen.qualityExclude], [true, false, false])
    assert.equal(hsInMain(seen), false)
    assert.equal(taskDefinitions[TASK].distribution.getValue(seen), null)
    const yes = summaryOf(personRecords(costCells({}), { end: { seenBefore: "yes" } }))
    assert.equal(hsInMain(yes), false)
    const unsure = summaryOf(personRecords(costCells({}), { end: { seenBefore: "unsure" } }))
    assert.equal(hsInMain(unsure), true)
    assert.equal(taskDefinitions[TASK].distribution.getValue(unsure), 35)
    // skipped: the 19 keys of status and identity
    const skipped = summaryOf([endRecord({ skipped: true, seenBefore: null })])
    assert.equal(Object.keys(skipped).length, 19)
    assert.deepEqual([skipped.skipped, skipped.aborted, skipped.qualityExclude, skipped.display, skipped.seenBefore], [true, false, false, null, null])
    for (const key of ["taskVersion", "generatorVersion", "materialVersion", "uiLanguage", "seed", "standardShape", "eventOrder", "display", "durationSec", "suspectCount", "timeoutRate", "skipped", "aborted", "abortPhase", "repeat", "qualityExclude", "qualityReason", "seenBefore", "seenOnDevice"]) assert.ok(key in skipped, key)
    // the material marker's key: the same in every session and on /try
    assert.equal(materialMarkerKey(TASK, HS_MATERIAL_VERSION), "classperiment.materialSeen:habituation_sensitisation:hs-shapes-1")
})

test("summary limits: exactly 50 keys in a full run, every string at most 400 characters (trialsP3 = 336), the request at most 16 KB, also at the worst case", () => {
    // every RT four digits, every input assistive, a window voided: the longest strings
    const records = personRecords(costCells({}), {
        tweak: (trial) => ({ kind: "answer", side: trial.direction, rtMs: 1499, method: "assistive" }),
        voided: (trial) => trial.part === "p3" && trial.block % 2 === 0
    })
    records[records.length - 1] = endRecord({ aborted: true, abortPhase: "question", seenBefore: null, windowBlurs: 999, durationSec: 9999.9, viewport: "12345x12345", devicePixelRatio: 1.333 })
    const summary = summaryOf(records)
    const keys = Object.keys(summary)
    assert.equal(keys.length, 50)
    for (const key of keys) {
        const value = summary[key]
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(value === null || typeof value !== "object", key)
    }
    assert.deepEqual([String(summary.trialsP1a).length, String(summary.trialsP1b).length, String(summary.trialsP2).length, String(summary.trialsP3).length], [288, 288, 252, 336])
    assert.equal(summary.generatorVersion, "hs-gen-1")
    assert.equal(summary.materialVersion, "hs-shapes-1")
    assert.equal(summary.taskVersion, "1.0")
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: HABITUATION_SENSITISATION_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 180, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-10-30T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
    // no requiredSummaryKeys: version 1.0 is the first version
    assert.equal("requiredSummaryKeys" in taskDefinitions[TASK], false)
})

test("the platform's trial count: practice trials carry isPractice, so a complete run counts its 180 main trials (also after a second practice), a run ended in the practice none", () => {
    const records = personRecords(costCells({}))
    const trials = records.filter((record): record is HsTrialRecord => record.kind === "trial")
    assert.ok(trials.every((record) => record.isPractice === (record.part === "practice")))
    assert.equal(trials.filter((record) => record.isPractice).length, 8)
    // "Trials: 180 completed" on the result page and quality.completedTrials, as the instructions say
    assert.equal(countCompletedTrials(records), 180)
    assert.equal(countCompletedTrials(records), summaryOf(records).mainTrials)
    // "Practise again": 16 practice trials, still 180
    const plan = buildHabituationPlan(4242, "disc", "smallFirst")
    const second = plan.practice[1].map((trial) => ({ ...recordOf(trial, { kind: "answer", side: trial.direction, rtMs: 420, method: "key" }), practiceRound: 2 }))
    const twice = [...records.slice(0, 8), ...second, ...records.slice(8)]
    assert.equal(twice.filter((record) => record.kind === "trial" && record.part === "practice").length, 16)
    assert.equal(countCompletedTrials(twice), 180)
    assert.equal(summaryOf(twice).mainTrials, 180)
    // ended in the practice: none; ended after 40 main trials: 40
    assert.equal(countCompletedTrials([...records.slice(0, 5), endRecord({ aborted: true, abortPhase: "practice", seenBefore: null })]), 0)
    assert.equal(countCompletedTrials(personRecords(costCells({}), { upTo: 40, end: { aborted: true, abortPhase: "part1" } })), 40)
    // a simulated run (the records of "Simulate class")
    const random = seededRandom(31)
    assert.equal(countCompletedTrials(simulateHabituationRecords(random, drawSimulatedHabituationProfile(random))), 180)
})

test("the CSV: a cell pipe that begins with a missing cell carries the export's leading apostrophe (the guide says so); the values, the counts and the trial strings never do", () => {
    // ended at the first break: parts 2 and 3 are missing
    const ended = summaryOf(personRecords(costCells({}), { upTo: 96, end: { aborted: true, abortPhase: "pause1", seenBefore: null } }))
    assert.deepEqual([ended.rtPart2, ended.rtPart3], ["-|-|-", "-|-|-|-"])
    const columns = ["rtPart1", "rtPart2", "rtPart3", "validCounts", "trialsP1a", "habituationDecrement", "faultsByReason"]
    for (const germanLocale of [false, true]) {
        const delimiter = germanLocale ? ";" : ","
        const row = toCsv(columns, [ended], { germanLocale }).split("\r\n")[1].split(delimiter)
        assert.equal(row.length, columns.length)
        assert.deepEqual(row.slice(1, 3), ["'-|-|-", "'-|-|-|-"])
        assert.equal(row[0], ended.rtPart1)
        assert.ok(row.every((cell, index) => index === 1 || index === 2 || !cell.startsWith("'")), row.join(delimiter))
    }
    // read back, the apostrophe's cells are missing values like "-"
    assert.deepEqual(hsParsePipe("'-|-|-", 3), [null, null, null])
    assert.deepEqual(hsParsePipe(ended.rtPart2, 3), [null, null, null])
})

test("the strings rebuild the cells within 5 ms and the validCounts exactly; the time code is base 36 in 10-ms units", () => {
    assert.equal(hsTimeCode(null), "--")
    assert.equal(hsTimeCode(1500), "46")
    assert.equal(hsTimeCode(432.4), "17")
    assert.equal(hsDecodeTime("17"), 430)
    assert.equal(hsDecodeTime("--"), null)
    for (const seed of [11, 4242, 9001]) {
        const random = seededRandom(seed)
        const records = simulateHabituationRecords(random, drawSimulatedHabituationProfile(random), 1000 / 60, { standardShape: seed % 2 ? "disc" : "cross", eventOrder: seed % 3 ? "smallFirst" : "largeFirst" })
        const summary = summaryOf(records)
        const rebuilt = recomputeHabituationFromCodes(summary)
        assert.equal(rebuilt.validCounts, summary.validCounts)
        for (const key of ["rtPart1", "rtPart2", "rtPart3"] as const) {
            const a = hsParsePipe(summary[key], key === "rtPart1" ? 8 : key === "rtPart2" ? 3 : 4)
            const b = hsParsePipe(rebuilt[key], a.length)
            a.forEach((value, index) => {
                if (value === null) assert.equal(b[index], null, `${key}[${index}]`)
                else assert.ok(Math.abs((b[index] as number) - value) <= 5, `${key}[${index}] ${value} vs ${b[index]}`)
            })
        }
        assert.equal(decodeHabituationTrials(summary).length, 180)
    }
})

// --- the class view --------------------------------------------------------------------

function classPerson(decrement: number, options: { change?: number; event?: number; s4?: number; seed?: number; shape?: HsStandardShape; order?: HsEventOrder; end?: Partial<HsEndRecord> } = {}): Record<string, unknown> {
    const s4 = options.s4 ?? 5
    const records = personRecords(costCells({ s: [s4 + decrement, 20, 10, s4], same: 5, newShape: 5 + (options.change ?? 20), small: 5, large: 5 + (options.event ?? 4) }), { seed: options.seed, shape: options.shape, order: options.order, end: options.end })
    return summaryOf(records)
}

test("the class view: the headline over the persons of the main result, three paired measures with their own persons and side names, the grouped figure, the table, the methods block", () => {
    const people = [classPerson(30), classPerson(40, { shape: "cross", order: "largeFirst" }), classPerson(20, { change: 10 })]
    // a person without the decrease (section 1 too few) but with both follow measures
    const noHero = summaryOf(personRecords(costCells({}), { tweak: (trial, nth) => (trial.part === "p1" && trial.block === 1 && trial.kind === "A" && nth <= 4 ? { kind: "timeout" } : null) }))
    assert.equal(noHero.habituationDecrement, null)
    assert.equal(typeof noHero.changeEffect, "number")
    const seen = classPerson(50, { end: { seenOnDevice: true } })
    const summaries = [...people, noHero, seen]
    const presenter = buildInstructorPresenterData(TASK, summaries) as InstructorPresenterSnapshot
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 3)
    assert.ok(Math.abs(hero.mean - 30) < 1e-9)
    // the three measures: decrease (3), change (4 with the person without the headline), patch (4)
    const measures = presenter.pairedMeasures!.measures
    assert.deepEqual(measures.map((measure) => measure.id), ["decrement", "change", "patch"])
    assert.deepEqual(measures.map((measure) => measure.metric?.count), [3, 4, 4])
    assert.equal(presenter.pairedMeasures!.emphasis, "first")
    assert.equal(presenter.pairedMeasures!.followLayout, "stack")
    const paired = buildPairedContrast(TASK, summaries)!
    assert.deepEqual(paired.measures!.map((measure) => [measure.labelAKey, measure.labelBKey]), [
        [`${PRESENTER}.labels.habSideSection4`, `${PRESENTER}.labels.habSideSection1`],
        [`${PRESENTER}.labels.habSideFamiliar`, `${PRESENTER}.labels.habSideNew`],
        [`${PRESENTER}.labels.habSideSmall`, `${PRESENTER}.labels.habSideLarge`]
    ])
    assert.ok(Math.abs(paired.measures![0].stats!.meanDiff - 30) < 1e-9)
    // the figure: part 1 over the headline's persons, parts 2 and 3 over the persons of their measures
    const plot = presenter.plot!
    assert.deepEqual(plot.series.map((item) => item.id), ["s1", "s2", "s3", "s4", "t2Same", "t2New", "t3Small", "t3Large"])
    assert.deepEqual(plot.series.map((item) => item.metric?.count), [3, 3, 3, 3, 4, 4, 4, 4])
    assert.deepEqual(plot.groups!.map((group) => group.id), ["part1", "part2", "part3"])
    assert.deepEqual(plot.references!.map((reference) => reference.value), [0])
    // the faint lines: one row per person of the figure, the groups of a person's measures only
    const rows = plot.individuals!
    assert.equal(rows.length, 4)
    const noHeroRow = rows.find((row) => row[0] === null)!
    assert.ok(noHeroRow.slice(4).every((value) => value !== null))
    // the table per part (every counted run, the device-marked one included)
    const counts = presenter.levelCounts!
    assert.deepEqual(counts.rows.map((row) => row.id), ["p1", "p2", "p3"])
    assert.equal(counts.columns.length, 4)
    assert.equal(counts.rows[0].totals[0], 5 * 96 - 4)
    // the counts line: the device-marked run and the one without the headline
    assert.ok(presenter.mainResult)
    assert.deepEqual(presenter.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["seenOnDevice", 1], ["tooFew", 1]])
    const rowsOf = Object.fromEntries(presenter.methods!.rows.map((row) => [row.id, row.amount]))
    assert.deepEqual([rowsOf.heroPersons, rowsOf.changePersons, rowsOf.eventPersons, rowsOf.disc, rowsOf.cross, rowsOf.smallFirst, rowsOf.largeFirst, rowsOf.seenOnDevice], [3, 4, 4, 2, 1, 2, 1, 1])
    assert.equal(rowsOf.mainTotal, 5 * 180)
    // the companion: the overlay of part 1 under the main figure on the projector
    const companion = presenter.supplementary!.find((item) => item.id === "part1Rt")!
    assert.equal(presenter.projectorCompanionId, "part1Rt")
    assert.equal(companion.plot.overlay, true)
    assert.equal(companion.count, 3)
    const methodsView = presenter.supplementary!.find((item) => item.id === "parts23Rt")!
    assert.equal(methodsView.disclosure?.id, "methodsView")
    assert.equal(methodsView.count, 4)
    // the annotation of part 3 (somebody has its value); section 4 is positive: no facilitation line
    assert.deepEqual(presenter.annotations!.map((annotation) => annotation.key), [HAB_PRESENTER_KEYS.part3])
    // never published: no individual lines
    const stripped = stripPresenterIndividuals(presenter) as InstructorPresenterSnapshot
    assert.equal(stripped.plot?.individuals, undefined)
})

test("the class view's sentences: a negative section 4 adds the facilitation line; the empty texts, all excluded, one person and the small group", () => {
    const facilitation = buildInstructorPresenterData(TASK, [classPerson(30, { s4: -12 }), classPerson(25, { s4: -8 })]) as InstructorPresenterSnapshot
    assert.deepEqual(facilitation.annotations!.map((annotation) => annotation.key), [HAB_PRESENTER_KEYS.part3, HAB_PRESENTER_KEYS.section4])
    // nobody finished part 1
    const early = summaryOf(personRecords(costCells({}), { upTo: 50, end: { aborted: true, abortPhase: "part1" } }))
    assert.equal(habituationEmptyKey([early]), HAB_PRESENTER_KEYS.emptyNoPart1)
    const emptyEarly = buildInstructorPresenterData(TASK, [early]) as InstructorPresenterSnapshot
    assert.equal(emptyEarly.emptyKey, HAB_PRESENTER_KEYS.emptyNoPart1)
    // every run with part 1 knew the task before
    const known = [classPerson(30, { end: { seenOnDevice: true } }), classPerson(20, { end: { seenBefore: "yes" } })]
    assert.equal((buildInstructorPresenterData(TASK, known) as InstructorPresenterSnapshot).emptyKey, HAB_PRESENTER_KEYS.emptyPreExposed)
    // too few valid answers
    const tooFew = summaryOf(personRecords(costCells({}), { tweak: (trial, nth) => (trial.part === "p1" && trial.block === 1 && trial.kind === "A" && nth <= 4 ? { kind: "timeout" } : null) }))
    assert.equal((buildInstructorPresenterData(TASK, [tooFew]) as InstructorPresenterSnapshot).emptyKey, HAB_PRESENTER_KEYS.emptyTooFew)
    // all excluded (a repeat)
    const repeat = summaryOf(personRecords(costCells({}), { end: { repeat: true, seenOnDevice: true } }))
    const allExcluded = buildInstructorPresenterData(TASK, [], undefined, [repeat]) as InstructorPresenterSnapshot
    assert.equal(allExcluded.emptyKey, HAB_PRESENTER_KEYS.allExcluded)
    // one person: a single value with its note; 2-9 the small-group line; 10 none
    const one = buildInstructorPresenterData(TASK, [classPerson(30)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, HAB_PRESENTER_KEYS.heroNote)
    assert.ok(!one.smallGroup)
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, (_, index) => classPerson(20 + index, { seed: 100 + index }))) as InstructorPresenterSnapshot
    assert.equal(nine.smallGroup, true)
    assert.equal(nine.smallGroupKey, HAB_PRESENTER_KEYS.smallGroup)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, (_, index) => classPerson(20 + index, { seed: 200 + index }))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    // the specification's German texts
    assert.equal(lookup(de, HAB_PRESENTER_KEYS.emptyNoPart1), "Noch hat niemand Teil 1 abgeschlossen.")
    assert.equal(lookup(de, HAB_PRESENTER_KEYS.smallGroup), "Kleine Gruppe – die Werte können deutlich schwanken.")
    assert.equal(lookup(en, HAB_PRESENTER_KEYS.smallGroup), "Small group – the values can vary considerably.")
    assert.equal(lookup(de, HAB_PRESENTER_KEYS.heroNote), "Ein einzelner Wert aus einer Runde – noch kein Klassenergebnis.")
    assert.match(lookup(de, HAB_PRESENTER_KEYS.emptyTooFew), /mindestens 5 gültige richtige Antworten mit Form und 10 ohne Form/)
})

test("the presenter's figures are valid, their ids unique, every key in both languages; the class card shows the class mean of the persons of the main result", () => {
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    for (const key of [
        ...Object.values(HAB_PRESENTER_KEYS), `${PRESENTER}.axes.habSlowing`, `${PRESENTER}.axes.habRt`,
        "pages.result.classComparison.taskCaptions.habituation_sensitisation", "tasks.meta.habituation_sensitisation.contentNote",
        "pages.instructorSession.design.habituation_sensitisation.factorNames.standardShape", "pages.instructorSession.design.habituation_sensitisation.factorNames.eventOrder",
        "pages.instructorSession.design.habituation_sensitisation.factors.standardShape", "pages.instructorSession.design.habituation_sensitisation.factors.eventOrder",
        ...["disc", "cross", "smallFirst", "largeFirst"].map((level) => `pages.instructorSession.design.habituation_sensitisation.levels.${level}.name`)
    ]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.match(lookup(de, HAB_PRESENTER_KEYS.levelCounts), /\{evaluable\}.*\{participations\}/)
    // the projector's side table gets one short sentence; its details stand in the methods description
    for (const messages of [en, de]) {
        assert.ok(lookup(messages, HAB_PRESENTER_KEYS.levelCounts).length <= 120, lookup(messages, HAB_PRESENTER_KEYS.levelCounts))
        assert.doesNotMatch(lookup(messages, HAB_PRESENTER_KEYS.levelCounts), /1500|2[.,]5/)
        assert.match(lookup(messages, HAB_PRESENTER_KEYS.methods), /150 \D+ 1500\u00a0ms .*2[.,]5-SD/)
    }
    assert.match(lookup(en, HAB_PRESENTER_KEYS.part1Figure), /\{count, plural/)
    assert.equal(lookup(de, "pages.instructorSession.design.habituation_sensitisation.levels.disc.name"), "Scheibe (Ecken)")
    assert.equal(lookup(en, "pages.instructorSession.design.habituation_sensitisation.factorNames.eventOrder"), "Order of the patches")
    // the class card (from 5 values): the class mean of the decrease of the persons of the main result
    const people = [classPerson(30), classPerson(40), classPerson(20), classPerson(35), classPerson(25), classPerson(10, { end: { seenBefore: "yes" } })]
    const values = people.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    const snapshot = buildClassResultsSnapshot(values, people.length, values.length, { centre: "mean" })
    assert.equal(snapshot.mean, 30)
    assert.equal(snapshot.scoredCount, 5)
    assert.equal(lookup(de, "pages.result.classComparison.taskCaptions.habituation_sensitisation"), "Abnahme der Verlangsamung durch die wiederholte Form von Abschnitt 1 zu Abschnitt 4 in ms: ein beobachteter Wert dieser Runde, keine Leistung.")
})

// --- rehearsal -------------------------------------------------------------------------

test("Simulate class: fresh runs of the assigned shape and square order, scored by the task's own summary (strings and cells agree); a skipped seed stays skipped", () => {
    const seed = classPerson(30, { shape: "cross", order: "largeFirst" })
    const random = seededRandom(77)
    const decrements: number[] = []
    for (let index = 0; index < 24; index++) {
        const variant = { ...seed, standardShape: index % 2 ? "disc" : "cross", eventOrder: index % 3 ? "smallFirst" : "largeFirst" }
        const summary = reconcileSimulatedHabituationSummary(variant, seed, random)
        assert.equal(summary.standardShape, variant.standardShape)
        assert.equal(summary.eventOrder, variant.eventOrder)
        assert.equal(summary.mainTrials, 180)
        assert.equal(summary.seenOnDevice, false)
        assert.equal(summary.repeat, false)
        assert.equal(Object.keys(summary).length, 50)
        assert.equal(recomputeHabituationFromCodes(summary).validCounts, summary.validCounts)
        if (typeof summary.habituationDecrement === "number") decrements.push(summary.habituationDecrement)
    }
    // the simulated class: mostly with a headline, a positive mean decrease
    assert.ok(decrements.length >= 20, String(decrements.length))
    assert.ok(decrements.reduce((sum, value) => sum + value, 0) / decrements.length > 0)
    const skipped = summaryOf([endRecord({ skipped: true })])
    assert.equal(reconcileSimulatedHabituationSummary({}, skipped, random).skipped, true)
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 180, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z" }, { rng: seededRandom(5) })
    assert.equal(typeof event.summary?.trialsP3, "string")
    assert.equal(event.summary?.taskVersion, "1.0")
})

// --- registration, duration, texts -------------------------------------------------------

test("the task definition: experimental, held, closes at the reveal, not ranked, an observed value, the content note, no settings, the nested assignment; the library and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Which Way Does the Arrow Point?")
    assert.equal(definition.instructorName, "Habituation and sensitisation: distraction by a repeated shape")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.configFields.length, 0)
    const design = definition.assignmentFor?.({})
    assert.ok(isAssignmentDesign(design))
    assert.deepEqual(design, { counterbalance: [{ key: "standardShape", levels: ["disc", "cross"] }, { key: "eventOrder", levels: ["smallFirst", "largeFirst"], within: "standardShape" }] })
    assert.equal(definition.distribution.getValue({ habituationDecrement: 35 }), 35)
    assert.equal(definition.distribution.getValue({ habituationDecrement: 35, seenOnDevice: true }), null)
    assert.equal(definition.distribution.getValue({ habituationDecrement: 35, qualityExclude: true }), null)
    assert.equal(lookup(de, "tasks.meta.habituation_sensitisation.contentNote"), "Im letzten Teil erscheint einige Male kurz eine große dunkle Fläche (ein einzelner Wechsel, kein Flackern). Du kannst die Aufgabe überspringen.")
    assert.equal(lookup(de, "tasks.meta.habituation_sensitisation.distribution.label"), "Abnahme der Verlangsamung, Abschnitt 1 − 4 (ms)")
    assert.equal(lookup(de, "tasks.meta.habituation_sensitisation.displayName"), "Wohin zeigt der Pfeil?")
    assert.equal(lookup(de, "tasks.meta.habituation_sensitisation.description"), "In der Mitte erscheint kurz ein Pfeil: Gib so schnell wie möglich an, wohin er zeigt.")
    assert.equal(taskLibraryInfo[TASK].categoryId, "learning_exec")
    assert.equal(taskLibraryInfo[TASK].teachingLevel, "Intermediate")
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName], ["built", "v0.19.5", TASK])
})

test("the duration model mirrors the timing constants: about 5.5 min typical, about 10.3 min when every window runs out; the catalogue shows 5-7 min, slow up to 8", () => {
    assert.deepEqual([HS_STRUCTURE.PRACTICE_TRIALS, HS_STRUCTURE.MAIN_TRIALS, HS_STRUCTURE.UNITS], [8, 180, 8])
    assert.equal(HS_STRUCTURE.FIXATIONS_MS.reduce((sum, value) => sum + value, 0) / 4, 550)
    assert.equal(estimateTaskDurationMs(TASK, {}, "typical"), 330900)
    assert.equal(estimateTaskDurationMs(TASK, {}, "limit"), 618300)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 5, max: 7, slowMax: 8 })
    assert.equal(getTaskDurationLabel(TASK, {})?.kind, "range")
    assert.equal(HS_THRESHOLDS.SMALL_GROUP_LIMIT, 10)
})

test("texts: no breakable space between a number and its unit; nothing before the end of part 3 names habituation, the timing or the new shape; the literature check's changes", () => {
    for (const file of ["src/lib/tasks/habituation_sensitisation.tsx", "src/lib/tasks/habituationSensitisationPresenter.ts"]) {
        source(file).split(/\r?\n/).forEach((line, index) => {
            if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            assert.doesNotMatch(line, BREAKABLE_UNIT, `${file}:${index + 1}`)
        })
    }
    for (const section of ["instructions", "runner", "summary"] as const) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [key, value] of Object.entries(table.exact)) {
            assert.doesNotMatch(key, BREAKABLE_UNIT, key)
            assert.doesNotMatch(value, BREAKABLE_UNIT, value)
        }
    }
    const keys = [
        "tasks.meta.habituation_sensitisation.description", "tasks.meta.habituation_sensitisation.mobileTouchHint", "tasks.meta.habituation_sensitisation.contentNote",
        "tasks.library.habituation_sensitisation.studentAction", "tasks.library.habituation_sensitisation.lectureHallFit", "tasks.library.habituation_sensitisation.projectorOutput",
        "tasks.library.habituation_sensitisation.resultHint", "tasks.library.habituation_sensitisation.teachingNote", "pages.result.classComparison.taskCaptions.habituation_sensitisation",
        HAB_PRESENTER_KEYS.levelCounts, HAB_PRESENTER_KEYS.methods, HAB_PRESENTER_KEYS.part1Figure, HAB_PRESENTER_KEYS.allExcluded
    ]
    for (const key of keys) {
        assert.doesNotMatch(lookup(en, key), BREAKABLE_UNIT, `en ${key}`)
        assert.doesNotMatch(lookup(de, key), BREAKABLE_UNIT, `de ${key}`)
    }
    // what students read before the end of part 3: the runner and the instructions, the catalogue's neutral texts
    const forbidden = /habituat|gewöhn|sensiti|neue form|new shape|vor dem pfeil|before the arrow/i
    const before = [
        ...(["instructions", "runner"] as const).flatMap((section) => Object.entries(getRuntimeReplacementTable("de", TASK, section).exact).flat()),
        ...["displayName", "description", "mobileTouchHint", "contentNote"].flatMap((field) => [lookup(en, `tasks.meta.habituation_sensitisation.${field}`), lookup(de, `tasks.meta.habituation_sensitisation.${field}`)]),
        lookup(en, "tasks.library.habituation_sensitisation.principle"), lookup(de, "tasks.library.habituation_sensitisation.principle")
    ]
    for (const text of before) assert.doesNotMatch(text, forbidden, text)
    // the result hint names habituation, the timing benefit and the new shape only afterwards
    assert.match(lookup(de, "tasks.library.habituation_sensitisation.resultHint"), /Ein Teil der Abnahme kann auch daher kommen, dass die Form den Zeitpunkt des Pfeils ankündigt\./)
    assert.match(lookup(en, "tasks.library.habituation_sensitisation.resultHint"), /Part of the decrease can also come from the shape announcing when the arrow will appear\./)
    // the literature check (47, changes 1-6): the corrected sentences, no unconfirmed source, no duration, no marker
    const note = lookup(de, "tasks.library.habituation_sensitisation.teachingNote")
    assert.match(note, /Die Gewöhnung an solche Formen wird kontextspezifisch und langfristig gespeichert \(Turatto, Bonetti & Pascucci, 2018\)\./)
    assert.match(note, /die Zwei-Prozess-Theorie deutet das als Sensitivierung\. Dass sich beides trennen lässt, zeigten Marcus et al\. \(1988\) bei Aplysia; diese Aufgabe kann es nicht\./)
    assert.match(lookup(en, "tasks.library.habituation_sensitisation.teachingNote"), /habituation to such shapes is stored in a context-specific, long-term way \(Turatto, Bonetti & Pascucci, 2018\)\./i)
    assert.match(lookup(de, "tasks.library.habituation_sensitisation.lectureHallFit"), /\(Turatto & Pascucci, 2016\), gekürzt auf 180 Durchgänge in einer Sitzung, mit eigenen Zeiten und Formen, ohne Physiologie, Blickmessung und Töne\./)
    const shipped = [
        ...Object.values(HAB_PRESENTER_KEYS).flatMap((key) => [lookup(en, key), lookup(de, key)]),
        ...["studentAction", "principle", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"].flatMap((field) => [lookup(en, `tasks.library.habituation_sensitisation.${field}`), lookup(de, `tasks.library.habituation_sensitisation.${field}`)]),
        ...FEATURE_REQUESTS.filter((entry) => entry.id === TASK || entry.id === "habituation_generalisation").flatMap((entry) => [entry.description.en, entry.description.de]),
        changelogBlock()
    ]
    for (const text of shipped) {
        assert.doesNotMatch(text, /Dissegna|Valsecchi|De Tommaso|Bonetti & Turatto|Turatto \(2023\)|Turatto, 2023/, text.slice(0, 80))
        assert.doesNotMatch(text, /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i, text.slice(0, 80))
        assert.doesNotMatch(text, /Wochen anh|lasts? weeks|for weeks/i, text.slice(0, 80))
    }
})
