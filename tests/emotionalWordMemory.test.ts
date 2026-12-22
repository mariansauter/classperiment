import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countLevels, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { AFP_MATERIAL, AFP_MATERIAL_SPEC } from "../src/lib/tasks/affectivePrimingMaterials"
import { DRM_MATERIAL, DRM_MATERIAL_SPEC } from "../src/lib/tasks/drmMaterials"
import { EC_MATERIAL, EC_MATERIAL_SPEC } from "../src/lib/tasks/evaluativeConditioningMaterials"
import { FSJ_MATERIAL, FSJ_MATERIAL_SPEC } from "../src/lib/tasks/fontSizeJolMaterials"
import { IAT_MATERIAL, IAT_MATERIAL_SPEC } from "../src/lib/tasks/iatMaterials"
import { materialVariant } from "../src/lib/tasks/material/resolve"
import type { TaskMaterialSpec } from "../src/lib/tasks/material/types"
import { SCM_EXAMPLES, SCM_MATERIAL_SPEC, SCM_OBJECTS, type ScmMaterial } from "../src/lib/tasks/schemaSceneMaterials"
import { SPM_MATERIALS } from "../src/lib/tasks/semanticPrimingMaterials"
import { countCompletedTrials } from "../src/lib/trialCount"
import { checkEntry, normalizeEntry, parseHits } from "../src/lib/tasks/freeRecallLogic"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import {
    basePositionOf,
    buildEwmList,
    buildEwmPracticeRecord,
    buildEwmRecallRecord,
    computeEwmSummary,
    decodeEwmEntries,
    drawBlockPerms,
    EWM_PERMUTATIONS,
    EWM_RUN_STORAGE_PREFIX,
    ewmLanguagesOf,
    ewmLoadSeed,
    ewmOffsetFrom,
    ewmPercent,
    ewmPoints,
    ewmRunStorageKey,
    ewmStudySchedule,
    ewmTimedMs,
    ewmWordValues,
    formatBlockPerms,
    isEwmComparable,
    parityOfDigit,
    parityOfSide,
    parseBlockPerms,
    pastedText,
    reconcileSimulatedEmotionalWordMemorySummary,
    sideForKey,
    simulateEwmRecords,
    splitEntryText,
    wordsShownAt,
    wordsSkippedBetween,
    type EwmEndRecord,
    type EwmParityRecord,
    type EwmRecord,
    type EwmRunStore
} from "../src/lib/tasks/emotionalWordMemoryLogic"
import { EWM_CATEGORIES, EWM_MATERIALS, ewmAllWords, ewmGroupsOfLanguage, ewmItemId, ewmLanguageOf, ewmTargets, type EwmLanguage } from "../src/lib/tasks/emotionalWordMemoryMaterials"
import { emotionalWordMemoryAnnotations } from "../src/lib/tasks/emotionalWordMemoryPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { SP_WORD_POOLS } from "../src/lib/tasks/serialPositionLogic"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { EWM_GENERATOR_VERSION, EWM_MATERIAL_VERSIONS, EWM_OFFSETS, EWM_STRUCTURE, EWM_TIMING, EWM_WORD_PX, getTaskDefinition, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { drawSeed, seededRandom } from "../src/lib/tasks/taskSequence"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("emotional_word_memory") as readonly ("de" | "en")[]

const TASK = "emotional_word_memory"
const ROOT = process.cwd()
const en = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", "en.json"), "utf8"))
const de = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", "de.json"), "utf8"))
const lookup = (messages: Record<string, unknown>, key: string): unknown => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const letters = (word: string) => Array.from(word.normalize("NFC")).length
const mean = (values: number[]) => values.reduce((total, value) => total + value, 0) / values.length

// --- a run as the runner records it --------------------------------------------------------

interface RunOptions {
    language?: EwmLanguage
    offset?: number
    seed?: number
    // words typed in the main recall, as typed
    typed?: string[]
    repetitions?: number
    invalidRemainder?: number
    recallMs?: number
    endedEarly?: boolean
    hiddenCount?: number
    end?: Partial<EwmEndRecord>
    recall?: boolean
    parity?: Array<"even" | "odd" | null>
}

function run(options: RunOptions = {}): EwmRecord[] {
    const language = options.language ?? "de"
    const material = EWM_MATERIALS[language]
    const seed = options.seed ?? 12345
    const offset = options.offset ?? 0
    const typed = (options.typed ?? []).map((word, index) => ({ normalized: normalizeEntry(word), atMs: 1000 * (index + 1) }))
    const parity: EwmParityRecord[] = EWM_STRUCTURE.PARITY_DIGITS.map((digit, index) => {
        const response = options.parity ? options.parity[index] ?? null : parityOfDigit(digit)
        return { kind: "parity", index: index + 1, digit, response, rtMs: response === null ? null : 800 }
    })
    const records: EwmRecord[] = [buildEwmPracticeRecord(material, [{ normalized: normalizeEntry(material.practice[0]) }], EWM_TIMING.PRACTICE_RECALL_MS, false), ...parity]
    if (options.recall !== false) {
        records.push(buildEwmRecallRecord(material, typed, {
            repetitions: options.repetitions ?? 0,
            invalidRemainder: options.invalidRemainder ?? 0,
            recallMs: options.recallMs ?? EWM_TIMING.RECALL_MS,
            endedEarly: options.endedEarly ?? false,
            hiddenCount: options.hiddenCount ?? 0
        }))
    }
    records.push({
        kind: "end",
        language,
        materialVersion: material.materialVersion,
        generatorVersion: EWM_GENERATOR_VERSION,
        offset,
        orderSeed: seed,
        blockPerms: formatBlockPerms(drawBlockPerms(seed)),
        studyComplete: true,
        studyInterrupted: false,
        interruptPhase: null,
        interruptReason: null,
        wordsShown: 36,
        studyWordMs: Array.from({ length: 36 }, (_, index) => 1200 + (index % 3) - 1),
        onsetDriftMs: 4.2,
        blurCount: 0,
        endPauses: 0,
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        ...options.end
    })
    return records
}

const summaryOf = (records: EwmRecord[]) => computeEwmSummary(records) as unknown as Record<string, unknown>
// k words of each group recalled (the first k of every pool)
const recalledWords = (language: EwmLanguage, counts: { neg: number; tool: number; mixed: number }) =>
    EWM_CATEGORIES.flatMap((category) => EWM_MATERIALS[language].groups[category].slice(0, counts[category]))

// --- the material ------------------------------------------------------------------------------

test("the German pool is the specification's, verbatim and in its base order, with the practice words", () => {
    const material = EWM_MATERIALS.de
    assert.equal(material.materialVersion, "ewm-de-own-v1")
    assert.deepEqual([...material.groups.neg], ["Gefahr", "Angst", "Unfall", "Drohung", "Verlust", "Panik", "Angriff", "Flucht", "Alarm", "Schreck", "Schaden", "Not"])
    assert.deepEqual([...material.groups.tool], ["Hammer", "Zange", "Säge", "Bohrer", "Feile", "Hobel", "Meißel", "Schraube", "Nagel", "Mutter", "Dübel", "Schraubstock"])
    assert.deepEqual([...material.groups.mixed], ["Fenster", "Wolke", "Tasse", "Geige", "Insel", "Mantel", "Teppich", "Kalender", "Brücke", "Kerze", "Schublade", "Fahrrad"])
    assert.deepEqual([...material.practice], ["Schachtel", "Wiese"])
    assert.deepEqual([...EWM_STRUCTURE.PARITY_DIGITS], [8, 3, 6, 1, 4, 9, 2, 7, 5, 6])
    assert.deepEqual(EWM_MATERIAL_VERSIONS, { de: "ewm-de-own-v1", en: "ewm-en-own-v1" })
})

test("both pools: 12 + 12 + 12 words and 2 practice words, all distinct after the normalisation, the German group lengths reported", () => {
    for (const language of MATERIAL_LANGUAGES) {
        const material = EWM_MATERIALS[language]
        for (const category of EWM_CATEGORIES) assert.equal(material.groups[category].length, 12, `${language} ${category}`)
        assert.equal(material.practice.length, 2)
        const all = ewmAllWords(material)
        assert.equal(new Set(all.map(normalizeEntry)).size, all.length, `${language}: distinct after normalisation`)
        for (const word of all) {
            // one word with an initial capital; every entry passes the recall's own rule
            assert.match(word, /^\p{Lu}\p{Ll}+$/u, word)
            assert.ok(checkEntry(word, []).ok, word)
        }
    }
    // the German groups' mean lengths (5.9, 6.1, 6.25 letters) for the record
    const deMeans = EWM_CATEGORIES.map((category) => mean(EWM_MATERIALS.de.groups[category].map(letters)))
    assert.ok(Math.max(...deMeans) - Math.min(...deMeans) <= 0.5)
})

test("the English pool follows the pool rules: plain letters, no colour terms, group lengths within half a letter, the longest word shorter than the German one", () => {
    const material = EWM_MATERIALS.en
    assert.equal(material.materialVersion, "ewm-en-own-v1")
    for (const word of ewmAllWords(material)) assert.match(word, /^[A-Z][a-z]+$/, `${word}: ASCII letters only, no hyphen, space or diacritic`)
    const colours = ["red", "green", "blue", "yellow", "orange", "purple", "pink", "brown", "black", "white", "grey", "gray", "violet", "lime", "rose", "olive", "plum", "gold", "silver", "cream", "navy", "coral"]
    for (const word of ewmAllWords(material)) assert.ok(!colours.includes(word.toLowerCase()), word)
    const means = EWM_CATEGORIES.map((category) => mean(material.groups[category].map(letters)))
    assert.ok(Math.max(...means) - Math.min(...means) <= 0.5, means.join(", "))
    const longest = Math.max(...ewmAllWords(material).map(letters))
    assert.ok(longest <= Math.max(...ewmAllWords(EWM_MATERIALS.de).map(letters)))
    // a word the two pools share (Alarm) stands in the same group in both
    for (const category of EWM_CATEGORIES) {
        const others = EWM_CATEGORIES.filter((other) => other !== category).flatMap((other) => [...EWM_MATERIALS.de.groups[other]])
        assert.deepEqual(material.groups[category].filter((word) => others.includes(word)), [], category)
    }
})

test("overlaps with serial position's English pool only mirror the German pools' shared words", () => {
    const spDe = new Set([...SP_WORD_POOLS.de.A, ...SP_WORD_POOLS.de.B, ...SP_WORD_POOLS.de.practice])
    const spEn = new Set([...SP_WORD_POOLS.en.A, ...SP_WORD_POOLS.en.B, ...SP_WORD_POOLS.en.practice])
    const sharedDe = ewmAllWords(EWM_MATERIALS.de).filter((word) => spDe.has(word))
    const sharedEn = ewmAllWords(EWM_MATERIALS.en).filter((word) => spEn.has(word))
    assert.deepEqual(sharedDe.sort(), ["Kerze", "Mantel", "Zange"])
    assert.deepEqual(sharedEn.sort(), ["Candle", "Coat", "Pliers"])
    // the English counterparts stand at the same places as the German shared words
    const at = (language: EwmLanguage, word: string) => ewmTargets(EWM_MATERIALS[language]).indexOf(word)
    assert.equal(at("de", "Zange"), at("en", "Pliers"))
    assert.equal(at("de", "Mantel"), at("en", "Coat"))
    assert.equal(at("de", "Kerze"), at("en", "Candle"))
})

// every single word inside a material object, in lower case
function wordsIn(value: unknown, into: Set<string> = new Set<string>()): Set<string> {
    if (typeof value === "string") {
        if (/^\p{L}{2,}$/u.test(value)) into.add(value.toLowerCase())
    } else if (Array.isArray(value)) {
        for (const item of value) wordsIn(item, into)
    } else if (value && typeof value === "object") {
        for (const item of Object.values(value)) wordsIn(item, into)
    }
    return into
}

test("every overlap of the English pool with another task's word pool mirrors an overlap of the German pool", () => {
    // the pools with an English version. Batch 11 (review F6): the seven
    // tasks that had German words only now give an English device their
    // English variant, so their English pools are the ones to compare (until
    // then an English device saw their German words)
    function bilingual<M>(task: string, spec: TaskMaterialSpec<M>, words: (material: M) => Set<string> = wordsIn) {
        const german = materialVariant(spec, "de")
        const english = materialVariant(spec, "en")
        assert.ok(german && english, `${task}: a German and an English variant`)
        return { task, de: words(german.material), en: words(english.material) }
    }
    // the scene task's names (and the size examples, kept apart in German), each name whole in lower case
    // (the English set has names of two words, "desk lamp"; the German names are single words)
    const scmNameList = (material: ScmMaterial) => [...material.objects.map((object) => object.de), ...(material.examples ?? SCM_EXAMPLES).map((example) => example.de)]
    const scmNames = (material: ScmMaterial) => new Set(scmNameList(material).map((name) => name.toLowerCase()))
    const pools = [
        { task: "serial_position", de: wordsIn(SP_WORD_POOLS.de), en: wordsIn(SP_WORD_POOLS.en) },
        { task: "semantic_priming", de: wordsIn(SPM_MATERIALS.de), en: wordsIn(SPM_MATERIALS.en) },
        bilingual("font_size_jol", FSJ_MATERIAL_SPEC),
        bilingual("drm_false_memory", DRM_MATERIAL_SPEC),
        bilingual("affective_priming", AFP_MATERIAL_SPEC),
        bilingual("iat_flowers_insects", IAT_MATERIAL_SPEC),
        bilingual("evaluative_conditioning", EC_MATERIAL_SPEC),
        bilingual("schema_scene_memory", SCM_MATERIAL_SPEC, scmNames)
    ]
    // the German pools are the ones the test read before batch 11
    assert.deepEqual([...pools[2].de], [...wordsIn(FSJ_MATERIAL)])
    assert.deepEqual([...pools[3].de], [...wordsIn(DRM_MATERIAL)])
    assert.deepEqual([...pools[4].de], [...wordsIn(AFP_MATERIAL)])
    assert.deepEqual([...pools[5].de], [...wordsIn(IAT_MATERIAL)])
    assert.deepEqual([...pools[6].de], [...wordsIn(EC_MATERIAL)])
    assert.deepEqual([...pools[7].de], [...wordsIn([SCM_OBJECTS.map((object) => object.de), SCM_EXAMPLES.map((example) => example.de)])])
    const de = ewmAllWords(EWM_MATERIALS.de)
    const en = ewmAllWords(EWM_MATERIALS.en)
    assert.equal(de.length, en.length)
    const shared: Record<string, string[]> = {}
    for (const pool of pools) {
        assert.ok(pool.de.size > 10 && pool.en.size > 10, pool.task)
        en.forEach((word, index) => {
            if (!pool.en.has(word.toLowerCase())) return
            assert.ok(pool.de.has(de[index].toLowerCase()), `${word} stands in the English pool of ${pool.task}, ${de[index]} not in its German one`)
            ;(shared[pool.task] ??= []).push(word)
        })
    }
    // a word of the English pool inside a two-word English name has no German counterpart: "garden trowel"
    // (German "Gartenschaufel") holds "Trowel" (German "Schraube"). Pinned, not mirrored, so a new one shows
    const englishNames = scmNameList(materialVariant(SCM_MATERIAL_SPEC, "en")!.material)
    const partial = en.flatMap((word) => englishNames.filter((name) => name.includes(" ") && name.toLowerCase().split(" ").includes(word.toLowerCase())).map((name) => `${word} in ${name}`))
    assert.deepEqual(partial, ["Trowel in garden trowel"])
    // the mirrored overlaps (named in the materials header and the CHANGELOG); since batch 11 also those
    // with the English pools of DRM (Window/Fenster), affective priming (Accident/Unfall, Loss/Verlust) and
    // the scene task (Calendar/Kalender)
    assert.deepEqual(shared, {
        serial_position: ["Pliers", "Coat", "Candle"],
        semantic_priming: ["Cloud", "Bridge", "Candle", "Compass"],
        drm_false_memory: ["Window"],
        affective_priming: ["Accident", "Loss"],
        schema_scene_memory: ["Calendar"]
    })
    // the replaced words would have added overlaps the German pool lacks
    for (const word of ["hammer", "guitar", "valley", "bottle"]) assert.ok(wordsIn(SPM_MATERIALS.en).has(word), word)
    for (const word of ["hammer", "geige", "insel", "schachtel"]) assert.ok(!wordsIn(SPM_MATERIALS.de).has(word), word)
})

test("no stimulus of either pool equals a key of any runtime-copy table, and the German interface leaves every word as it is", () => {
    const keys = new Set<string>()
    for (const [taskName] of Object.entries(TASK_RUNTIME_COPY_DE)) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
            for (const [key] of table.substringEntries) keys.add(key)
        }
    }
    for (const language of MATERIAL_LANGUAGES) {
        for (const word of ewmAllWords(EWM_MATERIALS[language])) assert.ok(!keys.has(word), `${word} is a runtime-copy key`)
    }
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const language of MATERIAL_LANGUAGES) {
            for (const word of ewmAllWords(EWM_MATERIALS[language])) assert.equal(applyRuntimeReplacements(word, table), word, `${section}: ${word}`)
        }
    }
})

test("the device's language decides the pool: German devices German, every other locale English", () => {
    assert.equal(ewmLanguageOf("de"), "de")
    assert.equal(ewmLanguageOf("de-AT"), "de")
    assert.equal(ewmLanguageOf("en"), "en")
    assert.equal(ewmLanguageOf("fr"), "en")
    assert.equal(ewmLanguageOf(undefined), "en")
    assert.deepEqual(ewmGroupsOfLanguage("en").map((group) => group.words), EWM_CATEGORIES.map((category) => EWM_MATERIALS.en.groups[category]))
})

// --- the list -----------------------------------------------------------------------------------

test("the list: 36 distinct words, every triplet one word of each group, the specification's joint cyclic offset and one permutation per triplet", () => {
    for (const language of MATERIAL_LANGUAGES) {
        const material = EWM_MATERIALS[language]
        for (const offset of [0, 5, 11]) {
            for (const seed of [1, 99, 123456]) {
                const perms = drawBlockPerms(seed)
                const list = buildEwmList(material, offset, perms)
                assert.equal(list.length, 36)
                assert.equal(new Set(list.map((item) => item.word)).size, 36)
                for (let block = 0; block < 12; block++) {
                    const triplet = list.slice(block * 3, block * 3 + 3)
                    assert.deepEqual(triplet.map((item) => item.category), [...EWM_PERMUTATIONS[perms[block]]])
                    for (const item of triplet) {
                        assert.equal(item.block, block)
                        assert.equal(item.index, (block + offset) % 12)
                        assert.equal(item.word, material.groups[item.category][item.index])
                        assert.equal(ewmTargets(material)[item.basePosition - 1], item.word)
                    }
                }
                list.forEach((item, index) => assert.equal(item.position, index + 1))
            }
        }
    }
})

test("over the twelve offsets every word reaches every triplet once; the perms of a seed are fixed", () => {
    const perms = drawBlockPerms(7)
    assert.deepEqual(drawBlockPerms(7), perms)
    assert.equal(perms.length, 12)
    assert.ok(perms.every((perm) => Number.isInteger(perm) && perm >= 0 && perm <= 5))
    const seen = new Map<string, Set<number>>()
    for (let offset = 0; offset < 12; offset++) {
        for (const item of buildEwmList(EWM_MATERIALS.de, offset, perms)) {
            const blocks = seen.get(item.word) ?? new Set<number>()
            blocks.add(item.block)
            seen.set(item.word, blocks)
        }
    }
    assert.equal(seen.size, 36)
    for (const [word, blocks] of seen) assert.equal(blocks.size, 12, word)
    // within a triplet every group reaches every place over the six permutations
    for (const category of EWM_CATEGORIES) assert.deepEqual(new Set(EWM_PERMUTATIONS.map((order) => order.indexOf(category))), new Set([0, 1, 2]))
    assert.equal(formatBlockPerms([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), "0|1|2|3|4|5|0|1|2|3|4|5")
    assert.deepEqual(parseBlockPerms("0|1|2|3|4|5|0|1|2|3|4|5"), [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5])
    assert.equal(parseBlockPerms("0|1|2"), null)
    assert.equal(parseBlockPerms("0|1|2|3|4|5|0|1|2|3|4|6"), null)
})

test("the assignment: the server hands out the twelve offsets in balanced blocks; the summary key is the factor key", () => {
    const design = getAssignmentDesign(getTaskDefinition(TASK), {})
    assert.ok(design)
    assert.deepEqual(design?.counterbalance?.map((factor) => factor.key), ["offset"])
    assert.deepEqual([...(design?.counterbalance?.[0].levels ?? [])], [...EWM_OFFSETS])
    const state = createAssignmentState(design!)
    for (let index = 0; index < 12; index++) allocateAssignment(design!, state, `client-${index}`, seededRandom(index + 1))
    assert.deepEqual(Object.values(countLevels(state, design!.counterbalance![0])), Array(12).fill(1))
    // the server's level, else a draw
    assert.equal(ewmOffsetFrom({ offset: "7" }), 7)
    assert.equal(ewmOffsetFrom({ offset: "12" }, () => 0.5), 6)
    assert.equal(ewmOffsetFrom(undefined, () => 0.99), 11)
    assert.equal(summaryOf(run({ offset: 9 })).offset, "9")
})

test("the schedules: 1-s fixation and 36 x (1,200 + 300) ms on one schedule; the practice two words without a fixation", () => {
    const main = ewmStudySchedule(EWM_STRUCTURE.STUDY_WORDS, EWM_TIMING.FIXATION_MS)
    assert.equal(main[0].step, "fixation")
    assert.equal(main.filter((event) => event.step === "word").length, 36)
    assert.equal(main[main.length - 1].at, 1000 + 36 * 1500)
    assert.equal(main.find((event) => event.step === "word" && event.index === 35)?.at, 1000 + 35 * 1500)
    assert.equal(wordsShownAt(main, 0), 0)
    assert.equal(wordsShownAt(main, 1), 1)
    // a late timer: from the fixation (0) straight to word 1's blank (2) left
    // word 1 unseen; from word 1 (1) to word 2 (3) skipped only a blank
    assert.equal(wordsSkippedBetween(main, 0, 1), 0)
    assert.equal(wordsSkippedBetween(main, 0, 2), 1)
    assert.equal(wordsSkippedBetween(main, 1, 3), 0)
    assert.equal(wordsSkippedBetween(main, 1, 5), 1)
    assert.equal(wordsSkippedBetween(main, 70, 73), 1)
    assert.equal(main[73].step, "end")
    const practice = ewmStudySchedule(EWM_STRUCTURE.PRACTICE_WORDS, 0)
    assert.equal(practice[0].step, "word")
    assert.equal(practice[practice.length - 1].at, 3000)
    assert.equal(EWM_WORD_PX, 32)
})

test("the even/odd task: F / left is even, J / right is odd", () => {
    assert.equal(sideForKey({ key: "f" }), "left")
    assert.equal(sideForKey({ key: "J", code: "KeyJ" }), "right")
    assert.equal(sideForKey({ key: "x" }), null)
    assert.equal(parityOfSide("left"), "even")
    assert.equal(parityOfSide("right"), "odd")
    assert.equal(parityOfDigit(8), "even")
    assert.equal(parityOfDigit(3), "odd")
    const summary = summaryOf(run({ parity: ["even", "even", null, "odd", "even", "odd", "even", "odd", "odd", "even"] }))
    assert.equal(summary.parityAnswered, 9)
    // 8 3 6 1 4 9 2 7 5 6: wrong at the second digit only
    assert.equal(summary.parityCorrect, 8)
})

// --- typed text ---------------------------------------------------------------------------------

test("typed text: a comma, a semicolon or a line break separate entries; an inner space never splits", () => {
    assert.deepEqual(splitEntryText("Hammer,Zange"), ["Hammer", "Zange"])
    assert.deepEqual(splitEntryText("Säge; Bohrer"), ["Säge", "Bohrer"])
    assert.deepEqual(splitEntryText("Feile\nHobel\r\nNagel"), ["Feile", "Hobel", "Nagel"])
    assert.deepEqual(splitEntryText("Schraub stock"), ["Schraub stock"])
    assert.deepEqual(splitEntryText(" , ;"), [])
    assert.equal(pastedText("Säge\nBohrer"), "Säge, Bohrer")
    assert.equal(pastedText("Säge\r\n\r\nBohrer\n"), "Säge, Bohrer")
    // the shared rule for one entry
    assert.equal(checkEntry("Schraub stock", []).ok, false)
    assert.deepEqual(checkEntry("angst", [normalizeEntry("Angst")]), { ok: false, problem: "duplicate" })
})

// --- scoring and the summary ---------------------------------------------------------------------

test("the specification's example: 6 negative, 3 tool and 4 mixed words give 50 %, 25 % and 33.3 %, the main contrast +25 points; Angst twice counts once", () => {
    const typed = [...recalledWords("de", { neg: 6, tool: 3, mixed: 4 }), "Angst"]
    const summary = summaryOf(run({ typed, repetitions: 1 }))
    assert.equal(summary.negRecalled, 6)
    assert.equal(summary.toolRecalled, 3)
    assert.equal(summary.mixedRecalled, 4)
    assert.equal(summary.negPct, 50)
    assert.equal(summary.toolPct, 25)
    assert.equal(summary.mixedPct, 33.33)
    assert.equal(summary.diffNegTool, 25)
    assert.equal(summary.diffNegMixed, 16.67)
    assert.equal(summary.diffToolMixed, -8.33)
    assert.equal(summary.repetitions, 1)
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(ewmPercent(4), 33.33)
    assert.equal(ewmPoints(3, 4), -8.33)
})

test("the normalisation: Saege counts as Säge, case and outer punctuation are ignored; practice words and unknown entries never raise a group", () => {
    const summary = summaryOf(run({ typed: ["Saege", "hammer.", "SCHRAUBSTOCK", "Schachtel", "Blume", "Muetter"] }))
    assert.equal(summary.toolRecalled, 3)
    assert.equal(summary.negRecalled, 0)
    assert.equal(summary.mixedRecalled, 0)
    assert.equal(summary.practiceWordEntries, 1)
    assert.equal(summary.unknownEntries, 2)
    assert.equal(summary.entryCount, 6)
    const entries = decodeEwmEntries(summary.entries)
    assert.deepEqual(entries.map((entry) => entry.kind), ["hit", "hit", "hit", "intrusion", "unknown", "unknown"])
    assert.deepEqual(entries.slice(0, 3).map((entry) => entry.position), [basePositionOf("tool", 2), basePositionOf("tool", 0), basePositionOf("tool", 11)])
    // no typed text anywhere in the summary
    const text = JSON.stringify(summary)
    for (const word of ["Blume", "blume", "Muetter", "muetter", "Schachtel", "schachtel"]) assert.ok(!text.includes(word), word)
    const hits = parseHits(summary.hitsBase as string)
    assert.equal(hits.length, 36)
    assert.equal(hits.filter(Boolean).length, 3)
    assert.equal(ewmItemId(basePositionOf("tool", 2)), "T3")
})

test("an English run scores against the English pool", () => {
    const typed = recalledWords("en", { neg: 2, tool: 5, mixed: 1 })
    const summary = summaryOf(run({ language: "en", typed: [...typed, "Gefahr"] }))
    assert.equal(summary.language, "en")
    assert.equal(summary.materialVersion, "ewm-en-own-v1")
    assert.deepEqual([summary.negRecalled, summary.toolRecalled, summary.mixedRecalled], [2, 5, 1])
    assert.equal(summary.unknownEntries, 1)
})

test("a confirmed empty recall is 0 % and valid; an early finish stays valid and flagged", () => {
    const empty = summaryOf(run({ typed: [] }))
    assert.deepEqual([empty.negPct, empty.toolPct, empty.mixedPct, empty.diffNegTool], [0, 0, 0, 0])
    assert.equal(empty.complete, true)
    assert.equal(empty.entryCount, 0)
    assert.equal(empty.entries, "")
    assert.ok(isEwmComparable(empty))
    const early = summaryOf(run({ typed: ["Angst"], recallMs: 47321, endedEarly: true }))
    assert.equal(early.recallEndedEarly, true)
    assert.equal(early.recallMs, 47321)
    assert.equal(early.recallConfirmed, true)
    assert.equal(early.complete, true)
})

test("ended, skipped, interrupted and repeated runs: missing values or out of the class figures, never excluded for the result", () => {
    const aborted = summaryOf(run({ recall: false, end: { aborted: true, abortPhase: "digits" } }))
    assert.equal(aborted.aborted, true)
    assert.equal(aborted.abortPhase, "digits")
    assert.deepEqual([aborted.negPct, aborted.diffNegTool, aborted.hitsBase, aborted.entries], [null, null, null, null])
    assert.equal(aborted.complete, false)
    assert.equal(aborted.recallConfirmed, false)
    // ended after an interruption: only ended, no interruption (no interrupted held line)
    const endedFromDialog = summaryOf(run({ recall: false, end: { aborted: true, abortPhase: "digitsInterrupted", studyInterrupted: true, interruptPhase: "digits", interruptReason: "hidden" } }))
    assert.equal(endedFromDialog.studyInterrupted, false)
    assert.equal(endedFromDialog.interruptPhase, null)
    assert.equal(endedFromDialog.qualityExclude, false)
    // an end confirmed during the recall: the recall record is never written, so no values either
    const skipped = summaryOf(run({ recall: false, end: { skipped: true, studyComplete: false, wordsShown: 0 } }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.negPct, null)
    assert.equal(skipped.qualityExclude, false)
    const list = summaryOf(run({ typed: recalledWords("de", { neg: 2, tool: 2, mixed: 2 }), end: { studyComplete: false, studyInterrupted: true, interruptPhase: "list", interruptReason: "hidden", wordsShown: 14 } }))
    assert.equal(list.negPct, 16.67)
    assert.equal(list.complete, false)
    assert.equal(list.qualityExclude, true)
    assert.equal(list.wordsShown, 14)
    assert.equal(isEwmComparable(list), false)
    const digits = summaryOf(run({ typed: ["Angst"], end: { studyInterrupted: true, interruptPhase: "digits", interruptReason: "timing" } }))
    assert.equal(digits.studyComplete, false)
    assert.equal(digits.interruptPhase, "digits")
    assert.equal(digits.interruptReason, "timing")
    assert.equal(digits.qualityExclude, true)
    const repeat = summaryOf(run({ typed: ["Angst"], end: { repeat: true } }))
    assert.equal(repeat.complete, true)
    assert.equal(repeat.qualityExclude, true)
    // the headline reads only complete runs that are not left out
    const definition = getTaskDefinition(TASK)!
    assert.equal(definition.distribution.getValue(repeat), null)
    assert.equal(definition.distribution.getValue(list), null)
    assert.equal(definition.distribution.getValue(summaryOf(run({ typed: ["Angst", "Hammer", "Zange"] }))), -8.33)
})

test("\"End task\" opened and continued only holds the list or the digits: the run stays complete and in the comparison, counted in endPauses", () => {
    const held = summaryOf(run({ typed: recalledWords("de", { neg: 3, tool: 2, mixed: 1 }), end: { endPauses: 2 } }))
    assert.equal(held.endPauses, 2)
    assert.equal(held.complete, true)
    assert.equal(held.studyInterrupted, false)
    assert.equal(held.qualityExclude, false)
    assert.ok(isEwmComparable(held))
    assert.equal(summaryOf(run({ typed: ["Angst"] })).endPauses, 0)
    // a summary without the key (or with nonsense) counts 0
    assert.equal(summaryOf(run({ typed: ["Angst"], end: { endPauses: Number.NaN } })).endPauses, 0)
    const presenter = buildInstructorPresenterData(TASK, [held, person({ neg: 1, tool: 1, mixed: 1 })]) as InstructorPresenterSnapshot
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(methods.endPauses, 1)
    assert.equal(methods.validPersons, 2)
    assert.equal(methods.digitsInterrupted, 0)
    assert.equal(presenter.hero.metric?.count, 2)
})

test("the practice recall is never a scored trial: a complete run counts its ten digits", () => {
    const records = run({ typed: ["Angst"] })
    const practice = records.find((record) => record.kind === "practice")
    assert.equal(practice && "isPractice" in practice ? practice.isPractice : undefined, true)
    assert.equal(countCompletedTrials(records), 10)
    const simulated = simulateEwmRecords(seededRandom(8), { language: "en", offset: 4, seed: 99 })
    assert.equal(countCompletedTrials(simulated), 10)
})

test("the mixed-language warning needs comparable runs in both pools; the panel lists the languages of runs that reached the list", () => {
    const german = [person({ neg: 4, tool: 3, mixed: 2 }), person({ neg: 2, tool: 5, mixed: 3 })]
    // a skipped English run and an English run ended in the practice: no English word was seen
    const skippedEn = summaryOf(run({ language: "en", recall: false, end: { skipped: true, studyComplete: false, wordsShown: 0 } }))
    const endedEn = summaryOf(run({ language: "en", recall: false, end: { aborted: true, abortPhase: "practice", studyComplete: false, wordsShown: 0 } }))
    const quiet = buildInstructorPresenterData(TASK, [...german, skippedEn, endedEn]) as InstructorPresenterSnapshot
    assert.deepEqual(quiet.methods?.warnings, [])
    assert.deepEqual(quiet.panelData, { languages: ["de"] })
    // the methods still count the English runs as received
    assert.equal(quiet.methods?.rows.find((row) => row.id === "runsEn")?.amount, 2)
    // an English run ended during the recall saw the list: its words go to the panel, not to the figures
    const endedInRecall = summaryOf(run({ language: "en", recall: false, end: { aborted: true, abortPhase: "recall" } }))
    const panelOnly = buildInstructorPresenterData(TASK, [...german, endedInRecall]) as InstructorPresenterSnapshot
    assert.deepEqual(panelOnly.panelData, { languages: ["de", "en"] })
    assert.deepEqual(panelOnly.methods?.warnings, [])
    // a comparable English run: the figures pool both pools
    const mixed = buildInstructorPresenterData(TASK, [...german, person({ neg: 1, tool: 2, mixed: 3 }, { language: "en" })]) as InstructorPresenterSnapshot
    assert.deepEqual(mixed.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.deepEqual(mixed.panelData, { languages: ["de", "en"] })
})

test("the summary limits: at most 50 keys, every string at most 400 characters, the request under 16 KB, accepted by the ingest", () => {
    const summary = summaryOf(run({ typed: recalledWords("de", { neg: 12, tool: 12, mixed: 12 }) }))
    // the worst case: 40 entries at their widest, every hit
    const worst: Record<string, unknown> = { ...summary }
    worst.entries = Array.from({ length: 40 }, () => "h36@89.9").join("|")
    worst.blockPerms = Array(12).fill("5").join("|")
    for (const candidate of [summary, worst]) {
        assert.ok(Object.keys(candidate).length <= 50, `${Object.keys(candidate).length} keys`)
        for (const [key, value] of Object.entries(candidate)) {
            if (typeof value === "string") assert.ok(value.length <= 400, `${key} ${value.length}`)
            assert.ok(value === null || typeof value !== "object", key)
        }
        const event: SummaryEvent = {
            version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: candidate,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 36, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
        }
        assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
        assert.ok(parseSummaryEvent(event).ok)
    }
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // a spreadsheet never reads a code as a number
    for (const key of ["hitsBase", "blockPerms", "entries"]) assert.ok(!/^\d+$/.test(String(summary[key])), key)
})

// --- the order seed per tab -----------------------------------------------------------------------

class MemoryStore implements EwmRunStore {
    private items = new Map<string, string>()
    get length() { return this.items.size }
    key(index: number) { return [...this.items.keys()][index] ?? null }
    getItem(key: string) { return this.items.get(key) ?? null }
    setItem(key: string, value: string) { this.items.set(key, value) }
    removeItem(key: string) { this.items.delete(key) }
}

test("the order seed is kept per session run in the tab, and drawn afresh on /try", () => {
    const store = new MemoryStore()
    store.setItem(`${EWM_RUN_STORAGE_PREFIX}session:OLD:-`, JSON.stringify({ seed: 5 }))
    const key = ewmRunStorageKey({ kind: "session", sessionCode: "ABCD", runId: "r1" })
    assert.equal(key, `${EWM_RUN_STORAGE_PREFIX}session:ABCD:r1`)
    assert.equal(ewmRunStorageKey({ kind: "session", sessionCode: "ABCD", runId: "r1", testLane: true }), `${EWM_RUN_STORAGE_PREFIX}session:ABCD:r1:test`)
    const first = ewmLoadSeed(store, key, () => 4242)
    assert.equal(first, 4242)
    assert.equal(ewmLoadSeed(store, key, () => 1), 4242)
    assert.equal(store.getItem(`${EWM_RUN_STORAGE_PREFIX}session:OLD:-`), null)
    assert.equal(ewmRunStorageKey({ kind: "try" }), null)
    assert.equal(ewmLoadSeed(store, null, () => 77), 77)
    // a blocked store: the seed lives in memory only
    const blocked: EwmRunStore = { length: 0, key: () => null, getItem: () => { throw new Error("blocked") }, setItem: () => { throw new Error("blocked") }, removeItem: () => undefined }
    assert.equal(ewmLoadSeed(blocked, key, () => 9), 9)
})

// --- the class view -----------------------------------------------------------------------------

const person = (counts: { neg: number; tool: number; mixed: number }, options: RunOptions = {}) => summaryOf(run({ ...options, typed: recalledWords(options.language ?? "de", counts) }))

test("the presenter: the headline negative minus tools, three bars of the same persons with individual lines, three paired measures with the same n", () => {
    const people = [
        person({ neg: 6, tool: 3, mixed: 4 }),
        person({ neg: 4, tool: 6, mixed: 4 }),
        person({ neg: 5, tool: 5, mixed: 2 }),
        person({ neg: 0, tool: 0, mixed: 0 }),
        person({ neg: 8, tool: 4, mixed: 6 }, { endedEarly: true, recallMs: 50000 }),
        person({ neg: 3, tool: 7, mixed: 3 }, { language: "en" })
    ]
    const presenter = buildInstructorPresenterData(TASK, people) as InstructorPresenterSnapshot
    assert.ok(presenter)
    const diffs = people.map((summary) => summary.diffNegTool as number)
    assert.equal(presenter.hero.metric?.count, 6)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - mean(diffs)) < 1e-9)
    assert.ok((presenter.hero.metric?.ciLow ?? 0) >= -100 && (presenter.hero.metric?.ciHigh ?? 0) <= 100)
    assert.equal(presenter.plot?.bars, true)
    assert.equal(presenter.plot?.domain, "percent")
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["neg", "tool", "mixed"])
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [6, 6, 6])
    assert.ok(Math.abs((presenter.plot?.series[1].metric?.mean ?? 0) - mean(people.map((summary) => summary.toolPct as number))) < 1e-9)
    assert.equal(presenter.plot?.individuals?.length, 6)
    assert.equal(presenter.pairedMeasures?.emphasis, "first")
    assert.equal(presenter.pairedMeasures?.followLayout, "stack")
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.id), ["negTool", "negMixed", "toolMixed"])
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.metric?.count), [6, 6, 6])
    assert.ok(Math.abs((presenter.pairedMeasures?.measures[2].metric?.mean ?? 0) - mean(people.map((summary) => summary.diffToolMixed as number))) < 1e-9)
    assert.equal(presenter.afterRevealNoteKey, "pages.instructorSession.results.presenter.afterRevealNotes.emotional_word_memory")
    assert.equal(presenter.smallGroup, undefined)
    // the second line: unknown entries, repetitions, early finishes
    const annotation = presenter.annotations?.find((entry) => entry.id === "entries")
    assert.deepEqual(annotation?.params, { intrusions: 0, repetitions: 0, early: 1, earlySeconds: 50 })
    // the words one by one: the share of the class per word, per pool
    const overview = presenter.itemOverview
    assert.equal(overview?.rows.length, 72)
    assert.equal(overview?.count, 6)
    const gefahr = overview?.rows.find((row) => row.id === "de-N1")
    assert.equal(gefahr?.label, "Gefahr")
    assert.equal(gefahr?.cells[0]?.count, 5)
    assert.equal(gefahr?.cells[0]?.mean, 80)
    assert.equal(overview?.rows.find((row) => row.id === "en-T7")?.cells[0]?.mean, 100)
    assert.equal(overview?.rows.find((row) => row.id === "en-N4")?.cells[0]?.mean, 0)
    // the methods: runs per language and the warning for a mixed session
    const methods = presenter.methods?.rows ?? []
    assert.equal(methods.find((row) => row.id === "runsDe")?.amount, 5)
    assert.equal(methods.find((row) => row.id === "runsEn")?.amount, 1)
    assert.equal(methods.find((row) => row.id === "emptyRecalls")?.amount, 1)
    assert.equal(methods.find((row) => row.id === "endedEarly")?.amount, 1)
    assert.equal(methods.find((row) => row.id === "earlyMs")?.amount, 50000)
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.deepEqual(presenter.panelData, { languages: ["de", "en"] })
    // the publication keeps class values only: no individual lines, no panel data
    const stripped = stripPresenterIndividuals(presenter) as InstructorPresenterSnapshot
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.panelData, undefined)
})

test("the presenter's empty, single and small states, the reasons and the methods counts", () => {
    const none = buildInstructorPresenterData(TASK, [summaryOf(run({ recall: false, end: { skipped: true } }))]) as InstructorPresenterSnapshot
    assert.equal(none.emptyKey, "pages.instructorSession.results.presenter.emptyStates.emotional_word_memory")
    assert.deepEqual(none.mainResult?.reasons?.filter((reason) => reason.count > 0).map((reason) => reason.id), ["skipped"])
    const interrupted = summaryOf(run({ typed: ["Angst"], end: { studyComplete: false, studyInterrupted: true, interruptPhase: "list", interruptReason: "hidden", wordsShown: 3 } }))
    const repeat = summaryOf(run({ typed: ["Angst"], end: { repeat: true } }))
    const allExcluded = buildInstructorPresenterData(TASK, [], undefined, [interrupted, repeat]) as InstructorPresenterSnapshot
    assert.equal(allExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.emotional_word_memory")
    const one = buildInstructorPresenterData(TASK, [person({ neg: 2, tool: 1, mixed: 1 })], undefined, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.hero.metric?.count, 1)
    // a single observation: no interval (the metric collapses to the value)
    assert.equal(one.hero.metric?.ciLow, one.hero.metric?.ciHigh)
    const three = buildInstructorPresenterData(TASK, [person({ neg: 2, tool: 1, mixed: 1 }), person({ neg: 1, tool: 1, mixed: 1 }), summaryOf(run({ recall: false, end: { aborted: true, abortPhase: "recall" } }))], undefined, [interrupted, repeat]) as InstructorPresenterSnapshot
    assert.equal(three.smallGroup, true)
    assert.equal(three.mainResult?.notInMain, 1)
    const reasons = Object.fromEntries((three.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.equal(reasons.aborted, 1)
    const methods = Object.fromEntries((three.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(methods.validPersons, 2)
    assert.equal(methods.listInterrupted, 1)
    assert.equal(methods.repeats, 1)
    assert.equal(methods.aborted, 1)
    assert.equal(methods.parityAnswered, 10)
    assert.deepEqual(three.methods?.warnings, [])
    assert.deepEqual(three.panelData, { languages: ["de"] })
    assert.deepEqual(ewmLanguagesOf([]), [])
    assert.deepEqual(emotionalWordMemoryAnnotations([]), [])
})

test("every label key of the presenter and the panel's key exist in both languages", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "emotionalWordMemoryPresenter.ts"), "utf8")
    const keys = [...source.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => `pages.instructorSession.results.presenter.labels.${match[1]}`)
    assert.ok(keys.length > 30)
    const full = [
        ...keys,
        "pages.instructorSession.results.presenter.axes.ewmRecalled",
        "pages.instructorSession.results.presenter.emptyStates.emotional_word_memory",
        "pages.instructorSession.results.presenter.afterRevealNotes.emotional_word_memory",
        "pages.instructorSession.results.presenter.annotations.emotional_word_memory_entries",
        "pages.instructorSession.results.presenter.itemOverviewDescriptions.emotional_word_memory",
        "pages.instructorSession.results.presenter.methodsDescriptions.emotional_word_memory",
        "pages.instructorSession.results.presenter.methodsWarnings.emotional_word_memory_mixedLanguages",
        "pages.instructorSession.projector.taskPanel.emotional_word_memory",
        "pages.instructorSession.design.emotional_word_memory.factors.offset",
        "pages.instructorSession.design.emotional_word_memory.factorNames.offset",
        "pages.result.resultCard.heldEmotionalWordMemoryInterrupted",
        "pages.result.classComparison.taskCaptions.emotional_word_memory"
    ]
    for (const key of full) {
        assert.equal(typeof lookup(en, key), "string", `en ${key}`)
        assert.equal(typeof lookup(de, key), "string", `de ${key}`)
    }
    // the specification's sentences, verbatim (lower-case du)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.emotional_word_memory"), "Noch keine abgeschlossenen Wortabrufe.")
    assert.match(String(lookup(de, "pages.instructorSession.results.presenter.afterRevealNotes.emotional_word_memory")), /^Ein Unterschied kann mit emotionalem Inhalt, Zusammengehörigkeit, Bekanntheit oder Eigenschaften einzelner Wörter zusammenhängen\. Die Werkzeuggruppe bietet einen thematisch zusammenhängenden neutralen Vergleich\. Die Wörter dieser Lehrfassung wurden dafür noch nicht normiert\./)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.labels.ewmNegMinusMixed"), "Beschreibender Vergleich: Negativ − gemischt")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.labels.ewmToolMinusMixed"), "Beschreibender Vergleich: Werkzeug − gemischt")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.axes.ewmRecalled"), "Erinnerte Wörter (%)")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.emotional_word_memory"), "Wortgruppen zeigen")
    // the presenter's plot is valid for the overlay validator of every task
    assert.ok(getPresenterDefinition(TASK))
})

test("the word values per pool: only complete runs of a known language, 100 recalled and 0 not", () => {
    const summary = person({ neg: 1, tool: 0, mixed: 0 })
    const values = ewmWordValues(summary)
    assert.equal(values.length, 36)
    assert.deepEqual(values[0], { itemId: "de-N1", columnId: "recalled", value: 100 })
    assert.deepEqual(values[12], { itemId: "de-T1", columnId: "recalled", value: 0 })
    assert.deepEqual(ewmWordValues({ ...summary, complete: false }), [])
    assert.deepEqual(ewmWordValues({ ...summary, language: "fr" }), [])
})

// --- the simulated class ---------------------------------------------------------------------------

test("a simulated class: fresh complete runs of the assigned offset and the seed's language, consistent counts, shares, differences and hit strings", () => {
    const seed = summaryOf(run({ language: "en", recall: false, end: { skipped: true } }))
    const random = seededRandom(31)
    for (let index = 0; index < 60; index++) {
        const offset = String(index % 12)
        const event = buildSimulatedSummaryEvent({
            version: "1.0", sessionCode: "SIMU", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: "1.0", summary: seed,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 0, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
        }, { rng: random, assignment: { offset }, deviceClass: index % 2 === 0 ? "phone" : "laptop" })
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.offset, offset)
        assert.equal(summary.language, "en")
        assert.equal(summary.complete, true)
        assert.equal(summary.qualityExclude, false)
        const hits = parseHits(summary.hitsBase as string)
        const counts = EWM_CATEGORIES.map((_, group) => hits.slice(group * 12, group * 12 + 12).filter(Boolean).length)
        assert.deepEqual(counts, [summary.negRecalled, summary.toolRecalled, summary.mixedRecalled])
        assert.equal(summary.negPct, ewmPercent(counts[0]))
        assert.equal(summary.diffNegTool, ewmPoints(counts[0], counts[1]))
        assert.equal(summary.diffToolMixed, ewmPoints(counts[1], counts[2]))
        const entries = decodeEwmEntries(summary.entries)
        assert.equal(entries.filter((entry) => entry.kind === "hit").length, counts.reduce((total, value) => total + value, 0))
        assert.equal(entries.length, summary.entryCount)
        assert.ok(Object.keys(summary).length <= 50)
    }
    // the reconciler alone: the language follows the seed run (German without one)
    const fromGerman = reconcileSimulatedEmotionalWordMemorySummary({ offset: "3" }, {}, seededRandom(4))
    assert.equal(fromGerman.language, "de")
    assert.equal(fromGerman.offset, "3")
    const records = simulateEwmRecords(seededRandom(5), { language: "de", offset: 2, seed: drawSeed(seededRandom(6)) })
    assert.equal(records.filter((record) => record.kind === "parity").length, 10)
})

// --- the task, the catalogue, the duration --------------------------------------------------------

test("the task: experimental, the owner's names, held until the reveal, closes at the reveal, observed in the rankings, the content note", () => {
    const definition = getTaskDefinition(TASK)!
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Remembering a word list")
    assert.equal(definition.instructorName, "Emotional word memory and semantic relatedness")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.equal(lookup(de, "tasks.meta.emotional_word_memory.contentNote"), "Einige Wörter beziehen sich auf Gefahr oder unangenehme Gefühle. Du kannst diese Aufgabe überspringen oder jederzeit beenden.")
    assert.equal(lookup(de, "tasks.meta.emotional_word_memory.displayName"), "Eine Wortliste merken")
    assert.equal(taskLibraryInfo[TASK].categoryId, "emotion_attention")
    assert.equal(lookup(de, "tasks.library.emotional_word_memory.teachingNote"), "Emotionalität und inhaltliche Zusammengehörigkeit können gemeinsam wirken. Prüfe deshalb auch den Vergleich der beiden neutralen Wortgruppen. Diese kurze Fassung untersucht unmittelbares Erinnern.")
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "emotional_memory")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.18.8")
    assert.equal(wish?.taskName, TASK)
    assert.ok(TASK in taskDefinitions)
})

test("the duration: the model follows the runner's timing; the catalogue shows the specification's 3-5 min", () => {
    // the timed parts plus the two screens (6 s and 10 s)
    assert.equal(ewmTimedMs(), 191500)
    assert.equal(estimateTaskDurationMs(TASK), ewmTimedMs() + 6000 + 10000)
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), ewmTimedMs() + 6000 + 10000)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 3, max: 5 })
    assert.equal(EWM_TIMING.WORD_MS + EWM_TIMING.BLANK_MS, 1500)
    assert.equal(EWM_TIMING.DIGIT_MS * EWM_STRUCTURE.PARITY_DIGITS.length, 30000)
})

test("the German runner texts: the specification's sentences (lower-case du), no breakable number and unit", () => {
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions").exact
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    const summary = getRuntimeReplacementTable("de", TASK, "summary").exact
    assert.equal(instructions["You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you."], "Gleich siehst du einzelne Wörter. Versuche, sie dir zu merken. Nach einer kurzen Zwischenaufgabe gibst du alle Wörter ein, an die du dich noch erinnerst. Die Reihenfolge ist frei.")
    assert.equal(runner["Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time."], "Einige Wörter beziehen sich auf Gefahr oder unangenehme Gefühle. Du kannst diese Aufgabe überspringen oder jederzeit beenden.")
    assert.equal(runner["Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up."], "Gib jeweils ein Wort ein und bestätige es mit Enter oder ‚Hinzufügen‘. Du kannst Einträge bis zum Ende der Zeit entfernen oder korrigieren.")
    assert.equal(runner["The word list was interrupted; this recall is not part of the class comparison."], "Die Wortliste wurde unterbrochen; dieser Abruf geht nicht in den Klassenvergleich ein.")
    assert.equal(runner["The recall follows; you will see your own result."], "Der Abruf folgt; du siehst dein eigenes Ergebnis.")
    assert.equal(summary["Neutral / tools"], "Neutral / Werkzeug")
    for (const table of [instructions, runner, summary]) {
        for (const [english, german] of Object.entries(table)) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
            assert.doesNotMatch(german, /\b(Sie|Ihr|Ihre|Ihnen)\b/, `formal address: ${german}`)
        }
    }
    const ownKeys = (messages: Record<string, unknown>) => [
        lookup(messages, "tasks.meta.emotional_word_memory.contentNote"),
        lookup(messages, "tasks.meta.emotional_word_memory.mobileTouchHint"),
        lookup(messages, "tasks.library.emotional_word_memory.studentAction"),
        lookup(messages, "tasks.library.emotional_word_memory.projectorOutput"),
        lookup(messages, "tasks.library.emotional_word_memory.lectureHallFit"),
        lookup(messages, "pages.result.classComparison.taskCaptions.emotional_word_memory"),
        lookup(messages, "pages.instructorSession.results.presenter.methodsDescriptions.emotional_word_memory"),
        lookup(messages, "pages.instructorSession.results.presenter.annotations.emotional_word_memory_entries"),
        lookup(messages, "pages.instructorSession.design.emotional_word_memory.factors.offset")
    ]
    for (const value of [...ownKeys(en), ...ownKeys(de)]) assert.doesNotMatch(String(value), BREAKABLE_UNIT, String(value))
})
