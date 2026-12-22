import assert from "node:assert/strict"
import test from "node:test"

import {
    computeVisualForagingSummary,
    drawSimulatedVfProfile,
    generateVfField,
    isVfTarget,
    reconcileSimulatedVisualForagingSummary,
    scoreVfField,
    simulateVisualForagingRecords,
    VF_KINDS,
    VF_MAIN_GRID,
    VF_PRACTICE_GRID,
    vfCellCentre,
    vfCellCode,
    vfCellOfCode,
    vfChanceRuns,
    vfCompleteRuns,
    vfEndCodeOf,
    vfEndCounts,
    vfFieldOf,
    vfFieldSeed,
    vfFieldSize,
    vfFieldViews,
    vfInputCountsOf,
    vfItemCentre,
    vfLocatePress,
    vfLongRuns,
    vfLongRunShare,
    vfLookOf,
    vfMaxFields,
    vfReadList,
    vfRunsOf,
    type VfField,
    type VfFieldRecord,
    type VfKind,
    type VfPress,
    type VfRecord
} from "../src/lib/tasks/visualForagingLogic"
import { buildInstructorPresenterData, publishablePresenter, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import {
    taskDefinitions,
    validateVisualForagingConfig,
    VF_CONFIG_FIELDS,
    VF_DEFAULT_CONFIG,
    VF_GENERATOR_VERSION,
    VF_GEOMETRY,
    VF_GEOMETRY_VERSION,
    VF_PARTS,
    VF_STAGE,
    VF_STRUCTURE,
    VF_TARGET_SETS,
    vfInMain,
    VISUAL_FORAGING_TASK_VERSION,
    type VfPart
} from "../src/lib/tasks/taskMetadata"

const SEED = 20261129

// a press on the shape of a cell
function pressOn(field: VfField, cell: number, tMs: number, stage: "practice" | "main" = "main"): VfPress {
    const centre = vfItemCentre(field, cell, stage === "practice" ? VF_PRACTICE_GRID : VF_MAIN_GRID)
    return { x: centre.x, y: centre.y, cell, kind: field.kinds[cell], tMs, method: "touch" }
}

function fieldRecord(part: VfPart, fieldIndex: number, end: VfFieldRecord["end"], presses: VfPress[], extra: Partial<VfFieldRecord> = {}): VfFieldRecord {
    return {
        kind: "field",
        stage: "main",
        isPractice: false,
        part,
        fieldIndex,
        replacement: false,
        end,
        technical: null,
        durationMs: end === "complete" && presses.length > 0 ? presses[presses.length - 1].tMs : null,
        presses,
        outsideRunner: 0,
        blurCount: 0,
        stageLayout: "portrait",
        devicePixelRatio: 2,
        timestampIso: "2026-11-29T10:00:00.000Z",
        ...extra
    }
}

// every target of a field in an order: all of one kind first ("blocked") or the two kinds in turn ("alternating")
function completePresses(field: VfField, order: "blocked" | "alternating", stepMs = 400): VfPress[] {
    const cellsOf = (kind: VfKind) => field.kinds.map((value, index) => (value === kind ? index : -1)).filter((index) => index >= 0)
    const a = cellsOf("A")
    const b = cellsOf("B")
    const cells = order === "blocked" ? [...a, ...b] : a.flatMap((cell, index) => [cell, b[index]])
    return cells.map((cell, index) => pressOn(field, cell, (index + 1) * stepMs))
}

function endRecord(extra: Partial<Extract<VfRecord, { kind: "end" }>> = {}): VfRecord {
    return {
        kind: "end",
        skipped: false,
        seed: SEED,
        generatorVersion: VF_GENERATOR_VERSION,
        geometryVersion: VF_GEOMETRY_VERSION,
        firstPart: "feature",
        targetSet: "A",
        fieldsPerPart: 4,
        uiLanguage: "en",
        viewport: "390x664",
        repeat: false,
        durationSec: 150.5,
        ...extra
    }
}

test("a field holds as many shapes of each kind, moved by at most 7 px, and the same seed gives the same field", () => {
    for (const [grid, perKind] of [[VF_MAIN_GRID, VF_STRUCTURE.PER_KIND], [VF_PRACTICE_GRID, VF_STRUCTURE.PRACTICE_PER_KIND]] as const) {
        const field = generateVfField(seededRandom(7), grid)
        assert.equal(field.kinds.length, grid.cols * grid.rows)
        for (const kind of VF_KINDS) assert.equal(field.kinds.filter((value) => value === kind).length, perKind)
        for (const offset of [...field.dx, ...field.dy]) {
            assert.ok(Number.isInteger(offset))
            assert.ok(Math.abs(offset) <= VF_GEOMETRY.JITTER_PX)
        }
        assert.equal(field.dx.length, field.kinds.length)
        assert.equal(field.dy.length, field.kinds.length)
        assert.deepEqual(generateVfField(seededRandom(7), grid), field)
    }
    assert.equal(VF_STRUCTURE.ITEMS, VF_GEOMETRY.COLS * VF_GEOMETRY.ROWS)
    assert.equal(VF_STRUCTURE.TARGETS, 2 * VF_STRUCTURE.PER_KIND)
    assert.equal(VF_STRUCTURE.PRACTICE_ITEMS, VF_GEOMETRY.PRACTICE_COLS * VF_GEOMETRY.PRACTICE_ROWS)
    assert.deepEqual(vfFieldSize(VF_MAIN_GRID), { width: VF_GEOMETRY.FIELD_WIDTH_PX, height: VF_GEOMETRY.FIELD_HEIGHT_PX })
    // both offsets use their whole range over many fields
    const offsets = new Set<number>()
    for (let seed = 1; seed <= 40; seed++) generateVfField(seededRandom(seed), VF_MAIN_GRID).dx.forEach((value) => offsets.add(value))
    assert.equal(offsets.size, 2 * VF_GEOMETRY.JITTER_PX + 1)
})

test("every field of a run has its own stream: it does not depend on the fields before it, and no two fields of a run are alike", () => {
    const seen = new Set<string>()
    for (const part of VF_PARTS) {
        for (const stage of ["practice", "main"] as const) {
            for (let index = 1; index <= vfMaxFields(VF_STRUCTURE.FIELDS_MAX); index++) {
                const field = vfFieldOf(SEED, part, stage, index)
                assert.deepEqual(vfFieldOf(SEED, part, stage, index), field)
                seen.add(`${field.kinds.join("")}|${field.dx.join(",")}`)
                assert.notEqual(vfFieldSeed(SEED, part, stage, index), 0)
            }
        }
    }
    assert.equal(seen.size, 2 * 2 * vfMaxFields(VF_STRUCTURE.FIELDS_MAX))
    assert.notDeepEqual(vfFieldOf(SEED, "feature", "main", 1), vfFieldOf(SEED + 1, "feature", "main", 1))
    assert.equal(vfMaxFields(4), 6)
})

test("shapes never touch: two centres are at least 34 px apart, and every shape lies inside the field", () => {
    for (let seed = 1; seed <= 30; seed++) {
        const field = generateVfField(seededRandom(seed), VF_MAIN_GRID)
        const centres = field.kinds.map((_, index) => vfItemCentre(field, index, VF_MAIN_GRID))
        for (let a = 0; a < centres.length; a++) {
            assert.ok(centres[a].x - VF_GEOMETRY.DISK_RADIUS_PX >= 0 && centres[a].x + VF_GEOMETRY.DISK_RADIUS_PX <= VF_GEOMETRY.FIELD_WIDTH_PX)
            assert.ok(centres[a].y - VF_GEOMETRY.DISK_RADIUS_PX >= 0 && centres[a].y + VF_GEOMETRY.DISK_RADIUS_PX <= VF_GEOMETRY.FIELD_HEIGHT_PX)
            for (let b = a + 1; b < centres.length; b++) {
                const distance = Math.hypot(centres[a].x - centres[b].x, centres[a].y - centres[b].y)
                assert.ok(distance >= VF_GEOMETRY.CELL_PX - 2 * VF_GEOMETRY.JITTER_PX, `${distance}`)
            }
        }
    }
    assert.equal(VF_GEOMETRY.CELL_PX - 2 * VF_GEOMETRY.JITTER_PX, 34)
    // a square's corner stays inside its cell's share of the field too
    assert.ok(VF_GEOMETRY.SQUARE_PX / 2 + VF_GEOMETRY.JITTER_PX <= VF_GEOMETRY.CELL_PX / 2)
})

test("the looks: disks of four colours in the feature part, two colours and two shapes in the conjunction part, sets A and B reversed", () => {
    for (const set of VF_TARGET_SETS) {
        const feature = VF_KINDS.map((kind) => vfLookOf("feature", set, kind))
        assert.ok(feature.every((look) => look.shape === "disk"))
        assert.equal(new Set(feature.map((look) => look.colour)).size, 4)
        const conjunction = VF_KINDS.map((kind) => ({ kind, ...vfLookOf("conjunction", set, kind) }))
        assert.deepEqual([...new Set(conjunction.map((look) => look.colour))].sort(), ["blue", "yellow"])
        assert.deepEqual([...new Set(conjunction.map((look) => look.shape))].sort(), ["disk", "square"])
        assert.equal(new Set(conjunction.map((look) => `${look.colour}-${look.shape}`)).size, 4)
        // neither a colour nor a shape alone tells a target: each occurs once among the targets and once among the others
        for (const value of ["blue", "yellow", "disk", "square"]) {
            const holders = conjunction.filter((look) => look.colour === value || look.shape === value)
            assert.equal(holders.filter((look) => isVfTarget(look.kind)).length, 1, value)
            assert.equal(holders.filter((look) => !isVfTarget(look.kind)).length, 1, value)
        }
    }
    for (const part of VF_PARTS) {
        const looksOf = (set: "A" | "B", kinds: readonly VfKind[]) => kinds.map((kind) => `${vfLookOf(part, set, kind).colour}-${vfLookOf(part, set, kind).shape}`).sort()
        assert.deepEqual(looksOf("A", ["A", "B"]), looksOf("B", ["c", "d"]))
        assert.deepEqual(looksOf("A", ["c", "d"]), looksOf("B", ["A", "B"]))
    }
    assert.deepEqual(Object.keys(VF_GEOMETRY.COLOURS).sort(), ["blue", "cyan", "orange", "yellow"])
})

test("a press belongs to the nearest shape still on the field within 22 px, else it lies beside the shapes", () => {
    const field: VfField = { kinds: VF_MAIN_GRID.cols * VF_MAIN_GRID.rows === 60 ? vfFieldOf(SEED, "feature", "main", 1).kinds : [], dx: new Array<number>(60).fill(0), dy: new Array<number>(60).fill(0) }
    const none = new Set<number>()
    const centre = vfCellCentre(7, VF_MAIN_GRID)
    assert.deepEqual(centre, { x: 24 + 48, y: 24 + 48 })
    assert.equal(vfLocatePress(centre.x, centre.y, field, VF_MAIN_GRID, none), 7)
    assert.equal(vfLocatePress(centre.x + 22, centre.y, field, VF_MAIN_GRID, none), 7)
    // 23 px beside a centre and 25 px from the next: beside the shapes
    assert.equal(vfLocatePress(centre.x + 23, centre.y, field, VF_MAIN_GRID, none), null)
    // exactly between two centres 48 px apart: 24 px from both, beside the shapes
    assert.equal(vfLocatePress(centre.x + 24, centre.y, field, VF_MAIN_GRID, none), null)
    // a collected shape takes no press
    assert.equal(vfLocatePress(centre.x, centre.y, field, VF_MAIN_GRID, new Set([7])), null)
    assert.equal(vfLocatePress(Number.NaN, 0, field, VF_MAIN_GRID, none), null)
    // two shapes moved towards each other (34 px apart): the nearer one gets the press, a tie the lower cell
    const moved: VfField = { ...field, dx: field.dx.map((_, index) => (index === 7 ? 7 : index === 8 ? -7 : 0)) }
    const left = vfItemCentre(moved, 7, VF_MAIN_GRID)
    const right = vfItemCentre(moved, 8, VF_MAIN_GRID)
    assert.equal(right.x - left.x, 34)
    assert.equal(vfLocatePress(left.x + 16, left.y, moved, VF_MAIN_GRID, none), 7)
    assert.equal(vfLocatePress(left.x + 18, left.y, moved, VF_MAIN_GRID, none), 8)
    assert.equal(vfLocatePress(left.x + 17, left.y, moved, VF_MAIN_GRID, none), 7)
    assert.equal(vfLocatePress(left.x + 17, left.y, moved, VF_MAIN_GRID, new Set([7])), 8)
})

test("runs: a run is one or more targets of the same kind in a row", () => {
    assert.equal(vfRunsOf(""), 0)
    assert.equal(vfRunsOf("A"), 1)
    assert.equal(vfRunsOf("AAAA"), 1)
    assert.equal(vfRunsOf("AABAB"), 4)
    // the source's Figure 2A: 1, 1, 2, 3, 5, 2, 1 gives seven runs
    assert.equal(vfRunsOf("ABAABBBAAAAABBA"), 7)
    assert.equal(vfRunsOf("A".repeat(15) + "B".repeat(15)), 2)
    assert.equal(vfRunsOf("AB".repeat(15)), 30)
    const chance = vfChanceRuns(15, 15)
    assert.equal(chance.mean, 16)
    assert.ok(Math.abs(chance.sd - 2.691) < 0.001)
    // the original's 20 and 20 targets: 21 runs by chance
    assert.equal(vfChanceRuns(20, 20).mean, 21)
    assert.equal(vfLongRuns(10), true)
    assert.equal(vfLongRuns(11), false)
    assert.equal(vfLongRuns(2), true)
    assert.deepEqual(vfChanceRuns(0, 0), { mean: 0, sd: 0 })
})

test("scoring a field: the sequence, the cells, the runs and the way of a complete field; none for a field a wrong press ended", () => {
    const field = vfFieldOf(SEED, "conjunction", "main", 1)
    const blocked = fieldRecord("conjunction", 1, "complete", completePresses(field, "blocked"))
    const score = scoreVfField(blocked, field)
    assert.equal(score.sequence, "A".repeat(15) + "B".repeat(15))
    assert.equal(score.runs, 2)
    assert.equal(score.cells.length, 30)
    assert.equal(score.errorCell, null)
    assert.ok(score.pathPx !== null && score.pathPx > 0)
    const expected = score.cells.slice(1).reduce((sum, cell, index) => {
        const from = vfItemCentre(field, score.cells[index], VF_MAIN_GRID)
        const to = vfItemCentre(field, cell, VF_MAIN_GRID)
        return sum + Math.hypot(to.x - from.x, to.y - from.y)
    }, 0)
    assert.equal(score.pathPx, Math.round(expected))
    assert.equal(scoreVfField(fieldRecord("conjunction", 1, "complete", completePresses(field, "alternating")), field).runs, 30)
    // three targets, a press beside the shapes, then a wrong press
    const wrongCell = field.kinds.findIndex((kind) => kind === "c")
    const presses = [...completePresses(field, "blocked").slice(0, 3), { x: 1, y: 1, cell: null, kind: null, tMs: 1500, method: "touch" as const }, pressOn(field, wrongCell, 1900)]
    const ended = scoreVfField(fieldRecord("conjunction", 2, "error", presses), field)
    assert.equal(ended.sequence, "AAA")
    assert.equal(ended.errorCell, wrongCell)
    assert.equal(ended.outside, 1)
    assert.equal(ended.runs, null)
    assert.equal(ended.pathPx, null)
})

test("the summary: the lists per part, the means from two complete fields, the difference, and the server's caps", () => {
    const records: VfRecord[] = []
    const featureOrders = ["alternating", "alternating", "alternating", "alternating"] as const
    featureOrders.forEach((order, index) => records.push(fieldRecord("feature", index + 1, "complete", completePresses(vfFieldOf(SEED, "feature", "main", index + 1), order))))
    const conj1 = vfFieldOf(SEED, "conjunction", "main", 1)
    const conj2 = vfFieldOf(SEED, "conjunction", "main", 2)
    const wrong = conj2.kinds.findIndex((kind) => kind === "d")
    records.push(fieldRecord("conjunction", 1, "complete", completePresses(conj1, "blocked")))
    records.push(fieldRecord("conjunction", 2, "error", [...completePresses(conj2, "blocked").slice(0, 5), pressOn(conj2, wrong, 2400)]))
    for (const index of [3, 4, 5]) records.push(fieldRecord("conjunction", index, "complete", completePresses(vfFieldOf(SEED, "conjunction", "main", index), "blocked"), { replacement: index === 3 }))
    records.push({ ...fieldRecord("feature", 1, "error", []), stage: "practice", isPractice: true })
    records.push({ ...fieldRecord("feature", 2, "complete", []), stage: "practice", isPractice: true })
    records.push({ ...fieldRecord("conjunction", 1, "complete", []), stage: "practice", isPractice: true })
    records.push(endRecord())
    const summary = computeVisualForagingSummary(records)
    assert.equal(summary.featEnds, "cccc")
    assert.equal(summary.featRuns, "30 30 30 30")
    assert.equal(summary.featMeanRuns, 30)
    assert.equal(summary.featComplete, 4)
    assert.equal(summary.featErrors, 0)
    assert.equal(summary.conjEnds, "ceccc")
    assert.equal(summary.conjRuns, "2 - 2 2 2")
    assert.equal(summary.conjTimesMs, "12000 - 12000 12000 12000")
    assert.equal(summary.conjMeanRuns, 2)
    assert.equal(summary.conjMeanTimeMs, 12000)
    assert.equal(summary.conjComplete, 4)
    assert.equal(summary.conjErrors, 1)
    assert.equal(summary.runsDiff, 28)
    assert.equal(summary.practice, "f:ec c:c")
    assert.equal((summary.conjSeq as string).split(" ")[1], "AAAAAx")
    assert.equal((summary.conjCells as string).split(" ")[1].length, 6)
    assert.equal((summary.conjCells as string).split(" ")[1].slice(-1), vfCellCode(wrong))
    assert.equal(summary.inputs, "m0t246p0")
    assert.equal(summary.stageLayout, "p")
    assert.equal(summary.skipped, false)
    assert.equal(summary.endedEarly, false)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.seed, SEED)
    assert.equal(summary.firstPart, "feature")
    assert.equal(summary.targetSet, "A")
    assert.equal(summary.fieldsPerPart, 4)
    assert.equal(vfInMain(summary as unknown as Record<string, unknown>), true)
    // the server's caps: at most 64 keys, strings of at most 400 characters
    assert.ok(Object.keys(summary).length <= 56, String(Object.keys(summary).length))
    for (const value of Object.values(summary)) if (typeof value === "string") assert.ok(value.length <= 400)
})

test("the longest strings stay under 400 characters: 10 fields per part and two replacements", () => {
    const records: VfRecord[] = []
    for (const part of VF_PARTS) {
        for (let index = 1; index <= vfMaxFields(VF_STRUCTURE.FIELDS_MAX); index++) {
            const field = vfFieldOf(SEED, part, "main", index)
            const presses = completePresses(field, "alternating", 1999)
            records.push(fieldRecord(part, index, "complete", presses))
        }
    }
    records.push(endRecord({ fieldsPerPart: VF_STRUCTURE.FIELDS_MAX }))
    const summary = computeVisualForagingSummary(records)
    for (const [key, value] of Object.entries(summary)) if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    assert.equal((summary.featSeq as string).length, 12 * 30 + 11)
    assert.equal((summary.featCells as string).length, 12 * 30 + 11)
})

test("fewer than two complete fields in a part: no mean, no difference, not in the class result", () => {
    const records: VfRecord[] = [
        fieldRecord("feature", 1, "complete", completePresses(vfFieldOf(SEED, "feature", "main", 1), "alternating")),
        fieldRecord("feature", 2, "timeout", []),
        fieldRecord("feature", 3, "technical", [], { technical: "hidden" }),
        fieldRecord("feature", 4, "technical", [], { technical: "zoom" }),
        fieldRecord("conjunction", 1, "complete", completePresses(vfFieldOf(SEED, "conjunction", "main", 1), "blocked")),
        fieldRecord("conjunction", 2, "complete", completePresses(vfFieldOf(SEED, "conjunction", "main", 2), "blocked")),
        fieldRecord("conjunction", 3, "technical", [], { technical: "width" }),
        fieldRecord("conjunction", 4, "complete", completePresses(vfFieldOf(SEED, "conjunction", "main", 4), "blocked")),
        endRecord()
    ]
    const summary = computeVisualForagingSummary(records)
    assert.equal(summary.featEnds, "cthz")
    assert.equal(summary.featComplete, 1)
    assert.equal(summary.featMeanRuns, null)
    assert.equal(summary.conjEnds, "ccgc")
    assert.equal(summary.conjMeanRuns, 2)
    assert.equal(summary.runsDiff, null)
    assert.equal(vfInMain(summary as unknown as Record<string, unknown>), false)
    assert.equal(summary.endedEarly, false)
    assert.equal(vfEndCodeOf({ end: "technical", technical: "orientation" }), "g")
    assert.equal(vfEndCodeOf({ end: "technical", technical: "pinch" }), "z")
    assert.equal(vfEndCodeOf({ end: "technical", technical: null }), "g")
})

test("skipped, ended early and repeated runs", () => {
    const skipped = computeVisualForagingSummary([endRecord({ skipped: true, durationSec: null })])
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.endedEarly, false)
    assert.equal(skipped.featEnds, null)
    assert.equal(skipped.practice, null)
    assert.equal(skipped.stageLayout, null)
    assert.equal(vfInMain(skipped as unknown as Record<string, unknown>), false)
    const early = computeVisualForagingSummary([
        fieldRecord("feature", 1, "complete", completePresses(vfFieldOf(SEED, "feature", "main", 1), "alternating")),
        endRecord({ skipped: true })
    ])
    assert.equal(early.skipped, false)
    assert.equal(early.endedEarly, true)
    const complete: VfRecord[] = []
    for (const part of VF_PARTS) for (let index = 1; index <= 4; index++) complete.push(fieldRecord(part, index, "complete", completePresses(vfFieldOf(SEED, part, "main", index), "blocked")))
    const repeat = computeVisualForagingSummary([...complete, endRecord({ repeat: true })])
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(vfInMain(repeat as unknown as Record<string, unknown>), false)
    // a part that used both replacements and still ended a field with a wrong press is done after six fields
    const wrongOf = (field: VfField) => field.kinds.findIndex((kind) => kind === "c")
    const withErrors: VfRecord[] = complete.filter((record) => !("part" in record) || record.part === "conjunction")
    for (let index = 1; index <= 6; index++) {
        const field = vfFieldOf(SEED, "feature", "main", index)
        withErrors.push(index <= 3 ? fieldRecord("feature", index, "error", [pressOn(field, wrongOf(field), 500)]) : fieldRecord("feature", index, "complete", completePresses(field, "alternating")))
    }
    const done = computeVisualForagingSummary([...withErrors, endRecord({ skipped: true })])
    assert.equal(done.featEnds, "eeeccc")
    assert.equal(done.endedEarly, false)
    assert.equal(done.featErrors, 3)
    assert.equal(done.featComplete, 3)
})

test("reading a summary back: the fields of a part with their order, and the class's counts", () => {
    const field = vfFieldOf(SEED, "feature", "main", 2)
    const wrong = field.kinds.findIndex((kind) => kind === "c")
    const first = completePresses(vfFieldOf(SEED, "feature", "main", 1), "alternating")
    const summary = computeVisualForagingSummary([
        fieldRecord("feature", 1, "complete", first),
        fieldRecord("feature", 2, "error", [...completePresses(field, "blocked").slice(0, 2), pressOn(field, wrong, 900)]),
        fieldRecord("feature", 3, "complete", completePresses(vfFieldOf(SEED, "feature", "main", 3), "blocked")),
        endRecord()
    ]) as unknown as Record<string, unknown>
    const views = vfFieldViews(summary, "feature")
    assert.equal(views.length, 3)
    assert.deepEqual(views.map((view) => view.end), ["c", "e", "c"])
    assert.deepEqual(views.map((view) => view.runs), [30, null, 2])
    assert.deepEqual(views[0].cells, first.map((press) => press.cell))
    assert.equal(views[0].sequence, "AB".repeat(15))
    assert.equal(views[1].sequence, "AA")
    assert.equal(views[1].cells.length, 2)
    assert.equal(views[1].errorCell, wrong)
    assert.equal(views[2].timeMs, 12000)
    assert.deepEqual(vfFieldViews(summary, "conjunction"), [])
    assert.deepEqual(vfCompleteRuns(summary, "feature"), [30, 2])
    assert.equal(vfEndCounts([summary], ["c"]), 2)
    assert.equal(vfEndCounts([summary], ["e"], "feature"), 1)
    assert.equal(vfEndCounts([summary], ["e"], "conjunction"), 0)
    assert.deepEqual(vfLongRunShare([summary], "feature"), { amount: 50, count: 2 })
    assert.deepEqual(vfLongRunShare([summary], "conjunction"), { amount: null, count: 0 })
    assert.deepEqual(vfReadList("12 - 7"), [12, null, 7])
    assert.deepEqual(vfReadList(null), [])
    assert.deepEqual(vfInputCountsOf({ inputs: "m3t40p1" }), { mouse: 3, touch: 40, pen: 1 })
    for (let cell = 0; cell < 60; cell++) assert.equal(vfCellOfCode(vfCellCode(cell)), cell)
    assert.equal(vfCellOfCode(" "), null)
})

test("the rehearsal's simulated runs: complete, scored by the task's own summary, more runs in the feature part", () => {
    const random = seededRandom(99)
    const seedRun = { skipped: false, inputs: "m0t300p0", devicePixelRatio: 3, fieldsPerPart: 4, uiLanguage: "de", viewport: "390x664", stageLayout: "p" }
    const summaries = Array.from({ length: 60 }, () => reconcileSimulatedVisualForagingSummary({}, seedRun, random))
    let inMain = 0
    let positive = 0
    for (const summary of summaries) {
        assert.equal(summary.uiLanguage, "de")
        assert.equal(summary.fieldsPerPart, 4)
        assert.equal(summary.stageLayout, "p")
        assert.ok(String(summary.inputs).startsWith("m0t"))
        for (const value of Object.values(summary)) if (typeof value === "string") assert.ok(value.length <= 400)
        // the strings and the numbers agree
        for (const part of VF_PARTS) {
            for (const view of vfFieldViews(summary, part)) {
                if (!view.complete) continue
                assert.equal(view.sequence.length, VF_STRUCTURE.TARGETS)
                assert.equal(view.runs, vfRunsOf(view.sequence))
                assert.equal(new Set(view.cells).size, VF_STRUCTURE.TARGETS)
            }
        }
        if (!vfInMain(summary)) continue
        inMain += 1
        if ((summary.runsDiff as number) > 0) positive += 1
    }
    assert.ok(inMain >= 55, String(inMain))
    assert.ok(positive >= inMain * 0.7, `${positive} of ${inMain}`)
    assert.deepEqual(reconcileSimulatedVisualForagingSummary({}, { skipped: true }, random), { skipped: true })
    // a wrong press is replaced at most twice per part
    const records = simulateVisualForagingRecords(seededRandom(5), { ...drawSimulatedVfProfile(seededRandom(5)), errorFeature: 1, errorConjunction: 0 }, { seed: SEED, firstPart: "conjunction", targetSet: "B", fieldsPerPart: 4, method: "mouse", devicePixelRatio: 1, uiLanguage: "en", viewport: null, stageLayout: "landscape" })
    const all = computeVisualForagingSummary(records)
    assert.equal(all.featEnds, "eeeeee")
    assert.equal(all.conjEnds, "cccc")
    assert.equal(all.practice, "c:c f:c")
    assert.equal(all.stageLayout, "l")
    const replacements = records.filter((record): record is VfFieldRecord => record.kind === "field" && record.stage === "main" && record.part === "feature").map((record) => record.replacement)
    assert.deepEqual(replacements, [false, true, true, false, false, false])
})

test("what a publication keeps (v0.31.2): the class means of both parts with their counts, nothing of a single person", () => {
    const random = seededRandom(7)
    const seedRun = { skipped: false, inputs: "m0t300p0", devicePixelRatio: 3, fieldsPerPart: 4, uiLanguage: "de", viewport: "390x664", stageLayout: "p" }
    const summaries = Array.from({ length: 14 }, () => reconcileSimulatedVisualForagingSummary({}, seedRun, random)).filter(vfInMain)
    assert.ok(summaries.length >= 10, String(summaries.length))
    const presenter = buildInstructorPresenterData("visual_foraging", summaries, VF_DEFAULT_CONFIG) as InstructorPresenterSnapshot
    // the dashboard draws every person's pair of values
    assert.ok(presenter.plot?.individuals)
    const published = publishablePresenter(presenter)
    assert.equal(published.plot?.individuals, undefined)
    assert.equal(published.methods, undefined)
    assert.equal(published.panelData, undefined)
    assert.equal(published.heroDots, undefined)
    assert.deepEqual(published.plot?.series.map((series) => series.id), ["feature", "conjunction"])
    for (const series of published.plot!.series) assert.equal(series.metric?.count, summaries.length)
    // no list with one number per person, and no seed (a seed draws a person's fields again)
    const lists: string[] = []
    const walk = (value: unknown, where: string): void => {
        if (Array.isArray(value)) {
            if (value.length >= summaries.length && value.every((item) => typeof item === "number")) lists.push(where)
            value.forEach((item, index) => walk(item, `${where}[${index}]`))
        } else if (value && typeof value === "object") {
            for (const [key, item] of Object.entries(value)) walk(item, `${where}.${key}`)
        }
    }
    walk(published, "published")
    assert.deepEqual(lists, [])
    const text = JSON.stringify(published)
    for (const summary of summaries) {
        assert.equal(text.includes(String(summary.seed)), false)
        assert.equal(text.includes(String(summary.featCells)), false)
    }
})

test("the setting, the metadata and the area", () => {
    assert.deepEqual(validateVisualForagingConfig(undefined), { fieldsPerCondition: 4 })
    assert.deepEqual(validateVisualForagingConfig({ fieldsPerCondition: 7 }), { fieldsPerCondition: 7 })
    assert.deepEqual(validateVisualForagingConfig({ fieldsPerCondition: 6.4 }), { fieldsPerCondition: 6 })
    assert.deepEqual(validateVisualForagingConfig({ fieldsPerCondition: "10" }), { fieldsPerCondition: 10 })
    assert.deepEqual(validateVisualForagingConfig({ fieldsPerCondition: 99 }), { fieldsPerCondition: 10 })
    assert.deepEqual(validateVisualForagingConfig({ fieldsPerCondition: 1 }), { fieldsPerCondition: 4 })
    assert.deepEqual(VF_DEFAULT_CONFIG, { fieldsPerCondition: 4 })
    assert.deepEqual(VF_CONFIG_FIELDS.map((field) => [field.key, field.min, field.max, field.step]), [["fieldsPerCondition", 4, 10, 1]])
    const definition = taskDefinitions.visual_foraging
    assert.equal(definition.taskVersion, VISUAL_FORAGING_TASK_VERSION)
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Collect the Targets")
    assert.equal(definition.holdResultUntilReveal, true)
    // v0.31.2 (an owner's decision): publishable, listed as an observed difference without medals
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "firstPart", levels: VF_PARTS }, { key: "targetSet", levels: VF_TARGET_SETS }] })
    assert.equal(definition.distribution.getValue({ featMeanRuns: 14.5, conjMeanRuns: 2.25, runsDiff: 12.25 }), 12.25)
    assert.equal(definition.distribution.getValue({ featMeanRuns: 14.5, conjMeanRuns: null, runsDiff: null }), null)
    // the field, 6 px and the status line below it
    assert.equal(VF_STAGE.width, VF_GEOMETRY.FIELD_WIDTH_PX)
    assert.equal(VF_STAGE.height, VF_GEOMETRY.FIELD_HEIGHT_PX + 6 + 20)
    assert.equal(VF_STAGE.landscape.height, VF_GEOMETRY.FIELD_HEIGHT_PX)
})
