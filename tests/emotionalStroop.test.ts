import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { allocateAssignment, createAssignmentState, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import type { SummaryEvent } from "../src/lib/apiContract"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"
import {
    buildEsBlock,
    buildEsPracticeRound,
    buildEsRunPlan,
    classifyEsTrial,
    computeEmotionalStroopSummary,
    decodeEsTrials,
    drawEsSimulationProfile,
    encodeEsTrial,
    esPositionMedian,
    isEsBlockOrder,
    parseEsBlockOrder,
    reconcileSimulatedEmotionalStroopSummary,
    simulateEsRecords,
    type EsAbortPhase,
    type EsEndRecord,
    type EsMethod,
    type EsRecord,
    type EsTrialRecord
} from "../src/lib/tasks/emotionalStroopLogic"
import { allEsStimulusStrings, ES_COLOUR_ORDER, ES_COLOURS, ES_MATERIALS, ES_PRACTICE_STRING, esCategoryOf, esLanguageOf, esMeanLetters, type EsLanguage } from "../src/lib/tasks/emotionalStroopMaterials"
import { emotionalStroopEmptyKey, emotionalStroopPresenter, ES_PRESENTER_KEYS } from "../src/lib/tasks/emotionalStroopPresenter"
import { buildInstructorPresenterData, buildPairedContrast, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { SP_WORD_POOLS } from "../src/lib/tasks/serialPositionLogic"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    EMOTIONAL_STROOP_TASK_VERSION,
    ES_BLOCK_ORDERS,
    ES_COLOUR_IDS,
    ES_MATERIAL_VERSIONS,
    ES_SET_IDS,
    ES_STRUCTURE,
    ES_TIMING,
    taskDefinitions,
    type EsBlockOrder,
    type EsColourId,
    type EsSetId
} from "../src/lib/tasks/taskMetadata"
import { longestRun } from "../src/lib/tasks/taskSequence"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

// the server's limits (src/lib/server/summaryEvent.ts, api/summary/route.ts) and the task's own target
const SUMMARY_KEY_LIMIT = 50
const SUMMARY_STRING_LIMIT = 400
const BODY_LIMIT_BYTES = 16 * 1024

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}
const source = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- helpers: hand-made runs ----------------------------------------------------------------------

interface RunOptions {
    blockOrder?: EsBlockOrder
    language?: EsLanguage
    seed?: number
    // the time of every answer of a set (ms), by the trial's index in its block
    rt?: (set: EsSetId, index: number) => number | null
    // a wrong colour for these indices of a set
    wrong?: (set: EsSetId, index: number) => boolean
    technical?: (set: EsSetId, index: number) => "hidden" | "blur" | null
    // only this many main trials shown, then the run ends with End task
    abortAfter?: number
    // where End task was confirmed (default "main")
    abortPhase?: EsAbortPhase
    skipped?: boolean
    repeat?: boolean
    // the correct answers of every finished practice round
    practiceCorrect?: number[]
    // the rounds started (default: the finished ones)
    practiceRounds?: number
    // the time of every practice answer (ms; default 600)
    practiceRt?: (round: number, index: number) => number
    // how every answer was given (default "key")
    method?: EsMethod
}

function otherColour(colour: EsColourId): EsColourId {
    return ES_COLOUR_IDS[(ES_COLOUR_IDS.indexOf(colour) + 1) % 4]
}

function runRecords(options: RunOptions = {}): EsRecord[] {
    const blockOrder = options.blockOrder ?? "E1-N1-N2-E2"
    const language = options.language ?? "de"
    const seed = options.seed ?? 12345
    const plan = buildEsRunPlan(seed, blockOrder, language)
    const records: EsRecord[] = []
    const practiceCorrect = options.practiceCorrect ?? [12]
    const method = options.method ?? "key"
    if (!options.skipped) {
        practiceCorrect.forEach((correct, roundIndex) => {
            plan.practice[roundIndex].forEach((item, index) => {
                records.push({ kind: "trial", isPractice: true, practiceRound: roundIndex + 1, block: 0, position: index + 1, set: null, wordIndex: null, word: item.word, colour: item.colour, response: index < correct ? item.colour : otherColour(item.colour), rtMs: options.practiceRt?.(roundIndex + 1, index) ?? 600, technical: null, method, earlyPresses: 0 })
            })
        })
    }
    let shown = 0
    if (!options.skipped) {
        plan.blocks.forEach((block, blockIndex) => {
            block.forEach((item, index) => {
                if (options.abortAfter !== undefined && shown >= options.abortAfter) return
                shown += 1
                const set = item.set as EsSetId
                const technical = options.technical?.(set, index) ?? null
                const rt = options.rt ? options.rt(set, index) : 600
                const response = technical !== null || rt === null ? null : options.wrong?.(set, index) ? otherColour(item.colour) : item.colour
                records.push({ kind: "trial", isPractice: false, practiceRound: null, block: blockIndex + 1, position: index + 1, set, wordIndex: item.wordIndex, word: item.word, colour: item.colour, response, rtMs: response === null ? null : rt, technical, method: response === null ? null : method, earlyPresses: 0 })
            })
        })
    }
    // the runner keeps the planned blocks only once the main part has started
    const mainStarted = !options.skipped && options.abortPhase !== "practice" && options.abortPhase !== "afterPractice"
    const end: EsEndRecord = {
        kind: "end",
        language,
        materialVersion: ES_MATERIAL_VERSIONS[language],
        blockOrder,
        orderSeed: seed,
        skipped: options.skipped === true,
        aborted: options.abortAfter !== undefined,
        abortPhase: options.abortAfter !== undefined ? options.abortPhase ?? "main" : null,
        repeat: options.repeat === true,
        practiceRounds: options.skipped ? 0 : options.practiceRounds ?? practiceCorrect.length,
        practiceCorrect: options.skipped ? [] : practiceCorrect,
        durationSec: mainStarted ? 190 : null,
        ...(mainStarted ? { plannedBlocks: plan.blocks.map((block) => block.map((item) => ({ colour: item.colour, wordIndex: item.wordIndex }))) } : {})
    }
    records.push(end)
    return records
}

// a run whose blocks have exactly these medians (every answer of a set at its value)
function runWithMedians(medians: Record<EsSetId, number>, options: RunOptions = {}): Record<string, unknown> {
    return { ...computeEmotionalStroopSummary(runRecords({ ...options, rt: (set) => medians[set] })) }
}

const presenterOf = (summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData("emotional_stroop", summaries, {}, excluded) as InstructorPresenterSnapshot

// --- material -------------------------------------------------------------------------------------

test("material: the German pool is the specification's 24 words in four sets, verbatim; versions frozen", () => {
    assert.deepEqual(ES_MATERIALS.de.sets, {
        E1: ["Gefahr", "Angriff", "Panik", "Drohung", "Furcht", "Verlust"],
        E2: ["Unfall", "Schrecken", "Gewalt", "Kummer", "Bedrohung", "Versagen"],
        N1: ["Fenster", "Teppich", "Ordner", "Schublade", "Becher", "Kalender"],
        N2: ["Schlüssel", "Gardine", "Mappe", "Klammer", "Regal", "Kiste"]
    })
    assert.deepEqual(ES_MATERIAL_VERSIONS, { de: "estroop-de-1", en: "estroop-en-1" })
    assert.equal(ES_MATERIALS.de.version, "estroop-de-1")
    assert.equal(ES_MATERIALS.en.version, "estroop-en-1")
    assert.equal(EMOTIONAL_STROOP_TASK_VERSION, "1.0")
    assert.equal(ES_PRACTICE_STRING, "####")
    assert.equal(esLanguageOf("de"), "de")
    assert.equal(esLanguageOf("en"), "en")
    assert.equal(esLanguageOf("fr"), "en")
})

const STRICT_COLOUR_TERMS = ["blue", "green", "orange", "violet", "red", "yellow", "black", "white", "grey", "gray", "brown", "pink", "purple", "lime", "rose", "olive", "plum", "gold", "silver", "cream", "navy", "coral", "blau", "grün", "rot", "gelb", "violett", "schwarz", "weiß", "grau", "braun", "rosa", "lila", "gold", "silber"]

test("material: both pools keep the pool rules (counts, lengths, no colour terms, no duplicates, initial capital)", () => {
    // v0.22.0 (Batch 7, B2): the material languages from the material registry (de, en today)
    for (const language of materialLanguagesOf("emotional_stroop") as readonly ("de" | "en")[]) {
        const material = ES_MATERIALS[language]
        const words = ES_SET_IDS.flatMap((set) => material.sets[set])
        assert.equal(words.length, 24, language)
        assert.equal(new Set(words.map((word) => word.toLowerCase())).size, 24, `${language}: no duplicates`)
        for (const set of ES_SET_IDS) assert.equal(material.sets[set].length, ES_STRUCTURE.WORDS_PER_SET)
        for (const word of words) {
            assert.ok([...word].length <= 10, `${word}: at most 10 letters`)
            assert.match(word, /^\p{Lu}\p{Ll}+$/u, `${word}: initial capital, letters only`)
            assert.ok(!STRICT_COLOUR_TERMS.some((term) => word.toLowerCase().includes(term)), `${word}: no colour term`)
        }
    }
    // the English pool: no diacritics; E1 holds the content note's two words
    const english = ES_SET_IDS.flatMap((set) => ES_MATERIALS.en.sets[set])
    for (const word of english) assert.match(word, /^[A-Z][a-z]+$/, word)
    assert.ok(ES_MATERIALS.en.sets.E1.includes("Danger") && ES_MATERIALS.en.sets.E1.includes("Loss"))
    assert.ok(ES_MATERIALS.de.sets.E1.includes("Gefahr") && ES_MATERIALS.de.sets.E1.includes("Verlust"))
})

test("material: the English pool's letter counts match the rules (categories within 0.5, every set within 1 of every other)", () => {
    const sets = ES_MATERIALS.en.sets
    const neg = esMeanLetters([...sets.E1, ...sets.E2])
    const neu = esMeanLetters([...sets.N1, ...sets.N2])
    assert.ok(Math.abs(neg - neu) <= 0.5, `${neg} vs ${neu}`)
    const means = ES_SET_IDS.map((set) => esMeanLetters(sets[set]))
    assert.ok(Math.max(...means) - Math.min(...means) <= 1 + 1e-9, means.join(", "))
    // the German pool as the specification states it (own count): 6.83 vs 6.75
    assert.equal(Number(esMeanLetters([...ES_MATERIALS.de.sets.E1, ...ES_MATERIALS.de.sets.E2]).toFixed(2)), 6.83)
    assert.equal(Number(esMeanLetters([...ES_MATERIALS.de.sets.N1, ...ES_MATERIALS.de.sets.N2]).toFixed(2)), 6.75)
    // no new overlap with the English recall pool of serial position
    const recall = new Set([...SP_WORD_POOLS.en.A, ...SP_WORD_POOLS.en.B, ...SP_WORD_POOLS.en.practice].map((word) => word.toLowerCase()))
    for (const word of ES_SET_IDS.flatMap((set) => sets[set])) assert.ok(!recall.has(word.toLowerCase()), word)
})

test("material: the four colours are the specification's, in the field order F G H J", () => {
    assert.deepEqual(ES_COLOUR_ORDER, [...ES_COLOUR_IDS])
    assert.deepEqual(ES_COLOURS.map((colour) => [colour.id, colour.hex, colour.key]), [["blue", "#2563EB", "F"], ["green", "#15803D", "G"], ["orange", "#C2410C", "H"], ["violet", "#7E22CE", "J"]])
})

test("material: no runtime-copy table changes a stimulus string (both pools, the practice string), and no table has one as a key", () => {
    const stimuli = [...allEsStimulusStrings(ES_MATERIALS.de), ...allEsStimulusStrings(ES_MATERIALS.en)]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "emotional_stroop", section)
            for (const word of stimuli) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
    const allKeys = new Set<string>()
    for (const entry of Object.values(TASK_RUNTIME_COPY_DE)) {
        for (const section of [entry.instructions, entry.runner, entry.summary]) {
            for (const key of Object.keys(section?.exact ?? {})) allKeys.add(key)
            for (const key of Object.keys(section?.substring ?? {})) allKeys.add(key)
        }
    }
    for (const word of stimuli) assert.ok(!allKeys.has(word), word)
    // the German copy of the runner's own texts
    const runner = getRuntimeReplacementTable("de", "emotional_stroop", "runner")
    const deRunner = (text: string) => applyRuntimeReplacements(text, runner)
    assert.deepEqual(["Blue", "Green", "Orange", "Violet"].map(deRunner), ["Blau", "Grün", "Orange", "Violett"])
    assert.deepEqual(["Correct", "Other colour", "Please answer faster"].map(deRunner), ["Richtig", "Andere Farbe", "Bitte schneller antworten"])
    assert.equal(deRunner("This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time."), "In dieser Aufgabe kommen auch unangenehme Wörter vor, zum Beispiel zu Gefahr und Verlust. Du kannst die Teilnahme jederzeit beenden.")
    const instructions = getRuntimeReplacementTable("de", "emotional_stroop", "instructions")
    assert.equal(applyRuntimeReplacements("Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.", instructions),
        "Drücke die Taste oder tippe auf das Feld für die Schriftfarbe. Reagiere möglichst schnell und richtig. Die Bedeutung des Wortes ist für deine Antwort unwichtig.")
    const summary = getRuntimeReplacementTable("de", "emotional_stroop", "summary")
    assert.equal(applyRuntimeReplacements("Too few correct and timely usable answers for this comparison.", summary), "Zu wenige richtige und zeitlich verwertbare Antworten für diesen Vergleich.")
})

// --- the plan ---------------------------------------------------------------------------------------

test("plan: over 10,000 seeds every block holds its six words once in each colour, colour runs of at most 3 and no word twice in a row", () => {
    const random = (seed: number) => {
        let state = seed
        return () => {
            state = (state * 1103515245 + 12345) % 2147483648
            return state / 2147483648
        }
    }
    for (let seed = 1; seed <= 10000; seed++) {
        const set = ES_SET_IDS[seed % 4]
        const language: EsLanguage = seed % 2 === 0 ? "de" : "en"
        const block = buildEsBlock(set, language, random(seed))
        assert.equal(block.length, ES_STRUCTURE.TRIALS_PER_BLOCK)
        const pairs = new Set(block.map((item) => `${item.wordIndex}:${item.colour}`))
        assert.equal(pairs.size, 24, `seed ${seed}`)
        for (const colour of ES_COLOUR_IDS) assert.equal(block.filter((item) => item.colour === colour).length, 6)
        assert.ok(longestRun(block, (item) => item.colour) <= ES_STRUCTURE.MAX_COLOUR_RUN, `seed ${seed}`)
        for (let index = 1; index < block.length; index++) assert.notEqual(block[index].wordIndex, block[index - 1].wordIndex, `seed ${seed}`)
        assert.ok(block.every((item) => item.set === set && item.word === ES_MATERIALS[language].sets[set][item.wordIndex as number]))
        if (seed % 10 === 0) {
            const practice = buildEsPracticeRound(random(seed))
            assert.equal(practice.length, 12)
            for (const colour of ES_COLOUR_IDS) assert.equal(practice.filter((item) => item.colour === colour).length, 3)
            assert.ok(longestRun(practice, (item) => item.colour) <= 3)
            assert.ok(practice.every((item) => item.word === "####" && item.set === null))
        }
    }
})

test("plan: one seed gives the same run; the blocks follow the assigned order with 48 negative and 48 neutral trials", () => {
    const first = buildEsRunPlan(777, "N2-E2-E1-N1", "de")
    const again = buildEsRunPlan(777, "N2-E2-E1-N1", "de")
    assert.deepEqual(first, again)
    assert.deepEqual(first.order, ["N2", "E2", "E1", "N1"])
    assert.deepEqual(first.blocks.map((block) => block[0].set), ["N2", "E2", "E1", "N1"])
    const all = first.blocks.flat()
    assert.equal(all.length, 96)
    assert.equal(all.filter((item) => item.set && esCategoryOf(item.set) === "neg").length, 48)
    // every word four times, once in each colour
    for (const set of ES_SET_IDS) {
        for (let wordIndex = 0; wordIndex < 6; wordIndex++) {
            const shown = all.filter((item) => item.set === set && item.wordIndex === wordIndex)
            assert.deepEqual(shown.map((item) => item.colour).sort(), [...ES_COLOUR_IDS].sort())
        }
    }
    assert.equal(first.practice.length, 2)
    assert.notDeepEqual(buildEsRunPlan(778, "N2-E2-E1-N1", "de"), first)
})

// --- the design -------------------------------------------------------------------------------------

test("design: the server balances the four orders (a counterbalance only) in hidden blocks of four, one fixed order per client", () => {
    const definition = taskDefinitions.emotional_stroop
    const design = getAssignmentDesign(definition, {})
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design?.condition, undefined)
    assert.deepEqual(design?.counterbalance?.map((factor) => [factor.key, [...factor.levels]]), [["blockOrder", ["E1-N1-N2-E2", "N1-E1-E2-N2", "E2-N2-N1-E1", "N2-E2-E1-N1"]]])
    const state = createAssignmentState(design!)
    const assigned = Array.from({ length: 8 }, (_, index) => allocateAssignment(design!, state, `client-${index}`).blockOrder)
    for (const order of ES_BLOCK_ORDERS) assert.equal(assigned.filter((value) => value === order).length, 2, order)
    // the first four starts hold every order once
    assert.equal(new Set(assigned.slice(0, 4)).size, 4)
    assert.equal(allocateAssignment(design!, state, "client-3").blockOrder, assigned[3])
    // ABBA / BAAB: each category at a mean position of 2.5, every set once at every position
    for (const order of ES_BLOCK_ORDERS) {
        const sets = parseEsBlockOrder(order)!
        const positions = (category: "neg" | "neu") => sets.map((set, index) => (esCategoryOf(set) === category ? index + 1 : 0)).filter(Boolean)
        assert.equal(positions("neg").reduce((a, b) => a + b, 0) / 2, 2.5)
        assert.equal(positions("neu").reduce((a, b) => a + b, 0) / 2, 2.5)
    }
    for (let position = 0; position < 4; position++) {
        assert.deepEqual(ES_BLOCK_ORDERS.map((order) => parseEsBlockOrder(order)![position]).sort(), [...ES_SET_IDS].sort())
    }
    assert.ok(isEsBlockOrder("E2-N2-N1-E1"))
    assert.ok(!isEsBlockOrder("E1-E2-N1-N2"))
})

// --- scoring ----------------------------------------------------------------------------------------

test("scoring: the specification's example: E-block medians 620/640, N-block medians 590/610 give +30 ms", () => {
    const summary = runWithMedians({ E1: 620, E2: 640, N1: 590, N2: 610 })
    assert.equal(summary.negMs, 630)
    assert.equal(summary.neuMs, 600)
    assert.equal(summary.contrastMs, 30)
    assert.equal(summary.contrastReason, null)
    assert.equal(summary.medE1, 620)
    assert.equal(summary.medN2, 610)
    assert.equal(summary.complete, true)
    assert.equal(summary.mainTrials, 96)
    assert.equal(summary.errNegPct, 0)
    assert.equal(summary.errNeuPct, 0)
    assert.equal(summary.correctByBlock, "24|24|24|24")
    assert.equal(summary.validByBlock, "24|24|24|24")
    assert.equal(summary.language, "de")
    assert.equal(summary.materialVersion, "estroop-de-1")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // the block order maps the set medians to positions
    assert.deepEqual([1, 2, 3, 4].map((position) => esPositionMedian(summary, position)), [620, 590, 610, 640])
})

test("scoring: the boundaries 199 / 200 / 1800 / 1801 ms are decided on the stored integer", () => {
    const trial = (rtMs: number | null, response: EsColourId | null = "blue") => classifyEsTrial({ colour: "blue", response, rtMs, technical: null })
    assert.deepEqual(trial(199), { outcome: "fast", correctColour: true, validRt: false, error: false })
    assert.deepEqual(trial(200), { outcome: "correct", correctColour: true, validRt: true, error: false })
    assert.deepEqual(trial(1800), { outcome: "correct", correctColour: true, validRt: true, error: false })
    assert.deepEqual(trial(1801), { outcome: "timeout", correctColour: false, validRt: false, error: true })
    assert.deepEqual(trial(null, null), { outcome: "timeout", correctColour: false, validRt: false, error: true })
    // a fast answer with another colour is an error; a technical trial never counts as correct
    assert.deepEqual(trial(150, "green"), { outcome: "fast", correctColour: false, validRt: false, error: true })
    assert.deepEqual(trial(500, "green"), { outcome: "wrong", correctColour: false, validRt: false, error: true })
    assert.deepEqual(classifyEsTrial({ colour: "blue", response: null, rtMs: null, technical: "hidden" }), { outcome: "technical", correctColour: false, validRt: false, error: false })
})

test("scoring: a measured 0 stays 0, a negative contrast stands, both apart from a missing value", () => {
    const zero = runWithMedians({ E1: 600, E2: 610, N1: 600, N2: 610 })
    assert.equal(zero.contrastMs, 0)
    assert.ok(!Object.is(zero.contrastMs, -0))
    assert.equal(zero.contrastReason, null)
    const negative = runWithMedians({ E1: 580, E2: 590, N1: 600, N2: 610 })
    assert.equal(negative.contrastMs, -20)
    const missing = computeEmotionalStroopSummary(runRecords({ abortAfter: 30 }))
    assert.equal(missing.contrastMs, null)
    assert.equal(missing.contrastReason, "aborted")
})

test("scoring: 17 correct in a block or 11 valid times leave the headline empty with the right reason; technical trials are not correct but leave the error denominator", () => {
    // 7 wrong answers in E1: 17 correct
    const accuracy = computeEmotionalStroopSummary(runRecords({ wrong: (set, index) => set === "E1" && index < 7 }))
    assert.equal(accuracy.contrastMs, null)
    assert.equal(accuracy.contrastReason, "blockAccuracy")
    assert.equal(accuracy.correctByBlock, "17|24|24|24")
    assert.equal(accuracy.wrongByBlock, "7|0|0|0")
    // 6 wrong: 18 correct (admitted)
    assert.equal(computeEmotionalStroopSummary(runRecords({ wrong: (set, index) => set === "E1" && index < 6 })).contrastReason, null)
    // 13 answers under 200 ms with the right colour: 24 correct, 11 valid times
    const rt = computeEmotionalStroopSummary(runRecords({ rt: (set, index) => (set === "N1" && index < 13 ? 150 : 600) }))
    assert.equal(rt.contrastReason, "blockRt")
    assert.equal(rt.correctByBlock, "24|24|24|24")
    assert.equal(rt.validByBlock, "24|11|24|24")
    assert.equal(rt.fastByBlock, "0|13|0|0")
    // a right colour under 200 ms is not an error
    assert.equal(rt.errNeuPct, 0)
    // 6 technical trials in E2 (18 correct of 24 are still enough), 2 timeouts in E1
    const technical = computeEmotionalStroopSummary(runRecords({
        technical: (set, index) => (set === "E2" && index < 6 ? (index % 2 === 0 ? "hidden" : "blur") : null),
        rt: (set, index) => (set === "E1" && index < 2 ? null : 600)
    }))
    assert.equal(technical.correctByBlock, "22|24|24|18")
    assert.equal(technical.technicalByBlock, "0|0|0|6")
    assert.equal(technical.timeoutByBlock, "2|0|0|0")
    assert.equal(technical.techHidden, 3)
    assert.equal(technical.techBlur, 3)
    // negative: 2 timeouts over 48 − 6 technical
    assert.equal(technical.errNegPct, Number(((2 / 42) * 100).toFixed(1)))
    assert.equal(technical.contrastReason, null)
    // 7 technical trials: 17 correct, the block fails the conservative admission
    assert.equal(computeEmotionalStroopSummary(runRecords({ technical: (set, index) => (set === "E2" && index < 7 ? "hidden" : null) })).contrastReason, "blockAccuracy")
})

test("scoring: skipped, ended and repeated runs keep their flags; practice rounds and the pass are stored", () => {
    const skipped = computeEmotionalStroopSummary(runRecords({ skipped: true }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.contrastReason, "skipped")
    assert.equal(skipped.mainTrials, 0)
    assert.equal(skipped.correctByBlock, "0|0|0|0")
    assert.equal(skipped.trialsB1, "")
    const ended = computeEmotionalStroopSummary(runRecords({ abortAfter: 30, practiceCorrect: [7, 10] }))
    assert.equal(ended.aborted, true)
    assert.equal(ended.abortPhase, "main")
    assert.equal(ended.complete, false)
    assert.equal(ended.mainTrials, 30)
    assert.equal(ended.errNegPct, null)
    assert.equal(ended.practiceRounds, 2)
    assert.equal(ended.practiceCorrect, "7|10")
    assert.equal(ended.practicePassed, true)
    // the planned trials that were not shown stay in the codes
    assert.equal(decodeEsTrials(ended.trialsB2).length, 24)
    assert.equal(decodeEsTrials(ended.trialsB2).filter((trial) => trial.outcome === ".").length, 18)
    assert.equal(decodeEsTrials(ended.trialsB3).every((trial) => trial.outcome === "."), true)
    const failed = computeEmotionalStroopSummary(runRecords({ practiceCorrect: [6, 8] }))
    assert.equal(failed.practicePassed, false)
    const repeated = computeEmotionalStroopSummary(runRecords({ repeat: true }))
    assert.equal(repeated.repeat, true)
    assert.equal(repeated.qualityExclude, true)
    assert.equal(computeEmotionalStroopSummary(runRecords()).qualityExclude, false)
})

test("codes: every trial is encoded compactly and decodes back", () => {
    assert.equal(encodeEsTrial({ wordIndex: 3, colour: "blue", response: "blue", rtMs: 642, technical: null }), "3bbc642")
    assert.equal(encodeEsTrial({ wordIndex: 5, colour: "orange", response: null, rtMs: null, technical: null }), "5o-t")
    assert.equal(encodeEsTrial({ wordIndex: 0, colour: "green", response: "violet", rtMs: 711, technical: null }), "0gvw711")
    assert.equal(encodeEsTrial({ wordIndex: 2, colour: "orange", response: "orange", rtMs: 187, technical: null }), "2oof187")
    assert.equal(encodeEsTrial({ wordIndex: 4, colour: "blue", response: null, rtMs: null, technical: "hidden" }), "4b-h")
    assert.equal(encodeEsTrial({ wordIndex: 4, colour: "blue", response: null, rtMs: null, technical: "blur" }), "4b-u")
    assert.equal(encodeEsTrial({ wordIndex: null, colour: "violet", response: "violet", rtMs: 455, technical: null }), "#vvc455")
    const records = runRecords({ rt: (set, index) => 400 + index * 50, wrong: (set, index) => index === 3, technical: (set, index) => (index === 5 ? "blur" : null) })
    const summary = computeEmotionalStroopSummary(records)
    const main = records.filter((record): record is EsTrialRecord => record.kind === "trial" && !record.isPractice)
    for (const [position, key] of (["trialsB1", "trialsB2", "trialsB3", "trialsB4"] as const).entries()) {
        const decoded = decodeEsTrials(summary[key])
        const own = main.filter((trial) => trial.block === position + 1)
        assert.equal(decoded.length, 24)
        decoded.forEach((trial, index) => {
            assert.equal(trial.wordIndex, own[index].wordIndex)
            assert.equal(trial.colour, own[index].colour)
            assert.equal(trial.response, own[index].response)
            assert.equal(trial.rtMs, own[index].rtMs)
        })
    }
    assert.equal(summary.trialsPractice.split("|").length, 12)
})

test("summary limits: at most 50 keys, every string at most 400 characters, the body under 16 KB, also in the worst case", () => {
    // the longest codes: every answer of a four-digit time (1000 to 1800 ms), in both practice
    // rounds too, wrong colours, assistive input and the longest reason
    const fourDigits = (index: number) => 1000 + (index * 37) % 800
    const worst = computeEmotionalStroopSummary(runRecords({ rt: (set, index) => fourDigits(index), practiceRt: (round, index) => fourDigits(index + round), practiceCorrect: [8, 12], wrong: (set, index) => set === "E1" && index < 7, method: "assistive", blockOrder: "N2-E2-E1-N1", language: "en" }))
    // the longest abort phase (the practice strings at their maximum, no main trial)
    const endedAfterPractice = computeEmotionalStroopSummary(runRecords({ abortAfter: 0, abortPhase: "afterPractice", practiceRt: (round, index) => fourDigits(index + round), practiceCorrect: [8, 7], method: "assistive", language: "en" }))
    assert.equal(worst.inputMode, "assistive")
    assert.equal(worst.contrastReason, "blockAccuracy")
    assert.equal(endedAfterPractice.abortPhase, "afterPractice")
    // 24 codes of 8 characters per block, two practice rounds of 12: 2 x (12 x 8 + 11) + 1 = 215
    for (const key of ["trialsB1", "trialsB2", "trialsB3", "trialsB4"] as const) assert.equal(worst[key].length, 24 * 8 + 23, key)
    assert.equal(worst.trialsPractice.length, 2 * (12 * 8 + 11) + 1)
    assert.equal(endedAfterPractice.trialsPractice.length, 2 * (12 * 8 + 11) + 1)
    for (const summary of [worst, endedAfterPractice]) {
        const keys = Object.keys(summary)
        assert.ok(keys.length <= SUMMARY_KEY_LIMIT, `${keys.length} keys`)
        for (const [key, value] of Object.entries(summary)) {
            if (typeof value === "string") assert.ok(value.length <= SUMMARY_STRING_LIMIT, `${key}: ${value.length}`)
        }
        const body = JSON.stringify({ version: "1.0", sessionCode: "ABCDEF", clientId: "x".repeat(36), summaryId: "y".repeat(36), taskName: "emotional_stroop", taskVersion: "1.0", summary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "u".repeat(400), viewportWidth: 1280, viewportHeight: 800, deviceClass: "laptop" }, sentAtIso: "2026-10-23T10:00:00.000Z" })
        assert.ok(Buffer.byteLength(body, "utf8") < BODY_LIMIT_BYTES, `${Buffer.byteLength(body, "utf8")} bytes`)
    }
    // the main keys are in every summary (null allowed), skipped and ended ones too
    for (const summary of [worst, computeEmotionalStroopSummary(runRecords({ skipped: true })), computeEmotionalStroopSummary(runRecords({ abortAfter: 0 }))]) {
        for (const key of ["contrastMs", "blockOrder", "language", "materialVersion"]) assert.ok(key in summary, key)
    }
})

// --- the class view ---------------------------------------------------------------------------------

test("presenter: the hero is the mean of the personal contrasts; the figure's two series rest on the same persons; the paired panel equals the hero", () => {
    const people = [
        runWithMedians({ E1: 620, E2: 640, N1: 590, N2: 610 }),
        runWithMedians({ E1: 700, E2: 700, N1: 690, N2: 690 }, { blockOrder: "N1-E1-E2-N2", seed: 2 }),
        runWithMedians({ E1: 560, E2: 580, N1: 600, N2: 600 }, { blockOrder: "E2-N2-N1-E1", seed: 3, language: "en" })
    ]
    // a run below the admission: out of the hero and the figure
    const low = { ...computeEmotionalStroopSummary(runRecords({ wrong: (set, index) => set === "N2" && index < 10 })) }
    const presenter = presenterOf([...people, low])
    assert.equal(presenter.hero.metric?.count, 3)
    assert.equal(Number(presenter.hero.metric?.mean.toFixed(3)), Number(((30 + 10 - 30) / 3).toFixed(3)))
    assert.ok((presenter.hero.metric?.ciLow ?? 0) < 0 && (presenter.hero.metric?.ciHigh ?? 0) > 0)
    assert.deepEqual(presenter.plot?.series.map((series) => series.metric?.count), [3, 3])
    assert.equal(presenter.plot?.titleKey, "pages.instructorSession.results.presenter.labels.esFigureTitle")
    const paired = buildPairedContrast("emotional_stroop", [...people, low])!
    assert.equal(paired.pairs.length, 3)
    assert.equal(Number(paired.stats!.meanDiff.toFixed(3)), Number(presenter.hero.metric!.mean.toFixed(3)))
    // the interval contains 0: the specification's sentence
    assert.equal(presenter.heroNoteKey, ES_PRESENTER_KEYS.heroNote)
    // the teaching note under the figure
    assert.deepEqual(presenter.annotations?.map((annotation) => annotation.key), [ES_PRESENTER_KEYS.teaching])
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]).filter(([, count]) => count), [["admission", 1]])
    // the error figure over all four complete runs, low accuracy included
    const errors = presenter.supplementary?.find((item) => item.id === "errors")
    assert.equal(errors?.count, 4)
    assert.equal(errors?.plot.series[1].metric?.count, 4)
    // the block positions over the hero's persons
    const positions = presenter.supplementary?.find((item) => item.id === "positions")
    assert.equal(positions?.count, 3)
    assert.equal(positions?.plot.series[0].metric?.mean, (620 + 690 + 580) / 3)
    // the orders: n per order
    const orders = presenter.supplementary?.find((item) => item.id === "orders")
    assert.deepEqual(orders?.plot.series.map((series) => series.metric?.count ?? 0), [1, 1, 1, 0])
    assert.equal(orders?.plot.showCounts, true)
    assert.equal(orders?.disclosure?.id, "byOrder")
    assert.equal(presenter.projectorCompanionId, "errors")
    // both languages: the methods rows and the warning
    const methods = presenter.methods
    assert.equal(methods?.rows.find((row) => row.id === "runsDe")?.amount, 3)
    assert.equal(methods?.rows.find((row) => row.id === "runsEn")?.amount, 1)
    assert.deepEqual(methods?.warnings?.map((warning) => warning.key), [ES_PRESENTER_KEYS.mixedLanguages])
})

test("presenter: one person is a single observation without the no-pattern sentence; the empty texts follow the runs", () => {
    const one = presenterOf([runWithMedians({ E1: 600, E2: 600, N1: 600, N2: 600 })])
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, undefined)
    // a clear difference: no sentence
    const clear = presenterOf([30, 32, 28, 31, 29].map((delta, index) => runWithMedians({ E1: 600 + delta, E2: 600 + delta, N1: 600, N2: 600 }, { seed: index + 1 })))
    assert.equal(clear.heroNoteKey, undefined)
    assert.equal(clear.hero.metric?.count, 5)
    // nobody with a contrast: the specification's texts
    const ended = { ...computeEmotionalStroopSummary(runRecords({ abortAfter: 10 })) }
    const empty = presenterOf([ended])
    assert.equal(empty.emptyKey, ES_PRESENTER_KEYS.empty)
    const low = { ...computeEmotionalStroopSummary(runRecords({ wrong: (set, index) => set === "E1" && index < 12 })) }
    assert.equal(presenterOf([low]).emptyKey, ES_PRESENTER_KEYS.quality)
    assert.equal(emotionalStroopEmptyKey([]), ES_PRESENTER_KEYS.empty)
    // a repeat is excluded by the quality rule: counted in its own methods row
    const repeated = { ...computeEmotionalStroopSummary(runRecords({ repeat: true })) }
    const withRepeat = presenterOf([runWithMedians({ E1: 600, E2: 600, N1: 600, N2: 600 })], [repeated])
    assert.equal(withRepeat.methods?.rows.find((row) => row.id === "repeats")?.amount, 1)
})

test("presenter: the methods rows count each admission rule on its own and a double practice failure only with two scored rounds", () => {
    const rowsOf = (summaries: Array<Record<string, unknown>>) => new Map((presenterOf(summaries).methods?.rows ?? []).map((row) => [row.id, row.amount]))
    // a block below 18 correct (E1) and another below 12 usable times (N1) in one complete run
    const both = { ...computeEmotionalStroopSummary(runRecords({ wrong: (set, index) => set === "E1" && index < 7, rt: (set, index) => (set === "N1" && index < 14 ? 150 : 600) })) }
    assert.equal(both.contrastReason, "blockAccuracy")
    assert.equal(both.validByBlock, "17|10|24|24")
    // only a block below 12 usable times
    const rtOnly = { ...computeEmotionalStroopSummary(runRecords({ rt: (set, index) => (set === "N2" && index < 13 ? 150 : 600) })) }
    assert.equal(rtOnly.contrastReason, "blockRt")
    // an ended run with a short block stands in neither row (not complete)
    const ended = { ...computeEmotionalStroopSummary(runRecords({ abortAfter: 30, wrong: (set, index) => set === "E1" && index < 7 })) }
    let rows = rowsOf([both, rtOnly, ended, runWithMedians({ E1: 620, E2: 640, N1: 590, N2: 610 })])
    assert.equal(rows.get("complete"), 3)
    assert.equal(rows.get("accuracy"), 1)
    assert.equal(rows.get("rt"), 2)
    // the practice: ended during the second round (one scored round) vs. both rounds scored below 9
    const endedInSecond = { ...computeEmotionalStroopSummary(runRecords({ abortAfter: 0, abortPhase: "practice", practiceCorrect: [7], practiceRounds: 2 })) }
    assert.equal(endedInSecond.practiceRounds, 2)
    assert.equal(endedInSecond.practiceCorrect, "7")
    const failedTwice = { ...computeEmotionalStroopSummary(runRecords({ practiceCorrect: [6, 8] })) }
    const passedSecond = { ...computeEmotionalStroopSummary(runRecords({ practiceCorrect: [7, 10] })) }
    rows = rowsOf([endedInSecond, failedTwice, passedSecond, runWithMedians({ E1: 600, E2: 600, N1: 600, N2: 600 })])
    assert.equal(rows.get("notPassed"), 1)
    assert.equal(rows.get("passedSecond"), 1)
    assert.equal(rows.get("passedFirst"), 1)
    assert.equal(rows.get("endedPractice"), 1)
})

test("presenter: every figure passes the plot validator, the figure ids are unique, every label key exists in both languages", () => {
    assert.deepEqual(validatePlotOptions(emotionalStroopPresenter.plot!), [])
    for (const figure of emotionalStroopPresenter.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(emotionalStroopPresenter), [])
    const file = source("src/lib/tasks/emotionalStroopPresenter.ts")
    const labelKeys = [...file.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => `pages.instructorSession.results.presenter.labels.${match[1]}`)
    assert.ok(labelKeys.length > 40)
    const keys = [...labelKeys, ...Object.values(ES_PRESENTER_KEYS), "pages.instructorSession.results.presenter.axes.esRt", "pages.instructorSession.results.presenter.axes.esErrors", "pages.instructorSession.results.presenter.axes.esDifference",
        "pages.instructorSession.design.emotional_stroop.factors.blockOrder", "pages.instructorSession.design.emotional_stroop.factorNames.blockOrder",
        ...ES_BLOCK_ORDERS.map((order) => `pages.instructorSession.design.emotional_stroop.levels.${order}.name`),
        "pages.result.glossary.emotionalStroopExclusions.term", "pages.result.glossary.emotionalStroopExclusions.text",
        "pages.result.classComparison.taskCaptions.emotional_stroop", "tasks.meta.emotional_stroop.contentNote"]
    for (const key of keys) {
        assert.equal(typeof lookup(en, key), "string", `en ${key}`)
        assert.equal(typeof lookup(de, key), "string", `de ${key}`)
    }
    // the design's level names stay neutral (no word groups before the reveal)
    for (const order of ES_BLOCK_ORDERS) {
        assert.doesNotMatch(String(lookup(en, `pages.instructorSession.design.emotional_stroop.levels.${order}.name`)), /negative|neutral|E1|N1/i)
    }
})

// --- texts ------------------------------------------------------------------------------------------

test("texts: the specification's German sentences verbatim, no breakable number and unit in the task's own texts", () => {
    assert.equal(lookup(de, "tasks.meta.emotional_stroop.displayName"), "Wörter in Farbe")
    assert.equal(lookup(de, "tasks.meta.emotional_stroop.description"), "Benenne die Schriftfarbe verschiedener Wörter und vergleiche die Antwortzeiten.")
    assert.equal(lookup(de, "tasks.meta.emotional_stroop.contentNote"), "In dieser Aufgabe kommen auch unangenehme Wörter vor, zum Beispiel zu Gefahr und Verlust. Du kannst die Teilnahme jederzeit beenden.")
    assert.equal(lookup(de, "tasks.library.emotional_stroop.resultHint"), "Du hast auf Farben reagiert. Wir vergleichen nun zwei Arten von Wörtern, deren Bedeutung für die Antwort keine Rolle spielte. Langsamere Reaktionen bei einer Wortgruppe können auf zusätzliche Verarbeitung hinweisen; auch Eigenschaften der Wörter tragen dazu bei.")
    assert.match(String(lookup(de, "tasks.library.emotional_stroop.teachingNote")), /^Ein positiver Wert bedeutet in dieser Runde langsamere Farbreaktionen bei den negativen Wörtern\. Blockreihenfolge, Gewöhnung und die konkrete Wortwahl beeinflussen diesen Vergleich\./)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.emotional_stroop"), "Noch keine vollständigen Farbreaktionen für beide Wortkategorien.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.emotional_stroop_quality"), "Zu wenige richtige und zeitlich verwertbare Antworten für diesen Vergleich.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.heroNotes.emotional_stroop"), "In dieser Runde ist kein deutlicher Zeitunterschied sichtbar. Diese kurze Wortfassung kann kleine oder wechselnde Unterschiede ergeben.")
    assert.equal(taskLibraryInfo.emotional_stroop.categoryId, "emotion_attention")
    // every text of the task without a breakable space between a number and its unit
    const own: string[] = []
    const collect = (node: unknown) => {
        if (typeof node === "string") own.push(node)
        else if (node && typeof node === "object") Object.values(node).forEach(collect)
    }
    for (const messages of [en, de]) {
        collect(lookup(messages, "tasks.meta.emotional_stroop"))
        collect(lookup(messages, "tasks.library.emotional_stroop"))
        collect(lookup(messages, "pages.instructorSession.design.emotional_stroop"))
        collect(lookup(messages, "pages.result.glossary.emotionalStroopExclusions"))
        collect(lookup(messages, "pages.result.classComparison.taskCaptions.emotional_stroop"))
        const presenter = lookup(messages, "pages.instructorSession.results.presenter") as Record<string, Record<string, unknown>>
        for (const group of Object.values(presenter)) {
            if (!group || typeof group !== "object") continue
            for (const [key, value] of Object.entries(group)) if (key.startsWith("emotional_stroop") || /^es[A-Z]/.test(key)) collect(value)
        }
    }
    const copy = TASK_RUNTIME_COPY_DE.emotional_stroop
    for (const entry of [copy.instructions, copy.runner, copy.summary]) {
        for (const [key, value] of Object.entries(entry?.exact ?? {})) own.push(key, value)
    }
    assert.ok(own.length > 100)
    for (const text of own) assert.doesNotMatch(text, BREAKABLE_UNIT, text)
    for (const file of ["src/lib/tasks/emotional_stroop.tsx", "src/lib/tasks/emotionalStroopMaterials.ts"]) {
        const strings = [...source(file).matchAll(/"([^"\n]*)"/g)].map((match) => match[1])
        for (const text of strings) assert.doesNotMatch(text, BREAKABLE_UNIT, `${file}: ${text}`)
    }
})

test("registration: experimental, held, closes at the reveal, observed without medals, no settings; the wish is built", () => {
    const definition = taskDefinitions.emotional_stroop
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.getValue({ contrastMs: 12.5 }), 12.5)
    assert.equal(definition.distribution.getValue({ contrastMs: 12.5, qualityExclude: true }), null)
    assert.equal(definition.distribution.getValue({ contrastMs: null }), null)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "emotional_stroop")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.18.2")
    assert.equal(wish?.taskName, "emotional_stroop")
    assert.doesNotMatch(`${wish?.description.en} ${wish?.buildNote?.en}`, /pictures, since arousal/)
})

test("duration: the model copies the task's numbers; the catalogue shows 4-6 min, slow about 7", () => {
    assert.deepEqual([ES_TIMING.FIXATION_MS, ES_TIMING.WORD_LIMIT_MS, ES_TIMING.BLANK_MS, ES_TIMING.PAUSE_MS, ES_TIMING.THANKS_MS], [400, 1800, 500, 10000, 1500])
    assert.equal(ES_STRUCTURE.PRACTICE_TRIALS + ES_STRUCTURE.MAIN_TRIALS, 108)
    const typical = estimateTaskDurationMs("emotional_stroop", {}, "typical")
    const limit = estimateTaskDurationMs("emotional_stroop", {}, "limit")
    assert.equal(typical, 20000 + 108 * (400 + 750 + 500) + 5000 + 3 * 10000 + 1500)
    assert.equal(limit, 20000 + 108 * (400 + 1800 + 500) + 5000 + 3 * 10000 + 1500)
    assert.deepEqual(getTaskDurationRange("emotional_stroop"), { min: 4, max: 6, slowMax: 7 })
})

// --- rehearsal --------------------------------------------------------------------------------------

test("simulation: the reconciler builds fresh complete runs in the assigned order, scored by the task's own summary", () => {
    let state = 42
    const random = () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
    }
    for (const order of ES_BLOCK_ORDERS) {
        const simulated = reconcileSimulatedEmotionalStroopSummary({ blockOrder: order }, { language: "en" }, random)
        assert.equal(simulated.blockOrder, order)
        assert.equal(simulated.language, "en")
        assert.equal(simulated.complete, true)
        assert.equal(simulated.mainTrials, 96)
        if (typeof simulated.contrastMs === "number") {
            assert.equal(simulated.contrastMs, Number(((simulated.negMs as number) - (simulated.neuMs as number)).toFixed(1)))
            assert.equal(simulated.negMs, Math.round((((simulated.medE1 as number) + (simulated.medE2 as number)) / 2) * 10) / 10)
        }
    }
    // a class of 40: plausible values, most persons in the comparison
    const values: number[] = []
    for (let index = 0; index < 40; index++) {
        const summary = computeEmotionalStroopSummary(simulateEsRecords(random, drawEsSimulationProfile(random), { blockOrder: ES_BLOCK_ORDERS[index % 4], language: "de", seed: index + 1 }))
        assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT)
        if (typeof summary.contrastMs === "number") values.push(summary.contrastMs)
        if (typeof summary.neuMs === "number") assert.ok(summary.neuMs > 350 && summary.neuMs < 1200, String(summary.neuMs))
        if (typeof summary.errNegPct === "number") assert.ok(summary.errNegPct < 40)
    }
    assert.ok(values.length >= 30, `${values.length} with a contrast`)
    const mean = values.reduce((a, b) => a + b, 0) / values.length
    assert.ok(mean > -40 && mean < 60, String(mean))
    // the practice follows the runner's rule (a second round only after a first one below 9),
    // and answers under 200 ms do occur
    let secondRounds = 0
    let fast = 0
    for (let index = 0; index < 300; index++) {
        const summary = computeEmotionalStroopSummary(simulateEsRecords(random, drawEsSimulationProfile(random), { blockOrder: ES_BLOCK_ORDERS[index % 4], language: "en", seed: 1000 + index }))
        const rounds = summary.practiceCorrect.split("|").map(Number)
        assert.equal(summary.practiceRounds, rounds.length)
        assert.ok(rounds.length === 1 || (rounds.length === 2 && rounds[0] < ES_STRUCTURE.PRACTICE_PASS), summary.practiceCorrect)
        if (rounds.length === 2) secondRounds += 1
        fast += summary.fastByBlock.split("|").map(Number).reduce((a, b) => a + b, 0)
    }
    assert.ok(secondRounds > 0 && secondRounds < 100, `${secondRounds} runs with a second practice round`)
    assert.ok(fast > 0, `${fast} answers under 200 ms`)
    // the platform's simulator follows the assigned order
    const seedEvent: SummaryEvent = { version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "seed", taskName: "emotional_stroop", taskVersion: "1.0", summary: runWithMedians({ E1: 620, E2: 640, N1: 590, N2: 610 }), quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z" }
    const event = buildSimulatedSummaryEvent(seedEvent, { rng: random, assignment: { blockOrder: "N2-E2-E1-N1" } })
    assert.equal(event.summary.blockOrder, "N2-E2-E1-N1")
    assert.equal(event.summary.language, "de")
    assert.equal(event.summary.mainTrials, 96)
})
