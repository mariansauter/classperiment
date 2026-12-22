import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { buildInstructorPresenterData, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    taskDefinitions,
    VCL_KEY_MAPPINGS,
    VCL_MATERIAL_VERSIONS,
    VCL_SPLITS,
    VCL_STIMULUS,
    VCL_STRUCTURE,
    VCL_THRESHOLDS,
    VCL_TIMING,
    type VclKeyMapping,
    type VclSplit
} from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"
import {
    buildVclRunPlan,
    computeValenceContingencySummary,
    decodeVclTrials,
    drawVclSimulationProfile,
    encodeVclTrial,
    reconcileSimulatedValenceContingencySummary,
    vclAssignmentFrom,
    vclAwarenessEntries,
    vclAwarenessTotals,
    vclBlockItems,
    vclMeanOfDifferences,
    vclParseBlockRts,
    vclParsePair,
    vclPracticeFeedback,
    vclPracticeItems,
    vclRtQualifies,
    simulateVclRecords,
    vclSideOfValence,
    vclTrainedValence,
    vclTrialState,
    vclValenceOfSide,
    type VclAnswer,
    type VclEndRecord,
    type VclItem,
    type VclRecord,
    type VclTechnical,
    type VclTrialRecord
} from "../src/lib/tasks/valenceContingencyLogic"
import {
    VCL_MATERIALS,
    VCL_NONWORD_IDS,
    vclLanguageOf,
    vclMaterialStrings,
    vclTargetWord,
    vclValenceOfTarget,
    type VclLanguage,
    type VclNonwordId
} from "../src/lib/tasks/valenceContingencyMaterials"
import { VCL_PRESENTER_KEYS } from "../src/lib/tasks/valenceContingencyPresenter"
import { ALL_LOCALES, BASE_LOCALES, RUNTIME_COPY_LOCALES, loadMerged } from "./helpers/messages"

// --- helpers ----------------------------------------------------------------------------------

const PRESENTER = "pages.instructorSession.results.presenter"
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

interface Outcome {
    // "right": the word's category; "wrong": the other one; null: no answer within 1.8 s
    answer?: "right" | "wrong" | null
    rt?: number
    technical?: VclTechnical | null
    earlyPresses?: number
}

type OutcomeOf = (item: VclItem, block: number, index: number) => Outcome

interface RunOptions {
    split?: VclSplit
    keyMapping?: VclKeyMapping
    seed?: number
    language?: VclLanguage
    main?: OutcomeOf
    practice?: (item: VclItem, index: number) => Outcome
    // the answers by letter string; undefined: no questions asked
    questions?: Partial<Record<VclNonwordId, VclAnswer | null>>
    // the number of main trials shown (the rest never shown)
    shownMain?: number
    end?: Partial<VclEndRecord>
}

function trialRecord(item: VclItem, stage: "practice" | "main", block: number, position: number, outcome: Outcome): VclTrialRecord {
    const valence = vclValenceOfTarget(item.target)
    const answer = outcome.answer === undefined ? "right" : outcome.answer
    const technical = outcome.technical ?? null
    const response = technical && technical !== "timing" ? null : answer === null ? null : answer === "right" ? valence : (valence === "P" ? "U" : "P")
    const rtMs = response === null ? null : outcome.rt ?? 600
    return {
        kind: "trial", stage, isPractice: stage === "practice", block, position, nonword: item.nonword, target: item.target, frequent: item.frequent,
        response, rtMs, method: response === null ? null : "key", technical, earlyPresses: outcome.earlyPresses ?? 0,
        nonwordMs: 251, fixationAt: null, targetAt: null, answerAt: null
    }
}

function run(options: RunOptions = {}): VclRecord[] {
    const split = options.split ?? "TB"
    const seed = options.seed ?? 4242
    const plan = buildVclRunPlan(seed, split)
    const records: VclRecord[] = []
    plan.practice.forEach((item, index) => records.push(trialRecord(item, "practice", 0, index + 1, options.practice?.(item, index) ?? {})))
    let shown = 0
    plan.blocks.forEach((items, blockIndex) => {
        items.forEach((item, index) => {
            if (options.shownMain !== undefined && shown >= options.shownMain) return
            shown += 1
            records.push(trialRecord(item, "main", blockIndex + 1, index + 1, options.main?.(item, blockIndex + 1, index) ?? {}))
        })
    })
    if (options.questions) {
        plan.questionOrder.forEach((nonword, index) => {
            const answer = options.questions?.[nonword]
            records.push({ kind: "question", nonword, position: index + 1, answer: answer === undefined ? null : answer, rtMs: answer ? 2000 : null, resets: 0 })
        })
    }
    const language = options.language ?? "en"
    records.push({
        kind: "end", language, materialVersion: VCL_MATERIAL_VERSIONS[language], predictorSplit: split, keyMapping: options.keyMapping ?? "positiveLeft",
        seed, practice: plan.practice, blocks: plan.blocks, questionOrder: plan.questionOrder, skipped: false, skipPhase: null, repeat: false,
        durationSec: 320, blockStarts: [0, 104, 209], ...options.end
    })
    return records
}

const summaryOf = (records: VclRecord[]) => computeValenceContingencySummary(records) as unknown as Record<string, unknown>

// per letter string a constant time in frequent and rare pairings
function timedBy(times: Record<VclNonwordId, [number, number]>): OutcomeOf {
    return (item) => ({ rt: item.nonword ? times[item.nonword][item.frequent ? 0 : 1] : 600 })
}

function event(summary: Record<string, unknown>): SummaryEvent {
    return {
        version: "1.0", sessionCode: "ABCD", clientId: "c", summaryId: "s", taskName: "valence_contingency", taskVersion: "1.0", summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 144, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
}

function readMessages(locale: "en" | "de"): Record<string, unknown> {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(tree: Record<string, unknown>, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), tree)
}

// --- material ---------------------------------------------------------------------------------

test("the German pool is the specification's list; the English pool keeps its structure and rules", () => {
    const de = VCL_MATERIALS.de
    assert.equal(de.version, "valence-own-de-v1")
    assert.deepEqual(VCL_NONWORD_IDS.map((id) => de.nonwords[id]), ["TAFEKU", "BONIVA", "LUMASE", "RIPODA"])
    assert.deepEqual([...de.targets.P], ["Freude", "Glück", "Liebe"])
    assert.deepEqual([...de.targets.U], ["Ärger", "Ekel", "Hass"])
    assert.equal(de.practiceSign, "XXXX")
    const en = VCL_MATERIALS.en
    assert.equal(en.version, "valence-own-en-v1")
    assert.deepEqual(VCL_NONWORD_IDS.map((id) => en.nonwords[id]), ["TAFEKU", "BOGINU", "LUMASE", "RIPODA"])
    assert.deepEqual([...en.targets.P], ["Joy", "Love", "Happiness"])
    assert.deepEqual([...en.targets.U], ["Anger", "Disgust", "Hate"])
    assert.equal(en.practiceSign, "XXXX")
    // the English rules: counts, initial capitals, plain letters, distinct words, matched mean length, no colour words
    const mean = (words: readonly string[]) => words.reduce((sum, word) => sum + word.length, 0) / words.length
    assert.ok(Math.abs(mean(en.targets.P) - mean(en.targets.U)) <= 1)
    const words = [...en.targets.P, ...en.targets.U]
    assert.equal(new Set(words.map((word) => word.toLowerCase())).size, 6)
    for (const word of words) assert.match(word, /^[A-Z][a-z]+$/, word)
    for (const nonword of VCL_NONWORD_IDS.map((id) => en.nonwords[id])) assert.match(nonword, /^[A-Z]{6}$/)
    const colours = ["red", "green", "blue", "yellow", "black", "white", "orange", "pink", "purple", "brown", "grey", "gray", "gold", "silver", "rose", "violet", "lime"]
    for (const word of words) assert.ok(!colours.includes(word.toLowerCase()), word)
    // the nonword initials are the letters of the assignment codes in both pools
    for (const pool of [de, en]) assert.deepEqual(VCL_NONWORD_IDS.map((id) => pool.nonwords[id][0]), ["T", "B", "L", "R"])
    assert.deepEqual(VCL_MATERIAL_VERSIONS, { de: "valence-own-de-v1", en: "valence-own-en-v1" })
    assert.equal(vclLanguageOf("de"), "de")
    assert.equal(vclLanguageOf("en"), "en")
    assert.equal(vclLanguageOf(undefined), "en")
    assert.equal(vclTargetWord(de, 2), "Glück")
    assert.equal(vclTargetWord(en, 6), "Hate")
})

test("no runtime replacement ever changes a letter string, a word or XXXX (both pools, every table)", () => {
    const strings = [...vclMaterialStrings(VCL_MATERIALS.de), ...vclMaterialStrings(VCL_MATERIALS.en)]
    // no key of any task's German runtime copy equals a stimulus string
    for (const [taskName, entry] of Object.entries(TASK_RUNTIME_COPY_DE)) {
        for (const section of ["instructions", "runner", "summary"] as const) {
            for (const key of Object.keys(entry[section]?.exact ?? {})) assert.ok(!strings.includes(key), `${taskName}/${section}: ${key}`)
        }
    }
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "valence_contingency", section)
            for (const word of strings) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
    const runner = getRuntimeReplacementTable("de", "valence_contingency", "runner")
    assert.equal(applyRuntimeReplacements("Pleasant", runner), "Angenehm")
    assert.equal(applyRuntimeReplacements("Wrong category", runner), "Falsche Kategorie")
    assert.equal(applyRuntimeReplacements("No answer", runner), "Keine Antwort")
    assert.equal(applyRuntimeReplacements("Skip task", runner), "Aufgabe überspringen")
})

// --- design and sequence -------------------------------------------------------------------------

test("the design: six splits with the key side nested; the summary carries both keys", () => {
    const design = taskDefinitions.valence_contingency.assignmentFor?.({})
    assert.deepEqual(design, {
        counterbalance: [
            { key: "predictorSplit", levels: VCL_SPLITS },
            { key: "keyMapping", levels: VCL_KEY_MAPPINGS, within: "predictorSplit" }
        ]
    })
    assert.deepEqual([...VCL_SPLITS], ["TB", "TL", "TR", "BL", "BR", "LR"])
    for (const split of VCL_SPLITS) {
        const pleasant = VCL_NONWORD_IDS.filter((nonword) => vclTrainedValence(split, nonword) === "P")
        assert.equal(pleasant.length, 2, split)
    }
    assert.equal(vclTrainedValence("TB", "a"), "P")
    assert.equal(vclTrainedValence("TB", "c"), "U")
    assert.equal(vclTrainedValence("LR", "d"), "P")
    assert.equal(vclSideOfValence("P", "positiveLeft"), "left")
    assert.equal(vclSideOfValence("P", "positiveRight"), "right")
    assert.equal(vclValenceOfSide("left", "positiveRight"), "U")
    const summary = summaryOf(run({ split: "BR", keyMapping: "positiveRight" }))
    assert.equal(summary.predictorSplit, "BR")
    assert.equal(summary.keyMapping, "positiveRight")
    // a page without an assignment draws valid levels
    const drawn = vclAssignmentFrom(undefined, seededRandom(3))
    assert.ok((VCL_SPLITS as readonly string[]).includes(drawn.predictorSplit))
    assert.ok((VCL_KEY_MAPPINGS as readonly string[]).includes(drawn.keyMapping))
    assert.deepEqual(vclAssignmentFrom({ predictorSplit: "TL", keyMapping: "positiveLeft" }), { predictorSplit: "TL", keyMapping: "positiveLeft" })
})

test("every block of all twelve forms over 200 seeds: the exact cell counts, no repeated letter string, at most three of a category in a row, across the pauses", () => {
    const valence = (item: VclItem) => vclValenceOfTarget(item.target)
    for (const split of VCL_SPLITS) {
        for (const keyMapping of VCL_KEY_MAPPINGS) {
            for (let seed = 1; seed <= 200; seed++) {
                const plan = buildVclRunPlan(seed * 7919 + split.charCodeAt(0) + (keyMapping === "positiveLeft" ? 0 : 1), split)
                const all = plan.blocks.flat()
                for (const block of plan.blocks) {
                    assert.equal(block.length, 48)
                    assert.equal(block.filter((item) => item.frequent).length, 36)
                    assert.equal(block.filter((item) => valence(item) === "P").length, 24)
                    for (const nonword of VCL_NONWORD_IDS) {
                        const own = block.filter((item) => item.nonword === nonword)
                        assert.equal(own.length, 12)
                        assert.equal(own.filter((item) => item.frequent).length, 9)
                        const trained = vclTrainedValence(split, nonword)
                        for (const target of [1, 2, 3, 4, 5, 6] as const) {
                            const cell = own.filter((item) => item.target === target)
                            assert.equal(cell.length, vclValenceOfTarget(target) === trained ? 3 : 1)
                            assert.ok(cell.every((item) => item.frequent === (vclValenceOfTarget(target) === trained)))
                        }
                    }
                    for (const target of [1, 2, 3, 4, 5, 6] as const) assert.equal(block.filter((item) => item.target === target).length, 8)
                }
                assert.ok(longestRun(all, valence) <= 3, `${split} ${seed}`)
                for (let index = 1; index < all.length; index++) assert.notEqual(all[index].nonword, all[index - 1].nonword)
                assert.equal(plan.practice.length, 12)
                for (const target of [1, 2, 3, 4, 5, 6] as const) assert.equal(plan.practice.filter((item) => item.target === target).length, 2)
                assert.ok(plan.practice.every((item) => item.nonword === null))
                assert.ok(longestRun(plan.practice, valence) <= 3)
                assert.deepEqual([...plan.questionOrder].sort(), ["a", "b", "c", "d"])
            }
        }
    }
    // the list order: 48 items, 36 frequent; the practice: every word twice
    assert.equal(vclBlockItems("TB").length, 48)
    assert.equal(vclPracticeItems().length, 12)
    // the same seed gives the same run
    assert.deepEqual(buildVclRunPlan(99, "TL"), buildVclRunPlan(99, "TL"))
})

// --- scoring -----------------------------------------------------------------------------------

test("the control value: differences 20, 40, 0 and -20 ms give +10 ms; rare minus frequent equals the main value", () => {
    assert.equal(vclMeanOfDifferences([20, 40, 0, -20]), 10)
    const summary = summaryOf(run({ main: timedBy({ a: [500, 520], b: [500, 540], c: [500, 500], d: [500, 480] }) }))
    assert.equal(summary.rtEvaluable, true)
    assert.equal(summary.rtReason, "ok")
    assert.equal(summary.frequentRt, 500)
    assert.equal(summary.rareRt, 510)
    assert.equal(summary.rtContrast, 10)
    assert.equal((summary.rareRt as number) - (summary.frequentRt as number), summary.rtContrast)
    assert.equal(summary.rtByNonword, "500|520;500|540;500|500;500|480")
    assert.equal(summary.rtCountsByNonword, "18|6;18|6;18|6;18|6")
    // block 1 is the lead-in: a different time there changes nothing
    const lead = summaryOf(run({ main: (item, block) => ({ rt: block === 1 ? 900 : timedBy({ a: [500, 520], b: [500, 540], c: [500, 500], d: [500, 480] })(item, block, 0).rt }) }))
    assert.equal(lead.rtContrast, 10)
    // a negative value keeps its sign
    const negative = summaryOf(run({ main: timedBy({ a: [520, 500], b: [530, 500], c: [510, 500], d: [500, 500] }) }))
    assert.equal(negative.rtContrast, -15)
})

test("more trials of one letter string do not change its weight: the unweighted mean of four differences", () => {
    const records = run({ main: timedBy({ a: [500, 600], b: [500, 500], c: [500, 500], d: [500, 500] }) })
    const extra = records.filter((record): record is VclTrialRecord => record.kind === "trial" && record.stage === "main" && record.nonword === "a" && record.block >= 2)
    const summary = summaryOf([...records.slice(0, -1), ...extra, ...extra, records[records.length - 1]])
    assert.equal(summary.rtContrast, 25)
    assert.equal(summaryOf(records).rtContrast, 25)
})

test("the RT boundaries: 200 and 1,800 ms are valid, 199 ms is early (logged, out of both measures), no answer is a timeout", () => {
    const state = (rtMs: number | null, response: "P" | "U" | null = "P") => vclTrialState({ technical: null, response, rtMs, target: 1 })
    assert.equal(state(200), "c")
    assert.equal(state(1800), "c")
    assert.equal(state(199), "e")
    assert.equal(state(199, "U"), "f")
    assert.equal(state(1801), "t")
    assert.equal(state(null, null), "t")
    assert.equal(state(700, "U"), "w")
    assert.equal(vclTrialState({ technical: "timing", response: "P", rtMs: 650, target: 1 }), "m")
    // early answers and timeouts are counted per pairing in blocks 2 and 3
    const summary = summaryOf(run({ main: (item, block, index) => (block >= 2 && index === 0 ? { rt: 150 } : block >= 2 && index === 1 ? { answer: null } : {}) }))
    const total = (value: unknown) => vclParsePair(value).reduce<number>((sum, part) => sum + (part ?? 0), 0)
    assert.equal(total(summary.earlyFR), 2)
    assert.equal(total(summary.timeoutsFR), 2)
    assert.equal(summary.validFR, "72|24")
})

test("the minima: 11 frequent or 3 rare valid times at one letter string give no contrast (never 0 ms); 12 and 4 do", () => {
    // letter string "a": drop frequent answers in blocks 2-3 until 11 remain
    let dropped = 0
    const elevenFrequent = summaryOf(run({ main: (item, block) => (block >= 2 && item.nonword === "a" && item.frequent && dropped++ < 7 ? { answer: null } : {}) }))
    assert.equal(elevenFrequent.rtEvaluable, false)
    assert.equal(elevenFrequent.rtReason, "tooFew")
    assert.equal(elevenFrequent.rtContrast, null)
    assert.equal(elevenFrequent.frequentRt, null)
    let droppedTwelve = 0
    const twelve = summaryOf(run({ main: (item, block) => (block >= 2 && item.nonword === "a" && item.frequent && droppedTwelve++ < 6 ? { answer: "wrong" } : {}) }))
    assert.equal(twelve.rtEvaluable, true)
    let droppedRare = 0
    const threeRare = summaryOf(run({ main: (item, block) => (block >= 2 && item.nonword === "b" && !item.frequent && droppedRare++ < 3 ? { rt: 150 } : {}) }))
    assert.equal(threeRare.rtEvaluable, false)
    assert.equal(threeRare.rtContrast, null)
    let droppedFour = 0
    const fourRare = summaryOf(run({ main: (item, block) => (block >= 2 && item.nonword === "b" && !item.frequent && droppedFour++ < 2 ? { technical: "hidden" } : {}) }))
    assert.equal(fourRare.rtEvaluable, true)
    // an empty rare cell never yields 0 ms
    const noRare = summaryOf(run({ main: (item) => (!item.frequent ? { answer: null } : {}) }))
    assert.equal(noRare.rtContrast, null)
    assert.match(noRare.rtByNonword as string, /\|-;/)
})

test("the error measure: at least 15 frequent and 5 rare timely answers per letter string, the mean of four differences in points", () => {
    // one wrong rare answer of six at every letter string, none frequent: 16.67 points each
    const counters: Record<string, number> = {}
    const summary = summaryOf(run({ main: (item, block) => {
        if (block < 2 || item.frequent || !item.nonword) return {}
        const key = `${item.nonword}`
        counters[key] = (counters[key] ?? 0) + 1
        return counters[key] === 1 ? { answer: "wrong" } : {}
    } }))
    assert.equal(summary.errEvaluable, true)
    assert.equal(summary.errFrequent, 0)
    assert.equal(summary.errRare, 16.67)
    assert.equal(summary.errDelta, 16.67)
    assert.equal(summary.errCountsByNonword, "18|6;18|6;18|6;18|6")
    // a wrong answer counts in the errors, not in the times
    assert.equal(summary.rtCountsByNonword, "18|5;18|5;18|5;18|5")
    // two rare answers of "c" out in time: 4 timely rare answers, no error contrast (the RT contrast stays)
    let outs = 0
    const fewRare = summaryOf(run({ main: (item, block) => (block >= 2 && item.nonword === "c" && !item.frequent && outs++ < 2 ? { answer: null } : {}) }))
    assert.equal(fewRare.errEvaluable, false)
    assert.equal(fewRare.errDelta, null)
    assert.equal(fewRare.rtEvaluable, true)
    // the error rates: wrong / timely answers per letter string
    assert.equal(vclParsePair((summary.errByNonword as string).split(";")[0])[1], 16.7)
})

test("the error minima at their limits: 15 frequent and 5 rare timely answers count, 14 and 4 do not; answers under 200 ms are no timely answers", () => {
    const limited = (nonword: VclNonwordId, frequent: boolean, count: number, outcome: Outcome) => {
        let made = 0
        return summaryOf(run({ main: (item, block) => (block >= 2 && item.nonword === nonword && item.frequent === frequent && made++ < count ? outcome : {}) }))
    }
    const fifteen = limited("a", true, 3, { answer: null })
    assert.equal(fifteen.errCountsByNonword, "15|6;18|6;18|6;18|6")
    assert.equal(fifteen.errEvaluable, true)
    const fourteen = limited("a", true, 4, { answer: null })
    assert.equal(fourteen.errCountsByNonword, "14|6;18|6;18|6;18|6")
    assert.equal(fourteen.errEvaluable, false)
    assert.equal(fourteen.errDelta, null)
    const fiveRare = limited("b", false, 1, { answer: null })
    assert.equal(fiveRare.errCountsByNonword, "18|6;18|5;18|6;18|6")
    assert.equal(fiveRare.errEvaluable, true)
    // answers under 200 ms, with the right or the wrong category, are neither timely answers nor errors
    const earlyRare = limited("c", false, 2, { rt: 150 })
    assert.equal(earlyRare.errCountsByNonword, "18|6;18|6;18|4;18|6")
    assert.equal(earlyRare.errEvaluable, false)
    assert.equal(earlyRare.earlyFR, "0|2")
    const earlyWrong = limited("d", true, 3, { answer: "wrong", rt: 150 })
    assert.equal(earlyWrong.errCountsByNonword, "18|6;18|6;18|6;15|6")
    assert.equal(earlyWrong.errEvaluable, true)
    assert.equal(earlyWrong.errFrequent, 0)
    assert.equal(earlyWrong.errDelta, 0)
})

test("the erratum case: a negatively trained letter string answered unpleasant counts as correct, pleasant as wrong; don't know and no answer apart", () => {
    // TB: a and b announce pleasant words, c and d unpleasant ones
    const summary = summaryOf(run({ split: "TB", questions: { a: "P", b: "U", c: "U", d: "D" } }))
    assert.equal(summary.awarenessCorrect, 2)
    assert.equal(summary.awarenessDontKnow, 1)
    assert.equal(summary.awarenessNoAnswer, 0)
    const entries = vclAwarenessEntries(summary.awarenessAnswers)
    assert.equal(entries.length, 4)
    const byNonword = Object.fromEntries(entries.map((entry) => [entry.nonword, entry]))
    assert.equal(byNonword.c.trained, "U")
    assert.equal(byNonword.c.fits, true)
    assert.equal(byNonword.b.fits, false)
    assert.equal(byNonword.d.fits, null)
    // coding never assumes "pleasant" is right
    const allPleasant = summaryOf(run({ split: "LR", questions: { a: "P", b: "P", c: "P", d: "P" } }))
    assert.equal(allPleasant.awarenessCorrect, 2)
    const none = summaryOf(run({ split: "TB", questions: { a: null, b: null, c: "U", d: "U" } }))
    assert.equal(none.awarenessNoAnswer, 2)
    assert.equal(none.awarenessCorrect, 2)
    assert.deepEqual(vclAwarenessTotals([summary, none]), { fits: 4, other: 1, dontKnow: 1, none: 2 })
    // without the questions: no awareness values
    const noQuestions = summaryOf(run())
    assert.equal(noQuestions.awarenessCorrect, null)
})

test("the contrast by the questions (v0.18.17): the mean of the differences of the letter strings whose category was named, and of those answered with the other category or don't know; no answer in neither; nothing without the RT comparison", () => {
    // per letter string the differences 20, 40, 0 and -20 ms (the control case: +10 ms)
    const times = { a: [600, 620], b: [600, 640], c: [600, 600], d: [600, 580] } as Record<VclNonwordId, [number, number]>
    const trained = (nonword: VclNonwordId) => vclTrainedValence("TB", nonword)
    const other = (nonword: VclNonwordId) => (trained(nonword) === "P" ? "U" : "P")
    // a named, b the other category, c don't know, d no answer
    const summary = summaryOf(run({ main: timedBy(times), questions: { a: trained("a"), b: other("b"), c: "D", d: null } }))
    assert.equal(summary.rtContrast, 10)
    assert.equal(summary.rtContrastNamed, 20)
    assert.equal(summary.rtContrastNotNamed, 20)
    assert.equal(summary.namedStrings, 1)
    assert.equal(summary.notNamedStrings, 2)
    // all four named: the named contrast is the main value, the other group is empty
    const allNamed = summaryOf(run({ main: timedBy(times), questions: { a: trained("a"), b: trained("b"), c: trained("c"), d: trained("d") } }))
    assert.equal(allNamed.rtContrastNamed, allNamed.rtContrast)
    assert.equal(allNamed.rtContrastNotNamed, null)
    assert.equal(allNamed.namedStrings, 4)
    assert.equal(allNamed.notNamedStrings, 0)
    // a mean over three strings is rounded to two decimals
    const three = summaryOf(run({ main: timedBy({ a: [600, 620], b: [600, 640], c: [600, 650], d: [600, 580] } as Record<VclNonwordId, [number, number]>), questions: { a: trained("a"), b: trained("b"), c: trained("c"), d: other("d") } }))
    assert.equal(three.rtContrastNamed, 36.67)
    assert.equal(three.rtContrastNotNamed, -20)
    // without the RT comparison (too few rare times at one string): the counts stay, the values do not
    const tooFew = summaryOf(run({ main: (item) => (!item.frequent && item.nonword === "a" ? { answer: null } : {}), questions: { a: trained("a"), b: trained("b"), c: trained("c"), d: trained("d") } }))
    assert.equal(tooFew.rtEvaluable, false)
    assert.equal(tooFew.rtContrastNamed, null)
    assert.equal(tooFew.rtContrastNotNamed, null)
    assert.equal(tooFew.namedStrings, 4)
    assert.equal(tooFew.notNamedStrings, 0)
    // without the questions: nothing
    const none = summaryOf(run({ main: timedBy(times) }))
    assert.equal(none.rtContrastNamed, null)
    assert.equal(none.namedStrings, null)
    // the presenter: two cards over the persons of the headline, each with the persons who have the value
    const data = buildInstructorPresenterData("valence_contingency", [summary, allNamed, tooFew]) as InstructorPresenterSnapshot
    assert.equal(data.hero.metric?.count, 2)
    const named = data.cards.find((card) => card.id === "contrastNamed")
    assert.equal(named?.metric?.count, 2)
    assert.equal(named?.metric?.mean, 15)
    const notNamed = data.cards.find((card) => card.id === "contrastNotNamed")
    assert.equal(notNamed?.metric?.count, 1)
    assert.equal(notNamed?.metric?.mean, 20)
    assert.deepEqual(data.cards.map((card) => card.id), ["timeouts", "early", "effectB1", "effectB2", "effectB3", "awareness", "dontKnow", "contrastNamed", "contrastNotNamed"])
})

test("technical trials: 7 keep the run in the class, 8 leave it out; skipped, repeated and incomplete runs are left out; suspectCount and timeoutRate stay 0", () => {
    const technical = (count: number) => {
        let made = 0
        return summaryOf(run({ main: (_item, block) => (block === 2 && made++ < count ? { technical: made % 2 === 0 ? "blur" : "window" } : {}) }))
    }
    const seven = technical(7)
    assert.equal(seven.technicalCount, 7)
    assert.equal(seven.qualityExclude, false)
    assert.equal(seven.technicalCauses, "0|3|4|0")
    const eight = technical(8)
    assert.equal(eight.technicalCount, 8)
    assert.equal(eight.qualityExclude, true)
    const skipped = summaryOf(run({ shownMain: 60, end: { skipped: true, skipPhase: "block2" } }))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.skipPhase, "block2")
    assert.equal(skipped.qualityExclude, true)
    assert.equal(skipped.rtEvaluable, false)
    assert.equal(skipped.rtReason, "skipped")
    assert.equal(skipped.mainShown, 60)
    const repeat = summaryOf(run({ end: { repeat: true } }))
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.rtEvaluable, true)
    const startSkip = summaryOf([{ ...(run().pop() as VclEndRecord), skipped: true, skipPhase: "start" }])
    assert.equal(startSkip.mainShown, 0)
    assert.equal(startSkip.practiceCorrect, null)
    assert.equal(startSkip.qualityExclude, true)
    for (const summary of [seven, eight, skipped, repeat]) {
        assert.equal(summary.suspectCount, 0)
        assert.equal(summary.timeoutRate, 0)
    }
    // a letter string measured more than 50 ms off: a technical trial with its answer kept in the code
    const timing = summaryOf(run({ main: (_item, block, index) => (block === 3 && index === 4 ? { technical: "timing", rt: 640 } : {}) }))
    assert.equal(timing.technicalCauses, "0|0|0|1")
    assert.match(timing.trialsB3 as string, /^.{28}[a-d][1-6][mM]0640/)
})

test("the result page's trial count: the 144 main trials and the four questions, never the practice", () => {
    const complete = run({ questions: { a: "P", b: "U", c: "D", d: null } })
    assert.equal(countCompletedTrials(complete), VCL_STRUCTURE.MAIN_TRIALS + VCL_STRUCTURE.QUESTIONS)
    // skipped on the practice screen: only practice trials, nothing counted
    assert.equal(countCompletedTrials(run({ shownMain: 0, end: { skipped: true, skipPhase: "practiceEnd" } })), 0)
    // skipped on the start screen
    assert.equal(countCompletedTrials([{ ...(run().pop() as VclEndRecord), skipped: true, skipPhase: "start" }]), 0)
    // the simulation marks its practice the same way
    const simulated = simulateVclRecords(seededRandom(7), drawVclSimulationProfile(seededRandom(8)), { assignment: { predictorSplit: "TB", keyMapping: "positiveLeft" } })
    assert.equal(simulated.filter((record) => record.kind === "trial" && record.isPractice).length, VCL_STRUCTURE.PRACTICE_TRIALS)
    assert.equal(countCompletedTrials(simulated), VCL_STRUCTURE.MAIN_TRIALS + VCL_STRUCTURE.QUESTIONS)
})

test("the practice screen: missed words are wrong or late answers only; right answers under 200 ms and disturbed trials are named apart", () => {
    const practiceOf = (outcome: (index: number) => Outcome) => vclPracticeFeedback(run({ practice: (_item, index) => outcome(index) }).filter((record): record is VclTrialRecord => record.kind === "trial"))
    const plan = buildVclRunPlan(4242, "TB").practice
    const all = practiceOf(() => ({}))
    assert.deepEqual(all, { correct: 12, missed: [], early: false, disturbed: false })
    // a right answer in 150 ms, a wrong one in 150 ms, a wrong one, no answer, a hidden page and a timing fault
    const outcomes: Outcome[] = [{ rt: 150 }, { answer: "wrong", rt: 150 }, { answer: "wrong" }, { answer: null }, { technical: "hidden" }, { technical: "timing" }]
    const mixed = practiceOf((index) => outcomes[index] ?? {})
    assert.equal(mixed.correct, 6)
    // the right answer in 150 ms (trial 1) is no missed word; the disturbed trials 5 and 6 neither
    assert.deepEqual(mixed.missed, [...new Set([plan[1].target, plan[2].target, plan[3].target])].sort((a, b) => a - b))
    assert.equal(mixed.early, true)
    assert.equal(mixed.disturbed, true)
    // only disturbed trials short of 10: no missed words (the skip hint stays off)
    const disturbedOnly = practiceOf((index) => (index < 3 ? { technical: "blur" } : {}))
    assert.deepEqual(disturbedOnly, { correct: 9, missed: [], early: false, disturbed: true })
    // only answers under 200 ms short of 10: no missed words either
    const earlyOnly = practiceOf((index) => (index < 3 ? { rt: 120 } : {}))
    assert.deepEqual(earlyOnly, { correct: 9, missed: [], early: true, disturbed: false })
})

test("the trial strings: 48 codes of 7 characters per block, decoded back; the worst case stays within the summary limits", () => {
    const records = run({ main: (_item, block, index) => (index % 11 === 0 ? { answer: null } : index % 7 === 0 ? { answer: "wrong", rt: 1799 } : { rt: 1500 + block }) })
    const summary = summaryOf(records)
    const plan = buildVclRunPlan(4242, "TB")
    for (let block = 1; block <= 3; block++) {
        const value = summary[`trialsB${block}`] as string
        assert.equal(value.length, 336)
        const trials = decodeVclTrials(value)
        assert.equal(trials.length, 48)
        trials.forEach((trial, index) => {
            const item = plan.blocks[block - 1][index]
            assert.equal(trial.nonword, item.nonword)
            assert.equal(trial.target, item.target)
            assert.equal(trial.rare, !item.frequent)
            assert.equal(trial.state, index % 11 === 0 ? "t" : index % 7 === 0 ? "w" : "c")
            assert.equal(trial.rtMs, index % 11 === 0 ? null : index % 7 === 0 ? 1799 : 1500 + block)
        })
    }
    assert.equal((summary.trialsPractice as string).length, 84)
    assert.ok(decodeVclTrials(summary.trialsPractice).every((trial) => trial.nonword === null && !trial.rare))
    assert.equal(encodeVclTrial({ nonword: "b", target: 5, frequent: false }, { technical: null, response: "P", rtMs: 712.4, target: 5 }), "b5W0712")
    assert.equal(encodeVclTrial({ nonword: "a", target: 1, frequent: true }, null), "a1n----")
    assert.equal(encodeVclTrial({ nonword: "d", target: 2, frequent: false }, { technical: "hidden", response: null, rtMs: null, target: 2 }), "d2H----")
    // a run that ended early records the rest as not shown
    const partial = summaryOf(run({ shownMain: 50 }))
    assert.equal(decodeVclTrials(partial.trialsB2).filter((trial) => trial.state === "n").length, 46)
    assert.equal(decodeVclTrials(partial.trialsB3).every((trial) => trial.state === "n"), true)
    // the worst case: every string at its longest
    const worst = summaryOf(run({ main: () => ({ rt: 1799 }), questions: { a: "D", b: "D", c: "D", d: "D" }, end: { skipPhase: "questions" } }))
    worst.awarenessAnswers = "aPd5999|bPd5999|cUd5999|dUd5999"
    worst.blockStarts = "0|9999|99999"
    assert.ok(Object.keys(worst).length <= 50, `${Object.keys(worst).length} keys`)
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event(worst))) <= 16 * 1024)
    assert.ok(parseSummaryEvent(event(worst)).ok)
    assert.ok(parseSummaryEvent(event(summary)).ok)
})

test("the block curve: pooled medians per block and pairing with at least 18 frequent and 6 rare valid times; block 1 kept for the course only", () => {
    const summary = summaryOf(run({ main: (item, block) => ({ rt: 600 - block * 20 + (item.frequent ? 0 : 30) }) }))
    assert.deepEqual(vclParseBlockRts(summary.blockRts), [580, 610, 560, 590, 540, 570])
    // block 2 rare: 7 of 12 valid answers out leave 5 (< 6): no value there
    let outs = 0
    const short = summaryOf(run({ main: (item, block) => (block === 2 && !item.frequent && outs++ < 7 ? { answer: null } : {}) }))
    assert.equal(vclParseBlockRts(short.blockRts)[3], null)
})

// --- the class view -----------------------------------------------------------------------------

function person(contrast: number, base = 560, errors = 0): Record<string, unknown> {
    let wrong = 0
    return summaryOf(run({ main: (item, block) => {
        if (block >= 2 && !item.frequent && wrong < errors) {
            wrong += 1
            return { answer: "wrong" }
        }
        return { rt: item.frequent ? base : base + contrast }
    } }))
}

test("the presenter: the hero, the main figure and the paired panel are the same persons; the errors on their own axis with their own n as the companion", () => {
    const people = [person(30), person(10), person(-10), person(50, 620)]
    const tooFew = summaryOf(run({ main: (item) => (!item.frequent ? { answer: null } : {}) }))
    assert.equal(vclRtQualifies(tooFew), false)
    const data = buildInstructorPresenterData("valence_contingency", [...people, tooFew]) as InstructorPresenterSnapshot
    assert.equal(data.hero.metric?.count, 4)
    assert.equal(data.hero.metric?.mean, 20)
    assert.deepEqual(data.plot?.series.map((item) => item.metric?.count), [4, 4])
    assert.equal(data.plot?.series[0].metric?.mean, 575)
    assert.equal(data.plot?.series[1].metric?.mean, 595)
    assert.equal(data.plot?.titleKey, `${PRESENTER}.labels.vclMainTitle`)
    assert.equal(data.heroDots?.values.length, 4)
    assert.equal(data.heroDots?.reference, 0)
    assert.equal(data.mainResult?.notInMain, 1)
    assert.equal(data.mainResult?.reasons?.find((reason) => reason.id === "tooFew")?.count, 1)
    // the error figure: everyone with enough timely answers, its own n (the
    // person without rare answers has none)
    const errors = data.supplementary?.find((item) => item.id === "errors")
    assert.equal(errors?.count, 4)
    assert.equal(data.projectorCompanionId, "errors")
    // the combined view: the persons valid in both measures
    assert.equal(data.supplementary?.find((item) => item.id === "sameRt")?.count, 4)
    // the presenter's figures are valid and their ids distinct
    const definition = getPresenterDefinition("valence_contingency")!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    // a negative class mean keeps its sign
    const negative = buildInstructorPresenterData("valence_contingency", [person(-20), person(-30)]) as InstructorPresenterSnapshot
    assert.equal(negative.hero.metric?.mean, -25)
})

test("the empty and small-group states: nobody, one person (single observation), 2-9 the specification's line, 10 none; the error figure keeps its own text", () => {
    const tooFew = summaryOf(run({ main: (item) => (!item.frequent ? { answer: null } : {}) }))
    const empty = buildInstructorPresenterData("valence_contingency", [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, VCL_PRESENTER_KEYS.empty)
    const one = buildInstructorPresenterData("valence_contingency", [person(20)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, undefined)
    const group = (count: number) => Array.from({ length: count }, (_, index) => person(10 + index))
    const two = buildInstructorPresenterData("valence_contingency", group(2)) as InstructorPresenterSnapshot
    assert.equal(two.smallGroup, true)
    assert.equal(two.smallGroupKey, VCL_PRESENTER_KEYS.smallGroup)
    assert.equal((buildInstructorPresenterData("valence_contingency", group(9)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("valence_contingency", group(10)) as InstructorPresenterSnapshot).smallGroup, undefined)
    // every run left out: the same text
    const skipped = summaryOf(run({ shownMain: 10, end: { skipped: true, skipPhase: "block1" } }))
    const allOut = buildInstructorPresenterData("valence_contingency", [], {}, [skipped]) as InstructorPresenterSnapshot
    assert.equal(allOut.emptyKey, VCL_PRESENTER_KEYS.empty)
    assert.equal(allOut.mainResult?.reasons?.find((reason) => reason.id === "skipped")?.count, 1)
    // the specification's sentences, verbatim in German
    const de = readMessages("de")
    const en = readMessages("en")
    assert.equal(lookup(de, VCL_PRESENTER_KEYS.empty), "Für einen vollständigen RT-Vergleich fehlen genügend richtige Antworten bei allen vier Buchstabenfolgen.")
    assert.equal(lookup(de, VCL_PRESENTER_KEYS.emptyErrors), "Die Antwortzahl reicht noch nicht für einen stabilen Vergleich der Fehlerraten.")
    assert.equal(lookup(de, VCL_PRESENTER_KEYS.smallGroup), "Kleine Gruppe – RT-Unterschiede können stark schwanken")
    for (const key of Object.values(VCL_PRESENTER_KEYS)) {
        assert.equal(typeof lookup(en, key), "string", `en ${key}`)
        assert.equal(typeof lookup(de, key), "string", `de ${key}`)
    }
    // nobody with enough answers for the errors (4 timely rare answers at "a"
    // are enough for the RT contrast, not for the errors): the figure stays
    // with the specification's sentence
    let outs = 0
    const noErrors = summaryOf(run({ main: (item, block) => (block >= 2 && !item.frequent && item.nonword === "a" && outs++ < 2 ? { answer: null } : {}) }))
    assert.equal(noErrors.rtEvaluable, true)
    assert.equal(noErrors.errEvaluable, false)
    const errorsEmpty = buildInstructorPresenterData("valence_contingency", [noErrors]) as InstructorPresenterSnapshot
    const figure = errorsEmpty.supplementary?.find((item) => item.id === "errors")
    assert.equal(figure?.count, 0)
    assert.equal(figure?.emptyKey, VCL_PRESENTER_KEYS.emptyErrors)
})

test("the methods block: runs per material language and the warning when a session mixes both", () => {
    const german = summaryOf(run({ language: "de" }))
    const english = summaryOf(run({ language: "en" }))
    assert.equal(german.language, "de")
    assert.equal(german.materialVersion, "valence-own-de-v1")
    const mixed = buildInstructorPresenterData("valence_contingency", [german, english]) as InstructorPresenterSnapshot
    assert.equal(mixed.methods?.rows.find((row) => row.id === "runsDe")?.amount, 1)
    assert.equal(mixed.methods?.rows.find((row) => row.id === "runsEn")?.amount, 1)
    assert.deepEqual(mixed.methods?.warnings.map((warning) => warning.key), [VCL_PRESENTER_KEYS.mixedLanguages])
    const single = buildInstructorPresenterData("valence_contingency", [german, summaryOf(run({ language: "de", seed: 7 }))]) as InstructorPresenterSnapshot
    assert.deepEqual(single.methods?.warnings, [])
})

test("a simulated class: fresh complete runs of the assigned split and side, consistent values and questions", () => {
    const seedSummary = summaryOf(run({ language: "de", questions: { a: "P", b: "P", c: "U", d: "U" } }))
    const seed: SummaryEvent = { ...event(seedSummary), clientId: "seed", summaryId: "seed" }
    const random = seededRandom(77)
    const events = Array.from({ length: 36 }, (_, index) => buildSimulatedSummaryEvent(seed, {
        clientId: `c${index}`, summaryId: `s${index}`, rng: random,
        assignment: { predictorSplit: VCL_SPLITS[index % 6], keyMapping: VCL_KEY_MAPPINGS[index % 2] }
    }))
    let evaluable = 0
    events.forEach((simulated, index) => {
        assert.ok(parseSummaryEvent(simulated).ok)
        const summary = simulated.summary as Record<string, unknown>
        assert.equal(summary.predictorSplit, VCL_SPLITS[index % 6])
        assert.equal(summary.keyMapping, VCL_KEY_MAPPINGS[index % 2])
        assert.equal(summary.language, "de")
        assert.equal(summary.complete, true)
        assert.equal(summary.timeoutRate, 0)
        if (summary.rtEvaluable === true) {
            evaluable += 1
            assert.equal(summary.rtContrast, (summary.rareRt as number) - (summary.frequentRt as number))
        }
        if (summary.errEvaluable === true) {
            assert.equal(summary.errDelta, Number(((summary.errRare as number) - (summary.errFrequent as number)).toFixed(2)))
        }
        // the questions are coded against the assigned split
        for (const entry of vclAwarenessEntries(summary.awarenessAnswers)) {
            assert.equal(entry.trained, vclTrainedValence(summary.predictorSplit as VclSplit, entry.nonword))
        }
        assert.equal(decodeVclTrials(summary.trialsB3).length, 48)
    })
    assert.ok(evaluable >= 28, `${evaluable}`)
    const presenter = buildInstructorPresenterData("valence_contingency", events.map((item) => item.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 28)
    const fresh = reconcileSimulatedValenceContingencySummary({ predictorSplit: "LR", keyMapping: "positiveRight" }, { language: "en" }, seededRandom(5))
    assert.equal(fresh.materialVersion, "valence-own-en-v1")
    assert.equal(fresh.keyMapping, "positiveRight")
})

// --- metadata, texts, duration --------------------------------------------------------------

test("the task: experimental, the owner's names, held until the reveal, an effect larger first, no settings, the specification's numbers", () => {
    const definition = taskDefinitions.valence_contingency
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Assigning words quickly")
    assert.equal(definition.instructorName, "Valence contingency learning: predictable word categories")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.benchmark, undefined)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.getValue({ rtEvaluable: true, qualityExclude: false, rtContrast: 12.5 }), 12.5)
    assert.equal(definition.distribution.getValue({ rtEvaluable: true, qualityExclude: true, rtContrast: 12.5 }), null)
    assert.deepEqual([VCL_TIMING.FIXATION_MS, VCL_TIMING.NONWORD_MS, VCL_TIMING.TARGET_LIMIT_MS, VCL_TIMING.FEEDBACK_MS, VCL_TIMING.BLANK_MS, VCL_TIMING.QUESTION_LIMIT_MS, VCL_TIMING.QUESTION_BLANK_MS, VCL_TIMING.TIMING_TOLERANCE_MS], [300, 250, 1800, 300, 200, 6000, 200, 50])
    assert.deepEqual([VCL_STRUCTURE.BLOCKS, VCL_STRUCTURE.TRIALS_PER_BLOCK, VCL_STRUCTURE.MAIN_TRIALS, VCL_STRUCTURE.PRACTICE_TRIALS, VCL_STRUCTURE.QUESTIONS], [3, 48, 144, 12, 4])
    assert.deepEqual([VCL_THRESHOLDS.RT_MIN_MS, VCL_THRESHOLDS.RT_MAX_MS, VCL_THRESHOLDS.MIN_FREQUENT_RTS, VCL_THRESHOLDS.MIN_RARE_RTS, VCL_THRESHOLDS.MIN_FREQUENT_ANSWERS, VCL_THRESHOLDS.MIN_RARE_ANSWERS, VCL_THRESHOLDS.MAX_TECHNICAL, VCL_THRESHOLDS.SMALL_GROUP_LIMIT], [200, 1800, 12, 4, 15, 5, 7, 10])
    assert.deepEqual([VCL_STIMULUS.NONWORD_PX, VCL_STIMULUS.TARGET_PX], [24, 32])
    const library = taskLibraryInfo.valence_contingency
    assert.equal(library.categoryId, "learning_exec")
    assert.ok((library.discussionQuestions?.length ?? 0) >= 3)
    assert.equal(library.resultHint, library.teachingNote)
    // the specification's upper bound: 156 trials x 2.85 s + 4 x 6.2 s = 469.4 s
    const trial = VCL_TIMING.FIXATION_MS + VCL_TIMING.NONWORD_MS + VCL_TIMING.TARGET_LIMIT_MS + VCL_TIMING.FEEDBACK_MS + VCL_TIMING.BLANK_MS
    assert.equal(trial, 2850)
    assert.equal(156 * trial + 4 * (VCL_TIMING.QUESTION_LIMIT_MS + VCL_TIMING.QUESTION_BLANK_MS), 469400)
})

test("the duration: the model follows the timing, the catalogue shows 4-6 min with the pauses extra", () => {
    const screens = 20000 + 10000 + 2 * 8000 + 4000 + 1500
    const limitTrial = VCL_TIMING.FIXATION_MS + VCL_TIMING.NONWORD_MS + VCL_TIMING.TARGET_LIMIT_MS + VCL_TIMING.FEEDBACK_MS + VCL_TIMING.BLANK_MS
    const typicalTrial = VCL_TIMING.FIXATION_MS + VCL_TIMING.NONWORD_MS + 700 + VCL_TIMING.FEEDBACK_MS + VCL_TIMING.BLANK_MS
    const questions = (answer: number) => VCL_STRUCTURE.QUESTIONS * (answer + VCL_TIMING.QUESTION_BLANK_MS)
    const trials = VCL_STRUCTURE.PRACTICE_TRIALS + VCL_STRUCTURE.MAIN_TRIALS
    assert.equal(estimateTaskDurationMs("valence_contingency", undefined, "limit"), trials * limitTrial + screens + questions(VCL_TIMING.QUESTION_LIMIT_MS))
    assert.equal(estimateTaskDurationMs("valence_contingency"), trials * typicalTrial + screens + questions(2500))
    assert.deepEqual(getTaskDurationRange("valence_contingency"), { min: 4, max: 6, slowMax: 8, note: "pausesExtra" })
    const label = getTaskDurationLabel("valence_contingency")!
    const messages: Record<string, string> = { range: "{min}–{max} min", rangePausesExtra: "{min}–{max} min, pauses extra", rangeSlow: "{min}–{max} min; slow up to about {slow}", rangeWithTypical: "{range} (model estimate about {minutes} min)" }
    const translate = (key: string, values?: Record<string, string>) => messages[key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")
    assert.equal(formatDurationLabel(label, "en", translate), "4–6 min, pauses extra")
})

test("the German texts follow the specification (lower-case du); every number and its unit stay together", () => {
    const instructions = getRuntimeReplacementTable("de", "valence_contingency", "instructions")
    assert.equal(applyRuntimeReplacements("Assigning words quickly", instructions), "Wörter schnell zuordnen")
    assert.equal(
        applyRuntimeReplacements("Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.", instructions),
        "Entscheide möglichst schnell und richtig, ob das untere Wort etwas Angenehmes oder Unangenehmes bezeichnet. Vorher erscheint jeweils eine bedeutungsarme Buchstabenfolge. Reagiere auf das untere Wort. Die zugehörigen Tasten stehen unten auf dem Bildschirm."
    )
    const runner = getRuntimeReplacementTable("de", "valence_contingency", "runner")
    assert.equal(applyRuntimeReplacements("Start 12 practice trials", runner), "12 Übungsdurchgänge starten")
    assert.equal(applyRuntimeReplacements("Start main task", runner), "Hauptaufgabe starten")
    assert.equal(applyRuntimeReplacements("Continue", runner), "Weiter")
    assert.equal(applyRuntimeReplacements("Resume", runner), "Fortsetzen")
    assert.equal(applyRuntimeReplacements("Which kind of word followed more often?", runner), "Welche Art von Wort folgte häufiger?")
    assert.equal(applyRuntimeReplacements("don't know", runner), "weiß ich nicht")
    assert.equal(applyRuntimeReplacements(" of 12 correct and in time", runner), " von 12 richtig und rechtzeitig")
    assert.equal(applyRuntimeReplacements("Next: block ", runner), "Als Nächstes: Block ")
    const summary = getRuntimeReplacementTable("de", "valence_contingency", "summary")
    assert.equal(applyRuntimeReplacements("Additional time for rare combinations: ", summary), "Zusätzliche Zeit bei seltenen Kombinationen: ")
    assert.equal(applyRuntimeReplacements("Missing or wrong answers do not show that you learned without awareness.", summary), "Fehlende oder falsche Antworten belegen keine Unbewusstheit.")
    assert.equal(applyRuntimeReplacements("For a complete RT comparison, there are not enough correct answers for all four letter strings.", summary), "Für einen vollständigen RT-Vergleich fehlen genügend richtige Antworten bei allen vier Buchstabenfolgen.")
    // no number breaks from its unit: the runtime copy, the task's messages
    const entry = TASK_RUNTIME_COPY_DE.valence_contingency
    for (const section of ["instructions", "runner", "summary"] as const) {
        for (const [english, german] of Object.entries(entry[section]?.exact ?? {})) {
            assert.ok(!BREAKABLE_UNIT.test(english), english)
            assert.ok(!BREAKABLE_UNIT.test(german), german)
        }
    }
    const strings: string[] = []
    const collect = (node: unknown) => {
        if (typeof node === "string") strings.push(node)
        else if (node && typeof node === "object") Object.values(node as Record<string, unknown>).forEach(collect)
    }
    for (const locale of BASE_LOCALES) {
        const messages = readMessages(locale)
        collect(lookup(messages, "tasks.meta.valence_contingency"))
        collect(lookup(messages, "tasks.library.valence_contingency"))
        collect(lookup(messages, "pages.instructorSession.design.valence_contingency"))
        collect(lookup(messages, "pages.result.classComparison.taskCaptions.valence_contingency"))
        const labels = lookup(messages, `${PRESENTER}.labels`) as Record<string, string>
        for (const [key, value] of Object.entries(labels)) if (key.startsWith("vcl")) strings.push(value)
        for (const key of Object.values(VCL_PRESENTER_KEYS)) strings.push(lookup(messages, key) as string)
    }
    assert.ok(strings.length > 100)
    for (const value of strings) assert.ok(!BREAKABLE_UNIT.test(value), value)
})

test("the design texts and the class card caption exist in both languages", () => {
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale)
        for (const split of VCL_SPLITS) assert.equal(typeof lookup(messages, `pages.instructorSession.design.valence_contingency.levels.${split}.name`), "string")
        for (const mapping of VCL_KEY_MAPPINGS) assert.equal(typeof lookup(messages, `pages.instructorSession.design.valence_contingency.levels.${mapping}.name`), "string")
        for (const factor of ["predictorSplit", "keyMapping"]) {
            assert.equal(typeof lookup(messages, `pages.instructorSession.design.valence_contingency.factors.${factor}`), "string")
            assert.equal(typeof lookup(messages, `pages.instructorSession.design.valence_contingency.factorNames.${factor}`), "string")
        }
        assert.equal(typeof lookup(messages, "pages.result.classComparison.taskCaptions.valence_contingency"), "string")
        for (const axis of ["vclRt", "vclErrors", "vclOmissions"]) assert.equal(typeof lookup(messages, `${PRESENTER}.axes.${axis}`), "string")
    }
})
