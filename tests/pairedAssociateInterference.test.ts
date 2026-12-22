import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countLevels, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import { CUED_DEFAULT_ARM_MS, CUED_FIELD_INITIAL, cuedFieldStep, scoreCuedAnswer, type CuedRecallHow } from "../src/lib/tasks/cuedRecallLogic"
import { checkEntry, normalizeEntry, withinOneEdit } from "../src/lib/tasks/freeRecallLogic"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import {
    buildPaiPlan,
    computePaiSummary,
    decodePaiStudyCodes,
    decodePaiTestCodes,
    formatPaiStudyCodes,
    formatPaiTestEntry,
    isPaiCode,
    isPaiComparable,
    paiAnswerKind,
    paiBlankDue,
    paiBlockOfCell,
    paiCellOfSet,
    paiCellOfUnit,
    paiCodeFromScorer,
    paiDirectionCounts,
    paiFirstPairDue,
    paiHasEntry,
    paiIsCorrect,
    paiIsNoAnswer,
    paiIsValid,
    paiKindCounts,
    paiListsKeepApart,
    paiNextPairDue,
    paiOtherListOfOverlap,
    paiOverallPercent,
    paiOverlapErrors,
    paiOwnExample,
    paiPracticeQuestions,
    paiPracticeShownWords,
    paiRotationFrom,
    paiScorerOptions,
    paiShownWords,
    paiStudyList,
    paiTestBlock,
    paiTimedStudyMs,
    paiTimingMarked,
    paiTimingMarks,
    paiTooFewValid,
    paiUnitsOfCell,
    PAI_ANSWER_KINDS,
    PAI_CELLS,
    PAI_CODES,
    PAI_ROLES,
    reconcileSimulatedPairedAssociateInterferenceSummary,
    simulatePaiRecords,
    simulatePaiStudyClock,
    type PaiAbortPhase,
    type PaiCell,
    type PaiCode,
    type PaiEndRecord,
    type PaiPairMark,
    type PaiQuestionRecord,
    type PaiRecord,
    type PaiScorerOptions
} from "../src/lib/tasks/pairedAssociateInterferenceLogic"
import { isPaiLanguage, PAI_MATERIALS, paiAllPairTexts, paiAllWords, paiLanguageOf, paiMaterialOf, paiPairText, paiSecondWords, paiUnit, type PaiLanguage } from "../src/lib/tasks/pairedAssociateInterferenceMaterials"
import { pairedAssociateInterferenceAnnotations } from "../src/lib/tasks/pairedAssociateInterferencePresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { getTaskDefinition, PAI_MATERIAL_VERSIONS, PAI_ROTATIONS, PAI_STAGE, PAI_STRUCTURE, PAI_TIMING, PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

const TASK = "paired_associate_interference"
const ROOT = process.cwd()
const en = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", "en.json"), "utf8"))
const de = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", "de.json"), "utf8"))
const lookup = (messages: Record<string, unknown>, key: string): unknown => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
// v0.22.0 (Batch 7, B2): the languages of the material registry (de, en today)
const LANGUAGES = materialLanguagesOf("paired_associate_interference") as PaiLanguage[]
const letters = (word: string) => Array.from(word.normalize("NFC")).length
const mean = (values: number[]) => values.reduce((total, value) => total + value, 0) / values.length

// --- a run as the runner records it ------------------------------------------------------------------

interface RunOptions {
    language?: PaiLanguage
    rotation?: number
    seed?: number
    // the code of every main question by cell (in test order within the cell); default "c"
    codes?: Partial<Record<PaiCell, PaiCode[]>>
    // rtMs of the answered questions
    rtMs?: number
    timedOut?: (cell: PaiCell, index: number) => boolean
    remainder?: (cell: PaiCell, index: number) => boolean
    practice?: PaiCode[]
    end?: Partial<PaiEndRecord>
    // how many main questions were recorded (an ended run)
    questions?: number
}

function run(options: RunOptions = {}): PaiRecord[] {
    const language = options.language ?? "de"
    const material = PAI_MATERIALS[language]
    const rotation = options.rotation ?? 0
    const seed = options.seed ?? 12345
    const plan = buildPaiPlan(rotation, seed)
    const records: PaiRecord[] = (options.practice ?? ["c", "c"]).map((code, index): PaiQuestionRecord => ({ kind: "question", isPractice: true, block: 0, position: index + 1, unit: 0, cell: null, code, rtMs: 3000, how: code === "n" ? "dontKnow" : "enter", timedOut: false, remainder: false }))
    const seen: Record<PaiCell, number> = { A: 0, B: 0, C: 0, D: 0 }
    const questions = [...paiTestBlock(plan, material, 1), ...paiTestBlock(plan, material, 2)].slice(0, options.questions ?? 20)
    for (const question of questions) {
        const cell = question.cell as PaiCell
        const index = seen[cell]++
        const code = options.codes?.[cell]?.[index] ?? "c"
        const timedOut = code === "t" || (options.timedOut?.(cell, index) ?? false)
        records.push({
            kind: "question",
            isPractice: false,
            block: question.block,
            position: question.position,
            unit: question.unit,
            cell,
            code,
            rtMs: code === "h" ? null : timedOut ? PAI_TIMING.ANSWER_LIMIT_MS : options.rtMs ?? 4200,
            how: code === "h" ? "hidden" : code === "n" ? "dontKnow" : timedOut ? "limit" : "enter",
            timedOut,
            remainder: options.remainder?.(cell, index) ?? false
        })
    }
    records.push({
        kind: "end",
        language,
        materialVersion: material.materialVersion,
        rotation,
        seed,
        list1: [...plan.list1],
        list2: [...plan.list2],
        marks: Array.from({ length: 30 }, (): PaiPairMark => ""),
        pairMs: Array.from({ length: 30 }, (_, index) => 4000 + (index % 3) * 8),
        onsetDriftMs: 6.4,
        listsComplete: true,
        testComplete: (options.questions ?? 20) === 20,
        studyInterrupted: false,
        interruptPhase: null,
        noticedRepeat: "yes",
        blurCount: 0,
        endPauses: 0,
        breakMs: 5400,
        durationMs: 351000,
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        ...options.end
    })
    return records
}

const summaryOf = (records: PaiRecord[]) => computePaiSummary(records) as unknown as Record<string, unknown>
// k right (c) of five per cell, the rest "n"
const cellsRight = (a: number, b: number, c: number, d: number): Partial<Record<PaiCell, PaiCode[]>> => {
    const row = (k: number): PaiCode[] => Array.from({ length: 5 }, (_, index) => (index < k ? "c" : "n"))
    return { A: row(a), B: row(b), C: row(c), D: row(d) }
}
const person = (a: number, b: number, c: number, d: number, options: RunOptions = {}) => summaryOf(run({ ...options, codes: cellsRight(a, b, c, d) }))

// --- the material --------------------------------------------------------------------------------------

test("the German pool is the specification's pai-de-1, verbatim, with its practice pairs", () => {
    const material = PAI_MATERIALS.de
    assert.equal(material.materialVersion, "pai-de-1")
    assert.deepEqual(material.units.map((unit) => [unit.cue, unit.w1, unit.w2]), [
        ["Zebra", "Schere", "Bagger"], ["Fuchs", "Waffel", "Sessel"], ["Ziege", "Brille", "Rakete"], ["Biber", "Pfanne", "Kreisel"], ["Frosch", "Schwamm", "Honig"],
        ["Kamel", "Schal", "Ampel"], ["Igel", "Fernrohr", "Stempel"], ["Dachs", "Ballon", "Gurke"], ["Pinguin", "Brezel", "Zitrone"], ["Delfin", "Hantel", "Tablett"],
        ["Pyramide", "Flasche", "Murmel"], ["Vulkan", "Laterne", "Magnet"], ["Oase", "Trichter", "Karton"], ["Kaktus", "Banane", "Zwiebel"], ["Tanne", "Pizza", "Fackel"],
        ["Ritter", "Kutsche", "Treppe"], ["Zauberer", "Globus", "Schaufel"], ["Matrose", "Teekanne", "Rucksack"], ["Zirkus", "Puppe", "Sanduhr"], ["Schnecke", "Paddel", "Weste"]
    ])
    assert.deepEqual(material.practice, [{ cue: "Wal", response: "Hocker" }, { cue: "Lama", response: "Kelle" }])
    assert.deepEqual(PAI_MATERIAL_VERSIONS, { de: "pai-de-1", en: "pai-en-1" })
    material.units.forEach((unit, index) => {
        assert.equal(unit.id, index + 1)
        assert.equal(unit.set, Math.floor(index / 5))
    })
})

test("the English pool is the specification's draft pai-en-1, verbatim", () => {
    const material = PAI_MATERIALS.en
    assert.equal(material.materialVersion, "pai-en-1")
    assert.deepEqual(material.units.map((unit) => [unit.cue, unit.w1, unit.w2]), [
        ["Zebra", "Scissors", "Pancake"], ["Beaver", "Waffle", "Sweater"], ["Goat", "Umbrella", "Rattle"], ["Eagle", "Saucepan", "Battery"], ["Turtle", "Crayon", "Mustard"],
        ["Camel", "Sponge", "Flute"], ["Hedgehog", "Suitcase", "Tomato"], ["Owl", "Balloon", "Cucumber"], ["Penguin", "Robot", "Muffin"], ["Dolphin", "Shovel", "Whistle"],
        ["Igloo", "Toaster", "Marble"], ["Volcano", "Lantern", "Magnet"], ["Windmill", "Feather", "Puzzle"], ["Cactus", "Pizza", "Onion"], ["Giraffe", "Banana", "Chimney"],
        ["Kangaroo", "Teacup", "Peanut"], ["Wizard", "Globe", "Hammock"], ["Sailor", "Puppet", "Doorbell"], ["Circus", "Hanger", "Tractor"], ["Snail", "Canoe", "Ribbon"]
    ])
    assert.deepEqual(material.practice, [{ cue: "Whale", response: "Mitten" }, { cue: "Llama", response: "Saucer" }])
})

test("both pools keep every material rule: 64 distinct words, lengths, initials, letters, no two words one edit apart", () => {
    const means: Record<PaiLanguage, [number, number]> = { de: [6.35, 6.3], en: [6.4, 6.5] }
    for (const language of LANGUAGES) {
        const material = PAI_MATERIALS[language]
        assert.equal(material.units.length, 20, language)
        assert.equal(material.practice.length, 2, language)
        const words = paiAllWords(material)
        assert.equal(words.length, 64)
        assert.equal(new Set(words.map(normalizeEntry)).size, 64, `${language}: 64 distinct words`)
        for (const word of words) {
            // an initial capital, plain letters: no umlaut, ß, hyphen or space
            assert.match(word, /^[A-Z][a-z]+$/, word)
            assert.ok(checkEntry(word, []).ok, word)
        }
        for (const unit of material.units) {
            assert.ok(letters(unit.cue) >= 3 && letters(unit.cue) <= 8, unit.cue)
            for (const word of [unit.w1, unit.w2]) assert.ok(letters(word) >= 5 && letters(word) <= 8, word)
            assert.ok(Math.abs(letters(unit.w1) - letters(unit.w2)) <= 2, `${unit.w1} / ${unit.w2}`)
            assert.equal(new Set([unit.cue[0], unit.w1[0], unit.w2[0]]).size, 3, `${unit.cue}: three initials`)
        }
        for (const pair of material.practice) {
            assert.ok(letters(pair.cue) >= 3 && letters(pair.cue) <= 8, pair.cue)
            assert.ok(letters(pair.response) >= 5 && letters(pair.response) <= 8, pair.response)
            assert.notEqual(pair.cue[0], pair.response[0])
        }
        // every target holds the typo pass (at least five letters)
        assert.ok(paiSecondWords(material).every((word) => letters(word) >= PAI_STRUCTURE.FUZZY_MIN_LENGTH))
        assert.equal(Number(mean(material.units.map((unit) => letters(unit.w1))).toFixed(2)), means[language][0])
        assert.equal(Number(mean(material.units.map((unit) => letters(unit.w2))).toFixed(2)), means[language][1])
        const normalized = words.map(normalizeEntry)
        for (let first = 0; first < normalized.length; first++) {
            for (let second = first + 1; second < normalized.length; second++) {
                assert.ok(!withinOneEdit(normalized[first], normalized[second]), `${language}: ${words[first]} – ${words[second]}`)
            }
        }
    }
})

test("no word of either pool and no pair string is a runtime-copy key, and the German interface leaves every one as it is", () => {
    const keys = new Set<string>()
    for (const [taskName] of Object.entries(TASK_RUNTIME_COPY_DE)) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
            for (const [key] of table.substringEntries) keys.add(key)
        }
    }
    for (const language of LANGUAGES) {
        for (const text of [...paiAllWords(PAI_MATERIALS[language]), ...paiAllPairTexts(PAI_MATERIALS[language])]) {
            assert.ok(!keys.has(text), `${text} is a runtime-copy key`)
        }
    }
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const language of LANGUAGES) {
            for (const text of [...paiAllWords(PAI_MATERIALS[language]), ...paiAllPairTexts(PAI_MATERIALS[language])]) {
                assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
            }
        }
    }
    assert.equal(paiPairText("Zebra", "Schere"), "Zebra – Schere")
})

// the source without // and /* */ comments (a crude stripper, as the specification asks)
function withoutComments(source: string): string {
    return source.replace(/\/\*[\s\S]*?\*\//g, " ").split(/\r?\n/).map((line) => line.replace(/(^|[^:])\/\/.*$/, "$1")).join("\n")
}

test("no pool word stands as a whole word in another task file of src/lib/tasks (comments left out)", () => {
    const own = new Set(["pairedAssociateInterferenceMaterials.ts", "pairedAssociateInterferenceLogic.ts", "pairedAssociateInterferencePresenter.ts", "paired_associate_interference.tsx"])
    const directory = path.join(ROOT, "src", "lib", "tasks")
    const files = fs.readdirSync(directory).filter((name) => /\.(ts|tsx)$/.test(name) && !own.has(name))
    assert.ok(files.length > 100, `${files.length} files`)
    const words = [...new Set(LANGUAGES.flatMap((language) => paiAllWords(PAI_MATERIALS[language])))]
    const found: string[] = []
    for (const name of files) {
        const text = withoutComments(fs.readFileSync(path.join(directory, name), "utf8"))
        for (const word of words) {
            if (new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, "iu").test(text)) found.push(`${word} in ${name}`)
        }
    }
    assert.deepEqual(found, [])
})

test("the device's language decides the pool: German devices German, every other locale English", () => {
    assert.equal(paiLanguageOf("de"), "de")
    assert.equal(paiLanguageOf("de-CH"), "de")
    assert.equal(paiLanguageOf("en"), "en")
    assert.equal(paiLanguageOf("fr"), "en")
    assert.equal(paiLanguageOf(undefined), "en")
    assert.equal(paiMaterialOf("en").language, "en")
    assert.equal(paiMaterialOf("xx").language, "de")
    assert.ok(isPaiLanguage("de") && !isPaiLanguage("fr"))
    assert.equal(paiUnit(PAI_MATERIALS.en, 7).cue, "Hedgehog")
    assert.throws(() => paiUnit(PAI_MATERIALS.de, 21))
    assert.equal(PAI_STAGE.WORD_PX, 28)
    assert.equal(PAI_STAGE.INPUT_FONT_PX, 20)
})

// --- the rotation and the plan ------------------------------------------------------------------------------

test("the rotation: at level r the set Sj takes ROLES[(j + r) mod 4]; over the four levels every set takes every role once", () => {
    assert.deepEqual([...PAI_ROLES], ["B", "A", "D", "C"])
    assert.deepEqual([...PAI_ROTATIONS], ["0", "1", "2", "3"])
    for (let rotation = 0; rotation < 4; rotation++) {
        for (let set = 0; set < 4; set++) assert.equal(paiCellOfSet(set, rotation), PAI_ROLES[(set + rotation) % 4])
        for (const cell of PAI_CELLS) assert.equal(paiUnitsOfCell(cell, rotation).length, 5)
        // the five units of a set share its role
        for (let unit = 1; unit <= 20; unit++) assert.equal(paiCellOfUnit(unit, rotation), paiCellOfSet(Math.floor((unit - 1) / 5), rotation))
    }
    for (let set = 0; set < 4; set++) assert.deepEqual(new Set([0, 1, 2, 3].map((rotation) => paiCellOfSet(set, rotation))), new Set(PAI_CELLS))
    assert.equal(paiBlockOfCell("A"), 1)
    assert.equal(paiBlockOfCell("B"), 1)
    assert.equal(paiBlockOfCell("C"), 2)
    assert.equal(paiBlockOfCell("D"), 2)
})

test("the plan over 4 rotations x 200 seeds: two lists of five triplets, the order rule, two blocks of five pairs, every cue asked once, list 1 asked first", () => {
    for (let rotation = 0; rotation < 4; rotation++) {
        for (let seed = 1; seed <= 200; seed++) {
            const plan = buildPaiPlan(rotation, seed * 7919)
            const cell = (unit: number) => paiCellOfUnit(unit, rotation)
            assert.equal(plan.list1.length, 15)
            assert.equal(plan.list2.length, 15)
            for (let group = 0; group < 5; group++) {
                assert.deepEqual(new Set(plan.list1.slice(group * 3, group * 3 + 3).map(cell)), new Set(["B", "D", "A"]), `list 1 triplet ${group}`)
                assert.deepEqual(new Set(plan.list2.slice(group * 3, group * 3 + 3).map(cell)), new Set(["B", "D", "C"]), `list 2 triplet ${group}`)
            }
            // the ten overlap units in both lists, the controls in one list only
            assert.deepEqual([...plan.list1].filter((unit) => plan.list2.includes(unit)).map(cell).sort(), [...Array(5).fill("B"), ...Array(5).fill("D")])
            assert.ok(plan.list1.every((unit) => cell(unit) !== "C"))
            assert.ok(plan.list2.every((unit) => cell(unit) !== "A"))
            // no overlap cue among the last three of list 1 and the first three of list 2
            assert.ok(paiListsKeepApart(plan.list1, plan.list2), `rotation ${rotation} seed ${seed}`)
            assert.ok(plan.attempts >= 1 && plan.attempts < PAI_STRUCTURE.MAX_PLAN_ATTEMPTS)
            // the blocks: five pairs of one overlap and one control question
            assert.equal(plan.block1.length, 10)
            assert.equal(plan.block2.length, 10)
            for (let group = 0; group < 5; group++) {
                assert.deepEqual(plan.block1.slice(group * 2, group * 2 + 2).map(cell).sort(), ["A", "B"])
                assert.deepEqual(plan.block2.slice(group * 2, group * 2 + 2).map(cell).sort(), ["C", "D"])
            }
            assert.deepEqual([...plan.block1, ...plan.block2].sort((a, b) => a - b), Array.from({ length: 20 }, (_, index) => index + 1))
        }
    }
    // one seed, one plan
    assert.deepEqual(buildPaiPlan(2, 99), buildPaiPlan(2, 99))
    assert.notDeepEqual(buildPaiPlan(2, 99).list1, buildPaiPlan(2, 100).list1)
})

test("the lists and blocks in words: w1 in list 1, w2 in list 2; the overlap questions name the other list's word", () => {
    for (const language of LANGUAGES) {
        const material = PAI_MATERIALS[language]
        const plan = buildPaiPlan(1, 4242)
        const list1 = paiStudyList(plan, material, 1)
        const list2 = paiStudyList(plan, material, 2)
        for (const item of list1) assert.equal(item.word, paiUnit(material, item.unit).w1)
        for (const item of list2) assert.equal(item.word, paiUnit(material, item.unit).w2)
        assert.deepEqual(list1.map((item) => item.position), Array.from({ length: 15 }, (_, index) => index + 1))
        const block1 = paiTestBlock(plan, material, 1)
        const block2 = paiTestBlock(plan, material, 2)
        for (const question of block1) {
            const unit = paiUnit(material, question.unit)
            assert.equal(question.target, unit.w1)
            assert.equal(question.competitor, question.cell === "B" ? unit.w2 : null)
        }
        for (const question of block2) {
            const unit = paiUnit(material, question.unit)
            assert.equal(question.target, unit.w2)
            assert.equal(question.competitor, question.cell === "D" ? unit.w1 : null)
        }
        assert.deepEqual(paiPracticeQuestions(material).map((question) => [question.cue, question.target, question.block, question.position]), material.practice.map((pair, index) => [pair.cue, pair.response, 0, index + 1]))
    }
})

test("the assignment: the server hands out pairRotation 0-3 in balanced blocks of four; the summary key is the factor key; /try draws", () => {
    const design = getAssignmentDesign(getTaskDefinition(TASK), {})
    assert.ok(design)
    assert.equal(design?.condition, undefined)
    assert.deepEqual(design?.counterbalance?.map((factor) => factor.key), ["pairRotation"])
    assert.deepEqual([...(design?.counterbalance?.[0].levels ?? [])], ["0", "1", "2", "3"])
    const state = createAssignmentState(design!)
    for (let index = 0; index < 8; index++) allocateAssignment(design!, state, `client-${index}`, seededRandom(index + 1))
    assert.deepEqual(Object.values(countLevels(state, design!.counterbalance![0])), [2, 2, 2, 2])
    assert.equal(paiRotationFrom({ pairRotation: "3" }), 3)
    assert.equal(paiRotationFrom({ pairRotation: "7" }, () => 0.5), 2)
    assert.equal(paiRotationFrom(undefined, () => 0.99), 3)
    assert.equal(summaryOf(run({ rotation: 3 })).pairRotation, "3")
})

// --- the study schedule ------------------------------------------------------------------------------------------

test("the schedule: a 1-s lead, then pairs 4,500 ms apart, each 4,000 ms on screen", () => {
    const timings = simulatePaiStudyClock({ startAt: 100 })
    assert.equal(timings.length, 15)
    assert.equal(timings[0].onsetAt, 1100)
    timings.forEach((timing, index) => {
        assert.equal(timing.dueAt, 1100 + index * 4500)
        assert.equal(timing.onsetAt, timing.dueAt)
        assert.equal((timing.blankAt as number) - (timing.onsetAt as number), 4000)
        assert.equal(paiTimingMarked(timing), false)
    })
    assert.equal(paiFirstPairDue(0), PAI_TIMING.LIST_LEAD_MS)
    assert.equal(paiBlankDue(500), 4500)
    // frames of 16.7 ms: still no mark, no re-base
    const framed = simulatePaiStudyClock({ frameMs: 16.7 })
    framed.forEach((timing, index) => {
        assert.ok(Math.abs((timing.onsetAt as number) - (1000 + index * 4500) - 16.7) < 1e-6)
        assert.equal(paiTimingMarked(timing), false)
    })
})

test("a timer 5,000 ms late skips no pair: 15 onsets, the late pair stays 4,000 ms from its onset, the rest is re-based, the position is marked", () => {
    const timings = simulatePaiStudyClock({ late: (step, index) => (step === "pair" && index === 5 ? 5000 : 0) })
    assert.equal(timings.length, 15)
    assert.ok(timings.every((timing) => timing.onsetAt !== null && timing.blankAt !== null))
    const late = timings[5]
    assert.equal((late.onsetAt as number) - late.dueAt, 5000)
    assert.equal((late.blankAt as number) - (late.onsetAt as number), 4000)
    assert.equal(paiTimingMarked(late), true)
    // re-based on the late onset: the next pair 4,500 ms after it, the rest on time
    assert.equal(timings[6].dueAt, (late.onsetAt as number) + 4500)
    for (let index = 6; index < 15; index++) {
        assert.equal(timings[index].onsetAt, timings[index].dueAt)
        assert.equal(paiTimingMarked(timings[index]), false)
    }
    for (let index = 0; index < 5; index++) assert.equal(paiTimingMarked(timings[index]), false)
    // the pairs never overlap
    for (let index = 1; index < 15; index++) assert.ok((timings[index].onsetAt as number) >= (timings[index - 1].blankAt as number))
})

test("the re-base rule: up to 100 ms late keeps the plan, more re-bases without a mark up to 500 ms; a late blank marks a long pair", () => {
    assert.equal(paiNextPairDue({ dueAt: 1000, onsetAt: 1100 }), 5500)
    assert.equal(paiNextPairDue({ dueAt: 1000, onsetAt: 1101 }), 5601)
    const slight = simulatePaiStudyClock({ late: (step, index) => (step === "pair" && index === 2 ? 300 : 0) })
    assert.equal(paiTimingMarked(slight[2]), false)
    assert.equal(slight[3].dueAt, (slight[2].onsetAt as number) + 4500)
    const longPair = simulatePaiStudyClock({ late: (step, index) => (step === "blank" && index === 4 ? 650 : 0) })
    assert.equal((longPair[4].blankAt as number) - (longPair[4].onsetAt as number), 4650)
    assert.equal(paiTimingMarked(longPair[4]), true)
    assert.equal(paiTimingMarked({ dueAt: 0, onsetAt: 501, blankAt: 4501 }), true)
    assert.equal(paiTimingMarked({ dueAt: 0, onsetAt: 500, blankAt: 5000 }), false)
    assert.equal(paiTimingMarked({ dueAt: 0, onsetAt: null, blankAt: null }), false)
})

// --- the words a run shows and the scorer's options ---------------------------------------------------------------

test("the shown words: 20 cues, w1 of list 1, w2 of list 2 and the practice words; an L1K's w2 and an L2K's w1 are never shown", () => {
    for (const language of LANGUAGES) {
        const material = PAI_MATERIALS[language]
        for (let rotation = 0; rotation < 4; rotation++) {
            const plan = buildPaiPlan(rotation, 777 + rotation)
            const shown = paiShownWords(plan, material)
            assert.equal(shown.length, 54)
            for (const unit of material.units) {
                const cell = paiCellOfUnit(unit.id, rotation)
                assert.ok(shown.includes(unit.cue))
                assert.equal(shown.includes(unit.w1), cell !== "C", unit.w1)
                assert.equal(shown.includes(unit.w2), cell !== "A", unit.w2)
            }
            for (const pair of material.practice) assert.ok(shown.includes(pair.cue) && shown.includes(pair.response))
        }
        assert.deepEqual(paiPracticeShownWords(material), material.practice.flatMap((pair) => [pair.cue, pair.response]))
    }
})

test("the scorer's options (Lane C5): the target, the other list's word only for overlap questions, every other shown word, the typo pass from five letters", () => {
    const material = PAI_MATERIALS.de
    // Igel (unit 07, S2): L1K at rotation 0, L2Ü at 1, L2K at 2, L1Ü at 3
    assert.deepEqual([0, 1, 2, 3].map((rotation) => paiCellOfUnit(7, rotation)), ["A", "D", "C", "B"])
    // the specification's example: the question about "Igel" in the block about the second list, target "Stempel"
    const plan = buildPaiPlan(1, 31337)
    const shown = paiShownWords(plan, material)
    const second = paiTestBlock(plan, material, 2).find((question) => question.cue === "Igel")!
    assert.equal(second.cell, "D")
    const options = paiScorerOptions(second, shown)
    assert.equal(options.target, "Stempel")
    assert.equal(options.competitor, "Fernrohr")
    assert.equal(options.fuzzyMinLength, 5)
    assert.ok(!options.shown.includes("Fernrohr") && !options.shown.includes("Stempel"))
    assert.ok(options.shown.includes("Ballon") && options.shown.includes("Igel"))
    assert.equal(options.shown.length, 52)
    // in L1Ü (rotation 3) the target is "Fernrohr" and "Stempel" is the other list's word
    const planB = buildPaiPlan(3, 31337)
    const first = paiTestBlock(planB, material, 1).find((question) => question.cue === "Igel")!
    assert.equal(first.cell, "B")
    assert.deepEqual([paiScorerOptions(first, paiShownWords(planB, material)).target, paiScorerOptions(first, paiShownWords(planB, material)).competitor], ["Fernrohr", "Stempel"])
    // a control question has no competitor
    const control = paiTestBlock(plan, material, 1).find((question) => question.cell === "A")!
    const controlOptions = paiScorerOptions(control, shown)
    assert.equal(controlOptions.competitor, undefined)
    assert.equal(controlOptions.shown.length, 53)
    // the practice questions see only the practice words
    const practice = paiScorerOptions(paiPracticeQuestions(material)[0], paiPracticeShownWords(material))
    assert.deepEqual(practice, { target: "Hocker", shown: ["Wal", "Lama", "Kelle"], fuzzyMinLength: 5 })
    // the shared scorer's codes are the task's codes; h is the runner's own
    for (const code of ["c", "f", "o", "w", "u", "n", "t"] as const) assert.equal(paiCodeFromScorer(code), code)
    assert.equal(paiCodeFromScorer("h"), "u")
    assert.equal(paiCodeFromScorer("exact"), "u")
})

// one answer as the runner scores it: the shared field's record, the shared scorer, the task's options
const scored = (text: string, options: PaiScorerOptions, how: CuedRecallHow = "enter", remainder = false) => paiCodeFromScorer(scoreCuedAnswer({ text, how, remainder }, options))

test("the shared scorer with the task's options (Lane C5): the specification's examples of scoring, in both pools", () => {
    const material = PAI_MATERIALS.de
    // "Igel" in the block about the second list (rotation 1: L2Ü): target "Stempel", the other list's word "Fernrohr"
    const plan = buildPaiPlan(1, 31337)
    const igel = paiScorerOptions(paiTestBlock(plan, material, 2).find((question) => question.cue === "Igel")!, paiShownWords(plan, material))
    for (const text of ["Stempel", "stempel", "STEMPEL.", "Stempel "]) assert.equal(scored(text, igel), "c", text)
    assert.equal(scored("Stempl", igel), "f")
    assert.equal(scored("Fernrohr", igel), "o")
    assert.equal(scored("Fernrhr", igel), "o")
    // another word shown in this run: a second word, a cue word, a practice word
    for (const text of ["Ballon", "Igel", "Hocker"]) assert.equal(scored(text, igel), "w", text)
    // "Next" or Enter end the question the same way
    assert.equal(scored("Stempel", igel, "button"), "c")
    // "Don't know" is n whatever the field holds; nothing scorable at the limit is t
    assert.equal(scored("", igel, "dontKnow"), "n")
    assert.equal(scored("Stempel", igel, "dontKnow"), "n")
    assert.equal(scored("", igel, "limit"), "t")
    // a single word left in the field at the limit counts; several words are a remainder: t
    assert.equal(scored("Stempel", igel, "limit"), "c")
    assert.equal(scored("Fernrohr", igel, "limit"), "o")
    assert.equal(scored("Stempel Fernrohr", igel, "limit", true), "t")
    // in L1Ü (rotation 3) the target is "Fernrohr", and "Stempel" is the other list's word
    const planB = buildPaiPlan(3, 31337)
    const igelB = paiScorerOptions(paiTestBlock(planB, material, 1).find((question) => question.cue === "Igel")!, paiShownWords(planB, material))
    assert.equal(scored("Fernrohr", igelB), "c")
    assert.equal(scored("Stempel", igelB), "o")
    // plurals: one added letter counts through the typo pass (f), two letters or an umlaut do not (u)
    const planR = buildPaiPlan(2, 99)
    const ritter = paiScorerOptions(paiTestBlock(planR, material, 1).find((question) => question.cue === "Ritter")!, paiShownWords(planR, material))
    assert.equal(ritter.target, "Kutsche")
    assert.equal(scored("Kutschen", ritter), "f")
    const plan0 = buildPaiPlan(0, 99)
    const block2 = paiTestBlock(plan0, material, 2)
    const shown0 = paiShownWords(plan0, material)
    const zirkus = paiScorerOptions(block2.find((question) => question.cue === "Zirkus")!, shown0)
    const matrose = paiScorerOptions(block2.find((question) => question.cue === "Matrose")!, shown0)
    assert.deepEqual([zirkus.target, matrose.target], ["Sanduhr", "Rucksack"])
    assert.equal(scored("Sanduhren", zirkus), "u")
    assert.equal(scored("Rucksäcke", matrose), "u")
    // the English pool: "Peanuts" for "Peanut" f, "Tomatoes" for "Tomato" u
    const english = PAI_MATERIALS.en
    const kangaroo = paiScorerOptions(paiTestBlock(plan0, english, 2).find((question) => question.cue === "Kangaroo")!, paiShownWords(plan0, english))
    assert.equal(kangaroo.target, "Peanut")
    assert.equal(scored("Peanuts", kangaroo), "f")
    assert.equal(scored("peanut", kangaroo), "c")
    const planH = buildPaiPlan(1, 99)
    const hedgehog = paiScorerOptions(paiTestBlock(planH, english, 2).find((question) => question.cue === "Hedgehog")!, paiShownWords(planH, english))
    assert.deepEqual([hedgehog.target, hedgehog.competitor], ["Tomato", "Suitcase"])
    assert.equal(scored("Tomatoes", hedgehog), "u")
    assert.equal(scored("Tomatos", hedgehog), "f")
    assert.equal(scored("Suitcase", hedgehog), "o")
    // the practice: its own words only, the typo pass from five letters
    const practice = paiScorerOptions(paiPracticeQuestions(material)[0], paiPracticeShownWords(material))
    assert.equal(scored("Hocker", practice), "c")
    assert.equal(scored("Hoker", practice), "f")
    assert.equal(scored("Kelle", practice), "w")
    // "Lame" is one edit from "Lama", a word of four letters: no typo credit
    assert.equal(scored("Lame", practice), "u")
    // ambiguity (a made-up list): one edit from two words is u; a shorter shown word one edit away also blocks
    // the credit (F3 as Lane C built it: "only when no other shown word fits")
    assert.equal(scored("Hecker", paiScorerOptions({ target: "Hocker", competitor: null }, ["Hacker", "Wal"])), "u")
    assert.equal(scored("Hocke", paiScorerOptions({ target: "Hocker", competitor: null }, ["Hock"])), "u")
    assert.equal(scored("Hocke", paiScorerOptions({ target: "Hocker", competitor: null }, ["Wal"])), "f")
})

test("the C5 code set and the task's measures: right c+f, the other list o, another word w+u, no answer n+t, h in no denominator", () => {
    // brief 44's shared code set (Lane C5) plus the runner's h, in this order
    assert.deepEqual([...PAI_CODES], ["c", "f", "o", "w", "u", "n", "t", "h"])
    assert.deepEqual([...PAI_ANSWER_KINDS], ["correct", "otherList", "otherWord", "none"])
    const table: Record<PaiCode, { correct: boolean; valid: boolean; none: boolean; entry: boolean; kind: string | null }> = {
        c: { correct: true, valid: true, none: false, entry: true, kind: "correct" },
        f: { correct: true, valid: true, none: false, entry: true, kind: "correct" },
        o: { correct: false, valid: true, none: false, entry: true, kind: "otherList" },
        w: { correct: false, valid: true, none: false, entry: true, kind: "otherWord" },
        u: { correct: false, valid: true, none: false, entry: true, kind: "otherWord" },
        // "Don't know" stays n; the specification's n at the time-out is t of the set
        n: { correct: false, valid: true, none: true, entry: false, kind: "none" },
        t: { correct: false, valid: true, none: true, entry: false, kind: "none" },
        // the specification's t (a hidden page) is h of the set: technical, never counted
        h: { correct: false, valid: false, none: false, entry: false, kind: null }
    }
    for (const code of PAI_CODES) {
        const row = table[code]
        assert.ok(isPaiCode(code))
        assert.equal(paiIsCorrect(code), row.correct, `${code} correct`)
        assert.equal(paiIsValid(code), row.valid, `${code} valid`)
        assert.equal(paiIsNoAnswer(code), row.none, `${code} no answer`)
        assert.equal(paiHasEntry(code), row.entry, `${code} entry`)
        assert.equal(paiAnswerKind(code), row.kind, `${code} kind`)
    }
    assert.ok(!isPaiCode("x") && !isPaiCode("C") && !isPaiCode(null))
    // a run with every code: the counts follow the map (h leaves the cell's denominator)
    const summary = summaryOf(run({ codes: { A: ["c", "f", "w", "u", "n"], B: ["o", "t", "h", "c", "n"] }, timedOut: (cell, index) => cell === "B" && index === 1 }))
    assert.equal(summary.validCounts, "5|4|5|5")
    assert.equal(summary.correctCounts, "2|1|5|5")
    assert.equal(summary.otherListL1, 1)
    assert.equal(summary.shownWordEntries, 1)
    assert.equal(summary.unknownEntries, 1)
    assert.equal(summary.omissions, 3)
    assert.equal(summary.timeouts, 1)
    assert.equal(summary.technicalQuestions, 1)
    assert.deepEqual(paiKindCounts(summary, "A"), [2, 0, 2, 1])
    assert.deepEqual(paiKindCounts(summary, "B"), [1, 1, 0, 2])
})

// --- the summary --------------------------------------------------------------------------------------------------

test("the specification's example: 4/5, 2/5, 4/5 and 3/5 right give 80, 40, 80 and 60 %, retroactive +40 and proactive +20 points", () => {
    const summary = person(4, 2, 4, 3)
    assert.equal(summary.l1ControlPct, 80)
    assert.equal(summary.l1OverlapPct, 40)
    assert.equal(summary.l2ControlPct, 80)
    assert.equal(summary.l2OverlapPct, 60)
    assert.equal(summary.riDiff, 40)
    assert.equal(summary.piDiff, 20)
    assert.equal(summary.riDiffExact, 40)
    assert.equal(summary.validCounts, "5|5|5|5")
    assert.equal(summary.correctCounts, "4|2|4|3")
    assert.equal(summary.omissions, 7)
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.noEntries, false)
    assert.ok(isPaiComparable(summary))
    assert.equal(summary.taskVersion, "1.0")
    assert.equal(summary.language, "de")
    assert.equal(summary.materialVersion, "pai-de-1")
    assert.equal(summary.practiceCorrect, 2)
    assert.equal(summary.noticedRepeat, "yes")
    // reversed patterns stay negative
    const reversed = person(1, 4, 2, 5)
    assert.equal(reversed.riDiff, -60)
    assert.equal(reversed.piDiff, -60)
})

test("cells: four valid questions with three right give 75 %; three valid give no value and leave the comparison (too few valid questions), never qualityExclude", () => {
    const four = summaryOf(run({ codes: { A: ["c", "c", "c", "n", "h"] } }))
    assert.equal(four.l1ControlPct, 75)
    assert.equal(four.validCounts, "4|5|5|5")
    assert.equal(four.technicalQuestions, 1)
    assert.ok(isPaiComparable(four))
    const three = summaryOf(run({ codes: { D: ["c", "c", "h", "h", "o"] } }))
    assert.equal(three.l2OverlapPct, null)
    assert.equal(three.piDiff, null)
    assert.equal(typeof three.riDiff, "number")
    assert.equal(three.qualityExclude, false)
    assert.equal(isPaiComparable(three), false)
    assert.equal(paiTooFewValid(three), true)
    assert.equal(getTaskDefinition(TASK)!.distribution.getValue(three), null)
})

test("typo hits count as right, exact-only values use c alone; the other codes are counted apart", () => {
    const summary = summaryOf(run({ codes: { A: ["c", "f", "f", "w", "u"], B: ["c", "o", "o", "t", "n"], D: ["o", "c", "c", "c", "c"] }, remainder: (cell, index) => cell === "B" && index === 3 }))
    assert.equal(summary.l1ControlPct, 60)
    assert.equal(summary.l1OverlapPct, 20)
    assert.equal(summary.riDiff, 40)
    // exact only: A 1 of 5, B 1 of 5
    assert.equal(summary.riDiffExact, 0)
    assert.equal(summary.fuzzyHits, 2)
    assert.equal(summary.shownWordEntries, 1)
    assert.equal(summary.unknownEntries, 1)
    assert.equal(summary.otherListL1, 2)
    assert.equal(summary.otherListL2, 1)
    assert.equal(summary.omissions, 2)
    assert.equal(summary.timeouts, 1)
    assert.equal(summary.remainders, 1)
    // 3 + 1 + 5 + 4 right of 20 valid
    assert.equal(paiOverallPercent(summary), 65)
})

test("no entry in all 20 questions (\"Don't know\" or nothing at the time-out) is noEntries and qualityExclude; one word is enough", () => {
    const allN: PaiCode[] = ["n", "n", "n", "n", "n"]
    const none = summaryOf(run({ codes: { A: allN, B: allN, C: allN, D: allN } }))
    assert.equal(none.noEntries, true)
    assert.equal(none.qualityExclude, true)
    assert.equal(none.riDiff, 0)
    assert.equal(isPaiComparable(none), false)
    const timedOut: PaiCode[] = ["t", "t", "n", "n", "h"]
    assert.equal(summaryOf(run({ codes: { A: timedOut, B: timedOut, C: timedOut, D: timedOut } })).noEntries, true)
    const oneWord = summaryOf(run({ codes: { A: ["u", "n", "n", "n", "n"], B: allN, C: allN, D: allN } }))
    assert.equal(oneWord.noEntries, false)
    assert.equal(oneWord.qualityExclude, false)
    assert.ok(isPaiComparable(oneWord))
})

test("the own tile \"Answers from the other list\": k of the valid overlap questions (2 of 9 with one technical overlap question)", () => {
    const summary = summaryOf(run({ codes: { B: ["o", "c", "h", "n", "c"], D: ["o", "c", "c", "n", "n"] } }))
    assert.deepEqual(paiOtherListOfOverlap(summary), { others: 2, valid: 9 })
    assert.equal(paiOtherListOfOverlap({}), null)
})

test("testCodes: 20 entries <cell><unit>.<code>.<time> in test order, time in whole deciseconds (rounded down) capped at 120, x at the time-out, - for h", () => {
    assert.equal(formatPaiTestEntry({ cell: "B", unit: 7, code: "o", rtMs: 6420, timedOut: false }), "B07.o.64")
    assert.equal(formatPaiTestEntry({ cell: "C", unit: 12, code: "t", rtMs: 12000, timedOut: true }), "C12.t.x")
    assert.equal(formatPaiTestEntry({ cell: "A", unit: 3, code: "h", rtMs: null, timedOut: false }), "A03.h.-")
    // the shared field's rtMs is unrounded: whole tenths, rounded down (an answer ends before the limit: at most 119)
    assert.equal(formatPaiTestEntry({ cell: "B", unit: 7, code: "o", rtMs: 6499.96, timedOut: false }), "B07.o.64")
    assert.equal(formatPaiTestEntry({ cell: "A", unit: 1, code: "c", rtMs: 260.5, timedOut: false }), "A01.c.2")
    assert.equal(formatPaiTestEntry({ cell: "D", unit: 20, code: "c", rtMs: 11999.6, timedOut: false }), "D20.c.119")
    assert.equal(formatPaiTestEntry({ cell: "D", unit: 20, code: "c", rtMs: 19999, timedOut: false }), "D20.c.120")
    const records = run({ rotation: 2, codes: { A: ["c", "h", "t", "o", "f"] }, timedOut: (cell, index) => cell === "C" && index === 0 })
    const summary = summaryOf(records)
    const decoded = decodePaiTestCodes(summary.testCodes)
    assert.equal(decoded.length, 20)
    const plan = buildPaiPlan(2, 12345)
    assert.deepEqual(decoded.map((entry) => entry.unit), [...plan.block1, ...plan.block2])
    assert.deepEqual(decoded.slice(0, 10).map((entry) => entry.cell).sort(), [..."AAAAABBBBB"])
    assert.ok(decoded.every((entry) => entry.cell === paiCellOfUnit(entry.unit, 2)))
    const technical = decoded.find((entry) => entry.code === "h")!
    assert.equal(technical.deciseconds, null)
    assert.equal(technical.timedOut, false)
    assert.ok(decoded.some((entry) => entry.code === "t" && entry.timedOut))
    // a word left in the field at the time-out still counts, with the time "x"
    assert.ok(decoded.some((entry) => entry.cell === "C" && entry.code === "c" && entry.timedOut))
    assert.ok(String(summary.testCodes).split("|").every((entry) => entry.length <= 9))
    assert.deepEqual(decodePaiTestCodes("B07.o.64|junk|C12.t.x"), [
        { cell: "B", unit: 7, code: "o", deciseconds: 64, timedOut: false },
        { cell: "C", unit: 12, code: "t", deciseconds: null, timedOut: true }
    ])
    assert.deepEqual(decodePaiTestCodes(null), [])
})

test("studyCodes: \"1:\" + 15 units, \";2:\" + 15 units, at most one mark per position (\"!\" before \"~\")", () => {
    const plan = buildPaiPlan(0, 5)
    const marks: PaiPairMark[] = Array.from({ length: 30 }, (_, index) => (index === 3 ? "!" : index === 20 ? "~" : ""))
    const text = formatPaiStudyCodes(plan.list1, plan.list2, marks)
    assert.match(text, /^1:(\d{2}[!~]?,){14}\d{2}[!~]?;2:(\d{2}[!~]?,){14}\d{2}[!~]?$/)
    const decoded = decodePaiStudyCodes(text)!
    assert.deepEqual(decoded.list1.map((item) => item.unit), plan.list1)
    assert.deepEqual(decoded.list2.map((item) => item.unit), plan.list2)
    assert.equal(decoded.list1[3].mark, "!")
    assert.equal(decoded.list2[5].mark, "~")
    assert.equal(paiTimingMarks({ studyCodes: text }), 1)
    assert.equal(decodePaiStudyCodes("1:01;2"), null)
    assert.equal(decodePaiStudyCodes("1:01,x;2:02"), null)
    const summary = summaryOf(run({ end: { marks } }))
    assert.equal(summary.studyCodes, formatPaiStudyCodes(buildPaiPlan(0, 12345).list1, buildPaiPlan(0, 12345).list2, marks))
})

test("skipped, ended, interrupted and repeated runs: no values or out of the comparison, never excluded for the result", () => {
    const skipped = summaryOf(run({ questions: 0, practice: [], end: { skipped: true, listsComplete: false, testComplete: false } }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.complete, false)
    assert.equal(skipped.qualityExclude, true)
    assert.deepEqual([skipped.l1ControlPct, skipped.riDiff, skipped.testCodes, skipped.studyCodes, skipped.practiceCorrect], [null, null, null, null, null])
    const aborted = summaryOf(run({ questions: 13, end: { aborted: true, abortPhase: "test2", testComplete: false } }))
    assert.equal(aborted.aborted, true)
    assert.equal(aborted.abortPhase, "test2")
    assert.deepEqual([aborted.riDiff, aborted.testCodes, aborted.omissions], [null, null, null])
    assert.equal(aborted.qualityExclude, true)
    assert.equal(typeof aborted.studyCodes, "string")
    // an ended run is only ended (no interruption flag)
    const endedAfterInterruption = summaryOf(run({ questions: 0, end: { aborted: true, abortPhase: "list1", studyInterrupted: true, interruptPhase: "list1", testComplete: false } }))
    assert.equal(endedAfterInterruption.studyInterrupted, false)
    assert.equal(endedAfterInterruption.interruptPhase, null)
    // an interrupted list: the own values, out of the comparison
    const interrupted = person(4, 2, 4, 3, { end: { studyInterrupted: true, interruptPhase: "list2" } })
    assert.equal(interrupted.riDiff, 40)
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.interruptPhase, "list2")
    assert.equal(interrupted.complete, true)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(isPaiComparable(interrupted), false)
    const repeat = person(4, 2, 4, 3, { end: { repeat: true } })
    assert.equal(repeat.qualityExclude, true)
    assert.equal(isPaiComparable(repeat), false)
    // an incomplete run (the test never finished) is excluded too
    assert.equal(summaryOf(run({ questions: 20, end: { testComplete: false } })).qualityExclude, true)
    // "End task" opened and continued keeps the run complete and comparable
    const paused = person(3, 2, 3, 3, { end: { endPauses: 2 } })
    assert.equal(paused.endPauses, 2)
    assert.ok(isPaiComparable(paused))
    // the final question is optional
    const noFinal = person(3, 2, 3, 3, { end: { noticedRepeat: null } })
    assert.equal(noFinal.noticedRepeat, null)
    assert.ok(isPaiComparable(noFinal))
    for (const phase of ["practice", "list1", "break", "list2", "test1", "test2"] as PaiAbortPhase[]) {
        assert.equal(summaryOf(run({ questions: 0, end: { aborted: true, abortPhase: phase, testComplete: false } })).abortPhase, phase)
    }
})

test("the headline (distribution.getValue) reads exactly the comparable runs", () => {
    const definition = getTaskDefinition(TASK)!
    const cases = [
        person(4, 2, 4, 3),
        person(5, 5, 0, 0),
        person(4, 2, 4, 3, { end: { repeat: true } }),
        person(4, 2, 4, 3, { end: { studyInterrupted: true, interruptPhase: "list1" } }),
        summaryOf(run({ codes: { B: ["h", "h", "c", "c", "n"] } })),
        summaryOf(run({ questions: 4, end: { aborted: true, abortPhase: "test1", testComplete: false } })),
        summaryOf(run({ codes: { A: ["n", "n", "n", "n", "n"], B: ["n", "n", "n", "n", "n"], C: ["n", "n", "n", "n", "n"], D: ["n", "n", "n", "n", "n"] } }))
    ]
    for (const summary of cases) {
        const value = definition.distribution.getValue(summary)
        assert.equal(value !== null, isPaiComparable(summary))
        if (value !== null) assert.equal(value, summary.riDiff)
    }
    assert.equal(definition.distribution.getValue(cases[0]), 40)
})

test("the practice questions are never scored trials: a complete run counts its 20 questions", () => {
    const records = run()
    assert.equal(records.filter((record) => record.kind === "question" && record.isPractice).length, 2)
    assert.equal(countCompletedTrials(records), 20)
    assert.equal(countCompletedTrials(simulatePaiRecords(seededRandom(3), { language: "en", rotation: 1, seed: 77 })), 20)
})

test("the summary limits: 46 keys (at most 50), every string at most 400 characters, testCodes at most 199 and studyCodes at most 125, the request under 16 KB, accepted by the ingest", () => {
    const summary = summaryOf(run({ codes: { A: ["h", "c", "c", "c", "c"] } }))
    assert.equal(Object.keys(summary).length, 46)
    const worst: Record<string, unknown> = { ...summary }
    worst.testCodes = Array.from({ length: 20 }, (_, index) => (index === 0 ? "A01.h.-" : "D20.u.120")).join("|")
    worst.studyCodes = formatPaiStudyCodes(Array.from({ length: 15 }, (_, index) => index + 1), Array.from({ length: 15 }, (_, index) => index + 6), Array.from({ length: 30 }, (): PaiPairMark => "~"))
    worst.validCounts = "10|10|10|10"
    worst.correctCounts = "10|10|10|10"
    assert.ok(String(worst.testCodes).length <= 199, String(worst.testCodes).length.toString())
    assert.ok(String(worst.studyCodes).length <= 125, String(worst.studyCodes).length.toString())
    for (const candidate of [summary, worst]) {
        assert.ok(Object.keys(candidate).length <= 50, `${Object.keys(candidate).length} keys`)
        for (const [key, value] of Object.entries(candidate)) {
            if (typeof value === "string") assert.ok(value.length <= 400, `${key} ${value.length}`)
            assert.ok(value === null || typeof value !== "object", key)
        }
        const event: SummaryEvent = {
            version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: candidate,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 20, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 390, viewportHeight: 844 }, sentAtIso: "2026-10-30T10:00:00.000Z"
        }
        assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
        assert.ok(parseSummaryEvent(event).ok)
    }
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // no typed text and no word of the pools in the summary
    const text = JSON.stringify(summary)
    for (const word of paiAllWords(PAI_MATERIALS.de)) assert.ok(!text.includes(word), word)
    // a spreadsheet never reads a code as a number
    for (const key of ["testCodes", "studyCodes", "validCounts", "correctCounts"]) assert.ok(!/^\d+$/.test(String(summary[key])), key)
})

// --- the class view ---------------------------------------------------------------------------------------------

test("the presenter: the headline retroactive interference, four bars of the same persons in two groups with individual lines, both paired measures, the cards", () => {
    const people = [person(4, 2, 4, 3), person(3, 3, 2, 2), person(5, 2, 4, 4), person(2, 1, 3, 3), person(4, 3, 3, 1, { language: "en" })]
    const presenter = buildInstructorPresenterData(TASK, people) as InstructorPresenterSnapshot
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 5)
    assert.ok(Math.abs((presenter.hero.metric?.mean ?? 0) - mean(people.map((summary) => summary.riDiff as number))) < 1e-9)
    assert.ok((presenter.hero.metric?.ciLow ?? 0) >= -100 && (presenter.hero.metric?.ciHigh ?? 0) <= 100)
    assert.equal(presenter.plot?.bars, true)
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.showCounts, true)
    assert.equal(presenter.plot?.title, "Second words remembered correctly")
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["l1Control", "l1Overlap", "l2Control", "l2Overlap"])
    assert.deepEqual(presenter.plot?.groups?.map((group) => [group.id, group.seriesIds]), [["list1", ["l1Control", "l1Overlap"]], ["list2", ["l2Control", "l2Overlap"]]])
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [5, 5, 5, 5])
    assert.ok(Math.abs((presenter.plot?.series[1].metric?.mean ?? 0) - mean(people.map((summary) => summary.l1OverlapPct as number))) < 1e-9)
    assert.equal(presenter.plot?.individuals?.length, 5)
    assert.equal(presenter.plot?.overlay, undefined)
    assert.equal(presenter.pairedMeasures?.emphasis, "first")
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => [measure.id, measure.metric?.count]), [["retroactive", 5], ["proactive", 5]])
    assert.ok(Math.abs((presenter.pairedMeasures?.measures[1].metric?.mean ?? 0) - mean(people.map((summary) => summary.piDiff as number))) < 1e-9)
    const cards = Object.fromEntries((presenter.cards ?? []).map((card) => [card.id, card]))
    assert.equal(cards.overall.metric?.count, 5)
    assert.ok(Math.abs((cards.overall.metric?.mean ?? 0) - mean(people.map((summary) => paiOverallPercent(summary) as number))) < 1e-9)
    // the final question over every complete counted run, a Wilson share
    assert.equal(cards.noticed.metric?.count, 5)
    assert.equal(cards.noticed.metric?.mean, 100)
    assert.equal(cards.answerTime.metric?.mean, 4200)
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.paired_associate_interference")
    // the publication keeps class values only
    const stripped = stripPresenterIndividuals(presenter) as InstructorPresenterSnapshot
    assert.equal(stripped.plot?.individuals, undefined)
    assert.ok(getPresenterDefinition(TASK))
})

test("one denominator: the side table, the error share and the direction counts leave out a person with three valid questions in a cell", () => {
    const comparable = [person(4, 2, 4, 3), person(5, 4, 3, 3), person(3, 3, 2, 4)]
    const tooFew = summaryOf(run({ codes: { A: ["c", "h", "h", "o", "c"], B: ["o", "o", "w", "n", "c"] } }))
    assert.equal(paiTooFewValid(tooFew), true)
    const presenter = buildInstructorPresenterData(TASK, [...comparable, tooFew]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 3)
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [3, 3, 3, 3])
    const table = presenter.levelCounts!
    assert.deepEqual(table.columns.map((column) => column.id), ["correct", "otherList", "otherWord", "none"])
    assert.deepEqual(table.rows.map((row) => row.id), ["A", "B", "C", "D"])
    const rows = Object.fromEntries(table.rows.map((row) => [row.id, row.totals]))
    // three persons: A right 4+5+3, the rest no answer; the controls have no word from the other list
    assert.deepEqual(rows.A, [12, 0, 0, 3])
    assert.deepEqual(rows.B, [9, 0, 0, 6])
    assert.equal(rows.C[1], 0)
    assert.equal(table.evaluable, 3)
    assert.deepEqual(paiKindCounts(tooFew, "B"), [1, 2, 1, 1])
    // the annotations: 11 errors on overlap cues among the comparable persons, none the other list's word
    assert.deepEqual(paiOverlapErrors([...comparable, tooFew]), { errors: 11, others: 0 })
    const direction = presenter.annotations?.find((annotation) => annotation.id === "direction")
    // retroactive +40, +20, 0; proactive +20, 0, -40
    assert.deepEqual(direction?.params, { a: 2, b: 1, c: 0, d: 1, e: 1, f: 1 })
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "tooFewValid")?.count, 1)
    // with other-list errors the share follows
    const withOthers = summaryOf(run({ codes: { B: ["o", "o", "c", "n", "c"], D: ["o", "c", "c", "c", "w"] } }))
    const annotations = pairedAssociateInterferenceAnnotations([withOthers])
    assert.deepEqual(annotations.find((annotation) => annotation.id === "otherList")?.params, { share: 60, others: 3, errors: 5 })
    assert.equal(annotations.find((annotation) => annotation.id === "direction"), undefined)
    assert.deepEqual(paiDirectionCounts([withOthers, person(3, 3, 3, 3)], "riDiff"), { fewer: 1, equal: 1, more: 0, count: 2 })
})

test("the empty, single and small states: no comparable run, one person, 2-19 with the small-group line, from 20 without", () => {
    const skipped = summaryOf(run({ questions: 0, practice: [], end: { skipped: true, listsComplete: false, testComplete: false } }))
    const tooFew = summaryOf(run({ codes: { C: ["h", "h", "h", "c", "c"] } }))
    const none = buildInstructorPresenterData(TASK, [tooFew], undefined, [skipped]) as InstructorPresenterSnapshot
    assert.equal(none.emptyKey, "pages.instructorSession.results.presenter.emptyStates.paired_associate_interference")
    const allExcluded = buildInstructorPresenterData(TASK, [], undefined, [skipped]) as InstructorPresenterSnapshot
    assert.equal(allExcluded.emptyKey, "pages.instructorSession.results.presenter.emptyStates.paired_associate_interference")
    const one = buildInstructorPresenterData(TASK, [person(4, 2, 4, 3)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, undefined)
    const two = buildInstructorPresenterData(TASK, [person(4, 2, 4, 3), person(3, 3, 3, 3)]) as InstructorPresenterSnapshot
    assert.equal(two.smallGroup, true)
    const nineteen = buildInstructorPresenterData(TASK, Array.from({ length: 19 }, (_, index) => person(index % 5, 2, 3, index % 4))) as InstructorPresenterSnapshot
    assert.equal(nineteen.smallGroup, true)
    const twenty = buildInstructorPresenterData(TASK, Array.from({ length: 20 }, (_, index) => person(index % 5, 2, 3, index % 4))) as InstructorPresenterSnapshot
    assert.equal(twenty.smallGroup, undefined)
    assert.equal(twenty.hero.metric?.count, 20)
})

test("the counts line and the methods block: reasons in order, runs per language and version, the mixed-language warning only with comparable runs in both", () => {
    const counted = [person(4, 2, 4, 3, { rotation: 0 }), person(3, 2, 4, 3, { rotation: 1 }), person(4, 1, 2, 3, { rotation: 1, language: "en" }), summaryOf(run({ codes: { A: ["n", "n", "n", "n", "n"], B: ["n", "n", "n", "n", "n"], C: ["n", "n", "n", "n", "n"], D: ["n", "n", "n", "n", "n"] } }))]
    const excluded = [
        person(4, 2, 4, 3, { end: { repeat: true } }),
        summaryOf(run({ questions: 0, practice: [], end: { skipped: true, listsComplete: false, testComplete: false } })),
        summaryOf(run({ questions: 3, end: { aborted: true, abortPhase: "test1", testComplete: false } })),
        person(4, 2, 4, 3, { end: { studyInterrupted: true, interruptPhase: "list1", marks: Array.from({ length: 30 }, (_, index): PaiPairMark => (index === 2 ? "!" : index === 9 ? "~" : "")) } })
    ]
    const presenter = buildInstructorPresenterData(TASK, counted, undefined, excluded) as InstructorPresenterSnapshot
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 1, skipped: 1, aborted: 1, interrupted: 1, noEntries: 1, tooFewValid: 0 })
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(methods.validPersons, 3)
    assert.equal(methods.runsDe, 6)
    assert.equal(methods.runsEn, 1)
    assert.deepEqual([methods.version1, methods.version2, methods.version3, methods.version4], [1, 2, 0, 0])
    assert.equal(methods.repeats, 1)
    assert.equal(methods.skipped, 1)
    assert.equal(methods.aborted, 1)
    assert.equal(methods.aborted_test1, 1)
    assert.equal(methods.aborted_list1, 0)
    assert.equal(methods.interruptedL1, 1)
    assert.equal(methods.latePairs, 1)
    assert.equal(methods.noEntries, 1)
    // the final question over the complete runs in the class results (the
    // card's runs): the interrupted run among the excluded ones stays out
    assert.equal(methods.finalYes, 4)
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    // an English run that is not comparable never raises the warning
    const quiet = buildInstructorPresenterData(TASK, counted.filter((summary) => summary.language === "de"), undefined, [summaryOf(run({ language: "en", questions: 0, practice: [], end: { skipped: true, listsComplete: false, testComplete: false } }))]) as InstructorPresenterSnapshot
    assert.deepEqual(quiet.methods?.warnings, [])
})

test("the final question: its card and its four methods rows count the same runs, the complete runs in the class results", () => {
    const counted = [
        person(4, 2, 4, 3),
        person(3, 2, 3, 3, { end: { noticedRepeat: "no" } }),
        person(5, 2, 4, 4, { end: { noticedRepeat: "unsure" } }),
        person(2, 1, 3, 3, { end: { noticedRepeat: null } }),
        // too few valid questions: kept, complete, out of the comparison
        summaryOf(run({ codes: { A: ["c", "h", "h", "o", "c"] } }))
    ]
    const excluded = [
        person(4, 2, 4, 3, { end: { studyInterrupted: true, interruptPhase: "list1" } }),
        summaryOf(run({ codes: cellsRight(0, 0, 0, 0) })),
        person(4, 2, 4, 3, { end: { repeat: true } }),
        summaryOf(run({ questions: 20, end: { aborted: true, abortPhase: "test2", testComplete: false } }))
    ]
    assert.equal(excluded[0].complete, true)
    assert.equal(excluded[1].noEntries, true)
    assert.equal(excluded[3].complete, false)
    const presenter = buildInstructorPresenterData(TASK, counted, undefined, excluded) as InstructorPresenterSnapshot
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.deepEqual([methods.finalYes, methods.finalNo, methods.finalUnsure, methods.finalNone], [2, 1, 1, 1])
    const card = (presenter.cards ?? []).find((item) => item.id === "noticed")
    // the card's share rests on the answered rows: 2 "yes" of 4 answers
    assert.equal(card?.metric?.count, Number(methods.finalYes) + Number(methods.finalNo) + Number(methods.finalUnsure))
    assert.equal(card?.metric?.mean, 50)
    const P = "pages.instructorSession.results.presenter.labels"
    assert.equal(lookup(en, `${P}.paiFinalYes`), "Final question (complete runs in the class results): yes")
    assert.equal(lookup(de, `${P}.paiFinalYes`), "Schlussfrage (vollständige Durchgänge im Klassenergebnis): ja")
})

test("every label key of the presenter and every key of the task exists in both languages; the specification's sentences verbatim", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "pairedAssociateInterferencePresenter.ts"), "utf8")
    const keys = [...source.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => `pages.instructorSession.results.presenter.labels.${match[1]}`)
    assert.ok(keys.length > 60, `${keys.length} keys`)
    for (const match of source.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)) assert.match(match[1], /^pai[A-Z]/, match[1])
    const full = [
        ...keys,
        "pages.instructorSession.results.presenter.axes.paiCorrect",
        "pages.instructorSession.results.presenter.emptyStates.paired_associate_interference",
        "pages.instructorSession.results.presenter.smallGroupNotes.paired_associate_interference",
        "pages.instructorSession.results.presenter.annotations.paired_associate_interference_errors",
        "pages.instructorSession.results.presenter.annotations.paired_associate_interference_direction",
        "pages.instructorSession.results.presenter.levelCountsDescriptions.paired_associate_interference",
        "pages.instructorSession.results.presenter.methodsDescriptions.paired_associate_interference",
        "pages.instructorSession.results.presenter.methodsWarnings.paired_associate_interference_mixedLanguages",
        "pages.instructorSession.projector.taskPanel.paired_associate_interference",
        "pages.instructorSession.projector.taskPanelTitle.paired_associate_interference",
        "pages.instructorSession.design.paired_associate_interference.factors.pairRotation",
        "pages.instructorSession.design.paired_associate_interference.factorNames.pairRotation",
        ...["0", "1", "2", "3"].map((level) => `pages.instructorSession.design.paired_associate_interference.levels.${level}.name`),
        "pages.result.resultCard.heldPairedAssociateInterferenceInterrupted",
        "pages.result.classComparison.taskCaptions.paired_associate_interference"
    ]
    for (const key of full) {
        assert.equal(typeof lookup(en, key), "string", `en ${key}`)
        assert.equal(typeof lookup(de, key), "string", `de ${key}`)
    }
    const P = "pages.instructorSession.results.presenter"
    assert.equal(lookup(de, `${P}.emptyStates.paired_associate_interference`), "Noch keine vergleichbaren Durchgänge: Gebraucht werden beide Listen ohne Unterbrechung und mindestens vier gültige Fragen in jeder der vier Bedingungen.")
    assert.equal(lookup(en, `${P}.emptyStates.paired_associate_interference`), "No comparable runs yet: both lists without interruption and at least four valid questions in each of the four conditions are needed.")
    assert.equal(lookup(de, `${P}.smallGroupNotes.paired_associate_interference`), "Weniger als 20 Personen: Mit fünf Paaren je Bedingung ist das Intervall breit und schließt die Null oft ein, auch wenn der Effekt besteht.")
    assert.equal(lookup(de, `${P}.levelCountsDescriptions.paired_associate_interference`), "Nur Personen im Vergleich. Bei Hinweiswörtern aus nur einer Liste gibt es kein Wort der anderen Liste; dort steht immer 0.")
    assert.match(String(lookup(de, `${P}.methodsDescriptions.paired_associate_interference`)), /^Die Fragen zur ersten Liste kamen immer zuerst\. .* Auf Telefonen dauert das Tippen länger; die Zeitgrenze von zwölf Sekunden gilt für alle Geräte\.$/)
    assert.equal(lookup(de, `${P}.labels.paiRetroactive`), "Retroaktive Interferenz (erste Liste)")
    assert.equal(lookup(de, `${P}.labels.paiNoticedCard`), "Wiederkehrende Wörter angegeben (nach dem Test gefragt)")
    assert.equal(lookup(de, "pages.instructorSession.design.paired_associate_interference.factorNames.pairRotation"), "Fassung der Wortpaare")
    assert.equal(lookup(en, "pages.instructorSession.design.paired_associate_interference.levels.3.name"), "Version 4")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.paired_associate_interference"), "Aufbau zeigen")
    assert.equal(lookup(de, "pages.result.resultCard.heldPairedAssociateInterferenceInterrupted"), "Eine Lernliste wurde unterbrochen; deine Antworten gehen nicht in den Klassenvergleich ein. Die gemeinsame Auflösung folgt.")
    assert.equal(lookup(de, "pages.result.classComparison.taskCaptions.paired_associate_interference"), "Mittlere rückwirkende Störung der Klasse in Prozentpunkten: Hinweiswörter nur aus der ersten Liste minus Hinweiswörter aus beiden Listen. Ein Gruppenwert, keine Leistung.")
})

test("the own result's example: the first L1Ü unit of the own first list", () => {
    const summary = person(4, 2, 4, 3, { rotation: 3, seed: 2024 })
    const plan = buildPaiPlan(3, 2024)
    const firstB = plan.list1.find((unit) => paiCellOfUnit(unit, 3) === "B")!
    const unit = paiUnit(PAI_MATERIALS.de, firstB)
    assert.deepEqual(paiOwnExample(summary), { language: "de", cue: unit.cue, w1: unit.w1, w2: unit.w2 })
    assert.equal(paiOwnExample({}), null)
})

// --- the simulated class -------------------------------------------------------------------------------------------

test("a simulated class: fresh complete runs of the assigned rotation and the seed's language, consistent codes, counts, shares and differences", () => {
    const seed = person(4, 2, 4, 3, { language: "en" })
    const random = seededRandom(31)
    const rotations = new Set<string>()
    for (let index = 0; index < 40; index++) {
        const pairRotation = String(index % 4)
        const event = buildSimulatedSummaryEvent({
            version: "1.0", sessionCode: "SIMU", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: "1.0", summary: seed,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 20, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z"
        }, { rng: random, assignment: { pairRotation }, deviceClass: index % 2 === 0 ? "phone" : "laptop" })
        const summary = event.summary as Record<string, unknown>
        rotations.add(String(summary.pairRotation))
        assert.equal(summary.pairRotation, pairRotation)
        assert.equal(summary.language, "en")
        assert.equal(summary.complete, true)
        const decoded = decodePaiTestCodes(summary.testCodes)
        assert.equal(decoded.length, 20)
        assert.ok(decoded.every((entry) => entry.cell === paiCellOfUnit(entry.unit, Number(pairRotation))))
        const valid = PAI_CELLS.map((cell) => decoded.filter((entry) => entry.cell === cell && entry.code !== "h").length)
        const right = PAI_CELLS.map((cell) => decoded.filter((entry) => entry.cell === cell && (entry.code === "c" || entry.code === "f")).length)
        assert.equal(summary.validCounts, valid.join("|"))
        assert.equal(summary.correctCounts, right.join("|"))
        if (valid.every((count) => count >= 4)) {
            assert.equal(summary.riDiff, Number(((right[0] / valid[0] - right[1] / valid[1]) * 100).toFixed(2)))
        }
        assert.ok(Object.keys(summary).length <= 50)
    }
    assert.deepEqual([...rotations].sort(), ["0", "1", "2", "3"])
    const fromGerman = reconcileSimulatedPairedAssociateInterferenceSummary({ pairRotation: "2" }, {}, seededRandom(4))
    assert.equal(fromGerman.language, "de")
    assert.equal(fromGerman.pairRotation, "2")
    // a simulated class shows retroactive interference on average
    const many = Array.from({ length: 400 }, (_, index) => reconcileSimulatedPairedAssociateInterferenceSummary({ pairRotation: String(index % 4) }, { language: "de" }, seededRandom(1000 + index))).filter(isPaiComparable)
    assert.ok(many.length > 300)
    const ri = mean(many.map((summary) => summary.riDiff as number))
    assert.ok(ri > 5 && ri < 25, `mean RI ${ri}`)
})

// --- the task, the catalogue, the duration ----------------------------------------------------------------------------

test("the task: experimental, the specification's names, held and closed at the reveal, not ranked (Batch 5 F2), no settings, the stage", () => {
    const definition = getTaskDefinition(TASK)!
    assert.equal(definition.taskVersion, PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION)
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Remembering word pairs")
    assert.equal(definition.instructorName, "Proactive and retroactive interference: A–B, A–C word pairs")
    assert.equal(definition.description, "Pairs of words one after another, then type the second word for a given first word")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.minStage, { width: 280, height: 240 })
    assert.equal(lookup(de, "tasks.meta.paired_associate_interference.displayName"), "Wortpaare merken")
    assert.equal(lookup(de, "tasks.meta.paired_associate_interference.instructorName"), "Proaktive und retroaktive Interferenz: Wortpaare A–B, A–C")
    assert.equal(lookup(de, "tasks.meta.paired_associate_interference.distribution.label"), "Rückwirkende Störung: nur Liste 1 minus beide Listen (Punkte)")
    assert.equal(lookup(en, "tasks.meta.paired_associate_interference.mobileTouchHint"), "Watch the word pairs, then type the second word for each first word. Please hold the phone upright (portrait). Keep the page in front while the pairs are shown. The screen stays on where the browser allows it.")
    assert.equal(lookup(de, "tasks.meta.paired_associate_interference.mobileTouchHint"), "Sieh dir die Wortpaare an und tippe danach zu jedem ersten Wort das zweite ein. Halte das Telefon bitte hochkant. Lass die Seite im Vordergrund, solange die Paare zu sehen sind. Der Bildschirm bleibt an, wo der Browser es erlaubt.")
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "working_memory")
    assert.equal(library.teachingLevel, "Intermediate")
    assert.equal(library.isCoreTask, false)
    assert.equal(lookup(de, "tasks.library.paired_associate_interference.principle"), "Wortpaare lernen und später zu einem Wort das passende zweite Wort eintippen.")
    assert.match(String(lookup(de, "tasks.library.paired_associate_interference.teachingNote")), /^Die retroaktive Interferenz ist in dieser kurzen Fassung der erwartete Haupteffekt;/)
    assert.match(String(lookup(de, "tasks.library.paired_associate_interference.resultHint")), /^Hinweiswörter, die in beiden Listen mit verschiedenen zweiten Wörtern vorkamen,/)
    assert.equal(String(lookup(de, "tasks.library.paired_associate_interference.discussionQuestions")).split("\n").length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "proactive_retroactive_interference")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.19.1")
    assert.equal(wish?.taskName, TASK)
    assert.ok(TASK in taskDefinitions)
})

test("the duration: the model follows the runner's timing (typical 349.1 s, every answer at its limit 492.1 s); the catalogue shows 5-7 min, slow up to 9", () => {
    assert.equal(estimateTaskDurationMs(TASK), 349100)
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), 492100)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 5, max: 7, slowMax: 9 })
    // the numbers the model writes out are the runner's
    assert.equal(paiTimedStudyMs(), 1000 + 2 * 4500 + 2 * (1000 + 15 * 4500))
    assert.deepEqual([PAI_TIMING.LIST_LEAD_MS, PAI_TIMING.PAIR_MS, PAI_TIMING.PAIR_BLANK_MS, PAI_TIMING.ANSWER_LIMIT_MS, PAI_TIMING.QUESTION_GAP_MS, PAI_TIMING.TIMEOUT_NOTE_MS, PAI_TIMING.PRACTICE_FEEDBACK_MS, PAI_TIMING.END_MS, PAI_TIMING.ARM_MS], [1000, 4000, 500, 12000, 300, 500, 1500, 1500, 400])
    assert.deepEqual([PAI_STRUCTURE.LIST_PAIRS, PAI_STRUCTURE.BLOCK_QUESTIONS, PAI_STRUCTURE.PRACTICE_PAIRS, PAI_STRUCTURE.MIN_VALID_PER_CELL, PAI_STRUCTURE.SMALL_GROUP_LIMIT], [15, 10, 2, 4, 20])
    assert.deepEqual([PAI_TIMING.REBASE_AFTER_MS, PAI_TIMING.LATE_MARK_MS], [100, 500])
})

test("the runner uses the shared pieces (Lane C5, C6): one cued-recall field per block, the time bar above the cue, the shared scorer, the focus back on the field after \"Keep going\"", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "paired_associate_interference.tsx"), "utf8")
    const code = withoutComments(source)
    const count = (pattern: RegExp) => (code.match(pattern) ?? []).length
    assert.equal(count(/useCuedRecallField\(/g), 1)
    assert.equal(count(/<CuedRecallField\b/g), 1)
    assert.equal(count(/<CuedRecallTimeBar\b/g), 1)
    // the time bar stands before the cue in the question's stage
    assert.ok(code.indexOf("<CuedRecallTimeBar") < code.indexOf("id={cueId}"))
    assert.match(code, /limitMs: PAI_TIMING\.ANSWER_LIMIT_MS/)
    assert.match(code, /armMs: PAI_TIMING\.ARM_MS,/)
    assert.match(code, /emptySubmit: "prompt"/)
    assert.match(code, /maxChars: PAI_STRUCTURE\.MAX_ENTRY_CHARS/)
    assert.match(code, /dontKnowLabel=\{<span>Don’t know<\/span>\}/)
    assert.match(code, /buttons="below"/)
    assert.match(code, /labelledBy=\{`\$\{cueId\} \$\{labelId\}`\}/)
    assert.match(code, /paiCodeFromScorer\(scoreCuedAnswer\(record, paiScorerOptions\(question, run\.shown\)\)\)/)
    assert.match(code, /returnFocusRef=\{recall\.inputRef\}/)
    assert.match(code, /if \(isCuedRecallTarget\(event\.target\)\) return/)
    // no answer field of its own and nothing left of the core phase's stand-in
    assert.equal(count(/<input\b/g), 0)
    assert.doesNotMatch(source, /SEAM|[Ss]eam\b|interimScore|data-pai-input/)
    // every handler that leads into a question focuses the field inside its own click or key press (iOS keyboard)
    const body = (name: string) => {
        const start = code.indexOf(`const ${name} = `)
        assert.ok(start >= 0, name)
        return code.slice(start, code.indexOf("\n    }", start))
    }
    assert.match(body("startBlock"), /flushSync\([\s\S]*\}\)[\s\S]*focusField\(\)/)
    // the pause page's "Continue": the page goes and the stage is no longer inert first, then the field takes the focus
    assert.match(body("onContinueQuestion"), /flushSync\(\(\) => toGap\(run\)\)\s*focusField\(\)/)
    assert.match(body("onCancelEnd"), /focusField\(\)/)
    // under a question's pause page the stage (cue, field, buttons) is inert: mounted and enabled, but out of reach
    // of Tab, a screen reader and the end dialog's return of the focus
    assert.match(code, /data-pai-stage="question" inert=\{questionStep === "paused" \|\| undefined\}/)
    assert.equal(count(/\binert=/g), 1)
    // a hidden page: the question closes without a record and becomes technical (h); a record that arrives while
    // the page is hidden (the limit's timer ran first) is recoded the same way
    assert.match(body("interruptQuestion"), /closeField\(\)[\s\S]*code: "h"/)
    assert.match(body("onAnswer"), /document\.hidden\) \{\s*interruptQuestion\(run\)/)
})

test("the arm time of a question: Enter, \"Next\" and \"Don't know\" count from ARM_MS (400 ms) after the cue, as the runner sets the shared field", () => {
    const code = withoutComments(fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", "paired_associate_interference.tsx"), "utf8"))
    // the runner hands the specification's ARM_MS to the shared field (the field's default, 250 ms, is entry 44's)
    const start = code.indexOf("useCuedRecallField({")
    assert.ok(start >= 0)
    assert.match(code.slice(start, code.indexOf("})", start)), /armMs: PAI_TIMING\.ARM_MS,/)
    assert.equal(PAI_TIMING.ARM_MS, 400)
    assert.notEqual(PAI_TIMING.ARM_MS, CUED_DEFAULT_ARM_MS)
    // the field's rule with the task's settings: a press before 400 ms after the cue does nothing, from 400 ms it counts
    const settings = { armMs: PAI_TIMING.ARM_MS, emptySubmit: "prompt" as const, maxChars: PAI_STRUCTURE.MAX_ENTRY_CHARS }
    const onset = 1000
    const opened = cuedFieldStep(CUED_FIELD_INITIAL, { type: "open", onsetTs: onset, limitMs: PAI_TIMING.ANSWER_LIMIT_MS }, settings).state
    const typed = cuedFieldStep(opened, { type: "input", value: "Stempel" }, settings).state
    for (const how of ["enter", "button", "dontKnow"] as const) {
        for (const after of [0, CUED_DEFAULT_ARM_MS, PAI_TIMING.ARM_MS - 1]) {
            const early = cuedFieldStep(typed, { type: "submit", how, stamp: onset + after }, settings)
            assert.equal(early.outcome, "early", `${how} ${after} ms after the cue`)
            assert.equal(early.record, null)
            assert.equal(early.state.open, true)
            assert.equal(early.state.value, "Stempel")
        }
        const counted = cuedFieldStep(typed, { type: "submit", how, stamp: onset + PAI_TIMING.ARM_MS }, settings)
        assert.equal(counted.outcome, "ended", how)
        assert.equal(counted.record?.how, how)
        assert.equal(counted.record?.rtMs, PAI_TIMING.ARM_MS)
    }
    // so an answer's time in testCodes reads at least 4 tenths of a second
    assert.equal(formatPaiTestEntry({ cell: "A", unit: 1, code: "c", rtMs: PAI_TIMING.ARM_MS, timedOut: false }), "A01.c.4")
})

// --- texts ----------------------------------------------------------------------------------------------------------

// the runner strings shown before the final question (the specification's secrecy scan)
const FINAL_QUESTION_TEXTS = new Set([
    "One last question: did the second list contain words that had already been in the first list?",
    "Yes", "No", "Not sure", "Save answer", "Continue without answering", "Done. Thank you!"
])

test("the German runner texts: the specification's sentences (lower-case du), no breakable number and unit, nothing gives the design away before the final question", () => {
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions").exact
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    const summary = getRuntimeReplacementTable("de", TASK, "summary").exact
    assert.equal(runner["In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes."], "Gleich siehst du Wortpaare, eines nach dem anderen, jeweils vier Sekunden lang. Merke dir zu jedem ersten Wort das zweite Wort. Es kommen zwei Listen nacheinander. Danach siehst du jeweils das erste Wort eines Paares und tippst das zweite Wort ein: zuerst für die erste Liste, dann für die zweite. Wenn du unsicher bist, darfst du raten. Bitte mach dir keine Notizen.")
    assert.equal(instructions["Remembering word pairs"], "Wortpaare merken")
    assert.equal(runner["The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists."], "Die erste Liste ist vorbei. Gleich beginnt die zweite Liste mit 15 Wortpaaren. Merke dir auch diese Paare; später fragen wir nach beiden Listen.")
    assert.equal(runner["Don’t know"], "Weiß ich nicht")
    assert.equal(runner["Time is up"], "Zeit abgelaufen")
    assert.equal(runner["End the task now? Your answers will then not be analysed."], "Aufgabe jetzt beenden? Deine Antworten werden dann nicht ausgewertet.")
    assert.equal(runner["Please hold the phone upright: in landscape the on-screen keyboard covers the words."], "Halte das Telefon bitte hochkant: Im Querformat verdeckt die Bildschirmtastatur die Wörter.")
    assert.equal(summary["Retroactive interference"], "Rückwirkende Störung (retroaktiv)")
    for (const table of [instructions, runner, summary]) {
        for (const [english, german] of Object.entries(table)) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
            assert.doesNotMatch(german, /\b(Sie|Ihr|Ihre|Ihnen)\b/, `formal address: ${german}`)
        }
    }
    const forbiddenEn = ["interference", "proactive", "retroactive", "control condition", "in both lists", "from both lists", "repeat", "recur", "already been in the first list"]
    const forbiddenDe = ["interferenz", "proaktiv", "retroaktiv", "kontrollbedingung", "in beiden listen", "aus beiden listen", "wiederkehr", "wiederhol", "schon in der ersten liste"]
    // the task's own entries (the shared tables hold other tasks' words)
    const own = TASK_RUNTIME_COPY_DE[TASK]
    for (const table of [own.instructions?.exact ?? {}, own.runner?.exact ?? {}]) {
        for (const [english, german] of Object.entries(table)) {
            if (FINAL_QUESTION_TEXTS.has(english)) continue
            for (const word of forbiddenEn) assert.ok(!english.toLowerCase().includes(word), `${word} in ${english}`)
            for (const word of forbiddenDe) assert.ok(!german.toLowerCase().includes(word), `${word} in ${german}`)
        }
    }
    // the allowed sentence of the break names both lists
    assert.ok(runner["The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists."].includes("beiden Listen"))
})

test("the task's own message texts keep their numbers and units together and cite only the checked literature (LITERATURE-CHECK 43)", () => {
    const keys = [
        "tasks.meta.paired_associate_interference.mobileTouchHint",
        "tasks.library.paired_associate_interference.studentAction",
        "tasks.library.paired_associate_interference.projectorOutput",
        "tasks.library.paired_associate_interference.lectureHallFit",
        "tasks.library.paired_associate_interference.teachingNote",
        "tasks.library.paired_associate_interference.resultHint",
        "pages.result.classComparison.taskCaptions.paired_associate_interference",
        "pages.instructorSession.results.presenter.methodsDescriptions.paired_associate_interference",
        "pages.instructorSession.results.presenter.annotations.paired_associate_interference_errors",
        "pages.instructorSession.results.presenter.labels.paiLatePairs",
        "pages.instructorSession.results.presenter.labels.paiPairMs"
    ]
    const allowed = ["Barnes & Underwood, 1959", "Postman & Underwood, 1973", "Melton und Irwin (1940)", "Melton and Irwin (1940)", "Wahlheim & Jacoby, 2013", "Jacoby et al., 2015", "Kliegl & Bäuml, 2021"]
    for (const messages of [en, de]) {
        for (const key of keys) {
            const value = String(lookup(messages, key))
            assert.doesNotMatch(value, BREAKABLE_UNIT, value)
            assert.doesNotMatch(value, /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i, value)
            // every year in a citation belongs to a whitelisted citation
            let rest = value
            for (const citation of allowed) rest = rest.split(citation).join("")
            assert.doesNotMatch(rest, /\b(19|20)\d\d\b/, `${key}: ${rest}`)
        }
    }
    // no figure of Wahlheim (2014) anywhere (UNCONFIRMED, L43-13)
    const all = JSON.stringify(lookup(en, "tasks.library.paired_associate_interference")) + JSON.stringify(lookup(de, "tasks.library.paired_associate_interference"))
    assert.ok(!all.includes("Wahlheim, 2014") && !all.includes("Wahlheim (2014)"))
})
