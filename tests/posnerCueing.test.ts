import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"
import type React from "react"
import { buildInstructorPresenterData, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { previewConfigFor } from "../src/lib/tasks/previewConfig"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { resultHintText } from "../src/lib/tasks/resultHint"
import {
    clampConfigToFields,
    getTaskHeadline,
    POSNER_CENTRAL,
    POSNER_CENTRAL_VERSION,
    POSNER_CUE_TYPE,
    POSNER_DEFAULT_CONFIG,
    POSNER_STRUCTURE,
    POSNER_TIMING,
    posnerCueTypeOf,
    taskDefinitions,
    taskVersionForConfig,
    validatePosnerCueingConfig
} from "../src/lib/tasks/taskMetadata"
import {
    buildPosnerCondition,
    buildPosnerDeck,
    buildPosnerPractice,
    computePosnerSummary,
    POSNER_KEYS,
    posnerCentralRule,
    posnerDeckCounts,
    posnerShapeForKey,
    type PosnerCondition,
    type PosnerStimulus,
    type PosnerTrial
} from "../src/lib/tasks/posnerCueingLogic"
import { BASE_LOCALES } from "./helpers/messages"

// v0.18.20: Posner cueing 1.1 answers to the triangle's direction, not to its box.
// v0.29.0: 1.2 adds the cue type; the peripheral flash stays 1.1, the central
// arrow has no neutral trials (tests at the end)

function lcg(seed: number) {
    let state = seed
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
}

function readMessages(locale: "en" | "de"): Record<string, unknown> {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(tree: Record<string, unknown>, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), tree)
}

type Answer = { correct?: boolean; rtMs?: number; timeout?: boolean }

function trialsOf(deck: readonly PosnerStimulus[], answer: (stimulus: PosnerStimulus, index: number) => Answer): PosnerTrial[] {
    return deck.map((stimulus, index) => {
        const given = answer(stimulus, index)
        const timeout = given.timeout === true
        const correct = !timeout && given.correct !== false
        const rtMs = timeout ? 1500 : given.rtMs ?? (stimulus.condition === "valid" ? 380 : stimulus.condition === "invalid" ? 420 : 400)
        return {
            trialIndex: index, isPractice: stimulus.isPractice, condition: stimulus.condition, cueDirection: stimulus.cueDirection,
            targetDirection: stimulus.targetDirection, targetShape: stimulus.targetShape,
            response: timeout ? null : correct ? stimulus.targetShape : stimulus.targetShape === "up" ? "down" : "up",
            correct, rtMs, timeout, suspectRT: !timeout && rtMs < 150, timestampIso: "2026-10-30T10:00:00.000Z"
        }
    })
}

const count = (items: readonly PosnerStimulus[], matches: (item: PosnerStimulus) => boolean) => items.filter(matches).length

test("the deck: one trial in five neutral, the valid share of the directional cues as set; 48 trials at 75 % are 28 / 10 / 10, at 50 % 19 / 19 / 10", () => {
    assert.deepEqual(posnerDeckCounts(48, 75), { valid: 28, invalid: 10, neutral: 10 })
    assert.deepEqual(posnerDeckCounts(48, 50), { valid: 19, invalid: 19, neutral: 10 })
    assert.deepEqual(posnerDeckCounts(48, 95), { valid: 36, invalid: 2, neutral: 10 })
    // 12 trials: 2 neutral, 10 directional, 2.5 invalid rounded up to 3
    assert.deepEqual(posnerDeckCounts(12, 75), { valid: 7, invalid: 3, neutral: 2 })
    assert.equal(POSNER_STRUCTURE.NEUTRAL_SHARE, 0.2)
    const deck = buildPosnerDeck(48, 75, lcg(1))
    assert.equal(deck.length, 48)
    for (const condition of ["valid", "invalid", "neutral"] as const) {
        const own = deck.filter((item) => item.condition === condition)
        assert.equal(own.length, posnerDeckCounts(48, 75)[condition], condition)
        // sides and shapes balanced and independent within the condition
        assert.equal(count(own, (item) => item.targetDirection === "left"), own.length / 2, `${condition} sides`)
        assert.equal(count(own, (item) => item.targetShape === "up"), own.length / 2, `${condition} shapes`)
        // side x shape within half a trial of a quarter each (10 invalid trials cannot split into quarters)
        assert.ok(Math.abs(count(own, (item) => item.targetDirection === "left" && item.targetShape === "up") - own.length / 4) <= 0.5, `${condition} left up`)
    }
    // the cue follows the condition: valid at the target, invalid opposite, neutral both
    for (const item of deck) {
        if (item.condition === "neutral") assert.equal(item.cueDirection, "both")
        else if (item.condition === "valid") assert.equal(item.cueDirection, item.targetDirection)
        else assert.notEqual(item.cueDirection, item.targetDirection)
        assert.equal(item.isPractice, false)
    }
    // an odd count: the leftover side is drawn, the shapes stay within one of each other
    const odd = buildPosnerCondition("valid", 7, lcg(2))
    assert.equal(odd.length, 7)
    assert.ok(Math.abs(count(odd, (item) => item.targetShape === "up") - count(odd, (item) => item.targetShape === "down")) <= 1)
    // shuffled: not the condition blocks in order
    assert.ok(deck.slice(0, 28).some((item) => item.condition !== "valid"))
})

test("the practice cycles valid, invalid, neutral and alternates the shape; the keys F and J answer up and down", () => {
    const practice = buildPosnerPractice(4, lcg(3))
    assert.deepEqual(practice.map((item) => item.condition), ["valid", "invalid", "neutral", "valid"])
    assert.deepEqual(practice.map((item) => item.targetShape), ["up", "down", "up", "down"])
    assert.ok(practice.every((item) => item.isPractice))
    assert.deepEqual(buildPosnerPractice(0), [])
    assert.deepEqual(POSNER_KEYS, { F: "up", J: "down" })
    assert.equal(posnerShapeForKey("f"), "up")
    assert.equal(posnerShapeForKey("J"), "down")
    assert.equal(posnerShapeForKey("ArrowLeft"), null)
})

test("the summary: medians of the correct answers per condition, the effect invalid minus valid, the errors over every trial, the practice left out", () => {
    const deck = [...buildPosnerPractice(4, lcg(4)), ...buildPosnerDeck(48, 75, lcg(5))]
    const summary = computePosnerSummary(trialsOf(deck, () => ({})))
    assert.equal(summary.medValid, 380)
    assert.equal(summary.medInvalid, 420)
    assert.equal(summary.medNeutral, 400)
    assert.equal(summary.cueingEffect, 40)
    assert.deepEqual([summary.errValid, summary.errInvalid, summary.errNeutral], ["0.0", "0.0", "0.0"])
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // wrong answers leave the medians but count as errors; a timeout counts as an error and a timeout
    let wrong = 0
    const flawed = computePosnerSummary(trialsOf(deck, (stimulus) => {
        if (stimulus.isPractice) return {}
        if (stimulus.condition === "invalid" && wrong++ < 2) return { correct: false, rtMs: 900 }
        if (stimulus.condition === "neutral" && stimulus.targetShape === "up") return { timeout: true }
        return {}
    }))
    assert.equal(flawed.medInvalid, 420)
    assert.equal(flawed.errInvalid, "20.0")
    assert.equal(flawed.errNeutral, "50.0")
    assert.equal(flawed.medNeutral, 400)
    assert.equal(flawed.timeoutRate, Math.round((5 / 48) * 100))
    assert.equal(flawed.timeoutWarning, true)
    // a condition without a correct answer has no median and no effect
    const noInvalid = computePosnerSummary(trialsOf(deck, (stimulus) => (stimulus.condition === "invalid" ? { correct: false } : {})))
    assert.equal(noInvalid.medInvalid, null)
    assert.equal(noInvalid.cueingEffect, null)
    assert.equal(computePosnerSummary([]).cueingEffect, null)
    assert.equal(computePosnerSummary([]).timeoutRate, 0)
})

test("the task: the flash's version 1.1 kept, the cue type, the SOA and the valid share as settings with their bounds, the buttons Up and Down, the benchmark kept", () => {
    const definition = taskDefinitions.posner_cueing
    // 1.2 (the release with the cue type) keeps the flash's stored version, as every settings variant did
    assert.equal(definition.taskVersion, "1.1")
    // 1.1's defaults plus the peripheral cue type
    assert.deepEqual(definition.defaultConfig, { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75, cueType: 0 })
    assert.deepEqual(definition.configFields.map((field) => [field.key, field.min, field.max, field.step]), [
        ["cueType", 0, 1, 1], ["trialsCount", 12, 240, 4], ["soaMs", 100, 1000, 50], ["validPct", 50, 95, 5], ["timeoutMs", 250, 5000, 50], ["practiceTrials", 0, 8, 2]
    ])
    assert.deepEqual(definition.responseButtons?.map((button) => [button.key, button.label]), [["F", "Up"], ["J", "Down"]])
    assert.deepEqual(definition.distribution.benchmark, { min: 20, max: 50, source: "Chica et al., 2014" })
    assert.deepEqual(POSNER_TIMING, { GET_READY_MS: 2000, FIXATION_MIN_MS: 400, FIXATION_MAX_MS: 800, CUE_MS: 100, ITI_MS: 300 })
    assert.deepEqual(validatePosnerCueingConfig({}), POSNER_DEFAULT_CONFIG)
    assert.deepEqual(validatePosnerCueingConfig(null), POSNER_DEFAULT_CONFIG)
    assert.deepEqual(validatePosnerCueingConfig({ soaMs: 300, validPct: 50, trialsCount: 24 }), { ...POSNER_DEFAULT_CONFIG, soaMs: 300, validPct: 50, trialsCount: 24 })
    assert.equal(validatePosnerCueingConfig({ soaMs: 20 }).soaMs, 100)
    assert.equal(validatePosnerCueingConfig({ soaMs: 5000 }).soaMs, 1000)
    assert.equal(validatePosnerCueingConfig({ validPct: 100 }).validPct, 95)
    assert.equal(validatePosnerCueingConfig({ validPct: "60" }).validPct, 60)
    // a 1.0 session's config without the new keys gets the defaults
    assert.deepEqual(validatePosnerCueingConfig({ trialsCount: 48, timeoutMs: 1500, practiceTrials: 4 }), POSNER_DEFAULT_CONFIG)
})

test("the duration follows the SOA setting: 150 ms less per trial than the 300 ms of 1.0", () => {
    const short = estimateTaskDurationMs("posner_cueing", {}, "typical")
    const long = estimateTaskDurationMs("posner_cueing", { soaMs: 300 }, "typical")
    assert.ok(short !== null && long !== null)
    assert.equal(long - short, 52 * 150)
    assert.equal(estimateTaskDurationMs("posner_cueing", { trialsCount: 12, practiceTrials: 0 }, "typical"), 2000 + 12 * (600 + 150 + 400) + 11 * 300)
})

test("the presenter keeps the three conditions as series and cards", () => {
    const deck = buildPosnerDeck(48, 75, lcg(6))
    const summaries = [computePosnerSummary(trialsOf(deck, () => ({}))), computePosnerSummary(trialsOf(deck, (stimulus) => ({ rtMs: stimulus.condition === "invalid" ? 460 : 400 })))]
    const data = buildInstructorPresenterData("posner_cueing", summaries.map((summary) => ({ ...summary }))) as InstructorPresenterSnapshot
    assert.equal(data.hero.metric?.mean, 50)
    assert.deepEqual(data.plot?.series.map((item) => item.id), ["valid", "invalid", "neutral"])
})

test("the texts: the instructions name the triangle and its direction in both languages; the catalogue explains the change", () => {
    const instructions = getRuntimeReplacementTable("de", "posner_cueing", "instructions")
    assert.equal(
        applyRuntimeReplacements("Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.", instructions),
        "Kurz darauf erscheint in einem der Kästen ein Dreieck (das Ziel), das nach oben oder unten zeigt. Drücke die Taste für seine Richtung; in welchem Kasten es erscheint, spielt keine Rolle."
    )
    assert.equal(applyRuntimeReplacements("▲ Up", instructions), "▲ Oben")
    assert.equal(applyRuntimeReplacements("▼ Down", instructions), "▼ Unten")
    assert.match(taskLibraryInfo.posner_cueing.lectureHallFit, /triangle/)
    assert.match(taskLibraryInfo.posner_cueing.lectureHallFit, /response priming/)
    for (const locale of BASE_LOCALES) {
        const messages = readMessages(locale)
        assert.match(String(lookup(messages, "tasks.library.posner_cueing.lectureHallFit")), /1\.1/)
        assert.equal(typeof lookup(messages, "tasks.meta.posner_cueing.configFields.soaMs.label"), "string")
        assert.equal(typeof lookup(messages, "tasks.meta.posner_cueing.configFields.validPct.description"), "string")
        const buttons = lookup(messages, "tasks.meta.posner_cueing.responseButtons") as Record<string, Record<string, string>> | undefined
        if (buttons) assert.deepEqual(Object.values(buttons).map((button) => button.label), locale === "de" ? ["Oben", "Unten"] : ["Up", "Down"])
    }
})

test("the condition type and the stimulus shape are what the runner records", () => {
    const conditions: PosnerCondition[] = ["valid", "invalid", "neutral"]
    const deck = buildPosnerDeck(12, 75, lcg(7))
    assert.ok(deck.every((item) => conditions.includes(item.condition) && (item.targetShape === "up" || item.targetShape === "down")))
})
// --- 1.2 (v0.29.0): the cue type --------------------------------------------

// The decks and practice blocks 1.1 dealt for these random sources, recorded
// from the unchanged 1.1 code before the cue type came (condition, cue, side,
// shape per trial: "vllu" = valid, cue left, target left, triangle up). The
// peripheral cue must deal exactly these, with or without the new argument.
const DECKS_OF_1_1: Record<string, string> = {
    "deck 48 75 seed 1": "vllu nblu nbrd vlld vrrd nbrd ilrd ilru nbld vllu irld vrrd irld irlu vlld vrru nbru nbld vlld vrrd nblu vllu vllu vrru ilrd vrrd nbrd vlld irlu vllu vlld vrru nbru vrru ilrd vrrd nblu vrrd vllu vllu vlld irlu vrru vlld ilru vrru vrrd vrru",
    "deck 48 50 seed 11": "nbru vrrd ilrd vlld irlu nbru nbld vlld irlu nblu ilru nbld vlld ilrd vrru vrrd ilru vrrd irlu nbrd irlu irld vrrd irld irld vrru vllu ilrd nbrd nbrd vllu irld vrru ilrd ilru vlld irld vrrd vlld irlu vllu vllu ilru nblu nblu ilrd vrru vllu",
    "deck 12 75 seed 12": "vlld ilrd vlld nbrd nblu irld irlu vllu vrrd vrru vrrd vllu",
    "deck 96 95 seed 13": "vlld vrru vrru vrrd vllu vrru vrrd vlld vrrd vlld vrru nblu vrru vrrd vlld vrru vllu nbrd vllu vrru nbru vllu vlld vllu vrrd nbru vllu nbld nbrd vrrd vllu vlld vllu vrru vllu vrru nblu nbld vlld vllu vrrd vllu vlld nbld vrrd vrrd vrru vlld vrrd vllu vrru ilrd irld nbrd vrru vllu vrrd vrru vrru vlld vllu vlld irlu nbld vllu vlld vlld ilru nblu vllu nbru nbrd vllu nblu nbrd vllu vlld vrru vrrd nbru vrrd vrrd vrru nblu vrrd vlld vrru vrrd vrrd vlld vlld nbld vrru vllu vlld vrrd",
    "practice 4 seed 3": "vllu ilrd nbru vrrd",
    "practice 8 seed 14": "vllu ilrd nblu vlld ilru nbld vllu irld"
}

const codeOf = (items: readonly PosnerStimulus[]) => items.map((item) => `${item.condition[0]}${item.cueDirection[0]}${item.targetDirection[0]}${item.targetShape[0]}`).join(" ")

test("1.2, peripheral: the same decks and practice as 1.1 for a fixed random source, with and without the cue type", () => {
    const peripheral = POSNER_CUE_TYPE.PERIPHERAL
    assert.equal(codeOf(buildPosnerDeck(48, 75, lcg(1))), DECKS_OF_1_1["deck 48 75 seed 1"])
    assert.equal(codeOf(buildPosnerDeck(48, 75, lcg(1), peripheral)), DECKS_OF_1_1["deck 48 75 seed 1"])
    assert.equal(codeOf(buildPosnerDeck(48, 50, lcg(11), peripheral)), DECKS_OF_1_1["deck 48 50 seed 11"])
    assert.equal(codeOf(buildPosnerDeck(12, 75, lcg(12), peripheral)), DECKS_OF_1_1["deck 12 75 seed 12"])
    assert.equal(codeOf(buildPosnerDeck(96, 95, lcg(13), peripheral)), DECKS_OF_1_1["deck 96 95 seed 13"])
    assert.equal(codeOf(buildPosnerPractice(4, lcg(3))), DECKS_OF_1_1["practice 4 seed 3"])
    assert.equal(codeOf(buildPosnerPractice(4, lcg(3), peripheral)), DECKS_OF_1_1["practice 4 seed 3"])
    assert.equal(codeOf(buildPosnerPractice(8, lcg(14), peripheral)), DECKS_OF_1_1["practice 8 seed 14"])
    // the counts of every allowed trial count and validity are 1.1's
    for (let trials = 12; trials <= 240; trials += 4) {
        for (let valid = 50; valid <= 95; valid += 5) {
            assert.deepEqual(posnerDeckCounts(trials, valid, peripheral), posnerDeckCounts(trials, valid), `${trials} ${valid}`)
            assert.equal(posnerDeckCounts(trials, valid).neutral, Math.round(trials * 0.2))
        }
    }
})

test("1.2, peripheral: a session, link or template from before 1.2 (no cue type) reads as the flash with 1.1's settings", () => {
    const before = [
        {},
        { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4 },
        { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75 },
        { trialsCount: 96, timeoutMs: 2000, practiceTrials: 2, soaMs: 100, validPct: 50 }
    ]
    for (const config of before) {
        const validated = validatePosnerCueingConfig(config)
        assert.equal(validated.cueType, POSNER_CUE_TYPE.PERIPHERAL)
        const { cueType: _cueType, ...rest } = validated
        // every 1.1 field as 1.1 validated it
        assert.deepEqual(rest, { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75, ...config })
        assert.equal(taskVersionForConfig(taskDefinitions.posner_cueing, config), "1.1")
        assert.deepEqual(getTaskHeadline(taskDefinitions.posner_cueing, config)?.label, taskDefinitions.posner_cueing.distribution.label)
    }
    // the SOA of the flash may still be 100 ms
    assert.equal(validatePosnerCueingConfig({ soaMs: 100 }).soaMs, 100)
    assert.equal(validatePosnerCueingConfig({ soaMs: 20 }).soaMs, 100)
    // garbage in the new field: the flash
    for (const cueType of [undefined, null, "", "abc", Number.NaN, -3]) assert.equal(posnerCueTypeOf({ cueType }), POSNER_CUE_TYPE.PERIPHERAL, String(cueType))
    // the benchmark of the default session is 1.1's
    assert.deepEqual(getTaskHeadline(taskDefinitions.posner_cueing, {})?.benchmark, { min: 20, max: 50, source: "Chica et al., 2014" })
})

test("1.2, central: 64 trials, 48 valid and 16 invalid at 75 %, no neutral trial; the validity applies to all 64", () => {
    const central = POSNER_CUE_TYPE.CENTRAL
    assert.deepEqual(posnerDeckCounts(64, 75, central), { valid: 48, invalid: 16, neutral: 0 })
    assert.deepEqual(posnerDeckCounts(64, 50, central), { valid: 32, invalid: 32, neutral: 0 })
    assert.deepEqual(posnerDeckCounts(64, 80, central), { valid: 51, invalid: 13, neutral: 0 })
    assert.deepEqual(posnerDeckCounts(64, 95, central), { valid: 61, invalid: 3, neutral: 0 })
    assert.deepEqual(posnerDeckCounts(12, 75, central), { valid: 9, invalid: 3, neutral: 0 })
    for (const seed of [21, 22, 23]) {
        const deck = buildPosnerDeck(64, 75, lcg(seed), central)
        assert.equal(deck.length, 64)
        assert.equal(count(deck, (item) => item.condition === "neutral" || item.cueDirection === "both"), 0)
        for (const condition of ["valid", "invalid"] as const) {
            const own = deck.filter((item) => item.condition === condition)
            assert.equal(own.length, condition === "valid" ? 48 : 16)
            // target side, arrow direction and triangle balanced and independent within the condition
            assert.equal(count(own, (item) => item.targetDirection === "left"), own.length / 2, `${condition} sides`)
            assert.equal(count(own, (item) => item.cueDirection === "left"), own.length / 2, `${condition} arrows`)
            assert.equal(count(own, (item) => item.targetShape === "up"), own.length / 2, `${condition} shapes`)
            for (const side of ["left", "right"] as const) {
                for (const shape of ["up", "down"] as const) {
                    assert.equal(count(own, (item) => item.targetDirection === side && item.targetShape === shape), own.length / 4, `${condition} ${side} ${shape}`)
                }
            }
        }
        // the arrow points to the target in a valid trial, away from it in an invalid one
        for (const item of deck) {
            assert.equal(item.cueDirection === item.targetDirection, item.condition === "valid")
            assert.equal(item.isPractice, false)
        }
        // shuffled
        assert.ok(deck.slice(0, 48).some((item) => item.condition === "invalid"))
    }
})

test("1.2, central: the practice shows valid and invalid arrows in the stated proportion, never a neutral cue", () => {
    const central = POSNER_CUE_TYPE.CENTRAL
    // the default 4 practice trials at 75 %: 3 out of 4 valid, as the instructions just before say
    const practice = buildPosnerPractice(4, lcg(31), central, 75)
    assert.deepEqual(practice.map((item) => item.condition), ["valid", "invalid", "valid", "valid"])
    assert.deepEqual(practice.map((item) => item.targetShape), ["up", "down", "up", "down"])
    assert.ok(practice.every((item) => item.isPractice && item.cueDirection !== "both"))
    // without a validity: the default's 75 %
    assert.deepEqual(buildPosnerPractice(4, lcg(31), central).map((item) => item.condition), ["valid", "invalid", "valid", "valid"])
    // two practice trials already show both kinds
    assert.deepEqual(buildPosnerPractice(2, lcg(33), central, 75).map((item) => item.condition), ["valid", "invalid"])
    assert.deepEqual(buildPosnerPractice(8, lcg(32), central, 90).map((item) => item.condition), ["valid", "invalid", "valid", "valid", "valid", "invalid", "valid", "valid"])
    // at 50 % (the arrow predicts nothing) valid and invalid alternate
    assert.deepEqual(buildPosnerPractice(4, lcg(34), central, 50).map((item) => item.condition), ["valid", "invalid", "valid", "invalid"])
    // every practice arrow points at the target when valid and away from it when invalid
    for (const validPct of [50, 75, 95]) {
        for (const item of buildPosnerPractice(8, lcg(35), central, validPct)) assert.equal(item.cueDirection === item.targetDirection, item.condition === "valid")
    }
    // the flash ignores the validity: 1.1's practice
    assert.equal(codeOf(buildPosnerPractice(4, lcg(3), POSNER_CUE_TYPE.PERIPHERAL, 50)), DECKS_OF_1_1["practice 4 seed 3"])
})

// buildPosnerCondition (unchanged since 1.1, shared by both cue types): the
// target side alternates and an odd leftover side is drawn; the shape
// alternates within each side. So within a condition the sides and the
// shapes differ by at most one, and the arrows too (they follow the side);
// within one side the shapes differ by at most one when the condition's
// count is even, and by at most two when it is odd (the drawn leftover can
// repeat that side's last shape, e.g. 3 invalid trials at 95 %).
test("1.2, central: sides, arrows and shapes balanced in every condition for every allowed trial count and validity (the leftover rule of odd counts)", () => {
    const central = POSNER_CUE_TYPE.CENTRAL
    for (let trials = 12; trials <= 240; trials += 4) {
        for (let valid = 50; valid <= 95; valid += 5) {
            for (const seed of [61, 62]) {
                const deck = buildPosnerDeck(trials, valid, lcg(seed * 1000 + trials + valid), central)
                assert.equal(deck.length, trials)
                for (const condition of ["valid", "invalid"] as const) {
                    const own = deck.filter((item) => item.condition === condition)
                    const label = `${trials} ${valid} ${condition}`
                    const diff = (matches: (item: PosnerStimulus) => boolean) => Math.abs(2 * count(own, matches) - own.length)
                    assert.ok(diff((item) => item.targetDirection === "left") <= 1, `${label} sides`)
                    assert.ok(diff((item) => item.cueDirection === "left") <= 1, `${label} arrows`)
                    assert.ok(diff((item) => item.targetShape === "up") <= 1, `${label} shapes`)
                    for (const side of ["left", "right"] as const) {
                        const onSide = own.filter((item) => item.targetDirection === side)
                        const shapeGap = Math.abs(2 * count(onSide, (item) => item.targetShape === "up") - onSide.length)
                        assert.ok(shapeGap <= (own.length % 2 === 0 ? 1 : 2), `${label} ${side}: shapes ${shapeGap}`)
                    }
                }
            }
        }
    }
})

test("1.2, central: defaults 64 trials and 500 ms, the SOA never below 300 ms, whatever a stored config or link says", () => {
    const central = { cueType: POSNER_CUE_TYPE.CENTRAL }
    assert.deepEqual(validatePosnerCueingConfig(central), { trialsCount: 64, timeoutMs: 1500, practiceTrials: 4, soaMs: 500, validPct: 75, cueType: 1 })
    assert.deepEqual(POSNER_CENTRAL, { TRIALS: 64, SOA_MS: 500, MIN_SOA_MS: 300 })
    for (const soaMs of [0, 20, 100, 150, 250, 299, "120", -5]) {
        assert.equal(validatePosnerCueingConfig({ ...central, soaMs }).soaMs, 300, String(soaMs))
    }
    assert.equal(validatePosnerCueingConfig({ ...central, soaMs: 300 }).soaMs, 300)
    assert.equal(validatePosnerCueingConfig({ ...central, soaMs: 750 }).soaMs, 750)
    assert.equal(validatePosnerCueingConfig({ ...central, soaMs: 5000 }).soaMs, 1000)
    // a stored value the instructor set is kept
    assert.equal(validatePosnerCueingConfig({ ...central, trialsCount: 96 }).trialsCount, 96)
    // the cue type as a string or between the values: the nearest
    assert.equal(posnerCueTypeOf({ cueType: "1" }), 1)
    assert.equal(posnerCueTypeOf({ cueType: 0.7 }), 1)
    assert.equal(posnerCueTypeOf({ cueType: 0.2 }), 0)
    assert.equal(posnerCueTypeOf({ cueType: 9 }), 1)
    // the create route's clamp afterwards changes nothing, and a second pass is a no-op
    const definition = taskDefinitions.posner_cueing
    for (const config of [central, { ...central, soaMs: 120 }, { ...central, soaMs: 900, validPct: 50, trialsCount: 24 }]) {
        const stored = clampConfigToFields(definition, definition.validateConfig(config))
        assert.ok((stored.soaMs as number) >= 300)
        assert.deepEqual(clampConfigToFields(definition, definition.validateConfig(stored)), stored)
    }
    // the dependent defaults the create page uses
    assert.deepEqual(definition.defaultsFor?.(central), { trialsCount: 64, soaMs: 500 })
    assert.deepEqual(definition.defaultsFor?.({}), { trialsCount: 48, soaMs: 150 })
})

test("1.2, central: a variant with its own version, no benchmark band, its own result hint", () => {
    const definition = taskDefinitions.posner_cueing
    assert.equal(POSNER_CENTRAL_VERSION, "1.2-central")
    assert.deepEqual(definition.versions, ["1.1", "1.2-central"])
    assert.equal(taskVersionForConfig(definition, { cueType: 1 }), "1.2-central")
    assert.equal(taskVersionForConfig(definition, { cueType: 0 }), "1.1")
    const headline = getTaskHeadline(definition, { cueType: 1 })
    assert.equal(headline?.benchmark, undefined)
    assert.equal(headline?.label, definition.distribution.label)
    // the result hint: the arrow's for a central run, 1.1's for the flash
    const entry = { ...definition, ...taskLibraryInfo.posner_cueing }
    assert.equal(resultHintText(entry, { cueType: 1 }), taskLibraryInfo.posner_cueing.variantResultHint)
    assert.equal(resultHintText(entry, {}), taskLibraryInfo.posner_cueing.resultHint)
    assert.equal(resultHintText(entry, { cueType: 0, soaMs: 900 }), taskLibraryInfo.posner_cueing.resultHint)
    assert.match(taskLibraryInfo.posner_cueing.resultHint ?? "", /Effects of roughly 20-50 ms are typical\.$/)
    assert.match(taskLibraryInfo.posner_cueing.variantResultHint ?? "", /about 30\sms \(Chica et al\., 2014\)/)
    // the 30 ms are conditional on 75 %: a session with a less predictive arrow is told to expect less
    assert.match(taskLibraryInfo.posner_cueing.variantResultHint ?? "", /75\s% of the trials/)
    assert.match(taskLibraryInfo.posner_cueing.variantResultHint ?? "", /an arrow that is right less often gives a smaller effect/)
    // the arrow's hint states no "a-b ms" range (it has no benchmark band to agree with)
    assert.doesNotMatch(taskLibraryInfo.posner_cueing.variantResultHint ?? "", /\d\s?[-–]\s?\d+\s?ms/)
})

test("1.2, central: the rule the instructions state is true for every allowed validity and trial count", () => {
    for (let trials = 12; trials <= 240; trials += 4) {
        for (let valid = 50; valid <= 95; valid += 5) {
            const counts = posnerDeckCounts(trials, valid, POSNER_CUE_TYPE.CENTRAL)
            const share = (100 * counts.valid) / trials
            const rule = posnerCentralRule(trials, valid)
            if (rule.kind === "threeOfFour") assert.equal(counts.valid * 4, trials * 3, `${trials} ${valid}`)
            else if (rule.kind === "half") assert.equal(counts.valid * 2, trials, `${trials} ${valid}`)
            else assert.ok(Math.abs(share - rule.percent) < 2.5, `${trials} ${valid}: about ${rule.percent} %, really ${share.toFixed(1)} %`)
            // the create page's trial counts give the owner's sentence at 75 % and "half" at 50 %
            if (valid === 75) assert.equal(rule.kind, "threeOfFour", `${trials}`)
            if (valid === 50) assert.equal(rule.kind, "half", `${trials}`)
        }
    }
    // the default session's other values name the setting
    assert.deepEqual(posnerCentralRule(64, 80), { kind: "percent", percent: 80 })
    assert.deepEqual(posnerCentralRule(64, 95), { kind: "percent", percent: 95 })
    // a short deck whose whole trials stray from the setting names the real share
    assert.deepEqual(posnerCentralRule(12, 95), { kind: "percent", percent: 92 })
})

test("1.2, central: the summary has no neutral median and no division by zero; the effect is invalid minus valid", () => {
    const deck = [...buildPosnerPractice(4, lcg(41), POSNER_CUE_TYPE.CENTRAL), ...buildPosnerDeck(64, 75, lcg(42), POSNER_CUE_TYPE.CENTRAL)]
    const summary = computePosnerSummary(trialsOf(deck, () => ({})))
    assert.equal(summary.medValid, 380)
    assert.equal(summary.medInvalid, 420)
    assert.equal(summary.medNeutral, null)
    assert.equal(summary.errNeutral, "0.0")
    assert.equal(summary.cueingEffect, 40)
    assert.equal(summary.timeoutRate, 0)
    for (const value of Object.values(summary)) assert.ok(!(typeof value === "number" && !Number.isFinite(value)))
    assert.ok(!JSON.stringify(summary).includes("NaN"))
})

test("1.2, central: the presenter shows valid and invalid only (no empty Neutral slot), the flash keeps its three series", () => {
    const deck = buildPosnerDeck(64, 75, lcg(51), POSNER_CUE_TYPE.CENTRAL)
    const summaries = [computePosnerSummary(trialsOf(deck, () => ({}))), computePosnerSummary(trialsOf(deck, (stimulus) => ({ rtMs: stimulus.condition === "invalid" ? 460 : 400 })))]
    const central = buildInstructorPresenterData("posner_cueing", summaries.map((summary) => ({ ...summary })), { cueType: 1 }) as InstructorPresenterSnapshot
    assert.equal(central.hero.metric?.mean, 50)
    assert.deepEqual(central.plot?.series.map((item) => item.id), ["valid", "invalid"])
    assert.ok(central.plot?.series.every((item) => item.metric !== null))
    // the Neutral card has no value: the pages leave such a card out
    assert.equal(central.cards.find((item) => item.id === "neutral")?.metric ?? null, null)
    assert.ok(!JSON.stringify(central).includes("NaN"))
    const peripheral = buildInstructorPresenterData("posner_cueing", summaries.map((summary) => ({ ...summary })), { cueType: 0 }) as InstructorPresenterSnapshot
    assert.deepEqual(peripheral.plot?.series.map((item) => item.id), ["valid", "invalid", "neutral"])
})

test("1.2, central: the duration model for 64 trials at an SOA of 500 ms", () => {
    // 4 practice + 64 trials, each fixation (600) + SOA (500) + answer, 66 pauses, the practice button
    assert.equal(estimateTaskDurationMs("posner_cueing", { cueType: 1 }, "typical"), 2000 + 68 * (600 + 500 + 400) + 66 * 300 + 3000)
    assert.equal(estimateTaskDurationMs("posner_cueing", { cueType: 1 }, "limit"), 2000 + 68 * (600 + 500 + 1500) + 66 * 300 + 3000)
    // the flash's default stays 1.1's
    assert.equal(estimateTaskDurationMs("posner_cueing", {}, "typical"), estimateTaskDurationMs("posner_cueing", { cueType: 0, trialsCount: 48, soaMs: 150 }, "typical"))
})

test("1.2, the texts: the setting in both languages, the central instructions in German, the new texts cite only sources read in full", () => {
    for (const locale of BASE_LOCALES) {
        const messages = readMessages(locale)
        assert.equal(lookup(messages, "tasks.meta.posner_cueing.configFields.cueType.label"), locale === "de" ? "Hinweisreiz" : "Cue Type")
        assert.deepEqual(lookup(messages, "tasks.meta.posner_cueing.configFields.cueType.options"), locale === "de"
            ? { 0: "Peripher (Aufblinken)", 1: "Zentral (Pfeil)" }
            : { 0: "Peripheral (flash)", 1: "Central (arrow)" })
        assert.equal(typeof lookup(messages, "tasks.library.posner_cueing.variantResultHint"), "string")
    }
    const instructions = getRuntimeReplacementTable("de", "posner_cueing", "instructions")
    assert.equal(
        applyRuntimeReplacements("In 3 out of 4 trials, the arrow points to the box in which the triangle appears.", instructions),
        "Der Pfeil zeigt in 3 von 4 Fällen auf den Kasten, in dem das Dreieck erscheint."
    )
    assert.equal(applyRuntimeReplacements("In about ", instructions), "In etwa ")
    assert.equal(applyRuntimeReplacements(" % of the trials, the arrow points to the box in which the triangle appears.", instructions), " % der Fälle zeigt der Pfeil auf den Kasten, in dem das Dreieck erscheint.")
    // the peripheral instructions are 1.1's, word for word: the rendered test at the end
    // the texts of 1.2: Chica et al. (2014), Tipples (2002) and Ristic, Friesen & Kingstone (2002) only
    const added = [
        taskLibraryInfo.posner_cueing.lectureHallFit.slice(taskLibraryInfo.posner_cueing.lectureHallFit.indexOf("Since 1.2")),
        taskLibraryInfo.posner_cueing.variantResultHint ?? "",
        ...taskDefinitions.posner_cueing.configFields.filter((field) => field.key === "cueType" || field.key === "soaMs").map((field) => field.description ?? "")
    ]
    assert.ok(added[0].startsWith("Since 1.2"))
    for (const text of added) {
        assert.doesNotMatch(text, /Posner|Jonides|Snyder|Davidson|Ristic & Kingstone/, text.slice(0, 60))
        // every year cited is 2014 (Chica et al.) or 2002 (Tipples; Ristic, Friesen & Kingstone)
        for (const year of text.match(/\b(?:19|20)\d{2}\b/g) ?? []) assert.ok(["2002", "2014"].includes(year), `${year} in ${text.slice(0, 60)}`)
    }
    assert.match(added[0], /Tipples, 2002/)
    assert.match(added[0], /Ristic, Friesen & Kingstone, 2002/)
    assert.match(added[0], /inhibition of return/)
})

// 1.1's rendered instructions, result tiles and example picture, recorded from
// the 1.1 component (git HEAD before the cue type) with React's server
// renderer: the flash renders exactly these, with and without the cue type
const RENDERED_1_1 = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests", "fixtures", "posnerCueing11Render.golden.json"), "utf8")) as Record<string, string>
// The task's component (posner_cueing.tsx) with its "@/" imports, loaded
// through tsx (the test compiler of npm test has no JSX setting and no path
// aliases); React and its server renderer from the same loader, so the
// component's hooks and the renderer share one React
type TaskComponents = { Instructions: unknown; SummaryView: unknown; Preview?: unknown }
type Renderer = { react: typeof React; server: { renderToStaticMarkup: (element: React.ReactElement) => string }; task: TaskComponents }
let renderer: Renderer | null = null
function loadRenderer(): Renderer {
    if (renderer) return renderer
    const tsx = Module.createRequire(__filename)("tsx/cjs/api") as { require: (id: string, fromFile: string) => unknown }
    const file = path.resolve(process.cwd(), "src", "lib", "tasks", "posner_cueing.tsx")
    renderer = {
        react: tsx.require("react", file) as typeof React,
        server: tsx.require("react-dom/server", file) as Renderer["server"],
        task: (tsx.require(file, file) as { posnerCueingTask: TaskComponents }).posnerCueingTask
    }
    return renderer
}
const posnerCueingTask = {
    get Instructions() { return loadRenderer().task.Instructions },
    get SummaryView() { return loadRenderer().task.SummaryView },
    get Preview() { return loadRenderer().task.Preview }
}
const render = (component: unknown, props: Record<string, unknown>) => {
    const { react, server } = loadRenderer()
    return server.renderToStaticMarkup(react.createElement(component as React.FunctionComponent<Record<string, unknown>>, props))
}

test("1.2, peripheral: the instructions, the result tiles and the example render as 1.1's, word for word", () => {
    const configs: Record<string, Record<string, unknown>> = {
        default: { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75 },
        noPractice: { trialsCount: 24, timeoutMs: 1500, practiceTrials: 0, soaMs: 100, validPct: 50 },
        v10: { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4 }
    }
    for (const [name, config] of Object.entries(configs)) {
        const expected = RENDERED_1_1[`instructions ${name}`]
        assert.ok(expected.includes("Keep your eyes on the center cross <strong>(+)</strong>."))
        assert.equal(render(posnerCueingTask.Instructions, { config }), expected, `${name}: without the cue type`)
        assert.equal(render(posnerCueingTask.Instructions, { config: { ...config, cueType: POSNER_CUE_TYPE.PERIPHERAL } }), expected, `${name}: peripheral`)
    }
    const summary = { medValid: 380, medInvalid: 420, medNeutral: 400, errValid: "0.0", errInvalid: "10.0", errNeutral: "5.0", cueingEffect: 40, suspectCount: 0, suspectWarning: false, timeoutRate: 0, timeoutWarning: false }
    assert.equal(render(posnerCueingTask.SummaryView, { summary }), RENDERED_1_1.summary)
    assert.equal(render(posnerCueingTask.SummaryView, { summary, config: { cueType: POSNER_CUE_TYPE.PERIPHERAL } }), RENDERED_1_1.summary)
    assert.equal(render(posnerCueingTask.Preview!, {}), RENDERED_1_1.preview)
    assert.equal(render(posnerCueingTask.Preview!, { config: { cueType: POSNER_CUE_TYPE.PERIPHERAL } }), RENDERED_1_1.preview)
})

test("1.2, central: the instructions name the rule of the session's deck and the centre; the result has no Neutral tile; the example shows the arrow as a shape", () => {
    const html = (config: Record<string, unknown>) => render(posnerCueingTask.Instructions, { config: { cueType: POSNER_CUE_TYPE.CENTRAL, ...config } })
    const standard = html({})
    assert.match(standard, /Keep your eyes on the center of the screen the whole time/)
    assert.match(standard, /In 3 out of 4 trials, the arrow points to the box in which the triangle appears\./)
    assert.match(standard, /Total trials: 64/)
    assert.doesNotMatch(standard, /flash/)
    assert.match(html({ validPct: 50 }), /only half of the trials, so it does not help you predict the box/)
    assert.match(html({ validPct: 85 }), /In about 85 % of the trials/)
    assert.match(html({ validPct: 95, trialsCount: 12 }), /In about 92 % of the trials/)
    const summary = { medValid: 380, medInvalid: 420, medNeutral: null, errValid: "0.0", errInvalid: "10.0", errNeutral: "0.0", cueingEffect: 40, suspectCount: 0, suspectWarning: false, timeoutRate: 0, timeoutWarning: false }
    const tiles = render(posnerCueingTask.SummaryView, { summary, config: { cueType: POSNER_CUE_TYPE.CENTRAL } })
    assert.match(tiles, /Valid RT/)
    assert.match(tiles, /Invalid RT/)
    assert.doesNotMatch(tiles, /Neutral|NaN/)
    const preview = render(posnerCueingTask.Preview!, { config: { cueType: POSNER_CUE_TYPE.CENTRAL } })
    // a drawn arrow (SVG polygon), no "+" and no font glyph arrow
    assert.match(preview, /<svg[^>]*data-posner-arrow="left"[^>]*><polygon /)
    assert.doesNotMatch(preview, />\+<|[←→⇐⇒➜]/)
})

test("Posner cueing 1.2: the pages show the central arrow's own preview and band, every other task's example as before, and the arrow never covers a box", () => {
    const read = (...parts: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...parts), "utf8")
    // the example on the instructions and try pages: Posner cueing's with the
    // run's settings, every other task's without them (its default picture, as before)
    const settings = { cueType: POSNER_CUE_TYPE.CENTRAL }
    assert.equal(previewConfigFor("posner_cueing", settings), settings)
    for (const taskName of Object.keys(taskDefinitions)) {
        if (taskName !== "posner_cueing") assert.equal(previewConfigFor(taskName, { marking: 1, rowLength: 4 }), undefined, taskName)
    }
    assert.match(read("src", "app", "_screens", "instructions-page.tsx"), /<TaskPreview config=\{previewConfigFor\(activeConfig\.taskName, activeConfig\.config\)\} \/>/)
    const tryPage = read("src", "app", "_screens", "try-task-page.tsx")
    assert.match(tryPage, /<TaskPreview config=\{previewConfigFor\(taskEntry\.taskName, config\)\} \/>/)
    // the try page's band follows the settings (headlineFor): none for the arrow
    assert.match(tryPage, /const headline = getTaskHeadline\(taskEntry, config\)/)
    assert.match(tryPage, /benchmark=\{benchmark\}/)
    assert.equal(getTaskHeadline(taskDefinitions.posner_cueing, { cueType: 1 })?.benchmark, undefined)
    assert.equal(getTaskHeadline(taskDefinitions.posner_cueing, { cueType: 1 })?.isDefault, true)
    // the arrow has a column of its own between the two boxes (no absolute
    // placement over them); the flash keeps 1.1's absolutely placed cross
    const source = read("src", "lib", "tasks", "posner_cueing.tsx")
    assert.match(source, /<div className="flex w-10 sm:w-12 shrink-0 items-center justify-center">/)
    assert.equal((source.match(/aspect-square border-4/g) ?? []).length, 2)
    assert.ok(!source.includes('<Arrow direction={arrow} className="block w-12 h-12" />'))
    assert.equal((source.match(/<div className="absolute left-1\/2 top-1\/2 -translate-x-1\/2 -translate-y-1\/2 text-4xl font-black">\+<\/div>/g) ?? []).length, 1)
})
