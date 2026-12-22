import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countLevels, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import { CUED_FIELD_INITIAL, cuedFieldStep, scoreCuedAnswer, type CuedFieldEvent, type CuedRecallHow, type CuedRecallRecord } from "../src/lib/tasks/cuedRecallLogic"
import { normalizeEntry, withinOneEdit } from "../src/lib/tasks/freeRecallLogic"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import {
    buildRifPlan,
    computeRifSummary,
    decodeRifTrials,
    encodeRifTrial,
    formatRifStudyOrder,
    isRifComparable,
    isRifFacilitationComparable,
    parseRifStudyOrder,
    reconcileSimulatedRetrievalInducedForgettingSummary,
    RIF_FUZZY_MIN_LENGTH,
    RIF_REASONS,
    RIF_SCREEN_MS,
    RIF_TYPICAL_ANSWER_MS,
    rifAnsweredRecord,
    rifAnswerMs,
    rifDifference,
    rifExclusionReason,
    rifItemValues,
    rifLanguagesOf,
    rifListVersionFrom,
    rifPairsSkippedBetween,
    rifPracticePauseIndex,
    rifReachedStudy,
    rifRoleOf,
    rifRunMs,
    rifScheduleFrom,
    rifScoreOptions,
    rifSignCounts,
    rifRetiredTableItemId,
    rifTableItemId,
    rifStudySchedule,
    rifTechnicalRecord,
    rifTenths,
    rifVersionCounts,
    rifVersionsUnbalanced,
    simulateRifRecords,
    type RifCode,
    type RifEndRecord,
    type RifListVersion,
    type RifQuestionRecord,
    type RifRecord,
    type RifRole
} from "../src/lib/tasks/retrievalInducedForgettingLogic"
import { isRifItemId, isRifRetiredVersion, RIF_ITEM_IDS, RIF_MATERIALS, RIF_RETIRED_WORDS, rifItems, rifLanguageOf, rifMaterialForVersion, rifMaterialOf, rifPanelMaterial, rifShownWords, rifStem, rifStimulusTexts, rifTargets, rifVariantsOf, type RifLanguage } from "../src/lib/tasks/retrievalInducedForgettingMaterials"
import { retrievalInducedForgettingAnnotations } from "../src/lib/tasks/retrievalInducedForgettingPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { getTaskDefinition, RIF_LIST_VERSIONS, RIF_MATERIAL_VERSIONS, RIF_STAGE, RIF_STRUCTURE, RIF_THRESHOLDS, RIF_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("retrieval_induced_forgetting") as readonly ("de" | "en")[]

const TASK = "retrieval_induced_forgetting"
const ROOT = process.cwd()
const en = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", "en.json"), "utf8"))
const de = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", "de.json"), "utf8"))
const lookup = (messages: Record<string, unknown>, key: string): unknown => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const letters = (word: string) => Array.from(word.normalize("NFC")).length
const sumOf = (values: number[]) => values.reduce((total, value) => total + value, 0)
const mean = (values: number[]) => sumOf(values) / values.length

// --- a run as the runner records it ---------------------------------------------------------------

interface RunOptions {
    language?: RifLanguage
    listVersion?: RifListVersion
    seed?: number
    // per role: how many of the six final questions were recalled (c), the first ones in plan order
    recalled?: Partial<Record<RifRole, number>>
    // the code of the questions not recalled
    miss?: RifCode
    // codes of single final questions by their place (0-based), after the rule above
    testCodes?: Record<number, RifCode>
    // the codes of the 18 interim questions (default: all c)
    interimCodes?: RifCode[]
    interimCount?: number
    testCount?: number
    end?: Partial<RifEndRecord>
}

function run(options: RunOptions = {}): RifRecord[] {
    const language = options.language ?? "de"
    const listVersion = options.listVersion ?? "A1"
    const seed = options.seed ?? 12345
    const material = RIF_MATERIALS[language]
    const plan = buildRifPlan(material, listVersion, seed)
    const recalled = { rpPlus: 4, nrpPlus: 3, rpMinus: 2, nrpMinus: 4, ...options.recalled }
    const used: Record<RifRole, number> = { rpPlus: 0, nrpPlus: 0, rpMinus: 0, nrpMinus: 0 }
    const interim: RifQuestionRecord[] = plan.interim.slice(0, options.interimCount ?? 18).map((question, index) => {
        const code = options.interimCodes?.[index] ?? "c"
        return { kind: "interim", index: index + 1, itemId: question.item.id, block: question.round, code, rtMs: code === "h" ? null : code === "t" ? 7000 : 3200 + index, how: code === "h" ? null : code === "t" ? "limit" : "enter", remainder: false, discarded: 0 }
    })
    const testRecords: RifQuestionRecord[] = plan.test.slice(0, options.testCount ?? 24).map((question, index) => {
        let code: RifCode = used[question.role] < recalled[question.role] ? "c" : options.miss ?? "n"
        used[question.role] += 1
        if (options.testCodes && options.testCodes[index] !== undefined) code = options.testCodes[index]
        return { kind: "test", index: index + 1, itemId: question.item.id, block: question.part, code, rtMs: code === "h" ? null : code === "t" ? 8000 : 4000 + index * 10, how: code === "h" ? null : code === "t" ? "limit" : index % 2 === 0 ? "enter" : "button", remainder: false, discarded: 0 }
    })
    const end: RifEndRecord = {
        kind: "end",
        language,
        materialVersion: material.materialVersion,
        listVersion,
        seed,
        studyStarted: true,
        studyOrder: formatRifStudyOrder(plan.study),
        practiceCodes: ["c", "n"],
        digits: RIF_STRUCTURE.DIGITS.map((digit) => ({ digit, response: digit % 2 === 0 ? "even" : "odd", rtMs: 700 })),
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        studyInterrupted: false,
        interruptPhase: null,
        hiddenCount: 0,
        blurCount: 0,
        endPauses: 0,
        studyPairMs: Array.from({ length: 24 }, (_, index) => 3000 + (index % 3) - 1),
        onsetDriftMs: 4.2,
        durationMs: 372000,
        ...options.end
    }
    return [...interim, ...testRecords, end]
}

const summaryOf = (records: RifRecord[]) => computeRifSummary(records) as unknown as Record<string, unknown>
const person = (options: RunOptions = {}) => summaryOf(run(options))

// --- the material ------------------------------------------------------------------------------------

test("both pools are the specification's tables with the ten replacements of the norm check (v0.20.9), the material versions rif-de-2 / rif-en-2 and the practice words", () => {
    const words = (language: RifLanguage) => RIF_MATERIALS[language].categories.map((category) => [category.label, category.half, ...category.words])
    assert.deepEqual(words("de"), [
        ["OBST", "A", "Pfirsich", "Ananas", "Mango", "Himbeere"],
        ["VOGEL", "B", "Spatz", "Fink", "Meise", "Taube"],
        ["BAUM", "A", "Birke", "Pappel", "Ahorn", "Kastanie"],
        ["SPORTART", "B", "Basketball", "Reiten", "Tennis", "Volleyball"],
        ["KÖRPERTEIL", "A", "Knie", "Hals", "Nase", "Zehe"],
        ["FISCH", "B", "Karpfen", "Hering", "Forelle", "Sardine"]
    ])
    assert.deepEqual(words("en"), [
        ["FRUIT", "A", "Pineapple", "Grape", "Strawberry", "Mango"],
        ["BIRD", "B", "Sparrow", "Crow", "Pigeon", "Hawk"],
        ["TREE", "A", "Maple", "Spruce", "Birch", "Pine"],
        ["SPORT", "B", "Basketball", "Rugby", "Swimming", "Hockey"],
        ["BODY PART", "A", "Knee", "Finger", "Nose", "Hand"],
        ["FISH", "B", "Bass", "Goldfish", "Herring", "Catfish"]
    ])
    assert.deepEqual(RIF_MATERIAL_VERSIONS, { de: "rif-de-2", en: "rif-en-2" })
    assert.equal(RIF_MATERIALS.de.materialVersion, "rif-de-2")
    assert.equal(RIF_MATERIALS.en.materialVersion, "rif-en-2")
    assert.deepEqual([RIF_MATERIALS.de.practice.category, ...RIF_MATERIALS.de.practice.words], ["WETTER", "Hagel", "Sturm"])
    assert.deepEqual([RIF_MATERIALS.en.practice.category, ...RIF_MATERIALS.en.practice.words], ["WEATHER", "Hail", "Storm"])
    // the sample questions: the interim format (two letters), then the final format (one letter)
    assert.deepEqual(RIF_MATERIALS.de.practice.questions, [{ word: "Sturm", stem: "St" }, { word: "Hagel", stem: "H" }])
    assert.deepEqual(RIF_MATERIALS.en.practice.questions, [{ word: "Storm", stem: "St" }, { word: "Hail", stem: "H" }])
    // item ids 1a ... 6d in both languages
    assert.deepEqual([...RIF_ITEM_IDS], ["1a", "1b", "1c", "1d", "2a", "2b", "2c", "2d", "3a", "3b", "3c", "3d", "4a", "4b", "4c", "4d", "5a", "5b", "5c", "5d", "6a", "6b", "6c", "6d"])
    assert.deepEqual(rifItems(RIF_MATERIALS.en).map((item) => item.id), [...RIF_ITEM_IDS])
    assert.ok(isRifItemId("3c"))
    assert.ok(!isRifItemId("7a"))
    // the halves: A = categories 1, 3, 5; B = 2, 4, 6
    for (const language of MATERIAL_LANGUAGES) {
        for (const category of RIF_MATERIALS[language].categories) assert.equal(category.half, category.index % 2 === 1 ? "A" : "B")
    }
})

// the named exceptions of rule 5 (halves within 10 letters), open for the owner
const HALF_BALANCE_EXCEPTIONS: Partial<Record<RifLanguage, { halfA: number; halfB: number }>> = { de: { halfA: 67, halfB: 78 } }

test("material rules 1-3 and 5: six by four, distinct, four initials per category, 4-10 plain letters, no target within one edit of another, the length balance", () => {
    const expectedSums = { de: { set1: 71, set2: 74, halfA: 67, halfB: 78 }, en: { set1: 73, set2: 70, halfA: 67, halfB: 76 } }
    for (const language of MATERIAL_LANGUAGES) {
        const material = RIF_MATERIALS[language]
        assert.equal(material.categories.length, RIF_STRUCTURE.CATEGORIES)
        const targets = rifTargets(material)
        assert.equal(targets.length, 24)
        assert.equal(new Set(targets.map(normalizeEntry)).size, 24, `${language}: no word twice`)
        for (const category of material.categories) {
            assert.equal(category.words.length, 4)
            assert.equal(new Set(category.words.map((word) => word[0])).size, 4, `${language} ${category.label}: four initials`)
            assert.equal(new Set(category.words.map((word) => rifStem(word, 2))).size, 4)
            const set1 = letters(category.words[0]) + letters(category.words[1])
            const set2 = letters(category.words[2]) + letters(category.words[3])
            assert.ok(Math.abs(set1 - set2) <= 2, `${language} ${category.label}: sets differ by ${Math.abs(set1 - set2)}`)
        }
        for (const word of targets) {
            assert.ok(letters(word) >= 4 && letters(word) <= 10, `${word}: 4-10 letters`)
            assert.match(word, /^[A-Za-z]+$/, `${word}: no umlaut, ß, hyphen or space`)
        }
        const others = [...targets, ...material.practice.words].map(normalizeEntry)
        for (const word of targets.map(normalizeEntry)) {
            for (const other of others) {
                if (other === word) continue
                assert.ok(!withinOneEdit(word, other), `${language}: ${word} within one edit of ${other}`)
            }
        }
        const items = rifItems(material)
        const sum = (filter: (item: (typeof items)[number]) => boolean) => sumOf(items.filter(filter).map((item) => letters(item.word)))
        const sums = { set1: sum((item) => item.set === 1), set2: sum((item) => item.set === 2), halfA: sum((item) => item.category.half === "A"), halfB: sum((item) => item.category.half === "B") }
        assert.deepEqual(sums, expectedSums[language])
        // the one documented exception (header, rule 5): the German halves differ
        // by 11 since Volleyball came in (Segeln would leave SPORTART's sets 4
        // apart); pinned exactly, every other pool keeps the rule of 10
        const halfException = HALF_BALANCE_EXCEPTIONS[language]
        if (halfException) assert.deepEqual({ halfA: sums.halfA, halfB: sums.halfB }, halfException)
        else assert.ok(Math.abs(sums.halfA - sums.halfB) <= 10, `${language}: halves differ by ${Math.abs(sums.halfA - sums.halfB)}`)
    }
    // rule 6: no colour words, no Orange
    const colours = ["orange", "red", "green", "blue", "yellow", "rot", "grün", "blau", "gelb", "lila", "rosa"]
    for (const language of MATERIAL_LANGUAGES) for (const word of rifTargets(RIF_MATERIALS[language])) assert.ok(!colours.includes(word.toLowerCase()), word)
})

test("every target has a plural or side form, or stands in the same-plural or no-plural list; the specification's variants verbatim", () => {
    assert.deepEqual(Object.values(RIF_MATERIALS.de.variants).flat(), ["Pfirsiche", "Ananasse", "Mangos", "Himbeeren", "Spatzen", "Finken", "Meisen", "Tauben", "Birken", "Pappeln", "Ahorne", "Kastanien", "Hälse", "Nasen", "Zeh", "Zehen", "Heringe", "Forellen", "Sardinen", "Stürme"])
    assert.deepEqual(Object.values(RIF_MATERIALS.en.variants).flat(), ["Pineapples", "Grapes", "Strawberries", "Mangos", "Mangoes", "Sparrows", "Crows", "Pigeons", "Hawks", "Maples", "Spruces", "Birches", "Pines", "Knees", "Fingers", "Noses", "Hands", "Basses", "Goldfishes", "Herrings", "Catfishes", "Storms"])
    assert.deepEqual([...RIF_MATERIALS.de.samePlural], ["Ananas", "Knie", "Karpfen"])
    assert.deepEqual([...RIF_MATERIALS.de.noPlural], ["Basketball", "Reiten", "Tennis", "Volleyball"])
    assert.deepEqual([...RIF_MATERIALS.en.samePlural], ["Bass", "Goldfish", "Catfish"])
    assert.deepEqual([...RIF_MATERIALS.en.noPlural], ["Basketball", "Rugby", "Swimming", "Hockey"])
    for (const language of MATERIAL_LANGUAGES) {
        const material = RIF_MATERIALS[language]
        for (const word of rifTargets(material)) {
            const covered = rifVariantsOf(material, word).length > 0 || material.samePlural.includes(word) || material.noPlural.includes(word)
            assert.ok(covered, `${language} ${word}`)
        }
        // every variant belongs to a target or a practice word
        for (const word of Object.keys(material.variants)) assert.ok(rifTargets(material).includes(word) || material.practice.words.includes(word as never), word)
    }
    assert.deepEqual(rifVariantsOf(RIF_MATERIALS.de, "Hals"), ["Hälse"])
    assert.deepEqual(rifVariantsOf(RIF_MATERIALS.de, "Hagel"), [])
})

// every string literal of a source file outside comments
function stringLiterals(source: string): string[] {
    const literals: string[] = []
    let index = 0
    while (index < source.length) {
        if (source.startsWith("//", index)) {
            const end = source.indexOf("\n", index)
            index = end < 0 ? source.length : end
        } else if (source.startsWith("/*", index)) {
            const end = source.indexOf("*/", index + 2)
            index = end < 0 ? source.length : end + 2
        } else if (source[index] === "\"" || source[index] === "'" || source[index] === "`") {
            const quote = source[index]
            let end = index + 1
            while (end < source.length && source[end] !== quote) end += source[end] === "\\" ? 2 : 1
            literals.push(source.slice(index + 1, end))
            index = end + 1
        } else {
            index += 1
        }
    }
    return literals
}

// The documented exceptions to rule 7 (materials header): norm-check
// proposals of v0.20.9 without an overlap-free alternative, open for the
// owner. Any other overlap fails.
const RULE7_EXCEPTIONS = [
    "Finger in mouselabSearchMaterials.ts",
    "Finger in semanticPrimingMaterials.ts",
    "Fingers in countingBouncesMaterials.ts",
    "Hand in semanticPrimingMaterials.ts",
    "Nose in semanticPrimingMaterials.ts",
    "Tennis in semanticPrimingMaterials.ts"
]

test("rule 7: no target, variant or practice word stands in another task's word pool (every *Materials.ts module and serialPositionLogic.ts present), but for the documented exceptions", () => {
    const tasksDir = path.join(ROOT, "src", "lib", "tasks")
    const files = fs.readdirSync(tasksDir).filter((name) => name.endsWith("Materials.ts") && !name.startsWith("retrievalInducedForgetting"))
    files.push("serialPositionLogic.ts")
    assert.ok(files.length >= 30, `${files.length} pool files`)
    const mine = new Map<string, string>()
    for (const language of MATERIAL_LANGUAGES) {
        const material = RIF_MATERIALS[language]
        for (const word of [...rifTargets(material), ...Object.values(material.variants).flat(), ...material.practice.words]) mine.set(normalizeEntry(word), word)
    }
    const overlaps: string[] = []
    for (const file of files) {
        for (const literal of stringLiterals(fs.readFileSync(path.join(tasksDir, file), "utf8"))) {
            for (const word of literal.match(/[\p{L}]+/gu) ?? []) {
                const hit = mine.get(normalizeEntry(word))
                if (hit) overlaps.push(`${hit} in ${file}`)
            }
        }
    }
    assert.deepEqual([...new Set(overlaps)].sort(), RULE7_EXCEPTIONS)
})

test("rule 8: no stimulus of either pool equals a key of any runtime-copy table; the German interface leaves every stimulus as it is; the task has no substring entry", () => {
    const keys = new Set<string>()
    for (const [taskName] of Object.entries(TASK_RUNTIME_COPY_DE)) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
        }
    }
    const stimuli = MATERIAL_LANGUAGES.flatMap((language) => {
        const material = RIF_MATERIALS[language]
        // the words, categories, stems of both quizzes and the practice, the
        // practice words, the combined cues and every word of the panel
        return [...rifStimulusTexts(material), ...rifItems(material).flatMap((item) => [`${item.category.label} ${rifStem(item.word, 2)}`, `${item.category.label} ${rifStem(item.word, 1)}`]), ...Object.values(material.variants).flat()]
    })
    assert.ok(stimuli.includes("KÖRPERTEIL") && stimuli.includes("BODY PART") && stimuli.includes("Pf") && stimuli.includes("P"))
    // the one documented exception (materials header, rule 8): "No", the
    // two-letter stem of Nose (rif-en-2), is a key of four other tasks'
    // tables; it is in neither the shared table nor this task's (checked
    // below), and the English pool runs only with the English interface
    assert.deepEqual(stimuli.filter((text) => keys.has(text)), ["No"])
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const text of stimuli) assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
        // only exact entries of its own (a short substring key could change a word)
        assert.deepEqual(Object.keys(TASK_RUNTIME_COPY_DE[TASK][section]?.substring ?? {}), [], section)
    }
})

// The norm check of v0.20.9 (a QA helper's spreadsheet, sheet "2 Word norms",
// read with openpyxl, copied here as constants): the ranks of the ten words that
// came in, the rank-1 members of every category (the sheet's "most typical
// member" column with the helper's corrections: Eagle, not Robin; Leg, not Arm;
// shared first ranks for SPORTART and FISH) and the ten words that left
const NORM_REPLACEMENTS = {
    de: { Fink: { rank: "2", count: "17", replaces: "Rabe" }, Tennis: { rank: "4", count: "16", replaces: "Turnen" }, Volleyball: { rank: "4", count: "16", replaces: "Handball" } },
    en: {
        Strawberry: { rank: "6-7", count: "0.40", replaces: "Blueberry" },
        Pine: { rank: "2", count: "0.63", replaces: "Cedar" },
        Finger: { rank: "4", count: "0.67", replaces: "Shoulder" },
        Nose: { rank: "9", count: "0.53", replaces: "Elbow" },
        Hand: { rank: "8", count: "0.54", replaces: "Thumb" },
        Bass: { rank: "4", count: "0.33", replaces: "Trout" },
        Catfish: { rank: "5", count: "0.27", replaces: "Sardine" }
    }
} as const
const RANK_ONE: Readonly<Record<RifLanguage, Readonly<Record<string, readonly string[]>>>> = {
    de: { OBST: ["Apfel"], VOGEL: ["Amsel"], BAUM: ["Eiche"], SPORTART: ["Fußball", "Handball", "Schwimmen"], "KÖRPERTEIL": ["Kopf"], FISCH: ["Hai"] },
    en: { FRUIT: ["Apple"], BIRD: ["Eagle"], TREE: ["Oak"], SPORT: ["Football"], "BODY PART": ["Leg"], FISH: ["Salmon", "Trout"] }
}
// the pools before the norm check (rif-de-1 / rif-en-1, task version 1.0)
const POOLS_V1: Readonly<Record<RifLanguage, readonly string[][]>> = {
    de: [["Pfirsich", "Ananas", "Mango", "Himbeere"], ["Spatz", "Rabe", "Meise", "Taube"], ["Birke", "Pappel", "Ahorn", "Kastanie"], ["Basketball", "Reiten", "Turnen", "Handball"], ["Knie", "Hals", "Nase", "Zehe"], ["Karpfen", "Hering", "Forelle", "Sardine"]],
    en: [["Pineapple", "Grape", "Blueberry", "Mango"], ["Sparrow", "Crow", "Pigeon", "Hawk"], ["Maple", "Spruce", "Birch", "Cedar"], ["Basketball", "Rugby", "Swimming", "Hockey"], ["Knee", "Shoulder", "Elbow", "Thumb"], ["Trout", "Goldfish", "Herring", "Sardine"]]
}
const PENDING_NOTE = "Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)"
const NORM_LINE: Readonly<Record<RifLanguage, RegExp>> = {
    de: /^Normrang (\d+)(?:-(\d+))? \(Schröder et al\., 2012: (\d+) von 20(?:; ([^)]*))?\)$/,
    en: /^rank (\d+)(?:-(\d+))? \(Van Overschelde et al\., 2004: (0\.\d\d)(?:; ([^)]*))?\)$/
}

// the header's table of a pool: word -> its norm line, in the table's order
function headerTable(language: RifLanguage): Array<[string, string]> {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "retrievalInducedForgettingMaterials.ts"), "utf8").replace(/\r\n/g, "\n")
    const header = source.slice(0, source.indexOf("import "))
    const lines = header.split("\n")
    const start = lines.indexOf(`//   ${RIF_MATERIAL_VERSIONS[language]}${language === "de" ? "  (category: a, b | c, d)" : ""}`)
    assert.ok(start > 0, `${language}: table heading`)
    const rows: Array<[string, string]> = []
    for (const line of lines.slice(start + 1)) {
        if (!/^\/\/ {3}/.test(line) || /^\/\/ {3}rif-/.test(line)) break
        // the word starts in column 17 (after "//", the indent and the category)
        const match = /^(\S+)\s+(.+)$/.exec(line.slice(17))
        assert.ok(match, line)
        rows.push([match[1], match[2]])
    }
    return rows
}

test("the materials header carries every word's norm rank or the precise pending note (the norm check of v0.20.9), and both norms", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "retrievalInducedForgettingMaterials.ts"), "utf8")
    const header = source.slice(0, source.indexOf("import "))
    assert.doesNotMatch(header, /Step L: nicht prüfbar/)
    for (const language of MATERIAL_LANGUAGES) {
        const material = RIF_MATERIALS[language]
        const table = headerTable(language)
        assert.deepEqual(table.map(([word]) => word), rifTargets(material), `${language}: the table lists the pool in order`)
        const pending: string[] = []
        const borderline: string[] = []
        for (const [word, line] of table) {
            if (line === PENDING_NOTE) {
                assert.equal(language, "de", `${word}: only German words may be pending`)
                pending.push(word)
                continue
            }
            const match = NORM_LINE[language].exec(line)
            assert.ok(match, `${language} ${word}: ${line}`)
            const low = Number(match[1])
            const high = Number(match[2] ?? match[1])
            // target ranks 2-12, 13-15 borderline; never rank 1, never beyond 15
            assert.ok(low >= 2 && high <= 15 && low <= high, `${word}: rank ${match[1]}${match[2] ? `-${match[2]}` : ""}`)
            if (high >= 13) borderline.push(word)
            const replacement = (NORM_REPLACEMENTS[language] as Record<string, { rank: string; count: string; replaces: string }>)[word]
            if (replacement) {
                assert.equal(`${match[1]}${match[2] ? `-${match[2]}` : ""}`, replacement.rank, word)
                assert.equal(match[3], replacement.count, word)
                assert.match(match[4] ?? "", new RegExp(`^(ersetzt|replaces) ${replacement.replaces}, `), word)
            }
        }
        // three German categories are not in Schröder et al. (2012)
        assert.deepEqual(pending, language === "de" ? ["Birke", "Pappel", "Ahorn", "Kastanie", "Knie", "Hals", "Nase", "Zehe", "Karpfen", "Hering", "Forelle", "Sardine"] : [])
        // the borderline words stay and are noted
        assert.deepEqual(borderline, language === "de" ? ["Mango"] : ["Mango", "Knee"])
        for (const word of borderline) assert.match(table.find(([entry]) => entry === word)![1], /Grenzfall, bleibt|borderline, kept/)
    }
    assert.equal((header.match(/Normrang: ausstehend/g) ?? []).length, 12)
    assert.match(header, /Van Overschelde, Rawson & Dunlosky\s*(\/\/\s*)?\(2004/)
    assert.match(header, /Schröder,\s*(\/\/\s*)?Gemballa, Ruppin & Wartenburger\s*(\/\/\s*)?\(2012/)
    assert.match(header, /Mannhaupt \(1983\)/)
})

test("no word of a pool is a rank-1 member of its category, and none of the ten replaced words is left", () => {
    for (const language of MATERIAL_LANGUAGES) {
        const material = RIF_MATERIALS[language]
        const pool = new Set(rifTargets(material).map(normalizeEntry))
        assert.deepEqual(material.categories.map((category) => category.label), Object.keys(RANK_ONE[language]))
        for (const category of material.categories) {
            for (const member of RANK_ONE[language][category.label]) {
                assert.ok(!category.words.map(normalizeEntry).includes(normalizeEntry(member)), `${category.label}: ${member} is rank 1`)
                assert.ok(!pool.has(normalizeEntry(member)), `${language}: ${member}`)
            }
        }
        for (const [word, replacement] of Object.entries(NORM_REPLACEMENTS[language] as Record<string, { replaces: string }>)) {
            assert.ok(pool.has(normalizeEntry(word)), `${language}: ${word} came in`)
            assert.ok(!pool.has(normalizeEntry(replacement.replaces)), `${language}: ${replacement.replaces} left`)
        }
    }
    // ten replacements in all
    assert.equal(Object.keys(NORM_REPLACEMENTS.de).length + Object.keys(NORM_REPLACEMENTS.en).length, 10)
})

test("the material versions: rif-de-2 / rif-en-2 for the new lists, task version 1.1; the retired lists of 1.0 stay readable for their sessions", () => {
    assert.deepEqual(RIF_MATERIAL_VERSIONS, { de: "rif-de-2", en: "rif-en-2" })
    assert.equal(getTaskDefinition(TASK)!.taskVersion, "1.1")
    assert.deepEqual(Object.keys(RIF_RETIRED_WORDS), ["rif-de-1", "rif-en-1"])
    for (const language of MATERIAL_LANGUAGES) {
        const old = rifMaterialForVersion(language, `rif-${language}-1`)
        assert.equal(old.materialVersion, `rif-${language}-1`)
        assert.deepEqual(old.categories.map((category) => [...category.words]), POOLS_V1[language])
        // the structure stays: labels, halves, practice
        assert.deepEqual(old.categories.map((category) => [category.index, category.label, category.half]), RIF_MATERIALS[language].categories.map((category) => [category.index, category.label, category.half]))
        assert.equal(old.practice, RIF_MATERIALS[language].practice)
        // the retired words are exactly the words that differ
        const changed = rifItems(old).filter((item, index) => item.word !== rifItems(RIF_MATERIALS[language])[index].word).map((item) => [item.id, item.word])
        assert.deepEqual(Object.fromEntries(changed), RIF_RETIRED_WORDS[`rif-${language}-1`].words)
        // the current or an unknown version: the current material
        assert.equal(rifMaterialForVersion(language, RIF_MATERIAL_VERSIONS[language]), RIF_MATERIALS[language])
        assert.equal(rifMaterialForVersion(language, undefined), RIF_MATERIALS[language])
        assert.equal(rifMaterialForVersion(language, `rif-${language === "de" ? "en" : "de"}-1`), RIF_MATERIALS[language])
        // the panel: the old lists only when no run used the current ones
        assert.equal(rifPanelMaterial(language, []), RIF_MATERIALS[language])
        assert.equal(rifPanelMaterial(language, [`rif-${language}-1`]).materialVersion, `rif-${language}-1`)
        assert.equal(rifPanelMaterial(language, [`rif-${language}-1`, RIF_MATERIAL_VERSIONS[language]]), RIF_MATERIALS[language])
    }
    assert.ok(isRifRetiredVersion("rif-de-1") && !isRifRetiredVersion("rif-de-2") && !isRifRetiredVersion(null))
})

// a summary of a session of 1.0: the old page labelled it 1.0, named the old
// list and took a comparable run into the class (qualityExclude false)
const oldSummary = (options: RunOptions = {}) => {
    const summary = { ...person({ ...options, end: { materialVersion: options.language === "en" ? "rif-en-1" : "rif-de-1", ...options.end } }), taskVersion: "1.0" }
    return { ...summary, qualityExclude: rifExclusionReason(summary) !== null }
}

test("a session of 1.0 stays readable: the word table shows the replaced words in silent rows of their own (v0.21.0), the methods block notes and counts the old lists, the panel gets the version", () => {
    const summary = oldSummary({ listVersion: "B2", recalled: { rpPlus: 6, nrpPlus: 0, rpMinus: 6, nrpMinus: 0 } })
    assert.equal(rifExclusionReason(summary), null)
    const values = rifItemValues(summary)
    // B2: Rp+ = half B set 2 (2c, 2d, 4c, 4d, 6c, 6d); Rp- = half B set 1 (2a, 2b, ...);
    // the replaced 2b (Rabe), 4c (Turnen) and 4d (Handball) fill rows of their own, never the current words' rows
    assert.equal(values.length, 24)
    assert.ok(values.some((value) => value.itemId === "de-2a"))
    for (const itemId of ["de-2b", "de-4c", "de-4d"]) assert.ok(!values.some((value) => value.itemId === itemId), itemId)
    for (const itemId of ["rif-de-1-2b", "rif-de-1-4c", "rif-de-1-4d"]) assert.ok(values.some((value) => value.itemId === itemId), itemId)
    assert.ok(values.every((value) => /^((de|en)|rif-(de|en)-1)-[1-6][a-d]$/.test(value.itemId)))
    assert.equal(rifTableItemId("de", "2b"), "de-2b")
    assert.equal(rifRetiredTableItemId("rif-de-1", "2b"), "rif-de-1-2b")
    const presenter = buildInstructorPresenterData(TASK, RIF_LIST_VERSIONS.flatMap((version) => [oldSummary({ listVersion: version, seed: 1 }), oldSummary({ listVersion: version, seed: 2 })])) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 8)
    // every word these runs saw, in the list's order: the 21 that stayed and the three old words after the current
    // word of their item; the three new German words and the English ones hidden (and counted); the old English
    // words are silent (no run of rif-en-1) and never counted
    const rows = presenter.itemOverview?.rows ?? []
    assert.deepEqual(rows.map((entry) => entry.label), POOLS_V1.de.flat())
    assert.deepEqual(rows.filter((entry) => entry.id.startsWith("rif-")).map((entry) => [entry.id, entry.label, entry.tag]), [["rif-de-1-2b", "Rabe", rows.find((entry) => entry.id === "de-2a")?.tag], ["rif-de-1-4c", "Turnen", rows.find((entry) => entry.id === "de-4a")?.tag], ["rif-de-1-4d", "Handball", rows.find((entry) => entry.id === "de-4a")?.tag]])
    assert.ok(rows.every((entry) => !("silentWhenEmpty" in entry)))
    assert.equal(presenter.itemOverview?.hiddenRows, 27)
    assert.deepEqual((presenter.methods?.warnings ?? []).map((warning) => [warning.id, warning.tone]), [["retiredMaterial", "note"]])
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.deepEqual([methods.runsDe, methods.runsEn, methods.runsRetired], [0, 0, 8])
    assert.deepEqual(presenter.panelData, { languages: ["de"], materialVersions: ["rif-de-1"] })
    // runs of the current lists: no warning
    const current = buildInstructorPresenterData(TASK, RIF_LIST_VERSIONS.flatMap((version) => [person({ listVersion: version, seed: 1 }), person({ listVersion: version, seed: 2 })])) as InstructorPresenterSnapshot
    assert.deepEqual(current.methods?.warnings, [])
    assert.equal(lookup(en, "pages.instructorSession.results.presenter.methodsWarnings.retrieval_induced_forgetting_retiredMaterial"), "This session used the earlier word lists (rif-de-1, rif-en-1, until v0.20.8). After a norm check, three words of the German list and seven of the English list were replaced. The word table shows each earlier word in a row of its own, right after the word that replaced it.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.methodsWarnings.retrieval_induced_forgetting_retiredMaterial"), "Diese Sitzung nutzte die früheren Wortlisten (rif-de-1, rif-en-1, bis v0.20.8). Nach einer Normprüfung wurden drei Wörter der deutschen und sieben der englischen Liste ersetzt. Die Worttabelle zeigt jedes frühere Wort in einer eigenen Zeile, direkt nach dem Wort, das es ersetzt hat.")
    // the numbers in the note are the retired lists' own
    assert.deepEqual([Object.keys(RIF_RETIRED_WORDS["rif-de-1"].words).length, Object.keys(RIF_RETIRED_WORDS["rif-en-1"].words).length], [3, 7])
})

test("a page opened before the update: a summary of 1.1 with the old lists stays out of the comparison (reason oldMaterial), counted per list, no 1.0 warning", () => {
    // the reloaded page computed it again from the stored answers: label 1.1, material rif-de-1
    const recomputed = person({ listVersion: "B1", end: { materialVersion: "rif-de-1" } })
    assert.equal(recomputed.taskVersion, "1.1")
    assert.equal(recomputed.materialVersion, "rif-de-1")
    assert.equal(rifExclusionReason(recomputed), "oldMaterial")
    assert.equal(recomputed.qualityExclude, true)
    assert.equal(isRifComparable(recomputed), false)
    assert.deepEqual(rifItemValues(recomputed), [])
    // the other reasons come first
    assert.equal(rifExclusionReason({ ...recomputed, repeat: true }), "repeat")
    // the same run labelled 1.0 (a session of 1.0) and a run of the current list stay comparable
    assert.equal(rifExclusionReason({ ...recomputed, taskVersion: "1.0" }), null)
    assert.equal(rifExclusionReason(person({ listVersion: "B1" })), null)
    const runs = RIF_LIST_VERSIONS.map((version) => person({ listVersion: version }))
    const presenter = buildInstructorPresenterData(TASK, runs, undefined, [recomputed]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 4)
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.equal(reasons.oldMaterial, 1)
    assert.deepEqual(presenter.methods?.warnings, [])
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.deepEqual([methods.runsDe, methods.runsEn, methods.runsRetired], [4, 0, 1])
    assert.equal(lookup(en, "pages.instructorSession.results.presenter.labels.rifReasonOldMaterial"), "earlier word list (page opened before the update)")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.labels.rifReasonOldMaterial"), "frühere Wortliste (Seite vor dem Update geöffnet)")
    // the methods rows name the list versions in both languages
    for (const messages of [en, de]) {
        assert.ok(String(lookup(messages, "pages.instructorSession.results.presenter.labels.rifRunsDe")).endsWith(`(${RIF_MATERIAL_VERSIONS.de})`))
        assert.ok(String(lookup(messages, "pages.instructorSession.results.presenter.labels.rifRunsEn")).endsWith(`(${RIF_MATERIAL_VERSIONS.en})`))
        assert.match(String(lookup(messages, "pages.instructorSession.results.presenter.labels.rifRunsRetired")), /\(rif-de-1 .* rif-en-1\)$/)
    }
})

test("the word table of a session of 1.1: no hidden rows with both languages, the 24 words of the other language with one", () => {
    const both = RIF_LIST_VERSIONS.flatMap((version) => [person({ listVersion: version }), person({ listVersion: version, language: "en" })])
    const bothTable = (buildInstructorPresenterData(TASK, both) as InstructorPresenterSnapshot).itemOverview
    assert.equal(bothTable?.rows.length, 48)
    assert.equal(bothTable?.hiddenRows ?? 0, 0)
    const german = RIF_LIST_VERSIONS.map((version) => person({ listVersion: version }))
    const germanTable = (buildInstructorPresenterData(TASK, german) as InstructorPresenterSnapshot).itemOverview
    assert.equal(germanTable?.rows.length, 24)
    assert.equal(germanTable?.hiddenRows, 24)
    assert.deepEqual(germanTable?.rows.map((row) => row.label), rifItems(RIF_MATERIALS.de).map((item) => item.word))
    // v0.21.0: the ten silent rows of the old words neither show nor count in a session of 1.1
    assert.equal(bothTable?.rows.some((row) => row.id.startsWith("rif-")), false)
    assert.equal(germanTable?.rows.some((row) => row.id.startsWith("rif-")), false)
})

test("the panel's material versions: only the known ones, so a free string never fills the payload", () => {
    const runs = RIF_LIST_VERSIONS.map((version) => person({ listVersion: version }))
    const odd = [{ ...person({ listVersion: "A2" }), materialVersion: "x".repeat(400) }, { ...person({ listVersion: "B2" }), materialVersion: 7 }, { ...person({ listVersion: "B1", language: "en" }), materialVersion: "rif-en-1", taskVersion: "1.0" }]
    const presenter = buildInstructorPresenterData(TASK, runs, undefined, odd) as InstructorPresenterSnapshot
    assert.deepEqual(presenter.panelData, { languages: ["de", "en"], materialVersions: ["rif-de-2", "rif-en-1"] })
})

test("Pine and Pineapple: the one typed for the other counts as another shown word, never as the target", () => {
    const material = RIF_MATERIALS.en
    for (const [question, typed] of [["Pine", "Pineapple"], ["Pineapple", "Pine"]] as const) {
        for (const letters of [1, 2] as const) {
            const key = rifScoreOptions(material, question, rifStem(question, letters))
            assert.equal(scoreCuedAnswer({ text: typed, how: "enter", remainder: false }, key), "w", `${question} ${letters}: ${typed}`)
        }
    }
})

test("the device's language decides the pool: German devices German, every other locale English", () => {
    assert.equal(rifLanguageOf("de"), "de")
    assert.equal(rifLanguageOf("de-CH"), "de")
    assert.equal(rifLanguageOf("en"), "en")
    assert.equal(rifLanguageOf("fr"), "en")
    assert.equal(rifLanguageOf(undefined), "en")
    assert.equal(rifMaterialOf("en").language, "en")
    assert.equal(rifMaterialOf("xx").language, "de")
})

// --- roles and the plan --------------------------------------------------------------------------------

test("the roles follow the specification's version table; over the four versions every word cell takes every role once", () => {
    // A1: Rp+ A set 1, Rp- A set 2, Nrp- B set 2, Nrp+ B set 1 (and so on)
    const table: Record<RifListVersion, Record<RifRole, string>> = {
        A1: { rpPlus: "A1", rpMinus: "A2", nrpMinus: "B2", nrpPlus: "B1" },
        A2: { rpPlus: "A2", rpMinus: "A1", nrpMinus: "B1", nrpPlus: "B2" },
        B1: { rpPlus: "B1", rpMinus: "B2", nrpMinus: "A2", nrpPlus: "A1" },
        B2: { rpPlus: "B2", rpMinus: "B1", nrpMinus: "A1", nrpPlus: "A2" }
    }
    const cellOf = (itemId: string) => `${Number(itemId[0]) % 2 === 1 ? "A" : "B"}${itemId[1] === "a" || itemId[1] === "b" ? 1 : 2}`
    const rolesPerCell = new Map<string, Set<string>>()
    for (const version of RIF_LIST_VERSIONS) {
        for (const id of RIF_ITEM_IDS) {
            const role = rifRoleOf(id, version)!
            assert.equal(cellOf(id), table[version][role], `${version} ${id}`)
            const set = rolesPerCell.get(cellOf(id)) ?? new Set<string>()
            set.add(`${role}`)
            rolesPerCell.set(cellOf(id), set)
        }
        // six words per role; Nrp- has the set number of Rp-
        for (const role of ["rpPlus", "rpMinus", "nrpPlus", "nrpMinus"] as const) assert.equal(RIF_ITEM_IDS.filter((id) => rifRoleOf(id, version) === role).length, 6)
        assert.equal(table[version].nrpMinus[1], table[version].rpMinus[1])
        assert.equal(table[version].nrpPlus[1], table[version].rpPlus[1])
    }
    for (const [cell, roles] of rolesPerCell) assert.equal(roles.size, 4, cell)
    assert.equal(rifRoleOf("7a", "A1"), null)
    // the server's version, else a draw
    assert.equal(rifListVersionFrom({ listVersion: "B2" }), "B2")
    assert.equal(rifListVersionFrom({ listVersion: "C1" }, () => 0.6), "B1")
    assert.equal(rifListVersionFrom(undefined, () => 0.99), "B2")
})

test("the plan over 1,000 seeds and all four versions: four cycles of six, three interim rounds of the six practised words, the two parts of the final quiz, never a category twice in a row", () => {
    const material = RIF_MATERIALS.de
    for (const version of RIF_LIST_VERSIONS) {
        for (let seed = 1; seed <= 1000; seed++) {
            const plan = buildRifPlan(material, version, seed)
            assert.equal(plan.study.length, 24)
            assert.equal(new Set(plan.study.map((item) => item.id)).size, 24)
            for (let cycle = 0; cycle < 4; cycle++) {
                assert.equal(new Set(plan.study.slice(cycle * 6, cycle * 6 + 6).map((item) => item.category.index)).size, 6, `${version} ${seed} cycle ${cycle}`)
            }
            const noRepeat = (ids: number[]) => ids.every((category, index) => index === 0 || category !== ids[index - 1])
            assert.ok(noRepeat(plan.study.map((item) => item.category.index)), `${version} ${seed} study`)
            assert.equal(plan.interim.length, 18)
            const practised = RIF_ITEM_IDS.filter((id) => rifRoleOf(id, version) === "rpPlus").sort()
            for (let round = 1; round <= 3; round++) {
                const rows = plan.interim.filter((question) => question.round === round)
                assert.deepEqual(rows.map((question) => question.item.id).sort(), practised)
            }
            assert.deepEqual(plan.interim.map((question) => question.round), [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3])
            assert.ok(noRepeat(plan.interim.map((question) => question.item.category.index)), `${version} ${seed} interim`)
            assert.equal(plan.test.length, 24)
            const roles = (part: number) => new Set(plan.test.filter((question) => question.part === part).map((question) => question.role))
            assert.deepEqual([...roles(1)].sort(), ["nrpMinus", "rpMinus"])
            assert.deepEqual([...roles(2)].sort(), ["nrpPlus", "rpPlus"])
            assert.deepEqual(plan.test.slice(0, 12).map((question) => question.part), Array(12).fill(1))
            assert.equal(new Set(plan.test.map((question) => question.item.id)).size, 24)
            assert.ok(noRepeat(plan.test.map((question) => question.item.category.index)), `${version} ${seed} test (also at 12/13)`)
            for (const question of plan.test) assert.equal(question.role, rifRoleOf(question.item.id, version))
        }
    }
    // one seed, one plan (on every device); the English pool has the same ids in the same order
    const a = buildRifPlan(material, "B1", 4242)
    const b = buildRifPlan(material, "B1", 4242)
    assert.deepEqual(a.study.map((item) => item.id), b.study.map((item) => item.id))
    assert.deepEqual(buildRifPlan(RIF_MATERIALS.en, "B1", 4242).study.map((item) => item.id), a.study.map((item) => item.id))
    assert.notDeepEqual(buildRifPlan(material, "B1", 4243).study.map((item) => item.id), a.study.map((item) => item.id))
    // the study order string: 48 characters, round trip
    const order = formatRifStudyOrder(a.study)
    assert.equal(order.length, 48)
    assert.deepEqual(parseRifStudyOrder(order), a.study.map((item) => item.id))
    assert.equal(parseRifStudyOrder("1a1a"), null)
})

test("the server hands out the four list versions in balanced blocks of four; the summary key is the factor key", () => {
    const design = getAssignmentDesign(getTaskDefinition(TASK), {})
    assert.ok(design)
    assert.deepEqual(design?.counterbalance?.map((factor) => factor.key), ["listVersion"])
    assert.deepEqual([...(design?.counterbalance?.[0].levels ?? [])], ["A1", "A2", "B1", "B2"])
    const state = createAssignmentState(design!)
    for (let index = 0; index < 8; index++) allocateAssignment(design!, state, `client-${index}`, seededRandom(index + 1))
    assert.deepEqual(Object.values(countLevels(state, design!.counterbalance![0])), [2, 2, 2, 2])
    assert.equal(person({ listVersion: "B2" }).listVersion, "B2")
})

test("the schedules: a 1-s fixation and 24 x (3,000 + 500) ms; a restart from a later pair; the practice without a fixation; skipped pairs", () => {
    const study = rifStudySchedule(24, RIF_TIMING.FIXATION_MS)
    assert.equal(study[0].step, "fixation")
    assert.equal(study.filter((event) => event.step === "pair").length, 24)
    assert.equal(study[study.length - 1].at, 1000 + 24 * 3500)
    assert.equal(study.find((event) => event.step === "pair" && event.index === 23)?.at, 1000 + 23 * 3500)
    const restart = rifScheduleFrom(24, 20, 1000)
    assert.deepEqual(restart.filter((event) => event.step === "pair").map((event) => event.index), [20, 21, 22, 23])
    assert.equal(restart[1].at, 1000)
    assert.deepEqual(rifScheduleFrom(24, 24, 1000).map((event) => event.step), ["end"])
    const practice = rifStudySchedule(2, 0)
    assert.equal(practice[0].step, "pair")
    assert.equal(practice[practice.length - 1].at, 7000)
    // a late timer: from the fixation (0) straight to pair 1's blank (2) left pair 1 unseen
    assert.equal(rifPairsSkippedBetween(study, 0, 1), 0)
    assert.equal(rifPairsSkippedBetween(study, 0, 2), 1)
    assert.equal(rifPairsSkippedBetween(study, 1, 3), 0)
    assert.equal(rifPairsSkippedBetween(study, 1, 5), 1)
    // a hidden page in the practice pairs: the pair on screen comes again (in
    // its blank the pair before); during the fixation after "Continue task"
    // (held at pair 2) the pair the fixation leads to, never pair 1 again
    assert.deepEqual(practice.map((_, position) => rifPracticePauseIndex(practice, position, 2)), [0, 0, 1, 1, 2])
    const continued = rifScheduleFrom(2, 1, RIF_TIMING.FIXATION_MS)
    assert.deepEqual(continued.map((event) => event.step), ["fixation", "pair", "blank", "end"])
    assert.deepEqual(continued.map((_, position) => rifPracticePauseIndex(continued, position, 2)), [1, 1, 1, 2])
    assert.equal(rifPracticePauseIndex(rifScheduleFrom(2, 0, RIF_TIMING.FIXATION_MS), 0, 2), 0)
})

// --- the scorer's options and the codes --------------------------------------------------------------

test("the key of the shared scorer: the target with its variants, the stem, every other word shown in the run with its variants, the typo rule from five letters", () => {
    const material = RIF_MATERIALS.de
    const options = rifScoreOptions(material, "Pfirsich", "Pf")
    assert.equal(options.target, "Pfirsich")
    assert.deepEqual(options.variants, ["Pfirsiche"])
    assert.equal(options.stem, "Pf")
    assert.equal(options.fuzzyMinLength, 5)
    assert.equal(RIF_FUZZY_MIN_LENGTH, 5)
    // the 24 pool words and the two practice words, the target left out,
    // each with its own variants (a plural of another studied word is then
    // w, not u; the Lane C report's advice): the CuedAnswerKey shape
    assert.equal(options.shown.length, 25)
    const shownWords = options.shown.map((entry) => entry[0])
    assert.ok(!shownWords.includes("Pfirsich"))
    assert.ok(shownWords.includes("Mango") && shownWords.includes("Hagel") && shownWords.includes("Sturm"))
    assert.deepEqual(options.shown.find((entry) => entry[0] === "Ananas"), ["Ananas", "Ananasse"])
    assert.deepEqual(options.shown.find((entry) => entry[0] === "Sturm"), ["Sturm", "Stürme"])
    assert.deepEqual(options.shown.find((entry) => entry[0] === "Knie"), ["Knie"])
    assert.deepEqual(rifShownWords(material).length, 26)
    assert.deepEqual(rifScoreOptions(RIF_MATERIALS.en, "Trout", "T").shown.find((entry) => entry[0] === "Mango"), ["Mango", "Mangos", "Mangoes"])
    assert.deepEqual(rifScoreOptions(material, "Hals", "H").variants, ["Hälse"])
    assert.deepEqual(rifScoreOptions(material, "Zehe", "Ze").variants, ["Zeh", "Zehen"])
    assert.deepEqual(rifScoreOptions(RIF_MATERIALS.en, "Storm", "St").variants, ["Storms"])
    assert.deepEqual(rifScoreOptions(RIF_MATERIALS.en, "Mango", "M").variants, ["Mangos", "Mangoes"])
})

test("the compact strings: five characters per question (id, code, tenths floored and capped at the limit, -- for a hidden page)", () => {
    assert.equal(rifTenths(0, 7000), "00")
    assert.equal(rifTenths(4299, 7000), "42")
    assert.equal(rifTenths(7000, 7000), "70")
    assert.equal(rifTenths(8000, 8000), "80")
    assert.equal(rifTenths(9500, 8000), "80")
    assert.equal(rifTenths(null, 8000), "--")
    assert.equal(encodeRifTrial("3c", "f", 5120, 8000), "3cf51")
    assert.equal(encodeRifTrial("1a", "h", null, 7000), "1ah--")
    assert.equal(encodeRifTrial("6d", "t", 7000, 7000), "6dt70")
    assert.deepEqual(decodeRifTrials("3cf511ah--6dt70"), [{ itemId: "3c", code: "f", tenths: 51 }, { itemId: "1a", code: "h", tenths: null }, { itemId: "6d", code: "t", tenths: 70 }])
    assert.deepEqual(decodeRifTrials("3cx51"), [])
    assert.deepEqual(decodeRifTrials("3cf5"), [])
    assert.deepEqual(decodeRifTrials(null), [])
})

// --- the question runner on the shared cued-recall field and scorer (Lane C5, C6) ---------------------

test("the shared scorer with this task's keys (scoreCuedAnswer; acceptance criterion 5): exact forms, the reading after the stem, the typo rule from five letters, other shown words, empty and timed-out answers", () => {
    const material = RIF_MATERIALS.de
    const interim = rifScoreOptions(material, "Pfirsich", "Pf")
    const final = rifScoreOptions(material, "Pfirsich", "P")
    const typed = (text: string, key = final, how: CuedRecallHow = "enter", remainder = false) => scoreCuedAnswer({ text, how, remainder }, key)
    // c: any case, the plural, outer punctuation, the rest after the stem
    for (const text of ["pfirsich", "Pfirsiche", "PFIRSICH", "Pfirsich!", " Pfirsich "]) assert.equal(typed(text), "c", text)
    assert.equal(typed("irsich", interim), "c")
    assert.equal(typed("firsich", final), "c")
    assert.equal(typed("Hälse", rifScoreOptions(material, "Hals", "H")), "c")
    assert.equal(typed("Haelse", rifScoreOptions(material, "Hals", "Ha")), "c")
    assert.equal(typed("Ananasse", rifScoreOptions(material, "Ananas", "A")), "c")
    assert.equal(typed("Zeh", rifScoreOptions(material, "Zehe", "Z")), "c")
    // f: one edit from a target of at least five letters
    assert.equal(typed("Pfirsic"), "f")
    assert.equal(typed("Pfrisich"), "f")
    // u: one edit from a target of four letters
    assert.equal(typed("Hlas", rifScoreOptions(material, "Hals", "H")), "u")
    // w: another word of the run (a pool word, its plural, a practice word); u: any other single word
    assert.equal(typed("Mango"), "w")
    assert.equal(typed("Mangos"), "w")
    assert.equal(typed("Ananasse"), "w")
    assert.equal(typed("Hagel"), "w")
    assert.equal(typed("Banane"), "u")
    // n: an empty Enter or "Next"; t: the limit with an empty field or with several words (a remainder)
    assert.equal(typed("", final, "enter"), "n")
    assert.equal(typed("", final, "button"), "n")
    assert.equal(typed("", final, "limit"), "t")
    assert.equal(typed("Pfirsich Ananas", final, "limit", true), "t")
    // the limit takes one typed word
    assert.equal(typed("Pfirsich", final, "limit"), "c")
    assert.equal(typed("Pfirsic", final, "limit"), "f")
    // f and j type normally: Karpfen and Goldfish in full
    assert.equal(typed("Karpfen", rifScoreOptions(material, "Karpfen", "K")), "c")
    assert.equal(typed("Goldfish", rifScoreOptions(RIF_MATERIALS.en, "Goldfish", "G")), "c")
    assert.equal(typed("Mangoes", rifScoreOptions(RIF_MATERIALS.en, "Mango", "Ma")), "c")
    // the sample questions (WETTER / St, then WETTER / H)
    const [first, second] = material.practice.questions
    assert.equal(typed("Stürme", rifScoreOptions(material, first.word, first.stem)), "c")
    assert.equal(typed("urm", rifScoreOptions(material, first.word, first.stem)), "c")
    assert.equal(typed("Sturm", rifScoreOptions(material, second.word, second.stem)), "w")
    // the typo rule as the shared scorer has it (F3): a typo that is also one
    // edit from another shown word counts for neither, whatever that word's
    // length ("Tabe" is one edit from Taube and from Rabe). Since the norm
    // check (rif-de-2, rif-en-2) no target of five or more letters shares such
    // a typo with another shown word, so Rabe of rif-de-1 stands in here
    const withRabe = rifScoreOptions(material, "Taube", "T")
    assert.equal(typed("Tabe", { ...withRabe, shown: [...withRabe.shown, ["Rabe", "Raben"]] }), "u")
    assert.equal(typed("Tabe", withRabe), "f")
    assert.equal(typed("Taub", rifScoreOptions(material, "Taube", "T")), "f")
})

test("every target of both pools: its base form, each variant and the rest after its stem are c in both quizzes; every other word of the run is w", () => {
    for (const language of MATERIAL_LANGUAGES) {
        const material = RIF_MATERIALS[language]
        const shown = rifShownWords(material)
        for (const item of rifItems(material)) {
            for (const letters of [2, 1] as const) {
                const key = rifScoreOptions(material, item.word, rifStem(item.word, letters))
                const score = (text: string) => scoreCuedAnswer({ text, how: "enter" }, key)
                assert.equal(score(item.word), "c", `${language} ${item.word}`)
                assert.equal(score(item.word.toLowerCase()), "c", `${language} ${item.word} lower case`)
                for (const variant of rifVariantsOf(material, item.word)) assert.equal(score(variant), "c", `${language} ${variant}`)
                assert.equal(score(item.word.slice(letters)), "c", `${language} ${item.word} after ${letters} letter(s)`)
                for (const other of shown) if (other !== item.word) assert.equal(score(other), "w", `${language} ${other} for ${item.word}`)
            }
        }
    }
})

test("the shared field with this task's settings (cuedFieldStep): the gap discards input, Enter within 250 ms sends nothing, several words and 41 characters keep the question, the limit takes a remainder as t, an empty submit ends it as n", () => {
    const settings = { armMs: RIF_TIMING.ANSWER_ARM_MS, emptySubmit: "end" as const, maxChars: RIF_STRUCTURE.MAX_CHARS }
    let state = CUED_FIELD_INITIAL
    const step = (event: CuedFieldEvent) => {
        const result = cuedFieldStep(state, event, settings)
        state = result.state
        return result
    }
    const key = rifScoreOptions(RIF_MATERIALS.de, "Pfirsich", "Pf")
    // the 400-ms gap: the closed field stays empty and counts the input
    assert.equal(step({ type: "input", value: "P" }).outcome, "discarded")
    assert.equal(state.value, "")
    step({ type: "open", onsetTs: 1000, limitMs: RIF_TIMING.INTERIM_LIMIT_MS })
    step({ type: "input", value: "Pfirsich" })
    assert.equal(step({ type: "submit", how: "enter", stamp: 1249 }).outcome, "early")
    // several words: the status line „Bitte nur ein Wort.“, the question goes on
    step({ type: "input", value: "Pfirsich Ananas" })
    assert.equal(step({ type: "submit", how: "enter", stamp: 1400 }).outcome, "problem")
    assert.equal(state.problem, "severalWords")
    assert.equal(state.open, true)
    // more than 40 characters: „Höchstens 40 Zeichen.“
    step({ type: "input", value: "P".repeat(41) })
    assert.equal(step({ type: "submit", how: "button", stamp: 1500 }).outcome, "problem")
    assert.equal(state.problem, "tooLong")
    // the limit with several words: t and a remainder; the gap's input arrives with this record
    step({ type: "input", value: "Pfirsich Ananas" })
    const atLimit = step({ type: "limit" })
    assert.equal(atLimit.outcome, "ended")
    assert.deepEqual({ ...atLimit.record, text: undefined }, { text: undefined, rtMs: 7000, how: "limit", remainder: true, discarded: 1 })
    assert.equal(scoreCuedAnswer(atLimit.record!, key), "t")
    // the next question: an empty "Next" ends it as no answer
    step({ type: "open", onsetTs: 9000, limitMs: RIF_TIMING.TEST_LIMIT_MS })
    const empty = step({ type: "submit", how: "button", stamp: 9300 })
    assert.equal(empty.outcome, "ended")
    assert.equal(scoreCuedAnswer(empty.record!, rifScoreOptions(RIF_MATERIALS.de, "Pfirsich", "P")), "n")
    // one word ends it with its time from the onset (unrounded)
    step({ type: "open", onsetTs: 20000, limitMs: RIF_TIMING.TEST_LIMIT_MS })
    step({ type: "input", value: "Pfirsich" })
    const word = step({ type: "submit", how: "enter", stamp: 24321.75 })
    assert.equal(word.record?.rtMs, 4321.75)
    const kept = rifAnsweredRecord({ kind: "test", index: 3, itemId: "1a", block: 1 }, scoreCuedAnswer(word.record!, key), word.record!, RIF_TIMING.TEST_LIMIT_MS)
    assert.deepEqual(kept, { kind: "test", index: 3, itemId: "1a", block: 1, code: "c", rtMs: 4321, how: "enter", remainder: false, discarded: 0 })
    // one record per question: the closed field ignores a later submit
    assert.equal(step({ type: "submit", how: "enter", stamp: 24500 }).outcome, "ignored")
})

test("the record a question keeps: the field's unrounded time floored to whole ms and capped at the limit (so the tenths are floored), the remainder and the gap input; never the typed text", () => {
    assert.equal(rifAnswerMs(1099.6, RIF_TIMING.TEST_LIMIT_MS), 1099)
    assert.equal(rifTenths(rifAnswerMs(1099.6, RIF_TIMING.TEST_LIMIT_MS), RIF_TIMING.TEST_LIMIT_MS), "10")
    assert.equal(rifAnswerMs(6999.9, RIF_TIMING.INTERIM_LIMIT_MS), 6999)
    assert.equal(rifTenths(rifAnswerMs(6999.9, RIF_TIMING.INTERIM_LIMIT_MS), RIF_TIMING.INTERIM_LIMIT_MS), "69")
    assert.equal(rifTenths(rifAnswerMs(7000, RIF_TIMING.INTERIM_LIMIT_MS), RIF_TIMING.INTERIM_LIMIT_MS), "70")
    assert.equal(rifAnswerMs(8000.4, RIF_TIMING.TEST_LIMIT_MS), 8000)
    assert.equal(rifAnswerMs(-2, RIF_TIMING.INTERIM_LIMIT_MS), 0)
    const answer: CuedRecallRecord = { text: "Ahron", rtMs: 2349.99, how: "button", remainder: false, discarded: 2 }
    const record = rifAnsweredRecord({ kind: "interim", index: 5, itemId: "3c", block: 1 }, scoreCuedAnswer(answer, rifScoreOptions(RIF_MATERIALS.de, "Ahorn", "Ah")), answer, RIF_TIMING.INTERIM_LIMIT_MS)
    assert.deepEqual(record, { kind: "interim", index: 5, itemId: "3c", block: 1, code: "f", rtMs: 2349, how: "button", remainder: false, discarded: 2 })
    assert.ok(!JSON.stringify(record).includes("Ahron"))
    assert.equal(encodeRifTrial(record.itemId, record.code, record.rtMs, RIF_TIMING.INTERIM_LIMIT_MS), "3cf23")
    // the summary counts the remainders and the gap input of both quizzes
    const records = run().map((entry) => {
        if (entry.kind === "interim" && entry.index === 4) return { ...entry, code: "t" as RifCode, rtMs: RIF_TIMING.INTERIM_LIMIT_MS, how: "limit" as const, remainder: true }
        if (entry.kind === "test" && entry.index <= 3) return { ...entry, discarded: 2 }
        return entry
    })
    const summary = summaryOf(records)
    assert.equal(summary.remainders, 1)
    assert.equal(summary.discardedKeys, 6)
    assert.equal(String(summary.trialsInterim).slice(15, 20).slice(2), "t70")
})

test("a technical question (h, a hidden page) keeps no time and no ending; when the field's answer arrived while the page was hidden, the h record keeps the gap input that answer carried, so discardedKeys counts it", () => {
    const question = { kind: "test" as const, index: 4, itemId: "2b", block: 1 }
    assert.deepEqual(rifTechnicalRecord(question), { kind: "test", index: 4, itemId: "2b", block: 1, code: "h", rtMs: null, how: null, remainder: false, discarded: 0 })
    assert.equal(rifTechnicalRecord(question, 2).discarded, 2)
    assert.equal(rifTechnicalRecord(question, 1.6).discarded, 2)
    assert.equal(rifTechnicalRecord(question, -1).discarded, 0)
    assert.equal(rifTechnicalRecord(question, Number.NaN).discarded, 0)
    assert.equal(rifAnsweredRecord(question, "c", { rtMs: 1200, how: "enter", remainder: false, discarded: Number.NaN }, RIF_TIMING.TEST_LIMIT_MS).discarded, 0)
    // the shared field: a letter typed in the 400-ms gap is discarded and counted; the limit's record carries the
    // count, and the field starts again at 0 (the runner's close() after it has nothing left to carry on)
    const settings = { armMs: RIF_TIMING.ANSWER_ARM_MS, emptySubmit: "end" as const, maxChars: RIF_STRUCTURE.MAX_CHARS }
    let state = cuedFieldStep(CUED_FIELD_INITIAL, { type: "input", value: "x" }, settings).state
    state = cuedFieldStep(state, { type: "open", onsetTs: 0, limitMs: RIF_TIMING.TEST_LIMIT_MS }, settings).state
    const atLimit = cuedFieldStep(state, { type: "limit" }, settings)
    assert.equal(atLimit.record?.discarded, 1)
    assert.equal(cuedFieldStep(atLimit.state, { type: "close" }, settings).state.discarded, 0)
    // the run: that question becomes h (the page was hidden) with the count, which reaches the summary
    const records = run().map((entry) => (entry.kind === "test" && entry.index === 4 ? rifTechnicalRecord({ kind: "test", index: 4, itemId: entry.itemId, block: entry.block }, atLimit.record!.discarded) : entry))
    const summary = summaryOf(records)
    assert.equal(summary.discardedKeys, 1)
    assert.equal(String(summary.trialsTest).slice(15, 20).slice(2), "h--")
    // after the page's hidden event the field keeps the count for the next question instead (close() carries it)
    const closed = cuedFieldStep(cuedFieldStep(CUED_FIELD_INITIAL, { type: "input", value: "x" }, settings).state, { type: "close" }, settings).state
    assert.equal(closed.discarded, 1)
})

test("the runner asks the shared field and scorer (Lane C5) with the specification's options and hands the focus back after the end dialog (Lane C6); the core phase's stand-in is gone", () => {
    const tasksDir = path.join(ROOT, "src", "lib", "tasks")
    assert.ok(!fs.existsSync(path.join(tasksDir, "retrievalInducedForgettingQuestionStub.tsx")))
    const source = fs.readFileSync(path.join(tasksDir, "retrieval_induced_forgetting.tsx"), "utf8")
    assert.match(source, /import \{ CuedRecallField, isCuedRecallTarget, useCuedRecallField \} from "\.\/CuedRecallField"/)
    assert.match(source, /import \{ scoreCuedAnswer, type CuedRecallRecord \} from "\.\/cuedRecallLogic"/)
    assert.doesNotMatch(source, /QuestionStub|stubScoreAnswer|SEAM/)
    // the limit per phase (8 s, 7 s, 8 s), read at each open(); the arm time; an empty submit ends the question; 40 characters
    assert.match(source, /const QUIZ_LIMITS: [^=]*= \{ practice: RIF_TIMING\.PRACTICE_LIMIT_MS, interim: RIF_TIMING\.INTERIM_LIMIT_MS, test: RIF_TIMING\.TEST_LIMIT_MS \}/)
    const optionsStart = source.indexOf("useCuedRecallField({")
    const options = source.slice(optionsStart, source.indexOf("})", optionsStart))
    for (const pattern of [/limitMs: QUIZ_LIMITS\[quizView\?\.kind \?\? "practice"\]/, /armMs: RIF_TIMING\.ANSWER_ARM_MS/, /emptySubmit: "end"/, /maxChars: RIF_STRUCTURE\.MAX_CHARS/, /keyGuard,/]) assert.match(options, pattern)
    // no „Weiß ich nicht“ button; the specification's status lines; the quiet time bar
    const fieldStart = source.indexOf("<CuedRecallField")
    const field = source.slice(fieldStart, source.indexOf("/>", source.indexOf("inputClassName", fieldStart)))
    assert.doesNotMatch(field, /dontKnowLabel/)
    assert.match(field, /severalWords: <span>Please type one word only\.<\/span>/)
    assert.match(field, /tooLong: <span>At most 40 characters\.<\/span>/)
    assert.match(field, /showTimeBar/)
    // the field's name is the cue in words, from one element: "OBST, Wort beginnt mit P"
    assert.match(field, /labelledBy="rif-cue-name"/)
    assert.match(source, /<span id="rif-cue-name" className="sr-only" aria-hidden="true" data-rif-cue-name="">\s*\{showCueText && quizQuestion && <><span lang=\{language\}>\{quizQuestion\.category\}<\/span><span>, <\/span><span>word begins with<\/span>\{" "\}<span lang=\{language\}>\{quizQuestion\.stem\}<\/span><\/>\}/)
    // the cue's first frame opens the field and brings the focus back; the task's key scores the answer
    assert.match(source, /openField\(timestamp, \{ refocus: true \}\)/)
    assert.match(source, /const code = scoreCuedAnswer\(record, question\.options\)/)
    // a record that arrives while the page is hidden is the hidden page (h), with the gap input it carried
    assert.match(source, /if \(document\.hidden\) \{\s*interruptQuiz\(record\.discarded\)\s*return/)
    assert.match(source, /const interruptQuiz = useCallback\(\(discarded = 0\) => \{/)
    assert.match(source, /rifTechnicalRecord\(\{ kind: quiz\.kind, index: quiz\.index \+ 1, itemId: question\.itemId, block: question\.block \}, discarded\)/)
    // the stem slot keeps one width per phase (its widest stem): every stem of the phase invisible in one grid
    // cell under the shown one, so the field does not move at a cue onset
    assert.match(source, /practice: \[\.\.\.new Set\(quizzes\.practice\.map\(\(question\) => question\.stem\)\)\]/)
    assert.match(source, /quizStems\[quizView\.kind\]\.map\(\(stem\) => <span key=\{stem\} aria-hidden="true" className=\{cn\(STEM_CELL_CLASS, "invisible"\)\}>\{stem\}<\/span>\)/)
    assert.match(source, /<span lang=\{language\} className=\{STEM_CELL_CLASS\} data-rif-stem="">\{showCueText && quizQuestion \? quizQuestion\.stem : ""\}<\/span>/)
    assert.match(source, /const STEM_SLOT_CLASS = "grid items-center justify-items-end /)
    // "Continue task" focuses the field in its own handler; the dialog leaves it there
    assert.match(source, /if \(QUIZ_KIND_OF_PHASE\[now\]\) focusField\(\)/)
    assert.match(source, /returnFocusRef=\{fieldInputRef\}/)
    // keys: only the digit phase hands keydowns to the digit fields; the field's own keydowns are its own
    assert.equal(source.split("fields.onKeyDown(event)").length, 2)
    assert.match(source, /if \(now === "DIGITS"\) \{\s*fields\.onKeyDown\(event\)/)
    const listener = source.slice(source.indexOf("const onKeyDown = (event: KeyboardEvent) => {"), source.indexOf("window.addEventListener(\"keydown\", onKeyDown)"))
    assert.ok(listener.indexOf("if (isCuedRecallTarget(event.target)) return") > 0 && listener.indexOf("if (isCuedRecallTarget(event.target)) return") < listener.indexOf("keyGuard.keyDown(event)"))
    // after the last answer of a quiz the phase (and its field) ends right after the press on "Next", not inside it
    assert.match(source, /quiz\.stage = "ended"\s*quiz\.timer = window\.setTimeout\(\(\) => \{\s*if \(quizRef\.current === quiz\) endQuiz\(quiz\.kind\)\s*\}, 0\)/)
    // the sample questions' and quizzes' start buttons mount the field and focus it in the same handler
    assert.match(source, /flushSync\(\(\) => \{[\s\S]*?go\(QUIZ_PHASES\[kind\]\.run\)\s*\}\)\s*focusField\(\)/)
})

// --- the summary --------------------------------------------------------------------------------------

test("the summary: 49 keys, the four shares over the valid questions, Rp- 2/6 and Nrp- 4/6 give +33.3 points, the practice benefit, the counts", () => {
    const summary = person({ recalled: { rpPlus: 5, nrpPlus: 3, rpMinus: 2, nrpMinus: 4 } })
    assert.equal(Object.keys(summary).length, 49)
    assert.equal(summary.taskVersion, "1.1")
    assert.equal(summary.materialVersion, "rif-de-2")
    assert.equal(summary.language, "de")
    assert.equal(summary.listVersion, "A1")
    assert.equal(summary.seed, 12345)
    assert.equal(summary.rpMinusPct, 33.3)
    assert.equal(summary.nrpMinusPct, 66.7)
    assert.equal(summary.rifPoints, 33.3)
    assert.equal(summary.rpPlusPct, 83.3)
    assert.equal(summary.nrpPlusPct, 50)
    assert.equal(summary.facilitationPoints, 33.3)
    assert.deepEqual([summary.validRpPlus, summary.validNrpPlus, summary.validRpMinus, summary.validNrpMinus], [6, 6, 6, 6])
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.ok(isRifComparable(summary))
    assert.ok(isRifFacilitationComparable(summary))
    assert.equal(summary.interimCorrectPct, 100)
    assert.equal(summary.interimAnswered, 18)
    assert.equal(summary.testAnswered, 14)
    assert.equal(summary.testTimeouts, 0)
    assert.equal(summary.practiceCorrect, 1)
    assert.equal(summary.distractorAnswered, 10)
    assert.equal(summary.distractorCorrect, 10)
    assert.equal(summary.studyPairMsMedian, 3000)
    assert.equal(summary.studyOnsetDriftMs, 4.2)
    assert.equal(summary.durationSec, 372)
    assert.equal(String(summary.studyOrder).length, 48)
    assert.equal(String(summary.trialsInterim).length, 90)
    assert.equal(String(summary.trialsTest).length, 120)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // "practice" names only the practice block
    assert.deepEqual(Object.keys(summary).filter((key) => /practice/i.test(key)), ["practiceCorrect"])
    // a spreadsheet never reads a code string as a number
    for (const key of ["studyOrder", "trialsInterim", "trialsTest"]) assert.ok(!/^\d+$/.test(String(summary[key])), key)
    assert.equal(rifDifference(66.6667, 33.3333), 33.3)
    assert.equal(rifDifference(null, 10), null)
})

test("codes: n and t count as not recalled and stay valid, h leaves the question out, f counts as recalled; the answered and RT rules", () => {
    // all twelve part-1 questions: the first Rp- recalled by the typo rule, one technical, one other shown word, one time-out
    const plan = buildRifPlan(RIF_MATERIALS.de, "A1", 12345)
    const firstRpMinus = plan.test.findIndex((question) => question.role === "rpMinus")
    const firstNrpMinus = plan.test.findIndex((question) => question.role === "nrpMinus")
    const summary = person({ recalled: { rpPlus: 6, nrpPlus: 6, rpMinus: 0, nrpMinus: 0 }, miss: "u", testCodes: { [firstRpMinus]: "f", [firstNrpMinus]: "h" } })
    assert.equal(summary.validRpMinus, 6)
    assert.equal(summary.validNrpMinus, 5)
    assert.equal(summary.rpMinusPct, 16.7)
    assert.equal(summary.nrpMinusPct, 0)
    assert.equal(summary.rifPoints, -16.7)
    assert.equal(summary.fuzzyHits, 1)
    assert.equal(summary.testAnswered, 23)
    // one technical question leaves the person comparable (5 valid Nrp-)
    assert.ok(isRifComparable(summary))
    const timeouts = person({ miss: "t" })
    assert.equal(timeouts.testTimeouts, 24 - (4 + 3 + 2 + 4))
    assert.equal(timeouts.testAnswered, 13)
    // the median answer time: Enter or "Next" with a scored word only
    const rts = run({ miss: "t" }).filter((record): record is RifQuestionRecord => record.kind === "test" && record.code === "c").map((record) => record.rtMs as number).sort((a, b) => a - b)
    assert.equal(timeouts.medianTestRtMs, Math.round((rts[(rts.length - 1) >> 1] + rts[rts.length >> 1]) / 2))
    // interim rounds and answered questions
    const interim = person({ interimCodes: ["c", "c", "n", "t", "u", "w", "c", "c", "c", "c", "c", "c", "h", "n", "n", "n", "n", "n"] })
    assert.equal(interim.interimRound1Pct, 33.3)
    assert.equal(interim.interimRound2Pct, 100)
    assert.equal(interim.interimRound3Pct, 0)
    assert.equal(interim.interimCorrectPct, 47.1)
    assert.equal(interim.interimAnswered, 10)
    assert.equal(interim.otherStudiedWords, 1)
})

test("validity and the exclusion reasons in the specification's order: comparable from 5 valid Rp- and Nrp-, no answer, interruption, repeat, skip, end; never by the result", () => {
    const plan = buildRifPlan(RIF_MATERIALS.de, "A1", 12345)
    const rpMinusPlaces = plan.test.map((question, index) => (question.role === "rpMinus" ? index : -1)).filter((index) => index >= 0)
    const hidden = (count: number) => Object.fromEntries(rpMinusPlaces.slice(0, count).map((index) => [index, "h" as RifCode]))
    assert.equal(rifExclusionReason(person({ testCodes: hidden(1) })), null)
    const four = person({ testCodes: hidden(2) })
    assert.equal(four.validRpMinus, 4)
    assert.equal(rifExclusionReason(four), "tooFewValid")
    assert.equal(four.qualityExclude, true)
    assert.equal(isRifComparable(four), false)
    // the facilitation needs five valid in Rp+ and Nrp+ as well
    const rpPlusPlaces = plan.test.map((question, index) => (question.role === "rpPlus" ? index : -1)).filter((index) => index >= 0)
    const noFacilitation = person({ testCodes: { [rpPlusPlaces[0]]: "h", [rpPlusPlaces[1]]: "h" } })
    assert.ok(isRifComparable(noFacilitation))
    assert.ok(!isRifFacilitationComparable(noFacilitation))
    // no answer at all in a quiz
    const interimEmpty = person({ interimCodes: Array(18).fill("n") })
    assert.equal(interimEmpty.interimAnswered, 0)
    assert.equal(rifExclusionReason(interimEmpty), "interimEmpty")
    const testEmpty = person({ recalled: { rpPlus: 0, nrpPlus: 0, rpMinus: 0, nrpMinus: 0 }, miss: "t" })
    assert.equal(rifExclusionReason(testEmpty), "testEmpty")
    // an interrupted study or interim quiz: own values, out of the comparison
    const study = person({ end: { studyInterrupted: true, interruptPhase: "study" } })
    assert.equal(study.studyInterrupted, true)
    assert.equal(study.interruptPhase, "study")
    assert.equal(study.rifPoints, 33.3)
    assert.equal(rifExclusionReason(study), "interrupted")
    assert.equal(study.qualityExclude, true)
    const interim = person({ interimCodes: [...Array(5).fill("c"), "h", ...Array(12).fill("c")], end: { studyInterrupted: true, interruptPhase: "interim" } })
    assert.equal(interim.interruptPhase, "interim")
    assert.equal(rifExclusionReason(interim), "interrupted")
    // a repeat comes first, then a skip, then an end
    assert.equal(rifExclusionReason(person({ end: { repeat: true, studyInterrupted: true } })), "repeat")
    const skipped = summaryOf([{ ...(run().pop() as RifEndRecord), skipped: true, studyStarted: false, studyOrder: null }])
    assert.equal(rifExclusionReason(skipped), "skipped")
    assert.equal(skipped.studyOrder, null)
    assert.equal(skipped.rifPoints, null)
    assert.equal(rifReachedStudy(skipped), false)
    const aborted = person({ testCount: 9, end: { aborted: true, abortPhase: "test", studyInterrupted: true, interruptPhase: "study" } })
    assert.equal(aborted.aborted, true)
    assert.equal(aborted.abortPhase, "test")
    assert.equal(aborted.complete, false)
    // an ended run is only ended: no interruption, no values
    assert.equal(aborted.studyInterrupted, false)
    assert.deepEqual([aborted.rpPlusPct, aborted.nrpPlusPct, aborted.rpMinusPct, aborted.nrpMinusPct, aborted.rifPoints, aborted.facilitationPoints], [null, null, null, null, null, null])
    assert.equal(String(aborted.trialsTest).length, 45)
    assert.equal(rifExclusionReason(aborted), "aborted")
    assert.deepEqual([...RIF_REASONS], ["repeat", "skipped", "aborted", "interrupted", "interimEmpty", "testEmpty", "tooFewValid", "oldMaterial"])
    // a negative or zero difference stays comparable
    assert.ok(isRifComparable(person({ recalled: { rpMinus: 6, nrpMinus: 1 } })))
    assert.ok(isRifComparable(person({ recalled: { rpMinus: 3, nrpMinus: 3 } })))
    // a hidden page on a screen is only counted
    const screens = person({ end: { hiddenCount: 3, blurCount: 2 } })
    assert.equal(screens.hiddenCount, 3)
    assert.equal(screens.blurCount, 2)
    assert.ok(isRifComparable(screens))
})

test("the headline (distribution) reads rifPoints of exactly the comparable persons", () => {
    const definition = getTaskDefinition(TASK)!
    const random = seededRandom(77)
    const variants: Array<Record<string, unknown>> = []
    for (let index = 0; index < 120; index++) {
        const base = summaryOf(simulateRifRecords(random, { language: index % 2 === 0 ? "de" : "en", listVersion: RIF_LIST_VERSIONS[index % 4], seed: index + 1 }))
        const twist = index % 6
        variants.push(twist === 0 ? base : twist === 1 ? { ...base, repeat: true } : twist === 2 ? { ...base, validRpMinus: 4 } : twist === 3 ? { ...base, interimAnswered: 0 } : twist === 4 ? { ...base, studyInterrupted: true } : { ...base, complete: false })
    }
    for (const summary of variants) {
        const value = definition.distribution.getValue({ ...summary, qualityExclude: rifExclusionReason(summary) !== null })
        assert.equal(value, isRifComparable(summary) ? summary.rifPoints : null)
    }
})

test("the summary limits: at most 50 keys, every string at most 400 characters, the request under 16 KB, accepted by the ingest; no typed text", () => {
    const summary = person()
    const worst: Record<string, unknown> = { ...summary }
    worst.studyOrder = "6d".repeat(24)
    worst.trialsInterim = "6dh--".repeat(18)
    worst.trialsTest = "6dh--".repeat(24)
    worst.materialVersion = "rif-de-2"
    for (const candidate of [summary, worst]) {
        assert.ok(Object.keys(candidate).length <= 50, `${Object.keys(candidate).length} keys`)
        for (const [key, value] of Object.entries(candidate)) {
            if (typeof value === "string") assert.ok(value.length <= 400, `${key} ${value.length}`)
            assert.ok(value === null || typeof value !== "object", key)
        }
        const event: SummaryEvent = {
            version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.1", summary: candidate,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 42, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z"
        }
        assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
        assert.ok(parseSummaryEvent(event).ok)
    }
    // the records and the summary hold codes only (the runner never stores the typed text)
    const records = run()
    for (const record of records) assert.ok(!("text" in record))
    // 18 + 24 questions count as trials; the end record closes the run
    assert.equal(countCompletedTrials(records), 42)
})

// --- the class ----------------------------------------------------------------------------------------

test("the version balance: 4 / 1 / 1 / 1 among the comparable persons warns, 2 / 2 / 2 / 2 does not", () => {
    const counts = rifVersionCounts([person({ listVersion: "A1" }), person({ listVersion: "A1" }), person({ listVersion: "B2" }), { listVersion: "C9" }])
    assert.deepEqual(counts, { A1: 2, A2: 0, B1: 0, B2: 1 })
    assert.equal(rifVersionsUnbalanced({ A1: 4, A2: 1, B1: 1, B2: 1 }), true)
    assert.equal(rifVersionsUnbalanced({ A1: 2, A2: 2, B1: 2, B2: 2 }), false)
    assert.equal(rifVersionsUnbalanced({ A1: 3, A2: 1, B1: 1, B2: 1 }), false)
    assert.equal(rifVersionsUnbalanced({ A1: 0, A2: 0, B1: 0, B2: 0 }), false)
    // at 40 persons a quarter of the mean (2.5) is the limit
    assert.equal(rifVersionsUnbalanced({ A1: 13, A2: 10, B1: 9, B2: 8 }), true)
    assert.equal(rifVersionsUnbalanced({ A1: 11, A2: 10, B1: 10, B2: 9 }), false)
})

const definitionOf = () => getPresenterDefinition(TASK)!

test("the presenter: the headline Nrp- minus Rp-, two paired measures with their n, four series with open squares, two bands, the dots, the card, the sign sentence", () => {
    const people = [
        person({ recalled: { rpMinus: 2, nrpMinus: 4 } }),
        person({ listVersion: "A2", recalled: { rpMinus: 3, nrpMinus: 3 } }),
        person({ listVersion: "B1", recalled: { rpMinus: 5, nrpMinus: 2 } }),
        person({ listVersion: "B2", recalled: { rpMinus: 1, nrpMinus: 4, rpPlus: 6, nrpPlus: 2 } }),
        person({ language: "en", recalled: { rpMinus: 2, nrpMinus: 5 } })
    ]
    const presenter = buildInstructorPresenterData(TASK, people) as InstructorPresenterSnapshot
    assert.ok(presenter)
    const differences = people.map((summary) => summary.rifPoints as number)
    assert.equal(presenter.hero.metric?.count, 5)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - mean(differences)) < 1e-9)
    assert.ok((presenter.hero.metric?.ciLow ?? 0) >= -100 && (presenter.hero.metric?.ciHigh ?? 0) <= 100)
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["rpMinus", "nrpMinus", "rpPlus", "nrpPlus"])
    assert.deepEqual(presenter.plot?.series.map((series) => series.marker ?? null), [null, { shape: "square", fill: "open" }, null, { shape: "square", fill: "open" }])
    assert.deepEqual(presenter.plot?.bands?.map((band) => [band.id, band.fromIndex, band.toIndex]), [["part1", 0, 1], ["part2", 2, 3]])
    assert.equal(presenter.plot?.markerLegend?.labelKey, "pages.instructorSession.results.presenter.labels.rifMarkerLegend")
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.connection, "discrete")
    assert.equal(presenter.plot?.showCounts, true)
    assert.equal(presenter.plot?.bars, undefined)
    assert.equal(presenter.plot?.individuals, undefined)
    assert.equal(presenter.pairedMeasures?.emphasis, "first")
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.id), ["rif", "facilitation"])
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.metric?.count), [5, 5])
    assert.ok(Math.abs((presenter.pairedMeasures?.measures[1].metric?.mean ?? 0) - mean(people.map((summary) => summary.facilitationPoints as number))) < 1e-9)
    assert.equal(presenter.heroDots?.reference, 0)
    // the headline's dots keep the negative differences: the dot column draws a
    // percent value on a fixed 0-100 axis, so the headline is a plain number in points
    assert.ok(presenter.heroDots?.values.some((value) => value < 0))
    assert.deepEqual(definitionOf().heroValue, { format: "number", signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: "pages.instructorSession.results.presenter.units.points", bounds: { min: -100, max: 100 } })
    assert.deepEqual(presenter.cards.map((card) => card.id), ["interimCorrect"])
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.retrieval_induced_forgetting")
    assert.equal(presenter.afterRevealNoteKey, "pages.instructorSession.results.presenter.afterRevealNotes.retrieval_induced_forgetting")
    const signs = presenter.annotations?.find((annotation) => annotation.id === "signs")
    assert.deepEqual(signs?.params, { more: 3, same: 1, less: 1 })
    assert.deepEqual(rifSignCounts(people), { more: 3, same: 1, less: 1 })
    assert.deepEqual(retrievalInducedForgettingAnnotations([]), [])
    // the further figure: the interim rounds behind "First questions"
    const rounds = presenter.supplementary?.find((figure) => figure.id === "interimRounds")
    assert.ok(rounds)
    // the word table after the reveal: 48 rows, empty ones hidden (none here)
    assert.equal(presenter.itemOverview?.rows.length, 48)
    assert.equal(presenter.itemOverview?.hiddenRows, undefined)
    // the publication keeps class values only
    const stripped = stripPresenterIndividuals(presenter) as InstructorPresenterSnapshot
    assert.equal(stripped.panelData, undefined)
    // every figure is valid for the platform's validator; ids unique
    const definition = definitionOf()
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [])
    assert.deepEqual(presenterFigureIdProblems(definition), [])
})

test("the presenter's states: nobody comparable, all excluded, one person, the small-group line below 10, the reasons, the methods block with 29 rows", () => {
    const empty = buildInstructorPresenterData(TASK, [person({ recalled: { rpPlus: 0, nrpPlus: 0, rpMinus: 0, nrpMinus: 0 }, miss: "t" })]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.retrieval_induced_forgetting")
    const interrupted = person({ end: { studyInterrupted: true, interruptPhase: "study" } })
    const repeat = person({ end: { repeat: true } })
    const allExcluded = buildInstructorPresenterData(TASK, [], undefined, [interrupted, repeat]) as InstructorPresenterSnapshot
    assert.equal(allExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.retrieval_induced_forgetting_allExcluded")
    const one = buildInstructorPresenterData(TASK, [person()], undefined, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.hero.metric?.count, 1)
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, (_, index) => person({ listVersion: RIF_LIST_VERSIONS[index % 4], seed: index + 1 }))) as InstructorPresenterSnapshot
    assert.equal(nine.smallGroup, true)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, (_, index) => person({ listVersion: RIF_LIST_VERSIONS[index % 4], seed: index + 1 }))) as InstructorPresenterSnapshot
    assert.equal(ten.smallGroup, undefined)
    // the reasons: each excluded run under its first reason
    const skipped = summaryOf([{ ...(run().pop() as RifEndRecord), skipped: true, studyStarted: false, studyOrder: null }])
    const aborted = person({ testCount: 3, end: { aborted: true, abortPhase: "test" } })
    const tooFew = (() => {
        const plan = buildRifPlan(RIF_MATERIALS.de, "A1", 12345)
        const places = plan.test.map((question, index) => (question.role === "nrpMinus" ? index : -1)).filter((index) => index >= 0)
        return person({ testCodes: { [places[0]]: "h", [places[1]]: "h" } })
    })()
    const runs = [person(), person({ listVersion: "B1" })]
    const excluded = [repeat, skipped, aborted, interrupted, person({ interimCodes: Array(18).fill("t") }), tooFew]
    const presenter = buildInstructorPresenterData(TASK, runs, undefined, excluded) as InstructorPresenterSnapshot
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 1, skipped: 1, aborted: 1, interrupted: 1, interimEmpty: 1, testEmpty: 0, tooFewValid: 1, oldMaterial: 0 })
    const rows = presenter.methods?.rows ?? []
    assert.equal(rows.length, 29)
    const methods = Object.fromEntries(rows.map((row) => [row.id, row.amount]))
    assert.equal(methods.comparable, 2)
    assert.equal(methods.facilitation, 2)
    assert.deepEqual([methods.versionA1, methods.versionA2, methods.versionB1, methods.versionB2], [1, 0, 1, 0])
    assert.equal(methods.runsDe, 7)
    assert.equal(methods.runsEn, 0)
    assert.equal(methods.runsRetired, 0)
    assert.equal(methods.interrupted, 1)
    assert.equal(methods.noAnswer, 1)
    assert.equal(methods.tooFewValid, 1)
    assert.equal(methods.skipped, 1)
    assert.equal(methods.aborted, 1)
    assert.equal(methods.repeats, 1)
    assert.equal(methods.digits, 10)
    assert.equal(methods.interimCorrect, 100)
    assert.equal(methods.testMissing, 11)
    // the hidden-page questions of the final quiz over every run but the
    // repeats: the two that left the tooFew run with too few valid questions
    assert.equal(methods.technical, 2)
    assert.equal(methods.pairMs, 3000)
    assert.equal(presenter.methods?.descriptionKey, "pages.instructorSession.results.presenter.methodsDescriptions.retrieval_induced_forgetting")
    // the panel's languages: runs that reached the study (no repeats)
    assert.deepEqual(presenter.panelData, { languages: ["de"], materialVersions: ["rif-de-2"] })
    assert.deepEqual(rifLanguagesOf([]), [])
})

test("the warnings: mixed languages among the comparable runs, unbalanced versions, a ceiling and a floor of the comparison words", () => {
    const warnings = (runs: Array<Record<string, unknown>>) => ((buildInstructorPresenterData(TASK, runs) as InstructorPresenterSnapshot).methods?.warnings ?? []).map((warning) => warning.id)
    const balanced = RIF_LIST_VERSIONS.flatMap((version) => [person({ listVersion: version, seed: 1 }), person({ listVersion: version, seed: 2 })])
    assert.deepEqual(warnings(balanced), [])
    const mixed = [...balanced.slice(0, 7), person({ language: "en", listVersion: "B2" })]
    assert.deepEqual(warnings(mixed), ["mixedLanguages"])
    const uneven = [person({ listVersion: "A1", seed: 1 }), person({ listVersion: "A1", seed: 2 }), person({ listVersion: "A1", seed: 3 }), person({ listVersion: "A1", seed: 4 }), person({ listVersion: "A2" }), person({ listVersion: "B1" }), person({ listVersion: "B2" })]
    assert.deepEqual(warnings(uneven), ["unbalancedVersions"])
    const ceiling = RIF_LIST_VERSIONS.map((version) => person({ listVersion: version, recalled: { nrpMinus: 6, rpMinus: 5 } }))
    assert.deepEqual(warnings(ceiling), ["ceiling"])
    const floor = RIF_LIST_VERSIONS.map((version) => person({ listVersion: version, recalled: { nrpMinus: 0, rpMinus: 1 } }))
    assert.deepEqual(warnings(floor), ["floor"])
    // a non-comparable English run does not mix the figures, but shows its material in the panel
    const englishSkip = summaryOf([{ ...(run({ language: "en" }).pop() as RifEndRecord), aborted: true, abortPhase: "interim" }])
    const panel = buildInstructorPresenterData(TASK, balanced, undefined, [englishSkip]) as InstructorPresenterSnapshot
    assert.deepEqual(panel.methods?.warnings, [])
    assert.deepEqual(panel.panelData, { languages: ["de", "en"], materialVersions: ["rif-de-2", "rif-en-2"] })
})

test("the word values: per word of the own pool and its role in the own version, the valid final questions of comparable persons", () => {
    const summary = person({ listVersion: "B2", recalled: { rpPlus: 6, nrpPlus: 0, rpMinus: 6, nrpMinus: 0 } })
    const values = rifItemValues(summary)
    assert.equal(values.length, 24)
    // B2: Rp+ = half B set 2 (2c, 2d, 4c, 4d, 6c, 6d); Rp- = half B set 1
    assert.deepEqual(values.find((value) => value.itemId === "de-2c"), { itemId: "de-2c", columnId: "rpPlus", value: 100 })
    assert.deepEqual(values.find((value) => value.itemId === "de-4a"), { itemId: "de-4a", columnId: "rpMinus", value: 100 })
    assert.deepEqual(values.find((value) => value.itemId === "de-1a"), { itemId: "de-1a", columnId: "nrp", value: 0 })
    assert.deepEqual(values.find((value) => value.itemId === "de-1c"), { itemId: "de-1c", columnId: "nrp", value: 0 })
    assert.deepEqual(rifItemValues({ ...summary, repeat: true }), [])
    const plan = buildRifPlan(RIF_MATERIALS.de, "A1", 12345)
    const technical = person({ testCodes: { [plan.test.findIndex((question) => question.role === "nrpPlus")]: "h" } })
    assert.equal(rifItemValues(technical).length, 23)
})

// --- the simulated class -------------------------------------------------------------------------------

test("a simulated class of 25: fresh complete runs of the assigned version and the seed's language, consistent shares, differences and strings, all four versions", () => {
    const seed = summaryOf([{ ...(run({ language: "en" }).pop() as RifEndRecord), skipped: true, studyStarted: false, studyOrder: null }])
    const random = seededRandom(31)
    const versions = new Set<string>()
    const summaries: Array<Record<string, unknown>> = []
    for (let index = 0; index < 25; index++) {
        const listVersion = RIF_LIST_VERSIONS[index % 4]
        const event = buildSimulatedSummaryEvent({
            version: "1.0", sessionCode: "SIMU", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: "1.1", summary: seed,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 0, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z"
        }, { rng: random, assignment: { listVersion }, deviceClass: index % 2 === 0 ? "phone" : "laptop" })
        const summary = event.summary as Record<string, unknown>
        summaries.push(summary)
        versions.add(String(summary.listVersion))
        assert.equal(summary.listVersion, listVersion)
        assert.equal(summary.language, "en")
        assert.equal(summary.materialVersion, "rif-en-2")
        assert.equal(summary.complete, true)
        assert.equal(summary.skipped, false)
        const trials = decodeRifTrials(summary.trialsTest)
        assert.equal(trials.length, 24)
        const shareOf = (role: RifRole) => {
            const valid = trials.filter((trial) => rifRoleOf(trial.itemId, listVersion) === role && trial.code !== "h")
            return valid.length === 0 ? null : (valid.filter((trial) => trial.code === "c" || trial.code === "f").length / valid.length) * 100
        }
        assert.equal(summary.rpMinusPct, Number(shareOf("rpMinus")!.toFixed(1)))
        assert.equal(summary.rifPoints, rifDifference(shareOf("nrpMinus"), shareOf("rpMinus")))
        assert.equal(summary.facilitationPoints, rifDifference(shareOf("rpPlus"), shareOf("nrpPlus")))
        assert.equal(decodeRifTrials(summary.trialsInterim).length, 18)
        assert.ok(Object.keys(summary).length <= 50)
        assert.equal(summary.qualityExclude, rifExclusionReason(summary) !== null)
    }
    assert.equal(versions.size, 4)
    // a plausible class: a clear practice benefit and mostly a small positive difference
    const comparable = summaries.filter(isRifComparable)
    assert.ok(comparable.length >= 20, `${comparable.length} comparable`)
    assert.ok(mean(comparable.map((summary) => summary.facilitationPoints as number)) > 10)
    const presenter = buildInstructorPresenterData(TASK, comparable) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, comparable.length)
    // the reconciler alone: the language follows the seed run (German without one)
    const fromGerman = reconcileSimulatedRetrievalInducedForgettingSummary({ listVersion: "A2" }, {}, seededRandom(4))
    assert.equal(fromGerman.language, "de")
    assert.equal(fromGerman.listVersion, "A2")
})

// --- the task, the catalogue, the duration, the texts --------------------------------------------------

test("the task: experimental, the owner's names, held until the reveal, closes at the reveal, not ranked, observed on the class card, no settings, the room", () => {
    const definition = getTaskDefinition(TASK)!
    assert.equal(definition.status, "experimental")
    assert.equal(definition.taskVersion, "1.1")
    assert.equal(definition.displayName, "Categories and examples")
    assert.equal(definition.instructorName, "Retrieval-induced forgetting")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.validateConfig({ anything: 1 }), {})
    assert.deepEqual(definition.minStage, { width: RIF_STAGE.MIN_WIDTH_PX, height: RIF_STAGE.MIN_HEIGHT_PX })
    assert.deepEqual([RIF_STAGE.MIN_WIDTH_PX, RIF_STAGE.MIN_HEIGHT_PX, RIF_STAGE.MAX_WIDTH_PX], [280, 200, 560])
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(definition.contentNote, undefined)
    assert.equal(taskLibraryInfo[TASK].categoryId, "working_memory")
    assert.equal(taskLibraryInfo[TASK].teachingLevel, "Intermediate")
    assert.equal(taskLibraryInfo[TASK].isCoreTask, false)
    assert.equal(taskLibraryInfo[TASK].discussionQuestions?.length, 3)
    assert.equal(lookup(de, "tasks.meta.retrieval_induced_forgetting.displayName"), "Kategorien und Beispiele")
    assert.equal(lookup(de, "tasks.meta.retrieval_induced_forgetting.instructorName"), "Abrufinduziertes Vergessen (Retrieval-Induced Forgetting)")
    assert.equal(lookup(de, "tasks.meta.retrieval_induced_forgetting.description"), "Paare aus Kategorie und Beispiel merken und später zu Kategorie und Anfangsbuchstabe das Beispiel eintippen")
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.19.2")
    assert.equal(wish?.taskName, TASK)
    assert.match(wish?.description.de ?? "", /^Kategorie-Wort-Paare werden gelernt, die Hälfte der Wörter der Hälfte der Kategorien wird dreimal abgerufen/)
    assert.ok(TASK in taskDefinitions)
    // the result page's glossary is open while the result is held: only the
    // neutral terms there; the comparison words (the specification's term
    // rifBaseline) stand in the own result, which appears after the reveal
    const resultPage = fs.readFileSync(path.join(ROOT, "src", "app", "_screens", "result-page.tsx"), "utf8")
    assert.equal(resultPage.match(/retrieval_induced_forgetting: \[([^\]]*)\]/)?.[1], "\"points\", \"negative\"")
    const runnerSource = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "retrieval_induced_forgetting.tsx"), "utf8")
    const summarySource = runnerSource.slice(runnerSource.indexOf("const SummaryComp = "), runnerSource.indexOf("const WordMaterialPanelComp = "))
    assert.match(summarySource, /useTranslations\("pages\.result\.glossary\.rifBaseline"\)[\s\S]*tBaseline\("term"\)[\s\S]*tBaseline\("text"\)/)
    // the thresholds and timing of the specification
    assert.deepEqual([RIF_THRESHOLDS.MIN_VALID, RIF_THRESHOLDS.SMALL_GROUP_LIMIT, RIF_THRESHOLDS.CEILING_PCT, RIF_THRESHOLDS.FLOOR_PCT], [5, 10, 90, 15])
    assert.deepEqual([RIF_TIMING.PAIR_MS, RIF_TIMING.BLANK_MS, RIF_TIMING.FIXATION_MS, RIF_TIMING.GAP_MS, RIF_TIMING.ANSWER_ARM_MS, RIF_TIMING.PRACTICE_LIMIT_MS, RIF_TIMING.INTERIM_LIMIT_MS, RIF_TIMING.TEST_LIMIT_MS, RIF_TIMING.PRACTICE_FEEDBACK_MS, RIF_TIMING.DIGIT_MS], [3000, 500, 1000, 400, 250, 8000, 7000, 8000, 1500, 3000])
    assert.deepEqual([...RIF_STRUCTURE.DIGITS], [8, 3, 6, 1, 4, 9, 2, 7, 5, 6])
})

test("the duration: the model follows RIF_TIMING (about 372 s typical, 516 s when every window is used); the catalogue shows 6-8 min, slow up to 9½", () => {
    assert.equal(rifRunMs("typical"), 371600)
    assert.equal(rifRunMs("limit"), 516600)
    assert.equal(estimateTaskDurationMs(TASK), rifRunMs("typical"))
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), rifRunMs("limit"))
    assert.deepEqual(getTaskDurationRange(TASK), { min: 6, max: 8, slowMax: 9.5 })
    // the written-out copies in taskDuration.ts: screens 40 s, typical answers 4.5 / 4.0 / 4.5 s
    assert.equal(Object.values(RIF_SCREEN_MS).reduce((total, value) => total + value, 0) + RIF_TIMING.DONE_MS, 40000)
    assert.deepEqual(RIF_TYPICAL_ANSWER_MS, { PRACTICE: 4500, INTERIM: 4000, TEST: 4500 })
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "taskDuration.ts"), "utf8")
    const model = source.slice(source.indexOf("    retrieval_induced_forgetting: (_config, respond) => {"), source.indexOf("    },", source.indexOf("    retrieval_induced_forgetting: (_config, respond) => {")))
    assert.match(model, /const SCREENS_MS = 6000 \+ 5000 \+ 6000 \+ 9000 \+ 6000 \+ 6500 \+ 1500/)
    assert.match(model, /const PAIR_MS = 3000 \+ 500/)
    assert.match(model, /const GAP_MS = 400/)
    assert.match(model, /2 \* \(GAP_MS \+ respond\(4500, 8000\) \+ 1500\)/)
    assert.match(model, /1000 \+ 24 \* PAIR_MS/)
    assert.match(model, /18 \* \(GAP_MS \+ respond\(4000, 7000\)\)/)
    assert.match(model, /10 \* 3000/)
    assert.match(model, /24 \* \(GAP_MS \+ respond\(4500, 8000\)\)/)
})

// every shipped text of the task (both languages), for the text rules below
function shippedTexts(): string[] {
    const texts: string[] = []
    const collect = (value: unknown) => {
        if (typeof value === "string") texts.push(value)
        else if (value && typeof value === "object") for (const item of Object.values(value)) collect(item)
    }
    for (const messages of [en, de]) {
        collect(lookup(messages, `tasks.meta.${TASK}`))
        collect(lookup(messages, `tasks.library.${TASK}`))
        collect(lookup(messages, `pages.instructorSession.design.${TASK}`))
        collect(lookup(messages, `pages.result.classComparison.taskCaptions.${TASK}`))
        collect(lookup(messages, "pages.result.resultCard.heldRetrievalInducedForgettingInterrupted"))
        collect(lookup(messages, "pages.result.glossary.rifBaseline"))
        const presenter = lookup(messages, "pages.instructorSession.results.presenter") as Record<string, Record<string, unknown>>
        for (const group of Object.values(presenter)) {
            if (!group || typeof group !== "object") continue
            for (const [key, value] of Object.entries(group)) if (key.startsWith("rif") || key.startsWith(TASK)) collect(value)
        }
    }
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [english, german] of Object.entries(TASK_RUNTIME_COPY_DE[TASK][section]?.exact ?? {})) {
            assert.ok(english in table.exact)
            texts.push(english, german)
        }
    }
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    texts.push(wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "")
    return texts
}

test("the texts: the specification's sentences verbatim (lower-case du), no breakable number and unit, no formal address, no verification marker, no literature number", () => {
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    const summary = getRuntimeReplacementTable("de", TASK, "summary").exact
    assert.equal(runner["You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front."], "In dieser Aufgabe siehst du Paare aus einer Kategorie und einem Beispiel, etwa WETTER – Hagel. Merke dir die Paare gut. Danach fragt dich die Aufgabe nach einigen Beispielen: Du siehst die Kategorie und den Anfang des Wortes und tippst das ganze Wort ein. Nach einer kurzen Aufgabe mit Ziffern folgen noch einmal Fragen zu den Paaren. Bitte schreib nichts mit und lass die Seite im Vordergrund.")
    assert.equal(runner["Try the procedure"], "Ablauf ausprobieren")
    assert.equal(runner["Start the questions"], "Zwischenabfrage starten")
    assert.equal(runner["The page was in the background. This question does not count. The next question follows."], "Die Seite war im Hintergrund. Diese Frage zählt nicht. Weiter geht es mit der nächsten Frage.")
    assert.equal(runner["Practice · Question "], "Übung · Frage ")
    assert.equal(summary["With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something."], "Mit je sechs Wörtern verschiebt ein einziges Wort deinen Wert um rund 17 Punkte. Dein eigener Wert ist deshalb sehr unsicher; aussagekräftig ist erst der Mittelwert der Klasse.")
    assert.equal(lookup(de, "tasks.library.retrieval_induced_forgetting.resultHint"), "Das gezielte Abrufen einiger Wörter einer Kategorie stärkt diese Wörter. Es kann aber die anderen, nicht geübten Wörter derselben Kategorie schwerer zugänglich machen: Sie werden später seltener erinnert als vergleichbare Wörter aus Kategorien, die gar nicht geübt wurden. Ob sich das in unserer Runde zeigt, hängt von wenigen Wörtern pro Person ab; eine einzelne Klasse kann den Effekt verfehlen. Das Ergebnis sagt nichts über dein Gedächtnis im Alltag.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.retrieval_induced_forgetting"), "Noch kein vergleichbarer Durchgang: Dafür braucht es eine ununterbrochene Lernphase und Zwischenabfrage und mindestens 5 gültige Fragen zu Rp− und Nrp−.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.smallGroupNotes.retrieval_induced_forgetting"), "Kleine Gruppe – wenige Wörter pro Person, der Unterschied kann stark schwanken.")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.retrieval_induced_forgetting"), "Wortmaterial zeigen")
    // the teaching note: four sentences
    const note = String(lookup(de, "tasks.library.retrieval_induced_forgetting.teachingNote"))
    assert.equal(note.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/u).length, 4)
    // the literature check's "Must change" 2 after the norm check of v0.20.9: the norms, the replacements, the unchecked German categories, the versions
    assert.match(String(lookup(de, "tasks.library.retrieval_induced_forgetting.lectureHallFit")), /Eigene Wortlisten mit starken, aber nicht den häufigsten Mitgliedern jeder Kategorie, geprüft an Kategorienormen \(Englisch: Van Overschelde et al\., 2004; Deutsch: Schröder et al\., 2012\); nach der Prüfung wurden zehn Wörter ersetzt\. Drei deutsche Kategorien \(Baum, Körperteil, Fisch\) sind noch ungeprüft, weil keine zugängliche Norm sie enthält\. Deutsch rif-de-2, englisch rif-en-2, nach der Materialsprache der Sitzung\./)
    assert.match(String(lookup(en, "tasks.library.retrieval_induced_forgetting.lectureHallFit")), /Own word lists with strong members of each category, not the most frequent one, checked against category norms \(English: Van Overschelde et al\., 2004; German: Schröder et al\., 2012\); ten words were replaced after the check\. Three German categories \(tree, body part, fish\) are not checked yet, because no accessible norm covers them\. German rif-de-2, English rif-en-2, by the session's material language\./)
    for (const messages of [en, de]) assert.doesNotMatch(String(lookup(messages, "tasks.library.retrieval_induced_forgetting.lectureHallFit")), /not normed|nicht normiert|rif-(de|en)-1/)
    // the runner's German texts address the student with du (in the library "Sie" is the plural "they")
    for (const section of RUNTIME_SECTIONS) {
        for (const german of Object.values(TASK_RUNTIME_COPY_DE[TASK][section]?.exact ?? {})) assert.doesNotMatch(german, /\b(Sie|Ihr|Ihre|Ihnen)\b/, `formal address: ${german}`)
    }
    for (const text of shippedTexts()) {
        assert.doesNotMatch(text, BREAKABLE_UNIT, text)
        assert.doesNotMatch(text, /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i, text)
        // the specification's unchecked numbers of the original never reach a shipped text
        assert.doesNotMatch(text, /20\s?min|48 (Paare|pairs)|\b5\s?s\b|\bg\s?[≈=]|einem Tag|after a day/i, text)
    }
})

test("the practice benefit is never called a testing effect (only the lecture-hall text says it is not one)", () => {
    const texts = shippedTexts()
    const mentions = texts.filter((text) => /testungseffekt|testeffekt|testing effect/i.test(text))
    assert.equal(mentions.length, 2)
    for (const text of mentions) assert.match(text, /kein Testungseffekt im engeren Sinn|not a testing effect in the strict sense/)
})

test("citations: the shipped texts cite only the literature check's whitelist (Anderson, Bjork & Bjork, 1994; Murayama et al., 2014; Roediger & Karpicke, 2006) and the two norms of the norm check (Van Overschelde et al., 2004; Schröder et al., 2012)", () => {
    const texts = shippedTexts().join("\n")
    for (const name of ["Spellman", "Storm & Levy", "Raaijmakers", "Jonker", "MacLeod", "Mannhaupt", "Glauer", "Battig"]) assert.ok(!texts.includes(name), name)
    // the norms only in the lecture-hall text, once per language
    assert.equal(shippedTexts().filter((text) => text.includes("Van Overschelde et al., 2004") && text.includes("Schröder et al., 2012")).length, 2)
    assert.equal((texts.match(/Overschelde/g) ?? []).length, 2)
    assert.equal((texts.match(/Schröder/g) ?? []).length, 2)
    assert.ok(texts.includes("Anderson, Bjork & Bjork, 1994") && texts.includes("Anderson, Bjork und Bjork (1994)") && texts.includes("Anderson, Bjork and Bjork (1994)"))
    assert.ok(texts.includes("Murayama et al. (2014)"))
    assert.ok(texts.includes("Roediger & Karpicke, 2006"))
})

test("every label key of the presenter, the panel's keys, the design and the result keys exist in both languages", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "retrievalInducedForgettingPresenter.ts"), "utf8")
    const keys = [...source.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => `pages.instructorSession.results.presenter.labels.${match[1]}`)
    assert.ok(keys.length > 50, `${keys.length}`)
    for (const key of keys) assert.ok(/\.labels\.rif[A-Z]/.test(key), key)
    const full = [
        ...keys,
        "pages.instructorSession.results.presenter.axes.rifRecalled",
        "pages.instructorSession.results.presenter.axes.rifCorrect",
        "pages.instructorSession.results.presenter.emptyStates.retrieval_induced_forgetting",
        "pages.instructorSession.results.presenter.emptyStates.retrieval_induced_forgetting_allExcluded",
        "pages.instructorSession.results.presenter.smallGroupNotes.retrieval_induced_forgetting",
        "pages.instructorSession.results.presenter.annotations.retrieval_induced_forgetting_signs",
        "pages.instructorSession.results.presenter.afterRevealNotes.retrieval_induced_forgetting",
        "pages.instructorSession.results.presenter.methodsDescriptions.retrieval_induced_forgetting",
        "pages.instructorSession.results.presenter.methodsWarnings.retrieval_induced_forgetting_mixedLanguages",
        "pages.instructorSession.results.presenter.methodsWarnings.retrieval_induced_forgetting_unbalancedVersions",
        "pages.instructorSession.results.presenter.methodsWarnings.retrieval_induced_forgetting_ceiling",
        "pages.instructorSession.results.presenter.methodsWarnings.retrieval_induced_forgetting_floor",
        "pages.instructorSession.results.presenter.itemOverviewDescriptions.retrieval_induced_forgetting",
        "pages.instructorSession.results.presenter.supplementaryDescriptions.retrieval_induced_forgetting",
        "pages.instructorSession.projector.taskPanel.retrieval_induced_forgetting",
        "pages.instructorSession.projector.taskPanelTitle.retrieval_induced_forgetting",
        "pages.instructorSession.design.retrieval_induced_forgetting.factors.listVersion",
        "pages.instructorSession.design.retrieval_induced_forgetting.factorNames.listVersion",
        ...RIF_LIST_VERSIONS.map((version) => `pages.instructorSession.design.retrieval_induced_forgetting.levels.${version}.name`),
        "pages.result.resultCard.heldRetrievalInducedForgettingInterrupted",
        "pages.result.glossary.rifBaseline.term",
        "pages.result.glossary.rifBaseline.text",
        "pages.result.classComparison.taskCaptions.retrieval_induced_forgetting"
    ]
    for (const key of full) {
        assert.equal(typeof lookup(en, key), "string", `en ${key}`)
        assert.equal(typeof lookup(de, key), "string", `de ${key}`)
    }
    // the design names stay neutral
    assert.equal(lookup(de, "pages.instructorSession.design.retrieval_induced_forgetting.factorNames.listVersion"), "Listenfassung")
    assert.equal(lookup(en, "pages.instructorSession.design.retrieval_induced_forgetting.levels.B2.name"), "Version B2")
    // the ICU plural of the sign sentence
    assert.match(String(lookup(de, "pages.instructorSession.results.presenter.annotations.retrieval_induced_forgetting_signs")), /^\{more, plural, one \{Bei # Person\} other \{Bei # Personen\}\}/)
    assert.match(String(lookup(en, "pages.instructorSession.results.presenter.annotations.retrieval_induced_forgetting_signs")), /^\{more, plural, one \{For # person\} other \{For # people\}\}/)
})
