import assert from "node:assert/strict"
import test from "node:test"
import fs from "node:fs"
import path from "node:path"

import {
    buildCancellationPlan,
    cancellationPanelData,
    cellCentre,
    cellsOfLayout,
    circlePath,
    clampToField,
    CT_DEFAULT_VARIANT,
    CT_WIDE_GRID,
    classifyPresses,
    computeCancellationSummary,
    CT_MAIN_GRID,
    CT_MAP_COUNT_SIZE,
    CT_MAP_DARK_TEXT,
    CT_MAP_LIGHT_TEXT_FROM,
    CT_MAP_SHARE_SIZE,
    CT_MAP_STEPS,
    CT_PRACTICE_GRID,
    ctBadgeLabel,
    ctCellMap,
    ctMapCountSize,
    ctMapStep,
    ctMapTextColor,
    ctDoneTimeMedian,
    ctNobodyOmitted,
    ctPathMarks,
    ctStepBadges,
    ctTimelessLog,
    decodePressLog,
    drawSimulatedCtProfile,
    encodePressLogs,
    endCodeOf,
    fieldViewOf,
    gapOf,
    generateFieldFor,
    generateMainField,
    generatePracticeField,
    generateUprightClosedField,
    generateWideField,
    generatorVersionOf,
    mainGridOf,
    hitAreas,
    inputCountsOf,
    layoutCodeOf,
    locatePress,
    markedOfLayout,
    pathLabelOf,
    pressCodeOf,
    readCancellationPanelData,
    reconcileSimulatedCancellationSummary,
    scoreField,
    sideOf,
    simulateCancellationRecords,
    stableHash,
    stimulusSetOfCells,
    variantOf,
    type CtVariant,
    type CtCellType,
    type CtEnd,
    type CtEndRecord,
    type CtFieldRecord,
    type CtPress,
    type CtRecord,
    type CtTechnical
} from "../src/lib/tasks/cancellationTaskLogic"
import { CANCELLATION_LABEL_KEYS, cancellationAnnotations, cancellationTaskPresenter } from "../src/lib/tasks/cancellationTaskPresenter"
import { buildInstructorPresenterData, PANEL_DATA_MAX_CHARS, stripPresenterIndividuals, withoutCombinedOnlyParts } from "../src/lib/tasks/instructorPresenter"
import { CT_CONFIG_FIELDS, CT_DEFAULT_CONFIG, CT_GEOMETRY, CT_STAGE, CT_STAGE_WIDE, CT_STRUCTURE, CT_THRESHOLDS, CT_TIMING, taskDefinitions, validateCancellationConfig } from "../src/lib/tasks/taskMetadata"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import { fitStageLayout, windowMinimaFor } from "../src/lib/taskRoom"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import type { SummaryEvent } from "../src/lib/apiContract"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { GERMAN_TASK_RUNTIME_COPY as SECONDARY_TASK_RUNTIME_COPY_DE } from "../src/lib/tasks/runtimeCopy/index"

// --- helpers ------------------------------------------------------------------------

const PRESENTER = "pages.instructorSession.results.presenter"
const NB = " "
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
const lookup = (messages: Record<string, unknown>, key: string): unknown => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)

// a press on a cell's centre (or beside the circles at a gap)
function onCell(cell: number, tMs: number, method: CtPress["method"] = "mouse"): CtPress {
    return { cell, dx: 0, dy: 0, inCell: true, tMs, method }
}
function beside(cell: number, tMs: number): CtPress {
    return { cell, dx: 23, dy: 0, inCell: false, tMs, method: "mouse" }
}

const targetsOf = (cells: readonly CtCellType[]) => cells.map((type, index) => (type === "t" ? index : -1)).filter((index) => index >= 0)
const distractorsOf = (cells: readonly CtCellType[]) => cells.map((type, index) => (type !== "t" ? index : -1)).filter((index) => index >= 0)

function field(cells: readonly CtCellType[], fieldIndex: number, presses: CtPress[], end: CtEnd = "done", technical: CtTechnical | null = null, extra: Partial<CtFieldRecord> = {}): CtFieldRecord {
    return {
        kind: "field",
        stage: fieldIndex === 0 ? "practice" : "main",
        isPractice: fieldIndex === 0,
        fieldIndex,
        layout: cells.join(""),
        end,
        technical: end === "technical" ? technical ?? "hidden" : null,
        durationMs: end === "done" ? 30000 : null,
        presses,
        outsideRunner: 0,
        blurCount: 0,
        stageLayout: "portrait",
        devicePixelRatio: 1,
        timestampIso: "2026-10-21T10:00:00.000Z",
        ...extra
    }
}

function endRecord(skipped = false, repeat = false): CtEndRecord {
    return { kind: "end", skipped, seed: 7, generatorVersion: "ct-gen-1", geometryVersion: "ct-geom-1", uiLanguage: "en", viewport: "1280x800", repeat, durationSec: 120 }
}

// a person who finds all targets of both fields except `omitLeft` left and
// `omitRight` right targets in each field
function person(seed: number, options: { omitLeft?: number; omitRight?: number; falseMarks?: number; firstRight?: boolean; validFields?: 0 | 1 | 2; repeat?: boolean } = {}): Record<string, unknown> {
    const plan = buildCancellationPlan(seed)
    const records: CtRecord[] = [field(plan.practice, 0, targetsOf(plan.practice).map((cell, index) => onCell(cell, 1000 * (index + 1))))]
    plan.fields.forEach((cells, place) => {
        const targets = targetsOf(cells)
        const left = targets.filter((cell) => sideOf(cell, CT_MAIN_GRID) === "L")
        const right = targets.filter((cell) => sideOf(cell, CT_MAIN_GRID) === "R")
        const kept = [...left.slice(options.omitLeft ?? 0), ...right.slice(options.omitRight ?? 0)]
        const ordered = options.firstRight ? [...kept.filter((cell) => sideOf(cell, CT_MAIN_GRID) === "R"), ...kept.filter((cell) => sideOf(cell, CT_MAIN_GRID) === "L")] : kept.sort((a, b) => a - b)
        const presses = [...ordered, ...distractorsOf(cells).slice(0, options.falseMarks ?? 0)].map((cell, index) => onCell(cell, 500 + 700 * index))
        const valid = (options.validFields ?? 2) > place
        records.push(field(cells, place + 1, presses, valid ? "done" : "technical", valid ? null : "width"))
    })
    records.push(endRecord(false, options.repeat === true))
    return computeCancellationSummary(records) as unknown as Record<string, unknown>
}

// --- the fields -----------------------------------------------------------------

test("the main fields: 20 targets, 20 open at the bottom, 20 closed; two targets per row, one in each half; 3 or 4 per column of a half (one with 4); the two fields differ (1000 seeds)", () => {
    for (let seed = 1; seed <= 1000; seed++) {
        const plan = buildCancellationPlan(seed)
        assert.notEqual(plan.fields[0].join(""), plan.fields[1].join(""), `${seed}`)
        for (const cells of plan.fields) {
            assert.equal(cells.length, 60)
            assert.equal(cells.filter((type) => type === "t").length, 20)
            assert.equal(cells.filter((type) => type === "u").length, 20)
            assert.equal(cells.filter((type) => type === "c").length, 20)
            for (let row = 0; row < 10; row++) {
                const line = cells.slice(row * 6, row * 6 + 6)
                assert.equal(line.slice(0, 3).filter((type) => type === "t").length, 1, `${seed} row ${row}`)
                assert.equal(line.slice(3).filter((type) => type === "t").length, 1, `${seed} row ${row}`)
                assert.equal(line.filter((type) => type === "u").length, 2)
                assert.equal(line.filter((type) => type === "c").length, 2)
            }
            for (const half of [[0, 1, 2], [3, 4, 5]]) {
                const perColumn = half.map((column) => Array.from({ length: 10 }, (_, row) => cells[row * 6 + column]).filter((type) => type === "t").length)
                assert.deepEqual([...perColumn].sort(), [3, 3, 4], `${seed}: ${perColumn}`)
            }
        }
        // the practice field: 12 cells, 4 of each, one of each per row, targets in at least two columns
        assert.equal(plan.practice.length, 12)
        for (let row = 0; row < 4; row++) assert.deepEqual([...plan.practice.slice(row * 3, row * 3 + 3)].sort(), ["c", "t", "u"])
        assert.ok(new Set(targetsOf(plan.practice).map((cell) => cell % 3)).size >= 2, `${seed}`)
    }
    // the same seed, the same fields; the generator alone draws as described
    assert.deepEqual(buildCancellationPlan(42), buildCancellationPlan(42))
    assert.equal(generateMainField(seededRandom(3)).length, 60)
    assert.equal(generatePracticeField(seededRandom(3)).length, 12)
})

test("the geometry: centres at 24 + 48c / 24 + 48r, 44 x 44 hit areas that never overlap, presses in the gaps are beside the circles", () => {
    assert.deepEqual(cellCentre(0, CT_MAIN_GRID), { x: 24, y: 24 })
    assert.deepEqual(cellCentre(59, CT_MAIN_GRID), { x: 264, y: 456 })
    assert.deepEqual(cellCentre(7, CT_MAIN_GRID), { x: 72, y: 72 })
    const areas = hitAreas(CT_MAIN_GRID)
    assert.equal(areas.length, 60)
    for (const area of areas) {
        assert.equal(area.width, 44)
        assert.equal(area.height, 44)
        const centre = cellCentre(area.index, CT_MAIN_GRID)
        assert.equal(area.left + 22, centre.x)
        assert.equal(area.top + 22, centre.y)
    }
    for (let first = 0; first < areas.length; first++) {
        for (let second = first + 1; second < areas.length; second++) {
            const a = areas[first]
            const b = areas[second]
            const overlap = a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height
            assert.equal(overlap, false, `${first} ${second}`)
        }
    }
    // the edges of a hit area belong to it; the 4 px gap between two cells does not
    assert.deepEqual(locatePress(24 + 22, 24, CT_MAIN_GRID), { cell: 0, dx: 22, dy: 0, inCell: true })
    assert.equal(locatePress(24 + 22.5, 24, CT_MAIN_GRID)?.inCell, false)
    assert.equal(locatePress(48, 24, CT_MAIN_GRID)?.inCell, false)
    assert.equal(locatePress(48, 24, CT_MAIN_GRID)?.cell, 1)
    assert.equal(locatePress(288, 480, CT_MAIN_GRID)?.cell, 59)
    assert.equal(locatePress(-0.1, 10, CT_MAIN_GRID), null)
    assert.equal(locatePress(10, 480.1, CT_MAIN_GRID), null)
    assert.equal(locatePress(150, 100, CT_PRACTICE_GRID), null)
    // a press the surface got a fraction of a pixel past its edge (rounded pointer coordinates) is pulled
    // back onto it and counts beside the nearest circle, never lost
    assert.deepEqual(clampToField(-0.3, 100.5, CT_MAIN_GRID), { x: 0, y: 100.5 })
    assert.deepEqual(clampToField(288.4, 480.6, CT_MAIN_GRID), { x: 288, y: 480 })
    assert.deepEqual(clampToField(-0.4, -0.2, CT_PRACTICE_GRID), { x: 0, y: 0 })
    const edge = clampToField(-0.3, 24, CT_MAIN_GRID)
    assert.deepEqual(locatePress(edge.x, edge.y, CT_MAIN_GRID), { cell: 0, dx: -24, dy: 0, inCell: false })
    // the halves: columns 0-2 left, 3-5 right
    assert.deepEqual([0, 1, 2, 3, 4, 5].map((column) => sideOf(column, CT_MAIN_GRID)), ["L", "L", "L", "R", "R", "R"])
})

test("the circles: a 60 degree gap centred at the top (target) or at the bottom, radius 10, closed circles without a path", () => {
    assert.equal(circlePath(null, 24, 24), null)
    assert.equal(circlePath(gapOf("c"), 24, 24), null)
    const target = circlePath(gapOf("t"), 24, 24) ?? ""
    const numbers = (target.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    // M x1 y1 A 10 10 0 1 1 x2 y2: the ends at +30 and -30 degrees from the top
    const [x1, y1, , , , , , x2, y2] = numbers
    assert.ok(Math.abs(x1 - (24 + 10 * Math.sin(Math.PI / 6))) < 0.001 && Math.abs(y1 - (24 - 10 * Math.cos(Math.PI / 6))) < 0.001, target)
    assert.ok(Math.abs(x2 - (24 - 10 * Math.sin(Math.PI / 6))) < 0.001 && Math.abs(y2 - y1) < 0.001, target)
    assert.match(target, / A 10 10 0 1 1 /)
    const down = (circlePath(gapOf("u"), 24, 24) ?? "").match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
    assert.ok(down[1] > 24 && down[8] > 24, "the gap of a circle open at the bottom lies below the centre")
    assert.equal(CT_GEOMETRY.RADIUS_PX, 10)
    assert.equal(CT_GEOMETRY.STROKE_PX, 2)
    assert.equal(CT_GEOMETRY.GAP_DEG, 60)
})

// --- presses and scores ------------------------------------------------------------

test("the specification's check: target A, A, target B, A gives 2 hits, 1 immediate and 1 later revisit; a press beside the circles changes nothing", () => {
    const cells = buildCancellationPlan(5).fields[0]
    const [a, b] = targetsOf(cells)
    assert.deepEqual(classifyPresses(cells, [onCell(a, 1), onCell(a, 2), onCell(b, 3), onCell(a, 4)]), ["hit", "revisitImmediate", "hit", "revisitDelayed"])
    const score = scoreField(cells, [onCell(a, 1), onCell(a, 2), onCell(b, 3), onCell(a, 4)], CT_MAIN_GRID)
    assert.equal(score.hits, 2)
    assert.equal(score.revisitsImmediate, 1)
    assert.equal(score.revisitsDelayed, 1)
    assert.equal(score.falseMarks, 0)
    // a press in a gap between A and A: still an immediate revisit
    assert.deepEqual(classifyPresses(cells, [onCell(a, 1), beside(a, 2), onCell(a, 3)]), ["hit", "outside", "revisitImmediate"])
    // revisits and presses beside the circles never add hits or false marks
    const distractor = distractorsOf(cells)[0]
    const mixed = scoreField(cells, [onCell(distractor, 1), onCell(distractor, 2), beside(a, 3), onCell(a, 4)], CT_MAIN_GRID)
    assert.deepEqual([mixed.hits, mixed.falseMarks, mixed.revisitsImmediate, mixed.outside], [1, 1, 1, 1])
    assert.equal(mixed.marked.filter(Boolean).length, 2)
})

test("omissions by side: the side measure is left minus right, 0 without omissions; the first search side is the side of the first selected target", () => {
    const cells = buildCancellationPlan(9).fields[1]
    const targets = targetsOf(cells)
    const all = scoreField(cells, targets.map((cell, index) => onCell(cell, index)), CT_MAIN_GRID)
    assert.deepEqual([all.hits, all.omissions, all.omittedLeft, all.omittedRight, all.sideMeasure], [20, 0, 0, 0, 0])
    const left = targets.filter((cell) => sideOf(cell, CT_MAIN_GRID) === "L")
    const right = targets.filter((cell) => sideOf(cell, CT_MAIN_GRID) === "R")
    const some = scoreField(cells, [...right.map((cell) => onCell(cell, 1)), ...left.slice(3).map((cell) => onCell(cell, 2))], CT_MAIN_GRID)
    assert.deepEqual([some.omittedLeft, some.omittedRight, some.sideMeasure, some.firstSide], [3, 0, 3, "R"])
    // a false mark before the first target does not decide the side
    const falseFirst = scoreField(cells, [onCell(distractorsOf(cells).find((cell) => sideOf(cell, CT_MAIN_GRID) === "L") as number, 1), onCell(right[0], 2)], CT_MAIN_GRID)
    assert.equal(falseFirst.firstSide, "R")
    assert.equal(scoreField(cells, [], CT_MAIN_GRID).firstSide, "n")
})

test("the summary: a field ended with Done and no press is a valid observation, an interrupted one is not; two fields give the hit share, one the separate one", () => {
    const plan = buildCancellationPlan(11)
    const empty = computeCancellationSummary([field(plan.fields[0], 1, []), field(plan.fields[1], 2, [], "technical", "hidden"), endRecord()])
    assert.equal(empty.f1End, "d")
    assert.equal(empty.f1Hits, 0)
    assert.equal(empty.f2End, "h")
    assert.equal(empty.f2Hits, null)
    assert.equal(empty.validFields, 1)
    assert.equal(empty.hitShare, null)
    assert.equal(empty.hitShareOne, 0)
    assert.equal(empty.f1First, "n")
    // the time limit and the causes of interruptions
    const timed = computeCancellationSummary([field(plan.fields[0], 1, [], "timeout"), field(plan.fields[1], 2, [], "technical", "zoom"), endRecord()])
    assert.deepEqual([timed.f1End, timed.f1Ms, timed.f2End], ["t", null, "z"])
    assert.equal(endCodeOf({ end: "technical", technical: "orientation" }), "g")
    assert.equal(endCodeOf({ end: "technical", technical: "stage" }), "g")
    // two valid fields: equal weight; the side index is the mean of the two side measures
    const two = person(13, { omitLeft: 2 })
    assert.equal(two.validFields, 2)
    assert.equal(two.hitShare, 90)
    assert.equal(two.sideIndex, 2)
    assert.equal(two.hitShareOne, null)
    assert.equal(two.f1Ms, 30000)
    assert.equal(two.practice, "4:0:0:d")
    assert.equal(two.inputs, "m36t0p0")
    assert.equal(two.qualityExclude, false)
    // the layout carries the marks in upper case
    assert.equal((two.f1Layout as string).replace(/[a-z]/g, "").length, 18)
    // skipped on the first screen; left at the pause (ended early); a repeat is excluded by its own rule
    const skipped = computeCancellationSummary([endRecord(true)])
    assert.deepEqual([skipped.skipped, skipped.endedEarly, skipped.validFields, skipped.f1End, skipped.practice], [true, false, 0, null, null])
    const early = computeCancellationSummary([field(plan.practice, 0, []), field(plan.fields[0], 1, []), endRecord(true)])
    assert.deepEqual([early.skipped, early.endedEarly, early.validFields], [false, true, 1])
    const repeat = person(15, { repeat: true })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude], [true, true])
    assert.equal(repeat.suspectCount, 0)
    assert.equal(repeat.timeoutRate, 0)
})

// --- the strings ------------------------------------------------------------------

test("the press codes: cell, offsets and time back from the log; presses beside the circles marked; two strings per field, the rest counted", () => {
    const press: CtPress = { cell: 10, dx: -24, dy: 0, inCell: true, tMs: 1760, method: "touch" }
    assert.equal(pressCodeOf(press), "a0o02Q")
    assert.deepEqual(decodePressLog("a0o02Q~Xyo0Ax"), [
        { cell: 10, dx: -24, dy: 0, inCell: true, tMs: 1760 },
        { cell: 59, dx: 10, dy: 0, inCell: false, tMs: (36 * 62 + 33) * 10 }
    ])
    // the guide's example: a press 18 px left of cell 10's centre after 1.76 s, then one in the gap left of it
    assert.deepEqual(decodePressLog("a6o02Q~a0o02Q"), [
        { cell: 10, dx: -18, dy: 0, inCell: true, tMs: 1760 },
        { cell: 10, dx: -24, dy: 0, inCell: false, tMs: 1760 }
    ])
    assert.deepEqual(decodePressLog("a0o0"), [])
    assert.deepEqual(decodePressLog("#garbage"), [])
    // rounding and clamping: offsets to whole pixels within +-24, times to hundredths
    assert.deepEqual(decodePressLog(pressCodeOf({ cell: 3, dx: 40, dy: -7.6, inCell: false, tMs: 59994 })), [{ cell: 3, dx: 24, dy: -8, inCell: false, tMs: 59990 }])
    // 66 cell presses fit one string; more go to the second, beyond that they are counted
    const many = Array.from({ length: 150 }, (_, index) => onCell(index % 60, index * 400))
    const logs = encodePressLogs(many)
    assert.equal(logs.log.length, 396)
    assert.equal(logs.log2.length, 396)
    assert.equal(logs.truncated, 150 - 132)
    assert.equal(decodePressLog(logs.log + logs.log2).length, 132)
    // layouts: lower case cells, upper case where marked
    assert.equal(layoutCodeOf(["t", "u", "c"], [true, false, true]), "TuC")
    assert.deepEqual(cellsOfLayout("TuC"), ["t", "u", "c"])
    assert.deepEqual(markedOfLayout("TuC"), [true, false, true])
    assert.equal(cellsOfLayout("tx"), null)
})

test("the worst case summary: at most 50 keys, every string at most 400 characters, never a leading minus, the body under 16 KB; the server accepts it", () => {
    const plan = buildCancellationPlan(77)
    // 150 presses per field (many beside the circles, late in the minute), scores from all of them
    const presses = (_cells: CtCellType[]) => Array.from({ length: 150 }, (_, index) => (index % 3 === 0 ? beside(index % 60, 59000) : onCell(index % 60, 59000 + index)))
    const records: CtRecord[] = [
        field(plan.practice, 0, Array.from({ length: 40 }, (_, index) => onCell(index % 12, 29000))),
        field(plan.fields[0], 1, presses(plan.fields[0]), "timeout", null, { outsideRunner: 99, blurCount: 12, stageLayout: "landscape" }),
        field(plan.fields[1], 2, presses(plan.fields[1]), "done", null, { durationMs: 59999.6 }),
        { ...endRecord(false, true), viewport: "99999x99999", uiLanguage: "de" }
    ]
    const summary = computeCancellationSummary(records) as unknown as Record<string, unknown>
    // v0.20.9: 49 keys of 1.0 plus the two settings and the false marks by gap (53; the server caps at 60)
    assert.ok(Object.keys(summary).length <= 53, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value !== "string") continue
        assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(!value.startsWith("-"), key)
    }
    const cut = encodePressLogs(presses(plan.fields[0])).truncated
    assert.ok(cut > 0)
    assert.equal(summary.logTruncated, 2 * cut)
    // every press counted although the logs are cut: 100 cell presses per field on 60 cells
    assert.equal((summary.f1Hits as number) + (summary.f1False as number) + (summary.f1RevImm as number) + (summary.f1RevDel as number), 100)
    assert.equal(summary.f1Outside, 50)
    assert.equal(summary.f2Ms, 60000)
    assert.equal(summary.stageLayout, "pl")
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "cancellation_task", taskVersion: "1.0", summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 2, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-21T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
    // the private view decodes the logs back with the scores' rules and names the presses beyond them
    const view = fieldViewOf(summary, 1)
    assert.equal(view.steps.length, 150 - cut)
    assert.equal(view.missingSteps, cut)
    assert.equal(view.end, "t")
    assert.equal(view.regular, true)
})

test("the private view's steps follow the stored order exactly (the guide's example decodes the same way)", () => {
    const plan = buildCancellationPlan(21)
    const cells = plan.fields[0]
    const [a, b] = targetsOf(cells)
    const distractor = distractorsOf(cells)[0]
    const summary = computeCancellationSummary([field(cells, 1, [onCell(a, 1000), onCell(a, 1500), beside(b, 1800), onCell(b, 2000), onCell(distractor, 2600), onCell(a, 3100)]), endRecord()]) as unknown as Record<string, unknown>
    const view = fieldViewOf(summary, 1)
    assert.deepEqual(view.steps.map((step) => step.kind), ["hit", "revisitImmediate", "outside", "hit", "false", "revisitDelayed"])
    assert.deepEqual(view.steps.map((step) => step.cell), [a, a, b, b, distractor, a])
    assert.deepEqual(view.steps.map((step) => step.tMs), [1000, 1500, 1800, 2000, 2600, 3100])
    assert.equal(view.missingSteps, 0)
    assert.deepEqual([view.hits, view.falseMarks, view.revisitsImmediate, view.revisitsDelayed, view.outside], [2, 1, 1, 1, 1])
    // a field that was not reached
    assert.equal(fieldViewOf(summary, 2).end, null)
})

test("the numbered badges: one per first selection, one per revisited circle with all its numbers (A, B, A, C, A gives 3 · 5 on A)", () => {
    const cells = buildCancellationPlan(23).fields[0]
    const [a, b, c] = targetsOf(cells)
    const steps = fieldViewOf(computeCancellationSummary([field(cells, 1, [onCell(a, 100), onCell(b, 200), onCell(a, 300), onCell(c, 400), onCell(a, 500)]), endRecord()]) as unknown as Record<string, unknown>, 1).steps
    assert.deepEqual(steps.map((step) => step.kind), ["hit", "hit", "revisitDelayed", "hit", "revisitDelayed"])
    assert.deepEqual(ctStepBadges(steps, steps.length), [
        { kind: "hit", cell: a, numbers: [1] },
        { kind: "hit", cell: b, numbers: [2] },
        { kind: "revisit", cell: a, numbers: [3, 5] },
        { kind: "hit", cell: c, numbers: [4] }
    ])
    // the label joins the numbers with thin-spaced middle dots, never with a comma (a decimal in German)
    assert.equal(ctBadgeLabel([3, 5]), "3\u2009\u00b7\u20095")
    assert.equal(ctBadgeLabel([12]), "12")
    assert.doesNotMatch(ctBadgeLabel([2, 3, 14]), /[,.]/)
    // during the playback only the steps shown so far
    assert.deepEqual(ctStepBadges(steps, 3).map((badge) => badge.numbers), [[1], [2], [3]])
    assert.deepEqual(ctStepBadges(steps, 0), [])
    // A, A, A: one badge with both immediate revisits; a press beside the circles keeps its number but gets no badge
    const again = classifyPresses(cells, [onCell(a, 1), onCell(a, 2), beside(a, 3), onCell(a, 4)]).map((kind, place) => ({ cell: a, kind, press: place }))
    assert.deepEqual(ctStepBadges(again, again.length), [{ kind: "hit", cell: a, numbers: [1] }, { kind: "revisit", cell: a, numbers: [2, 4] }])
})

test("the drawn path takes the targets left out from the layout: a target found by a press beyond the logs is never a dashed ring", () => {
    const plan = buildCancellationPlan(29)
    const cells = plan.fields[0]
    const targets = targetsOf(cells)
    const distractors = distractorsOf(cells)
    // 140 presses on circles without a target (revisits after the first 40), then every target: the logs end long before
    const presses = [...Array.from({ length: 140 }, (_, index) => onCell(distractors[index % 40], 100 + index * 300)), ...targets.map((cell, index) => onCell(cell, 50000 + index * 400))]
    const summary = computeCancellationSummary([field(cells, 1, presses), endRecord()]) as unknown as Record<string, unknown>
    assert.ok((summary.logTruncated as number) >= 20)
    assert.equal(summary.f1Hits, 20)
    const view = fieldViewOf(summary, 1)
    assert.ok(view.missingSteps > 0)
    // from the decoded steps alone every target would look left out
    const fromSteps = ctPathMarks(view.cells ?? [], view.steps, view.steps.length, [])
    assert.equal(fromSteps.omitted.filter(Boolean).length, 20)
    // with the layout's marks none is, and the last step shows every mark
    const drawn = ctPathMarks(view.cells ?? [], view.steps, view.steps.length, view.marked)
    assert.equal(drawn.omitted.filter(Boolean).length, 0)
    assert.equal(drawn.marked.filter(Boolean).length, 60)
    // before the last step only the marks of the steps shown so far
    assert.equal(ctPathMarks(view.cells ?? [], view.steps, 10, view.marked).marked.filter(Boolean).length, 10)
    // a target really left out stays a dashed ring
    const omitted = person(30, { omitLeft: 1 })
    const omittedView = fieldViewOf(omitted, 1)
    assert.equal(ctPathMarks(omittedView.cells ?? [], omittedView.steps, omittedView.steps.length, omittedView.marked).omitted.filter(Boolean).length, 1)
})

// --- the class view -----------------------------------------------------------------

test("the class view: the specification's empty texts, one person a single observation, the small-group line from 2 to 9, the ceiling sentence", () => {
    assert.equal(buildInstructorPresenterData("cancellation_task", [computeCancellationSummary([endRecord(true)]) as unknown as Record<string, unknown>])?.emptyKey, `${PRESENTER}.emptyStates.cancellation_task`)
    // someone with one regularly ended field, nobody with two: the two-field line
    const oneField = buildInstructorPresenterData("cancellation_task", [person(3, { validFields: 1 })])
    assert.equal(oneField?.emptyKey, `${PRESENTER}.emptyStates.cancellation_task_twoFields`)
    // ...and the separate single-field figure with its own n stays
    assert.equal(oneField?.supplementary?.find((figure) => figure.id === "oneField")?.count, 1)
    const one = buildInstructorPresenterData("cancellation_task", [person(4)])
    assert.equal(one?.hero.metric?.count, 1)
    assert.equal(one?.singleObservation, true)
    assert.equal(one?.smallGroup, undefined)
    // nobody left anything out: the ceiling sentence
    assert.deepEqual(one?.annotations?.map((note) => note.key), [`${PRESENTER}.annotations.cancellation_task_ceiling`])
    const small = buildInstructorPresenterData("cancellation_task", [person(5), person(6, { omitLeft: 1 }), person(7)])
    assert.equal(small?.smallGroup, true)
    assert.equal(small?.smallGroupKey, `${PRESENTER}.annotations.cancellation_task_smallGroup`)
    assert.equal(small?.annotations, undefined)
    const ten = buildInstructorPresenterData("cancellation_task", Array.from({ length: 10 }, (_, index) => person(20 + index)))
    assert.equal(ten?.smallGroup, undefined)
    assert.deepEqual(cancellationAnnotations(0, []), [])
    // the ceiling also needs everybody with only one valid field to have found every target
    const withSingle = buildInstructorPresenterData("cancellation_task", [person(40), person(41), person(42, { validFields: 1, omitLeft: 5 })])
    assert.equal(withSingle?.annotations, undefined)
    assert.equal(ctNobodyOmitted([person(40), person(42, { validFields: 1, omitLeft: 5 })]), false)
    assert.equal(ctNobodyOmitted([person(40), person(43, { validFields: 1 })]), true)
    assert.deepEqual(buildInstructorPresenterData("cancellation_task", [person(40), person(43, { validFields: 1 })])?.annotations?.map((note) => note.key), [`${PRESENTER}.annotations.cancellation_task_ceiling`])
})

test("the methods row on the practice counts only regularly ended practice fields", () => {
    const interrupted = { ...person(44), practice: "1:0:0:h" }
    const presenter = buildInstructorPresenterData("cancellation_task", [person(45), { ...person(46), practice: "3:1:0:t" }, interrupted, { ...person(47), practice: "0:0:0:g" }])
    const row = presenter?.methods?.rows.find((item) => item.id === "practiceHits")
    assert.equal(row?.count, 2)
    assert.equal(row?.amount, 3.5)
})

test("the class view: hero, dots, the omissions left and right, cards, first search sides and the repetition figure from the persons with two valid fields", () => {
    const summaries = [
        person(31),
        person(32, { omitLeft: 2 }),
        person(33, { omitRight: 1, falseMarks: 2, firstRight: true }),
        person(34, { validFields: 1 }),
        person(35, { validFields: 0 }),
        computeCancellationSummary([endRecord(true)]) as unknown as Record<string, unknown>
    ]
    const presenter = buildInstructorPresenterData("cancellation_task", summaries)
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 3)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - (100 + 90 + 95) / 3) < 1e-9)
    assert.ok((presenter.hero.metric?.ciHigh ?? 0) <= 100)
    assert.deepEqual([...(presenter.heroDots?.values ?? [])].sort((a, b) => a - b), [90, 95, 100])
    assert.equal(presenter.heroDots?.reference, 100)
    // the omissions per half (means of both fields): left 0, 2, 0 and right 0, 0, 1
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [3, 3])
    assert.ok(Math.abs((presenter.plot?.series[0].metric?.mean ?? 0) - 2 / 3) < 1e-9)
    assert.ok(Math.abs((presenter.plot?.series[1].metric?.mean ?? 0) - 1 / 3) < 1e-9)
    assert.equal(presenter.plot?.individuals?.length, 3)
    const card = (id: string) => presenter.cards.find((item) => item.id === id)?.metric
    assert.ok(Math.abs((card("side")?.mean ?? 0) - (0 + 2 - 1) / 3) < 1e-9)
    assert.ok(Math.abs((card("false")?.mean ?? 0) - 2 / 3) < 1e-9)
    assert.equal(card("revisits")?.mean, 0)
    // first search sides of the three persons in both fields
    // (the second person left out the first two left targets, so a right target came first)
    assert.deepEqual(presenter.levelCounts?.rows.map((row) => row.totals), [[1, 2, 0], [1, 2, 0]])
    assert.equal(presenter.levelCounts?.evaluable, 3)
    assert.equal(presenter.levelCounts?.participations, 6)
    // the repetition figure and the single-field figure with their own n
    assert.equal(presenter.supplementary?.find((figure) => figure.id === "fields")?.count, 3)
    assert.equal(presenter.supplementary?.find((figure) => figure.id === "oneField")?.count, 1)
    // why the other three are not in the main result
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.equal(reasons.one, 1)
    assert.equal(reasons.none, 1)
    assert.equal(reasons.skipped, 1)
    // the methods block: fields by end, the median time to Done over the fields ended that way
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)
    assert.equal(row("personsUsed")?.amount, 3)
    assert.equal(row("endedDone")?.amount, 7)
    assert.equal(row("techGeometry")?.amount, 3)
    assert.equal(row("doneTime")?.amount, 30000)
    assert.equal(row("doneTime")?.count, 7)
    assert.equal(row("sameSide")?.amount, 3)
    assert.equal(row("runsEn")?.amount, 6)
    // Lane Q2: the panel's class data (the cell map of the three persons with two valid fields, the paths of the
    // four with at least one); no cell-map table any more (the panel draws the map)
    assert.equal(presenter.itemOverview, undefined)
    const panel = readCancellationPanelData(presenter.panelData)
    assert.ok(panel)
    assert.equal(panel.cellMap.fields, 6)
    assert.equal(panel.persons, 4)
    assert.deepEqual(panel.paths.map((entry) => entry.label), ["A", "B", "C", "D"])
    assert.deepEqual(presenter.panelData, JSON.parse(JSON.stringify(cancellationPanelData({ counted: summaries }))))
    // never published with the dots, pairs, methods or the panel data; never in a device group
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped?.heroDots, undefined)
    assert.equal(stripped?.methods, undefined)
    assert.equal(stripped?.plot?.individuals, undefined)
    assert.equal(stripped?.panelData, undefined)
    assert.equal(withoutCombinedOnlyParts(presenter).panelData, undefined)
})

test("the pooled cell map: per grid position the targets found over the targets that stood there, both fields of every person with two valid fields", () => {
    const summaries = [person(41), person(42, { omitLeft: 10 }), person(43, { validFields: 1 })]
    const map = ctCellMap(summaries)
    assert.equal(map.fields, 4)
    assert.equal(map.targets.reduce((sum, value) => sum + value, 0), 80)
    assert.equal(map.hits.reduce((sum, value) => sum + value, 0), 80 - 20)
    for (let cell = 0; cell < 60; cell++) assert.ok(map.hits[cell] <= map.targets[cell])
    // positions in the left half lost exactly the left targets of the second person
    const leftTargets = map.targets.filter((_, cell) => sideOf(cell, CT_MAIN_GRID) === "L").reduce((sum, value) => sum + value, 0)
    const leftHits = map.hits.filter((_, cell) => sideOf(cell, CT_MAIN_GRID) === "L").reduce((sum, value) => sum + value, 0)
    assert.deepEqual([leftTargets, leftHits], [40, 20])
    // the panel carries the same map; a position where no target ever stood has n = 0 (drawn blank, never "0 %")
    const panel = cancellationPanelData({ counted: summaries })
    assert.deepEqual(panel.cellMap, map)
    assert.ok(map.targets.some((count) => count === 0))
})

test("the panel data (Lane Q2): the cell map, anonymous paths from 3 persons in a stable order, capped in persons and characters", () => {
    const two = cancellationPanelData({ counted: [person(51), person(52)] })
    assert.equal(two.paths.length, 0)
    assert.equal(two.pathsLeftOut, 2)
    assert.equal(two.cellMap.fields, 4)
    const people = [person(53), person(54, { validFields: 1 }), person(55), person(56, { repeat: true }), person(57, { validFields: 0 })]
    const panel = cancellationPanelData({ counted: people })
    // the repeat and the person without a valid field are not offered
    assert.equal(panel.persons, 3)
    assert.deepEqual(panel.paths.map((entry) => entry.label), ["A", "B", "C"])
    // no pseudonym, device or time: only the ends, layouts and logs, the logs with every time zeroed
    for (const entry of panel.paths) {
        assert.deepEqual(Object.keys(entry).sort(), ["fields", "label"])
        for (const item of entry.fields) {
            assert.deepEqual(Object.keys(item).sort(), ["end", "layout", "log"])
            assert.ok(decodePressLog(item.log).every((press) => press.tMs === 0), item.log)
        }
    }
    // ...but the same cells, offsets and order as the person's own log
    const own = people.find((summary) => summary.validFields === 2) as Record<string, unknown>
    const ownLog = `${own.f1Log}${own.f1Log2}`
    const ownPath = panel.paths.find((entry) => entry.fields[0].layout === own.f1Layout)
    assert.ok(decodePressLog(ownLog).some((press) => press.tMs > 0))
    assert.deepEqual(decodePressLog(ownPath?.fields[0].log ?? ""), decodePressLog(ownLog).map((press) => ({ ...press, tMs: 0 })))
    assert.equal(ctTimelessLog("a0o02Q~Xyo0Ax"), "a0o000~Xyo000")
    // an interrupted field carries neither layout nor log
    const single = panel.paths.find((entry) => entry.fields.some((item) => item.end === "g"))
    assert.equal(single?.fields.find((item) => item.end === "g")?.layout, null)
    assert.equal(single?.fields.find((item) => item.end === "g")?.log, "")
    // the order does not follow the order of arrival
    assert.deepEqual(cancellationPanelData({ counted: [...people].reverse() }).paths, panel.paths)
    // the cap of 60 persons and the character budget
    const class80 = Array.from({ length: 80 }, (_, index) => person(100 + index, { falseMarks: 3 }))
    const big = cancellationPanelData({ counted: class80 })
    assert.equal(big.paths.length, CT_THRESHOLDS.PANEL_CAP)
    assert.equal(big.pathsLeftOut, 20)
    assert.ok(JSON.stringify(big).length <= CT_THRESHOLDS.PANEL_MAX_CHARS)
    const tight = cancellationPanelData({ counted: class80 }, 8000)
    assert.ok(JSON.stringify(tight).length <= 8000)
    assert.ok(tight.paths.length < 20)
    // read back from a snapshot; anything else is null
    assert.deepEqual(readCancellationPanelData(JSON.parse(JSON.stringify(panel))), panel)
    assert.equal(readCancellationPanelData(null), null)
    assert.equal(readCancellationPanelData({ cellMap: { targets: [1], hits: [1] }, paths: [] }), null)
    assert.deepEqual([pathLabelOf(0), pathLabelOf(25), pathLabelOf(26), pathLabelOf(27)], ["A", "Z", "AA", "AB"])
    assert.equal(stableHash("abc"), stableHash("abc"))
})

// a person who pressed every cell of both fields three times over (180 presses per field): both logs full
function heavyPerson(seed: number): Record<string, unknown> {
    const plan = buildCancellationPlan(seed)
    const records: CtRecord[] = [field(plan.practice, 0, [])]
    plan.fields.forEach((cells, place) => {
        const presses = Array.from({ length: 180 }, (_, index) => onCell(index % 60, 250 * (index + 1)))
        records.push(field(cells, place + 1, presses))
    })
    records.push(endRecord())
    return computeCancellationSummary(records) as unknown as Record<string, unknown>
}

test("the panel data in the snapshot (Lane Q2): full logs stay under the platform's cap, the character budget limits the paths, the rest is counted", () => {
    const heavy = heavyPerson(300)
    // two strings of at most 400 characters, six per press: 66 presses each
    assert.equal(String(heavy.f1Log).length + String(heavy.f1Log2).length, 2 * 66 * 6)
    assert.ok((heavy.logTruncated as number) > 0)
    const people = Array.from({ length: 40 }, (_, index) => heavyPerson(300 + index))
    const presenter = buildInstructorPresenterData("cancellation_task", people)
    assert.ok(presenter?.panelData, "the builder keeps the panel data")
    const json = JSON.stringify(presenter.panelData)
    assert.ok(json.length <= CT_THRESHOLDS.PANEL_MAX_CHARS && CT_THRESHOLDS.PANEL_MAX_CHARS < PANEL_DATA_MAX_CHARS, `${json.length}`)
    const panel = readCancellationPanelData(presenter.panelData)
    assert.ok(panel)
    assert.equal(panel.persons, 40)
    assert.ok(panel.paths.length > 20 && panel.paths.length < 40, `${panel.paths.length}`)
    assert.equal(panel.paths.length + panel.pathsLeftOut, 40)
    // the labels follow the order of the offered paths without a gap
    assert.deepEqual(panel.paths.map((entry) => entry.label), panel.paths.map((_, index) => pathLabelOf(index)))
    // nobody with a regularly ended field: no person, no map (the panel shows "No complete search fields yet.")
    const none = cancellationPanelData({ counted: [person(400, { validFields: 0 })] })
    assert.deepEqual([none.persons, none.cellMap.fields, none.paths.length], [0, 0, 0])
})

test("the panel is registered for the projector and the dashboard (Lane Q2); every field onset is revealed by stageReveal (Lane C4)", () => {
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/cancellation_task.tsx"), "utf8")
    const panelLine = runner.match(/ProjectorPanel: \{[^\n]*\}/)?.[0] ?? ""
    assert.match(panelLine, /labelKey: "pages\.instructorSession\.projector\.taskPanel\.cancellation_task"/)
    assert.match(panelLine, /Component: PanelComp/)
    assert.match(panelLine, /dashboard: true/)
    // the panel reads only the presenter's data and draws nothing before the choice ("" = Choose)
    assert.match(runner, /const PanelComp = \(\{ data, variant \}: ProjectorPanelProps\) =>/)
    assert.match(runner, /useState\(""\)/)
    assert.match(runner, /<option value="">Choose<\/option>/)
    // C4: the shared helpers, no task-local stand-in (no own header lookup, scroll or in-view test)
    assert.match(runner, /import \{ stickyHeaderBottom, waitForAreaVisible \} from "\.\/stageReveal"/)
    assert.match(runner, /waitForAreaVisible\(area, \{ also: \[fieldRef\.current, statusRef\.current, doneRef\.current\], gapPx: AREA_SPARE_PX \}\)/)
    assert.match(runner, /window\.innerHeight - stickyHeaderBottom\(\)/)
    // every element of the check carries its ref (a null entry of "also" would fail every reveal):
    // each ref attached once, on the element with its data hook (no other tag opens in between)
    for (const [ref, hook] of [["areaRef", "data-ct-area"], ["fieldRef", "data-ct-surface"], ["statusRef", "data-ct-status"], ["doneRef", "data-ct-done"]]) {
        assert.equal(runner.split(`ref={${ref}}`).length - 1, 1, ref)
        assert.match(runner, new RegExp(`ref=\\{${ref}\\}(?:(?!<\\/?[A-Za-z])[\\s\\S])*?${hook}=""`), ref)
    }
    // the result decides: after unmount nothing, not visible (or a hidden page) back to the screen before, else the onset
    assert.match(runner, /\.then\(\(visible\) => \{\s*if \(cancelled\) return\s*if \(!visible \|\| document\.hidden\) back\(\)\s*else onsetFrame\(\)\s*\}\)/)
    // back(): nothing shown or recorded, the screen before with the sentence for too little room
    assert.match(runner, /const back = \(\) => \{[^}]*endedRef\.current = true[^}]*goStep\(null\)[^}]*setNotVisible\(true\)[^}]*go\(returnPhaseRef\.current\)/)
    for (const standIn of [/headerBottomSeam/, /revealFieldArea/, /areaInView/, /scrollIntoView/, /scrollMargin/, /querySelector[^\n]*app-header/]) {
        assert.doesNotMatch(runner, standIn, String(standIn))
    }
    // one reveal path for the practice and both main fields: beginField sets step "reveal" for every stage
    assert.equal((runner.match(/waitForAreaVisible\(/g) ?? []).length, 1)
    assert.match(runner, /goStep\("reveal"\)/)
    // the 3 px the area keeps above and below are half of the room's chrome
    assert.equal(CT_STAGE.chrome.height / 2, 3)
    // the panel's German: its labels in the runtime copy (the panel renders inside the task's "summary" section)
    const summary = getRuntimeReplacementTable("de", "cancellation_task", "summary")
    assert.equal(summary.exact["Search path"], "Suchweg")
    assert.equal(summary.exact.Choose, "Auswählen")
    assert.equal(summary.exact["Not offered (the list is capped): "], "Nicht angeboten (die Liste ist begrenzt): ")
    // no path label is a runtime-copy key (the DOM rewrite would change it)
    for (const label of Array.from({ length: CT_THRESHOLDS.PANEL_CAP }, (_, index) => pathLabelOf(index))) {
        assert.equal(summary.exact[label], undefined, label)
    }
})

function relativeLuminance(hex: string): number {
    const channel = (offset: number) => {
        const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

function contrast(left: string, right: string): number {
    const [light, dark] = [relativeLuminance(left), relativeLuminance(right)].sort((a, b) => b - a)
    return (light + 0.05) / (dark + 0.05)
}

test("the cell map: readable numbers on every colour step, sizes that fit the cell, a table for screen readers; the projector's players are named by their field", () => {
    // one step per 20 %, the last for 100 %
    assert.deepEqual([0, 19.9, 20, 59.9, 60, 79.9, 80, 99.9, 100].map(ctMapStep), [0, 0, 1, 2, 3, 3, 4, 4, 5])
    assert.equal(CT_MAP_LIGHT_TEXT_FROM, 4)
    // the share and n lines keep at least 4.5:1 on every step (white on the 60–79 % step would give 2.9:1)
    CT_MAP_STEPS.forEach((colour, step) => {
        const ink = ctMapTextColor(step)
        assert.equal(ink, step >= 4 ? "#FFFFFF" : CT_MAP_DARK_TEXT, String(step))
        assert.ok(contrast(ink, colour) >= 4.5, `${step}: ${contrast(ink, colour).toFixed(2)}`)
    })
    assert.ok(contrast("#FFFFFF", CT_MAP_STEPS[3]) < 3)
    // the sizes in the field's units: the share 18, n 15; the widest label of a map fits 42 of the cell's 46 units
    assert.deepEqual([CT_MAP_SHARE_SIZE, CT_MAP_COUNT_SIZE], [18, 15])
    assert.equal(ctMapCountSize(new Array(60).fill(0)), 15)
    assert.equal(ctMapCountSize([6, 16, 120, 999]), 13)
    assert.deepEqual([[99], [100], [999], [1000]].map(ctMapCountSize), [15, 13, 13, 11])
    for (const largest of [1, 9, 99, 999, 9999, 99999]) {
        const size = ctMapCountSize([0, largest])
        assert.ok(size <= 15 && `n=${largest}`.length * 0.62 * size <= 42, `${largest}: ${size}`)
    }
    // at 0.8 CSS px per unit (the map on a 720p projector) the share stands at 14.4 px and n at 12 px
    assert.ok(CT_MAP_SHARE_SIZE * 0.8 >= 14 && CT_MAP_COUNT_SIZE * 0.8 >= 12)
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/cancellation_task.tsx"), "utf8")
    const cellMap = runner.slice(runner.indexOf("const CellMap = "), runner.indexOf("const PanelComp = "))
    assert.ok(cellMap.length > 0)
    assert.match(cellMap, /fill=\{CT_MAP_STEPS\[step\]\}/)
    assert.equal((cellMap.match(/fill=\{ink\}/g) ?? []).length, 2)
    assert.match(cellMap, /fontSize: CT_MAP_SHARE_SIZE, fontWeight: 700/)
    assert.match(cellMap, /fontSize: countSize/)
    assert.doesNotMatch(cellMap, /fontSize: \d/)
    // the drawing is hidden from assistive technology; a visually hidden table carries every position
    // v0.20.9: the map names its format (upright or wide)
    assert.ok(cellMap.includes('aria-hidden="true" focusable="false" data-ct-cell-map={grid.cols > grid.rows ? "wide" : "upright"}>'))
    assert.doesNotMatch(cellMap, /role="img"/)
    assert.match(cellMap, /<div className="sr-only" data-ct-map-alt="">\s*<table data-ct-map-table="">\s*<caption>Cell map<\/caption>/)
    assert.match(cellMap, /<th key=\{column\} scope="col"><span>Column <\/span>\{column \+ 1\}<\/th>/)
    assert.match(cellMap, /<th scope="row"><span>Row <\/span>\{row \+ 1\}<\/th>/)
    assert.match(cellMap, /<td key=\{column\}><span>no target<\/span><\/td>/)
    assert.match(cellMap, /\{Math\.round\(shareOf\(index\)\)\}\{"\\u00a0"\}<span>%<\/span>\{", "\}\{`n=\$\{count\}`\}/)
    const summary = getRuntimeReplacementTable("de", "cancellation_task", "summary")
    assert.deepEqual([summary.exact["Cell map"], summary.exact["Column "], summary.exact["Row "], summary.exact["no target"]], ["Zellkarte", "Spalte ", "Zeile ", "kein Ziel"])
    // the projector's players: a group named by the field's sr-only name; the counter announces the field there
    const player = runner.slice(runner.indexOf("const PathPlayer = "), runner.indexOf("const PathLegend = "))
    assert.match(player, /const labelId = useId\(\)/)
    assert.match(player, /<div role="group" aria-labelledby=\{title \? labelId : undefined\}[^>]*data-ct-player=\{testId\}>\s*\{title && <span id=\{labelId\} className="sr-only" data-ct-player-name="">\{title\}<\/span>\}/)
    assert.match(player, /\{projector && title \? <>\{title\}\{" · "\}<\/> : null\}<span>Step <\/span>/)
    assert.match(runner, /look=\{projector \? "projector" : "page"\} title=\{projector \? <><span>Field <\/span>\{place \+ 1\}<\/> : undefined\}/)
})

test("by device: the platform's rule (5 evaluable per device class) counts the persons with two valid fields", () => {
    const laptops = buildInstructorPresenterData("cancellation_task", Array.from({ length: 6 }, (_, index) => person(200 + index)))
    const phones = buildInstructorPresenterData("cancellation_task", [...Array.from({ length: 4 }, (_, index) => person(210 + index)), person(215, { validFields: 1 })])
    const evaluation = evaluateDeviceSplit({ counts: { laptop: 6, phone: 5, tablet: 0, unknown: 1 }, laptop: { count: 6, presenter: laptops, groups: null }, phone: { count: 5, presenter: phones, groups: null } })
    assert.equal(evaluation.available, false)
    assert.equal(evaluation.restCount, 1)
})

test("a simulated class: fresh runs through the ingest rules, mostly near the ceiling, layouts and logs that agree with the scores", () => {
    const seedRecords = simulateCancellationRecords(seededRandom(3), { strategy: "rows", startSide: "L", omitRate: 0, falseRate: 0, revisitRate: 0, pace: 700, technicalRate: 0 }, { method: "touch", devicePixelRatio: 2, uiLanguage: "de", viewport: "390x844", stageLayout: "portrait" })
    const seedSummary = computeCancellationSummary(seedRecords) as unknown as Record<string, unknown>
    assert.equal(seedSummary.validFields, 2)
    assert.equal(seedSummary.hitShare, 100)
    assert.equal(seedSummary.f1First, "L")
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "cancellation_task", taskVersion: "1.0", summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 2, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 390, viewportHeight: 844 }, sentAtIso: "2026-10-21T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 30 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    for (const event of events) assert.ok(parseSummaryEvent(event).ok)
    const summaries = events.map((event) => event.summary as Record<string, unknown>)
    assert.ok(summaries.every((summary) => summary.uiLanguage === "de" && inputCountsOf(summary).touch > 0))
    const presenter = buildInstructorPresenterData("cancellation_task", summaries)
    assert.ok(presenter?.hero.metric)
    assert.ok(presenter.hero.metric.count >= 20, `${presenter.hero.metric.count}`)
    assert.ok(presenter.hero.metric.mean > 85, `${presenter.hero.metric.mean}`)
    // every simulated field's log decodes to its own counts, and the layout's marks to its hits
    for (const summary of summaries) {
        for (const index of [1, 2] as const) {
            const view = fieldViewOf(summary, index)
            if (!view.regular) continue
            assert.equal(view.missingSteps, 0)
            assert.equal(view.steps.filter((step) => step.kind === "hit").length, view.hits)
            assert.equal(view.marked.filter((marked, cell) => marked && view.cells?.[cell] === "t").length, view.hits)
        }
    }
    assert.ok(ctDoneTimeMedian(summaries).count > 0)
    // the reconciler keeps a skipped seed as it is
    const skipped = computeCancellationSummary([endRecord(true)]) as unknown as Record<string, unknown>
    assert.deepEqual(reconcileSimulatedCancellationSummary({}, skipped, seededRandom(1)), skipped)
    const profiles = Array.from({ length: 200 }, () => drawSimulatedCtProfile(random))
    assert.ok(profiles.every((profile) => profile.omitRate <= 0.1 && profile.pace >= 600 && profile.pace <= 1600))
})

// --- registration -------------------------------------------------------------------

test("the task is registered as experimental, held until the reveal, never ranked, with two settings, without assignment or a room gate of its own", () => {
    const definition = taskDefinitions.cancellation_task
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.displayName, "Cross Out the Circles")
    assert.equal(definition.instructorName, "Cancellation task: visualizing search paths")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.assignmentFor, undefined)
    // v0.20.9: the field format and the stimulus set, both off by default (no version bump)
    assert.deepEqual(definition.configFields.map((item) => item.key), ["fieldFormat", "stimulusSet"])
    const plain = (fields: readonly { key: string; label: string; min: number; max: number; step?: number; description?: string }[]) => fields.map(({ key, label, min, max, step, description }) => ({ key, label, min, max, step, description }))
    assert.deepEqual(plain(definition.configFields), plain(CT_CONFIG_FIELDS))
    assert.deepEqual(definition.defaultConfig, { fieldFormat: 0, stimulusSet: 0 })
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.getValue({ validFields: 2, hitShare: 97.5 }), 97.5)
    assert.equal(definition.distribution.getValue({ validFields: 1, hitShare: 97.5 }), null)
    // the page gate stays the platform's general one: the runner shows the specification's sentence with the skip
    assert.equal(definition.minStage, undefined)
    assert.deepEqual(windowMinimaFor(definition), [{ width: 300, height: 220 }])
    // the runner's own room below the sticky header (71 px on a laptop, 119 px on a phone on /try,
    // 123 px in a session): upright the field with the status line and "Done" in one row below it
    // (480 + 6 + 44) plus 3 px above and below, else landscape 440 x 480
    assert.deepEqual([CT_STAGE.width, CT_STAGE.height, CT_STAGE.chrome.height], [288, 480 + 6 + 44, 6])
    // standard phones in portrait at their real browser heights (the bars shown): the box is the window minus 16 px
    assert.equal(fitStageLayout(374, 664 - 119, CT_STAGE), "portrait")
    assert.equal(fitStageLayout(374, 664 - 123, CT_STAGE), "portrait")
    assert.equal(fitStageLayout(377, 659 - 123, CT_STAGE), "portrait")
    assert.equal(fitStageLayout(374, 844 - 119, CT_STAGE), "portrait")
    // small phones stay blocked with the specification's sentence (an SE-size Safari window, a 360 x 780 phone with buttons)
    assert.equal(fitStageLayout(359, 548 - 119, CT_STAGE), null)
    assert.equal(fitStageLayout(344, 652 - 123, CT_STAGE), null)
    // laptops: upright from 536 px below the header, landscape from 486 px
    assert.equal(fitStageLayout(1264, 657 - 71, CT_STAGE), "portrait")
    assert.equal(fitStageLayout(1264, 625 - 71, CT_STAGE), "portrait")
    assert.equal(fitStageLayout(1264, 600 - 71, CT_STAGE), "landscape")
    assert.equal(fitStageLayout(1077, 560 - 71, CT_STAGE), "landscape")
    assert.equal(fitStageLayout(1264, 550 - 71, CT_STAGE), null)
    assert.equal(fitStageLayout(828, 390, CT_STAGE), null)
    assert.equal(fitStageLayout(280, 844 - 119, CT_STAGE), null)
    assert.equal(cancellationTaskPresenter.heroValue.format, "percent")
    // the library: perception, the specification's teaching note, its question in two parts and one draft
    const library = getTaskLibraryInfo("cancellation_task")
    assert.equal(library?.categoryId, "perception_spatial")
    assert.ok(library?.teachingNote?.startsWith("A cancellation task makes visible how we search through many targets."))
    assert.equal(library?.discussionQuestions?.length, 3)
    assert.equal(library?.discussionQuestions?.[0], "Which search strategy do you recognise in the selection path?")
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "cancellation_task")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.18.1")
    assert.equal(wish?.taskName, "cancellation_task")
})

test("the duration model follows the runner's timers (CT_TIMING) and the catalogue shows the specification's 2-4 min", () => {
    const typical = 5000 + 15000 + 6000 + 4000 + 40000 + CT_TIMING.PAUSE_RECOMMENDED_MS + 40000 + CT_TIMING.THANKS_MS
    const limit = 5000 + CT_TIMING.PRACTICE_LIMIT_MS + 6000 + 4000 + CT_TIMING.FIELD_LIMIT_MS + CT_TIMING.PAUSE_RECOMMENDED_MS + CT_TIMING.FIELD_LIMIT_MS + CT_TIMING.THANKS_TIME_UP_MS
    assert.equal(estimateTaskDurationMs("cancellation_task"), typical)
    assert.equal(estimateTaskDurationMs("cancellation_task", undefined, "limit"), limit)
    assert.deepEqual(getTaskDurationRange("cancellation_task"), { min: 2, max: 4 })
    assert.equal(CT_STRUCTURE.MAIN_FIELDS, 2)
})

test("every label key and message the class view, the result page and the panel need exists in both catalogs; the specification's sentences verbatim", () => {
    for (const messages of [en, de]) {
        for (const key of CANCELLATION_LABEL_KEYS) assert.equal(typeof lookup(messages, key), "string", key)
        for (const key of [
            `${PRESENTER}.units.ctTargets`, `${PRESENTER}.axes.ctOmitted`, `${PRESENTER}.axes.ctHitShare`,
            `${PRESENTER}.annotations.cancellation_task_ceiling`, `${PRESENTER}.annotations.cancellation_task_smallGroup`,
            `${PRESENTER}.emptyStates.cancellation_task`, `${PRESENTER}.emptyStates.cancellation_task_twoFields`,
            `${PRESENTER}.levelCountsDescriptions.cancellation_task`, `${PRESENTER}.supplementaryDescriptions.cancellation_task_fields`,
            `${PRESENTER}.supplementaryDescriptions.cancellation_task_oneField`, `${PRESENTER}.methodsDescriptions.cancellation_task`,
            "pages.instructorSession.projector.taskPanel.cancellation_task",
            "pages.result.classComparison.taskCaptions.cancellation_task"
        ]) assert.equal(typeof lookup(messages, key), "string", key)
        for (const term of ["cancellationHit", "cancellationOmission", "cancellationFalseMark", "cancellationRevisit", "cancellationSideMeasure", "cancellationFirstSide", "cancellationSelectionPath"]) {
            assert.equal(typeof lookup(messages, `pages.result.glossary.${term}.term`), "string", term)
            assert.equal(typeof lookup(messages, `pages.result.glossary.${term}.text`), "string", term)
        }
        assert.equal(lookup(messages, "tasks.meta.cancellation_task.displayName"), messages === de ? "Kreise durchstreichen" : "Cross Out the Circles")
    }
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.cancellation_task`), "Noch keine vollständigen Suchfelder.")
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.cancellation_task_twoFields`), "Für diese Zusammenfassung werden zwei regulär beendete Felder pro Person benötigt.")
    assert.equal(lookup(de, "tasks.library.cancellation_task.teachingNote"), "Eine Durchstreichaufgabe macht sichtbar, wie wir viele Ziele absuchen. Wichtig sind Vollständigkeit und die Reihenfolge der Auswahl. In einer gesunden Klasse können fast alle Ziele gefunden werden; dann liefern Auslassungen wenig Unterschied, während Suchwege weiterhin anschaulich sind. Unsere selbst erzeugten Felder sind keine klinische Untersuchung.")
    assert.ok((lookup(de, "tasks.library.cancellation_task.discussionQuestions") as string).startsWith("Welche Suchstrategie erkennst du im Auswahlpfad?\nWarum ist dieser Pfad keine Aufzeichnung der Augenbewegungen?\n"))
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.cancellation_task"), "Zellkarte und Suchwege")
    // the cell-map table of the core phase is gone with its keys (the panel draws the map)
    const removedTableKeys = [
        `${PRESENTER}.itemOverviewDescriptions.cancellation_task`, `${PRESENTER}.labels.ctMapTitle`, `${PRESENTER}.labels.ctMapRow`,
        ...Array.from({ length: 6 }, (_, index) => `${PRESENTER}.labels.ctMapColumn${index + 1}`)
    ]
    assert.equal(removedTableKeys.length, 9)
    for (const messages of [en, de]) {
        for (const key of removedTableKeys) assert.equal(lookup(messages, key), undefined, key)
    }
    // the catalogue's projector output names the panel, not the table
    assert.match(String(lookup(en, "tasks.library.cancellation_task.projectorOutput")), /button “Cell map and search paths” and the dashboard disclosure of the same name/)
    assert.match(String(lookup(de, "tasks.library.cancellation_task.projectorOutput")), /Schaltfläche „Zellkarte und Suchwege“ im Projektormodus und der gleichnamige aufklappbare Bereich im Dashboard/)
    for (const messages of [en, de]) {
        assert.doesNotMatch(String(lookup(messages, "tasks.library.cancellation_task.projectorOutput")), /as a table|als Tabelle/)
    }
    assert.equal(getTaskLibraryInfo("cancellation_task")?.projectorOutput, lookup(en, "tasks.library.cancellation_task.projectorOutput"))
    // the runner's German: the instruction and the sentence for too little room, verbatim
    const runner = getRuntimeReplacementTable("de", "cancellation_task", "runner")
    assert.equal(runner.exact["The whole search field must be visible. Enlarge the window or turn your device."], "Das ganze Suchfeld muss sichtbar sein. Vergrößere das Fenster oder drehe dein Gerät.")
    assert.equal(runner.exact["The time for this field is up."], "Die Zeit für dieses Feld ist abgelaufen.")
    assert.equal(runner.exact.Done, "Fertig")
    const instructions = getRuntimeReplacementTable("de", "cancellation_task", "instructions")
    assert.equal(instructions.exact["Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest."], "Finde alle Kreise, die oben offen sind, und tippe oder klicke sie an. Bereits markierte Zeichen bleiben durchgestrichen. Suche möglichst vollständig. Wenn du fertig bist, wähle ‚Fertig‘. Nach spätestens einer Minute endet das Feld.")
    // "Blickpfad" / "eye-movement path" only ever as what the path is not
    const summary = getRuntimeReplacementTable("de", "cancellation_task", "summary")
    for (const german of Object.values(summary.exact)) assert.doesNotMatch(german, /Blickpfad/)
})

test("no breakable space between a number and its unit in the task's sources, runtime copy and messages", () => {
    for (const file of ["src/lib/tasks/cancellation_task.tsx", "src/lib/tasks/cancellationTaskPresenter.ts"]) {
        const lines = fs.readFileSync(path.resolve(process.cwd(), file), "utf8").split(/\r?\n/)
        lines.forEach((line, index) => {
            if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            assert.doesNotMatch(line, BREAKABLE_UNIT, `${file}:${index + 1}`)
            assert.doesNotMatch(line, /\}\s[%€]|<span> [%€]|"\s%"/, `${file}:${index + 1}`)
            // a JSX space before a unit span must be the escape {" "}, never {" "}
            assert.doesNotMatch(line, /\{" "\}\s*<span>\s*(?:[%€]|m?s<\/span>)/, `${file}:${index + 1}`)
        })
    }
    for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
        for (const [english, german] of Object.entries(SECONDARY_TASK_RUNTIME_COPY_DE.cancellation_task[section]?.exact ?? {})) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
        }
    }
    const keys = [
        "tasks.meta.cancellation_task.description", "tasks.meta.cancellation_task.mobileTouchHint", "tasks.library.cancellation_task.studentAction",
        "tasks.library.cancellation_task.lectureHallFit", "tasks.library.cancellation_task.resultHint", "tasks.library.cancellation_task.projectorOutput",
        "pages.result.classComparison.taskCaptions.cancellation_task", `${PRESENTER}.methodsDescriptions.cancellation_task`, `${PRESENTER}.labels.ctEndedTime`
    ]
    for (const messages of [en, de]) {
        for (const key of keys) assert.doesNotMatch(String(lookup(messages, key)), BREAKABLE_UNIT, key)
        for (const term of ["cancellationHit", "cancellationOmission", "cancellationFalseMark", "cancellationRevisit", "cancellationSideMeasure", "cancellationFirstSide", "cancellationSelectionPath"]) {
            assert.doesNotMatch(String(lookup(messages, `pages.result.glossary.${term}.text`)), BREAKABLE_UNIT, term)
        }
    }
    assert.ok(String(lookup(en, `${PRESENTER}.labels.ctEndedTime`)).includes(`60${NB}s`))
})
// --- v0.20.9: the field format and the stimulus set (a lecturer's wishes) -------

const WIDE_CLOSED: CtVariant = { fieldFormat: "wide", stimulusSet: "closed" }

test("the settings: numbers as words, clamped; the defaults draw exactly the 1.0 fields (the same seed, the same plan)", () => {
    assert.deepEqual(variantOf(undefined), CT_DEFAULT_VARIANT)
    assert.deepEqual(variantOf({ fieldFormat: 1, stimulusSet: 1 }), WIDE_CLOSED)
    assert.deepEqual(variantOf({ fieldFormat: "1", stimulusSet: 0 }), { fieldFormat: "wide", stimulusSet: "gapTop" })
    assert.deepEqual(validateCancellationConfig({ fieldFormat: 7, stimulusSet: -3 }), { fieldFormat: 1, stimulusSet: 0 })
    assert.deepEqual(validateCancellationConfig({}), CT_DEFAULT_CONFIG)
    assert.deepEqual(validateCancellationConfig(null), CT_DEFAULT_CONFIG)
    for (let seed = 1; seed <= 200; seed++) {
        const plan = buildCancellationPlan(seed, CT_DEFAULT_VARIANT)
        assert.deepEqual(plan, buildCancellationPlan(seed))
        assert.equal(plan.generatorVersion, "ct-gen-1")
    }
    // a fixed fingerprint of the 1.0 draw (seed 42), so a later change of the default path shows
    const plan = buildCancellationPlan(42)
    assert.equal(stableHash(`${plan.practice.join("")}|${plan.fields[0].join("")}|${plan.fields[1].join("")}`), stableHash(`${generatePracticeField(seededRandom(42)).join("")}|${(() => {
        const random = seededRandom(42)
        generatePracticeField(random)
        const first = generateMainField(random)
        return `${first.join("")}|${generateMainField(random).join("")}`
    })()}`))
    assert.deepEqual(["upright", "wide"].flatMap((fieldFormat) => ["gapTop", "closed"].map((stimulusSet) => generatorVersionOf({ fieldFormat, stimulusSet } as CtVariant))), ["ct-gen-1", "ct-gen-1c", "ct-gen-1w", "ct-gen-1wc"])
})

test("the wide field (1000 seeds per set): 10 x 6, 20 targets, 10 per half, 2 per column, 1 or 2 per half-row (four rows 2, two rows 1), each distractor kind 10 per half", () => {
    for (const set of ["gapTop", "closed"] as const) {
        const [a, b] = set === "closed" ? ["l", "r"] : ["u", "c"]
        for (let seed = 1; seed <= 1000; seed++) {
            const plan = buildCancellationPlan(seed, { fieldFormat: "wide", stimulusSet: set })
            assert.notEqual(plan.fields[0].join(""), plan.fields[1].join(""))
            for (const cells of plan.fields) {
                assert.equal(cells.length, 60)
                assert.ok(cells.every((type) => type === "t" || type === a || type === b), `${seed} ${cells.join("")}`)
                for (const side of [0, 1]) {
                    const columns = [0, 1, 2, 3, 4].map((column) => side * 5 + column)
                    const halfCells = Array.from({ length: 6 }, (_, row) => columns.map((column) => cells[row * 10 + column])).flat()
                    assert.equal(halfCells.filter((type) => type === "t").length, 10)
                    assert.equal(halfCells.filter((type) => type === a).length, 10, `${set} ${seed}`)
                    assert.equal(halfCells.filter((type) => type === b).length, 10, `${set} ${seed}`)
                    for (const column of columns) assert.equal(Array.from({ length: 6 }, (_, row) => cells[row * 10 + column]).filter((type) => type === "t").length, 2, `${seed} column ${column}`)
                    const perRow = Array.from({ length: 6 }, (_, row) => columns.filter((column) => cells[row * 10 + column] === "t").length)
                    assert.deepEqual([...perRow].sort(), [1, 1, 2, 2, 2, 2], `${seed}: ${perRow}`)
                }
                // the halves of the wide grid: columns 0-4 left, 5-9 right
                assert.equal(targetsOf(cells).filter((cell) => sideOf(cell, CT_WIDE_GRID) === "L").length, 10)
            }
        }
    }
    assert.equal(generateWideField(seededRandom(5), "gapTop").length, 60)
    assert.deepEqual(mainGridOf("wide"), { cols: 10, rows: 6 })
    assert.deepEqual([0, 4, 5, 9].map((column) => sideOf(column, CT_WIDE_GRID)), ["L", "L", "R", "R"])
    assert.deepEqual(cellCentre(59, CT_WIDE_GRID), { x: 456, y: 264 })
    assert.equal(locatePress(480, 288, CT_WIDE_GRID)?.cell, 59)
    assert.equal(locatePress(300, 100, CT_MAIN_GRID), null)
})

test("the closed set, upright (1000 seeds): the targets as in ct-gen-1, one circle open on the left and one open on the right in each half of every row; the practice one of each per row", () => {
    for (let seed = 1; seed <= 1000; seed++) {
        const plan = buildCancellationPlan(seed, { fieldFormat: "upright", stimulusSet: "closed" })
        assert.equal(plan.generatorVersion, "ct-gen-1c")
        for (const cells of plan.fields) {
            assert.equal(cells.filter((type) => type === "t").length, 20)
            for (let row = 0; row < 10; row++) {
                for (const half of [cells.slice(row * 6, row * 6 + 3), cells.slice(row * 6 + 3, row * 6 + 6)]) {
                    assert.deepEqual([...half].sort(), ["l", "r", "t"], `${seed} row ${row}`)
                }
            }
            for (const half of [[0, 1, 2], [3, 4, 5]]) {
                const perColumn = half.map((column) => Array.from({ length: 10 }, (_, row) => cells[row * 6 + column]).filter((type) => type === "t").length)
                assert.deepEqual([...perColumn].sort(), [3, 3, 4])
            }
            assert.equal(stimulusSetOfCells(cells), "closed")
        }
        for (let row = 0; row < 4; row++) assert.deepEqual([...plan.practice.slice(row * 3, row * 3 + 3)].sort(), ["l", "r", "t"])
    }
    assert.equal(generateUprightClosedField(seededRandom(9)).length, 60)
    assert.equal(generateFieldFor(seededRandom(9), WIDE_CLOSED).length, 60)
    // the layouts of the closed set read back; mixed letters never
    assert.deepEqual(cellsOfLayout("tLr"), ["t", "l", "r"])
    assert.equal(cellsOfLayout("tlu"), null)
})

test("the circles of the closed set: the target closed, the gap of l on the left and of r on the right (same radius and 60 degree gap)", () => {
    assert.equal(gapOf("t", "closed"), null)
    assert.equal(gapOf("t", "gapTop"), "top")
    assert.equal(circlePath(gapOf("t", "closed"), 24, 24), null)
    const numbers = (gap: "left" | "right") => (circlePath(gap, 24, 24) ?? "").match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
    const left = numbers("left")
    const right = numbers("right")
    // M x1 y1 ... x2 y2: both ends of the gap left (right) of the centre, symmetric around its height
    assert.ok(left[0] < 24 && left[7] < 24 && Math.abs(left[1] - 24 + (left[8] - 24)) < 0.001, `${left}`)
    assert.ok(right[0] > 24 && right[7] > 24 && Math.abs(right[1] - 24 + (right[8] - 24)) < 0.001, `${right}`)
    assert.ok(Math.abs(Math.hypot(left[0] - 24, left[1] - 24) - 10) < 0.001)
    assert.match(circlePath("left", 24, 24) ?? "", / A 10 10 0 1 1 /)
})

// a run of a variant: every target found, plus the given false marks
function variantRun(variant: CtVariant, falseMarks: (cells: readonly CtCellType[]) => number[], seed = 11): Record<string, unknown> {
    const plan = buildCancellationPlan(seed, variant)
    const records: CtRecord[] = [field(plan.practice, 0, targetsOf(plan.practice).map((cell, index) => onCell(cell, 1000 * (index + 1))))]
    plan.fields.forEach((cells, place) => {
        const presses = [...targetsOf(cells), ...falseMarks(cells)].map((cell, index) => onCell(cell, 500 + 600 * index))
        records.push(field(cells, place + 1, presses, "done", null, { fieldFormat: variant.fieldFormat }))
    })
    records.push({ ...endRecord(), generatorVersion: plan.generatorVersion, geometryVersion: variant.fieldFormat === "wide" ? "ct-geom-1w" : "ct-geom-1", fieldFormat: variant.fieldFormat, stimulusSet: variant.stimulusSet })
    return computeCancellationSummary(records) as unknown as Record<string, unknown>
}

test("scoring of the closed set: the false marks on circles open on the left and on the right separately; the default set keeps its measures (and nulls for the split)", () => {
    const of = (cells: readonly CtCellType[], type: CtCellType) => cells.map((value, index) => (value === type ? index : -1)).filter((index) => index >= 0)
    // per field 3 circles open on the left and 1 open on the right marked
    const summary = variantRun(WIDE_CLOSED, (cells) => [...of(cells, "l").slice(0, 3), ...of(cells, "r").slice(0, 1)])
    assert.equal(summary.fieldFormat, "wide")
    assert.equal(summary.stimulusSet, "closed")
    assert.equal(summary.generatorVersion, "ct-gen-1wc")
    assert.equal(summary.geometryVersion, "ct-geom-1w")
    assert.equal(summary.falseLeftGap, 6)
    assert.equal(summary.falseRightGap, 2)
    assert.equal(summary.f1False, 4)
    assert.equal(summary.hitShare, 100)
    assert.equal(summary.f1OmitL, 0)
    const view = fieldViewOf(summary, 1)
    assert.deepEqual(view.grid, { cols: 10, rows: 6 })
    assert.equal(view.stimulusSet, "closed")
    assert.equal(view.falseLeftGap, 3)
    assert.equal(view.falseRightGap, 1)
    // omissions by half on the wide grid: leave out the first two targets of the left half in each field
    const plan = buildCancellationPlan(11, WIDE_CLOSED)
    const omitted = plan.fields.map((cells) => targetsOf(cells).filter((cell) => sideOf(cell, CT_WIDE_GRID) === "L").slice(0, 2))
    const score = scoreField(plan.fields[0], targetsOf(plan.fields[0]).filter((cell) => !omitted[0].includes(cell)).map((cell) => onCell(cell, 100)), CT_WIDE_GRID)
    assert.equal(score.omittedLeft, 2)
    assert.equal(score.omittedRight, 0)
    // the default set: no split, the 1.0 keys unchanged
    const plain = variantRun(CT_DEFAULT_VARIANT, (cells) => of(cells, "c").slice(0, 2))
    assert.equal(plain.fieldFormat, "upright")
    assert.equal(plain.stimulusSet, "gapTop")
    assert.equal(plain.falseLeftGap, null)
    assert.equal(plain.falseRightGap, null)
    assert.equal(plain.f1False, 2)
    assert.equal(plain.generatorVersion, "ct-gen-1")
    // a summary from before v0.20.9 (no settings in its records) reads as upright and the default set
    const old = person(5)
    assert.equal(old.fieldFormat, "upright")
    assert.equal(old.stimulusSet, "gapTop")
    assert.equal(fieldViewOf({ ...old, fieldFormat: undefined }, 1).grid.cols, 6)
})

test("the class view and the panel per format: the cell map on the session's grid, the methods rows name the settings and count the false marks by gap", () => {
    const of = (cells: readonly CtCellType[], type: CtCellType) => cells.map((value, index) => (value === type ? index : -1)).filter((index) => index >= 0)
    const runs = [11, 12, 13, 14].map((seed) => variantRun(WIDE_CLOSED, (cells) => [...of(cells, "l").slice(0, 2)], seed))
    const panel = cancellationPanelData({ counted: runs })
    assert.equal(panel.fieldFormat, "wide")
    assert.equal(panel.version, "ct-geom-1w")
    assert.equal(panel.cellMap.fields, 8)
    assert.equal(panel.cellMap.targets.reduce((sum, value) => sum + value, 0), 160)
    assert.equal(panel.paths.length, 4)
    assert.equal(readCancellationPanelData(JSON.parse(JSON.stringify(panel)))?.fieldFormat, "wide")
    // an older snapshot without the format reads as upright
    assert.equal(readCancellationPanelData({ ...panel, fieldFormat: undefined })?.fieldFormat, "upright")
    // the cell map of one format ignores the runs of the other
    assert.equal(ctCellMap(runs, "upright").fields, 0)
    const data = buildInstructorPresenterData("cancellation_task", runs)
    const rows = Object.fromEntries((data?.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.formatWide, 4)
    assert.equal(rows.formatUpright, 0)
    assert.equal(rows.setClosed, 4)
    assert.equal(rows.setGapTop, 0)
    assert.equal(rows.falseLeftGap, 16)
    assert.equal(rows.falseRightGap, 0)
    // the default set: no amount for the split
    const plain = buildInstructorPresenterData("cancellation_task", [person(1), person(2)])
    const plainRows = Object.fromEntries((plain?.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(plainRows.formatUpright, 2)
    assert.equal(plainRows.setGapTop, 2)
    assert.equal(plainRows.falseLeftGap, null)
})

test("the wide field's room: 480 x 338 below the header (upright row), else 632 x 288; a phone in landscape fits, in portrait never", () => {
    assert.deepEqual([CT_STAGE_WIDE.width, CT_STAGE_WIDE.height, CT_STAGE_WIDE.landscape.width, CT_STAGE_WIDE.landscape.height], [480, 288 + 6 + 44, 480 + 12 + 140, 288])
    // a phone in landscape (844 x 390; the page header is hidden below 480 px of height)
    assert.equal(fitStageLayout(828, 390, CT_STAGE_WIDE), "portrait")
    // with the browser bars shown (about 340 px high): "Done" beside the field
    assert.equal(fitStageLayout(828, 340, CT_STAGE_WIDE), "landscape")
    // a phone in portrait: too narrow for both layouts
    assert.equal(fitStageLayout(374, 844 - 119, CT_STAGE_WIDE), null)
    // laptops fit it easily
    assert.equal(fitStageLayout(1264, 800 - 71, CT_STAGE_WIDE), "portrait")
})

test("a simulated class of the closed wide variant: summaries through the ingest rules with the seed run's settings", () => {
    const random = seededRandom(31)
    const seedRun = variantRun(WIDE_CLOSED, () => [])
    for (let index = 0; index < 20; index++) {
        const summary = reconcileSimulatedCancellationSummary({}, seedRun, random)
        assert.equal(summary.fieldFormat, "wide")
        assert.equal(summary.stimulusSet, "closed")
        assert.ok(Object.keys(summary).length <= 53)
        assert.equal(cellsOfLayout(String(summary.f1Layout))?.length, 60)
    }
    const records = simulateCancellationRecords(seededRandom(4), drawSimulatedCtProfile(seededRandom(4)), { method: "touch", devicePixelRatio: 3, uiLanguage: "de", viewport: "844x390", stageLayout: "portrait", variant: WIDE_CLOSED })
    const summary = computeCancellationSummary(records)
    assert.equal(summary.geometryVersion, "ct-geom-1w")
    assert.equal(summary.generatorVersion, "ct-gen-1wc")
})

test("the settings' German: the closed set's instruction, its target, the landscape request and the false marks by gap", () => {
    const instructions = getRuntimeReplacementTable("de", "cancellation_task", "instructions")
    assert.equal(instructions.exact["Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest."], "Finde alle geschlossenen Kreise (Kreise ohne Lücke) und tippe oder klicke sie an. Bereits markierte Zeichen bleiben durchgestrichen. Suche möglichst vollständig. Wenn du fertig bist, wähle ‚Fertig‘. Nach spätestens einer Minute endet das Feld.")
    assert.equal(instructions.exact["The search fields are wide. If you use a phone, turn it to landscape."], "Die Suchfelder sind breit. Wenn du ein Handy nutzt, drehe es ins Querformat.")
    const runner = getRuntimeReplacementTable("de", "cancellation_task", "runner")
    for (const key of ["Target: closed", "The targets are the closed circles, the circles without a gap.", "The wide search field needs more width. Widen the window or turn your device to landscape."]) assert.equal(typeof runner.exact[key], "string", key)
    const summary = getRuntimeReplacementTable("de", "cancellation_task", "summary")
    for (const key of ["Circles you marked without a target:", "open on the left,", "open on the right."]) assert.equal(typeof summary.exact[key], "string", key)
    for (const messages of [en, de]) {
        for (const key of ["fieldFormat", "stimulusSet"]) {
            assert.equal(typeof lookup(messages, `tasks.meta.cancellation_task.configFields.${key}.label`), "string", key)
            assert.equal(typeof lookup(messages, `tasks.meta.cancellation_task.configFields.${key}.description`), "string", key)
        }
    }
    assert.equal(lookup(de, "tasks.meta.cancellation_task.configFields.stimulusSet.label"), "Reizsatz")
    assert.match(String(lookup(de, "tasks.library.cancellation_task.studentAction")), /Broken-Hearts-Test des Oxford Cognitive Screen/)
})
