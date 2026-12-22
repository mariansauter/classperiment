import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { DEVICE_MIN_PER_GROUP, deviceColumnFigure } from "../src/lib/deviceSplit"
import { overlayLayoutOf, overlayLegendEntries } from "../src/lib/presenterOverlay"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimumFor } from "../src/lib/taskRoom"
import {
    alternativesOf,
    buildEabTrialRecord,
    buildEmotionalAttentionalBlinkPlan,
    cellOf,
    checkRsvpPresentation,
    clustersSeparated,
    computeEmotionalAttentionalBlinkSummary,
    decodeEmotionalAttentionalBlinkCodes,
    drawBaseOrder,
    drawSimulatedEabProfile,
    EAB_CELLS,
    EAB_SEQUENCE_CONSTRAINTS,
    eabParsePipe,
    framePlanFor,
    hasEabComparison,
    irregularDisplay,
    isEvaluable,
    linkedDistances,
    pinchZoomedIn,
    plannedTimesFor,
    reconcileSimulatedEmotionalAttentionalBlinkSummary,
    refreshTooSlow,
    scoreCells,
    shareOverValidOf,
    simulateEabRecords,
    t2ListOf,
    t2OverallPctOf,
    wordsOfTrial,
    wordStep,
    blankStep,
    type EabEndRecord,
    type EabFrameLog,
    type EabFramePlan,
    type EabQuestionEnd,
    type EabRecord,
    type EabTrial,
    type EabTrialPlan
} from "../src/lib/tasks/emotionalAttentionalBlinkLogic"
import { EAB_MATERIALS, eabAllWords, eabLanguageOf } from "../src/lib/tasks/emotionalAttentionalBlinkMaterials"
import { EAB_PRESENTER_KEYS, emotionalAttentionalBlinkAnnotations } from "../src/lib/tasks/emotionalAttentionalBlinkPresenter"
import { SP_WORD_POOLS } from "../src/lib/tasks/serialPositionLogic"
import { buildInstructorPresenterData, buildPairedContrast, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, withoutCombinedOnlyParts, type InstructorPresenterPlot, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { LABEL_PREFIX } from "../src/lib/tasks/presenterKit"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { EAB_GENERATOR_VERSION, EAB_GEOMETRY, EAB_MATERIAL_VERSIONS, EAB_STAGE, EAB_STRUCTURE, EAB_THRESHOLDS, EAB_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("emotional_attentional_blink") as readonly ("de" | "en")[]

const TASK = "emotional_attentional_blink"
type Messages = Record<string, unknown>
const readMessages = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = readMessages("en")
const de = readMessages("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- materials ----------------------------------------------------------------------

test("the German material is the specification's list, verbatim", () => {
    const material = EAB_MATERIALS.de
    assert.equal(material.materialVersion, "eab-de-1")
    assert.equal(material.label, "Emotion-T2 DE 1")
    assert.deepEqual([...material.t1], ["HAUS", "TISCH", "STUHL", "BETT", "BUCH", "LAMPE", "WAND", "HEFT", "DOSE", "BANK", "UHR", "STEIN"])
    assert.deepEqual([...material.distractors], ["FADEN", "KNOPF", "BODEN", "ROHR", "BESEN", "ZWEIG", "WOLKE", "KORB", "RAD", "LINEAL", "MAPPE", "BRETT", "DECKEL", "PAPIER", "GLAS", "SEIL", "STOFF", "KERZE", "WIESE", "TELLER", "KANNE", "LEISTE", "WAGEN", "SAND"])
    assert.deepEqual([...material.practiceT2], ["PFLANZE", "LEITER", "SCHUH", "KARTE", "TAFEL", "SEIFE", "HOLZ", "BAUM"])
    const pairs = material.emotional.map((word, index) => `${word}/${material.neutral[index]}`)
    assert.deepEqual(pairs, ["ANGST/KABEL", "PANIK/TASSE", "KRIEG/REGAL", "GEFAHR/ORDNER", "UNFALL/GARTEN", "SCHMERZ/SCHRANK", "TRAUER/BECHER", "VERLUST/STIEFEL", "KRISE/MOTOR", "STREIT/BALKON", "FURCHT/KISSEN", "ELEND/GABEL"])
    // the orchestrator's near-synonym clusters (decision 33.5)
    assert.deepEqual(material.clusters.emotional.map((cluster) => [...cluster]), [["ANGST", "FURCHT", "PANIK"], ["TRAUER", "VERLUST"], ["KRIEG", "STREIT"]])
    assert.deepEqual(material.clusters.neutral.map((cluster) => [...cluster]), [["TASSE", "BECHER"], ["SCHRANK", "REGAL"]])
})

test("the English material: the fixed pairs shared with the dot probe, the dot probe's practice words in T1, the pool rules", () => {
    const material = EAB_MATERIALS.en
    assert.equal(material.materialVersion, "eab-en-1")
    const pairs = material.emotional.map((word, index) => `${word}/${material.neutral[index]}`)
    assert.deepEqual(pairs, ["WAR/CUP", "FEAR/VASE", "PAIN/FORK", "LOSS/SOFA", "PANIC/CABLE", "CRASH/SHELF", "GRIEF/MOTOR", "DREAD/TOWEL", "DANGER/FOLDER", "CRISIS/GARDEN", "MISERY/PILLOW", "QUARREL/BALCONY"])
    for (const word of ["BOOK", "LAMP", "WALL", "DESK"]) assert.ok(material.t1.includes(word), word)
    for (const word of material.t1) assert.ok(word.length >= 3 && word.length <= 5, `T1 ${word}`)
    for (const word of material.distractors) assert.ok(word.length >= 3 && word.length <= 6, `distractor ${word}`)
    // at least the orchestrator's clusters
    const clusters = material.clusters.emotional.map((cluster) => [...cluster].sort().join("/"))
    for (const required of [["FEAR", "DREAD", "PANIC"], ["GRIEF", "LOSS", "MISERY"], ["WAR", "QUARREL"]]) {
        assert.ok(clusters.includes([...required].sort().join("/")), required.join("/"))
    }
    // no colour terms, no spaces, hyphens or diacritics
    const colours = ["RED", "BLUE", "GREEN", "YELLOW", "BLACK", "WHITE", "GREY", "GRAY", "PINK", "BROWN", "ORANGE", "PURPLE", "GOLD", "SILVER"]
    for (const word of eabAllWords(material)) assert.ok(!colours.includes(word), word)
})

test("the English list shares words with serial_position's English pool only where the German lists share their counterparts", () => {
    const shared = (words: readonly string[], pool: { A: readonly string[]; B: readonly string[]; practice: readonly string[] }) => {
        const upper = new Set([...pool.A, ...pool.B, ...pool.practice].map((word) => word.toLocaleUpperCase("de")))
        return words.filter((word) => upper.has(word)).sort()
    }
    // English word -> its German counterpart in this task's lists
    const counterparts: Record<string, string> = { JAR: "DOSE", THREAD: "FADEN", BROOM: "BESEN", GLASS: "GLAS", CANDLE: "KERZE", PLATE: "TELLER", LADDER: "LEITER", SHOE: "SCHUH", FORK: "GABEL" }
    const english = shared(eabAllWords(EAB_MATERIALS.en), SP_WORD_POOLS.en)
    const german = shared(eabAllWords(EAB_MATERIALS.de), SP_WORD_POOLS.de)
    assert.deepEqual(english, Object.keys(counterparts).sort())
    assert.deepEqual(german, Object.values(counterparts).sort())
    // the counterparts stand in the same list of both materials
    const listOf = (material: typeof EAB_MATERIALS.de, word: string) => (["t1", "distractors", "practiceT2", "emotional", "neutral"] as const).find((list) => material[list].includes(word))
    for (const [word, counterpart] of Object.entries(counterparts)) assert.equal(listOf(EAB_MATERIALS.en, word), listOf(EAB_MATERIALS.de, counterpart), word)
    // the first draft's KETTLE and MIRROR were new overlaps (Kanne and Tafel are not in the German pool)
    for (const word of ["KETTLE", "MIRROR"]) assert.ok(!eabAllWords(EAB_MATERIALS.en).includes(word), word)
    assert.ok(EAB_MATERIALS.en.distractors.includes("TEAPOT") && EAB_MATERIALS.en.practiceT2.includes("CHALK"))
})

test("both materials: the counts, upper case A-Z, at most 7 letters, disjoint lists, pairs of equal length, valid clusters", () => {
    for (const material of Object.values(EAB_MATERIALS)) {
        assert.equal(material.t1.length, 12)
        assert.equal(material.distractors.length, 24)
        assert.equal(material.practiceT2.length, 8)
        assert.equal(material.emotional.length, 12)
        assert.equal(material.neutral.length, 12)
        const all = eabAllWords(material)
        assert.equal(new Set(all).size, all.length, `${material.language}: every word once`)
        for (const word of all) {
            assert.match(word, /^[A-Z]+$/, word)
            assert.ok(word.length <= 7, word)
        }
        material.emotional.forEach((word, index) => assert.equal(word.length, material.neutral[index].length, `${word}/${material.neutral[index]}`))
        for (const cluster of [...material.clusters.emotional, ...material.clusters.neutral]) {
            for (const word of cluster) assert.ok(material.emotional.includes(word) || material.neutral.includes(word), word)
        }
        assert.equal(EAB_MATERIAL_VERSIONS[material.language], material.materialVersion)
    }
    assert.equal(eabLanguageOf("de"), "de")
    assert.equal(eabLanguageOf("de-AT"), "de")
    assert.equal(eabLanguageOf("en"), "en")
    assert.equal(eabLanguageOf("fr"), "en")
    assert.equal(eabLanguageOf(undefined), "en")
})

test("no stimulus of either list equals a key of any runtime-copy table, and the German interface leaves every German word as it is", () => {
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    const keys = new Set<string>()
    for (const taskName of Object.keys(taskDefinitions)) {
        for (const section of sections) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
            for (const [key] of table.substringEntries) keys.add(key)
        }
    }
    for (const material of Object.values(EAB_MATERIALS)) {
        for (const word of eabAllWords(material)) assert.ok(!keys.has(word), `${word} is a runtime-copy key`)
    }
    for (const section of sections) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const word of eabAllWords(EAB_MATERIALS.de)) assert.equal(applyRuntimeReplacements(word, table), word, `${section}: ${word}`)
    }
})

// --- the plan -------------------------------------------------------------------------

const SEEDS = Array.from({ length: 120 }, (_, index) => 1 + index * 7919)

test("the plan: 48 main and 8 practice trials, 12 per cell, 6 per cell and block, every T2 once per block and at the other lag in block 2", () => {
    for (const language of MATERIAL_LANGUAGES) {
        for (const seed of SEEDS) {
            const plan = buildEmotionalAttentionalBlinkPlan(seed, language)
            assert.equal(plan.main.length, 48)
            assert.equal(plan.practice.length, 8)
            assert.equal(plan.generatorVersion, EAB_GENERATOR_VERSION)
            assert.equal(plan.materialVersion, EAB_MATERIAL_VERSIONS[language])
            assert.deepEqual(plan.main.map((trial) => trial.index), Array.from({ length: 48 }, (_, index) => index))
            for (const block of [1, 2] as const) {
                const ofBlock = plan.main.filter((trial) => trial.block === block)
                assert.equal(ofBlock.length, 24)
                assert.ok(ofBlock.every((trial) => (block === 1 ? trial.index < 24 : trial.index >= 24)))
                for (const cell of EAB_CELLS) assert.equal(ofBlock.filter((trial) => trial.category !== "P" && cellOf(trial.category, trial.lag) === cell).length, 6, `${seed} ${cell}`)
                for (const category of ["E", "N"] as const) {
                    const words = ofBlock.filter((trial) => trial.category === category).map((trial) => trial.t2).sort((a, b) => a - b)
                    assert.deepEqual(words, Array.from({ length: 12 }, (_, index) => index), `${seed} ${category} block ${block}`)
                }
            }
            for (const category of ["E", "N"] as const) {
                for (let word = 0; word < 12; word++) {
                    const lags = plan.main.filter((trial) => trial.category === category && trial.t2 === word).map((trial) => `${trial.block}:${trial.lag}`).sort()
                    assert.equal(lags.length, 2)
                    assert.notEqual(lags[0].split(":")[1], lags[1].split(":")[1], `${category}${word} changes its lag`)
                }
                const early = category === "E" ? plan.earlyEmotional : plan.earlyNeutral
                assert.equal(early.length, 6)
                for (const word of early) assert.equal(plan.main.find((trial) => trial.category === category && trial.t2 === word && trial.block === 1)?.lag, 3)
            }
        }
    }
})

test("the plan: every T1 once per cell, its positions 5/6/7 four times per cell (twice per block), the correct places three times per place and cell", () => {
    for (const seed of SEEDS) {
        const plan = buildEmotionalAttentionalBlinkPlan(seed, seed % 2 === 0 ? "de" : "en")
        for (const cell of EAB_CELLS) {
            const ofCell = plan.main.filter((trial) => trial.category !== "P" && cellOf(trial.category, trial.lag) === cell)
            assert.deepEqual(ofCell.map((trial) => trial.t1).sort((a, b) => a - b), Array.from({ length: 12 }, (_, index) => index), `${seed} ${cell} T1`)
            for (const position of [5, 6, 7]) {
                assert.equal(ofCell.filter((trial) => trial.t1Position === position).length, 4, `${seed} ${cell} position ${position}`)
                for (const block of [1, 2]) assert.equal(ofCell.filter((trial) => trial.t1Position === position && trial.block === block).length, 2)
            }
            for (const slot of [0, 1, 2, 3]) {
                assert.equal(ofCell.filter((trial) => trial.t1Slot === slot).length, 3, `${seed} ${cell} T1 slot ${slot}`)
                assert.equal(ofCell.filter((trial) => trial.t2Slot === slot).length, 3, `${seed} ${cell} T2 slot ${slot}`)
            }
        }
    }
})

test("the order: at most 3 equal lags or categories in a row, the block boundary included", () => {
    for (const language of MATERIAL_LANGUAGES) {
        for (const seed of SEEDS) {
            const plan = buildEmotionalAttentionalBlinkPlan(seed, language)
            assert.ok(satisfiesConstraints(plan.main, EAB_SEQUENCE_CONSTRAINTS), `${seed}`)
            assert.ok(longestRun(plan.main, (trial) => trial.lag) <= 3)
            assert.ok(longestRun(plan.main, (trial) => trial.category) <= 3)
            assert.ok(longestRun(plan.practice, (trial) => trial.lag) <= 3)
        }
    }
})

test("the streams: 18 positions, T1 and T2 at their places, 16 distinct distractors, no option among the stream's distractors", () => {
    for (const seed of SEEDS.slice(0, 40)) {
        for (const language of MATERIAL_LANGUAGES) {
            const plan = buildEmotionalAttentionalBlinkPlan(seed, language)
            const material = EAB_MATERIALS[language]
            for (const trial of [...plan.practice, ...plan.main]) {
                assert.equal(trial.stream.length, 18)
                assert.deepEqual(trial.stream[trial.t1Position - 1], { kind: "T1", index: trial.t1 })
                assert.deepEqual(trial.stream[trial.t1Position + trial.lag - 1], { kind: "T2", index: trial.t2 })
                const distractors = trial.stream.filter((entry) => entry.kind === "D").map((entry) => entry.index)
                assert.equal(distractors.length, 16)
                assert.equal(new Set(distractors).size, 16)
                const words = wordsOfTrial(material, trial)
                const streamWords = words.stream.filter((entry) => entry.kind === "D").map((entry) => entry.word)
                for (const option of [...words.t1Options, ...words.t2Options]) assert.ok(!streamWords.includes(option), option)
                assert.equal(words.t1Options[trial.t1Slot], words.t1)
                assert.equal(words.t2Options[trial.t2Slot], words.t2)
                assert.equal(new Set(words.t1Options).size, 4)
                assert.equal(new Set(words.t2Options).size, 4)
                // the T2 options come from the target's own list
                for (const option of words.t2Options) assert.ok(t2ListOf(material, trial.category).includes(option))
                for (const option of words.t1Options) assert.ok(material.t1.includes(option))
            }
        }
    }
})

test("the options: i+1, i+4, i+7 of the base orders; every T2 word twice correct and six times wrong; clusters never options of each other", () => {
    for (const language of MATERIAL_LANGUAGES) {
        const material = EAB_MATERIALS[language]
        for (const seed of SEEDS) {
            const plan = buildEmotionalAttentionalBlinkPlan(seed, language)
            for (const trial of plan.main) {
                const order = trial.category === "E" ? plan.emotionalOrder : plan.neutralOrder
                const expectedT2 = alternativesOf(order, trial.t2)
                assert.deepEqual(trial.t2Options.filter((_, slot) => slot !== trial.t2Slot).sort(), [...expectedT2].sort())
                const position = order.indexOf(trial.t2)
                assert.deepEqual(expectedT2, [1, 4, 7].map((offset) => order[(position + offset) % 12]))
                assert.deepEqual(trial.t1Options.filter((_, slot) => slot !== trial.t1Slot).sort(), alternativesOf(plan.t1Order, trial.t1).sort())
            }
            for (const category of ["E", "N"] as const) {
                for (let word = 0; word < 12; word++) {
                    const ofCategory = plan.main.filter((trial) => trial.category === category)
                    assert.equal(ofCategory.filter((trial) => trial.t2 === word).length, 2)
                    assert.equal(ofCategory.filter((trial) => trial.t2 !== word && trial.t2Options.includes(word)).length, 6, `${language} ${seed} ${category}${word}`)
                }
            }
            const index = (list: readonly string[], clusters: ReadonlyArray<readonly string[]>) => clusters.map((cluster) => cluster.map((word) => list.indexOf(word)))
            assert.ok(clustersSeparated(plan.emotionalOrder, index(material.emotional, material.clusters.emotional)), `${language} ${seed} emotional`)
            assert.ok(clustersSeparated(plan.neutralOrder, index(material.neutral, material.clusters.neutral)), `${language} ${seed} neutral`)
            // no cluster word as an option of another
            for (const trial of plan.main) {
                const list = t2ListOf(material, trial.category)
                const clusters = trial.category === "E" ? material.clusters.emotional : material.clusters.neutral
                const target = list[trial.t2]
                const cluster = clusters.find((entry) => entry.includes(target))
                if (!cluster) continue
                for (const option of trial.t2Options.map((index) => list[index])) {
                    if (option !== target) assert.ok(!cluster.includes(option), `${target} offered with ${option}`)
                }
            }
        }
    }
})

test("the base order: the linked distances of i+1/i+4/i+7 on twelve places, clusters placed apart even when crowded", () => {
    assert.deepEqual([...linkedDistances(12, [1, 4, 7])].sort((a, b) => a - b), [1, 4, 5, 7, 8, 11])
    assert.ok(clustersSeparated([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [[0, 3, 6]]))
    assert.ok(!clustersSeparated([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [[0, 1]]))
    for (let seed = 1; seed <= 300; seed++) {
        const clusters = [[0, 1, 2, 3], [4, 5, 6], [7, 8]]
        const order = drawBaseOrder(12, clusters, seededRandom(seed))
        assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: 12 }, (_, index) => index))
        assert.ok(clustersSeparated(order, clusters), `${seed}`)
    }
})

test("the practice: T1 at position 6, 8 different T1 words, every practice word once, 4 trials per lag, the places twice each, alternatives i+1, i+3, i+5 of the listed order", () => {
    for (const seed of SEEDS) {
        const plan = buildEmotionalAttentionalBlinkPlan(seed, "de")
        assert.ok(plan.practice.every((trial) => trial.t1Position === 6 && trial.category === "P" && trial.block === 0))
        assert.equal(new Set(plan.practice.map((trial) => trial.t1)).size, 8)
        assert.deepEqual(plan.practice.map((trial) => trial.t2).sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7])
        assert.equal(plan.practice.filter((trial) => trial.lag === 3).length, 4)
        for (const slot of [0, 1, 2, 3]) {
            assert.equal(plan.practice.filter((trial) => trial.t1Slot === slot).length, 2)
            assert.equal(plan.practice.filter((trial) => trial.t2Slot === slot).length, 2)
        }
        for (const trial of plan.practice) {
            assert.deepEqual(trial.t2Options.filter((_, slot) => slot !== trial.t2Slot).sort(), [1, 3, 5].map((offset) => (trial.t2 + offset) % 8).sort())
            assert.deepEqual(trial.t1Options.filter((_, slot) => slot !== trial.t1Slot).sort(), alternativesOf(plan.t1Order, trial.t1).sort())
        }
    }
})

test("the plan is the same for the same seed and language, and differs between seeds", () => {
    assert.deepEqual(buildEmotionalAttentionalBlinkPlan(1234, "de"), buildEmotionalAttentionalBlinkPlan(1234, "de"))
    assert.notDeepEqual(buildEmotionalAttentionalBlinkPlan(1234, "de").main, buildEmotionalAttentionalBlinkPlan(1235, "de").main)
})

// --- frames ---------------------------------------------------------------------------

test("the frame plan: whole frames with at least one empty frame, the specification's 300/800/1800 ms at 60 Hz, the 50-fps gate", () => {
    const expected: Record<number, [number, number, number]> = { 50: [5, 4, 1], 60: [6, 5, 1], 75: [8, 6, 2], 90: [9, 7, 2], 120: [12, 10, 2], 144: [14, 12, 2] }
    for (const [hz, [soa, word, blank]] of Object.entries(expected)) {
        const plan = framePlanFor(1000 / Number(hz))
        assert.deepEqual(plan, { soa, word, blank }, `${hz} Hz`)
        assert.ok(plan.blank >= 1)
    }
    const sixty = plannedTimesFor(framePlanFor(1000 / 60), 1000 / 60)
    assert.ok(Math.abs(sixty.lag3Ms - 300) < 1e-9 && Math.abs(sixty.lag8Ms - 800) < 1e-9 && Math.abs(sixty.streamMs - 1800) < 1e-9)
    const seventyFive = plannedTimesFor(framePlanFor(1000 / 75), 1000 / 75)
    assert.ok(Math.abs(seventyFive.lag3Ms - 320) < 1e-9)
    assert.equal(refreshTooSlow(1000 / 50), false)
    assert.equal(refreshTooSlow(1000 / 49.6), false)
    assert.equal(refreshTooSlow(1000 / 49.4), true)
    assert.equal(refreshTooSlow(1000 / 30), true)
    assert.equal(refreshTooSlow(null), true)
    assert.equal(irregularDisplay(3, 24, 0), true)
    assert.equal(irregularDisplay(2, 24, 6), true)
    assert.equal(irregularDisplay(2, 24, 5), false)
    assert.equal(irregularDisplay(0, 0, 0), false)
})

// a frame log of one stream at the plan (optionally with a fault)
function streamLog(plan: EabFramePlan, frameMs: number, tweak?: (log: EabFrameLog) => void): EabFrameLog {
    const log: EabFrameLog = { onsets: { fixation: 0 }, intervals: { fixation: Array.from({ length: 24 }, () => frameMs) } }
    let at = 24 * frameMs
    for (let position = 1; position <= 18; position++) {
        log.onsets[wordStep(position)] = at
        log.intervals[wordStep(position)] = Array.from({ length: plan.word }, () => frameMs)
        at += plan.word * frameMs
        log.onsets[blankStep(position)] = at
        log.intervals[blankStep(position)] = Array.from({ length: plan.blank }, () => frameMs)
        at += plan.blank * frameMs
    }
    log.onsets.post = at
    log.onsets.response = at + 12 * frameMs
    tweak?.(log)
    return log
}

test("the presentation check: a clean stream passes; a stalled frame, a word's time, an SOA or the T1-T2 distance off by more than a frame fail", () => {
    const frameMs = 1000 / 60
    const plan = framePlanFor(frameMs)
    const clean = checkRsvpPresentation({ frameMs, plan, t1Position: 6, lag: 3, log: streamLog(plan, frameMs) })
    assert.equal(clean.fault, null)
    assert.ok(Math.abs((clean.lagMs as number) - 300) < 1e-6)
    assert.ok(Math.abs((clean.streamMs as number) - 1800) < 1e-6)
    const stall = checkRsvpPresentation({ frameMs, plan, t1Position: 6, lag: 3, log: streamLog(plan, frameMs, (log) => { log.intervals.w9 = [frameMs, frameMs * 1.6, frameMs, frameMs, frameMs] }) })
    assert.equal(stall.fault, "frameStall")
    // the word 12 stays two frames longer (its blank later, the next word on time)
    const word = checkRsvpPresentation({ frameMs, plan, t1Position: 6, lag: 3, log: streamLog(plan, frameMs, (log) => { log.onsets.b12 = (log.onsets.b12 as number) + 2 * frameMs }) })
    assert.equal(word.fault, "wordDuration")
    // the word 4 starts a frame and a half late, its time on screen kept
    const soa = checkRsvpPresentation({ frameMs, plan, t1Position: 6, lag: 3, log: streamLog(plan, frameMs, (log) => { log.onsets.w4 = (log.onsets.w4 as number) + 1.5 * frameMs; log.onsets.b4 = (log.onsets.b4 as number) + 1.5 * frameMs }) })
    assert.equal(soa.fault, "soa")
    // exactly one frame off is within the rule
    const oneFrame = checkRsvpPresentation({ frameMs, plan, t1Position: 6, lag: 3, log: streamLog(plan, frameMs, (log) => { log.onsets.b12 = (log.onsets.b12 as number) + frameMs * 0.99 }) })
    assert.equal(oneFrame.fault, null)
    // every SOA from T1 to T2 0.3 frames long (each within the rule), together 2.4 frames: the distance fails
    const drift = (log: EabFrameLog) => {
        for (let position = 6; position <= 18; position++) {
            const shift = Math.min(position - 5, 8) * 0.3 * frameMs
            log.onsets[wordStep(position)] = (log.onsets[wordStep(position)] as number) + shift
            log.onsets[blankStep(position)] = (log.onsets[blankStep(position)] as number) + shift
        }
        log.onsets.post = (log.onsets.post as number) + 8 * 0.3 * frameMs
    }
    const lag = checkRsvpPresentation({ frameMs, plan, t1Position: 5, lag: 8, log: streamLog(plan, frameMs, drift) })
    assert.equal(lag.fault, "lagDistance")
    // a stream that never ended is not judged here
    const unfinished = checkRsvpPresentation({ frameMs, plan, t1Position: 6, lag: 3, log: streamLog(plan, frameMs, (log) => { delete log.onsets.post }) })
    assert.equal(unfinished.fault, null)
})

// --- records and scoring ----------------------------------------------------------

const FRAME_MS = 1000 / 60
const PLAN60 = framePlanFor(FRAME_MS)

function mainPlan(category: "E" | "N", lag: 3 | 8, index: number, t1Slot = 0, t2Slot = 1): EabTrialPlan {
    const plan = buildEmotionalAttentionalBlinkPlan(99, "de")
    const base = plan.main.find((trial) => trial.category === category && trial.lag === lag) as EabTrialPlan
    return { ...base, index, block: index < 24 ? 1 : 2, t1Slot, t2Slot }
}

const choice = (slot: number, atMs = 1500): EabQuestionEnd => ({ kind: "choice", slot, atMs, method: "key" })

function record(trialPlan: EabTrialPlan, first: EabQuestionEnd, second: EabQuestionEnd, interruption: EabTrial["technical"] = null): EabTrial {
    const log = streamLog(PLAN60, FRAME_MS)
    const onset = log.onsets.response as number
    const firstAt = first.kind === "choice" || first.kind === "dontKnow" ? { ...first, atMs: onset + 700 } : first
    const secondOnset = onset + 1000
    const secondAt = second.kind === "choice" || second.kind === "dontKnow" ? { ...second, atMs: secondOnset + 800 } : second
    return buildEabTrialRecord({
        plan: trialPlan,
        first: firstAt,
        second: secondAt,
        firstOnsetMs: onset,
        secondOnsetMs: secondOnset,
        interruption: interruption as never,
        frameMs: FRAME_MS,
        framePlan: PLAN60,
        log,
        earlyPresses: 0,
        timestampIso: "2026-10-21T00:00:00.000Z"
    })
}

function endRecord(extra: Partial<EabEndRecord> = {}): EabEndRecord {
    const measurement = (segment: "practice" | "block1" | "block2") => ({ segment, frameMs: FRAME_MS, refreshHz: 60, plan: PLAN60, longIntervals: 0, refused: false, irregular: false })
    return { kind: "end", skipped: false, slowDisplay: false, repeat: false, seed: 99, generatorVersion: EAB_GENERATOR_VERSION, language: "de", materialVersion: "eab-de-1", devicePixelRatio: 2, blurCount: 0, measurements: [measurement("practice"), measurement("block1"), measurement("block2")], ...extra }
}

test("a trial record: the first choice per question, Don't know, a timeout, a late choice, an interruption, a timing fault", () => {
    const trialPlan = mainPlan("E", 3, 0, 2, 3)
    const right = record(trialPlan, choice(2), choice(3))
    assert.equal(right.t1Answer, "3")
    assert.equal(right.t2Answer, "4")
    assert.equal(right.t1Correct, true)
    assert.equal(right.t2Correct, true)
    assert.equal(right.technical, null)
    assert.equal(right.cell, "E3")
    assert.equal(right.soaFrames, 6)
    assert.ok(Math.abs((right.lagMs as number) - 300) < 0.2)
    const dontKnow = record(trialPlan, { kind: "dontKnow", atMs: 0, method: "touch" }, { kind: "timeout" })
    assert.equal(dontKnow.t1Answer, "d")
    assert.equal(dontKnow.t2Answer, "t")
    assert.equal(dontKnow.t1Correct, false)
    assert.equal(dontKnow.t2Correct, false)
    const wrong = record(trialPlan, choice(0), choice(0))
    assert.equal(wrong.t1Correct, false)
    // a choice after the 3-s limit (a late timer) is no answer
    const log = streamLog(PLAN60, FRAME_MS)
    const late = buildEabTrialRecord({ plan: trialPlan, first: { kind: "choice", slot: 2, atMs: (log.onsets.response as number) + 3100, method: "key" }, second: { kind: "timeout" }, firstOnsetMs: log.onsets.response as number, secondOnsetMs: (log.onsets.response as number) + 3000, interruption: null, frameMs: FRAME_MS, framePlan: PLAN60, log, earlyPresses: 2, timestampIso: "x" })
    assert.equal(late.t1Answer, "t")
    assert.equal(late.earlyPresses, 2)
    // an interruption voids the trial; its answers stay, unscored
    const hidden = record(trialPlan, choice(2), { kind: "notAsked" }, "hidden")
    assert.equal(hidden.technical, "hidden")
    assert.equal(hidden.t1Correct, null)
    assert.equal(hidden.t2Answer, "x")
    // a stalled frame in the stream voids it too
    const stalled = buildEabTrialRecord({ plan: trialPlan, first: choice(2, (log.onsets.response as number) + 500), second: choice(3, (log.onsets.response as number) + 1500), firstOnsetMs: log.onsets.response as number, secondOnsetMs: (log.onsets.response as number) + 1000, interruption: null, frameMs: FRAME_MS, framePlan: PLAN60, log: streamLog(PLAN60, FRAME_MS, (entry) => { entry.intervals.b7 = [FRAME_MS * 2] }), earlyPresses: 0, timestampIso: "x" })
    assert.equal(stalled.technical, "frameStall")
    assert.equal(stalled.t2Correct, null)
})

test("scoring: a wrong T1 with a right T2 does not raise T2|T1; 8 correct T1 with 6 T2 right and 2 omitted give 75 %", () => {
    const trials: EabTrial[] = []
    // E3: 8 trials with a correct T1 (6 T2 right, 2 timeouts) and 4 with a wrong T1 but a right T2
    for (let index = 0; index < 6; index++) trials.push(record(mainPlan("E", 3, index), choice(0), choice(1)))
    for (let index = 6; index < 8; index++) trials.push(record(mainPlan("E", 3, index), choice(0), { kind: "timeout" }))
    for (let index = 8; index < 12; index++) trials.push(record(mainPlan("E", 3, index), choice(2), choice(1)))
    const cells = scoreCells(trials)
    const e3 = cells.find((cell) => cell.cell === "E3")!
    assert.equal(e3.valid, 12)
    assert.equal(e3.t1Correct, 8)
    assert.equal(e3.t2GivenT1, 6)
    assert.equal(e3.t2GivenT1Pct, 75)
    assert.equal(e3.t2Correct, 10)
    assert.equal(e3.timeoutT2, 2)
    assert.ok(Math.abs((e3.t1Pct as number) - (8 / 12) * 100) < 1e-9)
    // a technical trial leaves every denominator
    const withTechnical = scoreCells([...trials, record(mainPlan("E", 3, 12), choice(0), choice(1), "width")]).find((cell) => cell.cell === "E3")!
    assert.equal(withTechnical.valid, 12)
    assert.equal(withTechnical.technical, 1)
    assert.equal(withTechnical.t2GivenT1Pct, 75)
})

// a complete main part: per cell `t1Right` trials with a correct T1 (of 12), of them `t2Right` with a correct T2
function completeRun(counts: Record<string, [number, number]>, extra: Partial<EabEndRecord> = {}): EabRecord[] {
    const trials: EabRecord[] = []
    let index = 0
    for (const cell of EAB_CELLS) {
        const [t1Right, t2Right] = counts[cell]
        for (let trial = 0; trial < 12; trial++) {
            const plan = mainPlan(cell[0] as "E" | "N", Number(cell[1]) as 3 | 8, index)
            const firstOk = trial < t1Right
            const secondOk = trial < t2Right
            trials.push(record(plan, firstOk ? choice(0) : { kind: "dontKnow", atMs: 0, method: "key" }, secondOk ? choice(1) : choice(2)))
            index += 1
        }
    }
    trials.push(endRecord(extra))
    return trials
}

test("the summary: the four T2|T1 values, the contrasts from the rounded values, evaluable only with 8 correct T1 in every cell", () => {
    const summary = computeEmotionalAttentionalBlinkSummary(completeRun({ E3: [10, 8], E8: [9, 8], N3: [12, 6], N8: [8, 7] }))
    assert.equal(summary.evaluable, true)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.t2gE3Pct, 80)
    assert.equal(summary.t2gE8Pct, 88.9)
    assert.equal(summary.t2gN3Pct, 50)
    assert.equal(summary.t2gN8Pct, 87.5)
    assert.equal(summary.contrastLag3Pp, 30)
    assert.equal(summary.contrastLag8Pp, 1.4)
    assert.equal(summary.interactionPp, 28.6)
    assert.equal(summary.t1E3Pct, 83.3)
    assert.equal(summary.validByCell, "12|12|12|12")
    assert.equal(summary.t1CorrectByCell, "10|9|12|8")
    assert.equal(summary.t2GivenT1ByCell, "8|8|6|7")
    assert.equal(summary.dontKnowT1ByCell, "2|3|0|4")
    assert.equal(summary.mainTrials, 48)
    assert.equal(summary.language, "de")
    assert.equal(summary.materialVersion, "eab-de-1")
    assert.equal(summary.framePlan, "6,5,1|6,5,1|6,5,1")
    assert.equal(summary.lagPlanMs, "300,800|300,800|300,800")
    assert.equal(summary.lagMsMedians, "300|800")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.qualityExclude, false)
    assert.ok(hasEabComparison(summary as unknown as Record<string, unknown>))
    // 7 correct T1 in one cell: no comparison, the cell values stay
    const tooFew = computeEmotionalAttentionalBlinkSummary(completeRun({ E3: [10, 8], E8: [9, 8], N3: [7, 6], N8: [8, 7] }))
    assert.equal(tooFew.evaluable, false)
    assert.equal(tooFew.effectReason, "tooFewT1Correct")
    assert.equal(tooFew.contrastLag3Pp, null)
    assert.equal(tooFew.interactionPp, null)
    assert.equal(tooFew.t2gN3Pct, 85.7)
    assert.ok(!hasEabComparison(tooFew as unknown as Record<string, unknown>))
    assert.equal(isEvaluable([{ cell: "E3", t1Correct: 8 }, { cell: "E8", t1Correct: 8 }, { cell: "N3", t1Correct: 8 }, { cell: "N8", t1Correct: 8 }]), true)
    assert.equal(isEvaluable([{ cell: "E3", t1Correct: 8 }, { cell: "E8", t1Correct: 8 }, { cell: "N3", t1Correct: 8 }]), false)
    // a repeated run is excluded by the task's own rule
    const repeat = computeEmotionalAttentionalBlinkSummary(completeRun({ E3: [10, 8], E8: [9, 8], N3: [12, 6], N8: [8, 7] }, { repeat: true }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
})

test("skipped, ended early and the display check: the reasons; the practice counts its last attempt", () => {
    const skipped = computeEmotionalAttentionalBlinkSummary([endRecord({ skipped: true, measurements: [] })])
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.effectReason, "skipped")
    assert.equal(skipped.mainTrials, 0)
    assert.equal(skipped.frameMs, "x|x|x")
    const slow = computeEmotionalAttentionalBlinkSummary([endRecord({ skipped: true, slowDisplay: true, measurements: [{ segment: "practice", frameMs: 33.3, refreshHz: 30, plan: framePlanFor(33.3), longIntervals: 0, refused: true, irregular: false }] })])
    assert.equal(slow.effectReason, "displayTooSlow")
    assert.equal(slow.slowDisplayCount, 1)
    const run = completeRun({ E3: [10, 8], E8: [9, 8], N3: [12, 6], N8: [8, 7] }).filter((entry) => entry.kind !== "end" && entry.block === 1)
    const ended = computeEmotionalAttentionalBlinkSummary([...run, endRecord({ skipped: true })])
    assert.equal(ended.effectReason, "endedEarly")
    assert.equal(ended.skipped, false)
    const plan = buildEmotionalAttentionalBlinkPlan(99, "de")
    const practice = [
        record(plan.practice[0], choice(plan.practice[0].t1Slot), choice(plan.practice[0].t2Slot), "hidden"),
        record(plan.practice[0], choice(plan.practice[0].t1Slot), choice(plan.practice[0].t2Slot)),
        record(plan.practice[1], choice(plan.practice[1].t1Slot), { kind: "timeout" })
    ]
    const withPractice = computeEmotionalAttentionalBlinkSummary([...practice, endRecord({ skipped: true })])
    assert.equal(withPractice.practiceCorrect, "2|1")
})

test("the compact codes round-trip, and the decoder rebuilds every main trial", () => {
    const records = simulateEabRecords(seededRandom(3), drawSimulatedEabProfile(seededRandom(4)), "en")
    const summary = computeEmotionalAttentionalBlinkSummary(records)
    const main = records.filter((entry): entry is EabTrial => entry.kind === "trial" && entry.stage === "main")
    const decoded = decodeEmotionalAttentionalBlinkCodes(summary as unknown as Record<string, unknown>)
    assert.equal(decoded.length, 48)
    decoded.forEach((trial, index) => {
        const source = main[index]
        assert.equal(trial.cell, source.cell)
        assert.equal(trial.t1Position, source.t1Position)
        assert.equal(trial.t1, source.t1)
        assert.equal(trial.t2, source.t2)
        assert.equal(trial.t1Answer, source.t1Answer)
        assert.equal(trial.t2Answer, source.t2Answer)
        assert.equal(trial.t1Slot, source.t1Slot)
        assert.equal(trial.t2Slot, source.t2Slot)
        assert.equal(trial.validity, source.technical === null ? "v" : "h")
    })
    // no code cell a spreadsheet would read as a number or a formula
    for (const key of ["trialPlan", "answers", "correctSlots", "validity", "lagMs"] as const) {
        assert.ok(!/^[-=+@]/.test(summary[key]), key)
        assert.ok(!/^\d+$/.test(summary[key]), key)
    }
})

test("the summary limits: at most 50 keys, every string at most 400 characters, the request under 16 KB, accepted by the ingest", () => {
    const summary = computeEmotionalAttentionalBlinkSummary(simulateEabRecords(seededRandom(9), drawSimulatedEabProfile(seededRandom(10)), "de", 1000 / 75)) as unknown as Record<string, unknown>
    // the worst case: every code at its widest (a 4-digit distance, every answer two characters)
    const worst: Record<string, unknown> = { ...summary }
    worst.trialPlan = Array.from({ length: 48 }, () => "D7bb").join("|")
    worst.answers = Array.from({ length: 48 }, () => "dt").join("|")
    worst.correctSlots = Array.from({ length: 48 }, () => "44").join("|")
    worst.validity = "l".repeat(48)
    worst.lagMs = Array.from({ length: 48 }, () => "1066").join("|")
    worst.frameMs = "20.17|20.17|20.17"
    worst.lagPlanMs = "302.5,806.7|302.5,806.7|302.5,806.7"
    for (const candidate of [summary, worst]) {
        assert.ok(Object.keys(candidate).length <= 50, `${Object.keys(candidate).length} keys`)
        for (const [key, value] of Object.entries(candidate)) {
            if (typeof value === "string") assert.ok(value.length <= 400, `${key} ${value.length}`)
        }
        const event: SummaryEvent = {
            version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: candidate,
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-21T10:00:00.000Z"
        }
        assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
        assert.ok(parseSummaryEvent(event).ok)
    }
    assert.ok(!("suspectCount" in summary) || summary.suspectCount === 0)
    assert.equal(summary.timeoutRate, 0)
})

// --- the class view -------------------------------------------------------------------

// a hand-made evaluable summary in the task's shape
function person(e3: number, e8: number, n3: number, n8: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
    const round = (value: number) => Number(value.toFixed(1))
    return {
        t2gE3Pct: e3, t2gE8Pct: e8, t2gN3Pct: n3, t2gN8Pct: n8,
        t1E3Pct: 83.3, t1E8Pct: 91.7, t1N3Pct: 75, t1N8Pct: 100,
        contrastLag3Pp: round(e3 - n3), contrastLag8Pp: round(e8 - n8), interactionPp: round(round(e3 - n3) - round(e8 - n8)),
        evaluable: true, effectReason: null,
        validByCell: "12|12|12|12", t1CorrectByCell: "10|11|9|12", t2GivenT1ByCell: "8|10|5|11", t2CorrectByCell: "9|11|6|11", technicalByCell: "0|0|0|0",
        dontKnowT1ByCell: "1|0|2|0", dontKnowT2ByCell: "1|1|2|0", timeoutT1ByCell: "0|0|1|0", timeoutT2ByCell: "0|0|1|0",
        mainTrials: 48, technicalCount: 0, technicalByCause: "0|0|0", earlyPresses: 1, blurCount: 0, practiceCorrect: "8|6",
        frameMs: "16.67|16.67|16.67", framePlan: "6,5,1|6,5,1|6,5,1", lagPlanMs: "300,800|300,800|300,800", lagMsMedians: "300|800",
        slowDisplayCount: 0, irregularNotices: 0, seed: 4242, generatorVersion: "eab-gen-1", language: "de", materialVersion: "eab-de-1", devicePixelRatio: 2,
        trialPlan: "", answers: "", correctSlots: "", validity: "", lagMs: "",
        skipped: false, repeat: false, qualityExclude: false, suspectCount: 0, timeoutRate: 0,
        ...extra
    }
}
const notEvaluable = (extra: Record<string, unknown> = {}) => person(70, 80, 60, 80, { evaluable: false, effectReason: "tooFewT1Correct", contrastLag3Pp: null, contrastLag8Pp: null, interactionPp: null, ...extra })

test("the class view: hero = the mean Lag-3 contrast of the evaluable persons, the figure of the same persons, both paired measures, the chance line, the companion, the side table", () => {
    const people = [person(70, 85, 55, 80), person(65, 90, 60, 85), person(80, 80, 50, 90), person(60, 75, 60, 70)]
    const presenter = buildInstructorPresenterData(TASK, [...people, notEvaluable(), notEvaluable({ effectReason: "skipped", skipped: true, mainTrials: 0 })]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 4)
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - (15 + 5 + 30 + 0) / 4) < 1e-9)
    assert.deepEqual(presenter.plot!.series.map((series) => series.id), ["e3", "e8", "n3", "n8"])
    assert.deepEqual(presenter.plot!.series.map((series) => series.metric?.count), [4, 4, 4, 4])
    assert.ok(Math.abs((presenter.plot!.series[0].metric?.mean as number) - 68.75) < 1e-9)
    assert.deepEqual(presenter.plot!.groups?.map((group) => group.seriesIds), [["e3", "e8"], ["n3", "n8"]])
    assert.deepEqual(presenter.plot!.references?.map((reference) => reference.value), [25])
    assert.equal(presenter.plot!.domain, "percent")
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.id), ["lag3", "lag8"])
    assert.ok(Math.abs((presenter.pairedMeasures?.measures[0].metric?.mean as number) - 12.5) < 1e-9)
    // v0.18.13: the paired panel names negative and neutral, not the shared lag label twice
    const paired = buildPairedContrast(TASK, people)
    assert.deepEqual(paired?.measures?.map((measure) => [measure.labelA, measure.labelB]), [["neutral, Lag 3", "negative, Lag 3"], ["neutral, Lag 8", "negative, Lag 8"]])
    assert.deepEqual(paired?.measures?.map((measure) => [measure.labelAKey, measure.labelBKey]), [
        ["pages.instructorSession.results.presenter.labels.eabSideNeutral3", "pages.instructorSession.results.presenter.labels.eabSideNegative3"],
        ["pages.instructorSession.results.presenter.labels.eabSideNeutral8", "pages.instructorSession.results.presenter.labels.eabSideNegative8"]
    ])
    assert.equal(paired?.labelA, "neutral, Lag 3")
    assert.equal(paired?.labelB, "negative, Lag 3")
    assert.ok(Math.abs((paired?.stats?.meanDiff as number) - 12.5) < 1e-9)
    assert.equal(presenter.projectorCompanionId, "t1Accuracy")
    assert.deepEqual(presenter.supplementary?.map((item) => item.id), ["t1Accuracy", "t2Overall"])
    assert.equal(presenter.supplementary?.[0].count, 4)
    assert.equal(presenter.levelCounts?.columns.length, 4)
    assert.equal(presenter.levelCounts?.rows.length, 3)
    // the totals cover every counted run (here six hand-made ones with the same counts)
    assert.deepEqual(presenter.levelCounts?.rows[0].totals, [60, 66, 54, 72])
    assert.equal(presenter.smallGroup, true)
    assert.deepEqual(presenter.annotations?.map((annotation) => annotation.key), [EAB_PRESENTER_KEYS.generalAdvantage])
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]).filter(([, count]) => (count as number) > 0), [["skipped", 1], ["tooFew", 1]])
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(methods.evaluable, 4)
    assert.equal(methods.runsDe, 6)
    assert.equal(methods.runsEn, 0)
    assert.equal(methods.lag3Plan, 300)
    assert.equal(methods.lag8PlanMax, 800)
    assert.equal(methods.refresh, 60)
    assert.deepEqual(presenter.methods?.warnings, [])
})

test("the class view: empty text, a single observation, the small-group line from one, the note from two, the mixed-language warning", () => {
    const empty = buildInstructorPresenterData(TASK, [notEvaluable(), notEvaluable()]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, EAB_PRESENTER_KEYS.empty)
    assert.equal(lookup(de, EAB_PRESENTER_KEYS.empty), "Noch kein vollständiger Vergleich. Es fehlen mindestens 8 Durchgänge mit richtigem erstem Ziel in einer oder mehreren Bedingungen.")
    const one = buildInstructorPresenterData(TASK, [person(70, 80, 60, 80)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, true)
    assert.deepEqual(one.annotations ?? [], [])
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, (_, index) => person(70 + index, 80, 60, 80))) as InstructorPresenterSnapshot
    assert.equal(nine.smallGroup, true)
    assert.equal(nine.smallGroupKey, EAB_PRESENTER_KEYS.smallGroup)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, (_, index) => person(70 + index, 80, 60, 80))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    assert.deepEqual(emotionalAttentionalBlinkAnnotations(1), [])
    assert.equal(emotionalAttentionalBlinkAnnotations(2).length, 1)
    assert.equal(lookup(de, EAB_PRESENTER_KEYS.generalAdvantage), "Ein allgemeiner emotionaler Vorteil belegt allein keine Veränderung des Blinkverlaufs.")
    const mixed = buildInstructorPresenterData(TASK, [person(70, 80, 60, 80), person(70, 80, 60, 80, { language: "en", materialVersion: "eab-en-1" })]) as InstructorPresenterSnapshot
    assert.deepEqual(mixed.methods?.warnings.map((warning) => warning.key), [EAB_PRESENTER_KEYS.mixedLanguages])
    // the paired panel appears from three pairs
    assert.equal(buildPairedContrast(TASK, [person(70, 80, 60, 80), person(75, 85, 60, 80)]), null)
    const three = buildPairedContrast(TASK, [person(70, 80, 60, 80), person(75, 85, 60, 80), person(65, 82, 62, 81)])
    assert.deepEqual(three?.measures?.map((measure) => measure.id), ["lag3", "lag8"])
    // the excluded runs only: the same empty text
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [person(70, 80, 60, 80, { repeat: true, qualityExclude: true })]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, EAB_PRESENTER_KEYS.empty)
})

test("the class view's three figures: two overlaid lines over the two lags (negative solid with filled circles, neutral dashed with open squares), a legend, the chance line; the same in the device columns and a publication", () => {
    // every option of the definition is valid (the generic test runs the same over every task)
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const item of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(item.plot), [], item.id)
    const people = [person(70, 85, 55, 80), person(65, 90, 60, 85), person(80, 80, 50, 90), person(60, 75, 60, 70), person(75, 85, 65, 80)]
    const presenter = buildInstructorPresenterData(TASK, [...people, notEvaluable()]) as InstructorPresenterSnapshot
    const figures: Array<[string, InstructorPresenterPlot]> = [["main", presenter.plot!], ...(presenter.supplementary ?? []).map((item): [string, InstructorPresenterPlot] => [item.id, item.plot])]
    assert.deepEqual(figures.map(([id]) => id), ["main", "t1Accuracy", "t2Overall"])
    for (const [id, plot] of figures) {
        assert.equal(plot.overlay, true, id)
        assert.equal(plot.domain, "percent", id)
        assert.equal(plot.connection, "ordered", id)
        assert.deepEqual(plot.categories, [
            { label: "Lag 3 \u00b7 300\u00a0ms", labelKey: `${LABEL_PREFIX}.eabLag3` },
            { label: "Lag 8 \u00b7 800\u00a0ms", labelKey: `${LABEL_PREFIX}.eabLag8` }
        ], id)
        assert.deepEqual(plot.groups?.map((group) => [group.id, group.seriesIds, group.lineStyle, group.marker]), [
            ["negative", ["e3", "e8"], "solid", { shape: "circle", fill: "filled" }],
            ["neutral", ["n3", "n8"], "dashed", { shape: "square", fill: "open" }]
        ], id)
        assert.deepEqual(plot.references?.map((reference) => reference.value), [25], id)
        assert.equal(plot.bars, undefined, id)
        // e3 and n3 share the Lag-3 slot, e8 and n8 the Lag-8 slot
        const layout = overlayLayoutOf(plot)!
        assert.deepEqual([layout.slots, layout.groupCount, layout.slotOf, layout.groupOf], [2, 2, [0, 1, 0, 1], [0, 0, 1, 1]], id)
        // the legend names both lines; no n, since every point rests on the same persons
        assert.deepEqual(overlayLegendEntries(plot, false).map((entry) => [entry.kind, entry.labelKey, entry.lineStyle, entry.marker, entry.count]), [
            ["group", `${LABEL_PREFIX}.eabGroupNegative`, "solid", { shape: "circle", fill: "filled" }, null],
            ["group", `${LABEL_PREFIX}.eabGroupNeutral`, "dashed", { shape: "square", fill: "open" }, null]
        ], id)
        assert.deepEqual(plot.series.map((series) => series.metric?.count), [5, 5, 5, 5], id)
    }
    // no x-axis title on the main figure and the companion (on the projector its row would
    // shrink both figures; the categories name the lags with their nominal ms); the
    // dashboard's figure without the first-word condition keeps it
    assert.deepEqual(figures.map(([id, plot]) => [id, plot.xAxisLabelKey ?? null]), [["main", null], ["t1Accuracy", null], ["t2Overall", `${LABEL_PREFIX}.eabLagAxis`]])
    // The device columns as the app builds them: the server's presenter over one device
    // class's runs (serverStore.buildDeviceGroup: the same builder over those runs, without
    // the combined-only parts) gives the main figure of the dashboard's device column and of
    // the projector's device view; the dashboard draws the further figures of a column
    // through deviceColumnFigure with their groupCounts and the minimum (session-page.tsx).
    const styles = [
        ["solid", { shape: "circle", fill: "filled" }],
        ["dashed", { shape: "square", fill: "open" }]
    ]
    const laptop = withoutCombinedOnlyParts(buildInstructorPresenterData(TASK, people)) as InstructorPresenterSnapshot
    assert.equal(laptop.plot?.overlay, true)
    assert.deepEqual(laptop.plot?.groups?.map((group) => [group.lineStyle, group.marker]), styles)
    assert.deepEqual(laptop.plot?.series.map((series) => series.metric?.count), [5, 5, 5, 5])
    assert.deepEqual(laptop.supplementary?.map((item) => item.id), ["t1Accuracy", "t2Overall"])
    for (const item of laptop.supplementary ?? []) {
        // both lines rest on the same five persons: neither leaves the column
        assert.deepEqual(item.groupCounts, [{ id: "negative", count: 5 }, { id: "neutral", count: 5 }], item.id)
        const column = deviceColumnFigure(item, DEVICE_MIN_PER_GROUP)
        assert.equal(column.tooFew, false, item.id)
        assert.deepEqual(column.hiddenGroups, [], item.id)
        assert.equal(column.plot.overlay, true, item.id)
        assert.deepEqual(column.plot.groups?.map((group) => [group.lineStyle, group.marker]), styles, item.id)
        assert.deepEqual(overlayLegendEntries(column.plot, false).map((entry) => entry.labelKey), [`${LABEL_PREFIX}.eabGroupNegative`, `${LABEL_PREFIX}.eabGroupNeutral`], item.id)
    }
    // four persons on a device: both lines under the minimum, so each further figure of the
    // column is the explained empty state, never an overlay of four persons
    const phone = withoutCombinedOnlyParts(buildInstructorPresenterData(TASK, people.slice(0, 4))) as InstructorPresenterSnapshot
    assert.deepEqual(phone.supplementary?.map((item) => item.id), ["t1Accuracy", "t2Overall"])
    for (const item of phone.supplementary ?? []) assert.equal(deviceColumnFigure(item, DEVICE_MIN_PER_GROUP).tooFew, true, item.id)
    // one faint line per evaluable person on the main figure, in its group's dash
    assert.equal(presenter.plot!.individuals?.length, 5)
    assert.ok(presenter.plot!.individuals?.every((row) => row.length === 4))
    // a publication keeps the overlay and the legend, never the persons' lines
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published.plot?.overlay, true)
    assert.equal(published.plot?.individuals, undefined)
    assert.deepEqual(published.plot?.groups?.map((group) => group.lineStyle), ["solid", "dashed"])
    // the legend, the categories and the axis in both languages
    for (const messages of [en, de]) {
        for (const key of ["eabGroupNegative", "eabGroupNeutral", "eabLag3", "eabLag8", "eabChance", "eabLagAxis"]) assert.ok(lookup(messages, `${LABEL_PREFIX}.${key}`).length > 0, key)
    }
    assert.equal(lookup(de, `${LABEL_PREFIX}.eabLag3`), "Lag 3 \u00b7 300\u00a0ms")
    // short legend labels keep the projector's legend in the figure's title row (Lane P)
    for (const messages of [en, de]) for (const key of ["eabGroupNegative", "eabGroupNeutral"]) assert.ok(lookup(messages, `${LABEL_PREFIX}.${key}`).length <= 16, key)
    assert.equal(lookup(de, `${LABEL_PREFIX}.eabGroupNegative`), "Negative W\u00f6rter")
})

// the runner's source with LF line ends, and one of its handlers up to its closing brace
const runnerSource = () => fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/emotional_attentional_blink.tsx"), "utf8").replace(/\r\n/g, "\n")
function handlerOf(source: string, name: string): string {
    const start = source.indexOf(`    const ${name} = `)
    assert.ok(start >= 0, name)
    const end = source.indexOf("\n    }\n", start)
    assert.ok(end > start, name)
    return source.slice(start, end)
}

test("the runner: Lane C's stageReveal before the first stream of every part and after a screen, Lane C's click rule wired into the own answer pad, the drafted notice in German", () => {
    const source = runnerSource()
    assert.match(source, /import \{ revealArea, waitForAreaVisible \} from "\.\/stageReveal"/)
    assert.match(source, /import \{ isAssistiveClick \} from "\.\/responseFieldsLogic"/)
    // the task-local stand-ins are gone
    assert.doesNotMatch(source, /scrollIntoView|revealStage|event\.detail !== 0/)
    // every part's first stream (practice, block 1, block 2) waits for the check
    assert.match(source, /const startSegment = useCallback\(\(\) => \{\s*revealRef\.current = true/)
    assert.match(source, /waitForAreaVisible\(box, \{ prefer: box \}\)/)
    // The pad's click rule as wired (Lane C's function itself is tested in
    // tests/responseFields.test.ts): a primary pointerdown on an option or on the field
    // sets the press flag; an option's click answers only through isAssistiveClick with
    // that flag; every click inside the box clears it (the box's own handler, after the
    // option's). So the click that ends a tap never answers the second question, also
    // where a browser gives that click no pointer type (the flag is the fallback there).
    const optionDown = handlerOf(source, "onOptionPointerDown")
    assert.match(optionDown, /if \(event\.button !== 0\) return\n\s*pointerPressedRef\.current = true\n/)
    assert.match(optionDown, /respond\(choice, inputMethodOf\(event\.pointerType\), event\.timeStamp\)/)
    assert.match(handlerOf(source, "onStagePointerDown"), /if \(event\.button !== 0\) return\n\s*pointerPressedRef\.current = true\n/)
    assert.match(handlerOf(source, "onOptionClick"), /if \(!isAssistiveClick\(event\.nativeEvent[^)]*, pointerPressedRef\.current\)\) return\n\s*\/\/ recorded as a key press[^\n]*\n\s*respond\(choice, "key", performance\.now\(\)\)/)
    assert.match(handlerOf(source, "onBoxClick"), /pointerPressedRef\.current = false/)
    assert.equal(source.match(/pointerPressedRef\.current = true/g)?.length, 2)
    assert.equal(source.match(/pointerPressedRef\.current = false/g)?.length, 1)
    assert.equal(source.match(/isAssistiveClick\(/g)?.length, 1)
    // the wiring: both question pages stand in the box, which clears the flag on every
    // click inside it; every option and "Don't know" press and click through the handlers
    const box = source.slice(source.indexOf("    const box = ("), source.indexOf("    const skipButton = ("))
    assert.match(box, /<div ref=\{boxRef\}[^>]*onClick=\{onBoxClick\}[^>]*data-eab-box="">/)
    assert.match(box, /onPointerDown=\{onStagePointerDown\}/)
    assert.match(box, /\{words && questionPage\(1, words\.t1Options\)\}\n\s*\{words && questionPage\(2, words\.t2Options\)\}/)
    const pages = source.slice(source.indexOf("    const questionPage = ("), source.indexOf("    const box = ("))
    assert.match(pages, /onPointerDown=\{onOptionPointerDown\(slot\)\}\n\s*onClick=\{onOptionClick\(slot\)\}/)
    assert.match(pages, /onPointerDown=\{onOptionPointerDown\("dontKnow"\)\}\n\s*onClick=\{onOptionClick\("dontKnow"\)\}/)
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    assert.equal(runner["The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready."], "Die Aufgabe wurde angehalten, weil das graue Feld nicht vollst\u00e4ndig zu sehen war. Schlie\u00dfe, was es verdeckt. Weiter, sobald du bereit bist.")
})

test("a part starts at the normal page size only: the buttons that lock a part's zoom wait while the page is pinch-zoomed, with their line in German", () => {
    // the stage guard's tolerance (0.01) around the normal size; no visual viewport is the normal size
    assert.equal(pinchZoomedIn(1), false)
    assert.equal(pinchZoomedIn(1.005), false)
    assert.equal(pinchZoomedIn(1.01), false)
    assert.equal(pinchZoomedIn(1.02), true)
    assert.equal(pinchZoomedIn(1.5), true)
    assert.equal(pinchZoomedIn(0.8), false)
    for (const value of [undefined, null, Number.NaN, Number.POSITIVE_INFINITY, "1.5"]) assert.equal(pinchZoomedIn(value), false, String(value))
    const source = runnerSource()
    // every handler that takes a new zoom lock refuses while the page is pinch-zoomed, so a
    // part's lock always holds a zoom the field fits in and the student can find again
    assert.equal(source.match(/lockLayout\(false\)/g)?.length, 3)
    for (const name of ["beginSegment", "onRetryMeasure", "onIrregularContinue"]) {
        assert.match(handlerOf(source, name), /if \(!isArmed\(\) \|\| fitStatus !== "ok" \|\| pinchedNow\(\)\) return\n\s*lockLayout\(false\)/, name)
    }
    // their five buttons wait and show the line; the pause screen keeps asking for the block's zoom
    assert.match(source, /const pinched = useSyncExternalStore\(subscribePinch, pinchedNow, notPinchedOnServer\)/)
    assert.equal(source.match(/disabled=\{fitStatus !== "ok" \|\| pinched\}/g)?.length, 5)
    assert.equal(source.match(/\{pinchNotice\}/g)?.length, 5)
    assert.match(source, /disabled=\{fitStatus !== "ok" \|\| zoomOff\} onKeyDown=\{ignoreRepeat\} onClick=\{onResume\}/)
    assert.match(source, /const screenButtonReady = fitEnabled && fitStatus === "ok" && !\(phase === "PAUSED" \? zoomOff : pinched\)/)
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    assert.equal(runner["First zoom out to the normal page size, so that the whole grey field fits on the screen."], "Zoome zuerst heraus bis zur normalen Seitengr\u00f6\u00dfe, damit das ganze graue Feld auf den Bildschirm passt.")
})

test("the unconditional T2 and the shares over the valid trials", () => {
    const summary = person(70, 80, 60, 80)
    assert.equal(t2OverallPctOf(summary, "E3"), 75)
    assert.equal(t2OverallPctOf({ validByCell: "0|0|0|0", t2CorrectByCell: "0|0|0|0" }, "E3"), null)
    assert.equal(shareOverValidOf(summary, "dontKnowT2ByCell"), Number(((4 / 48) * 100).toFixed(1)))
    assert.deepEqual(eabParsePipe("1|x||4", 4), [1, null, null, 4])
})

test("a simulated class: fresh runs through the ingest rules, the contrasts equal the rounded cell differences, the seed's language kept", () => {
    const seedSummary = computeEmotionalAttentionalBlinkSummary(simulateEabRecords(seededRandom(5), drawSimulatedEabProfile(seededRandom(6)), "de")) as unknown as Record<string, unknown>
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: "1.0", summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-21T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }))
    for (const event of events) {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.language, "de")
        assert.equal(summary.materialVersion, "eab-de-1")
        assert.equal((summary.validity as string).length, summary.mainTrials)
        if (summary.evaluable === true) {
            assert.equal(summary.contrastLag3Pp, Number(((summary.t2gE3Pct as number) - (summary.t2gN3Pct as number)).toFixed(1)))
            assert.equal(summary.contrastLag8Pp, Number(((summary.t2gE8Pct as number) - (summary.t2gN8Pct as number)).toFixed(1)))
        }
        assert.ok(Object.keys(summary).length <= 50)
    }
    const presenter = buildInstructorPresenterData(TASK, events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 12, `${presenter.hero.metric?.count} evaluable`)
    // the blink: Lag 3 lower than Lag 8 for the neutral words on average
    const means = presenter.plot!.series.map((series) => series.metric!.mean)
    assert.ok(means[2] < means[3], JSON.stringify(means))
    assert.deepEqual(reconcileSimulatedEmotionalAttentionalBlinkSummary({}, { skipped: true, effectReason: "skipped" }, seededRandom(1)), { skipped: true, effectReason: "skipped" })
})

// --- the task ----------------------------------------------------------------------------

test("the task: experimental, the owner's names, held and closing at the reveal, observed without medals, the content note, the room, the duration", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Two Highlighted Words")
    assert.equal(definition.instructorName, "Emotional attentional blink: second word target")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.assignmentFor, undefined)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.getValue(person(70, 80, 60, 80)), 10)
    assert.equal(definition.distribution.getValue(notEvaluable()), null)
    assert.equal(definition.distribution.getValue(person(70, 80, 60, 80, { qualityExclude: true })), null)
    assert.equal(definition.deviceSplitUnavailableKey, "pages.instructorSession.devices.taskRequirement.emotional_attentional_blink")
    assert.ok(lookup(en, definition.deviceSplitUnavailableKey as string).length > 20)
    assert.equal(lookup(de, `tasks.meta.${TASK}.displayName`), "Zwei hervorgehobene Wörter")
    assert.equal(lookup(de, `tasks.meta.${TASK}.instructorName`), "Emotionaler Attentional Blink: zweites Wortziel")
    assert.equal(lookup(de, `tasks.meta.${TASK}.contentNote`), "Die Aufgabe enthält Wörter zu Angst, Konflikten und Schmerz. Du kannst sie überspringen.")
    assert.equal(definition.contentNote, "The task contains words about fear, conflicts and pain. You can skip it.")
    assert.deepEqual(definition.minStage, { width: EAB_STAGE.width, height: EAB_STAGE.height, chrome: { ...EAB_STAGE.chrome } })
    // a 336 px window offers the 320 px field
    assert.equal(isViewportTooSmall(336, 700, windowMinimumFor(definition)), false)
    assert.equal(isViewportTooSmall(320, 700, windowMinimumFor(definition)), true)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 4, max: 6, slowMax: 9 })
    assert.ok(Math.abs((estimateTaskDurationMs(TASK, {}, "typical") as number) / 1000 - 299.6) < 0.2)
    assert.ok(Math.abs((estimateTaskDurationMs(TASK, {}, "limit") as number) / 1000 - 512.4) < 0.2)
})

test("the duration model mirrors the task's numbers", () => {
    assert.equal(EAB_TIMING.FIXATION_MS, 400)
    assert.equal(EAB_TIMING.SOA_MS, 100)
    assert.equal(EAB_TIMING.POST_STREAM_MS, 200)
    assert.equal(EAB_TIMING.RESPONSE_LIMIT_MS, 3000)
    assert.equal(EAB_TIMING.FEEDBACK_MS, 800)
    assert.equal(EAB_TIMING.ITI_MS, 300)
    assert.equal(EAB_TIMING.THANKS_MS, 1500)
    assert.equal(EAB_STRUCTURE.POSITIONS, 18)
    assert.equal(EAB_STRUCTURE.PRACTICE_TRIALS, 8)
    assert.equal(EAB_STRUCTURE.MAIN_TRIALS, 48)
    assert.equal(EAB_STRUCTURE.BLOCKS, 2)
    assert.equal(EAB_THRESHOLDS.MIN_T1_CORRECT_PER_CELL, 8)
    assert.equal(EAB_THRESHOLDS.CHANCE_PERCENT, 25)
    assert.equal(EAB_GEOMETRY.WORD_PX, 28)
    assert.equal(EAB_GEOMETRY.BACKGROUND, "#808080")
    assert.equal(EAB_GEOMETRY.DISTRACTOR_INK, "#000000")
    assert.equal(EAB_GEOMETRY.TARGET_INK, "#FFFFFF")
})

test("the library: Emotion and attention, the specification's teaching note and questions, the overlap with the dot probe named", () => {
    const info = taskLibraryInfo[TASK]
    assert.equal(info.categoryId, "emotion_attention")
    assert.equal(info.isCoreTask, false)
    assert.equal(lookup(de, `tasks.library.${TASK}.teachingNote`), "Wenn zwei Ziele rasch nacheinander erscheinen, wird das zweite häufig schlechter berichtet. Emotional bedeutsame Wörter können dabei einen Erkennungsvorteil besitzen. Wir betrachten T2 zunächst nur in Durchgängen mit richtigem T1 und zeigen deshalb auch die T1-Trefferquote. Unsere eigene Wortliste und das Auswahlformat beeinflussen das Ergebnis; eine Bildfassung oder ein emotionaler Distraktor wäre ein anderes Experiment.")
    assert.equal(lookup(de, `tasks.library.${TASK}.resultHint`), lookup(de, `tasks.library.${TASK}.teachingNote`))
    const questions = lookup(de, `tasks.library.${TASK}.discussionQuestions`).split("\n")
    assert.equal(questions[0], "Warum ändert sich der Nenner, wenn wir T2 nur nach richtigem T1 auswerten?")
    assert.equal(questions[1], "Wäre ein gleich großer emotionaler Vorteil bei beiden Abständen schon eine Veränderung des Blinkeffekts?")
    assert.equal(questions.length, 3)
    assert.match(lookup(de, `tasks.library.${TASK}.lectureHallFit`), /„Zwei hervorgehobene Wörter“ und „Zwei Wörter und ein Punkt“ verwenden dieselben 24 emotionalen und neutralen Wörter \(in beiden Sprachen\); wer beide Aufgaben im selben Kurs einsetzt, zeigt in der zweiten bereits bekannte Wörter\./)
    assert.match(lookup(en, `tasks.library.${TASK}.lectureHallFit`), /Two Highlighted Words and Two Words and a Dot use the same 24 emotional and neutral words \(in both languages\); in a course that runs both tasks, the second one shows words the students already know\./)
    // the student-visible texts never name the emotion, the blink or the lags
    for (const messages of [en, de]) {
        for (const key of [`tasks.meta.${TASK}.displayName`, `tasks.meta.${TASK}.description`, `tasks.library.${TASK}.principle`]) {
            assert.doesNotMatch(lookup(messages, key), /emotion|blink|lag|negativ/i, key)
        }
    }
})

test("the instruction stays the specification's German sentence; no diagnostic labels", () => {
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions").exact
    assert.ok(Object.values(instructions).includes("Merke dir die beiden hellen Wörter in ihrer Reihenfolge. Wähle danach zuerst das erste und dann das zweite helle Wort. Wenn du keines erkannt hast, wähle ‚Weiß ich nicht‘. Achte auf beide Wörter."))
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    assert.equal(runner["The task contains words about fear, conflicts and pain. You can skip it."], "Die Aufgabe enthält Wörter zu Angst, Konflikten und Schmerz. Du kannst sie überspringen.")
    const texts = JSON.stringify([en, de].map((messages) => [lookup(messages, EAB_PRESENTER_KEYS.methods), lookup(messages, EAB_PRESENTER_KEYS.levelCounts), lookup(messages, EAB_PRESENTER_KEYS.smallGroup)]))
    assert.doesNotMatch(texts, /bewiesen|proven|intakt|intact|diagnos/i)
})

test("numbers and their units never break apart in the task's texts", () => {
    const files = ["src/lib/tasks/emotional_attentional_blink.tsx", "src/lib/tasks/emotionalAttentionalBlinkPresenter.ts", "src/lib/tasks/emotionalAttentionalBlinkMaterials.ts"]
    for (const file of files) {
        const source = fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
        // only the strings shown to people: the JSX texts and the string literals (comments are skipped)
        const withoutComments = source.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "")
        const strings = withoutComments.match(/"[^"\n]*"|>[^<>{}\n]+</g) ?? []
        for (const text of strings) assert.doesNotMatch(text, BREAKABLE_UNIT, `${file}: ${text}`)
    }
    for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
        const table = getRuntimeReplacementTable("de", TASK, section).exact
        for (const [english, german] of Object.entries(table)) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
        }
    }
    const collect = (node: unknown, out: string[]) => {
        if (typeof node === "string") out.push(node)
        else if (node && typeof node === "object") for (const value of Object.values(node)) collect(value, out)
    }
    for (const messages of [en, de]) {
        const texts: string[] = []
        const pages = messages.pages as Record<string, Record<string, unknown>>
        const presenter = (pages.instructorSession.results as Record<string, Record<string, Record<string, unknown>>>).presenter
        for (const group of Object.values(presenter)) {
            if (group && typeof group === "object") for (const [key, value] of Object.entries(group)) if (/^eab|emotional_attentional_blink/.test(key)) collect(value, texts)
        }
        collect((messages.tasks as Record<string, Record<string, unknown>>).meta[TASK], texts)
        collect((messages.tasks as Record<string, Record<string, unknown>>).library[TASK], texts)
        for (const text of texts) assert.doesNotMatch(text, BREAKABLE_UNIT, text)
    }
})
