import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import {
    buildMePlan,
    computeMereExposureSummary,
    createMeAwayTracker,
    isShapeTimingFault,
    isValidExposureOrder,
    meItemValues,
    meLevelsFor,
    meNominalExposureMs,
    meRotationForAssignment,
    meSegmentSchedule,
    meValid,
    parseMeDisturbances,
    parseMeOrder,
    parseMeRatings,
    reconcileSimulatedMereExposureSummary,
    type MeDisturbance,
    type MeEndRecord,
    type MeExposureRecord,
    type MeRatingRecord,
    type MeRecord
} from "../src/lib/tasks/mereExposureLogic"
import { ME_GROUPS, ME_ROTATION_TABLE, ME_SHAPES, ME_TRIANGLE, meAreaOf, mePathOf, meVertices } from "../src/lib/tasks/mereExposureMaterials"
import { MERE_EXPOSURE_LABEL_KEYS } from "../src/lib/tasks/mereExposurePresenter"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { ME_GEOMETRY, ME_ROTATIONS, ME_STRUCTURE, ME_TIMING, taskDefinitions, type MeRotation } from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.17.3: mere exposure ("Looking at shapes"): the shape package, the
// rotations, the seeded orders, the schedule, the summary, the presenter,
// the rehearsal and the catalogue entries

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

// --- the shapes ----------------------------------------------------------------------

const SPEC_RADII: Record<string, number[]> = {
    F01: [80, 45, 65, 55, 70, 40, 60, 50],
    F02: [60, 75, 40, 70, 50, 80, 55, 45],
    F03: [45, 60, 80, 50, 65, 55, 40, 70],
    F04: [70, 50, 55, 80, 40, 65, 45, 60],
    F05: [80, 60, 45, 70, 55, 40, 65, 50],
    F06: [55, 40, 70, 60, 80, 50, 45, 65],
    F07: [65, 80, 50, 40, 60, 70, 55, 45],
    F08: [40, 55, 60, 75, 45, 65, 80, 50],
    F09: [75, 45, 55, 65, 40, 80, 50, 60],
    F10: [50, 70, 40, 60, 80, 45, 65, 55],
    F11: [60, 40, 75, 50, 45, 65, 55, 80],
    F12: [45, 65, 50, 80, 60, 55, 70, 40]
}

test("the twelve shapes follow the specification's radius table, groups and geometry", () => {
    assert.equal(ME_SHAPES.length, 12)
    for (const shape of ME_SHAPES) {
        assert.deepEqual([...shape.radii], SPEC_RADII[shape.id], shape.id)
        const number = Number(shape.id.slice(1))
        assert.equal(shape.group, number <= 4 ? "G1" : number <= 8 ? "G2" : "G3", shape.id)
        const path = mePathOf(shape.radii)
        // eight vertices, straight edges, closed
        assert.equal((path.match(/[ML]/g) ?? []).length, 8, shape.id)
        assert.ok(path.endsWith(" Z"), shape.id)
        // every vertex at its radius from the centre on its ray
        meVertices(shape.radii).forEach((vertex, index) => {
            const angle = (index * Math.PI) / 4
            assert.ok(Math.abs(vertex.x - (100 + shape.radii[index] * Math.sin(angle))) < 0.001, `${shape.id} x${index}`)
            assert.ok(Math.abs(vertex.y - (100 - shape.radii[index] * Math.cos(angle))) < 0.001, `${shape.id} y${index}`)
        })
    }
    // F01: vertex 0 straight up at (100, 20), vertex 2 to the right at (165, 100), vertex 4 down at (100, 170)
    const f01 = meVertices(SPEC_RADII.F01)
    assert.deepEqual(f01[0], { x: 100, y: 20 })
    assert.deepEqual(f01[2], { x: 165, y: 100 })
    assert.deepEqual(f01[4], { x: 100, y: 170 })
    assert.deepEqual(f01[6], { x: 40, y: 100 })
    // no two shapes equal up to rotation or mirroring
    const variants = (radii: readonly number[]) => {
        const out: string[] = []
        for (let shift = 0; shift < 8; shift++) {
            const rotated = [...radii.slice(shift), ...radii.slice(0, shift)]
            out.push(rotated.join(","), [...rotated].reverse().join(","))
        }
        return out
    }
    for (let a = 0; a < ME_SHAPES.length; a++) {
        for (let b = a + 1; b < ME_SHAPES.length; b++) {
            assert.ok(!variants(ME_SHAPES[a].radii).includes(ME_SHAPES[b].radii.join(",")), `${ME_SHAPES[a].id} ${ME_SHAPES[b].id}`)
        }
    }
    // areas of about 9200 to 9750 square px; every vertex inside the 200 px field
    for (const shape of ME_SHAPES) {
        const area = meAreaOf(shape.radii)
        assert.ok(area > 9200 && area < 9750, `${shape.id} ${area}`)
        for (const vertex of meVertices(shape.radii)) assert.ok(vertex.x >= 0 && vertex.x <= 200 && vertex.y >= 0 && vertex.y <= 200)
    }
    // the colours and the field; the triangle is no main shape
    assert.equal(ME_GEOMETRY.FIELD_PX, 200)
    assert.equal(ME_GEOMETRY.FILL, "#404040")
    assert.equal(ME_GEOMETRY.BACKGROUND, "#FFFFFF")
    assert.ok(!ME_SHAPES.some((shape) => mePathOf(shape.radii) === ME_TRIANGLE.PATH))
})

test("the rotation table: four shapes per level in every rotation, every group at every level once across the rotations", () => {
    assert.deepEqual(ME_ROTATION_TABLE, {
        R0: { G1: 0, G2: 2, G3: 8 },
        R1: { G1: 8, G2: 0, G3: 2 },
        R2: { G1: 2, G2: 8, G3: 0 }
    })
    for (const rotation of ME_ROTATIONS) {
        const levels = Object.values(meLevelsFor(rotation))
        for (const level of [0, 2, 8]) assert.equal(levels.filter((value) => value === level).length, 4, `${rotation} ${level}`)
    }
    for (const group of ME_GROUPS) {
        assert.deepEqual(ME_ROTATIONS.map((rotation) => ME_ROTATION_TABLE[rotation][group]).sort((a, b) => a - b), [0, 2, 8], group)
    }
    // the server's factor key equals the summary's
    assert.deepEqual(taskDefinitions.mere_exposure.assignmentFor?.({}), { counterbalance: [{ key: "rotation", levels: ME_ROTATIONS }] })
    assert.equal(meRotationForAssignment({ rotation: "R2" }), "R2")
    assert.ok(ME_ROTATIONS.includes(meRotationForAssignment({ rotation: "R9" }, seededRandom(4))))
    assert.ok(ME_ROTATIONS.includes(meRotationForAssignment(undefined, seededRandom(5))))
})

test("10,000 seeds per rotation: 40 presentations with at least two other shapes between repeats, no zero shape, reproducible, unbiased", () => {
    const positionSums: Record<string, { sum: number; count: number }> = { "2": { sum: 0, count: 0 }, "8": { sum: 0, count: 0 } }
    let firstPositions8 = 0
    let lastPositions8 = 0
    for (const rotation of ME_ROTATIONS) {
        for (let seed = 1; seed <= 10000; seed++) {
            const plan = buildMePlan(rotation, seed)
            assert.equal(plan.exposure.length, ME_STRUCTURE.PRESENTATIONS)
            assert.ok(isValidExposureOrder(plan.exposure, rotation), `${rotation} ${seed}`)
            for (let index = 0; index < plan.exposure.length; index++) {
                const id = plan.exposure[index]
                assert.notEqual(plan.levels[id], 0)
                if (index >= 1) assert.notEqual(plan.exposure[index - 1], id)
                if (index >= 2) assert.notEqual(plan.exposure[index - 2], id)
                const level = String(plan.levels[id])
                positionSums[level].sum += index + 1
                positionSums[level].count += 1
            }
            if (plan.levels[plan.exposure[0]] === 8) firstPositions8 += 1
            if (plan.levels[plan.exposure[39]] === 8) lastPositions8 += 1
            assert.deepEqual([...plan.rating].sort(), ME_SHAPES.map((shape) => shape.id))
        }
    }
    // the same seed gives the same orders
    assert.deepEqual(buildMePlan("R1", 777), buildMePlan("R1", 777))
    assert.notDeepEqual(buildMePlan("R1", 777).exposure, buildMePlan("R1", 778).exposure)
    // twice and eight times shown shapes stand on average in the middle (20.5)
    const mean2 = positionSums["2"].sum / positionSums["2"].count
    const mean8 = positionSums["8"].sum / positionSums["8"].count
    assert.ok(Math.abs(mean2 - 20.5) < 0.3, `mean position of 2x presentations ${mean2}`)
    assert.ok(Math.abs(mean8 - 20.5) < 0.1, `mean position of 8x presentations ${mean8}`)
    // a uniform draw of the valid orders is symmetric: the first and the last
    // place hold an 8x shape equally often (more often than 32 of 40, since the
    // gap rule binds less at the ends)
    const first = firstPositions8 / 30000
    const last = lastPositions8 / 30000
    assert.ok(Math.abs(first - last) < 0.02, `first ${first} last ${last}`)
    assert.ok(first > 0.8 && first < 0.92, `first position 8x ${first}`)
})

test("the rating order is independent of the exposure order", () => {
    // the rating order's first shape: every shape about equally often over many seeds
    const firsts = new Map<string, number>()
    // the rating page of the shape shown first and of the shape shown last in
    // the exposure: every one of the 12 places about equally often
    const placeOfFirstShown = new Array<number>(12).fill(0)
    const placeOfLastShown = new Array<number>(12).fill(0)
    // the eight-times shapes stand on average in the middle of the rating (6.5)
    let sum8 = 0
    let count8 = 0
    for (let seed = 1; seed <= 6000; seed++) {
        const plan = buildMePlan("R0", seed)
        firsts.set(plan.rating[0], (firsts.get(plan.rating[0]) ?? 0) + 1)
        placeOfFirstShown[plan.rating.indexOf(plan.exposure[0])] += 1
        placeOfLastShown[plan.rating.indexOf(plan.exposure[39])] += 1
        plan.rating.forEach((id, index) => {
            if (plan.levels[id] === 8) {
                sum8 += index + 1
                count8 += 1
            }
        })
    }
    assert.equal(firsts.size, 12)
    for (const count of firsts.values()) assert.ok(count > 380 && count < 620, String(count))
    for (const count of [...placeOfFirstShown, ...placeOfLastShown]) assert.ok(count > 380 && count < 620, String(count))
    assert.ok(Math.abs(sum8 / count8 - 6.5) < 0.1, String(sum8 / count8))
    assert.ok(!isValidExposureOrder(["F01"], "R0"))
})

test("the schedule: 1000 ms empty field, 1000 ms shape, 500 ms empty field; 61 s; a continued segment starts with the empty field", () => {
    const steps = meSegmentSchedule(1)
    assert.deepEqual(steps.slice(0, 4), [
        { at: 1000, kind: "shape", position: 1 },
        { at: 2000, kind: "blank", position: 1 },
        { at: 2500, kind: "shape", position: 2 },
        { at: 3500, kind: "blank", position: 2 }
    ])
    assert.deepEqual(steps[steps.length - 1], { at: 61000, kind: "end", position: 40 })
    assert.equal(steps.filter((step) => step.kind === "shape").length, 40)
    assert.equal(meNominalExposureMs(), 61000)
    const later = meSegmentSchedule(13)
    assert.deepEqual(later[0], { at: 1000, kind: "shape", position: 13 })
    assert.equal(later.filter((step) => step.kind === "shape").length, 28)
    // the presentation fault rule: more than 100 ms off 1000 ms
    assert.equal(isShapeTimingFault(1000), false)
    assert.equal(isShapeTimingFault(1100), false)
    assert.equal(isShapeTimingFault(900), false)
    assert.equal(isShapeTimingFault(1100.1), true)
    assert.equal(isShapeTimingFault(1101), true)
    assert.equal(isShapeTimingFault(899), true)
    assert.equal(isShapeTimingFault(null), true)
    assert.equal(ME_TIMING.RATING_ARM_MS, 500)
    assert.equal(ME_TIMING.RATING_BLANK_MS, 300)
})

test("leaving the page: a blur and the hidden page of one switch are one episode; a hidden page right after a blur is its reason", () => {
    // a tab or app switch in Chrome: the blur first, the hidden page a moment later
    const tracker = createMeAwayTracker(1000)
    assert.deepEqual(tracker.leave("blur", 100), { episode: true, hiddenAfterBlur: false })
    assert.deepEqual(tracker.leave("hidden", 140), { episode: false, hiddenAfterBlur: true })
    tracker.back()
    // the other order (a hidden page first): one episode, the hidden page is the reason anyway
    assert.deepEqual(tracker.leave("hidden", 5000), { episode: true, hiddenAfterBlur: false })
    assert.deepEqual(tracker.leave("blur", 5010), { episode: false, hiddenAfterBlur: false })
    tracker.back()
    // another window in front, the page stays visible: one episode, a blur
    assert.deepEqual(tracker.leave("blur", 9000), { episode: true, hiddenAfterBlur: false })
    tracker.back()
    // a hidden page long after the blur is a second act: the blur stays the reason
    assert.deepEqual(tracker.leave("blur", 20000), { episode: true, hiddenAfterBlur: false })
    assert.deepEqual(tracker.leave("hidden", 21500), { episode: false, hiddenAfterBlur: false })
    tracker.back()
    // back on the page and away again: a new episode; a blur before back() is forgotten
    assert.deepEqual(tracker.leave("blur", 30000), { episode: true, hiddenAfterBlur: false })
    tracker.back()
    assert.deepEqual(tracker.leave("hidden", 30200), { episode: true, hiddenAfterBlur: false })
    assert.equal(ME_TIMING.BLUR_HIDDEN_MS, 1000)
})

// --- the summary -------------------------------------------------------------------------

interface RunOptions {
    rotation?: MeRotation
    seed?: number
    // the rating of a shape by its planned level
    rate?: (level: number, shapeId: string) => number | null
    disturbances?: MeDisturbance[]
    shownMs?: (position: number) => number | null
    outcome?: (position: number) => MeExposureRecord["outcome"]
    repeat?: boolean
    uiLanguage?: string
}

function runRecords(options: RunOptions = {}): MeRecord[] {
    const rotation = options.rotation ?? "R0"
    const plan = buildMePlan(rotation, options.seed ?? 11)
    const exposures: MeRecord[] = plan.exposure.map((shapeId, index) => ({
        kind: "exposure",
        position: index + 1,
        shapeId,
        segment: 1,
        shownMs: options.shownMs ? options.shownMs(index + 1) : 1000.2,
        outcome: options.outcome ? options.outcome(index + 1) : "ok"
    }))
    const ratings: MeRecord[] = plan.rating.map((shapeId, index): MeRatingRecord => {
        const value = options.rate ? options.rate(plan.levels[shapeId], shapeId) : 4
        return { kind: "rating", order: index + 1, shapeId, level: plan.levels[shapeId], rating: value, skipped: value === null, rtMs: 2000 + index * 100, mode: index % 2 === 0 ? "key" : "pointer", interruptions: 0, timestampIso: "2026-10-20T10:00:00.000Z" }
    })
    const end: MeEndRecord = {
        kind: "end", rotation, seed: plan.seed, generatorVersion: plan.generatorVersion, materialVersion: "shapes-12 v1", uiLanguage: options.uiLanguage ?? "de",
        exposureOrder: plan.exposure, ratingOrder: plan.rating, disturbances: options.disturbances ?? [], ratingInterruptions: 0, repeat: options.repeat === true, devicePixelRatio: 1
    }
    return [...exposures, ...ratings, end]
}

test("summary: M0/M2/M8 and the difference; constant ratings are valid", () => {
    // all 4, the four 8x shapes 6: delta +2
    const summary = computeMereExposureSummary(runRecords({ rate: (level) => (level === 8 ? 6 : 4) }))
    assert.equal(summary.valid, true)
    assert.equal(summary.m0, 4)
    assert.equal(summary.m2, 4)
    assert.equal(summary.m8, 6)
    assert.equal(summary.delta, 2)
    assert.equal(summary.delta2, 0)
    assert.equal(summary.exposureDisturbed, false)
    assert.equal(summary.ratingsComplete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.exposurePresented, 40)
    assert.equal(summary.ratingsGiven, 12)
    assert.equal(summary.keyRatings, 6)
    assert.equal(summary.shapeMsMedian, 1000.2)
    // quarter steps: one 8x shape at 7, the rest 4 -> M8 4.75
    const quarter = computeMereExposureSummary(runRecords({ rate: (level, id) => (level === 8 && id === "F09" ? 7 : 4) }))
    assert.equal(quarter.m8, 4.75)
    assert.equal(quarter.delta, 0.75)
    // the same rating everywhere: valid, difference 0, counted as constant
    const constant = computeMereExposureSummary(runRecords({ rate: () => 3 }))
    assert.equal(constant.valid, true)
    assert.equal(constant.delta, 0)
    assert.equal(constant.constantRater, true)
    // a negative difference is a result too
    assert.equal(computeMereExposureSummary(runRecords({ rotation: "R2", rate: (level) => (level === 0 ? 6 : level === 2 ? 5 : 3) })).delta, -3)
    // every rating maps to the planned level of its rotation
    for (const rotation of ME_ROTATIONS) {
        const items = parseMeRatings(computeMereExposureSummary(runRecords({ rotation })).ratings)
        assert.equal(items.length, 12)
        for (const item of items) assert.equal(item.level, meLevelsFor(rotation)[item.id], `${rotation} ${item.id}`)
    }
})

test("summary: a skip, a disturbance, a presentation fault or a repeat give no comparison; nothing is imputed", () => {
    const plan = buildMePlan("R1", 11)
    // one skipped rating
    const skip = computeMereExposureSummary(runRecords({ rotation: "R1", rate: (level, id) => (id === plan.rating[3] ? null : level === 8 ? 6 : 4) }))
    assert.equal(skip.valid, false)
    assert.equal(skip.ratingsComplete, false)
    assert.equal(skip.ratingsSkipped, 1)
    assert.equal(skip.ratingsGiven, 11)
    assert.equal(skip.m0, null)
    assert.equal(skip.m8, null)
    assert.equal(skip.delta, null)
    assert.equal(skip.exposureDisturbed, false)
    assert.equal(skip.qualityExclude, false)
    assert.equal(parseMeRatings(skip.ratings).filter((item) => item.outcome === "skipped").length, 1)
    // a hidden page while the shape at position 12 was on screen
    const disturbed = computeMereExposureSummary(runRecords({
        rotation: "R1",
        outcome: (position) => (position === 12 ? "interrupted" : "ok"),
        shownMs: (position) => (position === 12 ? null : 1000),
        disturbances: [{ position: 12, duringShape: true, reason: "hidden" }]
    }))
    assert.equal(disturbed.valid, false)
    assert.equal(disturbed.exposureDisturbed, true)
    assert.equal(disturbed.delta, null)
    assert.equal(disturbed.hiddenCount, 1)
    assert.equal(disturbed.disturbanceCount, 1)
    assert.equal(disturbed.ratingsComplete, true)
    assert.equal(disturbed.exposureCodes?.[11], "x")
    assert.equal(disturbed.exposureMs?.split(",")[11], "-")
    assert.deepEqual(parseMeDisturbances(disturbed.disturbances), [{ reason: "hidden", position: 12 }])
    // a shape shown 1101 ms (a presentation fault)
    const fault = computeMereExposureSummary(runRecords({
        shownMs: (position) => (position === 5 ? 1101 : 1000),
        outcome: (position) => (position === 5 ? "timing" : "ok"),
        disturbances: [{ position: 5, duringShape: false, reason: "timing" }]
    }))
    assert.equal(fault.valid, false)
    assert.equal(fault.timingFaults, 1)
    assert.equal(fault.shapeMsMax, 1101)
    assert.equal(fault.exposureCodes?.[4], "t")
    assert.equal(fault.exposureCodes?.[3], "v")
    // a blur in the empty field and a window that changed: counted by reason
    const geometry = computeMereExposureSummary(runRecords({ disturbances: [{ position: 3, duringShape: false, reason: "blur" }, { position: 20, duringShape: false, reason: "zoom" }] }))
    assert.equal(geometry.blurCount, 1)
    assert.equal(geometry.geometryCount, 1)
    assert.equal(geometry.valid, false)
    assert.equal(geometry.disturbances, "b3,z20")
    // a missing presentation (an exposure record lost) is a disturbance too
    const missing = runRecords().filter((record) => !(record.kind === "exposure" && record.position === 40))
    const lost = computeMereExposureSummary(missing)
    assert.equal(lost.exposurePresented, 39)
    assert.equal(lost.exposureDisturbed, true)
    assert.equal(lost.exposureCodes?.[39], ".")
    // a repeat of an earlier start in the session run
    const repeat = computeMereExposureSummary(runRecords({ repeat: true }))
    assert.equal(repeat.valid, false)
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.delta, null)
})

test("summary hygiene: at most 50 keys, strings of at most 400 characters, the orders decode", () => {
    const records = runRecords({ rate: (level) => (level === 8 ? 5 : 4), disturbances: Array.from({ length: 60 }, (_, index) => ({ position: (index % 40) + 1, duringShape: false, reason: "blur" as const })) })
    const summary = computeMereExposureSummary(records) as unknown as Record<string, unknown>
    assert.ok(Object.keys(summary).length <= 50, String(Object.keys(summary).length))
    for (const [key, value] of Object.entries(summary)) {
        assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value), key)
        if (typeof value === "string") assert.ok(value.length <= 400, `${key} ${value.length}`)
    }
    const plan = buildMePlan("R0", 11)
    // shape ids, never all digits: a spreadsheet keeps the packed strings as
    // text (a digit string such as "0511…" would become 5.11E+78 there)
    assert.match(summary.exposureOrder as string, /^F\d\d(\|F\d\d){39}$/)
    assert.match(summary.ratingOrder as string, /^F\d\d(\|F\d\d){11}$/)
    assert.deepEqual(parseMeOrder(summary.exposureOrder), plan.exposure)
    assert.deepEqual(parseMeOrder(summary.ratingOrder), plan.rating)
    const clean = computeMereExposureSummary(runRecords()) as unknown as Record<string, unknown>
    assert.equal(clean.exposureCodes, "v".repeat(40))
    for (const key of ["exposureOrder", "ratingOrder", "exposureCodes", "exposureMs", "ratings", "disturbances"]) {
        for (const value of [summary[key], clean[key]]) {
            if (typeof value === "string") assert.doesNotMatch(value, /^-?\d+(\.\d+)?$/, key)
        }
    }
    assert.equal(summary.materialVersion, "shapes-12 v1")
    assert.equal(summary.generatorVersion, "me-order-1")
    assert.equal(summary.seed, 11)
    assert.equal(summary.rotation, "R0")
    assert.equal(summary.uiLanguage, "de")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.deepEqual(parseMeOrder("0013"), [])
    assert.deepEqual(parseMeOrder("0511"), [])
    assert.deepEqual(parseMeOrder("F05|F99"), [])
    assert.deepEqual(parseMeOrder("F05|F11"), ["F05", "F11"])
    assert.deepEqual(parseMeRatings("F01:8:6:2345|F99:0:1:1|F02:2:-:-"), [
        { id: "F01", level: 8, rating: 6, outcome: "rated", rtMs: 2345 },
        { id: "F02", level: 2, rating: null, outcome: "skipped", rtMs: null }
    ])
})

// --- the class ---------------------------------------------------------------------------------

function validSummary(delta8: number, base = 4, rotation: MeRotation = "R0", seed = 11, extra: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
    const summary = computeMereExposureSummary(runRecords({ rotation, seed, rate: (level) => (level === 8 ? base + delta8 : level === 2 ? base + Math.trunc(delta8 / 2) : base) })) as unknown as Record<string, unknown>
    return { ...summary, ...extra }
}

test("presenter: the hero and the three points rest on the same valid persons; paired M8 - M0; empty and small groups", () => {
    const summaries = [validSummary(1), validSummary(2, 3, "R1"), validSummary(0, 4, "R2"), validSummary(1, 2), validSummary(-1, 5, "R1"), validSummary(2, 3, "R2")]
    const disturbed = computeMereExposureSummary(runRecords({ disturbances: [{ position: 2, duringShape: false, reason: "hidden" }] })) as unknown as Record<string, unknown>
    const skipped = computeMereExposureSummary(runRecords({ rate: (level, id) => (id === "F01" ? null : 4) })) as unknown as Record<string, unknown>
    const both = computeMereExposureSummary(runRecords({ rate: (level, id) => (id === "F01" ? null : 4), disturbances: [{ position: 2, duringShape: false, reason: "blur" }] })) as unknown as Record<string, unknown>
    const presenter = buildInstructorPresenterData("mere_exposure", [...summaries, disturbed, skipped, both])
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.hero.metric?.mean, 5 / 6)
    assert.equal(presenter.plot?.domain, "scale")
    assert.deepEqual(presenter.plot?.range, { min: 1, max: 7 })
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["m0", "m2", "m8"])
    for (const series of presenter.plot?.series ?? []) assert.equal(series.metric?.count, 6, series.id)
    const [m0, , m8] = presenter.plot!.series
    assert.ok(Math.abs((m8.metric!.mean - m0.metric!.mean) - presenter.hero.metric!.mean) < 1e-9)
    // the intervals stay on the scale
    for (const series of presenter.plot!.series) assert.ok(series.metric!.ciLow >= 1 && series.metric!.ciHigh <= 7)
    assert.equal(presenter.smallGroup, undefined)
    // the counts: each run without a value once, by its first reason
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 0], ["disturbed", 2], ["missing", 1]])
    assert.equal(presenter.mainResult?.valid, 6)
    assert.equal(presenter.mainResult?.notInMain, 3)
    // the reason card: overlapping reasons
    assert.equal(presenter.reasonCounts?.received, 9)
    assert.equal(presenter.reasonCounts?.complete, 9)
    assert.deepEqual(presenter.reasonCounts?.reasons.map((reason) => [reason.id, reason.count]), [["repeat", 0], ["disturbed", 2], ["missing", 2]])
    // the methods block: valid persons and the mean difference per rotation
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)
    assert.equal(row("validR0")?.amount, 2)
    assert.equal(row("validR1")?.amount, 2)
    assert.equal(row("validR2")?.amount, 2)
    assert.equal(row("meanR0")?.amount, 1)
    assert.equal(row("meanR1")?.amount, 0.5)
    assert.equal(row("fullyRated")?.amount, 7)
    assert.equal(row("disturbedRuns")?.amount, 2)
    assert.equal(row("hidden")?.amount, 1)
    assert.equal(row("blur")?.amount, 1)
    assert.equal(row("skipped")?.amount, 2)
    assert.equal(row("runsDe")?.amount, 9)
    assert.equal(row("shapeMsMedian")?.amount, 1000.2)
    // the per-shape overview of the valid persons
    assert.equal(presenter.itemOverview?.count, 6)
    assert.equal(presenter.itemOverview?.rows.length, 12)
    // the item column names the shape group, not "Statement"
    assert.deepEqual(presenter.itemOverview?.itemHeader, { label: "Shape group", labelKey: "pages.instructorSession.results.presenter.labels.meItemHeader" })
    assert.deepEqual(presenter.itemOverview?.rows.slice(0, 5).map((row) => [row.id, row.label]), [["F01", "G1"], ["F02", "G1"], ["F03", "G1"], ["F04", "G1"], ["F05", "G2"]])
    for (const item of presenter.itemOverview!.rows) assert.equal(item.cells.reduce((sum, cell) => sum + (cell?.count ?? 0), 0), 6, item.id)
    assert.deepEqual(meItemValues(disturbed), [])
    // the paired panel: M8 - M0 in scale points
    const paired = buildPairedContrast("mere_exposure", summaries)
    assert.ok(paired?.stats)
    assert.ok(Math.abs(paired.stats.meanDiff - 5 / 6) < 1e-9)
    assert.equal(paired.value?.unitLabelKey, "pages.instructorSession.results.presenter.units.scalePoints")

    // nobody valid: only the specification's empty text, no figure, no null curve
    const empty = buildInstructorPresenterData("mere_exposure", [disturbed, skipped])
    assert.equal(empty?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.mere_exposure")
    assert.equal(empty?.plot, null)
    // only repeats received: the same text
    const repeats = buildInstructorPresenterData("mere_exposure", [], undefined, [validSummary(1, 4, "R0", 11, { repeat: true, valid: false, delta: null })])
    assert.equal(repeats?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.mere_exposure")
    // one person: a single observation with the small-group line, no interval
    const one = buildInstructorPresenterData("mere_exposure", [validSummary(1)])
    assert.equal(one?.singleObservation, true)
    assert.equal(one?.smallGroup, true)
    assert.equal(one?.hero.metric?.count, 1)
    assert.equal(one?.smallGroupKey, undefined)
    // two to four persons: the small-group line; five: none
    assert.equal(buildInstructorPresenterData("mere_exposure", summaries.slice(0, 4))?.smallGroup, true)
    assert.equal(buildInstructorPresenterData("mere_exposure", summaries.slice(0, 5))?.smallGroup, undefined)
    // a difference of zero is a valid class value
    const zero = buildInstructorPresenterData("mere_exposure", [validSummary(0), validSummary(0, 3)])
    assert.equal(zero?.hero.metric?.mean, 0)
})

test("the rehearsal follows the rotation and scores its runs with the task's own summary", () => {
    const random = seededRandom(42)
    let valid = 0
    let invalid = 0
    for (let index = 0; index < 300; index++) {
        const rotation = ME_ROTATIONS[index % 3]
        const variant = { rotation, uiLanguage: "en", delta: 99, m0: 99 }
        const out = reconcileSimulatedMereExposureSummary(variant, { uiLanguage: "en" }, random)
        assert.equal(out.rotation, rotation)
        const items = parseMeRatings(out.ratings)
        for (const item of items) assert.equal(item.level, meLevelsFor(rotation)[item.id])
        if (meValid(out)) {
            valid += 1
            assert.ok(Math.abs((out.m8 as number) - (out.m0 as number) - (out.delta as number)) < 1e-9)
            assert.ok((out.delta as number) >= -6 && (out.delta as number) <= 6)
        } else {
            invalid += 1
            assert.equal(out.delta, null)
            assert.ok(out.exposureDisturbed === true || out.ratingsComplete === false)
        }
        assert.ok(Object.keys(out).length <= 50)
    }
    assert.ok(valid > 220 && invalid > 20, `${valid} ${invalid}`)
})

// --- the catalogue -----------------------------------------------------------------------------

test("the task definition, the library entry, the duration model and the messages", () => {
    const definition = taskDefinitions.mere_exposure
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Looking at shapes")
    assert.equal(definition.instructorName, "Mere exposure: repetition and liking")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.deepEqual(definition.minStage, { width: 320, height: 260, chrome: { width: 0, height: 40 } })
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.distribution.getValue({ valid: true, delta: 0.5 }), 0.5)
    assert.equal(definition.distribution.getValue({ valid: false, delta: 0.5 }), null)
    assert.equal(taskLibraryInfo.mere_exposure.categoryId, "judgement_decision")
    // the duration model writes ME_TIMING's numbers out: they must agree
    const ratingTypical = 4000
    const expected = 4000 + ME_TIMING.LEAD_MS + ME_STRUCTURE.PRESENTATIONS * (ME_TIMING.SHAPE_MS + ME_TIMING.BLANK_MS) + 10000 + ME_STRUCTURE.SHAPES * (ratingTypical + ME_TIMING.RATING_BLANK_MS) + ME_TIMING.DONE_MS
    assert.equal(estimateTaskDurationMs("mere_exposure", undefined, "typical"), expected)
    assert.equal(estimateTaskDurationMs("mere_exposure", undefined, "limit"), expected)
    assert.deepEqual(getTaskDurationRange("mere_exposure"), { min: 3, max: 5 })
    // every label and text of the class view in both catalogues
    const keys = [
        ...MERE_EXPOSURE_LABEL_KEYS,
        "pages.instructorSession.results.presenter.axes.likingRating",
        "pages.instructorSession.results.presenter.emptyStates.mere_exposure",
        "pages.instructorSession.results.presenter.methodsDescriptions.mere_exposure",
        "pages.instructorSession.results.presenter.itemOverviewDescriptions.mere_exposure",
        "pages.instructorSession.projector.taskPanel.mere_exposure",
        "pages.instructorSession.design.mere_exposure.factors.rotation",
        "pages.instructorSession.design.mere_exposure.factorNames.rotation",
        "pages.instructorSession.design.mere_exposure.levels.R0.name",
        "pages.result.glossary.likingScalePoints.term",
        "pages.result.glossary.likingScalePoints.text",
        "tasks.meta.mere_exposure.displayName",
        "tasks.library.mere_exposure.teachingNote"
    ]
    for (const key of keys) {
        assert.equal(typeof lookup(en, key), "string", `en ${key}`)
        assert.equal(typeof lookup(de, key), "string", `de ${key}`)
    }
    // the specification's sentences, verbatim in German
    assert.equal(lookup(de, "tasks.meta.mere_exposure.displayName"), "Formen ansehen")
    assert.match(lookup(de, "tasks.library.mere_exposure.teachingNote") as string, /^Wiederholte Begegnungen können verändern, wie gut uns ein zunächst unbekannter Reiz gefällt\./)
    assert.match(lookup(de, "tasks.library.mere_exposure.teachingNote") as string, /Diese kurze Aufgabe erlaubt keine stabile Aussage über die Beeinflussbarkeit einer einzelnen Person\.$/)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.mere_exposure"), "Für den Häufigkeitsvergleich liegen noch keine vollständigen Bewertungen nach einer ungestörten Betrachtungsphase vor. Fehlende oder unsichere Darbietungen werden nicht als Nullwiederholungen gewertet.")
    assert.match(lookup(de, "tasks.library.mere_exposure.lectureHallFit") as string, /^Plane 3–5 Minuten ein\. Die Betrachtungsphase dauert etwa eine Minute\. Zeige die Formen vorher nicht und kündige die Wiederholungsbedingungen erst bei der Auflösung an\. Der Effekt kann klein, uneinheitlich oder bei hoher Wiederholung umgekehrt sein\./)
    assert.match(lookup(en, "tasks.library.mere_exposure.lectureHallFit") as string, /https:\/\/doi\.org\/10\.1037\/h0025848/)
    assert.match(lookup(en, "tasks.library.mere_exposure.lectureHallFit") as string, /report of 1965/)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.smallGroupNote"), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
    assert.equal(lookup(de, "pages.result.resultCard.heldFinished"), "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.")
})
