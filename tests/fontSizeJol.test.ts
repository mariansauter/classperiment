import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countAssignmentBlocks, createAssignmentState, drawAssignment, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, MIN_TASK_VIEWPORT, stageFits, windowMinimumFor } from "../src/lib/taskRoom"
import { taskVersionForConfig } from "../src/lib/tasks/taskMetadata"
import { acceptedTaskVersions, isCurrentTaskVersion } from "../src/lib/taskVersionCompat"
import {
    buildRecallRecord,
    computeFontSizeJolSummary,
    formForAssignment,
    formFromId,
    getForm,
    parseItems,
    scoreFsjRecall,
    isRightToLeftPool,
    usesInputMethod,
    type FsjEndRecord,
    type FsjItem,
    type FsjRecord,
    type FsjStudyTrial,
    type FsjSummary
} from "../src/lib/tasks/fontSizeJolLogic"
import { FSJ_MATERIAL, FSJ_MATERIAL_SPEC, fsjMaterialOfVersion, fsjVariantFor, isFsjMaterialVersion, type FsjMaterial } from "../src/lib/tasks/fontSizeJolMaterials"
import { ARABIC_WORD_SEPARATORS, CJK_WORD_SEPARATORS, checkEntry, foldArabic, foldDiacritics, foldGreek, foldHebrew, foldHungarian, foldJapanese, foldKana, foldPersian, foldPolish, foldTurkish, normalizeEntry, scoreFreeRecall, withinOneEdit, withoutMarks } from "../src/lib/tasks/freeRecallLogic"
import { materialNoticeFor } from "../src/lib/tasks/material/notices"
import { summaryMaterialLanguage } from "../src/lib/tasks/material/summaryFields"
import { buildInstructorPresenterData, buildPairedContrast, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "../src/lib/tasks/repeatMarker"
import { captureStage, compareStage, describeViewport } from "../src/lib/tasks/stageGuard"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    FONT_SIZE_JOL_SHORT_RECALL_VERSION,
    FONT_SIZE_JOL_TASK_VERSION,
    FSJ_STAGE,
    FSJ_STRUCTURE,
    FSJ_TIMING,
    taskDefinitions,
    validateFontSizeJolConfig
} from "../src/lib/tasks/taskMetadata"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

const SUMMARY_KEY_LIMIT = 60
const SUMMARY_STRING_LIMIT = 400

// --- a run from hand-made records ------------------------------------------------------------

function study(item: FsjItem, jol: number | null, rt: number | null = jol === null ? null : 1800): FsjStudyTrial {
    return { kind: "study", isPractice: false, position: item.position, targetId: item.targetId, size: item.size, jol, jolRtMs: rt, jolMode: jol === null ? null : "pointer", wordMs: 1500, timestampIso: "2026-10-14T10:00:00.000Z" }
}

function end(form = formFromId(0), outcome: Partial<FsjEndRecord> = {}): FsjEndRecord {
    return {
        kind: "end", formId: form.formId, sizeSequence: form.sizeSequence, shift: form.shift, materialVersion: FSJ_MATERIAL.version,
        smallPx: 24, largePx: 64, recallSeconds: 60, uiLanguage: "de", dprStart: 1, zoomStart: 1, viewportStart: "1366x768",
        completed: true, interrupted: false, interruptPhase: null, interruptReason: null, repeat: false, ...outcome
    }
}

// a complete run: jol(item) per word, the recalled words typed in order, extra entries after them
function run(options: { form?: ReturnType<typeof formFromId>; jol: (item: FsjItem) => number | null; recalled: (item: FsjItem) => boolean; extra?: string[]; outcome?: Partial<FsjEndRecord>; typed?: string[] }): FsjRecord[] {
    const form = options.form ?? formFromId(0)
    const trials = form.items.map((item) => study(item, options.jol(item)))
    const typed = (options.typed ?? [...form.items.filter(options.recalled).map((item) => item.word), ...(options.extra ?? [])])
        .map((text, index) => ({ normalized: normalizeEntry(text), atMs: 2000 + index * 1000 }))
    return [...trials, buildRecallRecord(typed, 60000, 0), end(form, options.outcome)]
}

function summaryOf(records: FsjRecord[]): FsjSummary {
    return computeFontSizeJolSummary(records)
}

// --- forms and allocation ----------------------------------------------------------------------

test("the 48 forms: 12 small and 12 large words, each word once; over all forms every word at every position twice, in each size 24 times, once per position-size cell", () => {
    const positions = new Map<string, number>()
    const sizes = new Map<string, number>()
    const cells = new Map<string, number>()
    for (let formId = 0; formId < FSJ_STRUCTURE.FORMS; formId++) {
        const form = formFromId(formId)
        assert.equal(form.formId, formId)
        assert.equal(form.items.length, 24)
        assert.equal(form.items.filter((item) => item.size === "small").length, 12)
        assert.equal(new Set(form.items.map((item) => item.word)).size, 24)
        // every block of four holds both sizes twice
        for (let block = 0; block < 6; block++) {
            assert.equal(form.items.slice(block * 4, block * 4 + 4).filter((item) => item.size === "large").length, 2)
        }
        for (const item of form.items) {
            positions.set(`${item.word}@${item.position}`, (positions.get(`${item.word}@${item.position}`) ?? 0) + 1)
            sizes.set(`${item.word}:${item.size}`, (sizes.get(`${item.word}:${item.size}`) ?? 0) + 1)
            cells.set(`${item.word}@${item.position}:${item.size}`, (cells.get(`${item.word}@${item.position}:${item.size}`) ?? 0) + 1)
        }
    }
    assert.equal(positions.size, 24 * 24)
    assert.ok([...positions.values()].every((count) => count === 2))
    assert.equal(sizes.size, 48)
    assert.ok([...sizes.values()].every((count) => count === 24))
    assert.equal(cells.size, 24 * 24 * 2)
    assert.ok([...cells.values()].every((count) => count === 1))
    // sequence 1 begins large-small-small-large with Wolke; sequence 2 swaps the sizes
    assert.deepEqual(getForm(1, 0).items.slice(0, 4).map((item) => `${item.word}:${item.size}`), ["Wolke:large", "Hammer:small", "Käse:small", "Hafen:large"])
    assert.deepEqual(getForm(2, 3).items.slice(0, 2).map((item) => `${item.word}:${item.size}`), ["Hafen:small", "Birne:large"])
    assert.equal(getForm(2, 3).formId, 27)
})

test("the pool: 24 distinct targets and two practice words, none within one edit of another; Fahrrad the longest", () => {
    const words = [...FSJ_MATERIAL.words, ...FSJ_MATERIAL.practice.map((item) => item.word)]
    assert.equal(FSJ_MATERIAL.words.length, 24)
    assert.equal(FSJ_MATERIAL.version, "font-de-own-v1")
    assert.deepEqual(FSJ_MATERIAL.practice, [{ word: "Blume", size: "small" }, { word: "Tasche", size: "large" }])
    const normalized = words.map(normalizeEntry)
    assert.equal(new Set(normalized).size, 26)
    for (let a = 0; a < normalized.length; a++) {
        for (let b = a + 1; b < normalized.length; b++) assert.equal(withinOneEdit(normalized[a], normalized[b]), false, `${words[a]} ~ ${words[b]}`)
    }
    assert.ok(!words.includes(FSJ_MATERIAL.previewWord))
    assert.equal(Math.max(...words.map((word) => word.length)), 7)
})

test("the design: one factor \"form\" of the 48 forms, the summary's key; 48 clients get the 48 forms, the 49th opens a new block; a client keeps its form", () => {
    const design = getAssignmentDesign(taskDefinitions.font_size_jol, {})
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design!.condition, undefined)
    assert.deepEqual(design!.counterbalance!.map((factor) => [factor.key, factor.levels.length]), [["form", 48]])
    assert.deepEqual(design!.counterbalance![0].levels, Array.from({ length: 48 }, (_, index) => String(index)))
    for (let attempt = 0; attempt < 20; attempt++) {
        let seed = 7 + attempt * 101
        const random = () => {
            seed = (seed * 16807) % 2147483647
            return seed / 2147483647
        }
        const state = createAssignmentState(design!)
        const forms: number[] = []
        for (let student = 0; student < 48; student++) {
            const assignment = allocateAssignment(design!, state, `c${student}`, random)
            forms.push(formForAssignment(assignment).formId)
            // a reload: the same form
            assert.deepEqual(allocateAssignment(design!, state, `c${student}`, random), assignment)
        }
        // a complete block: every form once, so every word large exactly 24
        // times and in every position-size cell exactly once
        assert.equal(new Set(forms).size, 48)
        const large = new Map<string, number>()
        const cells = new Set<string>()
        for (const formId of forms) {
            for (const item of formFromId(formId).items) {
                if (item.size === "large") large.set(item.word, (large.get(item.word) ?? 0) + 1)
                cells.add(`${item.word}@${item.position}:${item.size}`)
            }
        }
        assert.ok([...large.values()].every((count) => count === 24) && large.size === 24)
        assert.equal(cells.size, 24 * 24 * 2)
        assert.deepEqual(countAssignmentBlocks(design!, state).factors.map((factor) => [factor.key, factor.completeBlocks, factor.openBlockUsed]), [["form", 1, 0]])
        // the 49th student starts a new block
        allocateAssignment(design!, state, "c48", random)
        assert.deepEqual(countAssignmentBlocks(design!, state).factors.map((factor) => [factor.completeBlocks, factor.openBlockUsed]), [[1, 1]])
        assert.equal(countAssignmentBlocks(design!, state).assigned, 49)
    }
    // the summary carries the factor under the same key, the sequence and the shift derived from it
    const summary = summaryOf(run({ form: formFromId(27), jol: () => 50, recalled: () => false }))
    assert.equal(summary.form, 27)
    assert.equal(summary.sizeSequence, 2)
    assert.equal(summary.shift, 3)
    assert.equal(formForAssignment({ form: "27" }).formId, 27)
    // /try draws a valid form; an invalid level is a draw as well
    const drawn = formForAssignment(drawAssignment(design!))
    assert.ok(drawn.formId >= 0 && drawn.formId < 48)
    assert.ok(formForAssignment({ form: "48" }).formId < 48)
    // an incomplete block is reported as such
    const partial = createAssignmentState(design!)
    for (let student = 0; student < 5; student++) allocateAssignment(design!, partial, `p${student}`)
    assert.deepEqual(countAssignmentBlocks(design!, partial).factors.map((factor) => [factor.completeBlocks, factor.openBlockUsed]), [[0, 5]])
})

// --- the summary --------------------------------------------------------------------------------

test("the control case of the specification: ratings 80 vs 50 and recall 6 vs 4 of 12 give +30 and +16.67 points", () => {
    const form = formFromId(0)
    const large = form.items.filter((item) => item.size === "large")
    const small = form.items.filter((item) => item.size === "small")
    const recalled = new Set([...large.slice(0, 6), ...small.slice(0, 4)].map((item) => item.targetId))
    const summary = summaryOf(run({ form, jol: (item) => (item.size === "large" ? 80 : 50), recalled: (item) => recalled.has(item.targetId) }))
    assert.equal(summary.jolLarge, 80)
    assert.equal(summary.jolSmall, 50)
    assert.equal(summary.jolDiff, 30)
    assert.equal(summary.recallLargePct, 50)
    assert.equal(summary.recallSmallPct, 33.33)
    assert.equal(summary.recallDiff, 16.67)
    assert.equal(summary.hitsLarge, 6)
    assert.equal(summary.hitsSmall, 4)
    // calibration on the rated words: 80 - 50 and 50 - 33.33
    assert.equal(summary.calibLarge, 30)
    assert.equal(summary.calibSmall, 16.67)
    assert.equal(summary.calibDiff, 13.33)
    assert.equal(summary.jolQualifies, true)
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.timeoutRate, 0)
})

test("a missing judgement stays missing, never 0; 9 valid large ratings leave the expectation out but recall in; calibration uses only rated words", () => {
    const form = formFromId(5)
    const large = form.items.filter((item) => item.size === "large")
    const missing = new Set(large.slice(0, 3).map((item) => item.targetId))
    const records = run({ form, jol: (item) => (missing.has(item.targetId) ? null : item.size === "large" ? 70 : 40), recalled: (item) => item.size === "large" })
    const summary = summaryOf(records)
    assert.equal(summary.jolMissing, 3)
    assert.equal(summary.jolValidLarge, 9)
    assert.equal(summary.jolLarge, 70)
    assert.equal(summary.jolQualifies, false)
    assert.equal(summary.jolDiff, null)
    assert.equal(summary.calibLarge, null)
    assert.equal(summary.recallLargePct, 100)
    assert.equal(summary.recallDiff, 100)
    assert.equal(summary.qualityExclude, false)
    const items = parseItems(summary.items)
    assert.equal(items.filter((item) => item.jol === null).length, 3)
    assert.ok(items.every((item) => item.jol === null || item.jol === 70 || item.jol === 40))

    // ten valid in each size: the calibration uses exactly the rated words
    const ten = run({
        form,
        jol: (item) => (missing.has(item.targetId) && item.targetId === [...missing][0] ? null : item.size === "large" ? 60 : 30),
        recalled: (item) => missing.has(item.targetId)
    })
    const tenSummary = summaryOf(ten)
    assert.equal(tenSummary.jolValidLarge, 11)
    // 3 recalled large words, one of them unrated: 2 of the 11 rated ones
    assert.equal(tenSummary.calibLarge, Number((60 - (2 / 11) * 100).toFixed(2)))
    assert.equal(tenSummary.recallLargePct, 25)
})

test("an empty recall of a complete run is a valid 0 %", () => {
    const summary = summaryOf(run({ jol: () => 50, recalled: () => false }))
    assert.equal(summary.entries, 0)
    assert.equal(summary.recallSmallPct, 0)
    assert.equal(summary.recallLargePct, 0)
    assert.equal(summary.recallDiff, 0)
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.entryLog, "")
})

test("interrupted and repeated runs are flagged and excluded; an interrupted run has no measures", () => {
    // as the runner writes it for an interruption on word 7's judgement page:
    // six study records (word 7's trial is void) and the end record
    const interrupted = summaryOf([
        ...formFromId(0).items.slice(0, 6).map((item) => study(item, 50)),
        end(formFromId(0), { completed: false, interrupted: true, interruptPhase: "jol", interruptReason: "width", wordsShown: 7 })
    ])
    assert.equal(interrupted.interrupted, true)
    assert.equal(interrupted.interruptPhase, "jol")
    assert.equal(interrupted.interruptReason, "width")
    assert.equal(interrupted.complete, false)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(interrupted.jolSmall, null)
    assert.equal(interrupted.recallDiff, null)
    // the word on screen counts as presented
    assert.equal(interrupted.wordsPresented, 7)
    // no recall happened: the hit code is "-", never "not recalled"
    assert.ok((interrupted.items as string).split("|").every((item) => item.endsWith(":-")), interrupted.items as string)
    assert.ok(parseItems(interrupted.items).every((item) => item.hit === null))
    assert.equal(parseItems(interrupted.items).length, 6)
    // on the blank page the word's record exists already; in the fixation no word was shown
    const blank = summaryOf([...formFromId(0).items.slice(0, 7).map((item) => study(item, 50)), end(formFromId(0), { completed: false, interrupted: true, interruptPhase: "blank", interruptReason: "hidden", wordsShown: 7 })])
    assert.equal(blank.wordsPresented, 7)
    const fixation = summaryOf([end(formFromId(0), { completed: false, interrupted: true, interruptPhase: "fixation", interruptReason: "hidden", wordsShown: 0 })])
    assert.equal(fixation.wordsPresented, 0)
    assert.equal(fixation.items, null)
    const repeat = summaryOf(run({ jol: () => 50, recalled: () => true, outcome: { repeat: true } }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.complete, true)
    assert.equal(repeat.qualityExclude, true)
})

test("recall scoring: exact after normalisation, each target once, practice words as intrusions, the typo pass only for targets of five characters with one candidate", () => {
    // duplicates after normalisation are refused with the duplicate problem
    const first = checkEntry("Käse", [])
    assert.equal(first.ok, true)
    assert.deepEqual(checkEntry("kaese", ["kaese"]), { ok: false, problem: "duplicate" })
    assert.deepEqual(checkEntry("KAESE.", ["kaese"]), { ok: false, problem: "duplicate" })
    // every outer run of punctuation goes, inner characters stay
    assert.equal(normalizeEntry("Wolke.."), "wolke")
    assert.equal(normalizeEntry("(Hammer),"), "hammer")
    assert.equal(normalizeEntry("„Segel“."), "segel")
    assert.equal(normalizeEntry("...Käse!?"), "kaese")
    assert.equal(normalizeEntry("Fahr-rad"), "fahr-rad")
    assert.deepEqual(scoreFsjRecall(["Wolke..", "(Hammer),", "„Segel“."].map(normalizeEntry)).kinds.map((kind) => kind.kind), ["hit", "hit", "hit"])
    assert.deepEqual(checkEntry("   ", []), { ok: false, problem: "empty" })

    const score = scoreFsjRecall(["wolke", "wolke", "blume", "tasche", "hamer", "kase", "fahrad", "xyz", "segell"].map(normalizeEntry))
    const id = (word: string) => FSJ_MATERIAL.words.indexOf(word) + 1
    assert.deepEqual(score.kinds.map((kind) => kind.kind), ["hit", "unknown", "intrusion", "intrusion", "fuzzy", "unknown", "fuzzy", "unknown", "fuzzy"])
    assert.equal(score.kinds[0].position, id("Wolke"))
    assert.equal(score.kinds[4].position, id("Hammer"))
    assert.equal(score.kinds[6].position, id("Fahrrad"))
    assert.equal(score.hits.filter(Boolean).length, 1)
    assert.equal(score.hitsFuzzy.filter(Boolean).length, 4)
    assert.equal(score.intrusions, 2)
    // "kase" is one edit from Käse (4 letters): never matched by a typo
    assert.equal(score.hitsFuzzy[id("Käse") - 1], false)
    // an exact hit stays counted once; its typo does not count again
    const twice = scoreFsjRecall(["hammer", "hamer"])
    assert.deepEqual(twice.kinds.map((kind) => kind.kind), ["hit", "unknown"])

    // the shared rule keeps Remembering Words' behaviour: entries of five letters, both lists as candidates
    const sp = scoreFreeRecall(["kerze", "kerz", "nebel"], ["Kerze", "Anker"], { intrusions: ["Nebel"], fuzzy: { minLength: 5, lengthOf: "entry", candidates: "targetsAndIntrusions" } })
    assert.deepEqual(sp.kinds.map((kind) => kind.kind), ["hit", "unknown", "intrusion"])
})

test("the summary keeps no typed text, stays under 60 keys and 400 characters per string in the worst case", () => {
    const form = formFromId(47)
    // every target recalled exactly, then sixteen unknown entries, all after 10 s
    const typed = [...form.items.map((item) => item.word), ...Array.from({ length: 16 }, (_, index) => `zzz${index}abc`)]
        .map((text, index) => ({ normalized: normalizeEntry(text), atMs: 50000 + index * 100 }))
    const trials = form.items.map((item) => study(item, 100, 4999))
    const summary = computeFontSizeJolSummary([...trials, buildRecallRecord(typed, 60000, 0), end(form)])
    assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= SUMMARY_STRING_LIMIT, `${key}: ${value.length}`)
        assert.ok(value === null || typeof value !== "object", key)
    }
    assert.ok((summary.entryLog as string).length > 300)
    // a typo-tolerant hit makes an item code one character longer: still inside the limit
    const fuzzyTrials = form.items.map((item) => study(item, 100, 4999))
    const fuzzyTyped = form.items.filter((item) => Array.from(item.word).length >= 5).map((item, index) => ({ normalized: normalizeEntry(`${item.word}x`), atMs: 55000 + index }))
    const fuzzySummary = computeFontSizeJolSummary([...fuzzyTrials, buildRecallRecord(fuzzyTyped, 60000, 0), end(form)])
    assert.ok((fuzzySummary.items as string).length <= SUMMARY_STRING_LIMIT)
    assert.ok((fuzzySummary.fuzzyExtra as number) > 0)
    // nothing typed reaches the summary
    const text = JSON.stringify(summary)
    assert.ok(!text.includes("zzz"))
    assert.ok(!/Wolke|Hammer|Fahrrad/.test(text))
})

// --- the task, the settings and the version ---------------------------------------------------

test("the task: experimental, neutral student name, 45 s as a version of its own, the reveal closes collection, a stage minimum", () => {
    const definition = taskDefinitions.font_size_jol
    assert.equal(definition.experimental, true)
    assert.equal(definition.displayName, "Learning and rating words")
    assert.equal(definition.instructorName, "Metamemory illusion: font size and judgments of learning")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.minStage, { width: FSJ_STAGE.MIN_WIDTH_PX, height: FSJ_STAGE.MIN_HEIGHT_PX })
    assert.deepEqual(validateFontSizeJolConfig({}), { recallSeconds: 60 })
    assert.deepEqual(validateFontSizeJolConfig({ recallSeconds: 45 }), { recallSeconds: 45 })
    assert.deepEqual(validateFontSizeJolConfig({ recallSeconds: 50 }), { recallSeconds: 45 })
    assert.equal(taskVersionForConfig(definition, {}), FONT_SIZE_JOL_TASK_VERSION)
    assert.equal(taskVersionForConfig(definition, { recallSeconds: 45 }), FONT_SIZE_JOL_SHORT_RECALL_VERSION)
    assert.deepEqual([...acceptedTaskVersions("font_size_jol")], [FONT_SIZE_JOL_TASK_VERSION, FONT_SIZE_JOL_SHORT_RECALL_VERSION])
    // the 45-s variant is never listed with the standard
    assert.equal(isCurrentTaskVersion("font_size_jol", FONT_SIZE_JOL_SHORT_RECALL_VERSION), false)
    // the headline is the difference of the judgements
    assert.equal(definition.distribution.getValue({ jolDiff: 12.5, recallDiff: 4 }), 12.5)
    assert.equal(definition.distribution.betterDirection, "higher")
    // the library hides the print sizes from students
    assert.doesNotMatch(taskLibraryInfo.font_size_jol.principle, /size|print|large|small/i)
    assert.equal(taskLibraryInfo.font_size_jol.categoryId, "working_memory")
})

test("duration: 182 s typical, at most 229 s of test plus 24 s of practice; 45 s of recall saves 15 s", () => {
    assert.equal(estimateTaskDurationMs("font_size_jol"), 182000)
    assert.equal(estimateTaskDurationMs("font_size_jol", undefined, "limit"), 260000)
    const testMs = FSJ_TIMING.FIXATION_MS + FSJ_STRUCTURE.WORDS * (FSJ_TIMING.WORD_MS + FSJ_TIMING.JOL_LIMIT_MS + FSJ_TIMING.BLANK_MS) + 60000
    const practice = FSJ_STRUCTURE.PRACTICE_WORDS * (FSJ_TIMING.WORD_MS + FSJ_TIMING.JOL_LIMIT_MS + FSJ_TIMING.BLANK_MS) + FSJ_TIMING.PRACTICE_RECALL_MS
    assert.equal(testMs, 229000)
    assert.equal(practice, 24000)
    assert.equal(estimateTaskDurationMs("font_size_jol", { recallSeconds: 45 }), 167000)
    assert.equal(estimateTaskDurationMs("font_size_jol", { recallSeconds: 45 }, "limit"), 245000)
})

test("the runtime copy never changes a word of the pool, the practice or the preview", () => {
    const words = [...FSJ_MATERIAL.words, ...FSJ_MATERIAL.practice.map((item) => item.word), FSJ_MATERIAL.previewWord]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "font_size_jol", section)
            for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
    const runner = getRuntimeReplacementTable("de", "font_size_jol", "runner")
    assert.equal(applyRuntimeReplacements("This word is already in your list.", runner), "Dieses Wort steht bereits in deiner Liste.")
    assert.equal(applyRuntimeReplacements("How likely are you to remember this word at the end?", runner), "Wie wahrscheinlich wirst du dich am Ende an dieses Wort erinnern?")
    assert.equal(applyRuntimeReplacements("Remaining: ", runner), "Verbleibend: ")
    assert.equal(applyRuntimeReplacements("Word ", runner), "Wort ")
    assert.equal(applyRuntimeReplacements(" of 24", runner), " von 24")
})

// --- the class view ------------------------------------------------------------------------------

// judgements are one of the eleven values (multiples of ten)
function qualified(jolSmall: number, jolLarge: number, recalledSmall: number, recalledLarge: number, formId = 0): Record<string, unknown> {
    const form = formFromId(formId)
    const small = form.items.filter((item) => item.size === "small").slice(0, recalledSmall).map((item) => item.targetId)
    const large = form.items.filter((item) => item.size === "large").slice(0, recalledLarge).map((item) => item.targetId)
    const hits = new Set([...small, ...large])
    return summaryOf(run({ form, jol: (item) => (item.size === "large" ? jolLarge : jolSmall), recalled: (item) => hits.has(item.targetId) })) as unknown as Record<string, unknown>
}

function tooFewJols(recalledLarge: number): Record<string, unknown> {
    return summaryOf(run({ jol: (item) => (item.size === "large" && item.position % 2 === 0 ? null : 50), recalled: (item) => item.size === "large" && item.position <= recalledLarge * 2 })) as unknown as Record<string, unknown>
}

test("presenter: two measure groups on one 0-100 axis and both differences over exactly the same people; recall of all complete runs apart with its own n", () => {
    const valid = [qualified(40, 70, 4, 6), qualified(50, 60, 5, 5), qualified(30, 80, 3, 7), qualified(40, 60, 6, 6), qualified(50, 70, 4, 5), qualified(30, 50, 2, 4)]
    const few = [tooFewJols(3), tooFewJols(5)]
    const interrupted = summaryOf([end(formFromId(0), { completed: false, interrupted: true, interruptPhase: "word", interruptReason: "hidden" })]) as unknown as Record<string, unknown>
    const repeated = { ...qualified(40, 60, 4, 4), repeat: true, qualityExclude: true }
    const presenter = buildInstructorPresenterData("font_size_jol", [...valid, ...few], {}, [interrupted, repeated]) as InstructorPresenterSnapshot
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.plot?.domain, "percent")
    assert.deepEqual(presenter.plot?.series.map((item) => item.metric?.count), [6, 6, 6, 6])
    assert.deepEqual(presenter.plot?.groups?.map((group) => group.seriesIds), [["jolSmall", "jolLarge"], ["recallSmall", "recallLarge"]])
    const jolDiffs = valid.map((summary) => summary.jolDiff as number)
    const recallDiffs = valid.map((summary) => summary.recallDiff as number)
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    assert.equal(presenter.pairedMeasures?.measures.length, 2)
    assert.ok(Math.abs((presenter.pairedMeasures!.measures[0].metric!.mean) - mean(jolDiffs)) < 1e-9)
    assert.ok(Math.abs((presenter.pairedMeasures!.measures[1].metric!.mean) - mean(recallDiffs)) < 1e-9)
    assert.equal(presenter.pairedMeasures!.measures[1].metric!.count, 6)
    // the hero is the judgement difference, the same mean
    assert.ok(Math.abs(presenter.hero.metric!.mean - mean(jolDiffs)) < 1e-9)
    // the supplementary recall figure: all eight complete runs, with a line that says what the set is
    assert.equal(presenter.supplementary?.length, 1)
    assert.equal(presenter.supplementary![0].count, 8)
    assert.equal(presenter.supplementary![0].descriptionKey, "pages.instructorSession.results.presenter.supplementaryDescriptions.font_size_jol_recallAll")
    assert.deepEqual(presenter.supplementary![0].plot.series.map((item) => item.metric?.count), [8, 8])
    // the counts line: each finished run outside the main result under one reason
    assert.deepEqual(presenter.mainResult, {
        finished: 8, valid: 6, notInMain: 2,
        reasons: [
            { id: "repeat", label: "repeated on the same device", labelKey: "pages.instructorSession.results.presenter.labels.fsjReasonRepeat", count: 1 },
            { id: "interrupted", label: "run interrupted", labelKey: "pages.instructorSession.results.presenter.labels.fsjReasonInterrupted", count: 1 },
            { id: "tooFewJol", label: "fewer than 10 ratings in a print size", labelKey: "pages.instructorSession.results.presenter.labels.fsjReasonTooFew", count: 2 }
        ]
    })
    assert.equal(presenter.smallGroup, undefined)
    // the per-person differences are not part of the presenter (it is published)
    const text = JSON.stringify(presenter)
    assert.ok(!text.includes("\"pairs\"") && !text.includes("\"differences\""))
    // the dashboard-only paired payload: both measures and every person's two differences
    const paired = buildPairedContrast("font_size_jol", [...valid, ...few])!
    assert.equal(paired.measures?.length, 2)
    assert.deepEqual(paired.measures?.map((measure) => measure.pairs.length), [6, 6])
    assert.ok(Math.abs(paired.stats!.meanDiff - mean(jolDiffs)) < 1e-9)
    assert.ok(Math.abs(paired.measures![1].stats!.meanDiff - mean(recallDiffs)) < 1e-9)
    assert.deepEqual(paired.differences?.values, valid.map((summary) => [summary.jolDiff, summary.recallDiff]))
})

test("presenter: the specification's empty texts, the small-group line in its words, and no runs at all", () => {
    const few = [tooFewJols(2), tooFewJols(4)]
    const empty = buildInstructorPresenterData("font_size_jol", few, {}, []) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.font_size_jol")
    assert.equal(empty.hero.metric, null)
    // the recall of the complete runs stays visible
    assert.equal(empty.supplementary?.[0].count, 2)
    const interrupted = summaryOf([end(formFromId(0), { completed: false, interrupted: true, interruptPhase: "recall", interruptReason: "zoom" })]) as unknown as Record<string, unknown>
    // runs received, all left out: the task's own text with the counts
    const none = buildInstructorPresenterData("font_size_jol", [], {}, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(none.emptyKey, "pages.instructorSession.results.presenter.emptyStates.font_size_jol_allExcluded")
    assert.equal(none.mainResult?.reasons?.find((reason) => reason.id === "interrupted")?.count, 1)
    // nothing received at all: the waiting state (no presenter)
    assert.equal(buildInstructorPresenterData("font_size_jol", [], {}, []), null)
    const three = buildInstructorPresenterData("font_size_jol", [qualified(40, 60, 4, 5), qualified(50, 70, 3, 6), qualified(40, 50, 5, 5)]) as InstructorPresenterSnapshot
    assert.equal(three.smallGroup, true)
    assert.equal(three.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.font_size_jol")
    // other tasks keep their presenter shape
    const stroop = buildInstructorPresenterData("stroop_short", [{ medCongruent: 500, medIncongruent: 560, stroopEffect: 60 }]) as InstructorPresenterSnapshot
    assert.equal(stroop.pairedMeasures, undefined)
    assert.equal(stroop.plot?.groups, undefined)
})

test("statistics panel: three uniform raters keep the expectation measure with a no-variation line; the top level never switches to recall", () => {
    // every person rates every word 50 %: the judgement difference is 0 for all
    const uniform = [qualified(50, 50, 3, 5), qualified(50, 50, 4, 4), qualified(50, 50, 2, 6)]
    const paired = buildPairedContrast("font_size_jol", uniform)!
    assert.ok(paired)
    assert.deepEqual(paired.measures?.map((measure) => measure.id), ["jol", "recall"])
    const [jol, recall] = paired.measures!
    assert.equal(jol.stats, null)
    assert.deepEqual(jol.noVariation, { n: 3, meanDiff: 0 })
    assert.equal(jol.pairs.length, 3)
    assert.ok(recall.stats && recall.stats.n === 3)
    assert.equal(recall.noVariation, undefined)
    // the top-level fields repeat the first measure: no statistics, its pairs
    assert.equal(paired.stats, null)
    assert.deepEqual(paired.pairs, jol.pairs)
    assert.equal(paired.labelAKey, jol.labelAKey)
    // the dot plot keeps every person's two differences
    assert.equal(paired.differences?.values.length, 3)
    // fewer than three people: no panel
    assert.equal(buildPairedContrast("font_size_jol", uniform.slice(0, 2)), null)
    // the presenter itself is unchanged: both differences in the header
    const presenter = buildInstructorPresenterData("font_size_jol", uniform) as InstructorPresenterSnapshot
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.metric?.count), [3, 3])
})

// --- rehearsal ---------------------------------------------------------------------------------

test("simulate class: complete runs of the assigned form, differences and calibration follow the fresh values", () => {
    const seedSummary = qualified(40, 60, 4, 6)
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "FSJ001", clientId: "seed", summaryId: "seed-1", taskName: "font_size_jol", taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 25, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-14T10:00:00.000Z"
    }
    let state = 11
    const random = () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
    }
    for (let index = 0; index < 40; index++) {
        const event = buildSimulatedSummaryEvent(seed, { rng: random, assignment: { form: String(index) } })
        const summary = event.summary as Record<string, number | boolean | string | null>
        // the assigned form under its own key; the sequence and the shift follow from it
        assert.equal(summary.form, index)
        assert.equal(summary.sizeSequence, formFromId(index).sizeSequence)
        assert.equal(summary.shift, formFromId(index).shift)
        assert.equal("formId" in summary, false)
        assert.ok(Math.abs((summary.jolDiff as number) - ((summary.jolLarge as number) - (summary.jolSmall as number))) < 0.011)
        assert.ok(Math.abs((summary.recallDiff as number) - ((summary.recallLargePct as number) - (summary.recallSmallPct as number))) < 0.011)
        assert.ok(Math.abs((summary.calibDiff as number) - ((summary.calibLarge as number) - (summary.calibSmall as number))) < 0.011)
        assert.equal(summary.hitsSmall, Math.round((summary.recallSmallPct as number) * 12 / 100))
        assert.ok((summary.jolSmall as number) >= 0 && (summary.jolSmall as number) <= 100)
        assert.equal(summary.qualityExclude, false)
        assert.equal(summary.jolQualifies, true)
        assert.equal(summary.recallSeconds, 60)
        assert.equal(summary.items, null)
    }
})

// --- the shared pieces of v0.16.1 -------------------------------------------------------------------

test("stage guard: a hidden page, a width, zoom or pinch change end the phase; a change of the height alone does not", () => {
    const start = captureStage({ innerWidth: 390, innerHeight: 844, devicePixelRatio: 3, visualViewport: { scale: 1 } })
    assert.equal(compareStage(start, { ...start, height: 500 }), null)
    assert.equal(compareStage(start, { ...start, width: 844, height: 390 }), "width")
    assert.equal(compareStage(start, { ...start, devicePixelRatio: 3.3, width: 355 }), "zoom")
    assert.equal(compareStage(start, { ...start, scale: 1.4 }), "pinch")
    assert.equal(compareStage(start, { ...start, devicePixelRatio: 3.000000001 }), null)
    assert.deepEqual(captureStage({ innerWidth: 1366, innerHeight: 768 }), { width: 1366, height: 768, devicePixelRatio: 1, scale: 1 })
    assert.equal(describeViewport(start), "390x844")
})

test("repeat marker: per session, run and task, none on /try; a later mount in the same run finds it", () => {
    assert.equal(repeatMarkerKey("font_size_jol", { kind: "try" }), null)
    assert.equal(repeatMarkerKey("font_size_jol", undefined), null)
    const key = repeatMarkerKey("font_size_jol", { kind: "session", sessionCode: "ABC123", runId: "r1" })
    const otherRun = repeatMarkerKey("font_size_jol", { kind: "session", sessionCode: "ABC123", runId: "r2" })
    assert.ok(key && otherRun && key !== otherRun)
    assert.equal(hasRepeatMarker(key), false)
    // no storage here (node): the marker lives in memory
    setRepeatMarker(key)
    assert.equal(hasRepeatMarker(key), true)
    assert.equal(hasRepeatMarker(otherRun), false)
    assert.equal(hasRepeatMarker(null), false)
})

test("room: a task's stage minimum raises the window it needs; the stimulus box must offer the stage", () => {
    assert.deepEqual(windowMinimumFor(undefined), MIN_TASK_VIEWPORT)
    assert.deepEqual(windowMinimumFor(taskDefinitions.stroop_short), MIN_TASK_VIEWPORT)
    const minimum = windowMinimumFor(taskDefinitions.font_size_jol)
    assert.deepEqual(minimum, { width: 312, height: 220 })
    // a 320 px phone in portrait passes, a 300 px window does not
    assert.equal(isViewportTooSmall(320, 568, minimum), false)
    assert.equal(isViewportTooSmall(300, 568, minimum), true)
    assert.equal(stageFits({ width: 288, height: 0 }, 568, { width: 280, height: 180 }), true)
    assert.equal(stageFits({ width: 270, height: 0 }, 568, { width: 280, height: 180 }), false)
    assert.equal(stageFits({ width: 560, height: 0 }, 200, { width: 280, height: 180 }), false)
})

test("the items string reads back position by position", () => {
    const summary = summaryOf(run({ form: formFromId(30), jol: (item) => (item.position === 1 ? null : 60), recalled: (item) => item.position <= 2 }))
    const items = parseItems(summary.items)
    assert.equal(items.length, 24)
    assert.equal(items[0].jol, null)
    assert.equal(items[0].hit, "exact")
    assert.equal(items[2].hit, "none")
    assert.equal(items[0].targetId, formFromId(30).items[0].targetId)
    assert.equal(items[0].size, formFromId(30).items[0].size)
})

// --- the pools of the further languages (v0.23, Batch 10) ---------------------------------------------

// the delivered pools (internal/batch10-material/material/font_size_jol; English: internal/batch11-english, batch 11;
// Greek: internal/greek-material; Polish, Turkish, Chinese and Japanese: internal/lang-wave, both December 2026; Arabic, Persian, Hebrew and Hungarian: internal/lang-wave, January 2027):
// page, language, version, first words, practice, preview
const FURTHER_FSJ: ReadonlyArray<{ page: string; language: string; version: string; first: string[]; practice: [string, string]; preview: string }> = [
    { page: "en", language: "en", version: "font-en-own-v1", first: ["star", "barrel", "cheese", "sword"], practice: ["leaf", "bag"], preview: "mug" },
    { page: "fr", language: "fr", version: "font-fr-own-v1", first: ["nuage", "marteau", "fromage", "pont"], practice: ["fleur", "valise"], preview: "lampe" },
    { page: "es", language: "es", version: "font-es-own-v1", first: ["nube", "clavo", "queso", "puerto"], practice: ["flor", "bolsa"], preview: "mesa" },
    { page: "it", language: "it", version: "font-it-own-v1", first: ["nuvola", "chiodo", "zuppa", "ponte"], practice: ["fiore", "borsa"], preview: "lampada" },
    { page: "pt-BR", language: "pt", version: "font-pt-BR-own-v1", first: ["nuvem", "martelo", "queijo", "porto"], practice: ["flor", "bolsa"], preview: "abajur" },
    { page: "el", language: "el", version: "font-el-own-v1", first: ["αστέρι", "καρφί", "σούπα", "ποτάμι"], practice: ["καρέκλα", "τσάντα"], preview: "λάμπα" },
    { page: "pl", language: "pl", version: "font-pl-own-v1", first: ["wyspa", "drabina", "zupa", "motyl"], practice: ["kwiat", "torba"], preview: "lampa" },
    { page: "tr", language: "tr", version: "font-tr-own-v1", first: ["gemi", "makas", "peynir", "orman"], practice: ["elma", "bavul"], preview: "lamba" },
    { page: "zh-CN", language: "zh", version: "font-zh-own-v1", first: ["瀑布", "斧头", "豆腐", "轮船"], practice: ["西瓜", "书包"], preview: "风筝" },
    { page: "ja", language: "ja", version: "font-ja-own-v1", first: ["鉛筆", "バナナ", "火山", "タオル"], practice: ["絵本", "ロボット"], preview: "水筒" },
    { page: "ar", language: "ar", version: "font-ar-own-v1", first: ["قارب", "مفتاح", "برتقال", "بركان"], practice: ["قناع", "حزام"], preview: "مصباح" },
    { page: "fa", language: "fa", version: "font-fa-own-v1", first: ["دوربین", "جنگل", "پنیر", "کبریت"], practice: ["درخت", "چمدان"], preview: "لامپ" },
    { page: "he", language: "he", version: "font-he-own-v1", first: ["עפיפון", "גבינה", "סולם", "צפרדע"], practice: ["ארנב", "שמלה"], preview: "צלחת" },
    { page: "hu", language: "hu", version: "font-hu-own-v1", first: ["kavics", "sapka", "vonat", "gomba"], practice: ["sziget", "csont"], preview: "tigris" }
]

const poolOf = (language: string): FsjMaterial => {
    const variant = FSJ_MATERIAL_SPEC.variants.find((entry) => entry.language === language)
    assert.ok(variant, language)
    return variant!.material
}

// a complete run with this pool: every word rated 50, the typed entries scored by the pool
function poolRun(material: FsjMaterial, typedTexts: string[], formId = 0): FsjRecord[] {
    const form = formFromId(formId, material)
    const trials = form.items.map((item) => study(item, 50))
    const typed = typedTexts.map((text, index) => ({ normalized: normalizeEntry(text), atMs: 2000 + index * 1000 }))
    return [...trials, buildRecallRecord(typed, 60000, 0, material), end(form, { materialVersion: material.version })]
}

// the same word with an acute accent on its first vowel (a slip a phone keyboard makes easy)
const accented = (word: string) => word.replace(/[aeiou]/, (vowel) => `${vowel}́`).normalize("NFC")
// a Greek word typed without its tonos (there the accent belongs to the word, and leaving it out is the slip)
const withoutTonos = (word: string) => word.normalize("NFD").replace(/\p{M}+/gu, "").normalize("NFC")
// a Chinese word between full-width spaces with a full stop (there is no letter to slip on)
const spaced = (word: string) => `　${word}。　`
// a Japanese word in another written form than the one shown (kana for kanji, hiragana for katakana)
const otherForm = (word: string) => poolOf("ja").accepted?.[word]?.find((form) => form !== word) ?? word
// the word as another keyboard or a careful hand types it: Arabic with a vowel sign and a tatweel, Persian with a half-space and the ye and kaf of an Arabic keyboard, Hebrew with a vowel point and ordinary letters for the final ones
const respelled: Partial<Record<string, (word: string) => string>> = {
    ar: (word) => `${word[0]}\u064e\u0640${word.slice(1)}`,
    fa: (word) => `${word[0]}\u200c${word.slice(1)}`.replace(/\u06cc/g, "\u064a").replace(/\u06a9/g, "\u0643"),
    he: (word) => `${word[0]}\u05b8${word.slice(1)}`.replace(/[\u05da\u05dd\u05df\u05e3\u05e5]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) + 1))
}
const slipOf = (language: string) => respelled[language] ?? (language === "el" ? withoutTonos : language === "zh" ? spaced : language === "ja" ? otherForm : accented)

test("pools per language: German first and the fallback, then en, fr, es, it, pt (the Brazilian pool), el, pl, tr, zh, ja, ar, fa, he and hu, each with its own version", () => {
    assert.deepEqual(FSJ_MATERIAL_SPEC.variants.map((variant) => [variant.language, variant.version]), [
        ["de", "font-de-own-v1"], ["en", "font-en-own-v1"], ["fr", "font-fr-own-v1"], ["es", "font-es-own-v1"], ["it", "font-it-own-v1"], ["pt", "font-pt-BR-own-v1"], ["el", "font-el-own-v1"], ["pl", "font-pl-own-v1"], ["tr", "font-tr-own-v1"], ["zh", "font-zh-own-v1"], ["ja", "font-ja-own-v1"], ["ar", "font-ar-own-v1"], ["fa", "font-fa-own-v1"], ["he", "font-he-own-v1"], ["hu", "font-hu-own-v1"]
    ])
    assert.equal(FSJ_MATERIAL_SPEC.fallback, "de")
    assert.equal(FSJ_MATERIAL_SPEC.pooling, "by-version")
    assert.equal(FSJ_MATERIAL_SPEC.variants[0].material, FSJ_MATERIAL)
    for (const variant of FSJ_MATERIAL_SPEC.variants) {
        assert.equal(variant.material.version, variant.version, variant.language)
        assert.equal(variant.material.language, variant.language, variant.language)
    }
    for (const entry of FURTHER_FSJ) {
        const material = poolOf(entry.language)
        assert.deepEqual(material.words.slice(0, 4), entry.first, entry.language)
        assert.deepEqual(material.practice, [{ word: entry.practice[0], size: "small" }, { word: entry.practice[1], size: "large" }], entry.language)
        assert.equal(material.previewWord, entry.preview, entry.language)
    }
})

test("pools per language: the German rules hold for every pool (24 + 2 distinct, none within one edit, the preview apart, at most 7 letters); the further pools use a to z only, the Greek one Greek letters only, the Chinese, Japanese, Arabic, Persian and Hebrew ones their own characters", () => {
    for (const variant of FSJ_MATERIAL_SPEC.variants) {
        const material = variant.material
        const words = [...material.words, ...material.practice.map((item) => item.word)]
        assert.equal(material.words.length, 24, variant.language)
        const normalized = words.map(normalizeEntry)
        assert.equal(new Set(normalized).size, 26, variant.language)
        for (let a = 0; a < normalized.length; a++) {
            for (let b = a + 1; b < normalized.length; b++) assert.equal(withinOneEdit(normalized[a], normalized[b]), false, `${variant.language}: ${words[a]} ~ ${words[b]}`)
        }
        const preview = normalizeEntry(material.previewWord)
        assert.ok(!normalized.includes(preview), variant.language)
        for (const word of normalized) assert.equal(withinOneEdit(word, preview), false, `${variant.language}: ${word} ~ ${material.previewWord}`)
        // characters say more than letters: at most two in the Chinese pool, four in the Japanese one; without vowel letters words are shorter
        const longest: Partial<Record<string, number>> = { zh: 2, ja: 4, ar: 6, fa: 7, he: 6 }
        assert.equal(Math.max(...words.map((word) => Array.from(word).length)), longest[variant.language] ?? 7, variant.language)
        if (variant.language !== "de") {
            const letters = variant.language === "el" ? /^\p{Script=Greek}+$/u : variant.language === "zh" ? /^\p{Script=Han}+$/u : variant.language === "ja" ? /^[\p{Script=Han}\p{Script=Katakana}]+$/u : variant.language === "ar" ? /^[\u0621-\u063a\u0641-\u064a]+$/ : variant.language === "fa" ? /^[\u0621-\u0628\u062a-\u063a\u0641\u0642\u0644-\u0648\u067e\u0686\u0698\u06a9\u06af\u06cc]+$/ : variant.language === "he" ? /^[\u05d0-\u05ea]+$/ : /^[a-z]+$/
            for (const word of [...words, material.previewWord]) {
                assert.match(word, letters, `${variant.language}: ${word}`)
                assert.equal(word, word.normalize("NFC").toLowerCase(), `${variant.language}: ${word}`)
            }
        }
    }
})

test("pools per page: en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he and hu get their own pool and version without the notice; de, de-AT and other pages the German pool", () => {
    for (const entry of FURTHER_FSJ) {
        const variant = fsjVariantFor(entry.page)
        assert.equal(variant.language, entry.language, entry.page)
        assert.equal(variant.version, entry.version, entry.page)
        assert.equal(variant.material, poolOf(entry.language), entry.page)
        assert.equal(variant.isFallback, false, entry.page)
        assert.equal(materialNoticeFor("font_size_jol", entry.page), null, entry.page)
        assert.equal(summaryMaterialLanguage("font_size_jol", entry.page, entry.page), entry.language, entry.page)
        assert.equal(fsjMaterialOfVersion(entry.version), variant.material, entry.page)
        assert.ok(isFsjMaterialVersion(entry.version))
    }
    // a tag outside the registry and a missing one keep the German fallback pool (batch 11, review F3: the
    // runner resolves the page tag as it is, as the notice and the recorded material language do)
    for (const page of ["de", "de-AT", "zz", "nl", "", undefined]) {
        const variant = fsjVariantFor(page)
        assert.equal(variant.version, "font-de-own-v1", String(page))
        assert.equal(variant.material, FSJ_MATERIAL, String(page))
        assert.equal(variant.isFallback, page !== "de" && page !== "de-AT", String(page))
    }
    // batch 11: an English page (en-US too) runs the English pool without the notice (until then the German
    // pool with "Task language: German.")
    assert.equal(fsjVariantFor("en-US").version, "font-en-own-v1")
    assert.equal(fsjVariantFor("en-US").isFallback, false)
    assert.equal(materialNoticeFor("font_size_jol", "en"), null)
    assert.equal(materialNoticeFor("font_size_jol", "de"), null)
    assert.equal(summaryMaterialLanguage("font_size_jol", "de", "de"), "de")
    // a stored run of an English page with the German pool (before batch 11) keeps it by its version
    assert.equal(fsjMaterialOfVersion("font-de-own-v1"), FSJ_MATERIAL)
    // a stored run without a version or with an unknown one: the German pool
    assert.equal(fsjMaterialOfVersion(undefined), FSJ_MATERIAL)
    assert.equal(fsjMaterialOfVersion("font-fr-own-v2"), FSJ_MATERIAL)
    assert.equal(isFsjMaterialVersion("font-pt-own-v1"), false)
})

test("forms per pool: the same size sequence and shift as the German form, the words of the run's pool", () => {
    for (const entry of FURTHER_FSJ) {
        const material = poolOf(entry.language)
        for (const formId of [0, 27, 47]) {
            const german = formFromId(formId)
            const form = formFromId(formId, material)
            assert.deepEqual(form.items.map((item) => [item.position, item.targetId, item.size]), german.items.map((item) => [item.position, item.targetId, item.size]))
            for (const item of form.items) assert.equal(item.word, material.words[item.targetId - 1])
        }
        const assigned = formForAssignment({ form: "27" }, () => 0, material)
        assert.equal(assigned.formId, 27)
        assert.equal(assigned.items[0].word, material.words[assigned.items[0].targetId - 1])
    }
})

test("recall per pool: exact after normalisation, an accent, cedilla or tilde typed by mistake still counts, practice words are intrusions, the typo pass as in German", () => {
    for (const entry of FURTHER_FSJ) {
        const material = poolOf(entry.language)
        const id = (word: string) => material.words.indexOf(word) + 1
        // every target typed as shown, in capitals with punctuation, or with an accent (Greek: without the tonos): all 24 hit exactly
        const slip = slipOf(entry.language)
        for (const variantOf of [(word: string) => word, (word: string) => `${word.toUpperCase()}.`, slip]) {
            const score = scoreFsjRecall(material.words.map(variantOf).map(normalizeEntry), material)
            assert.equal(score.hits.filter(Boolean).length, 24, `${entry.language}: ${variantOf("nube")}`)
            assert.deepEqual(score.kinds.map((kind) => kind.position), material.words.map((word) => id(word)))
        }
        // a cedilla, a tilde and a grave accent count as the plain letter too (not in Chinese, Japanese, Arabic, Persian or Hebrew: tests of their own below)
        if (!usesInputMethod(entry.language) && !isRightToLeftPool(entry.language)) {
            const word = material.words.find((target) => (entry.language === "el" ? /ι/ : /[cn]/).test(target)) as string
            const marked = entry.language === "el" ? word.replace("ι", "ϊ") : word.replace("c", "ç").replace("n", "ñ").replace(/a/, "à")
            assert.notEqual(marked, word)
            assert.deepEqual(scoreFsjRecall([normalizeEntry(marked)], material).kinds, [{ kind: "hit", position: id(word) }], `${entry.language}: ${marked}`)
        }
        // the practice words (also with an accent) are intrusions, the other pools' words are unknown
        const practice = material.practice.map((item) => item.word)
        const intrusion = scoreFsjRecall([practice[0], slip(practice[1])].map(normalizeEntry), material)
        assert.equal(intrusion.intrusions, 2, entry.language)
        assert.equal(scoreFsjRecall(["wolke", "hammer"], material).unknown, 2, entry.language)
        // the typo pass: a long target with one letter left out counts as a typo hit, a target of four letters never; Chinese and Japanese have no such pass
        if (!usesInputMethod(entry.language)) {
            const long = material.words.find((target) => target.length >= FSJ_STRUCTURE.FUZZY_MIN_CHARS) as string
            const typo = scoreFsjRecall([normalizeEntry(long.slice(0, -1))], material)
            assert.deepEqual(typo.kinds, [{ kind: "fuzzy", position: id(long) }], `${entry.language}: ${long}`)
            assert.equal(typo.hits.filter(Boolean).length, 0)
        }
        const short = material.words.find((target) => target.length === 4)
        if (short) assert.equal(scoreFsjRecall([normalizeEntry(`${short}x`)], material).hitsFuzzy.filter(Boolean).length, 0, `${entry.language}: ${short}`)
    }
    // the German pool is scored as before: no folding of accents (a slip on "Wolke" is a typo hit, not an exact one)
    const german = scoreFsjRecall([normalizeEntry("Wólke"), normalizeEntry("Käse"), "kase"])
    assert.deepEqual(german.kinds.map((kind) => kind.kind), ["fuzzy", "hit", "unknown"])
    assert.deepEqual(scoreFsjRecall([normalizeEntry("Wólke")], FSJ_MATERIAL).kinds, [german.kinds[0]])
    assert.equal(foldDiacritics("maçã ñandú àèìòù"), "maca nandu aeiou")
    // the fold is a scoring option only: Remembering Words and the other callers keep their rule
    assert.deepEqual(scoreFreeRecall(["nubé"], ["nube"], { fuzzy: null }).kinds.map((kind) => kind.kind), ["unknown"])
    assert.deepEqual(scoreFreeRecall(["nubé"], ["nube"], { fuzzy: null, fold: foldDiacritics }).kinds.map((kind) => kind.kind), ["hit"])
})

test("the Greek fold: tonos, dialytika, final sigma and capitals never cost a hit; Latin input comes out as foldDiacritics gives it", () => {
    for (const typed of ["κερί", "κερι", "κέρι", "κερϊ", "κερΐ", "Κερί", "ΚΕΡΙ", "ΚΕΡΊ", "κερί".normalize("NFD")]) assert.equal(foldGreek(typed), "κερι", typed)
    for (const typed of ["λαγός", "λαγος", "λαγόσ", "λαγοσ", "ΛΑΓΟΣ", "ΛΑΓΌΣ"]) assert.equal(foldGreek(typed), "λαγοσ", typed)
    // a medial sigma typed as the final one
    assert.equal(foldGreek("αςτέρι"), foldGreek("αστέρι"))
    for (const typed of ["nube", "nubé", "Nubé", "maçã ñandú àèìòù", "WOLKE", "straße", "", "12"]) assert.equal(foldGreek(typed), foldDiacritics(typed), typed)
    // different words stay different
    assert.notEqual(foldGreek("κερί"), foldGreek("καρφί"))
    const material = poolOf("el")
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    assert.equal(everyWord((word) => withoutTonos(word).toUpperCase()), 24)
    assert.equal(everyWord((word) => `${withoutTonos(word)}.`), 24)
    assert.equal(everyWord((word) => word.normalize("NFD")), 24)
    assert.equal(everyWord((word) => word.replace(/σ/g, "ς")), 24)
    // the fold is the Greek pool's alone: the scoring of a list ending in a sigma needs it
    assert.deepEqual(scoreFreeRecall([normalizeEntry("λαγοσ")], ["λαγός"], { fuzzy: null, fold: foldDiacritics }).kinds.map((kind) => kind.kind), ["unknown"])
    assert.deepEqual(scoreFreeRecall([normalizeEntry("λαγοσ")], ["λαγός"], { fuzzy: null, fold: foldGreek }).kinds.map((kind) => kind.kind), ["hit"])
})

test("the Polish fold: with or without the Polish letters, ł as l; Latin input without ł comes out as foldDiacritics gives it", () => {
    const fold = (typed: string) => foldPolish(normalizeEntry(typed))
    for (const typed of ["łódka", "lódka", "łodka", "lodka", "ŁÓDKA", "Lodka.", "łódka".normalize("NFD")]) assert.equal(fold(typed), "lodka", typed)
    assert.equal(foldPolish("Łódź ąćęńśżź"), "Lodz acenszz")
    for (const typed of ["nube", "nubé", "maçã ñandú àèìòù", "WOLKE", "straße", "", "12"]) assert.equal(foldPolish(typed), foldDiacritics(typed), typed)
    // the fold is the Polish pool's alone
    assert.deepEqual(scoreFreeRecall([normalizeEntry("lodka")], ["łódka"], { fuzzy: null, fold: foldDiacritics }).kinds.map((kind) => kind.kind), ["unknown"])
    assert.deepEqual(scoreFreeRecall([normalizeEntry("lodka")], ["łódka"], { fuzzy: null, fold: foldPolish }).kinds.map((kind) => kind.kind), ["hit"])
    const material = poolOf("pl")
    assert.equal(scoreFsjRecall(material.words.map((word) => normalizeEntry(word.replace(/l/g, "ł"))), material).hits.filter(Boolean).length, 24)
})

test("the Turkish fold: with or without the Turkish letters and in capitals with I or İ a word matches its target; German input keeps ö = oe", () => {
    const fold = (typed: string) => foldTurkish(normalizeEntry(typed))
    for (const typed of ["köprü", "kopru", "köpru", "KÖPRÜ", "KOPRU", "köprü".normalize("NFD")]) assert.equal(fold(typed), "kopru", typed)
    for (const typed of ["ışık", "isik", "işik", "IŞIK", "ISIK", "İŞİK"]) assert.equal(fold(typed), "isik", typed)
    for (const typed of ["çiğdem", "cigdem", "ÇİĞDEM", "CIGDEM", "ÇIĞDEM"]) assert.equal(fold(typed), "cigdem", typed)
    // different words stay different
    assert.notEqual(fold("kova"), fold("kule"))
    const material = poolOf("tr")
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    assert.equal(everyWord((word) => word.toLocaleUpperCase("tr")), 24)
    assert.equal(everyWord((word) => word.toLocaleUpperCase("tr").normalize("NFD")), 24)
    assert.equal(everyWord((word) => word.toUpperCase()), 24)
    assert.equal(everyWord((word) => word.replace(/i/g, "ı")), 24)
    // the fold is the Turkish pool's alone; normalizeEntry and the German pool stay as they were
    assert.equal(normalizeEntry("Köprü"), "koeprue")
    assert.deepEqual(scoreFsjRecall(["kase", "buerste"], FSJ_MATERIAL).kinds.map((kind) => kind.kind), ["unknown", "hit"])
    assert.deepEqual(scoreFreeRecall([normalizeEntry("kopru")], ["köprü"], { fuzzy: null, fold: foldDiacritics }).kinds.map((kind) => kind.kind), ["unknown"])
    assert.deepEqual(scoreFreeRecall([normalizeEntry("kopru")], ["köprü"], { fuzzy: null, fold: foldTurkish }).kinds.map((kind) => kind.kind), ["hit"])
})

test("the Hungarian fold: without the accents, with ö and ü or õ and û for ő and ű, and in capitals a word matches its target", () => {
    const fold = (typed: string) => foldHungarian(normalizeEntry(typed))
    const typedAs: Record<string, string[]> = {
        kor: ["kör", "kor", "KÖR", "KOR", "Kör."],
        tukor: ["tükör", "tukor", "tükor", "tukör", "TÜKÖR"],
        tuz: ["tűz", "tüz", "tûz", "tuz", "TŰZ", "TÜZ"],
        erdo: ["erdő", "erdö", "erdõ", "erdo", "ERDŐ", "ERDÖ"],
        szek: ["szék", "szek", "SZÉK"],
        arviz: ["árvíz", "arviz", "ÁRVÍZ"],
        kosar: ["kosár", "kosar"],
        ut: ["út", "ut", "ÚT"]
    }
    for (const [folded, forms] of Object.entries(typedAs)) {
        for (const typed of forms) for (const form of [typed, typed.normalize("NFD")]) assert.equal(fold(form), folded, typed)
    }
    // different words stay different
    assert.equal(new Set(Object.keys(typedAs).map(fold)).size, Object.keys(typedAs).length)
    assert.notEqual(fold("szék"), fold("szók"))
    // normalizeEntry stays as it was, and foldDiacritics alone is not enough
    assert.equal(normalizeEntry("Tükör"), "tuekoer")
    assert.deepEqual(scoreFreeRecall([normalizeEntry("tukor")], ["tükör"], { fuzzy: null, fold: foldDiacritics }).kinds.map((kind) => kind.kind), ["unknown"])
    assert.deepEqual(scoreFreeRecall(["tukor", "erdö", "TUZ"].map(normalizeEntry), ["tükör", "erdő", "tűz"], { fuzzy: null, fold: foldHungarian }).kinds.map((kind) => kind.kind), ["hit", "hit", "hit"])
    // the pool: in capitals, and with any mark on its o and u, every word is an exact hit; foldDiacritics alone would lose some
    const material = poolOf("hu")
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    assert.equal(everyWord((word) => word.toUpperCase()), 24)
    for (const [o, u] of [["ó", "ú"], ["ö", "ü"], ["ő", "ű"], ["õ", "û"]]) assert.equal(everyWord((word) => word.replace(/o/g, o).replace(/u/g, u)), 24, o)
    const umlauts = material.words.map((word) => normalizeEntry(word.replace(/o/g, "ö").replace(/u/g, "ü")))
    assert.ok(scoreFreeRecall(umlauts, material.words, { fuzzy: null, fold: foldDiacritics }).hits.filter(Boolean).length < 24)
})

test("typed Chinese words: exactly the shown characters after NFKC and trimming; one character missing or wrong is another word, never a typo", () => {
    const material = poolOf("zh")
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    assert.equal(everyWord((word) => word), 24)
    assert.equal(everyWord((word) => `　${word}。`), 24)
    assert.equal(everyWord((word) => `《${word}》`), 24)
    assert.equal(everyWord((word) => word.normalize("NFD")), 24)
    for (const typed of [...material.words.map((word) => word.slice(0, 1)), ...material.words.map((word) => `${word.slice(0, 1)}们`), "pubu", "pu bu"]) {
        const score = scoreFsjRecall([normalizeEntry(typed)], material)
        assert.deepEqual(score.kinds, [{ kind: "unknown", position: null }], typed)
        assert.equal(score.hitsFuzzy.some(Boolean), false, typed)
    }
})

test("typed Japanese words: every accepted written form is the word, in hiragana and katakana alike; the voicing marks count, nothing is a typo", () => {
    const material = poolOf("ja")
    const accepted = material.accepted ?? {}
    assert.deepEqual(Object.keys(accepted), [...material.words, ...material.practice.map((item) => item.word), material.previewWord])
    // no form belongs to two words, also after the kana fold
    const forms = Object.entries(accepted).flatMap(([word, list]) => [...new Set(list.map((form) => foldKana(normalizeEntry(form))))].map((form) => [form, word]))
    assert.equal(new Set(forms.map(([form]) => form)).size, forms.length)
    const kindOf = (typed: string) => scoreFsjRecall([normalizeEntry(typed)], material).kinds[0]
    material.words.forEach((word, index) => {
        assert.ok(accepted[word].includes(word), word)
        for (const form of accepted[word]) {
            for (const typed of [form, `　${form}。`, form.normalize("NFD"), foldKana(form)]) assert.deepEqual(kindOf(typed), { kind: "hit", position: index + 1 }, typed)
        }
    })
    // half-width katakana
    assert.deepEqual(kindOf("ﾃｶﾞﾐ"), kindOf("手紙"))
    assert.equal(kindOf("ﾃｶﾞﾐ").kind, "hit")
    // the practice words are intrusions in every form
    for (const item of material.practice) for (const form of accepted[item.word]) assert.equal(kindOf(form).kind, "intrusion", form)
    // か is not が, a character less is another word, a word that is not on the list never counts
    for (const typed of ["かさん", "てかみ", "ハンカヂ", "ペンギ", "ンギン", "鉛", "えんぴ", "学校", "enpitsu"]) {
        const score = scoreFsjRecall([normalizeEntry(typed)], material)
        assert.deepEqual(score.kinds, [{ kind: "unknown", position: null }], typed)
        assert.equal(score.hitsFuzzy.some(Boolean), false, typed)
    }
    assert.equal(foldKana("ガがカか"), "ががかか")
    assert.equal(foldKana("nubé Käse 手紙ー"), "nubé Käse 手紙ー")
    assert.equal(foldJapanese({ 手紙: ["てがみ"] })("テガミ"), "手紙")
})

test("several words in one entry: 、 ， and ・ part two words like a space, only with the limits of a Chinese or Japanese pool", () => {
    const limits = { maxEntryChars: 40, maxEntries: 40, separators: CJK_WORD_SEPARATORS }
    for (const typed of ["鉛筆、時計", "鉛筆，時計", "鉛筆・時計", "鉛筆,時計", "鉛筆､時計", "鉛筆･時計", "鉛筆　時計", "鉛筆 時計"]) assert.deepEqual(checkEntry(typed, [], limits), { ok: false, problem: "severalWords" }, typed)
    // at the end of a word they only end it
    for (const typed of ["鉛筆、", "、鉛筆", "鉛筆。", "鉛筆"]) assert.deepEqual(checkEntry(typed, [], limits), { ok: true, normalized: "鉛筆" }, typed)
    assert.deepEqual(checkEntry("、", [], limits), { ok: false, problem: "empty" })
    // every other pool keeps white space as the only separator
    assert.deepEqual(checkEntry("wolke,hammer", []), { ok: true, normalized: "wolke,hammer" })
    assert.deepEqual(["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"].filter(usesInputMethod), ["zh", "ja"])
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/font_size_jol.tsx"), "utf8")
    assert.match(runner, /limits: inputMethod \? FSJ_RECALL_LIMITS_CJK : rightToLeft \? FSJ_RECALL_LIMITS_RTL : FSJ_RECALL_LIMITS,/)
})

test("the Arabic fold: vowel signs, tatweel, direction marks and the forms of alef, hamza, he and ye never cost a hit", () => {
    const material = poolOf("ar")
    const fold = (typed: string) => foldArabic(normalizeEntry(typed))
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    // alef with hamza above, below, with madda, wasla; waw and ye with hamza; ta marbuta, alef maqsura; the ye and kaf of a Persian keyboard
    for (const [typed, plain] of [["\u0623", "\u0627"], ["\u0625", "\u0627"], ["\u0622", "\u0627"], ["\u0671", "\u0627"], ["\u0624", "\u0648"], ["\u0626", "\u064a"], ["\u0629", "\u0647"], ["\u0649", "\u064a"], ["\u06cc", "\u064a"], ["\u06a9", "\u0643"]]) assert.equal(fold(typed), plain, typed)
    for (const mark of ["\u064e", "\u0651", "\u0652", "\u0640", "\u200e", "\u200f", "\u061c"]) assert.equal(everyWord((word) => `${word[0]}${mark}${word.slice(1)}`), 24, mark)
    assert.equal(everyWord((word) => word.replace(/\u0627/g, "\u0623").replace(/\u064a/g, "\u06cc")), 24)
    assert.equal(everyWord((word) => `\u200f${word}\u060c`), 24)
    // different letters stay different: te and ta, he and hha, sin and sad
    for (const [a, b] of [["\u062a", "\u0637"], ["\u0647", "\u062d"], ["\u0633", "\u0635"]]) assert.notEqual(fold(a), fold(b))
    // Latin input comes out as foldDiacritics gives it; the fold is this pool's alone
    for (const typed of ["nube", "nub\u00e9", "WOLKE", "", "12"]) assert.equal(foldArabic(typed), foldDiacritics(typed), typed)
    assert.notEqual(foldDiacritics("\u0629"), foldArabic("\u0629"))
})

test("the Persian fold: a half-space, an Arabic keyboard, vowel signs, tatweel and direction marks never cost a hit", () => {
    const material = poolOf("fa")
    const fold = (typed: string) => foldPersian(normalizeEntry(typed))
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    // the Arabic ye, alef maqsura, ye with hamza and kaf; ta marbuta and two other forms of he; alef with madda
    for (const [typed, plain] of [["\u064a", "\u06cc"], ["\u0649", "\u06cc"], ["\u0626", "\u06cc"], ["\u0643", "\u06a9"], ["\u0629", "\u0647"], ["\u06d5", "\u0647"], ["\u06c1", "\u0647"], ["\u0622", "\u0627"]]) assert.equal(fold(typed), plain, typed)
    for (const mark of ["\u200c", "\u064e", "\u0651", "\u0640", "\u200e", "\u200f"]) assert.equal(everyWord((word) => `${word[0]}${mark}${word.slice(1)}`), 24, mark)
    assert.equal(everyWord((word) => word.replace(/\u06cc/g, "\u064a").replace(/\u06a9/g, "\u0643").replace(/\u0647/g, "\u0629")), 24)
    // the four letters that Arabic lacks stay letters of their own
    for (const [a, b] of [["\u067e", "\u0628"], ["\u0686", "\u062c"], ["\u0698", "\u0632"], ["\u06af", "\u06a9"]]) assert.notEqual(fold(a), fold(b))
    // Latin input comes out as foldDiacritics gives it; the fold is this pool's alone
    for (const typed of ["nube", "nub\u00e9", "WOLKE", "", "12"]) assert.equal(foldPersian(typed), foldDiacritics(typed), typed)
})

test("the Hebrew fold: vowel points, direction marks and ordinary letters in the final place never cost a hit", () => {
    const material = poolOf("he")
    const fold = (typed: string) => foldHebrew(normalizeEntry(typed))
    const everyWord = (typedAs: (word: string) => string) => scoreFsjRecall(material.words.map(typedAs).map(normalizeEntry), material).hits.filter(Boolean).length
    for (const [typed, plain] of [["\u05da", "\u05db"], ["\u05dd", "\u05de"], ["\u05df", "\u05e0"], ["\u05e3", "\u05e4"], ["\u05e5", "\u05e6"]]) assert.equal(fold(typed), plain, typed)
    for (const mark of ["\u05b8", "\u05bc", "\u200e", "\u200f"]) assert.equal(everyWord((word) => `${word[0]}${mark}${word.slice(1)}`), 24, mark)
    assert.equal(everyWord((word) => word.replace(/[\u05da\u05dd\u05df\u05e3\u05e5]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) + 1))), 24)
    // letters that sound alike stay different: alef and ayin, tet and tav, kaf and qof, het and kaf, samekh and shin
    for (const [a, b] of [["\u05d0", "\u05e2"], ["\u05d8", "\u05ea"], ["\u05db", "\u05e7"], ["\u05d7", "\u05db"], ["\u05e1", "\u05e9"]]) assert.notEqual(fold(a), fold(b))
    // Latin input comes out as foldDiacritics gives it; the fold is this pool's alone
    for (const typed of ["nube", "nub\u00e9", "WOLKE", "", "12"]) assert.equal(foldHebrew(typed), foldDiacritics(typed), typed)
})

test("every pool: no fold makes two words equal, each word counts at its own place", () => {
    for (const { language, material } of FSJ_MATERIAL_SPEC.variants) {
        const words = [...material.words, ...material.practice.map((item) => item.word)]
        words.forEach((word, index) => {
            const [kind] = scoreFsjRecall([normalizeEntry(word)], material).kinds
            assert.deepEqual(kind, index < 24 ? { kind: "hit", position: index + 1 } : { kind: "intrusion", position: null }, `${language}: ${word}`)
        })
    }
})

test("Japanese: Add in the middle of a composition ends it before the field is emptied, and takes the word once", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/FreeRecallPanel.tsx"), "utf8")
    const submit = source.slice(source.indexOf("const submit = useCallback"), source.indexOf("const remove = useCallback"))
    // the text is read first (a browser may drop it with the focus), then the composition ends, then the entry is added
    const order = ["if (unconfirmedRef.current) return", "const text = inputValueRef.current", "if (held) document.getElementById(inputId)?.blur()", "addEntry(text)", "focusInput()"].map((step) => submit.indexOf(step))
    assert.ok(order.every((at, index) => at >= 0 && (index === 0 || at > order[index - 1])), order.join())
    // only for a pool that is typed as words with an input method
    assert.match(source, /heldRef\.current = composing && inputMethod === "words"/)
    assert.match(source, /onCompositionStart=\{recall\.inputMethod && /)
    // text that arrives late is not taken a second time; a new composition is
    assert.match(source, /if \(takenRef\.current !== null && value === takenRef\.current\) \{\s*clearField\(\)\s*return/)
    assert.match(source, /if \(composing\) takenRef\.current = null/)
})

test("an entry in Arabic, Persian or Hebrew: marks are taken out first, the Arabic comma parts two words, the field runs from right to left", () => {
    assert.deepEqual(["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"].filter(isRightToLeftPool), ["ar", "fa", "he"])
    const limits = { maxEntryChars: 40, maxEntries: 40, separators: ARABIC_WORD_SEPARATORS }
    for (const language of ["ar", "fa", "he"]) {
        const [first, second] = poolOf(language).words
        for (const typed of [`${first}\u060c${second}`, `${first}\u060c ${second}`, `${first} ${second}`]) assert.deepEqual(checkEntry(withoutMarks(typed), [], limits), { ok: false, problem: "severalWords" }, typed)
        // a direction mark outside a quotation mark hid the quotation mark from normalizeEntry
        for (const typed of [`\u200f\u00ab${first}\u00bb\u200f`, `${first}\u060c`, `\u200e${first}.`]) assert.deepEqual(checkEntry(withoutMarks(typed), [], limits), { ok: true, normalized: first }, typed)
    }
    assert.deepEqual(checkEntry(withoutMarks("\u200f"), [], limits), { ok: false, problem: "empty" })
    for (const typed of ["wolke", "nub\u00e9", "a b", ""]) assert.equal(withoutMarks(typed), typed)
    const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src/lib/tasks", file), "utf8")
    assert.match(read("font_size_jol.tsx"), /clean: rightToLeft \? withoutMarks : undefined/)
    assert.match(read("font_size_jol.tsx"), /wordLang=\{inputMethod \|\| rightToLeft \? materialLangTag\(material\.language\) : undefined\}/)
    assert.match(read("FreeRecallPanel.tsx"), /dir=\{dirAttribute\(wordLang\) \?\? undefined\}/)
})

test("a run per pool: recall and sizes scored by the run's pool, the version as poolVersion, no typed text in the summary", () => {
    for (const entry of FURTHER_FSJ) {
        const material = poolOf(entry.language)
        const form = formFromId(0, material)
        const large = form.items.filter((item) => item.size === "large").slice(0, 6).map((item) => item.word)
        const small = form.items.filter((item) => item.size === "small").slice(0, 3).map((item) => item.word)
        const summary = summaryOf(poolRun(material, [...large, ...small.map(slipOf(entry.language)), material.practice[0].word, "zzzqqq"]))
        assert.equal(summary.poolVersion, entry.version, entry.language)
        assert.equal(summary.hitsLarge, 6, entry.language)
        assert.equal(summary.hitsSmall, 3, entry.language)
        assert.equal(summary.intrusions, 1, entry.language)
        assert.equal(summary.unknownEntries, 1, entry.language)
        // the result page names the words of the run's pool
        const items = parseItems(summary.items)
        assert.equal(items.length, 24)
        assert.equal(fsjMaterialOfVersion(summary.poolVersion).words[items[0].targetId - 1], form.items[0].word)
        const text = JSON.stringify(summary)
        for (const word of [...large, "zzzqqq"]) assert.ok(!text.includes(`"${word}`) && !text.includes(word.toUpperCase()), `${entry.language}: ${word}`)
        assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT)
    }
})

test("the runtime copy of every locale leaves the pool it shows unchanged (the further languages' own pools on their pages)", () => {
    for (const locale of RUNTIME_COPY_LOCALES) {
        const material = fsjVariantFor(locale).material
        const words = [...material.words, ...material.practice.map((item) => item.word), material.previewWord]
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "font_size_jol", section)
            for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
})
