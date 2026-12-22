import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { createTranslator } from "next-intl"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign, hasCondition } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    buildGroupComparison,
    buildGroupComparisonForDefinition,
    buildInstructorPresenterData,
    getPresenterDefinition,
    type AssignedDevice,
    type GroupRow,
    type InstructorPresenterSnapshot
} from "../src/lib/tasks/instructorPresenter"
import { materialMarkerKey, repeatMarkerKey } from "../src/lib/tasks/repeatMarker"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { getTaskIcon } from "../src/lib/tasks/taskIcons"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    CB_DEMO_SEED,
    CB_GENERATOR,
    CB_GENERATOR_VERSION,
    CB_GEOMETRY,
    CB_MATERIAL_VERSION,
    CB_STAGE,
    CB_STRUCTURE,
    CB_THRESHOLDS,
    CB_TIMING,
    COUNTING_BOUNCES_TASK_VERSION,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import {
    CB_ABORT_PHASES,
    CB_SIMULATION,
    CB_SUMMARY_KEYS,
    buildCbPlan,
    cbCountPlausible,
    cbCrossDirection,
    cbCrossVisible,
    cbCrossX,
    cbDetected4,
    cbFold,
    cbNewcombe,
    cbNoticed3,
    cbNoticedInMain,
    cbReasonOf,
    cbShapeOrder,
    cbShapePosition,
    cbSignedWhole,
    cbWilson,
    computeCountingBouncesSummary,
    findCbRoundPlan,
    generateCbRoundPlan,
    reconcileSimulatedCountingBouncesSummary,
    simulateCountingBouncesRecords,
    type CbAbortPhase,
    type CbRecord,
    type CbRound,
    type CbRoundPlan,
    type CbShapePlan,
    type CountingBouncesSummary
} from "../src/lib/tasks/countingBouncesLogic"
import {
    CB_MATERIALS,
    CB_REASONS,
    CB_SHAPE_ANSWERS,
    cbAllTexts,
    cbLanguage,
    cbPreCriticalTexts,
    cbSymbolArea,
    getCbMaterial,
    type CbColour,
    type CbLanguage,
    type CbShapeAnswer
} from "../src/lib/tasks/countingBouncesMaterials"
import { cbAnswerPattern, cbCountError, cbNoticedEveryone, countingBouncesAnnotations, countingBouncesPresenter } from "../src/lib/tasks/countingBouncesPresenter"
import { endTaskReducer, END_TASK_INITIAL, type EndTaskState } from "../src/lib/tasks/endTaskControlLogic"
import { countCompletedTrials } from "../src/lib/trialCount"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("counting_bounces") as readonly ("de" | "en")[]

const TASK = "counting_bounces"
const NB = " "
const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const PRESENTER = "pages.instructorSession.results.presenter"
const DESIGN = "pages.instructorSession.design.counting_bounces"
const ROOT = process.cwd()
const RANGE = CB_GEOMETRY.RANGE_PX
const MOTION = CB_TIMING.MOTION_MS

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(ROOT, `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
function leaves(value: unknown): string[] {
    if (typeof value === "string") return [value]
    if (value && typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(leaves)
    return []
}
const source = (relative: string) => fs.readFileSync(path.resolve(ROOT, relative), "utf8")

// --- hand-made runs ----------------------------------------------------------------------------

type Step = "start" | "ready1" | "round1" | "count1" | "ready2" | "round2" | "count2" | "ready3" | "round3" | "count3" | "interrupted" | "report3" | "shape3" | "ready4" | "round4" | "seen4" | "familiarity"

interface RunPlan {
    colour?: CbColour
    language?: CbLanguage
    trueCounts?: [number, number, number, number]
    // rounds 1-3; null: no number (only with an exit there)
    counts?: [number | null, number | null, number | null]
    round3?: "complete" | "disturbed" | "stall"
    restarts?: number
    report3?: "yes" | "no" | "skipped" | null
    shape3?: CbShapeAnswer | "skipped" | null
    seen4?: CbShapeAnswer | "nothing" | "skipped" | null
    familiarity?: "yes" | "no" | "unsure" | "skipped" | null
    // "End task" confirmed at this step (the run stops before it)
    abortAt?: CbAbortPhase | null
    repeat?: boolean
    deviceSeen?: boolean
    seed?: number
    viewport?: string | null
}

const ISO = "2026-11-01T10:00:00.000Z"

function roundRecord(round: CbRound, trueCount: number, status: "complete" | "restarted" | "disturbed", extra: Partial<Extract<CbRecord, { kind: "round" }>> = {}): CbRecord {
    const withCross = round >= 3
    return {
        kind: "round", round, attempt: 1, status, trueCount, fallback: false, frameMs: 16.7, frames: 898, longFrames: 0, maxGapMs: 16.9,
        maxGapCrossMs: withCross ? 16.8 : null, crossFirstMs: withCross ? 5001.2 : null, crossLastMs: withCross ? 9984.6 : null,
        interruption: null, interruptedAtMs: null, blurs: 0, timestampIso: ISO, ...extra
    }
}

function run(plan: RunPlan = {}): CbRecord[] {
    const trueCounts = plan.trueCounts ?? [18, 19, 18, 17]
    const counts = plan.counts ?? [trueCounts[0], trueCounts[1], trueCounts[2]]
    const round3 = plan.round3 ?? "complete"
    const steps: Step[] = ["start", "ready1", "round1", "count1", "ready2", "round2", "count2", "ready3", "round3", round3 === "disturbed" ? "interrupted" : "count3", "report3", "shape3", "ready4", "round4", "seen4", "familiarity"]
    const records: CbRecord[] = []
    const answer = (id: "report3" | "shape3" | "seen4" | "familiarity", value: string | null | undefined, order: string | null) => {
        if (value === null || value === undefined) return
        records.push({ kind: "question", id, answer: value, order, ms: 4321, timestampIso: ISO })
    }
    for (const step of steps) {
        if (plan.abortAt && step === plan.abortAt) break
        if (step === "round1") {
            for (let attempt = 0; attempt < (plan.restarts ?? 0); attempt++) records.push(roundRecord(1, trueCounts[0], "restarted", { interruption: "hidden", interruptedAtMs: 2500, attempt: attempt + 1 }))
            records.push(roundRecord(1, trueCounts[0], "complete"))
        } else if (step === "round2") records.push(roundRecord(2, trueCounts[1], "complete"))
        else if (step === "round3") {
            if (round3 === "disturbed") records.push(roundRecord(3, trueCounts[2], "disturbed", { interruption: "hidden", interruptedAtMs: 7210, crossLastMs: 7193.4 }))
            else if (round3 === "stall") records.push(roundRecord(3, trueCounts[2], "disturbed", { interruption: "stall", interruptedAtMs: 6020, maxGapCrossMs: 612.4, longFrames: 1 }))
            else records.push(roundRecord(3, trueCounts[2], "complete"))
        } else if (step === "round4") records.push(roundRecord(4, trueCounts[3], "complete"))
        else if (step === "count1" || step === "count2" || step === "count3") {
            const round = Number(step.slice(-1)) as 1 | 2 | 3
            const value = counts[round - 1]
            if (value !== null) records.push({ kind: "count", round, value, ms: 5000, timestampIso: ISO })
        } else if (step === "report3") answer("report3", plan.report3 === undefined ? "no" : plan.report3, null)
        else if (step === "shape3") answer("shape3", plan.shape3 === undefined ? "circle" : plan.shape3, "circle,cross,letterE,triangle")
        else if (step === "seen4") answer("seen4", plan.seen4 === undefined ? "cross" : plan.seen4, "triangle,letterE,cross,circle")
        else if (step === "familiarity") answer("familiarity", plan.familiarity === undefined ? "no" : plan.familiarity, null)
    }
    const seed = plan.seed ?? 4242
    records.push({
        kind: "end", uiLanguage: plan.language ?? "en", materialVersion: CB_MATERIAL_VERSION, generatorVersion: CB_GENERATOR_VERSION, seed,
        countedColour: plan.colour ?? "white", crossDirection: cbCrossDirection(seed), deviceSeenBefore: plan.deviceSeen === true, repeat: plan.repeat === true,
        wakeLockApi: true, reducedMotion: false, viewport: plan.viewport === undefined ? "390x844@3" : plan.viewport, aborted: Boolean(plan.abortAt), abortPhase: plan.abortAt ?? null,
        startedAtIso: ISO, endedAtIso: "2026-11-01T10:02:31.400Z"
    })
    return records
}
const summaryOf = (records: CbRecord[]) => computeCountingBouncesSummary(records) as unknown as Record<string, unknown>
const person = (plan: RunPlan = {}) => summaryOf(run(plan))

const rowsOf = (summaries: Array<Record<string, unknown>>): GroupRow[] => summaries.map((summary) => ({ summary, assignment: { countedColour: String(summary.countedColour) }, excluded: summary.qualityExclude === true }))
const assignedOf = (summaries: Array<Record<string, unknown>>): AssignedDevice[] => summaries.map((summary) => ({ assignment: { countedColour: String(summary.countedColour) }, started: true }))
const presenterOf = (counted: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData(TASK, counted, {}, excluded) as InstructorPresenterSnapshot

// --- the generator ------------------------------------------------------------------------------

function unfoldedAt(shape: CbShapePlan, axis: 0 | 1, t: number): number {
    let segment = shape.segments[0]
    for (const candidate of shape.segments) {
        if (candidate.t0 <= t) segment = candidate
        else break
    }
    return axis === 0 ? segment.ux + segment.vx * (t - segment.t0) : segment.uy + segment.vy * (t - segment.t0)
}

function checkPlan(plan: CbRoundPlan, label: string) {
    assert.equal(plan.shapes.length, 8, label)
    assert.deepEqual(plan.shapes.map((shape) => shape.kind), ["L", "L", "T", "T", "L", "L", "T", "T"], label)
    assert.deepEqual(plan.shapes.map((shape) => shape.attended), [true, true, true, true, false, false, false, false], label)
    assert.deepEqual([...plan.drawOrder].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7], label)
    for (const shape of plan.shapes) {
        assert.ok(shape.x0 >= 0 && shape.x0 <= RANGE && shape.y0 >= 0 && shape.y0 <= RANGE, label)
        let end = 0
        for (const segment of shape.segments) {
            // contiguous from 0, 1,000-2,500 ms, 50-90 px/s, 25-65 degrees, the shape's own signs
            assert.equal(segment.t0, end, label)
            assert.ok(segment.d >= 1000 && segment.d <= 2500, `${label} d ${segment.d}`)
            const speed = Math.hypot(segment.vx, segment.vy) * 1000
            assert.ok(speed >= 50 - 1e-9 && speed <= 90 + 1e-9, `${label} speed ${speed}`)
            const angle = Math.atan2(Math.abs(segment.vy), Math.abs(segment.vx)) * 180 / Math.PI
            assert.ok(angle >= 25 - 1e-9 && angle <= 65 + 1e-9, `${label} angle ${angle}`)
            assert.equal(Math.sign(segment.vx), shape.sx, label)
            assert.equal(Math.sign(segment.vy), shape.sy, label)
            end = segment.t0 + segment.d
        }
        assert.ok(end >= MOTION && end - shape.segments[shape.segments.length - 1].d < MOTION, label)
    }
    for (let first = 0; first < 8; first++) {
        for (let second = first + 1; second < 8; second++) {
            const a = plan.shapes[first]
            const b = plan.shapes[second]
            assert.ok(Math.hypot(a.x0 - b.x0, a.y0 - b.y0) >= CB_GENERATOR.MIN_START_DISTANCE_PX, `${label} start ${first}/${second}`)
        }
    }
    assert.equal(plan.trueCount, plan.touches.length, label)
    assert.ok(plan.trueCount >= 16 && plan.trueCount <= 22, `${label} count ${plan.trueCount}`)
    for (let index = 0; index + 1 < plan.touches.length; index++) assert.ok(plan.touches[index + 1] - plan.touches[index] >= 200, `${label} gap`)
    assert.ok(plan.touches[0] >= 300 && plan.touches[plan.touches.length - 1] <= MOTION - 300, `${label} edge`)
    assert.ok(plan.tries >= 1 && plan.tries <= CB_GENERATOR.MAX_TRIES, label)
}

test("the generator over 2,000 seeds × 4 rounds: four counted and four ignored shapes (L, L, T, T), segments of 1,000–2,500 ms at 50–90 px/s and 25–65 degrees covering 15 s, fixed signs, start centres at least 28 px apart, 16–22 counted touches at least 200 ms apart and none in the first or last 300 ms, a plan within 20,000 tries without the fallback", () => {
    let maxTries = 0
    const counts = new Map<number, number>()
    for (let index = 1; index <= 2000; index++) {
        const seed = 1 + ((index * 2654435761) % 2147483646)
        for (const round of [1, 2, 3, 4] as const) {
            const plan = generateCbRoundPlan(seed, round)
            assert.equal(plan.fallback, false, `seed ${seed} round ${round}`)
            checkPlan(plan, `seed ${seed} round ${round}`)
            maxTries = Math.max(maxTries, plan.tries)
            counts.set(plan.trueCount, (counts.get(plan.trueCount) ?? 0) + 1)
        }
    }
    assert.ok(maxTries < CB_GENERATOR.MAX_TRIES, `${maxTries}`)
    // the counts cover the band, most of them 17-20
    assert.ok((counts.get(17) ?? 0) + (counts.get(18) ?? 0) + (counts.get(19) ?? 0) + (counts.get(20) ?? 0) > 0.9 * 8000)
})

test("the fallback seed 53 finds a plan in each of the four rounds (the Python port's 814, 356, 1,409 and 142 tries); one seed gives one plan; the cross's direction and both answer orders follow the seed (all 24 orders occur)", () => {
    const fallback = ([1, 2, 3, 4] as const).map((round) => findCbRoundPlan(CB_GENERATOR.FALLBACK_SEED, round))
    assert.deepEqual(fallback.map((plan) => plan?.tries), [814, 356, 1409, 142])
    for (const [index, plan] of fallback.entries()) checkPlan({ ...plan!, fallback: true }, `fallback round ${index + 1}`)
    // a source that finds nothing in its tries takes the fallback's plan
    assert.equal(findCbRoundPlan(CB_GENERATOR.FALLBACK_SEED, 1, 813), null)
    const first = buildCbPlan(987654)
    const second = buildCbPlan(987654)
    assert.deepEqual(first, second)
    assert.equal(first.generatorVersion, "cb-gen-1")
    assert.deepEqual(first.rounds.map((round) => round.round), [1, 2, 3, 4])
    assert.notDeepEqual(buildCbPlan(987655).rounds[0].shapes[0].x0, first.rounds[0].shapes[0].x0)
    // the replay rebuilds round 3 alone
    assert.deepEqual(generateCbRoundPlan(987654, 3), first.rounds[2])
    const orders3 = new Set<string>()
    const orders4 = new Set<string>()
    const directions = { ltr: 0, rtl: 0 }
    for (let seed = 1; seed <= 2000; seed++) {
        const order3 = cbShapeOrder(seed, 3)
        assert.deepEqual([...order3].sort(), [...CB_SHAPE_ANSWERS].sort())
        orders3.add(order3.join(","))
        orders4.add(cbShapeOrder(seed, 4).join(","))
        directions[cbCrossDirection(seed)] += 1
    }
    assert.equal(orders3.size, 24)
    assert.equal(orders4.size, 24)
    assert.ok(directions.ltr > 900 && directions.rtl > 900, JSON.stringify(directions))
    assert.deepEqual(cbShapeOrder(77, 3), cbShapeOrder(77, 3))
    assert.equal(CB_DEMO_SEED, 2001)
})

// The positions by a fine stepped simulation: per 1 ms the real coordinate
// moves by the segment speed (split at segment borders), reflected at 0 and 296
function steppedCheck(shape: CbShapePlan, axis: 0 | 1): { reflections: number; maxError: number; negative: boolean } {
    let position = axis === 0 ? shape.x0 : shape.y0
    let direction: number = axis === 0 ? shape.sx : shape.sy
    let reflections = 0
    let maxError = 0
    let negative = false
    const speedAt = (index: number) => Math.abs(axis === 0 ? shape.segments[index].vx : shape.segments[index].vy)
    let segment = 0
    for (let t = 0; t < MOTION; t++) {
        let from = t
        const to = t + 1
        while (from < to) {
            while (segment + 1 < shape.segments.length && shape.segments[segment + 1].t0 <= from) segment += 1
            const border = segment + 1 < shape.segments.length ? shape.segments[segment + 1].t0 : Infinity
            const until = Math.min(to, border)
            position += direction * speedAt(segment) * (until - from)
            while (position > RANGE || position < 0) {
                position = position > RANGE ? 2 * RANGE - position : -position
                direction = -direction
                if (from < MOTION) reflections += 1
            }
            from = until
        }
        if (to < MOTION) {
            const analytic = axis === 0 ? cbShapePosition(shape, to).x : cbShapePosition(shape, to).y
            maxError = Math.max(maxError, Math.abs(analytic - position))
            if (unfoldedAt(shape, axis, to) < 0) negative = true
        }
    }
    return { reflections, maxError, negative }
}

test("the paths: the analytic positions equal a 1-ms stepped simulation within 0.01 px (also at negative unfolded coordinates), the counted shapes' reflections equal the true count, no direction turns at a segment border; the cross is visible from 5,000 to 9,999 ms and runs from -24 to 320 (or back) on y = 148", () => {
    let negative = false
    for (let index = 1; index <= 40; index++) {
        const plan = generateCbRoundPlan(1000 + index * 7919, ((index % 4) + 1) as CbRound)
        let counted = 0
        for (const shape of plan.shapes) {
            for (const axis of [0, 1] as const) {
                const result = steppedCheck(shape, axis)
                assert.ok(result.maxError < 0.01, `plan ${index} shape ${shape.index} axis ${axis}: ${result.maxError}`)
                if (result.negative) negative = true
                if (shape.attended) counted += result.reflections
            }
            // at every segment border the real direction stays, unless the edge is touched right there
            for (const segment of shape.segments.slice(1)) {
                const border = segment.t0
                if (border >= MOTION - 1) continue
                for (const axis of [0, 1] as const) {
                    const before = cbFold(unfoldedAt(shape, axis, border)) - cbFold(unfoldedAt(shape, axis, border - 0.5))
                    const after = cbFold(unfoldedAt(shape, axis, border + 0.5)) - cbFold(unfoldedAt(shape, axis, border))
                    const low = unfoldedAt(shape, axis, border - 0.5)
                    const high = unfoldedAt(shape, axis, border + 0.5)
                    const touched = Math.floor(Math.min(low, high) / RANGE) !== Math.floor(Math.max(low, high) / RANGE)
                    if (!touched) assert.equal(Math.sign(before), Math.sign(after), `plan ${index} shape ${shape.index} border ${border}`)
                }
            }
        }
        assert.equal(counted, plan.trueCount, `plan ${index}`)
    }
    assert.ok(negative, "some unfolded coordinate went below zero")
    assert.equal(cbFold(-10), 10)
    assert.equal(cbFold(300), 292)
    assert.equal(cbFold(-600), 8)
    assert.equal(cbFold(592 + 5), 5)
    assert.equal(cbCrossVisible(4999), false)
    assert.equal(cbCrossVisible(5000), true)
    assert.equal(cbCrossVisible(9999), true)
    assert.equal(cbCrossVisible(10000), false)
    assert.equal(cbCrossX(5000, "ltr"), -24)
    assert.equal(cbCrossX(10000, "ltr"), 320)
    assert.equal(cbCrossX(5000, "rtl"), 320)
    assert.equal(cbCrossX(10000, "rtl"), -24)
    assert.ok(Math.abs((cbCrossX(6000, "ltr") - cbCrossX(5000, "ltr")) - 68.8) < 1e-9)
    assert.equal(CB_GEOMETRY.CROSS_Y_PX, 148)
    assert.equal(CB_GEOMETRY.CROSS_Y_PX + CB_GEOMETRY.SHAPE_PX / 2, 160)
})

// --- scoring --------------------------------------------------------------------------------------

test("scoring: noticed3 for every answer to question 1 and the shape, detected4 for every round-4 answer, the plausibility at 18 (9 and 27 in, 8 and 28 out)", () => {
    for (const shape of CB_SHAPE_ANSWERS) {
        assert.equal(cbNoticed3("yes", shape), shape === "cross" ? 100 : 0, shape)
        assert.equal(cbNoticed3("no", shape), 0, shape)
        assert.equal(cbNoticed3("skipped", shape), null, shape)
        assert.equal(cbNoticed3(null, shape), null, shape)
        assert.equal(cbDetected4(shape), shape === "cross" ? 100 : 0, shape)
    }
    assert.equal(cbNoticed3("yes", "skipped"), null)
    assert.equal(cbNoticed3("yes", null), null)
    assert.equal(cbNoticed3("no", "skipped"), 0)
    assert.equal(cbNoticed3("no", null), 0)
    assert.equal(cbDetected4("nothing"), 0)
    assert.equal(cbDetected4("skipped"), null)
    assert.equal(cbDetected4(null), null)
    assert.equal(cbCountPlausible(9, 18), true)
    assert.equal(cbCountPlausible(27, 18), true)
    assert.equal(cbCountPlausible(8, 18), false)
    assert.equal(cbCountPlausible(28, 18), false)
    assert.equal(cbCountPlausible(null, 18), null)
    assert.equal(CB_THRESHOLDS.PLAUSIBLE_SHARE, 0.5)
})

test("the nine reasons in their order: an exit on the round-3 number page is endedEarly (never countImplausible), 'nothing else' in round 4 round4Missed, 'yes' to the closing question familiar ('not sure' and skipped stay in); 'everyone' is the comparison plus prior knowledge", () => {
    const reasonOf = (plan: RunPlan) => person(plan).notInMainReason
    assert.equal(reasonOf({}), null)
    assert.equal(person({}).inMain, true)
    assert.equal(reasonOf({ repeat: true, deviceSeen: true }), "repeat")
    assert.equal(reasonOf({ deviceSeen: true, familiarity: "yes" }), "seenOnDevice")
    assert.equal(reasonOf({ abortAt: "ready3" }), "round3NotReached")
    assert.equal(reasonOf({ abortAt: "start" }), "round3NotReached")
    assert.equal(reasonOf({ round3: "disturbed" }), "round3Disturbed")
    assert.equal(reasonOf({ round3: "stall" }), "round3Disturbed")
    // the exit on the round-3 number page: no number, no answer yet
    assert.equal(reasonOf({ abortAt: "count3" }), "endedEarly")
    assert.equal(reasonOf({ abortAt: "report3" }), "endedEarly")
    assert.equal(reasonOf({ abortAt: "shape3", report3: "yes" }), "endedEarly")
    // "no" is an answer: an exit after it keeps a valid value
    const afterNo = person({ abortAt: "shape3", report3: "no" })
    assert.equal(afterNo.notInMainReason, null)
    assert.equal(afterNo.noticed3, 0)
    assert.equal(afterNo.inMain, true)
    assert.equal(reasonOf({ seen4: "nothing" }), "round4Missed")
    assert.equal(reasonOf({ seen4: "circle", counts: [18, 19, 2] }), "round4Missed")
    assert.equal(reasonOf({ seen4: "skipped" }), null)
    assert.equal(reasonOf({ counts: [18, 19, 8] }), "countImplausible")
    assert.equal(reasonOf({ counts: [18, 19, 28] }), "countImplausible")
    assert.equal(reasonOf({ counts: [18, 19, 9] }), null)
    assert.equal(reasonOf({ report3: "skipped" }), "noAnswer")
    assert.equal(reasonOf({ report3: "yes", shape3: "skipped" }), "noAnswer")
    assert.equal(reasonOf({ familiarity: "yes" }), "familiar")
    assert.equal(reasonOf({ familiarity: "unsure" }), null)
    assert.equal(reasonOf({ familiarity: "skipped" }), null)
    assert.equal(reasonOf({ familiarity: null, abortAt: "familiarity" }), null)
    // the order: a familiar run with round 4 missed is round4Missed
    assert.equal(reasonOf({ familiarity: "yes", seen4: "nothing" }), "round4Missed")
    assert.deepEqual([...CB_REASONS], ["repeat", "seenOnDevice", "round3NotReached", "round3Disturbed", "endedEarly", "round4Missed", "countImplausible", "noAnswer", "familiar"])
    assert.equal(cbReasonOf({ repeat: false, deviceSeenBefore: false, round3Status: "complete", aborted: false, report3: "yes", shape3: "cross", seen4: "cross", countPlausible3: true, familiarity: "no" }), null)
    // "everyone": the comparison and the runs out only for prior knowledge
    assert.equal(cbNoticedEveryone(person({ familiarity: "yes", report3: "yes", shape3: "cross" })), 100)
    assert.equal(cbNoticedEveryone(person({ familiarity: "yes", report3: "no" })), 0)
    assert.equal(cbNoticedEveryone(person({ seen4: "nothing" })), null)
    assert.equal(cbNoticedEveryone(person({})), 0)
    assert.equal(cbNoticedInMain(person({ familiarity: "yes" })), null)
})

test("the summary: the specification's keys without reducedMotion (46), from hand-made runs (a complete run, a disturbed round 3, a stall, restarts, a skipped run)", () => {
    const complete = person({ colour: "black", report3: "yes", shape3: "cross", counts: [17, 20, 21], language: "de" })
    assert.deepEqual(Object.keys(complete), [...CB_SUMMARY_KEYS])
    assert.equal(CB_SUMMARY_KEYS.length, 46)
    assert.ok(!(CB_SUMMARY_KEYS as readonly string[]).includes("reducedMotion"))
    assert.equal(complete.uiLanguage, "de")
    assert.equal(complete.materialVersion, "cb-shapes-1")
    assert.equal(complete.generatorVersion, "cb-gen-1")
    assert.equal(complete.countedColour, "black")
    assert.equal(complete.seed, 4242)
    assert.equal(complete.crossDirection, cbCrossDirection(4242))
    assert.equal(complete.trueCount3, 18)
    assert.equal(complete.count3, 21)
    assert.equal(complete.countError3, 3)
    assert.equal(complete.countPlausible3, true)
    assert.equal(complete.noticed3, 100)
    assert.equal(complete.detected4, 100)
    assert.equal(complete.shapeOrder3, "circle,cross,letterE,triangle")
    assert.equal(complete.shapeOrder4, "triangle,letterE,cross,circle")
    assert.equal(complete.msReport3, 4321)
    assert.equal(complete.round3Status, "complete")
    assert.equal(complete.round3DisturbReason, null)
    assert.equal(complete.complete, true)
    assert.equal(complete.skipped, false)
    assert.equal(complete.studyInterrupted, false)
    assert.equal(complete.frameMs, 16.7)
    assert.equal(complete.longFrames3, 0)
    assert.equal(complete.maxGapCrossMs, 16.8)
    assert.equal(complete.crossShownMs, 4983)
    assert.equal(complete.durationSec, 151)
    assert.equal(complete.viewport, "390x844@3")
    assert.equal(complete.suspectCount, 0)
    assert.equal(complete.timeoutRate, 0)
    assert.equal(complete.qualityExclude, false)
    assert.equal(complete.abortPhase, null)

    const disturbed = person({ round3: "disturbed", report3: "no", shape3: "cross" })
    assert.equal(disturbed.round3Status, "disturbed")
    assert.equal(disturbed.round3DisturbReason, "hidden")
    assert.equal(disturbed.count3, null)
    assert.equal(disturbed.countPlausible3, null)
    assert.equal(disturbed.studyInterrupted, true)
    assert.equal(disturbed.inMain, false)
    assert.equal(disturbed.noticed3, 0)
    const stall = person({ round3: "stall" })
    assert.equal(stall.round3DisturbReason, "stall")
    assert.equal(stall.count3, 18)
    assert.equal(stall.longFrames3, 1)
    assert.equal(stall.maxGapCrossMs, 612.4)
    const restarted = person({ restarts: 2 })
    assert.equal(restarted.restarts, 2)
    assert.equal(restarted.inMain, true)
    const skipped = person({ abortAt: "count1" })
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.aborted, true)
    assert.equal(skipped.abortPhase, "count1")
    assert.equal(skipped.trueCount1, 18)
    assert.equal(skipped.trueCount3, null)
    assert.equal(skipped.round3Status, "notReached")
    assert.equal(skipped.complete, false)
    const repeat = person({ repeat: true })
    assert.equal(repeat.qualityExclude, true)
    // no records at all: still the 46 keys, nothing invented
    const empty = computeCountingBouncesSummary([])
    assert.equal(Object.keys(empty).length, 46)
    assert.equal(empty.uiLanguage, null)
    assert.equal(empty.inMain, false)
})

test("the worst case keeps the server's limits: 46 keys (at most 50), strings of at most 400 characters, a body of at most 16 KB; suspectCount and timeoutRate stay 0", () => {
    const worst = person({ viewport: "9".repeat(500), seed: 2147483647, language: "de", report3: "yes", shape3: "letterE", seen4: "triangle", familiarity: "unsure", restarts: 50 })
    assert.equal(Object.keys(worst).length, 46)
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    assert.equal((worst.viewport as string).length, 40)
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD12", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: COUNTING_BOUNCES_TASK_VERSION, summary: worst,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 11, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 390, viewportHeight: 844 }, sentAtIso: ISO
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(worst.suspectCount, 0)
    assert.equal(worst.timeoutRate, 0)
})

// --- statistics -------------------------------------------------------------------------------------

test("Wilson and Newcombe of the module equal the platform's group comparison within 1e-9 (30 random classes with at least 2 per colour); points as the dashboard shows them", () => {
    const random = seededRandom(5301)
    const definition = countingBouncesPresenter.groups!
    for (let index = 0; index < 30; index++) {
        const nWhite = 2 + Math.floor(random() * 14)
        const nBlack = 2 + Math.floor(random() * 14)
        const hitsWhite = Math.floor(random() * (nWhite + 1))
        const hitsBlack = Math.floor(random() * (nBlack + 1))
        const summaries: Array<Record<string, unknown>> = [
            ...Array.from({ length: nWhite }, (_, at) => ({ countedColour: "white", inMain: true, noticed3: at < hitsWhite ? 100 : 0 })),
            ...Array.from({ length: nBlack }, (_, at) => ({ countedColour: "black", inMain: true, noticed3: at < hitsBlack ? 100 : 0 }))
        ]
        const comparison = buildGroupComparisonForDefinition(definition, rowsOf(summaries), assignedOf(summaries))
        const outcome = comparison.outcomes[0]
        const white = cbWilson(hitsWhite, nWhite)!
        const black = cbWilson(hitsBlack, nBlack)!
        const platformWhite = outcome.groups.find((group) => group.id === "white")!.metric!
        const platformBlack = outcome.groups.find((group) => group.id === "black")!.metric!
        for (const [own, platform] of [[white, platformWhite], [black, platformBlack]] as const) {
            assert.ok(Math.abs(own.mean - platform.mean) < 1e-9)
            assert.ok(Math.abs(own.ciLow - platform.ciLow) < 1e-9)
            assert.ok(Math.abs(own.ciHigh - platform.ciHigh) < 1e-9)
            assert.equal(own.count, platform.count)
        }
        const difference = cbNewcombe(white, black)
        assert.ok(Math.abs(difference.estimate - (outcome.difference.estimate as number)) < 1e-9)
        assert.ok(Math.abs(difference.ciLow - (outcome.difference.ciLow as number)) < 1e-9)
        assert.ok(Math.abs(difference.ciHigh - (outcome.difference.ciHigh as number)) < 1e-9)
        assert.equal(outcome.difference.minuend, "black")
        assert.equal(outcome.difference.subtrahend, "white")
    }
    // the specification's worked examples (Newcombe, z = 1.96)
    const example = (whiteHits: number, whiteN: number, blackHits: number, blackN: number) => {
        const result = cbNewcombe(cbWilson(whiteHits, whiteN)!, cbWilson(blackHits, blackN)!)
        return [result.estimate, result.ciLow, result.ciHigh].map((value) => Math.round(value * 10) / 10)
    }
    assert.deepEqual(example(2, 8, 7, 8), [62.5, 13.9, 83.1])
    assert.deepEqual(example(4, 15, 13, 15), [60, 24.8, 78.5])
    assert.deepEqual(example(9, 20, 15, 20), [30, -0.2, 53.6])
    assert.equal(cbSignedWhole(45.4), "+45")
    assert.equal(cbSignedWhole(-3.2), "-3")
    assert.equal(cbSignedWhole(-0.4), "0")
    assert.equal(cbSignedWhole(0), "0")
    assert.equal(cbWilson(0, 0), null)
    assert.deepEqual(cbWilson(1, 1), { mean: 100, ciLow: 100, ciHigh: 100, count: 1 })
})

// --- the class view -------------------------------------------------------------------------------

// white in the comparison: 2 yes + cross, 1 yes + circle, 1 no + cross, 2 no + triangle;
// black: 4 yes + cross, 1 no + no shape; out: familiar (black), round 4 missed (white),
// count implausible (white), ended early (black), disturbed (white), seen on the
// device (black), no answer (white), not reached (black) and a repeat (excluded)
function classOf(): { counted: Array<Record<string, unknown>>; excluded: Array<Record<string, unknown>> } {
    const all = [
        person({ colour: "white", report3: "yes", shape3: "cross" }),
        person({ colour: "white", report3: "yes", shape3: "cross", language: "de" }),
        person({ colour: "white", report3: "yes", shape3: "circle" }),
        person({ colour: "white", report3: "no", shape3: "cross", familiarity: "unsure" }),
        person({ colour: "white", report3: "no", shape3: "triangle" }),
        person({ colour: "white", report3: "no", shape3: "triangle", familiarity: "skipped" }),
        person({ colour: "black", report3: "yes", shape3: "cross" }),
        person({ colour: "black", report3: "yes", shape3: "cross", language: "de" }),
        person({ colour: "black", report3: "yes", shape3: "cross" }),
        person({ colour: "black", report3: "yes", shape3: "cross" }),
        person({ colour: "black", report3: "no", shape3: "skipped" }),
        person({ colour: "black", report3: "yes", shape3: "cross", familiarity: "yes" }),
        person({ colour: "white", report3: "no", shape3: "circle", seen4: "nothing" }),
        person({ colour: "white", report3: "no", counts: [18, 19, 3] }),
        person({ colour: "black", abortAt: "count3" }),
        person({ colour: "white", round3: "disturbed" }),
        person({ colour: "black", deviceSeen: true, report3: "yes", shape3: "cross" }),
        person({ colour: "white", report3: "skipped" }),
        person({ colour: "black", abortAt: "round2" }),
        person({ colour: "white", repeat: true, report3: "yes", shape3: "cross" })
    ]
    return { counted: all.filter((summary) => summary.qualityExclude !== true), excluded: all.filter((summary) => summary.qualityExclude === true) }
}

test("the class view: Wilson per colour and Newcombe for black minus white over the persons in the comparison; the table per group (3 + 7 rows, 3 + 5 on the projector); the answer patterns 5 x 2 with the share row; the cards; the methods block counts every reason", () => {
    const { counted, excluded } = classOf()
    const comparison = buildGroupComparison(TASK, rowsOf([...counted, ...excluded]), assignedOf([...counted, ...excluded]))!
    const outcome = comparison.outcomes[0]
    const white = outcome.groups.find((group) => group.id === "white")!
    const black = outcome.groups.find((group) => group.id === "black")!
    assert.equal(white.evaluable, 6)
    assert.equal(black.evaluable, 5)
    assert.ok(Math.abs(white.metric!.mean - 100 * 2 / 6) < 1e-9)
    assert.equal(black.metric!.mean, 80)
    const expected = cbNewcombe(cbWilson(2, 6)!, cbWilson(4, 5)!)
    assert.ok(Math.abs((outcome.difference.estimate as number) - expected.estimate) < 1e-9)
    assert.equal(outcome.emptyGroup, false)
    assert.equal(outcome.smallGroups, false)
    assert.equal(outcome.emptyKey, `${PRESENTER}.emptyStates.counting_bounces_groups`)
    assert.equal(outcome.scopeKey, `${DESIGN}.scope`)
    assert.deepEqual(outcome.plot.range, { min: 0, max: 100 })
    assert.equal(outcome.plot.bars, true)
    assert.equal(comparison.captionKey, `${DESIGN}.caption`)
    // the table: assigned, completed, the task's 7 rows, excluded (the projector leaves 2 out)
    const table = comparison.table!
    assert.deepEqual(table.rows.map((row) => row.id), ["assigned", "completed", "inMain", "reportYes", "choseCross", "detected4", "familiar", "noticedFamiliar", "countPlausible", "excluded"])
    assert.deepEqual(table.rows.filter((row) => row.projector === false).map((row) => row.id), ["noticedFamiliar", "countPlausible"])
    const cell = (id: string, level: string) => table.rows.find((row) => row.id === id)!.cells[level]!
    assert.deepEqual(cell("assigned", "white"), { amount: 11, n: 11 })
    assert.deepEqual(cell("completed", "black"), { amount: 9, n: 9 })
    assert.deepEqual(cell("excluded", "white"), { amount: 1, n: 1 })
    assert.equal(cell("inMain", "white").amount, 6)
    assert.equal(cell("inMain", "black").amount, 5)
    assert.equal(cell("reportYes", "white").amount, 50)
    assert.equal(cell("reportYes", "black").amount, 80)
    assert.equal(cell("choseCross", "white").amount, 50)
    assert.equal(cell("choseCross", "black").n, 4)
    assert.deepEqual(cell("noticedFamiliar", "black"), { amount: 100, n: 1 })
    // the snapshot: cards, the answer patterns, the lines, the methods block
    const presenter = presenterOf(counted, excluded)
    assert.equal(presenter.hero.metric!.count, 11)
    assert.deepEqual(presenter.cards.map((card) => card.id), ["bothNoticed", "bothYes", "round4Cross"])
    assert.equal(presenter.cards[0].metric!.count, 11)
    assert.ok(Math.abs(presenter.cards[0].metric!.mean - 600 / 11) < 1e-9)
    assert.ok(Math.abs(presenter.cards[1].metric!.mean - 700 / 11) < 1e-9)
    const levels = presenter.levelCounts!
    assert.deepEqual(levels.columns.map((column) => column.id), ["white", "black"])
    assert.deepEqual(Object.fromEntries(levels.rows.map((row) => [row.id, row.totals])), { yesCross: [2, 4], yesOther: [1, 0], noCross: [1, 0], noOther: [2, 0], noNone: [0, 1] })
    assert.deepEqual(levels.shares![0].values, [33.3, null])
    assert.equal(cbAnswerPattern(person({ report3: "yes", shape3: "skipped" })), null)
    const methods = Object.fromEntries(presenter.methods!.rows.map((row) => [row.id, row.amount]))
    assert.deepEqual(
        { seenOnDevice: methods.seenOnDevice, round3NotReached: methods.round3NotReached, round3Disturbed: methods.round3Disturbed, endedEarly: methods.endedEarly, round4Missed: methods.round4Missed, countImplausible: methods.countImplausible, noAnswer: methods.noAnswer, familiar: methods.familiar, repeats: methods.repeats },
        { seenOnDevice: 1, round3NotReached: 1, round3Disturbed: 1, endedEarly: 1, round4Missed: 1, countImplausible: 1, noAnswer: 1, familiar: 1, repeats: 1 }
    )
    assert.equal(methods.runsDe, 2)
    assert.equal(methods.runsEn, 17)
    assert.equal(methods.famYes, 1)
    assert.equal(methods.famUnsure, 1)
    assert.equal(methods.famSkipped, 1)
    assert.equal(methods.frameMs, 16.7)
    assert.equal(methods.duration, 151)
    assert.equal(cbCountError(person({ counts: [17, 21, 18] })), 1)
    assert.equal(presenter.methods!.rows.length, 21)
    assert.ok(!presenter.methods!.rows.some((row) => row.id === "reducedMotion"))
})

test("the lines under the comparison: the interval from 2 per colour, 'everyone' only with a person with prior knowledge, the checks; the small-group line only while no colour has 1–4 and one has 5–9 (never beside the platform's line)", () => {
    const { counted } = classOf()
    const lines = countingBouncesAnnotations(counted)
    assert.deepEqual(lines.map((line) => line.id), ["cbInterval", "cbEveryone", "cbChecks", "cbSmallGroups"])
    const interval = cbNewcombe(cbWilson(2, 6)!, cbWilson(4, 5)!)
    assert.deepEqual(lines[0].params, { diff: cbSignedWhole(interval.estimate), low: cbSignedWhole(interval.ciLow), high: cbSignedWhole(interval.ciHigh) })
    const everyone = cbNewcombe(cbWilson(2, 6)!, cbWilson(5, 6)!)
    assert.deepEqual(lines[1].params, { blackNoticed: 5, blackCount: 6, whiteNoticed: 2, whiteCount: 6, diff: cbSignedWhole(everyone.estimate), low: cbSignedWhole(everyone.ciLow), high: cbSignedWhole(everyone.ciHigh) })
    // round 4 answered by everyone who reached it; prior knowledge answered by yes / no / not sure
    const answered4 = counted.filter((summary) => typeof summary.seen4 === "string" && summary.seen4 !== "skipped").length
    assert.deepEqual(lines[2].params, { chose: answered4 - 1, answered4, yes: 1, answeredFam: counted.filter((summary) => ["yes", "no", "unsure"].includes(String(summary.familiarity))).length, unsure: 1 })
    assert.equal(lines[3].tone, "caution")
    // without anyone with prior knowledge: no "everyone"
    assert.ok(!countingBouncesAnnotations(counted.filter((summary) => summary.notInMainReason !== "familiar")).some((line) => line.id === "cbEveryone"))
    const make = (whiteCount: number, blackCount: number) => [
        ...Array.from({ length: whiteCount }, () => person({ colour: "white" })),
        ...Array.from({ length: blackCount }, () => person({ colour: "black", report3: "yes", shape3: "cross" }))
    ]
    const small = (whiteCount: number, blackCount: number) => {
        const summaries = make(whiteCount, blackCount)
        const platform = buildGroupComparison(TASK, rowsOf(summaries), assignedOf(summaries))!.outcomes[0].smallGroups
        const own = countingBouncesAnnotations(summaries).some((line) => line.id === "cbSmallGroups")
        return { platform, own }
    }
    assert.deepEqual(small(3, 7), { platform: true, own: false })
    assert.deepEqual(small(1, 9), { platform: true, own: false })
    assert.deepEqual(small(5, 9), { platform: false, own: true })
    assert.deepEqual(small(0, 6), { platform: false, own: true })
    assert.deepEqual(small(10, 12), { platform: false, own: false })
    // the interval needs 2 per colour
    assert.ok(!countingBouncesAnnotations(make(1, 9)).some((line) => line.id === "cbInterval"))
    assert.ok(countingBouncesAnnotations(make(2, 2)).some((line) => line.id === "cbInterval"))
    assert.deepEqual(countingBouncesAnnotations([]), [])
})

test("1 against 9 (0 of 1 white, 8 of 9 black): with minEvaluable the difference stays open with the outcome's own text and no direction; the empty states: nothing received, nobody in the comparison, only repeats", () => {
    const summaries = [
        person({ colour: "white", report3: "no" }),
        ...Array.from({ length: 8 }, () => person({ colour: "black", report3: "yes", shape3: "cross" })),
        person({ colour: "black", report3: "no" })
    ]
    const outcome = buildGroupComparison(TASK, rowsOf(summaries), assignedOf(summaries))!.outcomes[0]
    assert.equal(outcome.difference.estimate, null)
    assert.equal(outcome.difference.ciLow, null)
    assert.equal(outcome.emptyGroup, true)
    assert.equal(outcome.emptyKey, `${PRESENTER}.emptyStates.counting_bounces_groups`)
    // both shares stay with their values
    assert.equal(outcome.groups.find((group) => group.id === "white")!.metric!.mean, 0)
    assert.ok(Math.abs(outcome.groups.find((group) => group.id === "black")!.metric!.mean - 800 / 9) < 1e-9)
    assert.equal(getPresenterDefinition(TASK)!.groups!.outcomes[0].minEvaluable, 2)
    // the empty states
    assert.equal(buildInstructorPresenterData(TASK, [], {}, []), null)
    const nobody = presenterOf([person({ deviceSeen: true }), person({ abortAt: "ready2" })])
    assert.equal(nobody.hero.metric, null)
    assert.equal(nobody.emptyKey, `${PRESENTER}.emptyStates.counting_bounces`)
    assert.ok(nobody.methods)
    const onlyRepeats = presenterOf([], [person({ repeat: true })])
    assert.equal(onlyRepeats.emptyKey, `${PRESENTER}.emptyStates.counting_bounces_allExcluded`)
    // the generic presenter view never shows a plot for the task (the group view does)
    assert.equal(countingBouncesPresenter.plot, null)
    assert.equal(countingBouncesPresenter.groups!.factorKey, "countedColour")
    assert.deepEqual(countingBouncesPresenter.groups!.differenceBetween, ["white", "black"])
})

// --- simulation -----------------------------------------------------------------------------------

test("the simulation: 20,000 persons hit every rate of the specification's table within 3 points; the reconciler keeps the assigned colour and the seed's language; 'Simulate class' with 25 builds both groups", () => {
    const random = seededRandom(20261101)
    const people = Array.from({ length: 20000 }, (_, index) => computeCountingBouncesSummary(simulateCountingBouncesRecords(random, { countedColour: index % 2 === 0 ? "white" : "black", uiLanguage: "en" })))
    const near = (actual: number, target: number, label: string) => assert.ok(Math.abs(actual - target) <= 0.03, `${label}: ${actual.toFixed(4)} vs ${target}`)
    const share = <T>(list: T[], matches: (item: T) => boolean) => list.filter(matches).length / list.length
    const finished = people.filter((summary) => summary.familiarity !== null)
    for (const [answer, rate] of Object.entries(CB_SIMULATION.familiarity)) near(share(finished, (summary) => summary.familiarity === answer), rate, `familiarity ${answer}`)
    const patternOf = (summary: CountingBouncesSummary): string => {
        if (summary.report3 === "skipped") return "skipped"
        if (summary.report3 === "yes") return summary.shape3 === "cross" ? "yesCross" : "yesOther"
        return summary.shape3 === "cross" ? "noCross" : summary.shape3 === "skipped" ? "noNone" : "noOther"
    }
    const answered = people.filter((summary) => summary.report3 !== null)
    for (const [row, rows] of [
        ["white", answered.filter((summary) => summary.countedColour === "white" && summary.familiarity !== "yes")],
        ["black", answered.filter((summary) => summary.countedColour === "black" && summary.familiarity !== "yes")],
        ["familiar", answered.filter((summary) => summary.familiarity === "yes")]
    ] as const) {
        for (const [pattern, rate] of Object.entries(CB_SIMULATION.round3[row])) near(share(rows, (summary) => patternOf(summary) === pattern), rate, `${row} ${pattern}`)
    }
    const round4 = people.filter((summary) => summary.seen4 !== null)
    near(share(round4, (summary) => summary.seen4 === "cross"), CB_SIMULATION.round4.cross, "round 4 cross")
    near(share(round4, (summary) => summary.seen4 === "nothing"), CB_SIMULATION.round4.nothing, "round 4 nothing")
    near(share(round4, (summary) => summary.seen4 === "skipped"), CB_SIMULATION.round4.skipped, "round 4 skipped")
    near(share(round4, (summary) => summary.seen4 === "letterE" || summary.seen4 === "circle" || summary.seen4 === "triangle"), CB_SIMULATION.round4.other, "round 4 other")
    for (let count = 17; count <= 20; count++) near(share(people, (summary) => summary.trueCount3 === count), 0.25, `true count ${count}`)
    const counts = people.flatMap((summary) => [[summary.count1, summary.trueCount1], [summary.count2, summary.trueCount2]]).filter(([count, correct]) => count !== null && correct !== null) as Array<[number, number]>
    near(share(counts, ([count, correct]) => Math.abs(count - correct) >= 10), CB_SIMULATION.farOff, "far off")
    near(share(people, (summary) => summary.round3Status === "disturbed"), CB_SIMULATION.disturbed, "disturbed")
    near(share(people, (summary) => summary.deviceSeenBefore), CB_SIMULATION.deviceSeen, "seen on the device")
    near(share(people, (summary) => summary.aborted), CB_SIMULATION.endedEarly, "ended early")
    for (const frame of CB_SIMULATION.frames) near(share(people, (summary) => summary.frameMs === frame.ms), frame.share, `frame ${frame.ms}`)
    assert.ok(people.every((summary) => Object.keys(summary).length === 46 && summary.repeat === false && summary.suspectCount === 0))
    // the reconciler: the assigned colour, the seed's language, a fresh run
    const variant = reconcileSimulatedCountingBouncesSummary({ countedColour: "black", noticed3: 12345 }, { uiLanguage: "de", countedColour: "white" }, seededRandom(7))
    assert.equal(variant.countedColour, "black")
    assert.equal(variant.uiLanguage, "de")
    assert.notEqual(variant.noticed3, 12345)
    assert.equal(reconcileSimulatedCountingBouncesSummary({}, {}, seededRandom(8)).uiLanguage, "en")
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "CB0053", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: COUNTING_BOUNCES_TASK_VERSION, summary: person({ language: "de" }),
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 11, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: ISO
    }
    const rng = seededRandom(99)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { rng, clientId: `sim-${index}`, summaryId: `sim-${index}`, assignment: { countedColour: index % 2 === 0 ? "white" : "black" } }))
    const summaries = events.map((event) => event.summary as Record<string, unknown>)
    for (const [index, summary] of summaries.entries()) {
        assert.equal(summary.countedColour, index % 2 === 0 ? "white" : "black")
        assert.equal(summary.uiLanguage, "de")
        assert.equal(Object.keys(summary).length, 46)
        assert.equal(summary.inMain, summary.notInMainReason === null)
    }
    const comparison = buildGroupComparison(TASK, rowsOf(summaries), assignedOf(summaries))!
    assert.ok(comparison.outcomes[0].groups.every((group) => group.evaluable > 0))
})

// --- texts -------------------------------------------------------------------------------------------

const FORBIDDEN_BEFORE_ROUND_3 = /Kreuz|unerwartet|Aufmerksamkeit|Gorilla|übersehen|bemerk|blind|Auflösung|Überraschung|\bcross\b|unexpected|attention|\bmiss(ed|ing)?\b|\bnotic|explanation|reveal|surprise/i

test("blindness: the instructions, the preview, the student-visible catalogue texts and every runner text up to the end of the round-3 number page name neither the cross nor the unexpected, attention, noticing or a later explanation (DE and EN); the answer symbols have the same area", () => {
    for (const language of MATERIAL_LANGUAGES) {
        for (const colour of ["white", "black"] as const) {
            for (const text of cbPreCriticalTexts(CB_MATERIALS[language], colour)) assert.doesNotMatch(text, FORBIDDEN_BEFORE_ROUND_3, `${language}: ${text}`)
        }
    }
    const instructions = Object.entries(TASK_RUNTIME_COPY_DE[TASK].instructions?.exact ?? {}).flat()
    // since v0.23 the runner block also holds the material's interface texts,
    // the later ones included (the end and the saved notice name the shared
    // explanation); they are checked with the material above, so the preview
    // check leaves out the English texts that only come after round 3
    const preCritical = new Set((["white", "black"] as const).flatMap((colour) => cbPreCriticalTexts(CB_MATERIALS.en, colour)))
    const later = new Set(cbAllTexts(CB_MATERIALS.en).filter((text) => !preCritical.has(text)))
    const preview = Object.entries(TASK_RUNTIME_COPY_DE[TASK].runner?.exact ?? {}).filter(([english]) => !later.has(english)).flat()
    assert.ok(instructions.length >= 10)
    for (const text of [...instructions, ...preview]) assert.doesNotMatch(text, FORBIDDEN_BEFORE_ROUND_3, text)
    // the instructions and the preview as rendered (English in the code)
    const runnerSource = source("src/lib/tasks/counting_bounces.tsx")
    const instructionsBlock = runnerSource.slice(runnerSource.indexOf("const InstructionsComp"), runnerSource.indexOf("// --- runner pieces"))
    assert.ok(instructionsBlock.includes("data-cb-instructions") && instructionsBlock.includes("data-cb-preview"))
    assert.doesNotMatch(instructionsBlock.replace(/\/\/.*$/gm, ""), FORBIDDEN_BEFORE_ROUND_3)
    for (const messages of [en, de]) {
        for (const key of ["displayName", "description", "mobileTouchHint"]) assert.doesNotMatch(lookup(messages, `tasks.meta.${TASK}.${key}`), FORBIDDEN_BEFORE_ROUND_3, key)
        assert.doesNotMatch(lookup(messages, `tasks.library.${TASK}.principle`), FORBIDDEN_BEFORE_ROUND_3)
    }
    assert.equal(lookup(de, `tasks.meta.${TASK}.displayName`), "Abpraller zählen")
    assert.equal(lookup(en, `tasks.meta.${TASK}.displayName`), "Counting Bounces")
    // the shape question and the word for the cross first come after question 1
    assert.ok(cbPreCriticalTexts(CB_MATERIALS.de, "white").every((text) => !/kreuz/i.test(text)))
    assert.equal(CB_MATERIALS.de.shapeNames.cross, "Kreuz")
    assert.match(runnerSource, /phase === "shape3" && \(/)
    for (const shape of ["cross", "letterE", "triangle"] as const) assert.ok(Math.abs(cbSymbolArea(shape) - 252) < 1e-9, shape)
    assert.ok(Math.abs(cbSymbolArea("circle") - 252.2) < 0.05)
    assert.equal(cbLanguage("de-AT"), "de")
    assert.equal(cbLanguage("fr"), "en")
    assert.equal(getCbMaterial(undefined).language, "en")
})

test("the localisation guard: no German text of the module equals a runtime-copy key of any task, and the task's tables leave every German text as it is (runner, result and panel)", () => {
    const keys = new Set<string>()
    for (const taskName of Object.keys(TASK_RUNTIME_COPY_DE)) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
        }
    }
    const german = cbAllTexts(CB_MATERIALS.de)
    assert.ok(german.length > 90, `${german.length}`)
    for (const text of german) assert.ok(!keys.has(text), `${text} is a runtime-copy key`)
    for (const word of ["Ja", "Nein", "Weiter", "E", "Kreuz", "Kreis", "Dreieck", "Nichts weiter", "Nicht sicher", "Runde"]) assert.ok(!keys.has(word), word)
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const text of german) assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
        // the numbers of the feedback line and the table
        for (const text of ["18", "19", "–", "In Runde 2 hast du 21 gezählt. Richtig waren 19."]) assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
    }
    // the instructions and the preview: English in the code, German by the runtime copy
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions")
    assert.equal(applyRuntimeReplacements("Counting Bounces", instructions), "Abpraller zählen")
    assert.equal(applyRuntimeReplacements("How to answer", instructions), "So antwortest du")
    assert.equal(applyRuntimeReplacements(`Rounds: 4, about 16${NB}seconds each`, instructions), `Runden: 4, je etwa 16${NB}Sekunden`)
    assert.equal(applyRuntimeReplacements("Example: the field with the shapes", getRuntimeReplacementTable("de", TASK, "runner")), "Beispiel: das Feld mit den Formen")
})

// every shipped text of the task: material, catalogue and library texts, the
// presenter's and design's messages, the runtime copy and the wish
function shippedTexts(): string[] {
    const messageTexts = (messages: Messages) => {
        const presenter = (((messages.pages as Messages).instructorSession as Messages).results as Messages).presenter as Record<string, unknown>
        const own = Object.values(presenter).flatMap((group) => (group && typeof group === "object" ? Object.entries(group as Record<string, unknown>).filter(([key]) => key.startsWith("cb") || key.startsWith("counting_bounces")).flatMap(([, value]) => leaves(value)) : []))
        return [
            ...leaves((messages.tasks as Record<string, Record<string, unknown>>).meta[TASK]),
            ...leaves((messages.tasks as Record<string, Record<string, unknown>>).library[TASK]),
            ...own,
            ...leaves((((messages.pages as Messages).instructorSession as Messages).design as Messages).counting_bounces),
            lookup(messages, `pages.instructorSession.projector.taskPanel.${TASK}`),
            lookup(messages, `pages.instructorSession.projector.taskPanelTitle.${TASK}`),
            lookup(messages, "pages.result.resultCard.heldCountingBouncesInterrupted"),
            lookup(messages, `pages.result.classComparison.groupsTaskCaptions.${TASK}`)
        ]
    }
    const runtime = TASK_RUNTIME_COPY_DE[TASK]
    const runtimeTexts = RUNTIME_SECTIONS.flatMap((section) => Object.entries(runtime[section]?.exact ?? {}).flatMap(([key, value]) => [key, value]))
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "inattentional_blindness")!
    return [...cbAllTexts(CB_MATERIALS.de), ...cbAllTexts(CB_MATERIALS.en), ...messageTexts(en), ...messageTexts(de), ...runtimeTexts, wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? ""]
}

test("no shipped text carries a verification marker, and every number keeps its unit on the same line", () => {
    const texts = shippedTexts()
    assert.ok(texts.length > 300, `${texts.length}`)
    const breakable = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
    for (const text of texts) {
        assert.doesNotMatch(text, /zu prüfen|to verify/i, text)
        assert.doesNotMatch(text, breakable, text)
    }
    // the runner's, the result's and the panel's seconds as well
    for (const text of [...cbAllTexts(CB_MATERIALS.de), ...cbAllTexts(CB_MATERIALS.en)]) assert.doesNotMatch(text, /\d (Sekunden|seconds)/, text)
    assert.ok(texts.some((text) => text.includes(`5${NB}Sekunden`)))
    assert.ok(texts.some((text) => text.includes(`50${NB}%`)))
})

test("the literature check (W2, entry 53): 'Must change' 1–4 in the shipped texts, only confirmed citations, no figures of the studies", () => {
    const texts = shippedTexts()
    const all = texts.join(" ")
    // 1 and 2: the reason sentences without "as in the original study"
    assert.equal(CB_MATERIALS.de.result.reasons.round4Missed, "In Runde 4, ohne Zählaufgabe, hast du eine andere Antwort als das Kreuz gewählt. Für den Vergleich zählen nur Durchgänge, in denen das Kreuz dort gesehen wurde; sonst ließe sich nicht ausschließen, dass es auf dem Bildschirm schlecht zu sehen war.")
    assert.equal(CB_MATERIALS.en.result.reasons.round4Missed, "In round 4, without counting, you chose another answer than the cross. The comparison only includes runs in which the cross was seen there; otherwise it could not be ruled out that it was hard to see on the screen.")
    assert.match(CB_MATERIALS.de.result.reasons.familiar, /^Du kanntest nach eigener Angabe schon eine solche Aufgabe\. Für den Vergleich zählen nur Personen ohne Vorkenntnis, denn wer solche Vorführungen kennt, rechnet mit etwas Unerwartetem\. Dein Durchgang steht in der Zeile „Mit allen, auch mit Vorkenntnis“\.$/)
    assert.match(CB_MATERIALS.en.result.reasons.familiar, /^By your own account you already knew such a task\. The comparison includes only people without prior knowledge, because someone who knows such demonstrations expects something unexpected\. Your run is in the line ‘Everyone, including prior knowledge’\.$/)
    // 3: the teaching note names the rules as the task's own
    assert.ok(lookup(de, `tasks.library.${TASK}.teachingNote`).includes("Personen, die in Runde 4 eine andere Antwort als das Kreuz gaben oder solche Aufgaben schon kannten, zählen nicht mit: Wer solche Vorführungen kennt"))
    assert.ok(taskLibraryInfo[TASK].teachingNote!.includes("People who gave another answer than the cross in round 4 or already knew such tasks do not count: someone who knows such demonstrations"))
    // 4: the methods description without the clause on the template's rules
    assert.ok(lookup(de, `${PRESENTER}.methodsDescriptions.${TASK}`).includes("oder solche Aufgaben nach eigener Angabe schon kannte. Bemerkt heißt:"))
    assert.ok(lookup(en, `${PRESENTER}.methodsDescriptions.${TASK}`).includes("or by their own account already knew such tasks. Noticed means"))
    assert.doesNotMatch(all, /Originalstudie|original study|wie in der Vorlage|aus der Vorlage|as in the template/i)
    // the citations of the shipped texts are the whitelist's
    const cited = new Set<string>()
    for (const text of texts) for (const match of text.matchAll(/([A-Z][\p{L}]+(?: et al\.)?(?: (?:&|und) [A-Z][\p{L}]+)?),? \(?(\d{4})\)?/gu)) cited.add(`${match[1]} ${match[2]}`)
    const allowed = new Set(["Most et al. 2001", "Most et al. 2005", "Simons 2010", "Wolfe 1999", "Ward & Scholl 2015", "Kreitz et al. 2015"])
    for (const citation of cited) assert.ok(allowed.has(citation), citation)
    assert.ok(cited.has("Most et al. 2001") && cited.has("Simons 2010") && cited.has("Kreitz et al. 2015"))
    // no figures of Simons & Chabris (1999), Most et al. (2001), Simons (2010) or Drew et al. (2013)
    assert.doesNotMatch(all, /\b(6|94|58|27|56|17|29)\s?%/)
    assert.doesNotMatch(all, /23 (von|of) (23|41)|Chabris|Drew|Stothart|Memmert|Nartker|Hyman/)
    assert.doesNotMatch(all, /in Anlehnung an Simons/)
})

// --- registration ---------------------------------------------------------------------------------------

test("the registration: experimental, held until the reveal, closed by it, not listed in the rankings (notRanked: a session with a condition is never published), no settings, the server's colour in blocks of two, the stage, the result-page maps, the library, the icon and the wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.deepEqual(definition.distribution.steps, { min: 0, max: 100, step: 100 })
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.distribution.label, "Cross noticed (%)")
    assert.equal(definition.distribution.getValue(person({ report3: "yes", shape3: "cross" })), 100)
    assert.equal(definition.distribution.getValue(person({ familiarity: "yes" })), null)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.validateConfig({ anything: 1 }), {})
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.deepEqual(definition.minStage, { width: 324, height: 420, chrome: { width: 16, height: 40 } })
    assert.deepEqual({ ...CB_STAGE, chrome: { ...CB_STAGE.chrome } }, { width: 324, height: 420, chrome: { width: 16, height: 40 } })
    assert.equal(definition.displayName, "Counting Bounces")
    assert.equal(definition.instructorName, "Inattentional blindness: the unexpected cross")
    assert.equal(lookup(de, `tasks.meta.${TASK}.instructorName`), "Unaufmerksamkeitsblindheit: das unerwartete Kreuz")
    assert.equal(lookup(de, `tasks.meta.${TASK}.mobileTouchHint`), "Schau auf das Feld und zähle im Kopf; tippe nach jeder Runde die Zahl ein. Hochformat ist in Ordnung.")
    // the condition: countedColour in random blocks of two
    const design = getAssignmentDesign(definition, {})
    assert.ok(hasCondition(design))
    assert.deepEqual({ key: design!.condition!.key, levels: [...design!.condition!.levels] }, { key: "countedColour", levels: ["white", "black"] })
    assert.equal(design!.counterbalance, undefined)
    const state = createAssignmentState(design!)
    const random = seededRandom(31)
    const seen = { white: 0, black: 0 }
    for (let student = 1; student <= 12; student++) {
        const level = allocateAssignment(design!, state, `student-${student}`, random).countedColour as "white" | "black"
        seen[level] += 1
        if (student % 2 === 0) assert.deepEqual(seen, { white: student / 2, black: student / 2 })
    }
    // the library
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "attention_selection")
    assert.equal(library.teachingLevel, "Introductory")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.discussionQuestions?.length, 3)
    assert.equal(library.principle, "Watching moving shapes and keeping count.")
    assert.ok(getTaskIcon(TASK))
    assert.match(source("src/lib/tasks/taskIcons.ts"), /\n {4}counting_bounces: Volleyball,/)
    // the result page: the held lines, the glossary of points and signs, no class decimals
    const resultPage = source("src/app/_screens/result-page.tsx")
    assert.match(resultPage, /counting_bounces: \["points", "negative"\],/)
    assert.match(resultPage, /counting_bounces: "resultCard\.heldAnswers",/)
    assert.match(resultPage, /counting_bounces: "resultCard\.heldFinished",/)
    assert.match(resultPage, /counting_bounces: "resultCard\.heldCountingBouncesInterrupted",/)
    assert.equal((resultPage.match(/counting_bounces:/g) ?? []).length, 4)
    // the task module: the replay panel by its keys, the result hint for every run (the specification keeps it)
    const runnerSource = source("src/lib/tasks/counting_bounces.tsx")
    assert.match(runnerSource, /labelKey: "pages\.instructorSession\.projector\.taskPanel\.counting_bounces"/)
    assert.match(runnerSource, /titleKey: "pages\.instructorSession\.projector\.taskPanelTitle\.counting_bounces"/)
    assert.doesNotMatch(runnerSource, /resultHintFor/)
    // the wish: built, with the release, the task and a description without the object's colour, shape or path
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "inattentional_blindness")!
    assert.equal(wish.status, "built")
    assert.equal(wish.builtIn, "v0.20.4")
    assert.equal(wish.taskName, TASK)
    assert.match(wish.description.en, /^While counting how often moving shapes of one colour touch the edge of a field, many do not notice an unexpected object in plain view\./)
    for (const text of [wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? ""]) assert.doesNotMatch(text, /cross|Kreuz|black|schwarz|horizontal|waagerecht|middle|Mitte/i)
})

test("the duration model mirrors the timing constants: 149.5 s typical and when every window runs out (there are none); the catalogue shows 3–5 min", () => {
    assert.equal(estimateTaskDurationMs(TASK), 149500)
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), 149500)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 3, max: 5 })
    const model = source("src/lib/tasks/taskDuration.ts")
    const start = model.indexOf("counting_bounces: (_config, respond) => {")
    const block = model.slice(start, model.indexOf("return respond(START_MS)", start))
    assert.ok(start > 0 && block.length > 0)
    assert.match(block, new RegExp(`const ROUNDS = ${CB_STRUCTURE.ROUNDS}\\b`))
    assert.match(block, new RegExp(`const STILL_MS = ${CB_TIMING.STILL_MS}\\b`))
    assert.match(block, new RegExp(`const MOTION_MS = ${CB_TIMING.MOTION_MS}\\b`))
    assert.match(block, new RegExp(`const COUNTS = ${CB_STRUCTURE.COUNTED_ROUNDS}\\b`))
    assert.match(block, new RegExp(`const QUESTIONS = ${CB_STRUCTURE.QUESTIONS}\\b`))
    assert.match(block, new RegExp(`const DONE_MS = ${CB_TIMING.DONE_MS}\\b`))
})

test("the presenter's and the design's message keys exist in both languages, in the specification's wording; the lines render with their numbers", () => {
    const keys = [
        `${PRESENTER}.axes.cbNoticedShare`, `${PRESENTER}.emptyStates.counting_bounces`, `${PRESENTER}.emptyStates.counting_bounces_allExcluded`, `${PRESENTER}.emptyStates.counting_bounces_groups`,
        `${PRESENTER}.annotations.counting_bounces_interval`, `${PRESENTER}.annotations.counting_bounces_everyone`, `${PRESENTER}.annotations.counting_bounces_checks`, `${PRESENTER}.annotations.counting_bounces_smallGroups`,
        `${PRESENTER}.levelCountsDescriptions.counting_bounces`, `${PRESENTER}.methodsDescriptions.counting_bounces`,
        `${DESIGN}.explanation`, `${DESIGN}.levels.white.name`, `${DESIGN}.levels.white.description`, `${DESIGN}.levels.black.name`, `${DESIGN}.levels.black.description`,
        `${DESIGN}.direction.positive`, `${DESIGN}.direction.zero`, `${DESIGN}.direction.negative`, `${DESIGN}.direction.always`, `${DESIGN}.scope`, `${DESIGN}.caption`,
        "pages.instructorSession.projector.taskPanel.counting_bounces", "pages.instructorSession.projector.taskPanelTitle.counting_bounces",
        "pages.result.resultCard.heldCountingBouncesInterrupted", "pages.result.classComparison.groupsTaskCaptions.counting_bounces"
    ]
    for (const key of keys) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    // every label key of the presenter module
    const presenterSource = source("src/lib/tasks/countingBouncesPresenter.ts")
    const labels = [...presenterSource.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => match[1])
    assert.ok(labels.length >= 40)
    for (const label of labels) {
        assert.ok(label.startsWith("cb"), label)
        assert.ok(lookup(en, `${PRESENTER}.labels.${label}`).length > 0, label)
        assert.ok(lookup(de, `${PRESENTER}.labels.${label}`).length > 0, label)
    }
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.counting_bounces_groups`), "Für den Unterschied braucht jede Farbe mindestens 2 Personen im Vergleich.")
    assert.equal(lookup(de, `${DESIGN}.scope`), "Bemerkt = „Ja“ nach Runde 3 und danach das Kreuz gewählt; wer solche Aufgaben schon kannte oder in Runde 4 eine andere Antwort als das Kreuz gab, steht nicht im Vergleich.")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.counting_bounces"), "Runde 3 zeigen")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanelTitle.counting_bounces"), "Runde 3 – noch einmal ansehen")
    assert.equal(lookup(de, `${DESIGN}.levels.white.name`), "Weiß gezählt")
    assert.equal(lookup(en, `${DESIGN}.levels.black.name`), "Counted black")
    const say = (messages: Messages, locale: string) => createTranslator({ locale, messages: messages as never }) as unknown as (key: string, values?: Record<string, string | number>) => string
    assert.equal(say(de, "de")(`${PRESENTER}.annotations.counting_bounces_interval`, { diff: "+45", low: "+12", high: "+68" }), "Unterschied im Vergleich: +45 Pkt., 95-\u2060%-\u2060KI +12 bis +68 Pkt.")
    assert.equal(say(en, "en")(`${PRESENTER}.annotations.counting_bounces_checks`, { chose: 17, answered4: 18, yes: 5, answeredFam: 18, unsure: 2 }), "Round 4 without counting: 17 of 18 chose the cross. Prior knowledge by own account: 5 of 18; not sure: 2.")
    assert.equal(say(en, "en")(`${PRESENTER}.annotations.counting_bounces_everyone`, { blackNoticed: 5, blackCount: 6, whiteNoticed: 2, whiteCount: 6, diff: "+50", low: "-2", high: "+77" }), "Everyone, including prior knowledge: counted black 5 of 6, counted white 2 of 6 noticed; difference +50 pts, 95 % CI -2 to +77 pts.")
})

test("the markers: the session run's repeat marker and the material marker of a year (cb-shapes-1), both set at round 3's first frame with the cross; the material marker also at round 4's cross after a round 3 without one and when the own result appears", () => {
    assert.equal(materialMarkerKey(TASK, CB_MATERIAL_VERSION), "classperiment.materialSeen:counting_bounces:cb-shapes-1")
    assert.equal(repeatMarkerKey(TASK, { kind: "session", sessionCode: "AB12CD", runId: "r1" }), "classperiment.testStarted:counting_bounces:AB12CD:r1")
    assert.equal(repeatMarkerKey(TASK, { kind: "try" }), null)
    const runnerSource = source("src/lib/tasks/counting_bounces.tsx")
    const crossFrame = runnerSource.slice(runnerSource.indexOf("onCrossFirstFrame: () => {"), runnerSource.indexOf("onDone: (log) => roundDoneRef.current(log)"))
    assert.match(crossFrame, /setRepeatMarker\(markerKey\)\s*\n\s*setRepeatMarker\(materialKey\)/)
    assert.match(crossFrame, /roundNumber === CB_STRUCTURE\.CRITICAL_ROUND/)
    // round 4's cross marks the device when round 3 painted none (a stall over the cross's whole window); the session
    // run's marker stays with round 3
    assert.match(crossFrame, /\} else if \(roundNumber > CB_STRUCTURE\.CRITICAL_ROUND && !markedRef\.current\) \{[^}]*setRepeatMarker\(materialKey\)\s*\n\s*\}/)
    assert.equal(crossFrame.match(/setRepeatMarker\(markerKey\)/g)?.length, 1)
    // the own result (the debriefing and the replay show the cross) marks the device too; a class aggregate (no
    // colour) does not
    const result = runnerSource.slice(runnerSource.indexOf("const SummaryComp = "), runnerSource.indexOf("// --- the projector's panel"))
    assert.match(result, /useEffect\(\(\) => \{\s*\n\s*if \(colour !== null\) setRepeatMarker\(materialMarkerKey\("counting_bounces", CB_MATERIAL_VERSION\)\)\s*\n\s*\}, \[colour\]\)/)
    assert.equal(runnerSource.match(/setRepeatMarker\(/g)?.length, 4)
    // both are read when the runner mounts, before either is set
    assert.match(runnerSource, /const \[repeat\] = useState\(\(\) => hasRepeatMarker\(markerKey\)\)/)
    assert.match(runnerSource, /const \[deviceSeenBefore\] = useState\(\(\) => hasRepeatMarker\(materialKey\)\)/)
})

test("End task: the abort record keeps the phase of the press (asked for during a round: that round, round1–round4, though the dialog opened after it), and a question page that appears with the dialog open leaves it the focus and its place", () => {
    // the platform's rule: a press during a round waits, opens where the round ends and keeps the phase of the press
    let state: EndTaskState = endTaskReducer(END_TASK_INITIAL, { type: "request", inTrial: true, phase: "round2" })
    assert.equal(state.pending, true)
    state = endTaskReducer(state, { type: "trialEnded" })
    assert.equal(state.open, true)
    state = endTaskReducer(state, { type: "confirm" })
    assert.deepEqual([state.confirmed, state.phase], [true, "round2"])
    for (const round of [1, 2, 3, 4]) assert.ok(CB_ABORT_PHASES.some((value) => value === `round${round}`))
    const runnerSource = source("src/lib/tasks/counting_bounces.tsx")
    assert.match(runnerSource, /endTask\.request\(now === "round", abortPhaseNow\(\)\)/)
    const confirm = runnerSource.slice(runnerSource.indexOf("const onEndConfirm = () => {"), runnerSource.indexOf("if (phase === \"complete\") return null"))
    assert.match(confirm, /const requested = CB_ABORT_PHASES\.find\(\(value\) => value === endTask\.stateRef\.current\.phase\)\s*\n\s*endTask\.confirm\(\)\s*\n\s*finish\(true, requested \?\? abortPhaseNow\(\)\)/)
    // the phase is descriptive: a run ended after round 2 has the same reasons whether it says round2 or count2
    const records = run({ abortAt: "count2" })
    const asked = records.map((record): CbRecord => (record.kind === "end" ? { ...record, abortPhase: "round2" } : record))
    const told = summaryOf(asked)
    assert.equal(told.abortPhase, "round2")
    assert.deepEqual({ ...told, abortPhase: "count2" }, summaryOf(records))
    assert.deepEqual([told.notInMainReason, told.round3Status, told.skipped], ["round3NotReached", "notReached", false])
    // round 4's end opens a waiting dialog together with the question after it (one commit): the page then neither
    // scrolls to the top nor takes the focus, which the dialog has just taken
    const roundDone = runnerSource.slice(runnerSource.indexOf("const roundDone = useCallback("), runnerSource.indexOf("roundDoneRef.current = roundDone"))
    assert.match(roundDone, /go\("seen4"\)[\s\S]*endTask\.trialEnded\(\)/)
    const page = runnerSource.slice(runnerSource.indexOf("function QuestionPage<"), runnerSource.indexOf("// a shape answer: the symbol before its word"))
    assert.match(page, /if \(!endStateRef\.current\.open\) \{\s*\n\s*if \(window\.scrollY > 0\) window\.scrollTo\(0, 0\)\s*\n\s*headingRef\.current\?\.focus\(\{ preventScroll: true \}\)\s*\n\s*\}/)
    assert.equal(runnerSource.match(/<QuestionPage</g)?.length, 4)
    assert.equal(runnerSource.match(/endStateRef=\{endTask\.stateRef\}/g)?.length, 4)
})

test("the counting rule: German 'im Inneren des Feldes' (the meaning of the specification's 'mitten im Feld' without the pool word of entry 43, and not the centre only), English as the specification", () => {
    for (const colour of ["white", "black"] as const) {
        const german = CB_MATERIALS.de.start.task(colour)
        assert.ok(german.endsWith("Jede Berührung eines Randes zählt einmal; ändert eine Form im Inneren des Feldes die Richtung, zählt das nicht."), german)
        assert.ok(!/mitte/i.test(german), german)
        const english = CB_MATERIALS.en.start.task(colour)
        assert.ok(english.endsWith("Each touch of an edge counts once; a change of direction in the middle of the field does not count."), english)
    }
})

test("the result page's trial count: the four rounds (the runner marks the numbers, the answers and a restarted attempt with isPractice, which keeps them out of countCompletedTrials), and the summary reads every record", () => {
    const plain = run({ restarts: 1 })
    // the records as the runner writes them
    const marked = plain.map((record): CbRecord =>
        record.kind === "count" || record.kind === "question" || (record.kind === "round" && record.status === "restarted") ? { ...record, isPractice: true } : record
    )
    assert.equal(countCompletedTrials(marked), 4)
    assert.equal(countCompletedTrials(plain), plain.length - 1)
    assert.deepEqual(summaryOf(marked), summaryOf(plain))
    assert.equal(summaryOf(marked).restarts, 1)
    // an end on the round-2 number page: two rounds
    const ended = run({ abortAt: "count2" }).map((record): CbRecord => (record.kind === "count" || record.kind === "question" ? { ...record, isPractice: true } : record))
    assert.equal(countCompletedTrials(ended), 2)
    // where the runner creates the records
    const runnerSource = source("src/lib/tasks/counting_bounces.tsx")
    assert.match(runnerSource, /pushRecord\(\{ kind: "count", isPractice: true, /)
    assert.match(runnerSource, /pushRecord\(\{ kind: "question", isPractice: true, /)
    assert.match(runnerSource, /\.\.\.\(status === "restarted" \? \{ isPractice: true as const \} : \{\}\)/)
})
