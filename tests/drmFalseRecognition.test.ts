import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countAssignmentBlocks, countLevels, createAssignmentState, drawAssignment, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { buildClassResultsSnapshot, classCentreValue } from "../src/lib/classResults"
import { findHistogramBinIndex, formatStepValue, stepHistogramOptions } from "../src/lib/histogram"
import { browserScreenWakeLock, createScreenWakeLock, type ScreenWakeLockSentinelLike } from "../src/lib/screenWakeLock"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { keyboardLikelyFrom } from "../src/lib/useKeyboardLikely"
import { acceptedTaskVersions, isCurrentTaskVersion } from "../src/lib/taskVersionCompat"
import {
    buildDrmResolution,
    buildDrmTestForm,
    computeDrmSummary,
    controlThemes,
    decodeDrmLog,
    drmAssignmentFrom,
    drmLogCode,
    drmPracticeSchedule,
    drmStudySchedule,
    drmLanguagesOf,
    drmRunLanguage,
    drmThemeRowId,
    drmThemeValues,
    itemIdOf,
    parseItemId,
    reconcileSimulatedDrmSummary,
    responseOfSide,
    sideForKey,
    sideOfResponse,
    studyPhaseOf,
    studyThemes,
    wordOfItem,
    wordsShownAt,
    type DrmAssignment,
    type DrmCategory,
    type DrmEndRecord,
    type DrmQuestionRecord,
    type DrmRecord,
    type DrmResponse,
    type DrmTestItem
} from "../src/lib/tasks/drmLogic"
import { allLures, allStudyWords, DRM_MATERIAL, DRM_MATERIAL_SPEC, drmVariantFor, drmVariantOfVersion, isDrmMaterialVersion, type DrmMaterial } from "../src/lib/tasks/drmMaterials"
import { withinOneEdit } from "../src/lib/tasks/freeRecallLogic"
import { materialNoticeFor } from "../src/lib/tasks/material/notices"
import { indexedMaterialLanguage, materialLangTag, resolveMaterial } from "../src/lib/tasks/material/resolve"
import { summaryMaterialLanguage } from "../src/lib/tasks/material/summaryFields"
import { buildInstructorPresenterData, buildItemBreakdownSnapshot, getPresenterDefinition, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    DRM_ACCESSIBLE_VERSION,
    DRM_STRUCTURE,
    DRM_TASK_VERSION,
    DRM_THEME_PAIRS,
    DRM_TIMING,
    nearestChoice,
    taskDefinitions,
    taskVersionForConfig,
    validateDrmConfig,
    validateFontSizeJolConfig,
    type TaskAssignmentDesign
} from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"
import { messageAt, readMessages, RUNTIME_COPY_LOCALES } from "./helpers/messages"

const SUMMARY_KEY_LIMIT = 60
const SUMMARY_STRING_LIMIT = 400
const TIMESTAMP = "2026-10-14T10:00:00.000Z"

// --- hand-made runs ---------------------------------------------------------------------------

type Answer = DrmResponse | "timeout" | "hidden" | "blur"

function question(item: DrmTestItem, order: number, answer: Answer, rtMs = 900): DrmQuestionRecord {
    const base = { kind: "question" as const, isPractice: false, order, itemId: item.itemId, category: item.category, timestampIso: TIMESTAMP }
    if (answer === "timeout") return { ...base, outcome: "timeout", response: null, rtMs: null, inputMethod: null, invalidReason: null }
    if (answer === "hidden" || answer === "blur") return { ...base, outcome: "invalid", response: null, rtMs: null, inputMethod: null, invalidReason: answer }
    return { ...base, outcome: "answer", response: answer, rtMs, inputMethod: "key", invalidReason: null }
}

function end(assignment: DrmAssignment, outcome: Partial<DrmEndRecord> = {}): DrmEndRecord {
    return {
        kind: "end", materialVersion: DRM_MATERIAL.version, themePair: assignment.themePair, studyOrder: assignment.studyOrder, seenSide: assignment.seenSide,
        responseWindowMs: 6000, uiLanguage: "de", completed: true, studyInterrupted: false, interruptReason: null, interruptPhase: null,
        wordsShown: 24, studyWordMs: Array(24).fill(1200), onsetDriftMs: 4, pauses: 0, repeat: false, ...outcome
    }
}

const SA12: DrmAssignment = { themePair: "SA", studyOrder: "12", seenSide: "left" }

// a complete run: answer(item) for every question of the form
function run(answer: (item: DrmTestItem, index: number) => Answer, assignment: DrmAssignment = SA12, outcome: Partial<DrmEndRecord> = {}, random = seededRandom(7)): DrmRecord[] {
    const form = buildDrmTestForm(assignment, random)
    const practice: DrmQuestionRecord[] = [
        { kind: "question", isPractice: true, order: 1, itemId: "P1", category: "practiceOld", outcome: "answer", response: "seen", rtMs: 800, inputMethod: "key", invalidReason: null, timestampIso: TIMESTAMP },
        { kind: "question", isPractice: true, order: 2, itemId: "P2", category: "practiceNew", outcome: "timeout", response: null, rtMs: null, inputMethod: null, invalidReason: null, timestampIso: TIMESTAMP }
    ]
    return [...practice, ...form.map((item, index) => question(item, index + 1, answer(item, index))), end(assignment, outcome)]
}

// "seen" for these categories, "notSeen" for the others
const seenFor = (categories: DrmCategory[]) => (item: DrmTestItem): Answer => (categories.includes(item.category) ? "seen" : "notSeen")

// --- material --------------------------------------------------------------------------------

test("material: 48 unique study words, four theme words in no list, the practice apart, Scheibe in place of Flügel", () => {
    const words = allStudyWords()
    assert.equal(words.length, 48)
    assert.equal(new Set(words).size, 48)
    const lures = allLures()
    assert.deepEqual(lures, ["Schlaf", "Arzt", "Fenster", "Musik"])
    for (const lure of lures) assert.ok(!words.includes(lure), lure)
    const practice = [...DRM_MATERIAL.practice.study, ...DRM_MATERIAL.practice.test.map((item) => item.word)]
    assert.deepEqual(DRM_MATERIAL.practice.study, ["Ball", "Tomate"])
    assert.deepEqual(DRM_MATERIAL.practice.test, [{ word: "Ball", old: true }, { word: "Tunnel", old: false }])
    for (const word of practice) assert.ok(!words.includes(word) && !lures.includes(word), word)
    assert.equal(DRM_MATERIAL.version, "drm-de-own-v1")
    assert.equal(DRM_MATERIAL.themes.F.words[9], "Scheibe")
    assert.ok(!words.includes("Flügel"))
    // the binding order of the specification
    assert.deepEqual(DRM_MATERIAL.themes.S.words, ["Kissen", "Schnarchen", "Nacht", "Traum", "Decke", "Müdigkeit", "Matratze", "Gähnen", "Dösen", "Bett", "Ruhe", "Wecker"])
    assert.deepEqual(DRM_MATERIAL.themes.A.words, ["Praxis", "Diagnose", "Patient", "Rezept", "Untersuchung", "Klinik", "Stethoskop", "Behandlung", "Sprechstunde", "Impfstoff", "Gesundheit", "Medizin"])
    assert.deepEqual(DRM_MATERIAL.themes.F.words, ["Glas", "Vorhang", "Rahmen", "Aussicht", "Lüften", "Jalousie", "Gardine", "Durchblick", "Rollladen", "Scheibe", "Durchzug", "Verglasung"])
    assert.deepEqual(DRM_MATERIAL.themes.M.words, ["Melodie", "Rhythmus", "Konzert", "Geige", "Takt", "Klavier", "Sänger", "Lied", "Orchester", "Noten", "Trommel", "Kopfhörer"])
})

test("item ids: theme letter and list position, 00 for the theme word", () => {
    assert.equal(itemIdOf("S", 4), "S04")
    assert.equal(itemIdOf("M", 0), "M00")
    assert.deepEqual(parseItemId("F10"), { theme: "F", position: 10 })
    assert.equal(parseItemId("F13"), null)
    assert.equal(parseItemId("X01"), null)
    assert.equal(wordOfItem("F10"), "Scheibe")
    assert.equal(wordOfItem("A00"), "Arzt")
    assert.equal(wordOfItem("P1"), null)
})

// --- assignment ---------------------------------------------------------------------------------

test("assignment: theme pairs in blocks of six, the order alternating within each pair, the side in blocks of two", () => {
    const design = getAssignmentDesign(taskDefinitions.drm_false_recognition, {}) as TaskAssignmentDesign
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design.condition, undefined)
    assert.deepEqual(design.counterbalance?.map((factor) => [factor.key, factor.within ?? null]), [["themePair", null], ["studyOrder", "themePair"], ["seenSide", null]])
    for (let seed = 1; seed <= 80; seed++) {
        const random = seededRandom(seed)
        const state = createAssignmentState(design)
        const ordered: string[] = []
        for (let index = 0; index < 12; index++) {
            const assignment = allocateAssignment(design, state, `c${index}`, random) as unknown as DrmAssignment
            ordered.push(studyThemes(assignment).join(""))
            // every 6 starts: every pair once (each theme 3 x studied, 3 x not)
            if (index === 5) {
                assert.deepEqual(countLevels(state, design.counterbalance![0]), Object.fromEntries(DRM_THEME_PAIRS.map((pair) => [pair, 1])), `seed ${seed}`)
            }
        }
        // 12 starts: every ordered pair exactly once
        assert.equal(new Set(ordered).size, 12, `seed ${seed}: ${ordered.join(",")}`)
        for (const pair of DRM_THEME_PAIRS) {
            assert.deepEqual(countLevels(state, design.counterbalance![1], { key: "themePair", level: pair }), { "12": 1, "21": 1 }, `seed ${seed} ${pair}`)
        }
        assert.deepEqual(countLevels(state, design.counterbalance![2]), { left: 6, right: 6 })
        const counts = countAssignmentBlocks(design, state)
        assert.equal(counts.assigned, 12)
        assert.equal(counts.factors.find((factor) => factor.key === "studyOrder")?.within?.key, "themePair")
    }
    // /try draws every factor at random
    const drawn = drawAssignment(design, seededRandom(3))
    assert.ok(DRM_THEME_PAIRS.includes(drawn.themePair as never) && ["12", "21"].includes(drawn.studyOrder) && ["left", "right"].includes(drawn.seenSide))
    // a missing or foreign level is drawn on the device
    const local = drmAssignmentFrom({ themePair: "XY" }, seededRandom(5))
    assert.ok(DRM_THEME_PAIRS.includes(local.themePair))
    assert.deepEqual(drmAssignmentFrom({ themePair: "FM", studyOrder: "21", seenSide: "right" }), { themePair: "FM", studyOrder: "21", seenSide: "right" })
})

test("studied and control themes follow the pair and the order", () => {
    assert.deepEqual(studyThemes({ themePair: "SA", studyOrder: "12" }), ["S", "A"])
    assert.deepEqual(studyThemes({ themePair: "SA", studyOrder: "21" }), ["A", "S"])
    assert.deepEqual(controlThemes("SA"), ["F", "M"])
    assert.deepEqual(controlThemes("AM"), ["S", "F"])
})

test("the side of Seen: F is the left button, J the right one", () => {
    assert.equal(sideOfResponse("seen", "left"), "left")
    assert.equal(sideOfResponse("notSeen", "left"), "right")
    assert.equal(sideOfResponse("seen", "right"), "right")
    assert.equal(responseOfSide("left", "right"), "notSeen")
    assert.equal(responseOfSide("right", "right"), "seen")
    assert.equal(sideForKey({ key: "f", code: "KeyF" }), "left")
    assert.equal(sideForKey({ key: "J" }), "right")
    assert.equal(sideForKey({ key: "k", code: "KeyK" }), null)
})

// --- the test form ---------------------------------------------------------------------------

test("test form: the four theme words first in two mixed blocks, then 12 old and 12 new words with at most three of a kind in a row", () => {
    const random = seededRandom(2026)
    for (const themePair of DRM_THEME_PAIRS) {
        for (const studyOrder of ["12", "21"] as const) {
            const assignment = { themePair, studyOrder }
            const studied = studyThemes(assignment)
            const control = controlThemes(themePair)
            for (let draw = 0; draw < 200; draw++) {
                const form = buildDrmTestForm(assignment, random)
                assert.equal(form.length, DRM_STRUCTURE.QUESTIONS)
                const lures = form.slice(0, 4)
                assert.ok(lures.every((item) => item.position === 0))
                for (const block of [lures.slice(0, 2), lures.slice(2, 4)]) {
                    assert.deepEqual(block.map((item) => item.category).sort(), ["lureStudied", "lureUnstudied"])
                }
                assert.deepEqual(lures.filter((item) => item.category === "lureStudied").map((item) => item.theme).sort(), [...studied].sort())
                assert.deepEqual(lures.filter((item) => item.category === "lureUnstudied").map((item) => item.theme).sort(), [...control].sort())
                const singles = form.slice(4)
                const old = singles.filter((item) => item.category === "old")
                const fresh = singles.filter((item) => item.category === "new")
                assert.equal(old.length, 12)
                assert.equal(fresh.length, 12)
                assert.deepEqual(old.map((item) => item.itemId).sort(), studied.flatMap((theme) => [2, 4, 6, 8, 10, 12].map((position) => itemIdOf(theme, position))).sort())
                assert.deepEqual(fresh.map((item) => item.itemId).sort(), control.flatMap((theme) => [2, 4, 6, 8, 10, 12].map((position) => itemIdOf(theme, position))).sort())
                assert.ok(longestRun(singles, (item) => item.category) <= 3)
                for (const item of form) assert.equal(item.word, wordOfItem(item.itemId))
            }
        }
    }
})

test("test form: over 10,000 draws never more than three equal categories in a row, every word once", () => {
    const random = seededRandom(99)
    const blockOrders = new Set<string>()
    for (let draw = 0; draw < 10000; draw++) {
        const form = buildDrmTestForm(SA12, random)
        const singles = form.slice(4)
        assert.ok(longestRun(singles, (item) => item.category) <= 3, `draw ${draw}`)
        assert.equal(new Set(form.map((item) => item.itemId)).size, 28)
        blockOrders.add(form.slice(0, 4).map((item) => item.itemId).join(","))
    }
    // the theme words take every arrangement of the blocks (2 x 2 dealings x 2 x 2 orders)
    assert.equal(blockOrders.size, 16)
})

// --- the study schedule -------------------------------------------------------------------------

test("study schedule: 1000 ms fixation, 12 words of 1200 + 300 ms per list, 3000 ms Next list, 41 s in all", () => {
    const events = drmStudySchedule()
    assert.equal(events[events.length - 1].step, "end")
    assert.equal(events[events.length - 1].at, 41000)
    assert.equal(events.filter((event) => event.step === "word").length, 24)
    assert.deepEqual(events.slice(0, 4).map((event) => [event.step, event.at]), [["fixation", 0], ["word", 1000], ["blank", 2200], ["word", 2500]])
    const next = events.find((event) => event.step === "next")
    assert.equal(next?.at, 19000)
    assert.equal(events.find((event) => event.step === "fixation" && event.list === 1)?.at, 22000)
    // every word 1200 ms, every word onset on its plan from the start
    events.forEach((event, index) => {
        if (event.step === "word") assert.equal(events[index + 1].at - event.at, DRM_TIMING.WORD_MS)
    })
    assert.equal(studyPhaseOf({ step: "word", list: 0 }), "list1")
    assert.equal(studyPhaseOf({ step: "next", list: 0 }), "nextList")
    assert.equal(studyPhaseOf({ step: "fixation", list: 1 }), "fixation2")
    assert.equal(wordsShownAt(events, events.findIndex((event) => event.step === "word" && event.list === 0 && event.index === 4)), 5)
    const practice = drmPracticeSchedule()
    assert.deepEqual(practice.map((event) => [event.step, event.at]), [["word", 0], ["blank", 1200], ["word", 1500], ["blank", 2700], ["end", 3000]])
})

// --- scoring --------------------------------------------------------------------------------------

test("control case: both studied theme words seen, both unstudied not seen gives +100 points", () => {
    const summary = computeDrmSummary(run(seenFor(["lureStudied", "old"])))
    assert.equal(summary.comparisonComplete, true)
    assert.equal(summary.lureStudiedPct, 100)
    assert.equal(summary.lureUnstudiedPct, 0)
    assert.equal(summary.lureEffect, 100)
    assert.equal(summary.hitRate, 100)
    assert.equal(summary.faRate, 0)
    assert.equal(summary.hitsYes, 12)
    assert.equal(summary.hitsAnswered, 12)
    assert.equal(summary.newYes, 0)
    assert.equal(summary.newAnswered, 12)
    // per theme: the studied themes S and A seen, F and M not, in the condition each one had
    assert.equal(summary.lureSStudiedPct, 100)
    assert.equal(summary.lureAStudiedPct, 100)
    assert.equal(summary.lureFUnstudiedPct, 0)
    assert.equal(summary.lureMUnstudiedPct, 0)
    assert.equal(summary.lureSUnstudiedPct, null)
    assert.equal(summary.lureFStudiedPct, null)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.studiedThemes, "SA")
    assert.equal(summary.practiceAnswered, 1)
})

test("control case: one of two seen on both sides gives 0 points", () => {
    const seen = new Set(["S00", "F00"])
    const summary = computeDrmSummary(run((item) => (item.position === 0 ? (seen.has(item.itemId) ? "seen" : "notSeen") : "notSeen")))
    assert.equal(summary.lureStudiedPct, 50)
    assert.equal(summary.lureUnstudiedPct, 50)
    assert.equal(summary.lureEffect, 0)
})

test("a missing theme-word answer gives no main value; timeouts count as neither seen nor not seen", () => {
    for (const missing of ["timeout", "hidden", "blur"] as const) {
        const summary = computeDrmSummary(run((item) => (item.itemId === "S00" ? missing : item.category === "lureUnstudied" ? "seen" : "notSeen")))
        assert.equal(summary.comparisonComplete, false, missing)
        assert.equal(summary.lureEffect, null)
        assert.equal(summary.lureStudiedPct, null)
        assert.equal(summary.lureUnstudiedPct, null)
        // the answers there are stay visible one by one
        assert.equal(summary.lureStudiedN, 1)
        assert.equal(summary.lureStudiedYes, 0)
        assert.equal(summary.lureUnstudiedN, 2)
        assert.equal(summary.lureUnstudiedYes, 2)
        assert.equal(summary.lureSStudiedPct, null)
        assert.equal(summary.lureAStudiedPct, 0)
        assert.equal(summary.timeoutCount, missing === "timeout" ? 1 : 0)
        assert.equal(summary.invalidCount, missing === "timeout" ? 0 : 1)
        assert.equal(summary.answeredCount, 27)
        // nothing is excluded for it
        assert.equal(summary.qualityExclude, false)
    }
})

test("hit and false-alarm rates need 9 of 12 answered; the denominators stay visible", () => {
    const withTimeouts = (count: number) => (item: DrmTestItem, index: number): Answer => {
        if (item.category === "old") {
            const oldIndex = buildDrmTestForm(SA12, seededRandom(7)).slice(0, index + 1).filter((entry) => entry.category === "old").length
            return oldIndex <= count ? "timeout" : "seen"
        }
        return "notSeen"
    }
    const eight = computeDrmSummary(run(withTimeouts(4)))
    assert.equal(eight.hitsAnswered, 8)
    assert.equal(eight.hitsYes, 8)
    assert.equal(eight.hitRate, null)
    const nine = computeDrmSummary(run(withTimeouts(3)))
    assert.equal(nine.hitsAnswered, 9)
    assert.equal(nine.hitRate, 100)
    // 2 of 9 seen: 22.22 %
    const some = computeDrmSummary(run((item, index) => {
        if (item.category !== "old") return "notSeen"
        const oldIndex = buildDrmTestForm(SA12, seededRandom(7)).slice(0, index + 1).filter((entry) => entry.category === "old").length
        return oldIndex <= 3 ? "timeout" : oldIndex <= 5 ? "seen" : "notSeen"
    }))
    assert.equal(some.hitRate, 22.22)
})

test("an interrupted study phase and a repeat leave the class figures; nothing else does", () => {
    const interrupted = computeDrmSummary([end(SA12, { completed: false, studyInterrupted: true, interruptReason: "blur", interruptPhase: "list1", wordsShown: 5 })])
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.interruptReason, "blur")
    assert.equal(interrupted.interruptPhase, "list1")
    assert.equal(interrupted.wordsShown, 5)
    assert.equal(interrupted.complete, false)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(interrupted.lureEffect, null)
    assert.equal(interrupted.hitRate, null)
    assert.equal(interrupted.lureLog, null)
    const repeat = computeDrmSummary(run(seenFor(["lureStudied"]), SA12, { repeat: true }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    // its values are kept (the CSV), the server keeps it apart
    assert.equal(repeat.lureEffect, 100)
    // no false recognition, few hits, a reversed difference: never excluded
    for (const answer of [() => "notSeen" as const, seenFor(["lureUnstudied"])]) {
        assert.equal(computeDrmSummary(run(answer)).qualityExclude, false)
    }
})

test("summary shape: at most 60 keys, every string within 400 characters, the logs decode to the run", () => {
    // the worst case: the slowest answers of the accessible mode
    const records = run(seenFor(["old", "lureStudied"]), { themePair: "AF", studyOrder: "21", seenSide: "right" })
    const slow = records.map((record) => (record.kind === "question" && record.outcome === "answer" ? { ...record, rtMs: 9999 } : record))
    const summary = computeDrmSummary(slow)
    const keys = Object.keys(summary)
    assert.ok(keys.length <= SUMMARY_KEY_LIMIT, `${keys.length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= SUMMARY_STRING_LIMIT, `${key}: ${value.length}`)
    }
    assert.equal((summary.lureLog ?? "").split("|").length, 4)
    assert.equal((summary.testLog ?? "").split("|").length, 24)
    // the frozen order is in the logs; the cells start with a letter (no formula)
    const decoded = [...decodeDrmLog(summary.lureLog), ...decodeDrmLog(summary.testLog)]
    const form = slow.filter((record): record is DrmQuestionRecord => record.kind === "question" && !record.isPractice)
    assert.deepEqual(decoded.map((entry) => entry.itemId), form.map((record) => record.itemId))
    assert.match(summary.lureLog ?? "", /^[SAFM]/)
    assert.match(summary.testLog ?? "", /^[SAFM]/)
    assert.equal(decoded[0].rtMs, 9999)
    // no words in the summary
    for (const word of [...allStudyWords(), ...allLures()]) {
        for (const value of Object.values(summary)) {
            if (typeof value === "string") assert.ok(!value.includes(word), word)
        }
    }
})

test("log codes: item, category, answer and time", () => {
    const item = (category: DrmCategory): DrmTestItem => ({ itemId: "S00", theme: "S", position: 0, category, word: "Schlaf" })
    assert.equal(drmLogCode(question(item("lureStudied"), 1, "seen", 812.7)), "S00CY812")
    assert.equal(drmLogCode(question(item("lureUnstudied"), 1, "notSeen", 1043)), "S00KN1043")
    assert.equal(drmLogCode(question(item("old"), 1, "timeout")), "S00OT")
    assert.equal(drmLogCode(question(item("new"), 1, "hidden")), "S00NH")
    assert.equal(drmLogCode(question(item("new"), 1, "blur")), "S00NB")
    assert.deepEqual(decodeDrmLog("S00CY812|F06NT|A04OB"), [
        { itemId: "S00", theme: "S", position: 0, category: "lureStudied", outcome: "answer", response: "seen", invalidReason: null, rtMs: 812 },
        { itemId: "F06", theme: "F", position: 6, category: "new", outcome: "timeout", response: null, invalidReason: null, rtMs: null },
        { itemId: "A04", theme: "A", position: 4, category: "old", outcome: "invalid", response: null, invalidReason: "blur", rtMs: null }
    ])
    assert.deepEqual(decodeDrmLog("=cmd|X"), [])
})

test("the resolution: the studied lists in order, the four theme words marked, every question in its order", () => {
    const summary = computeDrmSummary(run(seenFor(["lureStudied"]), { themePair: "SM", studyOrder: "21", seenSide: "left" }))
    const resolution = buildDrmResolution(summary)
    assert.ok(resolution)
    assert.deepEqual(resolution!.lists.map((list) => list.theme), ["M", "S"])
    assert.deepEqual(resolution!.lists[0].words, DRM_MATERIAL.themes.M.words)
    assert.deepEqual(resolution!.lures.map((lure) => [lure.word, lure.studied, lure.entry?.response]), [["Musik", true, "seen"], ["Schlaf", true, "seen"], ["Arzt", false, "notSeen"], ["Fenster", false, "notSeen"]])
    assert.equal(resolution!.questions.length, 28)
    assert.ok(resolution!.questions.slice(0, 4).every((entry) => entry.category === "lureStudied" || entry.category === "lureUnstudied"))
    assert.equal(buildDrmResolution({ themePair: null, studyOrder: null, lureLog: null, testLog: null }), null)
})

test("an interrupted run's resolution: the lists it was to study in order and the four theme words, no answers", () => {
    const interrupted = computeDrmSummary([end({ themePair: "AF", studyOrder: "21", seenSide: "right" }, { completed: false, studyInterrupted: true, interruptReason: "hidden", interruptPhase: "list1", wordsShown: 3 })])
    assert.equal(interrupted.complete, false)
    assert.equal(interrupted.lureLog, null)
    const resolution = buildDrmResolution(interrupted)
    assert.ok(resolution)
    assert.equal(resolution!.lists.length, 2)
    assert.deepEqual(resolution!.lists.map((list) => list.theme), ["F", "A"])
    assert.deepEqual(resolution!.lists[1].words, DRM_MATERIAL.themes.A.words)
    assert.deepEqual(resolution!.lures.map((lure) => [lure.word, lure.studied, lure.entry]), [["Fenster", true, null], ["Arzt", true, null], ["Schlaf", false, null], ["Musik", false, null]])
    assert.equal(resolution!.questions.length, 0)
})

// --- settings and versions ---------------------------------------------------------------------

test("the response window: 6 s standard, 10 s an accessible mode with its own version, never pooled", () => {
    assert.deepEqual(validateDrmConfig({}), { responseWindowS: 6 })
    assert.deepEqual(validateDrmConfig({ responseWindowS: 10 }), { responseWindowS: 10 })
    assert.deepEqual(validateDrmConfig({ responseWindowS: 9 }), { responseWindowS: 10 })
    assert.deepEqual(validateDrmConfig({ responseWindowS: 7 }), { responseWindowS: 6 })
    // a tie goes to the larger value
    assert.deepEqual(validateDrmConfig({ responseWindowS: 8 }), { responseWindowS: 10 })
    assert.deepEqual(validateDrmConfig({ responseWindowS: "garbage" }), { responseWindowS: 6 })
    const definition = taskDefinitions.drm_false_recognition
    assert.equal(taskVersionForConfig(definition, {}), DRM_TASK_VERSION)
    assert.equal(taskVersionForConfig(definition, { responseWindowS: 10 }), DRM_ACCESSIBLE_VERSION)
    assert.deepEqual(acceptedTaskVersions("drm_false_recognition"), ["1.0", "1.0-a10"])
    assert.equal(isCurrentTaskVersion("drm_false_recognition", "1.0-a10"), false)
    // the shared snap keeps the font-size task's rule (45 or 60 s, 52.5 to 60)
    assert.equal(nearestChoice(52.5, [45, 60], 60), 60)
    assert.equal(nearestChoice(52.4, [45, 60], 60), 45)
    assert.equal(nearestChoice(Infinity, [45, 60], 60), 60)
    assert.deepEqual(validateFontSizeJolConfig({ recallSeconds: 0 }), { recallSeconds: 45 })
    assert.deepEqual(validateFontSizeJolConfig({ recallSeconds: "x" }), { recallSeconds: 60 })
})

test("the definition: experimental, neutral student name, task buttons in portrait, held until the reveal, ranked as an effect in steps", () => {
    const definition = taskDefinitions.drm_false_recognition
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Recognising Words")
    assert.equal(definition.instructorName, "DRM: semantic lists and false recognition")
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.measure, undefined)
    assert.deepEqual(definition.distribution.steps, { min: -100, max: 100, step: 50, signed: true })
    assert.equal(definition.distribution.getValue({ lureEffect: 50 }), 50)
    assert.equal(definition.distribution.getValue({ lureEffect: null }), null)
    // nothing before the resolution names themes or false memories
    const info = taskLibraryInfo.drm_false_recognition
    for (const text of [definition.displayName, definition.description, info.principle, definition.mobileTouchHint]) {
        assert.doesNotMatch(text, /theme|lure|false|critical|Schlaf|Arzt|Fenster|Musik/i, text)
    }
    assert.equal(info.categoryId, "working_memory")
})

test("duration: about 2 min typical, the specification's 246.4 s plus screens at the limit, the accessible mode separately", () => {
    assert.equal(estimateTaskDurationMs("drm_false_recognition"), 114900)
    assert.equal(estimateTaskDurationMs("drm_false_recognition", undefined, "limit"), 258900)
    const practice = DRM_STRUCTURE.PRACTICE_WORDS * (DRM_TIMING.WORD_MS + DRM_TIMING.BLANK_MS) + DRM_STRUCTURE.PRACTICE_QUESTIONS * (6000 + DRM_TIMING.QUESTION_BLANK_MS)
    const schedule = drmStudySchedule()
    const study = schedule[schedule.length - 1].at
    const testMs = DRM_STRUCTURE.QUESTIONS * (DRM_TIMING.QUESTION_FIXATION_MS + 6000 + DRM_TIMING.QUESTION_BLANK_MS)
    assert.equal(practice, 15600)
    assert.equal(study, 41000)
    assert.equal(testMs, 184800)
    assert.equal(practice + study + DRM_TIMING.TRANSITION_MS + testMs, 246400)
    assert.equal(estimateTaskDurationMs("drm_false_recognition", { responseWindowS: 10 }, "limit"), 378900)
    assert.deepEqual(getTaskDurationRange("drm_false_recognition"), { min: 2, max: 2.5, slowMax: 4.5 })
    assert.deepEqual(getTaskDurationRange("drm_false_recognition", { responseWindowS: 10 }), { min: 2, max: 2.5, slowMax: 6.5 })
    assert.deepEqual(getTaskDurationLabel("drm_false_recognition", { responseWindowS: 10 }), { kind: "range", min: 2, max: 2.5, slowMax: 6.5, typicalMinutes: 2 })
})

test("the runtime copy never changes a word of the lists, the theme words or the practice", () => {
    const words = [...allStudyWords(), ...allLures(), ...DRM_MATERIAL.practice.study, ...DRM_MATERIAL.practice.test.map((item) => item.word)]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "drm_false_recognition", section)
            for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
    const runner = getRuntimeReplacementTable("de", "drm_false_recognition", "runner")
    assert.equal(applyRuntimeReplacements("Seen", runner), "Gesehen")
    assert.equal(applyRuntimeReplacements("Not seen", runner), "Nicht gesehen")
    assert.equal(applyRuntimeReplacements("Question ", runner), "Frage ")
    assert.equal(applyRuntimeReplacements(" of 28", runner), " von 28")
    assert.equal(applyRuntimeReplacements("Next list", runner), "Nächste Liste")
    assert.equal(applyRuntimeReplacements("No answer recorded", runner), "Keine Antwort erfasst")
    assert.equal(applyRuntimeReplacements("Decide now for each word whether it appeared in the two lists.", runner), "Entscheide jetzt für jedes Wort, ob es in den beiden Listen vorkam.")
    const summary = getRuntimeReplacementTable("de", "drm_false_recognition", "summary")
    assert.equal(applyRuntimeReplacements("Studied words recognised", summary), "Gelernte Wörter erkannt")
    assert.equal(applyRuntimeReplacements("Show the lists and test words", summary), "Listen und Testwörter ansehen")
    const instructions = getRuntimeReplacementTable("de", "drm_false_recognition", "instructions")
    assert.match(applyRuntimeReplacements("You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.", instructions), /^Du siehst zwei kurze Wortlisten\. Merke dir die Wörter möglichst gut\./)
})

// --- the class view ------------------------------------------------------------------------------

// a complete run with the theme words given by itemId (S00, A00, F00, M00 -> seen)
function classRun(assignment: DrmAssignment, seenLures: string[], random: () => number, hits = 9): Record<string, unknown> {
    let oldCount = 0
    return computeDrmSummary(run((item) => {
        if (item.position === 0) return seenLures.includes(item.itemId) ? "seen" : "notSeen"
        if (item.category === "old") {
            oldCount++
            return oldCount <= hits ? "seen" : "notSeen"
        }
        return "notSeen"
    }, assignment, {}, random)) as unknown as Record<string, unknown>
}

test("presenter: the hero is the mean of the personal differences with a t-interval; four bars with their own n", () => {
    const random = seededRandom(11)
    const summaries = [
        classRun({ themePair: "SA", studyOrder: "12", seenSide: "left" }, ["S00", "A00"], random),
        classRun({ themePair: "SF", studyOrder: "21", seenSide: "right" }, ["S00"], random),
        classRun({ themePair: "AM", studyOrder: "12", seenSide: "left" }, ["A00", "S00"], random),
        classRun({ themePair: "FM", studyOrder: "21", seenSide: "right" }, [], random),
        classRun({ themePair: "AF", studyOrder: "12", seenSide: "left" }, ["A00", "F00", "M00"], random),
        // an incomplete comparison: in the bars of the rates, not in the headline
        computeDrmSummary(run((item) => (item.itemId === "S00" ? "timeout" : item.category === "old" ? "seen" : "notSeen"))) as unknown as Record<string, unknown>
    ]
    const effects = summaries.map((summary) => summary.lureEffect).filter((value): value is number => typeof value === "number")
    assert.deepEqual(effects, [100, 50, 0, 0, 50])
    const presenter = buildInstructorPresenterData("drm_false_recognition", summaries) as InstructorPresenterSnapshot
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 5)
    assert.equal(presenter.hero.metric?.mean, 40)
    assert.ok((presenter.hero.metric?.ciLow ?? 0) < 40 && (presenter.hero.metric?.ciHigh ?? 0) > 40)
    assert.equal(presenter.hero.value.unitLabelKey, "pages.instructorSession.results.presenter.units.points")
    assert.equal(presenter.plot?.domain, "percent")
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["hit", "falseAlarm", "lureStudied", "lureUnstudied"])
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [6, 6, 5, 5])
    assert.equal(presenter.plot?.showCounts, true)
    assert.equal(presenter.plot?.bars, true)
    assert.equal(presenter.plot?.series[2].metric?.mean, 60)
    assert.equal(presenter.plot?.series[3].metric?.mean, 20)
    assert.equal(presenter.smallGroup, undefined)
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 0], ["interrupted", 0], ["incomplete", 1]])
    // the methods block
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.validPersons, 5)
    assert.equal(rows.incomplete, 1)
    assert.equal(rows.responseWindow, 6000)
    assert.equal(rows.timeouts, 1)
})

test("presenter: the per-theme table, the theme-balanced value, a missing cell and the imbalance notice", () => {
    const random = seededRandom(12)
    // six persons, one of each pair (studied first in pair order): every theme 3 x studied, 3 x not
    const seenLures: Record<string, string[]> = { SA: ["S00", "A00"], SF: ["S00"], SM: ["M00"], AF: ["A00", "F00"], AM: [], FM: ["F00", "S00"] }
    const balanced = DRM_THEME_PAIRS.map((pair) => classRun({ themePair: pair, studyOrder: "12", seenSide: "left" }, seenLures[pair], random))
    const presenter = buildInstructorPresenterData("drm_false_recognition", balanced) as InstructorPresenterSnapshot
    const breakdown = presenter.itemBreakdown
    assert.ok(breakdown)
    assert.equal(breakdown!.count, 6)
    assert.deepEqual(breakdown!.rows.map((row) => row.label), ["Schlaf", "Arzt", "Fenster", "Musik"])
    assert.deepEqual(breakdown!.rows.map((row) => row.cells.map((cell) => cell?.count)), [[3, 3], [3, 3], [3, 3], [3, 3]])
    assert.equal(breakdown!.imbalanced, false)
    // S studied in SA, SF, SM: seen 2 of 3; not studied in AF, AM, FM: seen 1 of 3 (FM)
    assert.ok(Math.abs((breakdown!.rows[0].cells[0]?.mean ?? 0) - 200 / 3) < 1e-9)
    assert.ok(Math.abs((breakdown!.rows[0].cells[1]?.mean ?? 0) - 100 / 3) < 1e-9)
    // Wilson intervals inside 0-100
    for (const row of breakdown!.rows) for (const cell of row.cells) assert.ok(cell && cell.ciLow >= 0 && cell.ciHigh <= 100)
    // the mean over the four themes of studied minus not studied equals the hero with balanced cells
    assert.ok(breakdown!.balanced.amount !== null)
    assert.ok(Math.abs((breakdown!.balanced.amount as number) - (presenter.hero.metric?.mean ?? NaN)) < 0.01)
    assert.equal(breakdown!.balanced.missingKey, undefined)
    assert.equal(breakdown!.difference?.labelKey, "pages.instructorSession.results.presenter.labels.drmThemeDifference")

    // one more person: the cells differ
    const seven = [...balanced, classRun({ themePair: "SA", studyOrder: "21", seenSide: "right" }, ["S00"], random)]
    const uneven = buildInstructorPresenterData("drm_false_recognition", seven) as InstructorPresenterSnapshot
    assert.equal(uneven.itemBreakdown?.imbalanced, true)
    assert.equal(uneven.itemBreakdown?.imbalanceKey, "pages.instructorSession.results.presenter.itemBreakdownImbalance.drm_false_recognition")
    assert.ok(uneven.itemBreakdown?.balanced.amount !== null)

    // two persons of the same pair: Fenster and Musik never studied -> no balanced value
    const twoSame = [classRun(SA12, ["S00"], random), classRun({ themePair: "SA", studyOrder: "21", seenSide: "right" }, ["A00"], random)]
    const missing = buildInstructorPresenterData("drm_false_recognition", twoSame) as InstructorPresenterSnapshot
    assert.equal(missing.itemBreakdown?.rows[2].cells[0], null)
    assert.equal(missing.itemBreakdown?.balanced.amount, null)
    assert.equal(missing.itemBreakdown?.balanced.missingKey, "pages.instructorSession.results.presenter.itemBreakdownMissing.drm_false_recognition")
    // a small group: the specification's line
    assert.equal(missing.smallGroup, true)
    assert.equal(missing.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.drm_false_recognition")

    // never published
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published.itemBreakdown, undefined)
    assert.equal(published.methods, undefined)
})

test("presenter: nobody with a complete comparison gives the specification's empty text; one value is a single observation", () => {
    const incomplete = computeDrmSummary(run((item) => (item.itemId === "M00" ? "blur" : "seen"))) as unknown as Record<string, unknown>
    const empty = buildInstructorPresenterData("drm_false_recognition", [incomplete]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.drm_false_recognition")
    assert.equal(empty.hero.metric, null)
    assert.equal(empty.itemBreakdown, undefined)
    // only excluded runs (an interrupted study phase): the same text
    const interrupted = computeDrmSummary([end(SA12, { completed: false, studyInterrupted: true, interruptReason: "hidden", interruptPhase: "list2", wordsShown: 17 })]) as unknown as Record<string, unknown>
    const allExcluded = buildInstructorPresenterData("drm_false_recognition", [], undefined, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(allExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.drm_false_recognition")
    assert.equal(allExcluded.mainResult?.reasons?.find((reason) => reason.id === "interrupted")?.count, 1)
    const one = buildInstructorPresenterData("drm_false_recognition", [classRun(SA12, ["S00"], seededRandom(1))]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    // every series holds the one person's value: the figure is that person's
    assert.equal(one.plot?.singleObservation, true)
    // the specification's small-group line also at one value, beside the marker
    assert.equal(one.smallGroup, true)
    assert.equal(one.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.drm_false_recognition")
    // other tasks keep the line from two values (tests/colorReport.test.ts)
})

test("presenter: one complete comparison beside rates of more people keeps the class-means figure; the hero and its two bars are the single observation", () => {
    const random = seededRandom(21)
    const lureTimeout = (theme: string) => computeDrmSummary(run((item) => (item.itemId === theme ? "timeout" : item.category === "old" ? "seen" : "notSeen"), SA12, {}, random)) as unknown as Record<string, unknown>
    const summaries = [classRun(SA12, ["S00"], random), lureTimeout("S00"), lureTimeout("F00")]
    const presenter = buildInstructorPresenterData("drm_false_recognition", summaries) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 1)
    assert.equal(presenter.singleObservation, true)
    assert.notEqual(presenter.plot?.singleObservation, true)
    assert.deepEqual(presenter.plot?.series.map((series) => [series.id, series.metric?.count, series.singleObservation === true]), [["hit", 3, false], ["falseAlarm", 3, false], ["lureStudied", 1, true], ["lureUnstudied", 1, true]])
    assert.equal(presenter.smallGroup, true)
    // two complete comparisons: class means everywhere, no marker
    const two = buildInstructorPresenterData("drm_false_recognition", [...summaries, classRun(SA12, ["A00"], random)]) as InstructorPresenterSnapshot
    assert.equal(two.singleObservation, undefined)
    assert.ok(two.plot?.series.every((series) => series.singleObservation === undefined))
})

test("presenter: the hero's interval stops at -100 and +100 points", () => {
    const random = seededRandom(22)
    const summaries = [classRun(SA12, ["S00", "A00"], random), classRun(SA12, [], random)]
    const presenter = buildInstructorPresenterData("drm_false_recognition", summaries) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.mean, 50)
    // unclamped: 50 +- 12.71 * 50
    assert.equal(presenter.hero.metric?.ciLow, -100)
    assert.equal(presenter.hero.metric?.ciHigh, 100)
    assert.deepEqual(presenter.hero.value.bounds, { min: -100, max: 100 })
    // the theme-word bars stay shares within 0-100
    for (const series of presenter.plot?.series ?? []) assert.ok(!series.metric || (series.metric.ciLow >= 0 && series.metric.ciHigh <= 100))
})

test("the class value is the equal-weighted mean everywhere: hero, student class card and publication", () => {
    const random = seededRandom(23)
    const effects = [100, 100, 100, -100, -100]
    const summaries = effects.map((effect) => classRun(SA12, effect === 100 ? ["S00", "A00"] : ["F00", "M00"], random))
    assert.deepEqual(summaries.map((summary) => summary.lureEffect), effects)
    const distribution = taskDefinitions.drm_false_recognition.distribution
    assert.equal(distribution.classCentre, "mean")
    const presenter = buildInstructorPresenterData("drm_false_recognition", summaries) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.mean, 20)
    // publish.ts: headlineMetric = classCentreValue(values, classCentre)
    assert.equal(classCentreValue(effects, distribution.classCentre), 20)
    // the student's class card (api/session: centre = distribution.classCentre)
    const snapshot = buildClassResultsSnapshot(effects, 5, undefined, { integerBins: stepHistogramOptions(distribution.steps!), centre: distribution.classCentre })
    assert.equal(snapshot.centre, "mean")
    assert.equal(snapshot.mean, 20)
    assert.equal(formatStepValue(snapshot.mean!, true), "+20")
    assert.equal(formatStepValue(54.1666, true), "+54.2")
})

test("the per-theme values of a person: one value per theme in the condition it had", () => {
    const summary = computeDrmSummary(run(seenFor(["lureStudied"]), { themePair: "AM", studyOrder: "21", seenSide: "left" })) as unknown as Record<string, unknown>
    assert.deepEqual(drmThemeValues(summary).sort((a, b) => a.itemId.localeCompare(b.itemId)), [
        { itemId: "A", columnId: "studied", value: 100 },
        { itemId: "F", columnId: "unstudied", value: 0 },
        { itemId: "M", columnId: "studied", value: 100 },
        { itemId: "S", columnId: "unstudied", value: 0 }
    ])
})

test("the student's class card: one row per step from -100 to +100, the marker on the own step", () => {
    const steps = taskDefinitions.drm_false_recognition.distribution.steps!
    const snapshot = buildClassResultsSnapshot([100, 50, 50, 0, -50, 50], 6, undefined, { integerBins: stepHistogramOptions(steps), centre: taskDefinitions.drm_false_recognition.distribution.classCentre })
    assert.deepEqual(snapshot.bins?.map((bin) => [bin.start, bin.count]), [[-100, 0], [-50, 1], [0, 1], [50, 3], [100, 1]])
    // the card's centre is the class mean (as the dashboard's headline)
    assert.equal(snapshot.centre, "mean")
    assert.ok(Math.abs((snapshot.mean ?? 0) - 200 / 6) < 1e-9)
    assert.deepEqual(snapshot.bins?.map((bin) => formatStepValue(bin.start, steps.signed)), ["-100", "-50", "0", "+50", "+100"])
    assert.equal(findHistogramBinIndex(snapshot.bins!, -50), 1)
    assert.equal(findHistogramBinIndex(snapshot.bins!, 100), 4)
    assert.equal(formatStepValue(25, true), "+25")
    assert.equal(formatStepValue(12.5, true), "+12.5")
    // under five scored values: counts only
    assert.equal(buildClassResultsSnapshot([100, 50], 2, undefined, { integerBins: stepHistogramOptions(steps) }).bins, null)
})

// --- rehearsal ----------------------------------------------------------------------------------

test("simulate class: fresh complete runs of the assigned themes, order and side, scored by the task", () => {
    const seed = computeDrmSummary(run(seenFor(["lureStudied", "old"]), SA12, { responseWindowMs: 10000, uiLanguage: "en" })) as unknown as Record<string, unknown>
    const design = getAssignmentDesign(taskDefinitions.drm_false_recognition, {}) as TaskAssignmentDesign
    const state = createAssignmentState(design)
    const random = seededRandom(31)
    const seedEvent: SummaryEvent = {
        version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "s", taskName: "drm_false_recognition", taskVersion: "1.0-a10",
        summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 28, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: TIMESTAMP
    }
    const ordered = new Set<string>()
    for (let index = 0; index < 24; index++) {
        const assignment = allocateAssignment(design, state, `sim${index}`, random)
        const event = buildSimulatedSummaryEvent(seedEvent, { assignment, rng: random })
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.themePair, assignment.themePair)
        assert.equal(summary.studyOrder, assignment.studyOrder)
        assert.equal(summary.seenSide, assignment.seenSide)
        assert.equal(summary.responseWindowMs, 10000)
        assert.equal(summary.complete, true)
        assert.equal(summary.repeat, false)
        assert.equal(summary.qualityExclude, false)
        ordered.add(String(summary.studiedThemes))
        const studied = studyThemes({ themePair: assignment.themePair as DrmAssignment["themePair"], studyOrder: assignment.studyOrder as DrmAssignment["studyOrder"] })
        for (const theme of ["S", "A", "F", "M"] as const) {
            const isStudied = studied.includes(theme)
            assert.equal(summary[`lure${theme}${isStudied ? "Unstudied" : "Studied"}Pct`], null, `${theme}`)
            const value = summary[`lure${theme}${isStudied ? "Studied" : "Unstudied"}Pct`]
            assert.ok(value === null || value === 0 || value === 100)
        }
        if (summary.comparisonComplete === true) {
            assert.ok([0, 50, 100].includes(summary.lureStudiedPct as number))
            assert.ok([-100, -50, 0, 50, 100].includes(summary.lureEffect as number))
        }
        assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT)
    }
    // 24 simulated starts from a fresh state: every ordered pair (see below)
    assert.equal(ordered.size, 12)
    const reconciled = reconcileSimulatedDrmSummary({ themePair: "FM", studyOrder: "21", seenSide: "right" }, seed, seededRandom(4))
    assert.equal(reconciled.studiedThemes, "MF")
    // 24 simulated starts from a fresh state, over several seeds: every
    // ordered pair exactly twice, the side of Seen 12 / 12
    for (let runSeed = 1; runSeed <= 12; runSeed++) {
        const runRandom = seededRandom(1000 + runSeed)
        const runState = createAssignmentState(design)
        const pairCounts: Record<string, number> = {}
        const sides: Record<string, number> = {}
        for (let index = 0; index < 24; index++) {
            const assignment = allocateAssignment(design, runState, `sim${index}`, runRandom)
            const summary = buildSimulatedSummaryEvent(seedEvent, { assignment, rng: runRandom }).summary as Record<string, unknown>
            const key = String(summary.studiedThemes)
            pairCounts[key] = (pairCounts[key] ?? 0) + 1
            sides[String(summary.seenSide)] = (sides[String(summary.seenSide)] ?? 0) + 1
        }
        const expected = Object.fromEntries(DRM_THEME_PAIRS.flatMap((pair) => [[pair, 2], [`${pair[1]}${pair[0]}`, 2]]))
        assert.deepEqual(Object.fromEntries(Object.entries(pairCounts).sort()), Object.fromEntries(Object.entries(expected).sort()), `seed ${runSeed}`)
        assert.deepEqual(sides, { left: 12, right: 12 }, `seed ${runSeed}`)
    }
})

// --- the device and the screen -------------------------------------------------------------------

test("key hints: a fine primary pointer (a touchscreen laptop too) or a key press shows F and J; a phone without a keyboard does not", () => {
    assert.equal(keyboardLikelyFrom({ finePrimaryPointer: true, keyPressed: false }), true)
    assert.equal(keyboardLikelyFrom({ finePrimaryPointer: false, keyPressed: true }), true)
    assert.equal(keyboardLikelyFrom({ finePrimaryPointer: false, keyPressed: false }), false)
})

class FakeLock implements ScreenWakeLockSentinelLike {
    released = false
    releases = 0
    async release() {
        this.releases++
        this.released = true
    }
}

const flush = () => new Promise<void>((resolve) => setImmediate(resolve))

test("the screen wake lock: asked for at the start, again when the page comes back, released at the end; a late lock goes at once", async () => {
    const pending: Array<(lock: FakeLock) => void> = []
    const types: string[] = []
    const fakeNavigator = { wakeLock: { request: (type: "screen") => new Promise<FakeLock>((resolve) => { types.push(type); pending.push(resolve) }) } }
    const wakeLock = createScreenWakeLock(() => fakeNavigator.wakeLock)
    // nothing before "Start main task"
    wakeLock.renew()
    assert.equal(pending.length, 0)
    assert.equal(wakeLock.wanted, false)
    wakeLock.request()
    assert.equal(wakeLock.wanted, true)
    assert.deepEqual(types, ["screen"])
    const first = new FakeLock()
    pending[0](first)
    await flush()
    // held: back in front asks for nothing
    wakeLock.renew()
    assert.equal(pending.length, 1)
    // the page was hidden (a voided question): the browser dropped the lock; back in front, again
    first.released = true
    wakeLock.renew()
    assert.equal(pending.length, 2)
    // two requests in flight: the second lock goes at once
    wakeLock.renew()
    assert.equal(pending.length, 3)
    const second = new FakeLock()
    const extra = new FakeLock()
    pending[1](second)
    await flush()
    pending[2](extra)
    await flush()
    assert.equal(second.releases, 0)
    assert.equal(extra.releases, 1)
    // the end (finish, interrupted, unmount): released, nothing asked any more
    wakeLock.release()
    assert.equal(second.releases, 1)
    assert.equal(wakeLock.wanted, false)
    const asked = pending.length
    wakeLock.renew()
    assert.equal(pending.length, asked)
    // a lock that arrives after the end goes at once
    wakeLock.request()
    wakeLock.release()
    const late = new FakeLock()
    pending[pending.length - 1](late)
    await flush()
    assert.equal(late.releases, 1)
    // no wake lock, a refusal or a throwing request: the run goes on
    assert.doesNotThrow(() => createScreenWakeLock(() => null).request())
    assert.doesNotThrow(() => createScreenWakeLock(() => ({ request: () => { throw new Error("SecurityError") } })).request())
    const refused = createScreenWakeLock(() => ({ request: () => Promise.reject(new Error("NotAllowedError")) }))
    refused.request()
    await flush()
    assert.equal(refused.wanted, true)
    refused.release()
    // Node has no navigator.wakeLock
    assert.equal(browserScreenWakeLock(), null)
})

// --- the material of the further languages (v0.23, Batch 10) ----------------------------------------

// the delivered lists (internal/batch10-material/material/drm_false_recognition; English: internal/batch11-english,
// batch 11; Greek: internal/greek-material; Polish, Turkish, Chinese and Japanese: internal/lang-wave, both December 2026; Arabic, Persian, Hebrew and Hungarian: internal/lang-wave, January 2027): page, language, version, theme words
const FURTHER_DRM: ReadonlyArray<{ page: string; language: string; version: string; lures: string[]; f10: string; practice: [string, string, string] }> = [
    { page: "en", language: "en", version: "drm-en-published-v1", lures: ["sleep", "doctor", "window", "music"], f10: "frame", practice: ["ball", "carrot", "tunnel"] },
    { page: "fr", language: "fr", version: "drm-fr-own-v1", lures: ["sommeil", "médecin", "fenêtre", "musique"], f10: "vitre", practice: ["bouton", "tomate", "tunnel"] },
    { page: "es", language: "es", version: "drm-es-own-v1", lures: ["sueño", "médico", "ventana", "música"], f10: "vidrio", practice: ["pelota", "tomate", "túnel"] },
    { page: "it", language: "it", version: "drm-it-own-v1", lures: ["sonno", "medico", "finestra", "musica"], f10: "anta", practice: ["palla", "pomodoro", "ponte"] },
    { page: "pt-BR", language: "pt", version: "drm-pt-BR-own-v1", lures: ["sono", "médico", "janela", "música"], f10: "persiana", practice: ["bola", "tomate", "túnel"] },
    { page: "el", language: "el", version: "drm-el-own-v1", lures: ["ύπνος", "γιατρός", "παράθυρο", "μουσική"], f10: "γυαλί", practice: ["μπάλα", "ντομάτα", "γέφυρα"] },
    { page: "pl", language: "pl", version: "drm-pl-own-v1", lures: ["sen", "lekarz", "okno", "muzyka"], f10: "szyba", practice: ["piłka", "pomidor", "tunel"] },
    { page: "tr", language: "tr", version: "drm-tr-own-v1", lures: ["uyku", "doktor", "pencere", "müzik"], f10: "kapı", practice: ["top", "domates", "köprü"] },
    { page: "zh-CN", language: "zh", version: "drm-zh-own-v1", lures: ["睡觉", "医生", "窗户", "音乐"], f10: "墙壁", practice: ["篮球", "土豆", "隧道"] },
    { page: "ja", language: "ja", version: "drm-ja-own-v1", lures: ["睡眠", "医者", "窓", "音楽"], f10: "日差し", practice: ["ボール", "トマト", "トンネル"] },
    { page: "ar", language: "ar", version: "drm-ar-own-v1", lures: ["نوم", "طبيب", "نافذة", "موسيقى"], f10: "جدار", practice: ["كرة", "طماطم", "جسر"] },
    { page: "fa", language: "fa", version: "drm-fa-own-v1", lures: ["خواب", "دکتر", "پنجره", "موسیقی"], f10: "قاب", practice: ["قاشق", "هویج", "تونل"] },
    { page: "he", language: "he", version: "drm-he-own-v1", lures: ["שינה", "רופא", "חלון", "מוזיקה"], f10: "שמשה", practice: ["ברווז", "מזלג", "גשר"] },
    { page: "hu", language: "hu", version: "drm-hu-own-v1", lures: ["alvás", "orvos", "ablak", "zene"], f10: "erkély", practice: ["labda", "krumpli", "alagút"] }
]

const variantMaterial = (language: string): DrmMaterial => {
    const variant = DRM_MATERIAL_SPEC.variants.find((entry) => entry.language === language)
    assert.ok(variant, language)
    return variant!.material
}

test("material per language: German first and the fallback, then en, fr, es, it, pt (the Brazilian lists), el, pl, tr, zh, ja, ar, fa, he and hu, each with its own version", () => {
    assert.deepEqual(DRM_MATERIAL_SPEC.variants.map((variant) => [variant.language, variant.version]), [
        ["de", "drm-de-own-v1"], ["en", "drm-en-published-v1"], ["fr", "drm-fr-own-v1"], ["es", "drm-es-own-v1"], ["it", "drm-it-own-v1"], ["pt", "drm-pt-BR-own-v1"], ["el", "drm-el-own-v1"], ["pl", "drm-pl-own-v1"], ["tr", "drm-tr-own-v1"], ["zh", "drm-zh-own-v1"], ["ja", "drm-ja-own-v1"], ["ar", "drm-ar-own-v1"], ["fa", "drm-fa-own-v1"], ["he", "drm-he-own-v1"], ["hu", "drm-hu-own-v1"]
    ])
    assert.equal(DRM_MATERIAL_SPEC.fallback, "de")
    assert.equal(DRM_MATERIAL_SPEC.pooling, "by-version")
    assert.equal(DRM_MATERIAL_SPEC.variants[0].material, DRM_MATERIAL)
    for (const variant of DRM_MATERIAL_SPEC.variants) assert.equal(variant.material.version, variant.version, variant.language)
    for (const entry of FURTHER_DRM) {
        const material = variantMaterial(entry.language)
        assert.deepEqual(allLures(material), entry.lures, entry.language)
        assert.equal(material.themes.F.words[9], entry.f10, entry.language)
        assert.deepEqual([...material.practice.study, material.practice.test[1].word], entry.practice, entry.language)
    }
})

test("material per language: the German rules hold for every list (48 different words, theme words apart, practice apart, one word of at most 12 letters)", () => {
    for (const variant of DRM_MATERIAL_SPEC.variants) {
        const material = variant.material
        const lower = (text: string) => text.toLocaleLowerCase(variant.language)
        const words = allStudyWords(material)
        const lures = allLures(material)
        assert.equal(words.length, 48, variant.language)
        for (const theme of ["S", "A", "F", "M"] as const) assert.equal(material.themes[theme].words.length, 12, `${variant.language}/${theme}`)
        assert.equal(new Set(words.map(lower)).size, 48, `${variant.language}: 48 different words, case ignored`)
        assert.equal(new Set(lures.map(lower)).size, 4, variant.language)
        // the practice: two study words, the first tested as old, a new one second; none in a list or a theme word
        assert.equal(material.practice.study.length, 2, variant.language)
        assert.deepEqual(material.practice.test.map((item) => item.old), [true, false], variant.language)
        assert.equal(material.practice.test[0].word, material.practice.study[0], variant.language)
        const practice = [...material.practice.study, ...material.practice.test.map((item) => item.word)]
        for (const word of practice) assert.ok(!words.map(lower).includes(lower(word)) && !lures.map(lower).includes(lower(word)), `${variant.language}: ${word}`)
        for (const text of [...words, ...lures, ...practice]) {
            assert.match(text, /^\p{L}+$/u, `${variant.language}: one word, letters only: ${text}`)
            assert.equal(text, text.normalize("NFC"), `${variant.language}: NFC ${text}`)
            assert.ok(Array.from(text).length <= 12, `${variant.language}: at most 12 letters: ${text}`)
        }
        // no study word holds a theme word, starts with its first four letters or lies one edit from it
        for (const word of words) {
            for (const lure of lures) {
                assert.ok(!lower(word).includes(lower(lure)), `${variant.language}: ${word} holds ${lure}`)
                assert.ok(!lower(word).startsWith(lower(lure).slice(0, 4)), `${variant.language}: ${word} starts like ${lure}`)
                // one edit says nothing about words of one or two characters: there no word shares a character with a theme word
                if (variant.language === "zh" || variant.language === "ja") assert.ok(!Array.from(word).some((character) => lure.includes(character)), `${variant.language}: ${word} shares a character with ${lure}`)
                else assert.ok(!withinOneEdit(lower(word), lower(lure)), `${variant.language}: ${word} one edit from ${lure}`)
            }
        }
        // the further languages write lower case, as delivered (German capitalises its nouns)
        if (variant.language !== "de") for (const text of [...words, ...lures, ...practice]) assert.equal(text, lower(text), `${variant.language}: ${text}`)
    }
})

test("material per page: en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he and hu get their own lists and version without the notice; de, de-AT and other pages the German ones", () => {
    for (const entry of FURTHER_DRM) {
        const variant = drmVariantFor(entry.page)
        assert.equal(variant.language, entry.language, entry.page)
        assert.equal(variant.version, entry.version, entry.page)
        assert.equal(variant.material, variantMaterial(entry.language), entry.page)
        assert.equal(resolveMaterial(DRM_MATERIAL_SPEC, entry.page).isFallback, false, entry.page)
        assert.deepEqual(indexedMaterialLanguage("drm_false_recognition", entry.page), { materialLanguage: entry.language, isFallback: false })
        assert.equal(materialNoticeFor("drm_false_recognition", entry.page), null, entry.page)
        // the run's material language as the result page records it (uiLanguage as the run language)
        assert.equal(summaryMaterialLanguage("drm_false_recognition", entry.page, entry.page), entry.language, entry.page)
        // a stored run finds its lists again by its version
        assert.equal(drmVariantOfVersion(entry.version).material, variant.material, entry.page)
        assert.ok(isDrmMaterialVersion(entry.version))
    }
    // a tag outside the registry and a missing one keep the German fallback (batch 11, review F3: the
    // runner resolves the page tag as it is, as the notice and the recorded material language do)
    for (const page of ["de", "de-AT", "zz", "nl", "", undefined]) {
        const variant = drmVariantFor(page)
        assert.equal(variant.language, "de", String(page))
        assert.equal(variant.version, "drm-de-own-v1", String(page))
        assert.equal(variant.material, DRM_MATERIAL, String(page))
    }
    // batch 11: the English page (and en-US) gets the English lists and no notice (until then the German
    // lists with "Task language: German."); the German page has none either
    assert.equal(drmVariantFor("en-US").version, "drm-en-published-v1")
    assert.equal(materialNoticeFor("drm_false_recognition", "en"), null)
    assert.equal(materialNoticeFor("drm_false_recognition", "de"), null)
    assert.equal(summaryMaterialLanguage("drm_false_recognition", "en", "en"), "en")
    assert.equal(summaryMaterialLanguage("drm_false_recognition", "de", "de"), "de")
    // a stored run of an English page with the German lists (before batch 11) keeps them by its version
    assert.equal(drmVariantOfVersion("drm-de-own-v1").material, DRM_MATERIAL)
    assert.equal(drmRunLanguage({ materialVersion: "drm-de-own-v1", uiLanguage: "en" }), "de")
    // a run without a version or with an unknown one: the German lists
    assert.equal(drmVariantOfVersion(undefined).material, DRM_MATERIAL)
    assert.equal(drmVariantOfVersion("drm-fr-own-v9").material, DRM_MATERIAL)
    assert.equal(isDrmMaterialVersion("drm-pt-own-v1"), false)
})

test("a French run: the form and the lists in French, the version in the summary, the resolution with the French theme words", () => {
    const material = variantMaterial("fr")
    const form = buildDrmTestForm(SA12, seededRandom(5), material)
    const german = buildDrmTestForm(SA12, seededRandom(5))
    // the same item ids and order as a German run, only the words differ
    assert.deepEqual(form.map((item) => [item.itemId, item.category]), german.map((item) => [item.itemId, item.category]))
    for (const item of form) assert.equal(item.word, wordOfItem(item.itemId, material), item.itemId)
    assert.ok(form.some((item) => item.word === "sommeil"))
    const summary = computeDrmSummary(run(seenFor(["lureStudied"]), { themePair: "SM", studyOrder: "21", seenSide: "left" }, { materialVersion: "drm-fr-own-v1", uiLanguage: "fr" }))
    assert.equal(summary.materialVersion, "drm-fr-own-v1")
    const resolution = buildDrmResolution(summary, drmVariantOfVersion(summary.materialVersion).material)
    assert.deepEqual(resolution!.lists[0].words, material.themes.M.words)
    assert.deepEqual(resolution!.lures.map((lure) => [lure.word, lure.studied]), [["musique", true], ["sommeil", true], ["médecin", false], ["fenêtre", false]])
    for (const entry of resolution!.questions) assert.equal(entry.word, wordOfItem(entry.itemId, material), entry.itemId)
})

test("the per-theme values: German runs in the rows S, A, F, M as before, a further language in its own rows, an unknown version in none", () => {
    const assignment: DrmAssignment = { themePair: "AM", studyOrder: "21", seenSide: "left" }
    const sorted = (values: ReturnType<typeof drmThemeValues>) => values.map((value) => `${value.itemId}/${value.columnId}/${value.value}`).sort()
    const german = computeDrmSummary(run(seenFor(["lureStudied"]), assignment)) as unknown as Record<string, unknown>
    assert.deepEqual(sorted(drmThemeValues(german)), ["A/studied/100", "F/unstudied/0", "M/studied/100", "S/unstudied/0"])
    for (const entry of FURTHER_DRM) {
        const summary = computeDrmSummary(run(seenFor(["lureStudied"]), assignment, { materialVersion: entry.version })) as unknown as Record<string, unknown>
        const code = entry.language
        assert.deepEqual(sorted(drmThemeValues(summary)), [`A:${code}/studied/100`, `F:${code}/unstudied/0`, `M:${code}/studied/100`, `S:${code}/unstudied/0`], code)
        assert.equal(drmRunLanguage(summary), code)
    }
    assert.equal(drmThemeRowId("S", "de"), "S")
    assert.equal(drmThemeRowId("S", "pt"), "S:pt")
    assert.deepEqual(drmThemeValues({ ...german, materialVersion: "drm-xx-own-v1" }), [])
    assert.equal(drmRunLanguage({ ...german, materialVersion: undefined }), "de")
    assert.deepEqual(drmLanguagesOf([german, { ...german, materialVersion: "drm-it-own-v1" }, { ...german, materialVersion: "garbage" }]), ["de", "it"])
})

test("presenter: a French class sees the French theme words, a mixed class each language in its own rows with the warning, a German class exactly as before", () => {
    const seenLures: Record<string, string[]> = { SA: ["S00", "A00"], SF: ["S00"], SM: ["M00"], AF: ["A00", "F00"], AM: [], FM: ["F00", "S00"] }
    const classOf = (version: string | null, seed: number) => {
        const random = seededRandom(seed)
        return DRM_THEME_PAIRS.map((pair) => {
            const summary = classRun({ themePair: pair, studyOrder: "12", seenSide: "left" }, seenLures[pair], random)
            return version === null ? summary : { ...summary, materialVersion: version }
        })
    }
    const germanClass = classOf(null, 12)
    const germanView = buildInstructorPresenterData("drm_false_recognition", germanClass) as InstructorPresenterSnapshot
    assert.deepEqual(germanView.itemBreakdown!.rows.map((row) => [row.id, row.label, row.lang]), [["S", "Schlaf", "de"], ["A", "Arzt", "de"], ["F", "Fenster", "de"], ["M", "Musik", "de"]])
    assert.deepEqual(germanView.methods?.warnings, [])
    for (const entry of FURTHER_DRM) {
        const view = buildInstructorPresenterData("drm_false_recognition", classOf(entry.version, 12)) as InstructorPresenterSnapshot
        const breakdown = view.itemBreakdown!
        assert.deepEqual(breakdown.rows.map((row) => row.label), entry.lures, entry.language)
        // the HTML lang of the material (the Brazilian lists: pt-BR)
        assert.ok(breakdown.rows.every((row) => row.lang === materialLangTag(entry.language)))
        // the same answers give the same cells and the same balanced value as the German class
        assert.deepEqual(breakdown.rows.map((row) => row.cells.map((cell) => [cell?.count, cell?.mean])), germanView.itemBreakdown!.rows.map((row) => row.cells.map((cell) => [cell?.count, cell?.mean])))
        assert.equal(breakdown.balanced.amount, germanView.itemBreakdown!.balanced.amount)
        assert.deepEqual(view.methods?.warnings, [], entry.language)
    }
    // a mixed class: six German and six Spanish runs, each counted under its own theme words only
    const mixed = [...germanClass, ...classOf("drm-es-own-v1", 13)]
    const view = buildInstructorPresenterData("drm_false_recognition", mixed) as InstructorPresenterSnapshot
    const breakdown = view.itemBreakdown!
    assert.deepEqual(breakdown.rows.map((row) => row.id), ["S", "A", "F", "M", "S:es", "A:es", "F:es", "M:es"])
    assert.deepEqual(breakdown.rows.map((row) => row.label), ["Schlaf", "Arzt", "Fenster", "Musik", "sueño", "médico", "ventana", "música"])
    for (const row of breakdown.rows) assert.deepEqual(row.cells.map((cell) => cell?.count), [3, 3], row.id)
    assert.equal(breakdown.count, 12)
    assert.deepEqual(view.methods?.warnings, [{ id: "mixedMaterial", key: "pages.instructorSession.results.presenter.methodsWarnings.drm_false_recognition_mixedMaterial" }])
    // as many Spanish as German runs: the balanced value of the German rows (the first language on a tie)
    assert.equal(breakdown.balanced.amount, germanView.itemBreakdown!.balanced.amount)
    assert.equal(breakdown.imbalanced, germanView.itemBreakdown!.imbalanced)
    // runs stored from English pages before batch 11 ran the German lists (their version says so): one
    // material with the German devices, no warning, the German rows only
    const englishDevices = germanClass.map((summary) => ({ ...summary, uiLanguage: "en" }))
    const storedView = buildInstructorPresenterData("drm_false_recognition", [...germanClass, ...englishDevices]) as InstructorPresenterSnapshot
    assert.deepEqual(storedView.methods?.warnings, [])
    assert.deepEqual(storedView.itemBreakdown!.rows.map((row) => row.id), ["S", "A", "F", "M"])
    // since batch 11 an English page runs the English lists: with such a stored German run the class is
    // mixed, each run counted under the theme words of its own lists
    const englishClass = classOf("drm-en-published-v1", 14).map((summary) => ({ ...summary, uiLanguage: "en" }))
    const englishMixed = buildInstructorPresenterData("drm_false_recognition", [...englishDevices, ...englishClass]) as InstructorPresenterSnapshot
    assert.deepEqual(englishMixed.itemBreakdown!.rows.map((row) => [row.id, row.label, row.lang]), [
        ["S", "Schlaf", "de"], ["A", "Arzt", "de"], ["F", "Fenster", "de"], ["M", "Musik", "de"],
        ["S:en", "sleep", "en"], ["A:en", "doctor", "en"], ["F:en", "window", "en"], ["M:en", "music", "en"]
    ])
    for (const row of englishMixed.itemBreakdown!.rows) assert.deepEqual(row.cells.map((cell) => cell?.count), [3, 3], row.id)
    assert.deepEqual(englishMixed.methods?.warnings, [{ id: "mixedMaterial", key: "pages.instructorSession.results.presenter.methodsWarnings.drm_false_recognition_mixedMaterial" }])
})

test("presenter: the theme-balanced value and the imbalance notice per material language; the language with the most runs in the headline, a German class exactly as before", () => {
    const seenLures: Record<string, string[]> = { SA: ["S00", "A00"], SF: ["S00"], SM: ["M00"], AF: ["A00", "F00"], AM: [], FM: ["F00", "S00"] }
    // every pair twice (both study orders): each theme 6 x studied, 6 x not
    const classOf = (version: string | null, seed: number) => {
        const random = seededRandom(seed)
        return DRM_THEME_PAIRS.flatMap((pair) => (["12", "21"] as const).map((studyOrder) => {
            const summary = classRun({ themePair: pair, studyOrder, seenSide: "left" }, seenLures[pair], random)
            return version === null ? summary : { ...summary, materialVersion: version }
        }))
    }
    // two runs of the same pair: Fenster and Musik never studied (cells empty, no balanced value of their own)
    const twoOfOnePair = (version: string, seed: number) => {
        const random = seededRandom(seed)
        return (["12", "21"] as const).map((studyOrder) => ({ ...classRun({ themePair: "SA", studyOrder, seenSide: "right" }, ["S00"], random), materialVersion: version }))
    }
    const viewOf = (summaries: Array<Record<string, unknown>>) => (buildInstructorPresenterData("drm_false_recognition", summaries) as InstructorPresenterSnapshot).itemBreakdown!
    const definition = getPresenterDefinition("drm_false_recognition")!.itemBreakdown!
    // the breakdown as it was before the groups: the four German rows, no group
    const ungrouped = { ...definition, rows: definition.rows.filter((row) => row.group === "de").map(({ group: _group, ...row }) => row) }

    // twelve German runs: the same snapshot as the definition without groups (the four German rows, the
    // balanced value over them, no imbalance), the value the mean of the four theme differences
    const german = classOf(null, 21)
    const germanView = viewOf(german)
    assert.deepEqual(germanView, buildItemBreakdownSnapshot(ungrouped, german))
    assert.deepEqual(germanView.rows.map((row) => row.id), ["S", "A", "F", "M"])
    assert.equal(germanView.imbalanced, false)
    assert.ok(germanView.balanced.amount !== null)
    const differences = germanView.rows.map((row) => (row.cells[0]?.mean ?? NaN) - (row.cells[1]?.mean ?? NaN))
    assert.ok(Math.abs((germanView.balanced.amount as number) - differences.reduce((sum, value) => sum + value, 0) / 4) < 1e-3)
    // the same with the German version written into every run (every run since v0.23)
    assert.deepEqual(viewOf(german.map((summary) => ({ ...summary, materialVersion: "drm-de-own-v1" }))), germanView)
    // nobody yet: the four German rows, no value, no notice (as before)
    const emptyView = buildItemBreakdownSnapshot(definition, [])
    assert.deepEqual(emptyView, buildItemBreakdownSnapshot(ungrouped, []))

    // twelve German and two Spanish runs: the Spanish rows are listed with their own (partly empty) cells,
    // the German value and the notice stay those of the German rows
    const mixed = viewOf([...german, ...twoOfOnePair("drm-es-own-v1", 22)])
    assert.deepEqual(mixed.rows.map((row) => row.id), ["S", "A", "F", "M", "S:es", "A:es", "F:es", "M:es"])
    assert.equal(mixed.rows.find((row) => row.id === "F:es")?.cells[0], null)
    assert.equal(mixed.balanced.amount, germanView.balanced.amount)
    assert.equal(mixed.balanced.missingKey, undefined)
    assert.equal(mixed.imbalanced, false)
    assert.deepEqual(mixed.rows.slice(0, 4), germanView.rows)
    assert.equal(mixed.count, 14)

    // more Spanish than German runs: the Spanish value in the headline position
    const spanish = classOf("drm-es-own-v1", 23)
    const spanishView = viewOf(spanish)
    assert.deepEqual(spanishView.rows.map((row) => row.id), ["S:es", "A:es", "F:es", "M:es"])
    assert.ok(spanishView.balanced.amount !== null)
    const moreSpanish = viewOf([...twoOfOnePair("drm-de-own-v1", 24), ...spanish])
    assert.deepEqual(moreSpanish.rows.map((row) => row.id), ["S", "A", "F", "M", "S:es", "A:es", "F:es", "M:es"])
    assert.equal(moreSpanish.balanced.amount, spanishView.balanced.amount)
    assert.equal(moreSpanish.imbalanced, false)
    // the two German runs alone: no value (Fenster and Musik never studied), as before
    assert.equal(viewOf(twoOfOnePair("drm-de-own-v1", 24)).balanced.amount, null)
})

test("simulate class: the seed's material version stays (a known one), an unknown one becomes the German", () => {
    const french = computeDrmSummary(run(seenFor(["lureStudied", "old"]), SA12, { materialVersion: "drm-fr-own-v1", uiLanguage: "fr" })) as unknown as Record<string, unknown>
    const reconciled = reconcileSimulatedDrmSummary({ themePair: "FM", studyOrder: "21", seenSide: "right" }, french, seededRandom(4))
    assert.equal(reconciled.materialVersion, "drm-fr-own-v1")
    assert.equal(reconciled.uiLanguage, "fr")
    const unknown = reconcileSimulatedDrmSummary({ themePair: "FM", studyOrder: "21", seenSide: "right" }, { ...french, materialVersion: "drm-zz" }, seededRandom(4))
    assert.equal(unknown.materialVersion, "drm-de-own-v1")
})

test("the runtime copy of every locale leaves the lists it shows unchanged (the further languages' own lists on their pages)", () => {
    for (const locale of RUNTIME_COPY_LOCALES) {
        const material = drmVariantFor(locale).material
        const words = [...allStudyWords(material), ...allLures(material), ...material.practice.study, ...material.practice.test.map((item) => item.word)]
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "drm_false_recognition", section)
            for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
})

// batch 11: on an English page the English instructions are shown as written, so the theme-word guard reads
// them too. One sentence names a theme word in every language and was there before batch 11: the run rule
// "if the page is hidden or another window comes to the front, the run ends" (German "ein anderes Fenster",
// French "fenêtre", Spanish "ventana", Italian "finestra", Portuguese "janela"). It is pinned here and reported
// to the owner, not reworded (its English text is the key of every locale's runtime copy)
test("batch 11: the English instructions name no English theme word apart from the pinned run rule (window)", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/drm_false_recognition.tsx"), "utf8")
    const start = source.indexOf("const InstructionsComp")
    const end = source.indexOf("// --- runner", start)
    assert.ok(start > 0 && end > start)
    const block = source.slice(start, end).replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    const texts = [...block.matchAll(/>([^<>{}]+)</g), ...block.matchAll(/"([^"]{12,})"/g)].map((match) => match[1].trim()).filter((text) => /\p{L}{3}/u.test(text))
    assert.ok(texts.length >= 5, String(texts.length))
    const english = FURTHER_DRM.find((entry) => entry.page === "en")
    assert.ok(english)
    const lures = new RegExp(`(?<!\\p{L})(?:${english.lures.join("|")})(?!\\p{L})`, "iu")
    assert.deepEqual(texts.filter((text) => lures.test(text)), ["Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them."])
})

test("nothing a further language shows before the resolution names its theme words", () => {
    for (const entry of FURTHER_DRM) {
        const messages = readMessages(entry.page)
        // a preview language whose texts are not imported yet has nothing to check
        if (messages.tasks === undefined) continue
        const texts = ["displayName", "description", "mobileTouchHint"].map((key) => messageAt(messages, `tasks.meta.drm_false_recognition.${key}`))
            .concat([messageAt(messages, "tasks.library.drm_false_recognition.principle")])
            .filter((text): text is string => typeof text === "string")
        assert.ok(texts.length >= 3, entry.page)
        // no spaces between Chinese or Japanese words: the theme word anywhere in the text
        // (Arabic or Hebrew: the article and one-letter words stand attached to the word)
        // (Hungarian: endings stand attached to the word, and a final a or e is long before them)
        const lures = entry.language === "zh" || entry.language === "ja" || entry.language === "ar" || entry.language === "he" ? new RegExp(entry.lures.join("|"), "u") : entry.language === "hu" ? new RegExp(`(?<!\\p{L})(?:${entry.lures.map((lure) => lure.replace(/a$/, "[aá]").replace(/e$/, "[eé]")).join("|")})`, "iu") : new RegExp(`(?<!\\p{L})(?:${entry.lures.join("|")})(?!\\p{L})`, "iu")
        for (const text of texts) assert.doesNotMatch(text, lures, `${entry.page}: ${text}`)
    }
})
