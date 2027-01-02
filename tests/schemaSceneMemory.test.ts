import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countLevels, createAssignmentState, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildInstructorPresenterData, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { materialNoticeFor } from "../src/lib/tasks/material/notices"
import { indexedMaterialLanguage, materialLanguagesOf, resolveMaterial } from "../src/lib/tasks/material/resolve"
import { summaryMaterialLanguage } from "../src/lib/tasks/material/summaryFields"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { artBox, sceneLayers, sceneMarkup, slotBox, SCM_BACKGROUND, SCM_EXAMPLE_ART, SCM_OBJECT_ART } from "../src/lib/tasks/schemaSceneArt"
import {
    buildScmResolution,
    buildScmTestForm,
    cellOf,
    chooseSceneWidth,
    computeSchemaSceneSummary,
    decodeScmLog,
    drawScmAssignment,
    parityOfDigit,
    parityOfSide,
    reconcileSimulatedSchemaSceneSummary,
    responseOfSide,
    scmCellAnswerCounts,
    scmLogCode,
    scmObjectValues,
    scmPooledFalseAlarmPct,
    schemaSceneAssignmentFrom,
    sideForKey,
    sideOfResponse,
    slotSizeOf,
    type ScmAssignment,
    type ScmEndRecord,
    type ScmItemRecord,
    type ScmRecord,
    type ScmResponse,
    type ScmSummary,
    type ScmTestItem
} from "../src/lib/tasks/schemaSceneLogic"
import {
    allScmStimulusStrings,
    isPresentIn,
    isScmMaterialVersion,
    objectsOfForm,
    SCM_EXAMPLES,
    SCM_MATERIAL,
    SCM_MATERIAL_SPEC,
    SCM_OBJECTS,
    SCM_SLOTS,
    scmExamplesOf,
    scmMaterialLanguageOfVersion,
    scmRunMaterialLanguage,
    scmMaterialOfLanguage,
    scmMaterialOfVersion,
    scmNameOf,
    scmNameSeparator
} from "../src/lib/tasks/schemaSceneMaterials"
import { schemaSceneAnnotations } from "../src/lib/tasks/schemaSceneMemoryPresenter"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { SCM_MATERIAL_VERSION, SCM_SCENE, SCM_STAGE, SCM_STRUCTURE, SCM_TIMING, taskDefinitions, type TaskAssignmentDesign } from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

const SUMMARY_KEY_LIMIT = 50
const SUMMARY_STRING_LIMIT = 400
const TIMESTAMP = "2026-10-20T10:00:00.000Z"
const A_LEFT: ScmAssignment = { sceneForm: "A", seenSide: "left" }

// a complete run: the answer to every item from a rule (by cell and position)
function run(answer: (item: ScmTestItem, index: number) => ScmResponse | "timeout" | "hidden" | "blur", assignment: ScmAssignment = A_LEFT, end: Partial<ScmEndRecord> = {}, seed = 7): ScmRecord[] {
    const form = buildScmTestForm(assignment.sceneForm, seededRandom(seed))
    const items = form.map((item, index): ScmItemRecord => {
        const value = answer(item, index)
        const base = { kind: "item" as const, order: index + 1, objectId: item.objectId, category: item.category, present: item.present, timestampIso: TIMESTAMP }
        if (value === "timeout") return { ...base, outcome: "timeout", response: null, rtMs: null, inputMethod: null, invalidReason: null }
        if (value === "hidden" || value === "blur") return { ...base, outcome: "invalid", response: null, rtMs: null, inputMethod: null, invalidReason: value }
        return { ...base, outcome: "answer", response: value, rtMs: 700 + index * 10, inputMethod: "key", invalidReason: null }
    })
    const endRecord: ScmEndRecord = {
        kind: "end",
        materialVersion: SCM_MATERIAL_VERSION,
        sceneForm: assignment.sceneForm,
        seenSide: assignment.seenSide,
        uiLanguage: "de",
        sceneWidthPx: 640,
        viewport: "1366x768",
        sizeCheckDeclines: 0,
        completed: true,
        studyInterrupted: false,
        interruptReason: null,
        studyMs: 30004.2,
        distractorHidden: false,
        pauses: 0,
        repeat: false,
        ...end
    }
    return [...items, endRecord]
}

// "Seen" for the first k items of each named cell in test order, "Not seen" otherwise
function seenCounts(counts: Partial<Record<"hitTypical" | "hitUnusual" | "faTypical" | "faUnusual", number>>, other: (item: ScmTestItem) => ScmResponse | "timeout" | "hidden" = () => "notSeen") {
    const used: Record<string, number> = {}
    return (item: ScmTestItem): ScmResponse | "timeout" | "hidden" => {
        const cell = cellOf(item)
        used[cell] = (used[cell] ?? 0) + 1
        const wanted = counts[cell]
        if (wanted === undefined) return other(item)
        return used[cell] <= wanted ? "seen" : "notSeen"
    }
}

// --- material ---------------------------------------------------------------------------------

test("material: form A shows the specification's first four objects of each kind, form B the last four; every object present once", () => {
    const names = (form: "A" | "B") => objectsOfForm(form).map((object) => object.de).sort()
    assert.deepEqual(names("A"), ["Boxhandschuh", "Buch", "Kochtopf", "Ordner", "Spielzeugrakete", "Tastatur", "Taucherflosse", "Telefon"].sort())
    assert.deepEqual(names("B"), ["Briefumschlag", "Gartenschaufel", "Geige", "Kalender", "Schwimmring", "Stifthalter", "Teddybär", "Tischlampe"].sort())
    assert.equal(SCM_OBJECTS.length, 16)
    assert.equal(new Set(SCM_OBJECTS.map((object) => object.id)).size, 16)
    for (const object of SCM_OBJECTS) {
        assert.equal([isPresentIn(object, "A"), isPresentIn(object, "B")].filter(Boolean).length, 1, object.id)
    }
    // typical at 1, 3, 6, 8 and unusual at 2, 4, 5, 7 in both forms
    for (const form of ["A", "B"] as const) {
        const objects = objectsOfForm(form)
        assert.deepEqual(objects.map((object) => object.slot), [1, 2, 3, 4, 5, 6, 7, 8])
        assert.deepEqual(objects.filter((object) => object.category === "typical").map((object) => object.slot), [1, 3, 6, 8], form)
        assert.deepEqual(objects.filter((object) => object.category === "unusual").map((object) => object.slot), [2, 4, 5, 7], form)
    }
    assert.deepEqual(SCM_EXAMPLES.map((example) => example.de), ["Apfel", "Schlüssel"])
    assert.ok(SCM_EXAMPLES.every((example) => !SCM_OBJECTS.some((object) => object.de === example.de)))
})

test("drawings: eight non-overlapping places inside the 8:5 picture; every object stays inside its box; the background is shared", () => {
    assert.equal(SCM_SLOTS.length, SCM_STRUCTURE.SLOTS)
    const boxes = SCM_SLOTS.map((slot) => slotBox(slot.slot))
    for (const box of boxes) {
        assert.ok(box.minX >= 0 && box.minY >= 0 && box.maxX <= SCM_SCENE.VIEW_WIDTH && box.maxY <= SCM_SCENE.VIEW_HEIGHT)
    }
    for (let first = 0; first < boxes.length; first++) {
        for (let second = first + 1; second < boxes.length; second++) {
            const a = boxes[first]
            const b = boxes[second]
            const overlap = a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY
            assert.equal(overlap, false, `slots ${first + 1} and ${second + 1}`)
        }
    }
    // each drawing within its 100 x 100 box with a margin of one unit (anti-aliasing)
    for (const [id, shapes] of [...Object.entries(SCM_OBJECT_ART), ...Object.entries(SCM_EXAMPLE_ART)]) {
        const box = artBox(shapes)
        assert.ok(box.minX >= 1 && box.minY >= 1 && box.maxX <= 99 && box.maxY <= 99, `${id}: ${JSON.stringify(box)}`)
        // roughly equal sizes: every object spans at least half of its box in one direction
        assert.ok(Math.max(box.maxX - box.minX, box.maxY - box.minY) >= 60, `${id} is too small`)
    }
    const a = sceneLayers("A")
    const b = sceneLayers("B")
    // the same background object in both forms (identical by construction)
    assert.equal(a[0].shapes, SCM_BACKGROUND)
    assert.equal(b[0].shapes, SCM_BACKGROUND)
    // eight objects at their places, nothing else differs
    assert.equal(a.length, 9)
    assert.equal(b.length, 9)
    for (const layers of [a, b]) {
        for (const layer of layers.slice(1)) {
            const object = SCM_OBJECTS.find((entry) => entry.id === layer.id)!
            const box = slotBox(object.slot)
            assert.deepEqual([layer.x, layer.y, layer.scale], [box.minX, box.minY, 1])
        }
    }
    // the markup: no text, no labels (the drawing names nothing)
    for (const form of ["A", "B"] as const) {
        const markup = sceneMarkup(form, 320)
        assert.ok(markup.startsWith("<svg"))
        assert.ok(!/<text/.test(markup))
        assert.ok(markup.includes('width="320" height="200"'))
    }
})

test("size ladder: the largest fixed size that fits, frozen; none below 320 x 200", () => {
    assert.deepEqual([...SCM_SCENE.LADDER_WIDTHS], [800, 640, 480, 400, 320])
    // a laptop window: the whole 800 x 500
    assert.equal(chooseSceneWidth(800, 690), 800)
    // a short laptop window
    assert.equal(chooseSceneWidth(800, 450), 640)
    // a 390 px phone in portrait (8 px side gutter left): 320 x 200
    assert.equal(chooseSceneWidth(374, 700), 320)
    // a 360 px phone
    assert.equal(chooseSceneWidth(344, 600), 320)
    // a 320 px phone in portrait: no step fits (the specification's message)
    assert.equal(chooseSceneWidth(304, 500), null)
    // the same phone turned: 568 x 320 with the header above
    assert.equal(chooseSceneWidth(552, 248), 320)
    assert.equal(chooseSceneWidth(552, 199), null)
    assert.equal(chooseSceneWidth(Number.NaN, 500), null)
    // the size examples are drawn at the object places' size
    assert.equal(slotSizeOf(800), 100)
    assert.equal(slotSizeOf(320), 40)
    // the platform's room gate: the smallest picture plus a line above and below
    assert.deepEqual(taskDefinitions.schema_scene_memory.minStage, { width: SCM_STAGE.width, height: SCM_STAGE.height, chrome: { width: 0, height: 40 } })
})

// --- the test form and the answer channel ---------------------------------------------------------

test("test form: 16 distinct objects, four per cell, at most three of a presence or typicality level in a row (10,000 seeds)", () => {
    for (let seed = 1; seed <= 10000; seed++) {
        const form = buildScmTestForm(seed % 2 === 0 ? "A" : "B", seededRandom(seed))
        assert.equal(form.length, 16)
        assert.equal(new Set(form.map((item) => item.objectId)).size, 16)
        const cells: Record<string, number> = {}
        for (const item of form) cells[cellOf(item)] = (cells[cellOf(item)] ?? 0) + 1
        assert.deepEqual(cells, { hitTypical: 4, hitUnusual: 4, faTypical: 4, faUnusual: 4 }, `seed ${seed}`)
        assert.ok(longestRun(form, (item) => item.present) <= 3, `seed ${seed}: presence`)
        assert.ok(longestRun(form, (item) => item.category) <= 3, `seed ${seed}: typicality`)
    }
    // presence follows the form; the names are German
    const formA = buildScmTestForm("A", seededRandom(3))
    assert.equal(formA.find((item) => item.objectId === "T1")?.present, true)
    assert.equal(formA.find((item) => item.objectId === "T5")?.present, false)
    assert.equal(formA.find((item) => item.objectId === "T3")?.name, "Tastatur")
})

test("answer channel: Seen on the assigned side with F / J by position; the digits: even left, odd right", () => {
    assert.equal(sideOfResponse("seen", "left"), "left")
    assert.equal(sideOfResponse("notSeen", "left"), "right")
    assert.equal(sideOfResponse("seen", "right"), "right")
    assert.equal(responseOfSide("left", "right"), "notSeen")
    assert.equal(responseOfSide("right", "right"), "seen")
    assert.equal(sideForKey({ key: "f", code: "KeyF" }), "left")
    assert.equal(sideForKey({ key: "J" }), "right")
    assert.equal(sideForKey({ key: "k", code: "KeyK" }), null)
    assert.equal(parityOfSide("left"), "even")
    assert.equal(parityOfSide("right"), "odd")
    assert.deepEqual([...SCM_STRUCTURE.PARITY_DIGITS], [3, 8, 5, 2, 9, 4, 7, 6, 1, 8])
    assert.deepEqual(SCM_STRUCTURE.PARITY_DIGITS.map(parityOfDigit), ["odd", "even", "odd", "even", "odd", "even", "odd", "even", "odd", "even"])
    assert.equal(SCM_TIMING.STUDY_MS, 30000)
    assert.equal(SCM_TIMING.DIGIT_MS * SCM_STRUCTURE.PARITY_DIGITS.length, 30000)
    assert.equal(SCM_TIMING.FIXATION_MS, 300)
    assert.equal(SCM_TIMING.RESPONSE_MS, 6000)
})

// --- assignment ---------------------------------------------------------------------------------

test("assignment: the material form and the side of Seen in independent blocks of two; the same client keeps its form", () => {
    const design = getAssignmentDesign(taskDefinitions.schema_scene_memory, {}) as TaskAssignmentDesign
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design.condition, undefined)
    assert.deepEqual(design.counterbalance?.map((factor) => [factor.key, [...factor.levels], factor.within ?? null]), [["sceneForm", ["A", "B"], null], ["seenSide", ["left", "right"], null]])
    for (let seed = 1; seed <= 40; seed++) {
        const random = seededRandom(seed)
        const state = createAssignmentState(design)
        for (let index = 0; index < 20; index++) {
            const assignment = allocateAssignment(design, state, `c${index}`, random)
            if (index % 2 === 1) {
                assert.deepEqual(countLevels(state, design.counterbalance![0]), { A: (index + 1) / 2, B: (index + 1) / 2 }, `seed ${seed}`)
                assert.deepEqual(countLevels(state, design.counterbalance![1]), { left: (index + 1) / 2, right: (index + 1) / 2 }, `seed ${seed}`)
            }
            // a re-entry of the same client returns the same versions
            assert.deepEqual(allocateAssignment(design, state, `c${index}`, random), assignment)
        }
    }
    // the runner's parse: the server's levels, a draw for anything missing
    assert.deepEqual(schemaSceneAssignmentFrom({ sceneForm: "B", seenSide: "right" }), { sceneForm: "B", seenSide: "right" })
    const drawn = schemaSceneAssignmentFrom({ sceneForm: "C" }, seededRandom(2))
    assert.ok(drawn.sceneForm === "A" || drawn.sceneForm === "B")
    assert.ok(["left", "right"].includes(drawScmAssignment(seededRandom(9)).seenSide))
})

// --- scoring --------------------------------------------------------------------------------------

test("scoring: the specification's control example (typical 2/4, unusual 1/4 → +25; 0/4 and 0/4 → 0)", () => {
    const control = computeSchemaSceneSummary(run(seenCounts({ faTypical: 2, faUnusual: 1, hitTypical: 3, hitUnusual: 4 })))
    assert.equal(control.complete, true)
    assert.equal(control.mainComparison, true)
    assert.equal(control.fourCells, true)
    assert.equal(control.faTypicalPct, 50)
    assert.equal(control.faUnusualPct, 25)
    assert.equal(control.faDiff, 25)
    assert.equal(control.hitTypicalPct, 75)
    assert.equal(control.hitUnusualPct, 100)
    assert.deepEqual([control.faTypicalYes, control.faTypicalN, control.faUnusualYes, control.faUnusualN], [2, 4, 1, 4])
    const none = computeSchemaSceneSummary(run(seenCounts({ faTypical: 0, faUnusual: 0 })))
    assert.equal(none.faDiff, 0)
    assert.equal(none.faTypicalPct, 0)
    // a negative difference is kept
    const negative = computeSchemaSceneSummary(run(seenCounts({ faTypical: 0, faUnusual: 3 })))
    assert.equal(negative.faDiff, -75)
    assert.equal(negative.qualityExclude, false)
})

test("scoring: missing answers change only the denominators; under 3 answered in a missing cell there is no comparison", () => {
    // one typical missing object without an answer in time: denominator 3
    let timeouts = 0
    const three = computeSchemaSceneSummary(run((item) => {
        if (cellOf(item) === "faTypical" && timeouts < 1) {
            timeouts++
            return "timeout"
        }
        return cellOf(item) === "faTypical" ? "seen" : "notSeen"
    }))
    assert.equal(three.faTypicalN, 3)
    assert.equal(three.faTypicalYes, 3)
    assert.equal(three.faTypicalPct, 100)
    assert.equal(three.faDiff, 100)
    assert.equal(three.timeoutCount, 1)
    assert.equal(three.answeredCount, 15)
    // two answered: no comparison, the counts stay
    let voided = 0
    const two = computeSchemaSceneSummary(run((item) => {
        if (cellOf(item) === "faUnusual" && voided < 2) {
            voided++
            return "hidden"
        }
        return "notSeen"
    }))
    assert.equal(two.faUnusualN, 2)
    assert.equal(two.faUnusualPct, null)
    assert.equal(two.mainComparison, false)
    assert.equal(two.fourCells, false)
    assert.equal(two.faDiff, null)
    assert.equal(two.invalidCount, 2)
    assert.equal(two.complete, true)
    assert.equal(taskDefinitions.schema_scene_memory.distribution.getValue(two as unknown as Record<string, unknown>), null)
    // the four-cell figure needs 3 answers in every cell, the headline only in the missing ones
    let hitTimeouts = 0
    const hitsShort = computeSchemaSceneSummary(run((item) => {
        if (cellOf(item) === "hitUnusual" && hitTimeouts < 2) {
            hitTimeouts++
            return "timeout"
        }
        return "notSeen"
    }))
    assert.equal(hitsShort.mainComparison, true)
    assert.equal(hitsShort.fourCells, false)
    assert.equal(hitsShort.hitUnusualPct, null)
    assert.equal(taskDefinitions.schema_scene_memory.distribution.getValue(hitsShort as unknown as Record<string, unknown>), 0)
})

test("scoring: an interrupted picture phase and a repeat leave the class figures; nothing else excludes", () => {
    const interrupted = computeSchemaSceneSummary([{ kind: "end", materialVersion: SCM_MATERIAL_VERSION, sceneForm: "B", seenSide: "right", uiLanguage: "en", sceneWidthPx: 320, viewport: "390x844", sizeCheckDeclines: 1, completed: false, studyInterrupted: true, interruptReason: "blur", studyMs: 12000.4, distractorHidden: false, pauses: 0, repeat: false }])
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.interruptReason, "blur")
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(interrupted.complete, false)
    assert.equal(interrupted.faDiff, null)
    assert.equal(interrupted.testLog, null)
    assert.equal(interrupted.sizeCheckDeclines, 1)
    assert.equal(interrupted.studyMs, 12000.4)
    const repeat = computeSchemaSceneSummary(run(seenCounts({ faTypical: 1 }), A_LEFT, { repeat: true }))
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.faDiff, 25)
    // every answer "Seen" or every answer "Not seen": never excluded
    for (const answer of [() => "seen" as const, () => "notSeen" as const]) {
        assert.equal(computeSchemaSceneSummary(run(answer)).qualityExclude, false)
    }
})

test("summary shape: at most 50 keys, strings within 400 characters, the log decodes to the run and starts with a letter", () => {
    const records = run((item, index) => (index % 5 === 0 ? "timeout" : index % 7 === 0 ? "blur" : item.present ? "seen" : "notSeen"), { sceneForm: "B", seenSide: "right" })
    const slow = records.map((record) => (record.kind === "item" && record.outcome === "answer" ? { ...record, rtMs: 5999 } : record))
    const summary = computeSchemaSceneSummary(slow)
    assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= SUMMARY_STRING_LIMIT, `${key}: ${value.length}`)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    const decoded = decodeScmLog(summary.testLog)
    const items = slow.filter((record): record is ScmItemRecord => record.kind === "item")
    assert.deepEqual(decoded.map((entry) => entry.objectId), items.map((record) => record.objectId))
    assert.deepEqual(decoded.map((entry) => entry.outcome), items.map((record) => record.outcome))
    assert.deepEqual(decoded.map((entry) => entry.present), items.map((record) => record.present))
    assert.deepEqual(decoded.map((entry) => entry.response), items.map((record) => record.response))
    assert.deepEqual(decoded.map((entry) => entry.rtMs), items.map((record) => record.rtMs))
    assert.match(summary.testLog ?? "", /^[TU]/)
    assert.equal(scmLogCode({ objectId: "T3", present: false, outcome: "answer", response: "seen", rtMs: 812.6, invalidReason: null }), "T3AY812")
    assert.equal(scmLogCode({ objectId: "U8", present: true, outcome: "timeout", response: null, rtMs: null, invalidReason: null }), "U8PT")
    assert.equal(scmLogCode({ objectId: "U1", present: false, outcome: "invalid", response: null, rtMs: null, invalidReason: "blur" }), "U1AB")
    assert.deepEqual(decodeScmLog("X1PY1|T9PY2|=1+1|T1PZ"), [])
    // the factors carry the same keys as the assignment
    assert.equal(summary.sceneForm, "B")
    assert.equal(summary.seenSide, "right")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
})

test("class values from the log: answers per cell and kind, every object's 0/100 by presence, the pooled false-alarm share", () => {
    const summary = computeSchemaSceneSummary(run(seenCounts({ faTypical: 2, faUnusual: 1, hitTypical: 4, hitUnusual: 4 }))) as unknown as Record<string, unknown>
    const counts = scmCellAnswerCounts(summary)
    assert.deepEqual(counts.faTypical, { seen: 2, notSeen: 2, timeout: 0, invalid: 0 })
    assert.deepEqual(counts.hitUnusual, { seen: 4, notSeen: 0, timeout: 0, invalid: 0 })
    const values = scmObjectValues(summary)
    assert.equal(values.length, 16)
    assert.equal(values.filter((value) => value.columnId === "present").length, 8)
    assert.ok(values.filter((value) => value.columnId === "present").every((value) => value.value === 100))
    assert.equal(scmPooledFalseAlarmPct([summary]), 37.5)
    assert.equal(scmPooledFalseAlarmPct([]), null)
    // an interrupted run contributes nothing
    assert.deepEqual(scmObjectValues({ complete: false, testLog: "T1PY100" }), [])
})

test("resolution: both forms with their objects and the own answer per object", () => {
    const summary = computeSchemaSceneSummary(run(seenCounts({ faTypical: 1 })))
    const resolution = buildScmResolution(summary)
    assert.equal(resolution.form, "A")
    assert.equal(resolution.rows.length, 16)
    assert.equal(resolution.rows.filter((row) => row.present === true).length, 8)
    assert.ok(resolution.rows.every((row) => row.entry !== null && row.order !== null))
    const lamp = resolution.rows.find((row) => row.objectId === "T5")!
    assert.equal(lamp.inForm, "B")
    assert.equal(lamp.present, false)
    // an interrupted run: the forms, no answers
    const empty = buildScmResolution({ sceneForm: "B", testLog: null })
    assert.ok(empty.rows.every((row) => row.entry === null))
    assert.equal(empty.rows.find((row) => row.objectId === "T5")?.present, true)
})

// --- the class view -----------------------------------------------------------------------------

const summaryOf = (records: ScmRecord[]) => computeSchemaSceneSummary(records) as unknown as Record<string, unknown>

test("presenter: headline mean of the personal differences (t, bounded), two false-alarm bars of the same people, the four-cell companion", () => {
    const people = [
        summaryOf(run(seenCounts({ faTypical: 2, faUnusual: 1 }), { sceneForm: "A", seenSide: "left" }, {}, 1)),
        summaryOf(run(seenCounts({ faTypical: 3, faUnusual: 0 }), { sceneForm: "B", seenSide: "left" }, {}, 2)),
        summaryOf(run(seenCounts({ faTypical: 1, faUnusual: 1 }), { sceneForm: "A", seenSide: "right" }, {}, 3)),
        summaryOf(run(seenCounts({ faTypical: 4, faUnusual: 0 }), { sceneForm: "B", seenSide: "right" }, {}, 4)),
        summaryOf(run(seenCounts({ faTypical: 2, faUnusual: 2 }), { sceneForm: "A", seenSide: "left" }, {}, 5)),
        summaryOf(run(seenCounts({ faTypical: 0, faUnusual: 1 }), { sceneForm: "B", seenSide: "left" }, {}, 6))
    ]
    const presenter = buildInstructorPresenterData("schema_scene_memory", people) as InstructorPresenterSnapshot
    assert.ok(presenter)
    const diffs = [25, 75, 0, 100, 0, -25]
    assert.equal(presenter.hero.metric?.count, 6)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - diffs.reduce((a, b) => a + b, 0) / 6) < 1e-9)
    assert.ok((presenter.hero.metric?.ciLow ?? 0) >= -100 && (presenter.hero.metric?.ciHigh ?? 0) <= 100)
    assert.equal(presenter.plot?.bars, true)
    assert.equal(presenter.plot?.domain, "percent")
    assert.deepEqual(presenter.plot?.series.map((item) => item.id), ["faTypical", "faUnusual"])
    assert.deepEqual(presenter.plot?.series.map((item) => item.metric?.count), [6, 6])
    assert.equal(presenter.plot?.series[0].metric?.mean, ((50 + 75 + 25 + 100 + 50 + 0) / 6))
    // the companion: all four cells with its own n
    assert.equal(presenter.projectorCompanionId, "fourCells")
    const fourCells = presenter.supplementary?.find((item) => item.id === "fourCells")
    assert.equal(fourCells?.count, 6)
    assert.equal(fourCells?.plot.bars, true)
    // no group labels (the projector's second row keeps its height); the series names carry the cells
    assert.deepEqual(fourCells?.plot.series.map((item) => item.id), ["hitTypical", "hitUnusual", "faTypical", "faUnusual"])
    assert.equal(fourCells?.plot.groups, undefined)
    // the forms behind a disclosure, each with its n
    const formA = presenter.supplementary?.find((item) => item.id === "formA")
    const formB = presenter.supplementary?.find((item) => item.id === "formB")
    assert.equal(formA?.count, 3)
    assert.equal(formB?.count, 3)
    assert.equal(formA?.disclosure?.id, "byForm")
    // the class totals per cell beside the figure, with the pooled share seen
    assert.deepEqual(presenter.levelCounts?.columns.map((column) => column.id), ["hitTypical", "hitUnusual", "faTypical", "faUnusual"])
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "seen")?.totals.slice(2), [12, 5])
    assert.deepEqual(presenter.levelCounts?.rows.find((row) => row.id === "notSeen")?.totals.slice(2), [12, 19])
    // no share row (the projector's side panel keeps four columns)
    assert.equal(presenter.levelCounts?.shares, undefined)
    // every object after the reveal (dashboard only)
    assert.equal(presenter.itemOverview?.rows.length, 16)
    assert.equal(presenter.itemOverview?.rows.find((row) => row.id === "T1")?.tag, "office-typical · in A")
    // the item column is headed "Object" (the overview's own heading option), not the common "Statement"
    assert.deepEqual(presenter.itemOverview?.itemHeader, { label: "Object", labelKey: "pages.instructorSession.results.presenter.labels.scmObject" })
    assert.equal(presenter.itemOverview?.rows.find((row) => row.id === "T1")?.lang, "de")
    assert.equal(presenter.itemOverview?.rows.find((row) => row.id === "T1")?.cells[1]?.count, 3)
    assert.equal(presenter.itemOverview?.rows.find((row) => row.id === "T1")?.cells[0]?.count, 3)
    assert.equal(presenter.afterRevealNoteKey, "pages.instructorSession.results.presenter.afterRevealNotes.schema_scene_memory")
    assert.equal(presenter.smallGroup, undefined)
    // pooled false alarms 17 of 48 (35 %): no few-errors sentence
    assert.equal(presenter.annotations, undefined)
    // a publication keeps class values only
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.itemOverview, undefined)
    assert.equal(stripped.methods, undefined)
})

test("presenter: the empty text, one person as a single observation with the small-group line, the few-errors sentence, the reasons", () => {
    const none = buildInstructorPresenterData("schema_scene_memory", [summaryOf(run(() => "timeout"))]) as InstructorPresenterSnapshot
    assert.equal(none.emptyKey, "pages.instructorSession.results.presenter.emptyStates.schema_scene_memory")
    const interrupted = { ...summaryOf(run(() => "seen")), studyInterrupted: true, qualityExclude: true, complete: false, mainComparison: false, faDiff: null }
    const allExcluded = buildInstructorPresenterData("schema_scene_memory", [], undefined, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(allExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.schema_scene_memory")
    assert.deepEqual(allExcluded.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 0], ["interrupted", 1], ["incomplete", 0]])
    const one = buildInstructorPresenterData("schema_scene_memory", [summaryOf(run(seenCounts({ faTypical: 1 })))]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, true)
    assert.equal(one.hero.metric?.count, 1)
    // few false recognitions (1 of 8 answered missing objects, 12.5 %; then 0 of 8)
    assert.deepEqual(schemaSceneAnnotations([summaryOf(run(seenCounts({ faTypical: 1 })))]), [])
    const few = schemaSceneAnnotations([summaryOf(run(() => "notSeen")), summaryOf(run(seenCounts({ faUnusual: 1 }), A_LEFT, {}, 2)), summaryOf(run(() => "notSeen", A_LEFT, {}, 3))])
    assert.deepEqual(few.map((annotation) => annotation.key), ["pages.instructorSession.results.presenter.annotations.schema_scene_memory_fewErrors"])
    const four = buildInstructorPresenterData("schema_scene_memory", [1, 2, 3, 4].map((seed) => summaryOf(run(seenCounts({ faTypical: seed % 3 }), A_LEFT, {}, seed)))) as InstructorPresenterSnapshot
    assert.equal(four.smallGroup, true)
    assert.equal(four.singleObservation, undefined)
    const methods = four.methods?.rows ?? []
    assert.equal(methods.find((row) => row.id === "complete")?.amount, 4)
    assert.equal(methods.find((row) => row.id === "studyMs")?.amount, 30004.2)
    assert.equal(methods.find((row) => row.id === "sceneWidth")?.amount, 640)
})

test("presenter methods: the size-check declines of every run, the repeats too; the pauses of the runs without repeats", () => {
    const counted = [
        summaryOf(run(() => "notSeen", A_LEFT, { sizeCheckDeclines: 1, pauses: 2 }, 1)),
        summaryOf(run(() => "seen", A_LEFT, { pauses: 1 }, 2))
    ]
    const repeat = summaryOf(run(() => "seen", A_LEFT, { sizeCheckDeclines: 2, pauses: 4, repeat: true }, 3))
    assert.equal(repeat.qualityExclude, true)
    const presenter = buildInstructorPresenterData("schema_scene_memory", counted, undefined, [repeat]) as InstructorPresenterSnapshot
    const methods = presenter.methods?.rows ?? []
    assert.equal(methods.find((row) => row.id === "repeats")?.amount, 1)
    // "(all runs)": the size check comes before the picture, so a repeat's declines count too
    assert.equal(methods.find((row) => row.id === "sizeDeclines")?.amount, 3)
    assert.equal(methods.find((row) => row.id === "pauses")?.amount, 3)
})

// --- rehearsal ----------------------------------------------------------------------------------

test("simulate class: fresh complete runs of the assigned form and side, scored by the task, a plausible positive class mean", () => {
    const seed = summaryOf(run(seenCounts({ faTypical: 1 }), A_LEFT, { uiLanguage: "en", sceneWidthPx: 480, viewport: "1280x720" }))
    const design = getAssignmentDesign(taskDefinitions.schema_scene_memory, {}) as TaskAssignmentDesign
    const state = createAssignmentState(design)
    const random = seededRandom(31)
    const seedEvent: SummaryEvent = {
        version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "s", taskName: "schema_scene_memory", taskVersion: "1.0",
        summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 16, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 720 }, sentAtIso: TIMESTAMP
    }
    const summaries: Array<Record<string, unknown>> = []
    for (let index = 0; index < 40; index++) {
        const assignment = allocateAssignment(design, state, `sim${index}`, random)
        const summary = buildSimulatedSummaryEvent(seedEvent, { assignment, rng: random }).summary as Record<string, unknown>
        assert.equal(summary.sceneForm, assignment.sceneForm)
        assert.equal(summary.seenSide, assignment.seenSide)
        assert.equal(summary.uiLanguage, "en")
        assert.equal(summary.sceneWidthPx, 480)
        assert.equal(summary.complete, true)
        assert.equal(summary.qualityExclude, false)
        assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT)
        assert.equal(decodeScmLog(summary.testLog).length, 16)
        summaries.push(summary)
    }
    const presenter = buildInstructorPresenterData("schema_scene_memory", summaries) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 30)
    assert.ok((presenter.hero.metric?.mean ?? 0) > 0, `mean ${presenter.hero.metric?.mean}`)
    const reconciled = reconcileSimulatedSchemaSceneSummary({ sceneForm: "B", seenSide: "right" }, seed, seededRandom(4))
    assert.equal(reconciled.sceneForm, "B")
    assert.equal(reconciled.seenSide, "right")
})

// --- registration, texts, duration -----------------------------------------------------------------

test("registration: experimental, held until the reveal, closed at the reveal, task_ui, an effect with the class mean; the wish is built", () => {
    const definition = taskDefinitions.schema_scene_memory
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.notRanked, undefined)
    assert.deepEqual(definition.configFields, [])
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "schema_scene_memory")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.17.9")
    const library = taskLibraryInfo.schema_scene_memory
    assert.equal(library.categoryId, "working_memory")
    assert.equal(library.teachingNote, "First compare the false recognitions. A familiar office object can seem plausible although it was missing from the picture shown. The selection and salience of the objects can also shape the result.")
    assert.ok((library.discussionQuestions?.length ?? 0) >= 3)
    // the student-visible texts stay neutral: no word about memory, offices or a test
    for (const text of [definition.displayName, definition.description, definition.mobileTouchHint, library.principle]) {
        assert.ok(!/memory|office|remember|recogni|test/i.test(text), text)
    }
    // the task card's sentence lives only in the instructor library
    assert.ok(library.studentAction.includes("Look at a room and later check your memory of its objects."))
})

test("German runtime copy: the specification's sentences with lower-case du", () => {
    const runner = getRuntimeReplacementTable("de", "schema_scene_memory", "runner")
    assert.equal(runner.exact["Please use a larger view or turn your device."], "Bitte verwende eine größere Ansicht oder drehe dein Gerät.")
    assert.equal(runner.exact["Was this object visible in the picture?"], "War dieser Gegenstand im Bild zu sehen?")
    assert.equal(runner.exact["Seen"], "Gesehen")
    assert.equal(runner.exact["Not seen"], "Nicht gesehen")
    assert.equal(runner.exact["Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now."], "Entscheide für jeden Gegenstand, ob er im Bild zu sehen war. Antworte nach deiner Erinnerung. Du kannst das Bild jetzt nicht erneut ansehen.")
    const instructions = getRuntimeReplacementTable("de", "schema_scene_memory", "instructions")
    assert.equal(instructions.exact["A Room and Its Objects"], "Ein Raum und seine Gegenstände")
    assert.equal(instructions.exact["Look at the room carefully. A few short tasks follow."], "Sieh dir den Raum aufmerksam an. Anschließend folgen einige kurze Aufgaben.")
    const summary = getRuntimeReplacementTable("de", "schema_scene_memory", "summary")
    assert.equal(summary.exact["Answers to several objects are missing for the comparison."], "Für den Vergleich fehlen Antworten auf mehrere Gegenstände.")
    assert.equal(summary.exact["The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent."], "Die beiden Bilder enthielten unterschiedliche Gegenstände. So lässt sich für jeden Gegenstand vergleichen, wie häufig er bei tatsächlicher Anwesenheit oder Abwesenheit erinnert wurde.")
})

test("duration: the model mirrors the runner's numbers; the catalogue shows 3-5 min", () => {
    const sizeCheck = 35000
    const ready = 8000
    const testIntro = 8000
    const items = (answer: number) => SCM_STRUCTURE.ITEMS * (SCM_TIMING.FIXATION_MS + answer)
    const fixed = sizeCheck + ready + SCM_TIMING.STUDY_MS + SCM_STRUCTURE.PARITY_DIGITS.length * SCM_TIMING.DIGIT_MS + testIntro + SCM_TIMING.THANKS_MS
    assert.equal(estimateTaskDurationMs("schema_scene_memory"), fixed + items(1300))
    assert.equal(estimateTaskDurationMs("schema_scene_memory", undefined, "limit"), fixed + items(SCM_TIMING.RESPONSE_MS))
    assert.deepEqual(getTaskDurationRange("schema_scene_memory"), { min: 3, max: 5 })
})

// --- v0.23 (Batch 10): the object names of fr, es, it and pt -----------------------------------------

// English since batch 11 (internal/batch11-english), four further languages since batch 10, Greek, Polish, Turkish, Chinese and Japanese since December 2026, Arabic, Persian, Hebrew and Hungarian since January 2027
const FURTHER_LANGUAGES = [["en", "en", "scm-en-own-v1"], ["fr", "fr", "scm-fr-own-v1"], ["es", "es", "scm-es-own-v1"], ["it", "it", "scm-it-own-v1"], ["pt-BR", "pt", "scm-pt-BR-own-v1"], ["el", "el", "scm-el-own-v1"], ["pl", "pl", "scm-pl-own-v1"], ["tr", "tr", "scm-tr-own-v1"], ["zh-CN", "zh", "scm-zh-own-v1"], ["ja", "ja", "scm-ja-own-v1"], ["ar", "ar", "scm-ar-own-v1"], ["fa", "fa", "scm-fa-own-v1"], ["he", "he", "scm-he-own-v1"], ["hu", "hu", "scm-hu-own-v1"]] as const
// a run of another material version: the same records (the form depends on the ids only), its own version
const inVersion = (records: ScmRecord[], version: string): ScmRecord[] => records.map((record) => (record.kind === "end" ? { ...record, materialVersion: version } : record))

test("material per language: the same 16 objects, kinds, forms and places as German under names of their own; 16 different names, the size examples apart", () => {
    assert.deepEqual(SCM_MATERIAL_SPEC.variants.map((variant) => [variant.language, variant.version]), [["de", "scm-de-own-v1"], ["en", "scm-en-own-v1"], ["fr", "scm-fr-own-v1"], ["es", "scm-es-own-v1"], ["it", "scm-it-own-v1"], ["pt", "scm-pt-BR-own-v1"], ["el", "scm-el-own-v1"], ["pl", "scm-pl-own-v1"], ["tr", "scm-tr-own-v1"], ["zh", "scm-zh-own-v1"], ["ja", "scm-ja-own-v1"], ["ar", "scm-ar-own-v1"], ["fa", "scm-fa-own-v1"], ["he", "scm-he-own-v1"], ["hu", "scm-hu-own-v1"]])
    assert.equal(SCM_MATERIAL_SPEC.fallback, "de")
    assert.equal(SCM_MATERIAL_SPEC.pooling, "by-version")
    for (const variant of SCM_MATERIAL_SPEC.variants) {
        const material = variant.material
        const label = variant.language
        assert.equal(material.version, variant.version, label)
        assert.deepEqual(material.objects.map((object) => [object.id, object.category, object.form, object.slot]), SCM_OBJECTS.map((object) => [object.id, object.category, object.form, object.slot]), label)
        assert.equal(material.slots, SCM_SLOTS, label)
        for (const form of ["A", "B"] as const) {
            const objects = objectsOfForm(form, material)
            assert.deepEqual(objects.map((object) => object.slot), [1, 2, 3, 4, 5, 6, 7, 8], `${label}/${form}`)
            assert.deepEqual(objects.filter((object) => object.category === "typical").map((object) => object.slot), [1, 3, 6, 8], `${label}/${form}`)
        }
        const names = material.objects.map(scmNameOf)
        assert.equal(new Set(names).size, 16, label)
        assert.equal(new Set(names.map((name) => name.normalize("NFC").toLocaleLowerCase(variant.language))).size, 16, `${label}: different after normalisation`)
        const examples = scmExamplesOf(material).map((example) => example.de)
        assert.deepEqual(scmExamplesOf(material).map((example) => example.id), ["apple", "key"], label)
        assert.ok(examples.every((example) => !names.includes(example)), label)
        for (const name of [...names, ...examples]) {
            assert.equal(name, name.normalize("NFC"), `${label}: ${name}`)
            assert.equal(name, name.trim(), `${label}: ${name}`)
            assert.match(name, /^[\p{L}][\p{L} -]*$/u, `${label}: ${name}`)
            assert.ok(name.length <= 19, `${label}: ${name}`)
        }
        assert.deepEqual(allScmStimulusStrings(material), [...names, ...examples], label)
    }
    // the delivered names (the pictures stay); the English ones are the former drafts, word for word
    assert.deepEqual(scmMaterialOfLanguage("en").objects.map(scmNameOf), ["book", "binder", "keyboard", "telephone", "desk lamp", "calendar", "envelope", "pen holder", "diving fin", "cooking pot", "boxing glove", "toy rocket", "violin", "swim ring", "garden trowel", "teddy bear"])
    assert.deepEqual(scmMaterialOfLanguage("en").objects.map(scmNameOf), SCM_OBJECTS.map((object) => object.enDraft))
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("en")).map((example) => example.de), ["apple", "key"])
    assert.deepEqual(scmMaterialOfLanguage("fr").objects.map(scmNameOf), ["livre", "classeur", "clavier", "téléphone", "lampe de bureau", "calendrier", "enveloppe", "pot à crayons", "palme de plongée", "marmite", "gant de boxe", "fusée jouet", "violon", "bouée", "pelle de jardin", "ours en peluche"])
    assert.deepEqual(scmMaterialOfLanguage("es").objects.map(scmNameOf), ["libro", "carpeta", "teclado", "teléfono", "lámpara", "calendario", "sobre de carta", "portalápices", "aleta de buceo", "olla", "guante de boxeo", "cohete", "violín", "flotador", "pala de jardín", "oso de peluche"])
    assert.deepEqual(scmMaterialOfLanguage("it").objects.map(scmNameOf), ["libro", "raccoglitore", "tastiera", "telefono", "lampada da tavolo", "calendario", "busta da lettere", "portapenne", "pinna da sub", "pentola", "guantone da boxe", "razzo giocattolo", "violino", "salvagente", "paletta da giardino", "orsacchiotto"])
    assert.deepEqual(scmMaterialOfLanguage("pt").objects.map(scmNameOf), ["livro", "pasta", "teclado", "telefone", "luminária", "calendário", "envelope", "porta-lápis", "pé de pato", "panela", "luva de boxe", "foguete", "violino", "boia", "pá de jardim", "urso de pelúcia"])
    assert.deepEqual(scmMaterialOfLanguage("el").objects.map(scmNameOf), ["βιβλίο", "κλασέρ", "πληκτρολόγιο", "τηλέφωνο", "πορτατίφ", "ημερολόγιο", "φάκελος επιστολής", "μολυβοθήκη", "βατραχοπέδιλο", "κατσαρόλα", "γάντι του μποξ", "πύραυλος-παιχνίδι", "βιολί", "σωσίβιο", "φτυαράκι κήπου", "αρκουδάκι"])
    assert.deepEqual(scmMaterialOfLanguage("pl").objects.map(scmNameOf), ["książka", "segregator", "klawiatura", "telefon", "lampka biurkowa", "kalendarz", "koperta", "kubek na długopisy", "płetwa nurkowa", "garnek", "rękawica bokserska", "zabawkowa rakieta", "skrzypce", "koło do pływania", "łopatka ogrodowa", "pluszowy miś"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("pl")).map((example) => example.de), ["jabłko", "klucz"])
    assert.deepEqual(scmMaterialOfLanguage("tr").objects.map(scmNameOf), ["kitap", "klasör", "klavye", "telefon", "masa lambası", "takvim", "zarf", "kalemlik", "dalgıç paleti", "tencere", "boks eldiveni", "oyuncak roket", "keman", "deniz simidi", "bahçe küreği", "ayıcık"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("tr")).map((example) => example.de), ["elma", "anahtar"])
    assert.deepEqual(scmMaterialOfLanguage("zh").objects.map(scmNameOf), ["书", "文件夹", "键盘", "电话机", "台灯", "日历", "信封", "笔筒", "潜水脚蹼", "汤锅", "拳击手套", "火箭", "小提琴", "游泳圈", "园艺铲", "泰迪熊"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("zh")).map((example) => example.de), ["苹果", "钥匙"])
    assert.deepEqual(scmMaterialOfLanguage("ja").objects.map(scmNameOf), ["本", "ファイル", "キーボード", "電話機", "デスクライト", "カレンダー", "封筒", "ペン立て", "足ひれ", "鍋", "ボクシンググローブ", "おもちゃのロケット", "バイオリン", "浮き輪", "園芸用スコップ", "テディベア"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("ja")).map((example) => example.de), ["りんご", "鍵"])
    assert.deepEqual(scmMaterialOfLanguage("ar").objects.map(scmNameOf), ["كتاب", "ملف أوراق", "لوحة مفاتيح", "هاتف", "مصباح طاولة", "تقويم", "ظرف رسالة", "حامل أقلام", "زعنفة غوص", "قدر طبخ", "قفاز ملاكمة", "صاروخ فضائي", "آلة كمان", "عوامة سباحة", "مجرفة حديقة", "دمية دب"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("ar")).map((example) => example.de), ["تفاحة", "مفتاح"])
    assert.deepEqual(scmMaterialOfLanguage("fa").objects.map(scmNameOf), ["کتاب", "زونکن", "کیبورد", "تلفن", "چراغ مطالعه", "تقویم", "پاکت نامه", "جاقلمی", "فین غواصی", "قابلمه", "دستکش بوکس", "موشک فضایی", "ویولن", "حلقه شنا", "بیلچه", "خرس عروسکی"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("fa")).map((example) => example.de), ["سیب", "کلید"])
    assert.deepEqual(scmMaterialOfLanguage("he").objects.map(scmNameOf), ["ספר", "קלסר", "מקלדת", "טלפון", "מנורת שולחן", "לוח שנה", "מעטפה", "מעמד לעטים", "סנפיר צלילה", "סיר בישול", "כפפת אגרוף", "חללית צעצוע", "כינור", "גלגל ים", "כף שתילה", "בובת דובי"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("he")).map((example) => example.de), ["תפוח", "מפתח"])
    assert.deepEqual(scmMaterialOfLanguage("hu").objects.map(scmNameOf), ["könyv", "iratrendező", "billentyűzet", "telefon", "asztali lámpa", "naptár", "boríték", "ceruzatartó", "békauszony", "fazék", "bokszkesztyű", "játékrakéta", "hegedű", "úszógumi", "kerti lapát", "plüssmaci"])
    assert.deepEqual(scmExamplesOf(scmMaterialOfLanguage("hu")).map((example) => example.de), ["alma", "kulcs"])
    // a list of names: 、 in Chinese and Japanese, the Arabic comma in Arabic and Persian, a comma everywhere else
    assert.deepEqual(SCM_MATERIAL_SPEC.variants.filter((variant) => scmNameSeparator(variant.language) === "\u060c ").map((variant) => variant.language), ["ar", "fa"])
    assert.equal(scmNameSeparator("he"), ", ")
    assert.deepEqual(SCM_MATERIAL_SPEC.variants.filter((variant) => scmNameSeparator(variant.language) === "、").map((variant) => variant.language), ["zh", "ja"])
    assert.equal(scmNameSeparator("de"), ", ")
    assert.deepEqual(["fr", "es", "it", "pt", "el"].map((language) => scmExamplesOf(scmMaterialOfLanguage(language)).map((example) => example.de)), [["pomme", "clé"], ["manzana", "llave"], ["mela", "chiave"], ["maçã", "chave"], ["μήλο", "κλειδί"]])
    // the German material stays as it was (its examples outside the material object)
    assert.equal(scmMaterialOfLanguage("de"), SCM_MATERIAL)
    assert.equal(SCM_MATERIAL.examples, undefined)
    assert.equal(scmExamplesOf(SCM_MATERIAL), SCM_EXAMPLES)
    assert.deepEqual(Object.keys(SCM_MATERIAL), ["version", "objects", "slots"])
})

test("a page in en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he or hu gets its own names and version; de and de-AT get the German names", () => {
    for (const [locale, language, version] of FURTHER_LANGUAGES) {
        const resolved = resolveMaterial(SCM_MATERIAL_SPEC, locale)
        assert.deepEqual([resolved.materialLanguage, resolved.version, resolved.isFallback], [language, version, false], locale)
        assert.deepEqual(indexedMaterialLanguage("schema_scene_memory", locale), { materialLanguage: language, isFallback: false }, locale)
        assert.equal(summaryMaterialLanguage("schema_scene_memory", locale), language, locale)
    }
    for (const locale of ["de", "de-AT"]) {
        const resolved = resolveMaterial(SCM_MATERIAL_SPEC, locale)
        assert.equal(resolved.material, SCM_MATERIAL, locale)
        assert.deepEqual([resolved.materialLanguage, resolved.version, resolved.isFallback], ["de", "scm-de-own-v1", false], locale)
    }
    // batch 11: en and en-US get the English names without the notice (until then the German names with it)
    assert.deepEqual([resolveMaterial(SCM_MATERIAL_SPEC, "en-US").materialLanguage, resolveMaterial(SCM_MATERIAL_SPEC, "en-US").isFallback], ["en", false])
    assert.equal(materialNoticeFor("schema_scene_memory", "en"), null)
    assert.equal(materialNoticeFor("schema_scene_memory", "de"), null)
    assert.deepEqual(materialLanguagesOf("schema_scene_memory"), ["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"])
    for (const variant of SCM_MATERIAL_SPEC.variants) {
        assert.equal(scmMaterialOfVersion(variant.version), variant.material)
        assert.equal(scmMaterialLanguageOfVersion(variant.version), variant.language)
        assert.equal(isScmMaterialVersion(variant.version), true)
    }
    // an unknown version (until batch 11 the tests used "scm-en-own-v1") reads the German names
    for (const value of [undefined, null, "", "scm-en-own-v9", 2]) {
        assert.equal(scmMaterialOfVersion(value), SCM_MATERIAL)
        assert.equal(scmMaterialLanguageOfVersion(value), "de")
        assert.equal(isScmMaterialVersion(value), false)
    }
})

test("a run in a further language: the same test order and scoring by ids, its own names, its version; the per-object values under its own names", () => {
    const german = run(seenCounts({ faTypical: 2, faUnusual: 1, hitTypical: 3, hitUnusual: 4 }))
    const germanSummary = summaryOf(german)
    for (const [, language, version] of FURTHER_LANGUAGES) {
        const material = scmMaterialOfLanguage(language)
        // the same seed draws the same order; the names follow the material
        const form = buildScmTestForm("A", seededRandom(7), material)
        const germanForm = buildScmTestForm("A", seededRandom(7))
        assert.deepEqual(form.map((item) => [item.objectId, item.category, item.present]), germanForm.map((item) => [item.objectId, item.category, item.present]))
        assert.deepEqual(form.map((item) => item.name), form.map((item) => scmNameOf(material.objects.find((object) => object.id === item.objectId)!)))
        const summary = summaryOf(inVersion(german, version))
        assert.equal(summary.materialVersion, version)
        for (const key of ["faDiff", "faTypicalPct", "faUnusualPct", "hitTypicalPct", "hitUnusualPct", "testLog", "mainComparison", "fourCells"]) assert.deepEqual(summary[key], germanSummary[key], `${language}: ${key}`)
        const values = scmObjectValues(summary)
        assert.equal(values.length, 16)
        assert.ok(values.every((entry) => entry.itemId.startsWith(`${language}:`)), language)
        // the resolution names the run's own objects
        const resolution = buildScmResolution(summary as unknown as ScmSummary)
        assert.equal(resolution.rows.find((row) => row.objectId === "T3")?.name, scmNameOf(material.objects[2]))
    }
    assert.equal(buildScmResolution(summaryOf(inVersion(german, "scm-it-own-v1")) as unknown as ScmSummary).rows.find((row) => row.objectId === "U7")?.name, "paletta da giardino")
    // a German run keeps its ids and names
    assert.ok(scmObjectValues(germanSummary).every((entry) => /^[TU][1-8]$/.test(entry.itemId)))
    assert.equal(buildScmResolution(germanSummary as unknown as ScmSummary).rows.find((row) => row.objectId === "T3")?.name, "Tastatur")
})

test("presenter with further languages: the figures pool the runs, the table per object keeps each language's names apart, the runs per version and the mixed note appear only then", () => {
    const people = (version: string, count: number, from = 1) => Array.from({ length: count }, (_, index) => summaryOf(inVersion(run(seenCounts({ faTypical: 2, faUnusual: 1 }), index % 2 === 0 ? A_LEFT : { sceneForm: "B", seenSide: "right" }, {}, from + index), version)))
    const presenterOf = (summaries: Array<Record<string, unknown>>) => buildInstructorPresenterData("schema_scene_memory", summaries) as InstructorPresenterSnapshot
    const row = (presenter: InstructorPresenterSnapshot, id: string) => presenter.methods?.rows.find((item) => item.id === id)
    // a German class, with runs stored from English pages before batch 11 (the German names by their version): nothing new
    const germanOnly = presenterOf([...people("scm-de-own-v1", 2), ...people("scm-de-own-v1", 2, 3).map((summary) => ({ ...summary, uiLanguage: "en" }))])
    assert.equal(germanOnly.itemOverview?.rows.length, 16)
    assert.ok(germanOnly.itemOverview?.rows.every((item) => /^[TU][1-8]$/.test(item.id) && item.lang === "de"))
    for (const id of ["runsDe", "runsEn", "runsFr", "runsEs", "runsIt", "runsPt", "runsEl", "runsPl", "runsTr", "runsZh", "runsJa", "runsAr", "runsFa", "runsHe", "runsHu"]) assert.equal(row(germanOnly, id), undefined, id)
    assert.deepEqual(germanOnly.methods?.warnings, [])
    assert.equal("panelData" in germanOnly, false)
    // an English class (batch 11): the English rows under "en:", its own row, no note; with a stored German run: both and the note
    const english = presenterOf(people("scm-en-own-v1", 4))
    assert.equal(english.itemOverview?.rows.length, 16)
    assert.ok(english.itemOverview?.rows.every((item) => item.id.startsWith("en:") && item.lang === "en"))
    assert.equal(english.itemOverview?.rows.find((item) => item.id === "en:U7")?.label, "garden trowel")
    assert.equal(row(english, "runsEn")?.amount, 4)
    assert.equal(row(english, "runsEn")?.label, "Runs with the English object names (scm-en-own-v1)")
    assert.equal(row(english, "runsDe"), undefined)
    assert.deepEqual(english.methods?.warnings, [])
    const englishWithStored = presenterOf([...people("scm-en-own-v1", 2), { ...people("scm-de-own-v1", 1, 3)[0], uiLanguage: "en" }])
    assert.deepEqual([row(englishWithStored, "runsDe")?.amount, row(englishWithStored, "runsEn")?.amount], [1, 2])
    assert.deepEqual(englishWithStored.methods?.warnings.map((warning) => warning.key), ["pages.instructorSession.results.presenter.methodsWarnings.schema_scene_memory_mixedLanguages"])
    assert.equal(englishWithStored.itemOverview?.rows.length, 32)
    // an Italian class: only the Italian rows (no empty German rows before them)
    const italian = presenterOf(people("scm-it-own-v1", 4))
    assert.equal(italian.hero.metric?.count, 4)
    assert.equal(italian.hero.metric?.mean, 25)
    const itRows = italian.itemOverview?.rows.filter((item) => item.id.startsWith("it:")) ?? []
    assert.equal(itRows.length, 16)
    assert.equal(itRows.find((item) => item.id === "it:T3")?.label, "tastiera")
    assert.ok(itRows.every((item) => item.lang === "it"))
    assert.equal((itRows.find((item) => item.id === "it:T1")?.cells ?? []).reduce((sum, cell) => sum + (cell?.count ?? 0), 0), 4)
    assert.equal(italian.itemOverview?.rows.length, 16)
    assert.equal(italian.itemOverview?.rows.some((item) => /^[TU][1-8]$/.test(item.id)), false)
    assert.equal(row(italian, "runsIt")?.amount, 4)
    assert.equal(row(italian, "runsDe"), undefined)
    assert.deepEqual(italian.methods?.warnings, [])
    // a Greek class (December 2026): its sixteen rows under "el:", its own row, no note
    const greek = presenterOf(people("scm-el-own-v1", 2))
    assert.equal(greek.itemOverview?.rows.length, 16)
    assert.ok(greek.itemOverview?.rows.every((item) => item.id.startsWith("el:") && item.lang === "el"))
    assert.equal(greek.itemOverview?.rows.find((item) => item.id === "el:T3")?.label, "πληκτρολόγιο")
    assert.equal(row(greek, "runsEl")?.amount, 2)
    assert.equal(row(greek, "runsEl")?.label, "Runs with the Greek object names (scm-el-own-v1)")
    assert.deepEqual(greek.methods?.warnings, [])
    // a class in each language of the same month and of the next (ar, fa, he, hu): its own sixteen rows and lang tag, its own row, no note
    for (const [language, tag, version, id, label] of [
        ["pl", "pl", "scm-pl-own-v1", "runsPl", "Runs with the Polish object names (scm-pl-own-v1)"],
        ["tr", "tr", "scm-tr-own-v1", "runsTr", "Runs with the Turkish object names (scm-tr-own-v1)"],
        ["zh", "zh-CN", "scm-zh-own-v1", "runsZh", "Runs with the Chinese object names (scm-zh-own-v1)"],
        ["ja", "ja", "scm-ja-own-v1", "runsJa", "Runs with the Japanese object names (scm-ja-own-v1)"],
        ["ar", "ar", "scm-ar-own-v1", "runsAr", "Runs with the Arabic object names (scm-ar-own-v1)"],
        ["fa", "fa", "scm-fa-own-v1", "runsFa", "Runs with the Persian object names (scm-fa-own-v1)"],
        ["he", "he", "scm-he-own-v1", "runsHe", "Runs with the Hebrew object names (scm-he-own-v1)"],
        ["hu", "hu", "scm-hu-own-v1", "runsHu", "Runs with the Hungarian object names (scm-hu-own-v1)"]
    ]) {
        const own = presenterOf(people(version, 2))
        assert.deepEqual(own.itemOverview?.rows.map((item) => item.label), scmMaterialOfLanguage(language).objects.map(scmNameOf), language)
        assert.ok(own.itemOverview?.rows.every((item) => item.id.startsWith(`${language}:`) && item.lang === tag), language)
        assert.equal(row(own, id)?.amount, 2, language)
        assert.equal(row(own, id)?.label, label)
        assert.deepEqual(own.methods?.warnings, [], language)
    }
    // a mixed class
    const mixed = presenterOf([...people("scm-de-own-v1", 2), ...people("scm-fr-own-v1", 2, 3), ...people("scm-pt-BR-own-v1", 1, 5)])
    assert.equal(mixed.hero.metric?.count, 5)
    assert.deepEqual([row(mixed, "runsDe")?.amount, row(mixed, "runsFr")?.amount, row(mixed, "runsPt")?.amount, row(mixed, "runsEs"), row(mixed, "runsIt")], [2, 2, 1, undefined, undefined])
    assert.deepEqual(mixed.methods?.warnings.map((warning) => warning.key), ["pages.instructorSession.results.presenter.methodsWarnings.schema_scene_memory_mixedLanguages"])
    assert.equal("panelData" in mixed, false)
    const total = (id: string) => (mixed.itemOverview?.rows.find((item) => item.id === id)?.cells ?? []).reduce((sum, cell) => sum + (cell?.count ?? 0), 0)
    assert.deepEqual([total("T1"), total("fr:T1"), total("pt:T1"), total("es:T1")], [2, 2, 1, 0])
    assert.equal(mixed.itemOverview?.rows.some((item) => item.id.startsWith("es:")), false)
    // the HTML lang of the Brazilian names; the languages of the class only, 16 rows each
    assert.equal(mixed.itemOverview?.rows.find((item) => item.id === "pt:T1")?.lang, "pt-BR")
    assert.deepEqual([...new Set(mixed.itemOverview?.rows.map((item) => item.lang))], ["de", "fr", "pt-BR"])
    assert.equal(mixed.itemOverview?.rows.length, 48)
    // the new labels and the note exist in both catalogs
    const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8")) as Record<string, unknown>
    const lookup = (messages: Record<string, unknown>, key: string) => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    for (const messages of [read("en"), read("de")]) {
        for (const id of ["De", "En", "Fr", "Es", "It", "Pt", "El", "Pl", "Tr", "Zh", "Ja", "Ar", "Fa", "He", "Hu"]) assert.equal(typeof lookup(messages, `pages.instructorSession.results.presenter.labels.scmRuns${id}`), "string", id)
        assert.equal(typeof lookup(messages, "pages.instructorSession.results.presenter.methodsWarnings.schema_scene_memory_mixedLanguages"), "string")
    }
})

test("presenter: a German class keeps its sixteen objects, an empty object included, exactly as before", () => {
    // T1 without an answer in every run (a timeout): its row stays, empty, between the filled ones
    const people = [1, 2, 3, 4].map((seed) => summaryOf(run((item) => (item.objectId === "T1" ? "timeout" : item.present ? "seen" : "notSeen"), seed % 2 === 0 ? A_LEFT : { sceneForm: "B", seenSide: "right" }, {}, seed)))
    const overview = (buildInstructorPresenterData("schema_scene_memory", people) as InstructorPresenterSnapshot).itemOverview!
    assert.equal(overview.rows.length, 16)
    assert.ok(overview.rows.every((item) => /^[TU][1-8]$/.test(item.id) && item.lang === "de"))
    assert.ok(overview.rows.find((item) => item.id === "T1")!.cells.every((cell) => cell === null))
    assert.ok(overview.rows.filter((item) => item.id !== "T1").every((item) => item.cells.some((cell) => cell !== null)))
    assert.equal(overview.hiddenRows, undefined)
    // the same keys as before v0.23 (the group chooses rows, it is not part of a row)
    for (const item of overview.rows) assert.deepEqual(Object.keys(item), ["id", "label", "lang", "tag", "tagKey", "cells"], item.id)
})

test("an unknown material version stands in no row (as DRM and the truth effect); a run without a version is German", () => {
    const german = summaryOf(run(seenCounts({ faTypical: 2, faUnusual: 1 })))
    for (const variant of SCM_MATERIAL_SPEC.variants) assert.equal(scmRunMaterialLanguage({ materialVersion: variant.version }), variant.language)
    assert.equal(scmRunMaterialLanguage({}), "de")
    assert.equal(scmRunMaterialLanguage({ materialVersion: null }), "de")
    for (const value of ["", "scm-en-own-v9", "scm-fr-own-v9", 2]) assert.equal(scmRunMaterialLanguage({ materialVersion: value }), null, String(value))
    // the per-object values: a run without a version under the German names, an unknown version under none
    assert.deepEqual(scmObjectValues({ ...german, materialVersion: undefined }), scmObjectValues(german))
    assert.deepEqual(scmObjectValues({ ...german, materialVersion: "scm-fr-own-v9" }), [])
    // the result page keeps the German names for such a run (the material, not a row of the class)
    assert.equal(scmMaterialLanguageOfVersion("scm-fr-own-v9"), "de")
    // a German class with one run of an unknown version: its answers in no row, no rows per version, no note
    const people = (version: string, count: number) => Array.from({ length: count }, (_, index) => summaryOf(inVersion(run(seenCounts({ faTypical: 2, faUnusual: 1 }), index % 2 === 0 ? A_LEFT : { sceneForm: "B", seenSide: "right" }, {}, index + 1), version)))
    const presenterOf = (summaries: Array<Record<string, unknown>>) => buildInstructorPresenterData("schema_scene_memory", summaries) as InstructorPresenterSnapshot
    const row = (presenter: InstructorPresenterSnapshot, id: string) => presenter.methods?.rows.find((item) => item.id === id)
    const total = (presenter: InstructorPresenterSnapshot, id: string) => (presenter.itemOverview?.rows.find((item) => item.id === id)?.cells ?? []).reduce((sum, cell) => sum + (cell?.count ?? 0), 0)
    const withUnknown = presenterOf([...people("scm-de-own-v1", 2), { ...people("scm-de-own-v1", 1)[0], materialVersion: "scm-xx-own-v1" }])
    assert.equal(withUnknown.hero.metric?.count, 3)
    assert.equal(withUnknown.itemOverview?.rows.length, 16)
    assert.equal(total(withUnknown, "T1"), 2)
    for (const id of ["runsDe", "runsEn", "runsFr", "runsEs", "runsIt", "runsPt", "runsEl", "runsPl", "runsTr", "runsZh", "runsJa", "runsAr", "runsFa", "runsHe", "runsHu"]) assert.equal(row(withUnknown, id), undefined, id)
    assert.deepEqual(withUnknown.methods?.warnings, [])
    // an Italian class with one run of an unknown version: the Italian row counts the Italian runs only, no note
    const italianWithUnknown = presenterOf([...people("scm-it-own-v1", 2), { ...people("scm-it-own-v1", 1)[0], materialVersion: "scm-it-own-v9" }])
    assert.equal(row(italianWithUnknown, "runsIt")?.amount, 2)
    assert.equal(row(italianWithUnknown, "runsDe"), undefined)
    assert.deepEqual(italianWithUnknown.methods?.warnings, [])
    assert.equal(total(italianWithUnknown, "it:T1"), 2)
})

test("the runtime copy of every locale leaves the object names of every material language as they are", () => {
    for (const variant of SCM_MATERIAL_SPEC.variants) {
        for (const locale of RUNTIME_COPY_LOCALES) {
            for (const section of ["instructions", "runner", "summary"] as const) {
                const table = getRuntimeReplacementTable(locale, "schema_scene_memory", section)
                for (const name of allScmStimulusStrings(variant.material)) assert.equal(applyRuntimeReplacements(name, table), name, `${variant.language} on ${locale}/${section}: ${name}`)
            }
        }
    }
})

test("simulate class keeps the seed's material: a Spanish seed gives runs with the Spanish version; an English page without a version the English names", () => {
    const seed = summaryOf(inVersion(run(() => "notSeen"), "scm-es-own-v1"))
    const spanish = reconcileSimulatedSchemaSceneSummary({ sceneForm: "B", seenSide: "left" }, seed, seededRandom(9))
    assert.equal(spanish.materialVersion, "scm-es-own-v1")
    assert.equal(reconcileSimulatedSchemaSceneSummary({ sceneForm: "B", seenSide: "left" }, { uiLanguage: "pt-BR" }, seededRandom(9)).materialVersion, "scm-pt-BR-own-v1")
    // batch 11: a seed without a version on an English page now takes the English names (until then the German ones)
    assert.equal(reconcileSimulatedSchemaSceneSummary({ sceneForm: "B", seenSide: "left" }, { uiLanguage: "en" }, seededRandom(9)).materialVersion, "scm-en-own-v1")
    // a seed stored from an English page with the German names keeps them by its version
    assert.equal(reconcileSimulatedSchemaSceneSummary({ sceneForm: "B", seenSide: "left" }, { uiLanguage: "en", materialVersion: "scm-de-own-v1" }, seededRandom(9)).materialVersion, "scm-de-own-v1")
    assert.equal(reconcileSimulatedSchemaSceneSummary({ sceneForm: "B", seenSide: "left" }, { uiLanguage: "de" }, seededRandom(9)).materialVersion, "scm-de-own-v1")
})
