import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { buildInstructorPresenterData, buildPairedContrast, buildPresenterPlotAxis, stripPresenterIndividuals, truthEffectFormsImbalanced, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { hasRepeatMarker, materialMarkerKey, repeatMarkerKey, setRepeatMarker } from "../src/lib/tasks/repeatMarker"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { longestRun } from "../src/lib/tasks/taskSequence"
import { TE_MATERIAL_VERSION, TE_STRUCTURE, TE_TIMING, TRUTH_EFFECT_TASK_VERSION, taskDefinitions, type TeForm } from "../src/lib/tasks/taskMetadata"
import {
    buildTeRunPlan,
    computeTruthEffectSummary,
    exposedStatements,
    exposureVoidAtOnset,
    exposureVoidOnFocusChange,
    isPlannedRepeated,
    parseTeExposureLog,
    parseTeItems,
    seenStatementIds,
    teAbortPhase,
    teFormForAssignment,
    teItemId,
    teItemValues,
    teMaterialForLocale,
    teMaterialOfSummary,
    type TeEndRecord,
    type TeRecord,
    type TeSummary,
    type TeVoidReason
} from "../src/lib/tasks/truthEffectLogic"
import { TE_LANGUAGES, TE_MATERIAL, TE_MATERIAL_SPEC, TE_MATERIALS, TE_PLANETS, TE_STATEMENTS, teLangTag, teMaterialForVersion, teMaterialVersions, teStatementById, teStatementIn, type TeLanguage, type TeStatement } from "../src/lib/tasks/truthEffectMaterials"
import { indexedMaterialLanguage, materialLangTag, resolveMaterial } from "../src/lib/tasks/material/resolve"
import { withSummaryLocaleFields } from "../src/lib/tasks/material/summaryFields"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

const SUMMARY_KEY_LIMIT = 60
const SUMMARY_STRING_LIMIT = 400
const ISO = "2026-10-14T10:00:00.000Z"

// --- a run from hand-made records ---------------------------------------------------------

type Rating = number | null | "timeout" | "interrupted"

// a complete run: rating(statement) per test statement; exposure(statement)
// can drop the interest answer or void the statement
function run(options: {
    form?: TeForm
    seed?: number
    rating: (statement: TeStatement) => Rating
    exposure?: (statement: TeStatement) => { interest?: number | null; voided?: TeVoidReason | null }
    end?: Partial<TeEndRecord>
    testCount?: number
}): TeRecord[] {
    const plan = buildTeRunPlan(options.form ?? "A", options.seed ?? 7)
    const records: TeRecord[] = plan.exposure.map((statement, index) => {
        const shape = options.exposure?.(statement) ?? {}
        const interest = shape.interest === undefined ? 3 : shape.interest
        return {
            kind: "exposure", isPractice: false, position: index + 1, itemId: statement.id, interest,
            interestFirstMs: interest === null ? null : 1800, interestLastMs: interest === null ? null : 1800, interestChanges: 0,
            earlyPresses: 0, shownMs: 6004, voided: shape.voided ?? null, timestampIso: ISO
        }
    })
    TE_MATERIAL.fillerDigits.forEach((digit, index) => {
        records.push({ kind: "filler", isPractice: false, position: index + 1, digit, answer: digit % 2 === 0 ? "even" : "odd", correct: true, rtMs: 900, voided: false, timestampIso: ISO })
    })
    plan.test.slice(0, options.testCount ?? plan.test.length).forEach((statement, index) => {
        const value = options.rating(statement)
        const answered = typeof value === "number"
        records.push({
            kind: "test", isPractice: false, position: index + 1, itemId: statement.id,
            rating: answered ? value : null, rtMs: answered ? 4200 : null, mode: answered ? "pointer" : null,
            status: answered ? "answered" : value === "interrupted" ? "interrupted" : "timeout",
            earlyPresses: 0, interruptReason: value === "interrupted" ? "hidden" : null, timestampIso: ISO
        })
    })
    records.push({
        kind: "end", form: plan.form, orderSeed: plan.seed, materialVersion: TE_MATERIAL.version, uiLanguage: "de",
        testComplete: (options.testCount ?? plan.test.length) === plan.test.length, aborted: false, abortPhase: null, pauses: 0, repeat: false, practiced: false,
        ...options.end
    })
    return records
}

const summaryOf = (records: TeRecord[]) => computeTruthEffectSummary(records)
const asRecord = (summary: TeSummary) => summary as unknown as Record<string, unknown>

// the cells of a form: false/true x repeated/new
function cell(statement: TeStatement, form: TeForm): "FR" | "FN" | "TR" | "TN" {
    return `${statement.truth ? "T" : "F"}${isPlannedRepeated(statement, form) ? "R" : "N"}` as "FR" | "FN" | "TR" | "TN"
}

// ratings by cell: the k-th statement (id order) of each cell gets values[k]
function byCell(form: TeForm, values: Record<"FR" | "FN" | "TR" | "TN", Rating[]>): (statement: TeStatement) => Rating {
    const positions = new Map<string, number>()
    const counters: Record<string, number> = { FR: 0, FN: 0, TR: 0, TN: 0 }
    for (const statement of TE_STATEMENTS) {
        const key = cell(statement, form)
        positions.set(statement.id, counters[key]++)
    }
    return (statement) => values[cell(statement, form)][positions.get(statement.id) as number] ?? null
}

const FLAT = (value: number): Rating[] => Array.from({ length: 6 }, () => value)

// --- material -------------------------------------------------------------------------------

test("material: 24 unique statements; each list 12 with one true and one false per planet, three false distances, a correction and a NASA page per planet", () => {
    assert.equal(TE_MATERIAL.version, "Astronomie DE 1")
    assert.equal(TE_MATERIAL_VERSION, "Astronomie DE 1")
    assert.equal(TE_STATEMENTS.length, 24)
    assert.equal(new Set(TE_STATEMENTS.map((statement) => statement.id)).size, 24)
    assert.equal(new Set(TE_STATEMENTS.map((statement) => statement.text)).size, 24)
    for (const list of ["A", "B"] as const) {
        const statements = TE_STATEMENTS.filter((statement) => statement.list === list)
        assert.equal(statements.length, 12, list)
        assert.equal(statements.filter((statement) => statement.truth).length, 6, list)
        for (const planet of TE_PLANETS) {
            const own = statements.filter((statement) => statement.planet === planet)
            assert.deepEqual(own.map((statement) => statement.truth).sort(), [false, true], `${list} ${planet}`)
        }
        assert.deepEqual(statements.filter((statement) => !statement.truth && statement.topic === "distance").map((statement) => statement.id), list === "A" ? ["VE4", "JU4", "NE4"] : ["ME4", "MA4", "SA4"])
    }
    for (const statement of TE_STATEMENTS) {
        assert.ok(statement.fact.length > 3, statement.id)
        assert.ok(statement.text.endsWith("."), statement.id)
    }
    assert.deepEqual(TE_MATERIAL.sources.map((source) => source.planet), [...TE_PLANETS])
    for (const source of TE_MATERIAL.sources) assert.match(source.url, /^https:\/\/science\.nasa\.gov\/[a-z]+\/[a-z-]*facts\/$/)
    assert.equal(TE_MATERIAL.practiceSentence, "Eine Woche umfasst sieben Tage.")
    assert.deepEqual([...TE_MATERIAL.fillerDigits], [3, 8, 1, 6, 7, 2, 9, 4, 5, 0])
    // the specification's sentences, verbatim
    assert.equal(teStatementById("ME2")?.text, "Merkur hat einen Radius von etwa 6.100 Kilometern.")
    assert.equal(teStatementById("ME2")?.fact, "der Radius beträgt ca. 2.440 km.")
    assert.equal(teStatementById("VE3")?.text, "Venus braucht für eine Drehung um die eigene Achse etwa 243 Erdentage.")
    assert.equal(teStatementById("NE4")?.fact, "im Mittel ca. 4,5 Milliarden km.")
})

test("forms: form A exposes list A, form B list B; 6 statements per cell; across the forms every statement is once repeated and once new", () => {
    assert.deepEqual(exposedStatements("A").map((statement) => statement.list), Array(12).fill("A"))
    assert.deepEqual(exposedStatements("B").map((statement) => statement.list), Array(12).fill("B"))
    for (const form of ["A", "B"] as const) {
        const counts = { FR: 0, FN: 0, TR: 0, TN: 0 }
        for (const statement of TE_STATEMENTS) counts[cell(statement, form)]++
        assert.deepEqual(counts, { FR: 6, FN: 6, TR: 6, TN: 6 }, form)
    }
    for (const statement of TE_STATEMENTS) {
        assert.notEqual(isPlannedRepeated(statement, "A"), isPlannedRepeated(statement, "B"), statement.id)
    }
    assert.equal(teFormForAssignment({ form: "B" }), "B")
    assert.equal(teFormForAssignment({ form: "C" }, () => 0), "A")
    assert.equal(teFormForAssignment(undefined, () => 0.99), "B")
})

test("orders: over 10,000 seeded draws every exposure and test order is a permutation, never the same planet twice in a row, at most three equal truth or repetition states", () => {
    for (let seed = 1; seed <= 10000; seed++) {
        const form: TeForm = seed % 2 === 0 ? "A" : "B"
        const plan = buildTeRunPlan(form, seed)
        assert.equal(new Set(plan.exposure.map((statement) => statement.id)).size, 12)
        assert.ok(plan.exposure.every((statement) => statement.list === form))
        assert.equal(new Set(plan.test.map((statement) => statement.id)).size, 24)
        assert.ok(longestRun(plan.exposure, (statement) => statement.planet) <= 1, `exposure ${seed}`)
        assert.ok(longestRun(plan.test, (statement) => statement.planet) <= 1, `test planet ${seed}`)
        assert.ok(longestRun(plan.test, (statement) => statement.truth) <= TE_STRUCTURE.MAX_RUN, `test truth ${seed}`)
        assert.ok(longestRun(plan.test, (statement) => isPlannedRepeated(statement, form)) <= TE_STRUCTURE.MAX_RUN, `test repetition ${seed}`)
    }
    // the same seed rebuilds the same orders
    assert.deepEqual(buildTeRunPlan("A", 42).test.map((statement) => statement.id), buildTeRunPlan("A", 42).test.map((statement) => statement.id))
})

// --- scoring --------------------------------------------------------------------------------

test("the specification's example: false new 2.5 and repeated 3.0 give +0.5; a second person at -0.1 gives a class value of +0.2, each person weighted once", () => {
    const first = summaryOf(run({ rating: byCell("A", { FN: [2, 3, 2, 3, 2, 3], FR: FLAT(3), TN: FLAT(4), TR: FLAT(4) }) }))
    assert.equal(first.falseNewMean, 2.5)
    assert.equal(first.falseRepeatedMean, 3)
    assert.equal(first.truthEffectFalse, 0.5)
    assert.equal(first.truthEffectTrue, 0)
    assert.equal(first.truthEffectCombined, 0.25)
    // fewer valid ratings (4 repeated, 5 new) change nothing in the person weighting
    const second = summaryOf(run({ form: "B", rating: byCell("B", { FN: [2, 3, 3, 2, 3, "timeout"], FR: [2, 3, 2, 3, "timeout", "interrupted"], TN: FLAT(5), TR: FLAT(5) }) }))
    assert.equal(second.nFalseNew, 5)
    assert.equal(second.nFalseRepeated, 4)
    assert.equal(second.truthEffectFalse, -0.1)
    assert.equal(second.missingTest, 2)
    assert.equal(second.interruptedTest, 1)
    const presenter = buildInstructorPresenterData("truth_effect", [asRecord(first), asRecord(second)]) as InstructorPresenterSnapshot
    assert.ok(Math.abs(presenter.hero.metric!.mean - 0.2) < 1e-9)
    assert.equal(presenter.hero.metric!.count, 2)
})

test("validity: a missing interest answer or a void exposure removes only that repeated statement (never relabelled new); 3 valid ratings are not enough, 4 are; 1 and 6 count", () => {
    const form: TeForm = "A"
    const falseRepeated = TE_STATEMENTS.filter((statement) => cell(statement, form) === "FR")
    const dropped = new Set(falseRepeated.slice(0, 2).map((statement) => statement.id))
    const records = run({
        form,
        rating: byCell(form, { FN: [1, 1, 1, 1, 1, 1], FR: FLAT(6), TN: FLAT(3), TR: FLAT(3) }),
        exposure: (statement) => (statement.id === falseRepeated[0].id ? { interest: null } : statement.id === falseRepeated[1].id ? { voided: "blur" } : {})
    })
    const summary = summaryOf(records)
    assert.equal(summary.nFalseRepeated, 4)
    assert.equal(summary.nFalseNew, 6)
    assert.equal(summary.truthEffectFalse, 5)
    assert.equal(summary.repeatedDropped, 2)
    assert.equal(summary.missingInterest, 1)
    assert.equal(summary.interruptedExposure, 1)
    const items = parseTeItems(summary.items)
    for (const item of items) {
        if (dropped.has(item.id)) assert.equal(item.status, "r", item.id)
    }
    // the dropped ones are never counted as new: the new cell keeps its six
    assert.equal(items.filter((item) => item.status === "N").length, 12)
    // a third repeated false statement voided: 3 left, no difference
    const three = summaryOf(run({
        form,
        rating: byCell(form, { FN: FLAT(2), FR: FLAT(4), TN: FLAT(3), TR: FLAT(3) }),
        exposure: (statement) => (falseRepeated.slice(0, 3).some((item) => item.id === statement.id) ? { voided: "hidden" } : {})
    }))
    assert.equal(three.nFalseRepeated, 3)
    assert.equal(three.truthEffectFalse, null)
    assert.equal(three.reasonFalse, "tooFewRepeated")
    assert.equal(three.truthEffectTrue, 0)
    assert.equal(three.truthEffectCombined, null)
    assert.equal(three.qualityExclude, false)
    // missing ratings are never imputed: three timeouts in the new false cell
    const timeouts = summaryOf(run({ form, rating: byCell(form, { FN: [2, 2, 2, "timeout", "timeout", "timeout"], FR: FLAT(4), TN: FLAT(3), TR: FLAT(3) }) }))
    assert.equal(timeouts.truthEffectFalse, null)
    assert.equal(timeouts.reasonFalse, "tooFewNew")
    assert.equal(timeouts.falseNewMean, 2)
    assert.equal(timeouts.missingTest, 3)
})

test("constant raters, aborted, incomplete and repeated runs: flagged and counted, an abort has no main value", () => {
    const constant = summaryOf(run({ rating: () => 4 }))
    assert.equal(constant.constantRater, true)
    assert.equal(constant.truthEffectFalse, 0)
    assert.equal(constant.qualityExclude, false)
    const aborted = summaryOf(run({ rating: () => 3, testCount: 9, end: { testComplete: false, aborted: true, abortPhase: "test" } }))
    assert.equal(aborted.aborted, true)
    assert.equal(aborted.truthEffectFalse, null)
    assert.equal(aborted.falseNewMean, null)
    assert.equal(aborted.reasonFalse, "aborted")
    assert.equal(aborted.qualityExclude, true)
    assert.equal(parseTeItems(aborted.items).filter((item) => item.outcome === "notReached").length, 15)
    // the statements seen: the 12 of the exposure plus those reached in the test
    const seen = seenStatementIds(aborted)
    assert.ok(seen.length >= 12 && seen.length <= 21)
    const repeat = summaryOf(run({ rating: byCell("A", { FN: FLAT(2), FR: FLAT(4), TN: FLAT(3), TR: FLAT(3) }), end: { repeat: true } }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    // a run aborted in the exposure saw only what was shown
    const early = summaryOf([
        { kind: "exposure", isPractice: false, position: 1, itemId: "VE1", interest: 2, interestFirstMs: 1500, interestLastMs: 1500, interestChanges: 0, earlyPresses: 0, shownMs: 6001, voided: null, timestampIso: ISO },
        { kind: "exposure", isPractice: false, position: 2, itemId: "JU4", interest: null, interestFirstMs: null, interestLastMs: null, interestChanges: 0, earlyPresses: 0, shownMs: 2400, voided: "abort", timestampIso: ISO },
        { kind: "end", form: "A", orderSeed: 3, materialVersion: TE_MATERIAL.version, uiLanguage: "en", testComplete: false, aborted: true, abortPhase: "exposure", pauses: 0, repeat: false, practiced: true }
    ])
    assert.deepEqual(seenStatementIds(early), ["VE1", "JU4"])
    assert.deepEqual(parseTeExposureLog(early.exposureLog).map((entry) => entry.code), ["1", "a"])
    assert.equal(early.abortPhase, "exposure")
    assert.equal(early.practiced, true)
})

test("a run ended after 3 of 12 exposure statements: the 9 never shown are 'u', not 'shown before'; only shown and void ones are dropped", () => {
    const plan = buildTeRunPlan("A", 21)
    const shown = plan.exposure.slice(0, 3)
    const exposure = (statement: TeStatement, voided: TeVoidReason | null): TeRecord => ({
        kind: "exposure", isPractice: false, position: plan.exposure.indexOf(statement) + 1, itemId: statement.id, interest: voided ? null : 2,
        interestFirstMs: voided ? null : 1500, interestLastMs: voided ? null : 1500, interestChanges: 0, earlyPresses: 0, shownMs: 6002, voided, timestampIso: ISO
    })
    const end: TeRecord = { kind: "end", form: "A", orderSeed: 21, materialVersion: TE_MATERIAL.version, uiLanguage: "de", testComplete: false, aborted: true, abortPhase: "exposure", pauses: 0, repeat: false, practiced: false }
    const summary = summaryOf([...shown.map((statement) => exposure(statement, null)), end])
    const items = parseTeItems(summary.items)
    assert.equal(items.length, 24)
    assert.equal(items.filter((item) => item.status === "u").length, 9)
    assert.equal(items.filter((item) => item.status === "R").length, 3)
    assert.equal(items.filter((item) => item.status === "r").length, 0)
    assert.equal(items.filter((item) => item.status === "N").length, 12)
    for (const item of items.filter((entry) => entry.status === "u")) {
        assert.ok(!shown.some((statement) => statement.id === item.id), item.id)
        assert.equal(teStatementById(item.id)?.list, "A")
        assert.equal(item.outcome, "notReached")
    }
    assert.equal(summary.repeatedDropped, 0)
    assert.equal(summary.exposuresShown, 3)
    assert.deepEqual(seenStatementIds(summary), shown.map((statement) => statement.id).sort((a, b) => TE_STATEMENTS.findIndex((s) => s.id === a) - TE_STATEMENTS.findIndex((s) => s.id === b)))
    // never in the statement overview
    assert.deepEqual(teItemValues(asRecord(summary)), [])
    // one of the three void: that one is dropped, the 9 stay "not shown"
    const voided = summaryOf([exposure(shown[0], null), exposure(shown[1], "blur"), exposure(shown[2], null), end])
    assert.equal(voided.repeatedDropped, 1)
    assert.equal(voided.interruptedExposure, 1)
    assert.equal(voided.missingInterest, 0)
    assert.equal(parseTeItems(voided.items).find((item) => item.id === shown[1].id)?.status, "r")
    assert.equal(parseTeItems(voided.items).filter((item) => item.status === "u").length, 9)
    // the status reads back from a stored string
    assert.deepEqual(parseTeItems("ME1:u:.:-").map((item) => [item.status, item.outcome]), [["u", "notReached"]])
})

test("focus: an exposure statement that begins without the window's focus or after a blur in the blank before it is void; a focus change during it voids it, an earlier reason stays", () => {
    assert.equal(exposureVoidAtOnset({ hasFocus: true, pendingBlur: false }), null)
    assert.equal(exposureVoidAtOnset({ hasFocus: false, pendingBlur: false }), "blur")
    assert.equal(exposureVoidAtOnset({ hasFocus: true, pendingBlur: true }), "blur")
    assert.equal(exposureVoidAtOnset({ hasFocus: false, pendingBlur: true }), "blur")
    // the browser cannot tell: only a blur in the blank counts
    assert.equal(exposureVoidAtOnset({ hasFocus: null, pendingBlur: false }), null)
    assert.equal(exposureVoidAtOnset({ hasFocus: null, pendingBlur: true }), "blur")
    // the window loses the focus, or gets it back, during the statement
    assert.equal(exposureVoidOnFocusChange(null), "blur")
    assert.equal(exposureVoidOnFocusChange("blur"), "blur")
    assert.equal(exposureVoidOnFocusChange("abort"), "abort")
    // a statement voided this way is an interrupted exposure, not a missing interest answer
    const records = run({ rating: () => 3, exposure: (statement) => (statement.id === "ME2" || statement.id === "VE1" ? { voided: "blur", interest: 3 } : {}) })
    const summary = summaryOf(records)
    assert.equal(summary.interruptedExposure, 2)
    assert.equal(summary.missingInterest, 0)
    assert.deepEqual(parseTeExposureLog(summary.exposureLog).filter((entry) => entry.code === "b").map((entry) => entry.id).sort(), ["ME2", "VE1"])
})

test("abort phase: an end on the screen before the filler or the test names the coming part, otherwise the part of the last item", () => {
    assert.equal(teAbortPhase("FILLER_INTRO", "exposure"), "filler")
    assert.equal(teAbortPhase("TEST_INTRO", "filler"), "test")
    assert.equal(teAbortPhase("EXPOSURE", "exposure"), "exposure")
    assert.equal(teAbortPhase("BLANK", "test"), "test")
    assert.equal(teAbortPhase("PAUSED", "filler"), "filler")
    assert.equal(teAbortPhase(null, "exposure"), "exposure")
})

test("practice records never enter the summary; the summary stays flat, under 60 keys and 400 characters per string", () => {
    const records = run({ rating: () => 2 })
    const practice: TeRecord[] = [
        { kind: "exposure", isPractice: true, position: 1, itemId: null, interest: 4, interestFirstMs: 1200, interestLastMs: 1200, interestChanges: 0, earlyPresses: 0, shownMs: 6000, voided: null, timestampIso: ISO },
        { kind: "test", isPractice: true, position: 1, itemId: null, rating: 6, rtMs: 2000, mode: "key", status: "answered", earlyPresses: 0, interruptReason: null, timestampIso: ISO }
    ]
    assert.deepEqual(summaryOf([...practice, ...records]), summaryOf(records))
    // the worst case for the strings: every rating at the last moment
    const worst = summaryOf(run({ rating: () => 6 }).map((record) => (record.kind === "test" ? { ...record, rtMs: 11999 } : record.kind === "exposure" ? { ...record, interestFirstMs: 5999 } : record)))
    const entries = Object.entries(worst)
    assert.ok(entries.length <= SUMMARY_KEY_LIMIT, `${entries.length} keys`)
    for (const [key, value] of entries) {
        assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value), key)
        if (typeof value === "string") assert.ok(value.length <= SUMMARY_STRING_LIMIT, `${key}: ${value.length}`)
    }
    // ids only, never the statement texts
    assert.ok(!JSON.stringify(worst).includes("Merkur"))
    assert.equal(worst.form, "A")
    assert.equal(worst.materialVersion, "Astronomie DE 1")
    assert.equal(worst.timeoutRate, 0)
    assert.equal(worst.suspectCount, 0)
    assert.equal(parseTeItems(worst.items).length, 24)
})

// --- the task and the class view --------------------------------------------------------------

test("the task: experimental, neutral student name, form A/B balanced by the server under the summary's key, the reveal closes collection, an observed difference", () => {
    const definition = taskDefinitions.truth_effect
    assert.equal(definition.taskVersion, TRUTH_EFFECT_TASK_VERSION)
    assert.equal(definition.experimental, true)
    assert.equal(definition.displayName, "Judging statements")
    assert.equal(definition.instructorName, "Illusory truth: repetition and credibility")
    // the student-visible description names neither repetition nor credibility
    assert.doesNotMatch(definition.description, /repet|credib|true|truth/i)
    assert.doesNotMatch(taskLibraryInfo.truth_effect.principle, /repet|credib|true|truth/i)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    const design = getAssignmentDesign(definition, {})
    assert.ok(isAssignmentDesign(design))
    assert.deepEqual(design, { counterbalance: [{ key: "form", levels: ["A", "B"] }] })
    // the server hands the forms out in blocks of two
    const state = createAssignmentState(design!)
    const forms = Array.from({ length: 6 }, (_, index) => allocateAssignment(design!, state, `client-${index}`, () => 0.3).form)
    for (let block = 0; block < 3; block++) assert.deepEqual([forms[block * 2], forms[block * 2 + 1]].sort(), ["A", "B"])
    assert.equal(taskLibraryInfo.truth_effect.categoryId, "judgement_decision")
    // the Venus overlap with anchoring item B is named for instructors
    assert.match(taskLibraryInfo.truth_effect.teachingNote ?? "", /anchoring/)
    assert.match(taskLibraryInfo.truth_effect.lectureHallFit, /Venus/)
    // shared devices turn later runs into repeats: both texts say so
    assert.match(taskLibraryInfo.truth_effect.teachingNote ?? "", /shared tablets.*browser profile/)
    assert.match(taskLibraryInfo.truth_effect.lectureHallFit, /shared devices.*fresh browser profile/)
})

function valid(form: TeForm, seed: number, falseNew: number, falseRepeated: number, trueNew = 4, trueRepeated = 4): Record<string, unknown> {
    return asRecord(summaryOf(run({ form, seed, rating: byCell(form, { FN: FLAT(falseNew), FR: FLAT(falseRepeated), TN: FLAT(trueNew), TR: FLAT(trueRepeated) }) })))
}

test("presenter: hero and false series over the same people, true statements with their own n, one fixed 1-6 axis, intervals clamped, both differences with false first", () => {
    const people = [valid("A", 1, 2, 3), valid("B", 2, 3, 3), valid("A", 3, 2, 4), valid("B", 4, 1, 2), valid("A", 5, 3, 3, 5, 6)]
    // valid false difference, too few true ratings
    const noTrue = asRecord(summaryOf(run({ form: "B", rating: byCell("B", { FN: FLAT(2), FR: FLAT(3), TN: [4, 4, 4, "timeout", "timeout", "timeout"], TR: FLAT(5) }) })))
    // too few false ratings, a valid true difference
    const noFalse = asRecord(summaryOf(run({ form: "A", rating: byCell("A", { FN: [2, 2, "timeout", "timeout", "timeout", "timeout"], FR: FLAT(3), TN: FLAT(4), TR: FLAT(5) }) })))
    const aborted = asRecord(summaryOf(run({ rating: () => 3, testCount: 5, end: { testComplete: false, aborted: true, abortPhase: "test" } })))
    const repeated = { ...valid("A", 9, 2, 5), repeat: true, qualityExclude: true }
    const presenter = buildInstructorPresenterData("truth_effect", [...people, noTrue, noFalse], {}, [aborted, repeated]) as InstructorPresenterSnapshot
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.plot?.domain, "scale")
    assert.deepEqual(presenter.plot?.range, { min: 1, max: 6 })
    assert.equal(presenter.plot?.showCounts, true)
    assert.deepEqual(presenter.plot?.series.map((item) => item.id), ["falseNew", "falseRepeated", "trueNew", "trueRepeated"])
    assert.deepEqual(presenter.plot?.series.map((item) => item.metric?.count), [6, 6, 6, 6])
    assert.deepEqual(presenter.plot?.groups?.map((group) => group.id), ["false", "true"])
    for (const item of presenter.plot!.series) {
        assert.ok(item.metric!.ciLow >= 1 && item.metric!.ciHigh <= 6, item.id)
    }
    assert.deepEqual(buildPresenterPlotAxis(0, 7, "scale", { format: "number" }, { min: 1, max: 6 }), { domainMin: 1, domainMax: 6, ticks: [6, 5, 4, 3, 2, 1] })
    // the header: false first (the headline), true with its own n
    assert.equal(presenter.pairedMeasures?.emphasis, "first")
    assert.equal(presenter.pairedMeasures?.showCounts, true)
    assert.equal(presenter.pairedMeasures?.dotStep, 1)
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => [measure.id, measure.metric?.count]), [["false", 6], ["true", 6]])
    assert.ok(Math.abs(presenter.pairedMeasures!.measures[0].metric!.mean - presenter.hero.metric!.mean) < 1e-9)
    // the counts line: aborted and repeated runs under their reasons, the too-few run too
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["aborted", 1], ["tooFew", 1]])
    // the paired panel: two measures over their own people; the dot rows keep a missing value
    const paired = buildPairedContrast("truth_effect", [...people, noTrue, noFalse])!
    assert.deepEqual(paired.measures?.map((measure) => measure.pairs.length), [6, 6])
    assert.equal(paired.differences?.values.length, 7)
    assert.ok(paired.differences?.values.some((row) => row[0] === null))
    assert.ok(paired.differences?.values.some((row) => row[1] === null))
    // cards over everyone counted
    assert.equal(presenter.cards.find((card) => card.id === "missing")?.metric?.count, 7)
})

test("presenter: the interval clamp acts for two people near the scale's end (falseRepeated 1 and 3: [1, 6]); a constant series keeps its point", () => {
    const presenter = buildInstructorPresenterData("truth_effect", [valid("A", 1, 1, 1), valid("B", 2, 1, 3)]) as InstructorPresenterSnapshot
    const series = (id: string) => presenter.plot!.series.find((item) => item.id === id)!.metric!
    // unclamped about -10.7 to 14.7
    assert.equal(series("falseRepeated").mean, 2)
    assert.equal(series("falseRepeated").count, 2)
    assert.equal(series("falseRepeated").ciLow, 1)
    assert.equal(series("falseRepeated").ciHigh, 6)
    // no variation: the interval is the point itself
    assert.equal(series("falseNew").mean, 1)
    assert.deepEqual([series("falseNew").ciLow, series("falseNew").ciHigh], [1, 1])
})

test("presenter: the hardly-differ note compares at the displayed precision (+0.10 shown: no note)", () => {
    const withDifference = (differences: number[]) => differences.map((difference, index) => ({ ...valid(index % 2 === 0 ? "A" : "B", index + 1, 2, 3), truthEffectFalse: difference }))
    const shownAsTen = buildInstructorPresenterData("truth_effect", withDifference([0.3, -0.1])) as InstructorPresenterSnapshot
    assert.ok(Math.abs(shownAsTen.hero.metric!.mean - 0.1) < 1e-9)
    assert.ok(shownAsTen.hero.metric!.mean < 0.1)
    assert.equal(shownAsTen.heroNoteKey, undefined)
    const small = buildInstructorPresenterData("truth_effect", withDifference([0.05, 0.1])) as InstructorPresenterSnapshot
    assert.equal(small.heroNoteKey, "pages.instructorSession.results.presenter.heroNotes.truth_effect")
    const negativeSmall = buildInstructorPresenterData("truth_effect", withDifference([-0.05, -0.1])) as InstructorPresenterSnapshot
    assert.equal(negativeSmall.heroNoteKey, "pages.instructorSession.results.presenter.heroNotes.truth_effect")
})

test("presenter: the hardly-differ sentence under 0.10 points, the empty text, the small-group line", () => {
    const flat = [valid("A", 1, 3, 3), valid("B", 2, 3, 3), valid("A", 3, 3, 3)]
    const presenter = buildInstructorPresenterData("truth_effect", flat) as InstructorPresenterSnapshot
    assert.equal(presenter.heroNoteKey, "pages.instructorSession.results.presenter.heroNotes.truth_effect")
    assert.equal(presenter.smallGroup, true)
    const clear = buildInstructorPresenterData("truth_effect", [valid("A", 1, 2, 3), valid("B", 2, 2, 3)]) as InstructorPresenterSnapshot
    assert.equal(clear.heroNoteKey, undefined)
    const negative = buildInstructorPresenterData("truth_effect", [valid("A", 1, 3, 2), valid("B", 2, 3, 2)]) as InstructorPresenterSnapshot
    assert.equal(negative.heroNoteKey, undefined)
    assert.ok(negative.hero.metric!.mean < 0)
    const tooFew = asRecord(summaryOf(run({ rating: byCell("A", { FN: [2, "timeout", "timeout", "timeout", "timeout", "timeout"], FR: FLAT(3), TN: FLAT(3), TR: FLAT(3) }) })))
    const empty = buildInstructorPresenterData("truth_effect", [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.truth_effect")
    assert.equal(empty.hero.metric, null)
    // only excluded runs: the same text, with the methods block
    const onlyExcluded = buildInstructorPresenterData("truth_effect", [], {}, [{ ...valid("A", 1, 2, 3), repeat: true, qualityExclude: true }]) as InstructorPresenterSnapshot
    assert.equal(onlyExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.truth_effect")
    assert.equal(onlyExcluded.methods?.rows.find((row) => row.id === "repeats")?.amount, 1)
    assert.equal(buildInstructorPresenterData("truth_effect", []), null)
})

test("methods: valid persons and mean per form, the equal-weighted form mean from two per form, sums and counts, the imbalance warning", () => {
    const formA = [valid("A", 1, 2, 3), valid("A", 2, 2, 4), valid("A", 3, 3, 3), valid("A", 4, 2, 3), valid("A", 5, 2, 3)]
    const oneB = [valid("B", 6, 3, 3)]
    const withTimeouts = asRecord(summaryOf(run({ form: "B", rating: byCell("B", { FN: [2, 2, 2, 2, "timeout", "interrupted"], FR: FLAT(3), TN: FLAT(4), TR: FLAT(4) }), exposure: (statement) => (statement.id === "ME3" ? { voided: "hidden" } : {}) })))
    const aborted = asRecord(summaryOf(run({ rating: () => 3, testCount: 2, end: { testComplete: false, aborted: true, abortPhase: "test" } })))
    const repeated = { ...valid("A", 9, 2, 5), repeat: true, qualityExclude: true }
    const presenter = buildInstructorPresenterData("truth_effect", [...formA, ...oneB], {}, [aborted, repeated]) as InstructorPresenterSnapshot
    const row = (id: string) => presenter.methods!.rows.find((item) => item.id === id)!
    assert.equal(row("validA").amount, 5)
    assert.equal(row("validB").amount, 1)
    assert.equal(row("formMeanA").count, 5)
    assert.ok(Math.abs((row("formMeanA").amount as number) - 1) < 1e-9)
    // one valid person in form B: no equal-weighted mean, and why
    assert.equal(row("formBalanced").amount, null)
    assert.equal(row("formBalanced").missingKey, "pages.instructorSession.results.presenter.methodsMissing.truth_effect_formBalanced")
    assert.equal(row("completedTests").amount, 6)
    assert.equal(row("repeats").amount, 1)
    assert.equal(row("aborts").amount, 1)
    // 6 valid, the smaller form 1 < 6/3: the warning
    assert.deepEqual(presenter.methods!.warnings.map((warning) => warning.id), ["imbalance"])
    // two per form: the equal-weighted mean of both form means
    const balanced = buildInstructorPresenterData("truth_effect", [valid("A", 1, 2, 3), valid("A", 2, 2, 4), valid("A", 3, 2, 3), valid("B", 4, 3, 3), valid("B", 5, 2, 2), withTimeouts]) as InstructorPresenterSnapshot
    const balancedRow = balanced.methods!.rows.find((item) => item.id === "formBalanced")!
    const meanA = (1 + 2 + 1) / 3
    const meanB = (0 + 0 + (3 - 2)) / 3
    assert.ok(Math.abs((balancedRow.amount as number) - (meanA + meanB) / 2) < 1e-9)
    assert.deepEqual(balanced.methods!.warnings, [])
    assert.equal(balanced.methods!.rows.find((item) => item.id === "missing")?.amount, 1)
    assert.equal(balanced.methods!.rows.find((item) => item.id === "interruptedTest")?.amount, 1)
    assert.equal(balanced.methods!.rows.find((item) => item.id === "interruptedExposure")?.amount, 1)
    // the rule itself
    assert.equal(truthEffectFormsImbalanced(4, 1), false)
    assert.equal(truthEffectFormsImbalanced(5, 1), true)
    assert.equal(truthEffectFormsImbalanced(4, 2), false)
    assert.equal(truthEffectFormsImbalanced(10, 3), true)
})

test("item overview: per statement the class mean when repeated and when new, with n; dashboard only, never published", () => {
    const people = [valid("A", 1, 2, 3), valid("A", 2, 2, 4), valid("B", 3, 3, 3)]
    const presenter = buildInstructorPresenterData("truth_effect", people) as InstructorPresenterSnapshot
    const overview = presenter.itemOverview!
    assert.equal(overview.count, 3)
    assert.deepEqual(overview.columns.map((column) => column.id), ["new", "repeated"])
    assert.equal(overview.rows.length, 24)
    // ME2 is a false statement of list A: repeated in form A (ratings 3 and 4), new in form B (3)
    const me2 = overview.rows.find((row) => row.id === "ME2")!
    assert.equal(me2.tag, "False")
    assert.equal(me2.lang, "de")
    assert.deepEqual([me2.cells[0]?.mean, me2.cells[0]?.count], [3, 1])
    assert.deepEqual([me2.cells[1]?.mean, me2.cells[1]?.count], [3.5, 2])
    assert.equal(teItemValues(people[0]).length, 24)
    // a publication keeps neither the item overview nor the methods block
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published.itemOverview, undefined)
    assert.equal(published.methods, undefined)
})

test("simulate class: complete valid runs of the assigned form; cell means, differences and the item string agree", () => {
    const seedSummary = valid("A", 1, 2, 3)
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "TE0001", clientId: "seed", summaryId: "seed-1", taskName: "truth_effect", taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 46, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: ISO
    }
    let state = 11
    const random = () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
    }
    for (let index = 0; index < 40; index++) {
        const form = index % 2 === 0 ? "A" : "B"
        const summary = buildSimulatedSummaryEvent(seed, { rng: random, assignment: { form } }).summary as Record<string, unknown>
        assert.equal(summary.form, form)
        assert.equal(summary.testComplete, true)
        assert.equal(summary.qualityExclude, false)
        assert.ok(Math.abs((summary.truthEffectFalse as number) - ((summary.falseRepeatedMean as number) - (summary.falseNewMean as number))) < 0.0011)
        assert.ok(Math.abs((summary.truthEffectTrue as number) - ((summary.trueRepeatedMean as number) - (summary.trueNewMean as number))) < 0.0011)
        const items = parseTeItems(summary.items)
        assert.equal(items.length, 24)
        for (const item of items) {
            const statement = teStatementById(item.id)!
            assert.equal(item.status, isPlannedRepeated(statement, form) ? "R" : "N")
            assert.ok(item.rating !== null && item.rating >= 1 && item.rating <= 6)
        }
        const falseRepeated = items.filter((item) => item.status === "R" && !teStatementById(item.id)!.truth).map((item) => item.rating as number)
        assert.ok(Math.abs(falseRepeated.reduce((sum, value) => sum + value, 0) / 6 - (summary.falseRepeatedMean as number)) < 0.001)
        assert.equal(new Set(String(summary.testOrder).split(" ")).size, 24)
    }
})

// --- shared pieces ------------------------------------------------------------------------------

test("repeat marker per material: the same key in every session and on /try, set once and kept", () => {
    const key = materialMarkerKey("truth_effect", "Astronomie DE 1")
    assert.equal(key, "classperiment.materialSeen:truth_effect:Astronomie DE 1")
    assert.notEqual(key, materialMarkerKey("truth_effect", "Astronomy EN 1"))
    assert.equal(hasRepeatMarker(key), false)
    // no storage in node: the marker lives in memory
    setRepeatMarker(key)
    assert.equal(hasRepeatMarker(key), true)
    // the per-run markers of other tasks are unaffected
    assert.equal(hasRepeatMarker(repeatMarkerKey("font_size_jol", { kind: "session", sessionCode: "ZZZ999", runId: "r1" })), false)
})

test("repeat marker per material: a stored marker older than a year counts as absent and is removed; a younger one counts; a stale one set again takes the new date", () => {
    const stored = new Map<string, string>()
    const fakeStorage = {
        get length() {
            return stored.size
        },
        key: (index: number) => [...stored.keys()][index] ?? null,
        getItem: (name: string) => stored.get(name) ?? null,
        setItem: (name: string, value: string) => {
            stored.set(name, value)
        },
        removeItem: (name: string) => {
            stored.delete(name)
        }
    }
    const holder = globalThis as unknown as { window?: unknown }
    const before = holder.window
    holder.window = { localStorage: fakeStorage }
    try {
        const now = Date.parse("2027-11-20T10:00:00.000Z")
        const stale = materialMarkerKey("truth_effect", "Stale DE 1")
        const young = materialMarkerKey("truth_effect", "Young DE 1")
        stored.set(stale, "2026-10-14T10:00:00.000Z")
        stored.set(young, "2027-06-01T10:00:00.000Z")
        assert.equal(hasRepeatMarker(stale, now), false)
        assert.equal(stored.has(stale), false)
        assert.equal(hasRepeatMarker(young, now), true)
        assert.equal(stored.get(young), "2027-06-01T10:00:00.000Z")
        // set again: a young marker keeps its first date, a stale one is renewed
        setRepeatMarker(young, now)
        assert.equal(stored.get(young), "2027-06-01T10:00:00.000Z")
        stored.set(stale, "2026-10-14T10:00:00.000Z")
        setRepeatMarker(stale, now)
        assert.equal(stored.get(stale), new Date(now).toISOString())
    } finally {
        if (before === undefined) delete holder.window
        else holder.window = before
    }
})

test("duration: about 4.5 min typical, 7.8 min when every rating window runs out; the catalogue shows 4–6 min, slow up to about 8", () => {
    assert.equal(estimateTaskDurationMs("truth_effect"), 267900)
    assert.equal(estimateTaskDurationMs("truth_effect", undefined, "limit"), 467900)
    // the exposure alone is exactly 75.6 s
    assert.equal(TE_STRUCTURE.EXPOSED * (TE_TIMING.EXPOSURE_MS + TE_TIMING.BLANK_MS), 75600)
    const label = getTaskDurationLabel("truth_effect")
    assert.deepEqual(label, { kind: "range", min: 4, max: 6, slowMax: 8, typicalMinutes: 4.5 })
    const messages: Record<string, string> = {
        range: "{min}–{max} min",
        rangePausesExtra: "{min}–{max} min, pauses extra",
        rangeSlow: "{min}–{max} min; slow up to about {slow}",
        rangeWithTypical: "{range} (model estimate about {minutes} min)",
        minutes: "about {minutes} min",
        minutesShort: "{minutes} min",
        underMinute: "under 1 min"
    }
    const translate = (key: string, values?: Record<string, string>) => messages[key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")
    assert.equal(formatDurationLabel(label, "en", translate), "4–6 min; slow up to about 8")
    assert.equal(formatDurationLabel(label, "en", translate, "short"), "4–6 min")
    assert.equal(formatDurationLabel(label, "en", translate, "detail"), "4–6 min; slow up to about 8 (model estimate about 4.5 min)")
})

test("the runtime copy never changes a statement, a fact or the practice sentence; the specification's German sentences", () => {
    const texts = [...TE_STATEMENTS.flatMap((statement) => [statement.text, statement.fact]), TE_MATERIAL.practiceSentence, ...TE_MATERIAL.sources.map((source) => source.title)]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "truth_effect", section)
            for (const text of texts) assert.equal(applyRuntimeReplacements(text, table), text, `${locale}/${section}: ${text}`)
        }
    }
    const runner = getRuntimeReplacementTable("de", "truth_effect", "runner")
    assert.equal(applyRuntimeReplacements("How interesting do you find this statement?", runner), "Wie interessant findest du diese Aussage?")
    assert.equal(applyRuntimeReplacements("How sure are you that this statement is true?", runner), "Wie sicher bist du, dass diese Aussage zutrifft?")
    assert.equal(applyRuntimeReplacements("No answer recorded", runner), "Keine Antwort erfasst")
    assert.equal(applyRuntimeReplacements("Choose for each digit: even or odd.", runner), "Wähle für jede Ziffer: gerade oder ungerade.")
    assert.equal(applyRuntimeReplacements("possibly false", runner), "möglicherweise falsch")
    assert.equal(applyRuntimeReplacements("Start task", runner), "Aufgabe starten")
    assert.equal(applyRuntimeReplacements("Practise the controls", runner), "Bedienung üben")
    const summary = getRuntimeReplacementTable("de", "truth_effect", "summary")
    assert.equal(applyRuntimeReplacements("Check the facts", summary), "Fakten prüfen")
    assert.equal(applyRuntimeReplacements("There are not enough ratings of new and repeated false statements for the comparison.", summary), "Für den Vergleich fehlen genügend Bewertungen neuer und wiederholter falscher Aussagen.")
    assert.equal(applyRuntimeReplacements("Please discuss the statements only after the shared resolution.", summary), "Bitte besprich die Aussagen erst nach der gemeinsamen Auflösung.")
    assert.equal(applyRuntimeReplacements("True", summary), "Richtig")
    assert.equal(applyRuntimeReplacements("scale points", summary), "Skalenpunkte")
    assert.equal(applyRuntimeReplacements("not shown", summary), "nicht gezeigt")
    assert.equal(applyRuntimeReplacements("False", summary), "Falsch")
    const instructions = getRuntimeReplacementTable("de", "truth_effect", "instructions")
    assert.equal(applyRuntimeReplacements("You will see short statements about astronomy. Some are correct, others are false. First you rate how interesting you find the statements. Another rating follows later. Please do not look anything up during the task and answer on your own.", instructions), "Du siehst kurze Aussagen zur Astronomie. Einige sind richtig, andere falsch. Zunächst beurteilst du, wie interessant du die Aussagen findest. Später folgt eine weitere Beurteilung. Bitte recherchiere während der Aufgabe nicht und antworte selbstständig.")
})

test("formatting of items and exposure logs reads back", () => {
    const summary = summaryOf(run({ form: "B", rating: (statement) => (statement.id === "SA3" ? "interrupted" : statement.id === "ME1" ? "timeout" : 5), exposure: (statement) => (statement.id === "NE2" ? { voided: "blur", interest: 4 } : {}) }))
    const items = parseTeItems(summary.items)
    assert.deepEqual(items.map((item) => item.id), TE_STATEMENTS.map((statement) => statement.id))
    assert.equal(items.find((item) => item.id === "SA3")?.outcome, "interrupted")
    assert.equal(items.find((item) => item.id === "ME1")?.outcome, "timeout")
    assert.equal(items.find((item) => item.id === "NE2")?.status, "r")
    assert.equal(items.find((item) => item.id === "ME3")?.status, "R")
    assert.equal(items.find((item) => item.id === "ME1")?.status, "N")
    const log = parseTeExposureLog(summary.exposureLog)
    assert.equal(log.length, 12)
    assert.equal(log.find((entry) => entry.id === "NE2")?.code, "b")
    assert.equal(summary.fillerLog, "oeoeoeoeoe")
    assert.equal(summary.fillerCorrect, 10)
    assert.equal(parseTeItems("garbage|ZZ9:R:1:-").length, 0)
})

// --- v0.23 (batch 10): the French, Spanish, Italian and Brazilian Portuguese sets -----------------

// the delivered version ids, kept as delivered (accents and "PT-BR" pass every rule of the code)
const TE_DELIVERED_VERSIONS: Record<TeLanguage, string> = { de: "Astronomie DE 1", en: "Astronomy EN 1", fr: "Astronomie FR 1", es: "Astronomía ES 1", it: "Astronomia IT 1", pt: "Astronomia PT-BR 1", el: "Αστρονομία EL 1", pl: "Astronomia PL 1", tr: "Astronomi TR 1", zh: "天文学 ZH 1", ja: "天文学 JA 1", ar: "علم الفلك AR 1", fa: "نجوم FA 1", he: "אסטרונומיה HE 1", hu: "Csillagászat HU 1" }
// the sets beside the German one (English since batch 11)
const TE_NEW_LANGUAGES = ["en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"] as const
// a version id this build does not know (until batch 11 the tests used "Astronomy EN 1")
const TE_UNKNOWN_VERSION = "Astronomy EN 9"

// the numbers of a sentence as values: thousands separators (".", no-break
// and narrow no-break space) and the decimal comma read the way each language
// writes them, the scale words of the five languages applied (2,4 Milliarden =
// 2400 millones = 2,4 milliards), "zwölf"/"doce"/"dodici"/"doze"/"δώδεκα" read as 12
// (\b knows no Greek letters, so the Greek word is replaced without it);
// so equal values mean an unchanged truth value
const SCALE_WORDS: Array<[RegExp, number]> = [
    [/^(Milliarden|Milliarde|milliards|milliard|miliardi|bilhões|bilhão|δισεκατομμύρια|δισεκατομμύριο|miliard|miliarda|miliardy|miliardów|milyar|milliárd)$/, 1e9],
    [/^(Millionen|millions|millones|milioni|milhões|εκατομμύρια|εκατομμύριο|milion|miliony|milionów|milyon|millió)$/, 1e6]
]
// batch 11: English writes the comma as the thousands separator and the point
// as the decimal mark ("6,100", "24.6"), with the short-scale words "million"
// and "billion" and "twelve" spelled out: its own branch
const SCALE_WORDS_EN: Array<[RegExp, number]> = [
    [/^billion$/, 1e9],
    [/^million$/, 1e6]
]
function teNumbersEnglish(text: string): number[] {
    const spelled = text.replace(/\btwelve\b/g, "12")
    const pattern = /(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?: ([A-Za-z]+))?/g
    const values: number[] = []
    for (const match of spelled.matchAll(pattern)) {
        const base = Number(`${match[1].replace(/,/g, "")}${match[2] ? `.${match[2]}` : ""}`)
        const scale = SCALE_WORDS_EN.find(([word]) => word.test(match[3] ?? ""))?.[1] ?? 1
        values.push(Math.round(base * scale * 1000) / 1000)
    }
    return values
}
// December 2026: Chinese writes 6,100, 24.6, 5800万 (x 1e4) and 1.08亿 (x 1e8), the unit right behind the number
function teNumbersChinese(text: string): number[] {
    return Array.from(text.matchAll(/(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([万亿]?)/g), (match) => {
        const base = Number(`${match[1].replace(/,/g, "")}${match[2] ? `.${match[2]}` : ""}`)
        return Math.round(base * (match[3] === "亿" ? 1e8 : match[3] === "万" ? 1e4 : 1) * 1000) / 1000
    })
}
// December 2026: Japanese adds the parts up: 1億4000万 is 140,000,000
function teNumbersJapanese(text: string): number[] {
    return Array.from(text.matchAll(/(?:(\d+)億)?(?:(\d+)万)?((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)?/g))
        .filter((match) => match[0] !== "")
        .map((match) => Number(match[1] ?? 0) * 1e8 + Number(match[2] ?? 0) * 1e4 + Number((match[3] ?? "0").replace(/,/g, "")))
}
// January 2027: Arabic, Persian and Hebrew write 6,100 and 24.6 as English does, and a word for million or billion behind the number
const SCALE_WORDS_RTL: Partial<Record<string, number>> = {
    "\u0645\u0644\u064a\u0648\u0646": 1e6,
    "\u0645\u0644\u0627\u064a\u064a\u0646": 1e6,
    "\u0645\u0644\u064a\u0627\u0631": 1e9,
    "\u0645\u06cc\u0644\u06cc\u0648\u0646": 1e6,
    "\u0645\u06cc\u0644\u06cc\u0627\u0631\u062f": 1e9,
    "\u05de\u05d9\u05dc\u05d9\u05d5\u05df": 1e6,
    "\u05de\u05d9\u05dc\u05d9\u05d0\u05e8\u05d3": 1e9
}
function teNumbersRightToLeft(text: string): number[] {
    return Array.from(text.matchAll(/(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?: (\p{L}+))?/gu), (match) => {
        const base = Number(`${match[1].replace(/,/g, "")}${match[2] ? `.${match[2]}` : ""}`)
        return Math.round(base * (SCALE_WORDS_RTL[match[3] ?? ""] ?? 1) * 1000) / 1000
    })
}
function teNumbers(text: string, language: TeLanguage = "de"): number[] {
    if (language === "en") return teNumbersEnglish(text)
    if (language === "zh") return teNumbersChinese(text)
    if (language === "ja") return teNumbersJapanese(text)
    if (language === "ar" || language === "fa" || language === "he") return teNumbersRightToLeft(text)
    const spelled = text.replace(/\b(zwölf|doce|dodici|doze|dwunastu)\b/g, "12").replace(/δώδεκα/g, "12")
    const pattern = /(\d{1,3}(?:[.  ]\d{3})+|\d+)(?:,(\d+))?(?:[   ]+([A-Za-zÀ-ÿ\u0370-\u03ff]+))?/g
    const values: number[] = []
    for (const match of spelled.matchAll(pattern)) {
        const base = Number(`${match[1].replace(/[.  ]/g, "")}${match[2] ? `.${match[2]}` : ""}`)
        const scale = SCALE_WORDS.find(([word]) => word.test(match[3] ?? ""))?.[1] ?? 1
        values.push(Math.round(base * scale * 1000) / 1000)
    }
    return values
}

test("material v0.23: en, fr, es, it, pt, el, pl, tr, zh, ja, ar, fa, he, hu hold the German table (ids, lists, planets, topics, truth values, numbers), 24 unique sentences each, the delivered version ids", () => {
    assert.deepEqual([...TE_LANGUAGES], ["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"])
    assert.equal(TE_MATERIALS.de, TE_MATERIAL)
    for (const language of TE_LANGUAGES) {
        const material = TE_MATERIALS[language]
        // the sentence ends the way the language ends it
        const fullStop = ["zh", "ja"].includes(language) ? "。" : "."
        assert.equal(material.language, language)
        assert.equal(material.version, TE_DELIVERED_VERSIONS[language], language)
        assert.equal(material.statements.length, 24, language)
        assert.equal(new Set(material.statements.map((statement) => statement.text)).size, 24, language)
        material.statements.forEach((statement, index) => {
            const german = TE_STATEMENTS[index]
            const label = `${language} ${statement.id}`
            assert.deepEqual([statement.id, statement.index, statement.list, statement.planet, statement.topic, statement.truth], [german.id, german.index, german.list, german.planet, german.topic, german.truth], label)
            assert.ok(statement.text.endsWith(fullStop), label)
            assert.ok(statement.fact.length > 3 && statement.fact.endsWith(fullStop), label)
            // the correction follows "True · " / "False · ": it starts in lower case
            assert.equal(statement.fact[0], statement.fact[0].toLowerCase(), label)
            assert.deepEqual(teNumbers(statement.text, language), teNumbers(german.text), `${label} text: ${statement.text}`)
            assert.deepEqual(teNumbers(statement.fact, language), teNumbers(german.fact), `${label} fact: ${statement.fact}`)
            // a number never breaks across lines: no plain space between digits
            assert.doesNotMatch(`${statement.text} ${statement.fact}`, /\d \d/, label)
        })
        for (const list of ["A", "B"] as const) {
            const statements = material.statements.filter((statement) => statement.list === list)
            assert.equal(statements.length, 12, `${language} ${list}`)
            assert.equal(statements.filter((statement) => statement.truth).length, 6, `${language} ${list}`)
            assert.deepEqual(statements.filter((statement) => !statement.truth && statement.topic === "distance").map((statement) => statement.id), list === "A" ? ["VE4", "JU4", "NE4"] : ["ME4", "MA4", "SA4"])
        }
        // the filler and practice digits and the NASA pages are the German ones; the planet names are the language's
        assert.deepEqual([...material.fillerDigits], [...TE_MATERIAL.fillerDigits], language)
        assert.deepEqual([...material.practiceDigits], [...TE_MATERIAL.practiceDigits], language)
        assert.deepEqual(material.sources.map((source) => [source.planet, source.title, source.url]), TE_MATERIAL.sources.map((source) => [source.planet, source.title, source.url]), language)
        assert.ok(material.practiceSentence.endsWith(fullStop), language)
        // the registry spec carries exactly this set under the base language
        const variant = TE_MATERIAL_SPEC.variants.find((entry) => entry.language === language)
        assert.equal(variant?.material, material, language)
        assert.equal(variant?.version, material.version, language)
        assert.equal(teMaterialForVersion(material.version), material, language)
    }
    assert.equal(TE_MATERIAL_SPEC.fallback, "de")
    assert.equal(TE_MATERIAL_SPEC.pooling, "by-version")
    assert.equal(teMaterialForVersion(TE_UNKNOWN_VERSION), undefined)
    assert.equal(teMaterialForVersion(1), undefined)
    // batch 11: the English set is a known version
    assert.equal(teMaterialForVersion("Astronomy EN 1"), TE_MATERIALS.en)
    // the delivered sentences, verbatim (narrow no-break spaces in French, no-break spaces in Spanish, typographic apostrophes)
    assert.equal(teStatementIn(TE_MATERIALS.fr, "ME2")?.text, "Mercure a un rayon d’environ 6 100 kilomètres.")
    assert.equal(teStatementIn(TE_MATERIALS.fr, "SA4")?.fact, "en moyenne environ 1,4 milliard de km.")
    assert.equal(teStatementIn(TE_MATERIALS.es, "VE2")?.fact, "aprox. 12 104 km.")
    assert.equal(teStatementIn(TE_MATERIALS.es, "SA4")?.text, "Saturno está a una distancia media de unos 2400 millones de kilómetros del Sol.")
    assert.equal(teStatementIn(TE_MATERIALS.it, "VE3")?.text, "Venere compie una rotazione attorno al proprio asse in circa 243 giorni terrestri.")
    assert.equal(teStatementIn(TE_MATERIALS.pt, "NE4")?.fact, "em média, cerca de 4,5 bilhões de km.")
    assert.equal(TE_MATERIALS.fr.practiceSentence, "Une semaine compte sept jours.")
    assert.equal(TE_MATERIALS.es.practiceSentence, "Una semana tiene siete días.")
    assert.equal(TE_MATERIALS.it.practiceSentence, "Una settimana ha sette giorni.")
    assert.equal(TE_MATERIALS.pt.practiceSentence, "Uma semana tem sete dias.")
    // the Greek set (December 2026), verbatim: points between thousands, decimal comma
    assert.equal(teStatementIn(TE_MATERIALS.el, "ME2")?.text, "Η ακτίνα του Ερμή είναι περίπου 6.100 χιλιόμετρα.")
    assert.equal(teStatementIn(TE_MATERIALS.el, "SA4")?.fact, "κατά μέσο όρο περίπου 1,4 δισεκατομμύρια km.")
    assert.equal(TE_MATERIALS.el.practiceSentence, "Η εβδομάδα έχει επτά ημέρες.")
    assert.deepEqual(TE_MATERIALS.el.sources.map((source) => source.name), ["Ερμής", "Αφροδίτη", "Άρης", "Δίας", "Κρόνος", "Ποσειδώνας"])
    // the parser reads the Greek scale words and the spelled-out twelve
    assert.deepEqual(teNumbers("περίπου 2,4 δισεκατομμύρια km, 58 εκατομμύρια km, 6.100 km, 24,6 ώρες, δώδεκα έτη", "el"), [2400000000, 58000000, 6100, 24.6, 12])
    // the other sets of December 2026, verbatim
    assert.equal(teStatementIn(TE_MATERIALS.pl, "ME2")?.text, "Promień Merkurego wynosi około 6100 kilometrów.")
    assert.equal(teStatementIn(TE_MATERIALS.pl, "SA4")?.fact, "średnio około 1,4 miliarda km.")
    assert.equal(TE_MATERIALS.pl.practiceSentence, "Tydzień ma siedem dni.")
    assert.deepEqual(TE_MATERIALS.pl.sources.map((source) => source.name), ["Merkury", "Wenus", "Mars", "Jowisz", "Saturn", "Neptun"])
    assert.equal(teStatementIn(TE_MATERIALS.tr, "ME2")?.text, "Merkür’ün yarıçapı yaklaşık 6.100 kilometredir.")
    assert.equal(teStatementIn(TE_MATERIALS.tr, "SA4")?.fact, "ortalama uzaklık yaklaşık 1,4 milyar km.")
    assert.equal(TE_MATERIALS.tr.practiceSentence, "Bir haftada yedi gün vardır.")
    assert.deepEqual(TE_MATERIALS.tr.sources.map((source) => source.name), ["Merkür", "Venüs", "Mars", "Jüpiter", "Satürn", "Neptün"])
    assert.equal(teStatementIn(TE_MATERIALS.zh, "ME2")?.text, "水星的半径约为6,100千米。")
    assert.equal(teStatementIn(TE_MATERIALS.zh, "SA4")?.fact, "平均约14亿千米。")
    assert.equal(TE_MATERIALS.zh.practiceSentence, "一个星期有七天。")
    assert.deepEqual(TE_MATERIALS.zh.sources.map((source) => source.name), ["水星", "金星", "火星", "木星", "土星", "海王星"])
    assert.equal(teStatementIn(TE_MATERIALS.ja, "ME2")?.text, "水星の半径は約 6,100 km である。")
    assert.equal(teStatementIn(TE_MATERIALS.ja, "SA4")?.fact, "平均で約 14億 km。")
    assert.equal(TE_MATERIALS.ja.practiceSentence, "一週間は 7 日である。")
    assert.deepEqual(TE_MATERIALS.ja.sources.map((source) => source.name), ["水星", "金星", "火星", "木星", "土星", "海王星"])
    // what the parsers read in these sentences
    assert.deepEqual(teNumbers("około 2,4 miliarda km, 58 milionów km, 6100 km, 12\u00a0104 km, 24,6 godziny, dwunastu lat", "pl"), [2400000000, 58000000, 6100, 12104, 24.6, 12])
    assert.deepEqual(teNumbers("yaklaşık 2,4 milyar km, 58 milyon km, 6.100 km, 24,6 saat, 12 yıl", "tr"), [2400000000, 58000000, 6100, 24.6, 12])
    assert.deepEqual(teNumbers("约24亿千米, 1.08亿千米, 5800万千米, 6,100千米, 24.6小时", "zh"), [2400000000, 108000000, 58000000, 6100, 24.6])
    assert.deepEqual(teNumbers("約 24億 km, 1億4000万 km, 5800万 km, 6,100 km, 24.6 時間", "ja"), [2400000000, 140000000, 58000000, 6100, 24.6])
    // the sets of January 2027, verbatim, and what the parser reads in five corrections
    assert.equal(teStatementIn(TE_MATERIALS.ar, "ME2")?.text, "يبلغ نصف قطر كوكب عطارد نحو 6,100 كيلومتر.")
    assert.equal(teStatementIn(TE_MATERIALS.ar, "SA4")?.fact, "في المتوسط نحو 1.4 مليار كم.")
    assert.equal(TE_MATERIALS.ar.practiceSentence, "يتكون الأسبوع من سبعة أيام.")
    assert.deepEqual(TE_MATERIALS.ar.sources.map((source) => source.name), ["عطارد", "الزهرة", "المريخ", "المشتري", "زحل", "نبتون"])
    assert.deepEqual(teNumbers("في المتوسط نحو 1.4 مليار كم. في المتوسط نحو 58 مليون كم. نحو 12,104 كم. نحو 24.6 ساعة. نحو 12 سنة.", "ar"), [1400000000, 58000000, 12104, 24.6, 12])
    assert.equal(teStatementIn(TE_MATERIALS.fa, "ME2")?.text, "شعاع عطارد حدود 6,100 کیلومتر است.")
    assert.equal(teStatementIn(TE_MATERIALS.fa, "SA4")?.fact, "به\u200cطور متوسط حدود 1.4 میلیارد کیلومتر.")
    assert.equal(TE_MATERIALS.fa.practiceSentence, "هر هفته هفت روز دارد.")
    assert.deepEqual(TE_MATERIALS.fa.sources.map((source) => source.name), ["عطارد", "زهره", "مریخ", "مشتری", "زحل", "نپتون"])
    assert.deepEqual(teNumbers("به\u200cطور متوسط حدود 1.4 میلیارد کیلومتر. به\u200cطور متوسط حدود 58 میلیون کیلومتر. حدود 12,104 کیلومتر. حدود 24.6 ساعت. حدود 12 سال.", "fa"), [1400000000, 58000000, 12104, 24.6, 12])
    assert.equal(teStatementIn(TE_MATERIALS.he, "ME2")?.text, "הרדיוס של כוכב חמה הוא כ־6,100 קילומטרים.")
    assert.equal(teStatementIn(TE_MATERIALS.he, "SA4")?.fact, "בממוצע כ־1.4 מיליארד ק״מ.")
    assert.equal(TE_MATERIALS.he.practiceSentence, "בשבוע יש שבעה ימים.")
    assert.deepEqual(TE_MATERIALS.he.sources.map((source) => source.name), ["כוכב חמה", "נוגה", "מאדים", "צדק", "שבתאי", "נפטון"])
    assert.deepEqual(teNumbers("בממוצע כ־1.4 מיליארד ק״מ. בממוצע כ־58 מיליון ק״מ. כ־12,104 ק״מ. כ־24.6 שעות. כ־12 שנים.", "he"), [1400000000, 58000000, 12104, 24.6, 12])
    assert.equal(teStatementIn(TE_MATERIALS.hu, "ME2")?.text, "A Merkúr sugara körülbelül 6100 kilométer.")
    assert.equal(teStatementIn(TE_MATERIALS.hu, "SA4")?.fact, "átlagosan kb. 1,4 milliárd km.")
    assert.equal(TE_MATERIALS.hu.practiceSentence, "Egy hét 7 napból áll.")
    assert.deepEqual(TE_MATERIALS.hu.sources.map((source) => source.name), ["Merkúr", "Vénusz", "Mars", "Jupiter", "Szaturnusz", "Neptunusz"])
    assert.deepEqual(teNumbers("átlagosan kb. 1,4 milliárd km. átlagosan kb. 58 millió km. kb. 12\u00a0104 km. kb. 24,6 óra. kb. 12 év.", "hu"), [1400000000, 58000000, 12104, 24.6, 12])
    // the English set (batch 11), verbatim: comma thousands, point decimals, the short-scale billion, British "kilometres"
    assert.equal(teStatementIn(TE_MATERIALS.en, "ME2")?.text, "Mercury has a radius of about 6,100 kilometres.")
    assert.equal(teStatementIn(TE_MATERIALS.en, "MA1")?.text, "Mars takes about 24.6 hours to rotate once on its axis.")
    assert.equal(teStatementIn(TE_MATERIALS.en, "JU1")?.fact, "about twelve years.")
    assert.equal(teStatementIn(TE_MATERIALS.en, "JU3")?.fact, "rounded from 69,911 km.")
    assert.equal(teStatementIn(TE_MATERIALS.en, "SA4")?.text, "Saturn is on average about 2.4 billion kilometres from the Sun.")
    assert.equal(TE_MATERIALS.en.practiceSentence, "A week has seven days.")
    assert.deepEqual(TE_MATERIALS.en.sources.map((source) => source.name), ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Neptune"])
    assert.equal(TE_MATERIALS.en.checkedOn, "2026-11-13")
    for (const statement of TE_MATERIALS.en.statements) {
        assert.doesNotMatch(`${statement.text} ${statement.fact}`, /'/, statement.id)
        assert.doesNotMatch(statement.text, /kilometers/, statement.id)
    }
    // the English parser reads what the German one reads
    assert.deepEqual(teNumbers("about 2.4 billion km, 6,100 km, 24.6 hours, twelve years", "en"), [2400000000, 6100, 24.6, 12])
    assert.deepEqual(teNumbers("etwa 2,4 Milliarden km, 6.100 km, 24,6 Stunden, zwölf Jahre"), [2400000000, 6100, 24.6, 12])
    assert.deepEqual(TE_MATERIALS.pt.sources.map((source) => source.name), ["Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno", "Netuno"])
    // the French set: no ASCII apostrophe, every number of five digits or more grouped with a narrow no-break space
    for (const statement of TE_MATERIALS.fr.statements) {
        assert.doesNotMatch(`${statement.text} ${statement.fact}`, /'/, statement.id)
        assert.doesNotMatch(`${statement.text} ${statement.fact}`, /\d{5}/, statement.id)
    }
    assert.equal(teLangTag("pt"), "pt-BR")
    assert.equal(teLangTag("el"), "el")
    assert.equal(teLangTag("pl"), "pl")
    assert.equal(teLangTag("tr"), "tr")
    assert.equal(teLangTag("zh"), "zh-CN")
    assert.equal(teLangTag("ja"), "ja")
    assert.equal(teLangTag("ar"), "ar")
    assert.equal(teLangTag("fa"), "fa")
    assert.equal(teLangTag("he"), "he")
    assert.equal(teLangTag("hu"), "hu")
    assert.equal(teLangTag("de"), "de")
    // the registry's shared helper gives the same tag for every set
    for (const language of TE_LANGUAGES) assert.equal(teLangTag(language), materialLangTag(language), language)
})

test("material v0.23: a page in en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he or hu gets its own set and version; de and every other page the German one", () => {
    for (const [locale, language] of [["en", "en"], ["en-US", "en"], ["fr", "fr"], ["es", "es"], ["it", "it"], ["pt-BR", "pt"], ["fr-CA", "fr"], ["pt", "pt"], ["el", "el"], ["pl", "pl"], ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ar", "ar"], ["fa", "fa"], ["he", "he"], ["hu", "hu"]] as const) {
        const { material, isFallback } = teMaterialForLocale(locale)
        assert.equal(material, TE_MATERIALS[language], locale)
        assert.equal(material.version, TE_DELIVERED_VERSIONS[language], locale)
        assert.equal(isFallback, false, locale)
        const resolved = resolveMaterial(TE_MATERIAL_SPEC, locale)
        assert.deepEqual([resolved.materialLanguage, resolved.version], [language, TE_DELIVERED_VERSIONS[language]], locale)
    }
    for (const locale of ["de", "de-AT", "nl", "zz", ""]) {
        const { material, isFallback } = teMaterialForLocale(locale)
        assert.equal(material, TE_MATERIAL, locale)
        assert.equal(material.version, "Astronomie DE 1", locale)
        assert.equal(isFallback, !locale.startsWith("de"), locale)
    }
    // the index the catalogue and the notice read gives the same answer
    assert.deepEqual(indexedMaterialLanguage("truth_effect", "pt-BR"), { materialLanguage: "pt", isFallback: false })
    // batch 11: an English page has its own set (until then: { materialLanguage: "de", isFallback: true })
    assert.deepEqual(indexedMaterialLanguage("truth_effect", "en"), { materialLanguage: "en", isFallback: false })
    assert.deepEqual(indexedMaterialLanguage("truth_effect", "de"), { materialLanguage: "de", isFallback: false })
    // the material language the result page writes beside the run's version (the run language: the page's)
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIALS.pt.version }, "pt-BR").materialLanguage, "pt")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIALS.en.version, uiLanguage: "en" }, "en", "en").materialLanguage, "en")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIAL.version }, "de").materialLanguage, "de")
    // the recorded version decides, not the page (review F5): a German version on an English page gives "de",
    // also when the result page hands the interface language as the run language
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIAL.version }, "en").materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIAL.version, uiLanguage: null }, "en", null).materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIAL.version, uiLanguage: "en" }, "en", "en").materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: TE_MATERIALS.fr.version }, "de", "de").materialLanguage, "fr")
    // a stored run of an English page with the German set (before batch 11) stays a German-set run by its version
    assert.equal(teMaterialOfSummary({ materialVersion: TE_MATERIAL.version, uiLanguage: "en", materialLanguage: "de" }), TE_MATERIAL)
})

test("material v0.23: scoring, the item string and the summary are the same in every set; only the recorded version differs", () => {
    const german = summaryOf(run({ form: "B", seed: 5, rating: byCell("B", { FN: FLAT(2), FR: FLAT(4), TN: FLAT(4), TR: FLAT(5) }) }))
    for (const language of TE_NEW_LANGUAGES) {
        const version = TE_MATERIALS[language].version
        const other = summaryOf(run({ form: "B", seed: 5, rating: byCell("B", { FN: FLAT(2), FR: FLAT(4), TN: FLAT(4), TR: FLAT(5) }), end: { materialVersion: version, uiLanguage: teLangTag(language) } }))
        assert.equal(other.materialVersion, version)
        assert.deepEqual({ ...asRecord(other), materialVersion: german.materialVersion, uiLanguage: german.uiLanguage }, asRecord(german), language)
        assert.equal(teMaterialOfSummary(asRecord(other)), TE_MATERIALS[language])
    }
    assert.equal(teMaterialOfSummary(asRecord(german)), TE_MATERIAL)
    assert.equal(teMaterialOfSummary({}), TE_MATERIAL)
    assert.equal(teMaterialOfSummary({ materialVersion: TE_UNKNOWN_VERSION }), null)
})

test("material v0.23: the item overview keeps every set apart; a German class sees its 24 rows only, a mixed class never counts a French rating under a German sentence", () => {
    const inLanguage = (summary: Record<string, unknown>, language: TeLanguage) => ({ ...summary, materialVersion: TE_MATERIALS[language].version })
    // a German class: exactly the rows of v0.22
    const germanClass = buildInstructorPresenterData("truth_effect", [valid("A", 1, 2, 3), valid("B", 2, 3, 3)]) as InstructorPresenterSnapshot
    assert.deepEqual(germanClass.itemOverview!.rows.map((row) => row.id), TE_STATEMENTS.map((statement) => statement.id))
    assert.equal(germanClass.itemOverview!.hiddenRows, undefined)
    // a French run gives values under "fr:<id>", none under the German ids; an unknown version none at all
    const french = inLanguage(valid("A", 1, 2, 3), "fr")
    assert.ok(teItemValues(french).length === 24 && teItemValues(french).every((entry) => entry.itemId.startsWith("fr:")))
    assert.equal(teItemValues({ ...french, materialVersion: TE_UNKNOWN_VERSION }).length, 0)
    assert.equal(teItemId("de", "ME2"), "ME2")
    assert.equal(teItemId("pt", "ME2"), "pt:ME2")
    // a mixed class: German ratings 3 and 4 for ME2 (repeated, form A); French 5 (form A); Italian 2 (new, form B)
    const mixed = buildInstructorPresenterData("truth_effect", [
        valid("A", 1, 2, 3), valid("A", 2, 2, 4), inLanguage(valid("A", 3, 2, 5), "fr"), inLanguage(valid("B", 4, 2, 3), "it")
    ]) as InstructorPresenterSnapshot
    const rows = mixed.itemOverview!.rows
    assert.deepEqual(rows.map((row) => row.id), [
        ...TE_STATEMENTS.map((statement) => statement.id),
        ...TE_STATEMENTS.map((statement) => `fr:${statement.id}`),
        ...TE_STATEMENTS.map((statement) => `it:${statement.id}`)
    ])
    const row = (id: string) => rows.find((entry) => entry.id === id)!
    assert.deepEqual([row("ME2").cells[1]?.mean, row("ME2").cells[1]?.count, row("ME2").cells[0]], [3.5, 2, null])
    assert.deepEqual([row("fr:ME2").cells[1]?.mean, row("fr:ME2").cells[1]?.count], [5, 1])
    assert.deepEqual([row("it:ME2").cells[0]?.mean, row("it:ME2").cells[0]?.count], [2, 1])
    assert.equal(row("fr:ME2").label, teStatementIn(TE_MATERIALS.fr, "ME2")?.text)
    assert.equal(row("fr:ME2").lang, "fr")
    assert.equal(row("it:ME2").tag, "False")
    assert.equal(mixed.itemOverview!.count, 4)
    // a Portuguese-only class: only the 24 Portuguese rows (no empty German rows before them), labelled pt-BR
    const portuguese = buildInstructorPresenterData("truth_effect", [inLanguage(valid("A", 1, 2, 3), "pt")]) as InstructorPresenterSnapshot
    assert.deepEqual(portuguese.itemOverview!.rows.map((entry) => entry.id), TE_STATEMENTS.map((statement) => `pt:${statement.id}`))
    assert.ok(portuguese.itemOverview!.rows.every((entry) => entry.lang === "pt-BR"))
    assert.equal(portuguese.itemOverview!.hiddenRows, undefined)
    // a run of an unknown version fills nothing: the German rows, empty, as before
    const unknown = buildInstructorPresenterData("truth_effect", [{ ...valid("A", 1, 2, 3), materialVersion: TE_UNKNOWN_VERSION }]) as InstructorPresenterSnapshot
    assert.deepEqual(unknown.itemOverview!.rows.map((entry) => entry.id), TE_STATEMENTS.map((statement) => statement.id))
    assert.ok(unknown.itemOverview!.rows.every((entry) => entry.cells.every((cell) => cell === null)))
})

test("material v0.23: a German class keeps all 24 rows, an empty German row included; the rows carry no new field", () => {
    // ME2 without a rating (a timeout) in the only run: its row stays, empty, between the filled ones
    const summary = valid("A", 1, 2, 3)
    const items = String(summary.items).split("|").map((part) => (part.startsWith("ME2:") ? part.replace(/^(ME2:[RruN]):[1-6]:\d+$/, "$1:-:-") : part)).join("|")
    assert.notEqual(items, summary.items)
    const view = buildInstructorPresenterData("truth_effect", [{ ...summary, items }]) as InstructorPresenterSnapshot
    const rows = view.itemOverview!.rows
    assert.deepEqual(rows.map((row) => row.id), TE_STATEMENTS.map((statement) => statement.id))
    assert.ok(rows.find((row) => row.id === "ME2")!.cells.every((cell) => cell === null))
    assert.ok(rows.filter((row) => row.id !== "ME2").every((row) => row.cells.some((cell) => cell !== null)))
    assert.equal(view.itemOverview!.hiddenRows, undefined)
    // the same keys as before v0.23 (the group chooses rows, it is not part of a row)
    for (const row of rows) assert.deepEqual(Object.keys(row), ["id", "label", "lang", "tag", "tagKey", "cells"], row.id)
})

test("material v0.23: the runs per material version and the mixed note only in a session with a further language; a German or English session exactly as before", () => {
    const inLanguage = (summary: Record<string, unknown>, language: TeLanguage) => ({ ...summary, materialVersion: TE_MATERIALS[language].version })
    const viewOf = (counted: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData("truth_effect", counted, {}, excluded) as InstructorPresenterSnapshot
    const rowIds = (view: InstructorPresenterSnapshot) => view.methods!.rows.map((row) => row.id)
    const row = (view: InstructorPresenterSnapshot, id: string) => view.methods!.rows.find((item) => item.id === id)
    const GERMAN_ROWS = ["validA", "validB", "formMeanA", "formMeanB", "formBalanced", "completedTests", "missing", "interruptedTest", "interruptedExposure", "missingInterest", "constant", "repeats", "aborts"]
    // German runs, one of them stored from an English device before batch 11 (the German set, its
    // version): the thirteen rows of v0.22, no note; the run counts by its version, not its page
    const german = viewOf([valid("A", 1, 2, 3), valid("B", 2, 3, 3), { ...valid("A", 3, 2, 4), uiLanguage: "en" }])
    assert.deepEqual(rowIds(german), GERMAN_ROWS)
    assert.deepEqual(german.methods!.warnings, [])
    // an English class (batch 11): its own row, no note; with a stored German-set run from an English page: both rows and the note
    const english = viewOf([inLanguage({ ...valid("A", 1, 2, 3), uiLanguage: "en" }, "en"), inLanguage({ ...valid("B", 2, 3, 3), uiLanguage: "en" }, "en")])
    assert.deepEqual(rowIds(english), [...GERMAN_ROWS, "runsEn"])
    assert.equal(row(english, "runsEn")?.amount, 2)
    assert.equal(row(english, "runsEn")?.label, "Runs with the English statements (Astronomy EN 1)")
    assert.equal(row(english, "runsEn")?.labelKey, "pages.instructorSession.results.presenter.labels.teRunsEn")
    assert.deepEqual(english.methods!.warnings, [])
    const englishWithStored = viewOf([inLanguage({ ...valid("A", 1, 2, 3), uiLanguage: "en" }, "en"), { ...valid("B", 2, 3, 3), uiLanguage: "en" }])
    assert.deepEqual(rowIds(englishWithStored), [...GERMAN_ROWS, "runsDe", "runsEn"])
    assert.deepEqual([row(englishWithStored, "runsDe")?.amount, row(englishWithStored, "runsEn")?.amount], [1, 1])
    assert.deepEqual(englishWithStored.methods!.warnings.map((warning) => warning.id), ["mixedLanguages"])
    // a French class: its own row (the German one only with German runs), no note
    const french = viewOf([inLanguage(valid("A", 1, 2, 3), "fr"), inLanguage(valid("B", 2, 3, 3), "fr")])
    assert.deepEqual(rowIds(french), [...GERMAN_ROWS, "runsFr"])
    assert.equal(row(french, "runsFr")?.amount, 2)
    assert.equal(row(french, "runsFr")?.labelKey, "pages.instructorSession.results.presenter.labels.teRunsFr")
    assert.deepEqual(french.methods!.warnings, [])
    // a Greek class (December 2026): its own row, no note
    const greek = viewOf([inLanguage(valid("A", 1, 2, 3), "el"), inLanguage(valid("B", 2, 3, 3), "el")])
    assert.deepEqual(rowIds(greek), [...GERMAN_ROWS, "runsEl"])
    assert.equal(row(greek, "runsEl")?.amount, 2)
    assert.equal(row(greek, "runsEl")?.label, "Runs with the Greek statements (Αστρονομία EL 1)")
    assert.equal(row(greek, "runsEl")?.labelKey, "pages.instructorSession.results.presenter.labels.teRunsEl")
    assert.deepEqual(greek.methods!.warnings, [])
    // a class in each language of the same month and of the next (ar, fa, he, hu): its own row, no note
    for (const [language, id, label] of [
        ["pl", "runsPl", "Runs with the Polish statements (Astronomia PL 1)"],
        ["tr", "runsTr", "Runs with the Turkish statements (Astronomi TR 1)"],
        ["zh", "runsZh", "Runs with the Chinese statements (天文学 ZH 1)"],
        ["ja", "runsJa", "Runs with the Japanese statements (天文学 JA 1)"],
        ["ar", "runsAr", "Runs with the Arabic statements (علم الفلك AR 1)"],
        ["fa", "runsFa", "Runs with the Persian statements (نجوم FA 1)"],
        ["he", "runsHe", "Runs with the Hebrew statements (אסטרונומיה HE 1)"],
        ["hu", "runsHu", "Runs with the Hungarian statements (Csillagászat HU 1)"]
    ] as const) {
        const own = viewOf([inLanguage(valid("A", 1, 2, 3), language), inLanguage(valid("B", 2, 3, 3), language)])
        assert.deepEqual(rowIds(own), [...GERMAN_ROWS, id])
        assert.equal(row(own, id)?.amount, 2, language)
        assert.equal(row(own, id)?.label, label)
        assert.equal(row(own, id)?.labelKey, `pages.instructorSession.results.presenter.labels.teR${id.slice(1)}`)
        assert.deepEqual(own.methods!.warnings, [], language)
    }
    // a mixed class: the rows of the languages present, in the registry's order (German first), and the
    // note; a repeated run counts in no row, an aborted one (left out) in its language's row, a run of an
    // unknown version in none
    const repeated = { ...inLanguage(valid("A", 9, 2, 5), "it"), repeat: true, qualityExclude: true }
    const aborted = inLanguage(asRecord(summaryOf(run({ rating: () => 3, testCount: 5, end: { testComplete: false, aborted: true, abortPhase: "test" } }))), "pt")
    const mixed = viewOf([valid("A", 1, 2, 3), inLanguage(valid("B", 2, 3, 3), "es"), inLanguage(valid("A", 3, 2, 4), "es"), { ...valid("B", 4, 1, 2), materialVersion: TE_UNKNOWN_VERSION }], [repeated, aborted])
    assert.deepEqual(rowIds(mixed), [...GERMAN_ROWS, "runsDe", "runsEs", "runsPt"])
    assert.deepEqual([row(mixed, "runsDe")?.amount, row(mixed, "runsEs")?.amount, row(mixed, "runsPt")?.amount], [1, 2, 1])
    assert.equal(row(mixed, "runsPt")?.label, "Runs with the Brazilian Portuguese statements (Astronomia PT-BR 1)")
    assert.deepEqual(mixed.methods!.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.equal(mixed.methods!.warnings[0].key, "pages.instructorSession.results.presenter.methodsWarnings.truth_effect_mixedLanguages")
    // a German class with a run of an unknown version: no row, no note (the unknown run stands in no language)
    const unknown = viewOf([valid("A", 1, 2, 3), { ...valid("B", 2, 3, 3), materialVersion: TE_UNKNOWN_VERSION }])
    assert.deepEqual(rowIds(unknown), GERMAN_ROWS)
    assert.deepEqual(unknown.methods!.warnings, [])
    // the new labels and the note exist in both catalogs
    const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8")) as Record<string, unknown>
    const lookup = (messages: Record<string, unknown>, key: string) => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    for (const messages of [read("en"), read("de")]) {
        for (const id of ["De", "En", "Fr", "Es", "It", "Pt", "El", "Pl", "Tr", "Zh", "Ja", "Ar", "Fa", "He", "Hu"]) assert.equal(typeof lookup(messages, `pages.instructorSession.results.presenter.labels.teRuns${id}`), "string", id)
        assert.equal(typeof lookup(messages, "pages.instructorSession.results.presenter.methodsWarnings.truth_effect_mixedLanguages"), "string")
    }
})

test("material v0.23: simulate class keeps a known material version of the seed, else the German one", () => {
    let state = 7
    const random = () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
    }
    for (const [version, expected] of [[TE_MATERIALS.es.version, TE_MATERIALS.es.version], [TE_MATERIALS.en.version, "Astronomy EN 1"], [TE_UNKNOWN_VERSION, "Astronomie DE 1"], [TE_MATERIAL.version, "Astronomie DE 1"]] as const) {
        const seed: SummaryEvent = {
            version: "1.0", sessionCode: "TE0002", clientId: "seed", summaryId: "seed-2", taskName: "truth_effect", taskVersion: "1.0",
            summary: { ...valid("A", 1, 2, 3), materialVersion: version },
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 46, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
            sentAtIso: ISO
        }
        const summary = buildSimulatedSummaryEvent(seed, { rng: random, assignment: { form: "B" } }).summary as Record<string, unknown>
        assert.equal(summary.materialVersion, expected, version)
    }
})

test("material v0.23: the runtime copy of no locale changes a sentence, a correction or the practice sentence of any set; each set has its own repeat marker", () => {
    for (const language of TE_LANGUAGES) {
        const material = TE_MATERIALS[language]
        const texts = [...material.statements.flatMap((statement) => [statement.text, statement.fact]), material.practiceSentence]
        for (const locale of RUNTIME_COPY_LOCALES) {
            for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
                const table = getRuntimeReplacementTable(locale, "truth_effect", section)
                for (const text of texts) assert.equal(applyRuntimeReplacements(text, table), text, `${language} in ${locale}/${section}: ${text}`)
            }
        }
    }
    const keys = TE_LANGUAGES.map((language) => materialMarkerKey("truth_effect", TE_MATERIALS[language].version))
    assert.equal(new Set(keys).size, 15)
    assert.equal(keys[0], "classperiment.materialSeen:truth_effect:Astronomie DE 1")
    // the run sets the marker of its own set and reads the markers of all fifteen: the German statements seen
    // before make a French or an English run a repeat
    assert.deepEqual(teMaterialVersions(), TE_LANGUAGES.map((language) => TE_MATERIALS[language].version))
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "truth_effect.tsx"), "utf8")
    assert.ok(runner.includes("teMaterialVersions().some((version) => hasRepeatMarker(materialMarkerKey(\"truth_effect\", version)))"), "the markers of all sets")
    assert.ok(runner.includes("setRepeatMarker(markerKey)"), "the marker of the run's own set")
})
