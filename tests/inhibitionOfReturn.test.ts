import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { buildInstructorPresenterData, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { clampConfigToFields, IOR_DEFAULT_CONFIG, IOR_TIMING, PRACTICE_CONFIG_FIELD, taskDefinitions, validateInhibitionOfReturnConfig } from "../src/lib/tasks/taskMetadata"
import { buildIorDeck, buildIorPractice, buildIorTrialPlan, computeIorSummary, iorConditionOf, iorShapeForKey, iorTrialSoa, type IorStimulus, type IORTrial } from "../src/lib/tasks/inhibitionOfReturnLogic"
import { BASE_LOCALES } from "./helpers/messages"

// v0.18.21: inhibition of return 1.1 answers to the triangle's direction, not to its box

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

function trialsOf(deck: readonly IorStimulus[], answer: (stimulus: IorStimulus, index: number) => Answer): IORTrial[] {
    return deck.map((stimulus, index) => {
        const given = answer(stimulus, index)
        const timeout = given.timeout === true
        const correct = !timeout && given.correct !== false
        const condition = iorConditionOf(stimulus)
        const rtMs = timeout ? 1500 : given.rtMs ?? (condition === "cued" ? 430 : 400)
        return {
            trialIndex: index, cueLocation: stimulus.cueLocation, targetLocation: stimulus.targetLocation, targetShape: stimulus.targetShape, condition, soaMs: stimulus.soaMs,
            response: timeout ? null : correct ? stimulus.targetShape : stimulus.targetShape === "up" ? "down" : "up",
            correct, rtMs, timeout, suspectRT: !timeout && rtMs < 150, timestampIso: "2026-10-30T10:00:00.000Z"
        }
    })
}

test("the deck: the four cue x target cells equally often, the shape alternating within every cell, the SOA per trial within the jitter of the setting", () => {
    const deck = buildIorDeck(48, 600, lcg(1))
    assert.equal(deck.length, 48)
    for (const cue of ["left", "right"] as const) {
        for (const target of ["left", "right"] as const) {
            const cell = deck.filter((item) => item.cueLocation === cue && item.targetLocation === target)
            assert.equal(cell.length, 12, `${cue}/${target}`)
            assert.equal(cell.filter((item) => item.targetShape === "up").length, 6, `${cue}/${target} shapes`)
        }
    }
    assert.equal(deck.filter((item) => iorConditionOf(item) === "cued").length, 24)
    for (const item of deck) {
        assert.ok(item.soaMs >= 500 && item.soaMs <= 700, `soa ${item.soaMs}`)
        assert.equal(item.soaMs, Math.round(item.soaMs))
    }
    // not the cells in order: shuffled
    assert.ok(deck.slice(0, 4).some((item, index) => index > 0 && item.cueLocation === deck[0].cueLocation && item.targetLocation === deck[0].targetLocation) || deck[0].cueLocation !== "left" || deck[0].targetLocation !== "left")
    // a count that is not a multiple of four is cut exactly
    assert.equal(buildIorDeck(50, 600).length, 50)
    assert.deepEqual(buildIorDeck(0, 600), [])
    // the SOA never undercuts the flash; the jitter is symmetric
    assert.equal(iorTrialSoa(300, () => 0), 300 - IOR_TIMING.SOA_JITTER_MS)
    assert.equal(iorTrialSoa(300, () => 1), 300 + IOR_TIMING.SOA_JITTER_MS)
    assert.equal(iorTrialSoa(300, () => 0.5), 300)
    assert.ok(iorTrialSoa(150, () => 0) >= IOR_TIMING.CUE_MS)
    assert.equal(iorShapeForKey("f"), "up")
    assert.equal(iorShapeForKey("J"), "down")
})

test("the summary: medians of the correct answers per condition, the effect cued minus uncued, the warnings, empty conditions", () => {
    const deck = buildIorDeck(48, 600, lcg(2))
    const summary = computeIorSummary(trialsOf(deck, () => ({})))
    assert.equal(summary.medRtCued, 430)
    assert.equal(summary.medRtUncued, 400)
    assert.equal(summary.iorEffect, 30)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutWarning, false)
    // wrong and fast answers leave the medians; more than a tenth of fast answers or timeouts warn
    const flawed = computeIorSummary(trialsOf(deck, (stimulus, index) => (index < 6 ? { rtMs: 100 } : index < 12 ? { timeout: true } : {})))
    assert.equal(flawed.medRtCued, 430)
    assert.equal(flawed.suspectCount, 6)
    assert.equal(flawed.suspectWarning, true)
    assert.equal(flawed.timeoutWarning, true)
    const noCued = computeIorSummary(trialsOf(deck, (stimulus) => (iorConditionOf(stimulus) === "cued" ? { correct: false } : {})))
    assert.equal(noCued.medRtCued, null)
    assert.equal(noCued.iorEffect, null)
    assert.equal(computeIorSummary([]).iorEffect, null)
    assert.equal(computeIorSummary([]).suspectWarning, false)
})

test("the task: version 1.1, the SOA as a setting with its bounds, the buttons Up and Down, the duration following the setting", () => {
    const definition = taskDefinitions.inhibition_of_return
    assert.equal(definition.taskVersion, "1.1")
    // v0.25.0: the practice block joined the settings (default 4)
    assert.deepEqual(definition.defaultConfig, { trialsCount: 50, timeoutMs: 1500, soaMs: 600, practiceTrials: 4 })
    assert.deepEqual(definition.configFields.map((field) => [field.key, field.min, field.max, field.step]), [["trialsCount", 8, 240, 4], ["soaMs", 300, 1500, 50], ["timeoutMs", 250, 5000, 50], ["practiceTrials", 0, 8, 2]])
    assert.deepEqual(definition.responseButtons?.map((button) => [button.key, button.label]), [["F", "Up"], ["J", "Down"]])
    assert.deepEqual(IOR_TIMING, { GET_READY_MS: 1000, FIXATION_MS: 1000, CUE_MS: 150, SOA_JITTER_MS: 100, ITI_MIN_MS: 500, ITI_MAX_MS: 1000 })
    assert.deepEqual(validateInhibitionOfReturnConfig({}), IOR_DEFAULT_CONFIG)
    assert.deepEqual(validateInhibitionOfReturnConfig({ trialsCount: 50, timeoutMs: 1500 }), IOR_DEFAULT_CONFIG)
    assert.equal(validateInhibitionOfReturnConfig({ soaMs: 100 }).soaMs, 300)
    assert.equal(validateInhibitionOfReturnConfig({ soaMs: 9000 }).soaMs, 1500)
    assert.equal(validateInhibitionOfReturnConfig({ soaMs: "900" }).soaMs, 900)
    const short = estimateTaskDurationMs("inhibition_of_return", { soaMs: 300 }, "typical")
    const long = estimateTaskDurationMs("inhibition_of_return", { soaMs: 1000 }, "typical")
    assert.ok(short !== null && long !== null)
    // 50 scored and (v0.25.0) 4 practice trials, each with the SOA
    assert.equal(long - short, 54 * 700)
})

test("the presenter keeps cued and uncued as series and cards", () => {
    const deck = buildIorDeck(48, 600, lcg(3))
    const data = buildInstructorPresenterData("inhibition_of_return", [computeIorSummary(trialsOf(deck, () => ({}))), computeIorSummary(trialsOf(deck, (stimulus) => ({ rtMs: iorConditionOf(stimulus) === "cued" ? 450 : 400 })))].map((summary) => ({ ...summary }))) as InstructorPresenterSnapshot
    assert.equal(data.hero.metric?.mean, 40)
    assert.deepEqual(data.plot?.series.map((item) => item.id), ["cued", "uncued"])
})

test("the texts: the instructions name the triangle and its direction in both languages; the catalogue explains the change", () => {
    const instructions = getRuntimeReplacementTable("de", "inhibition_of_return", "instructions")
    assert.equal(applyRuntimeReplacements("Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.", instructions), "Kurz nach dem Blinken erscheint im linken oder rechten Kasten ein Dreieck (das Ziel), das nach oben oder unten zeigt.")
    assert.equal(applyRuntimeReplacements("Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.", instructions), "Reagiere so schnell wie möglich auf die Richtung des Dreiecks; in welchem Kasten es erscheint, spielt keine Rolle.")
    assert.equal(applyRuntimeReplacements("▲ Up", instructions), "▲ Oben")
    assert.match(taskLibraryInfo.inhibition_of_return.lectureHallFit, /triangle/)
    for (const locale of BASE_LOCALES) {
        const messages = readMessages(locale)
        assert.match(String(lookup(messages, "tasks.library.inhibition_of_return.lectureHallFit")), /1\.1/)
        assert.equal(typeof lookup(messages, "tasks.meta.inhibition_of_return.configFields.soaMs.description"), "string")
        const buttons = lookup(messages, "tasks.meta.inhibition_of_return.responseButtons") as Record<string, Record<string, string>> | undefined
        if (buttons) assert.deepEqual(Object.values(buttons).map((button) => button.label), locale === "de" ? ["Oben", "Unten"] : ["Up", "Down"])
    }
})

// --- v0.25.0: the practice block ---

function trialFromPlanned(stimulus: IorStimulus & { isPractice: boolean }, index: number, rtMs: number, correct = true): IORTrial {
    return {
        trialIndex: index, isPractice: stimulus.isPractice, cueLocation: stimulus.cueLocation, targetLocation: stimulus.targetLocation, targetShape: stimulus.targetShape,
        condition: iorConditionOf(stimulus), soaMs: stimulus.soaMs,
        response: correct ? stimulus.targetShape : stimulus.targetShape === "up" ? "down" : "up",
        correct, rtMs, timeout: false, suspectRT: rtMs < 150, timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

const withoutPracticeFlag = (plan: Array<IorStimulus & { isPractice: boolean }>) => plan.map(({ isPractice: _isPractice, ...rest }) => rest)

test("practice: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 10, 50, 240]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildIorTrialPlan(trialsCount, 600, 0, lcg(seed))
            assert.deepEqual(withoutPracticeFlag(plan), buildIorDeck(trialsCount, 600, lcg(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("practice: comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildIorTrialPlan(50, 600, practice, lcg(seed))
            assert.equal(plan.length, practice + 50)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildIorTrialPlan(50, 600, 0, lcg(seed)))
        }
    }
})

test("practice: four trials show cued and uncued, each with both shapes; the SOA as in the deck", () => {
    for (const seed of [11, 12, 13]) {
        const practice = buildIorPractice(4, 600, lcg(seed))
        const cells = practice.map((stimulus) => `${iorConditionOf(stimulus)}-${stimulus.targetShape}`).sort()
        assert.deepEqual(cells, ["cued-down", "cued-up", "uncued-down", "uncued-up"])
        assert.equal(new Set(practice.map((stimulus) => `${stimulus.cueLocation}-${stimulus.targetLocation}`)).size, 4)
        for (const stimulus of practice) assert.ok(stimulus.soaMs >= 500 && stimulus.soaMs <= 700)
    }
    // eight: every cue x target cell with both shapes
    const eight = buildIorPractice(8, 600, lcg(4)).map((stimulus) => `${stimulus.cueLocation}-${stimulus.targetLocation}-${stimulus.targetShape}`)
    assert.equal(new Set(eight).size, 8)
    assert.deepEqual(buildIorPractice(0, 600), [])
})

test("practice: practice trials never change the summary; trials stored before v0.25.0 all count", () => {
    const plan = buildIorTrialPlan(48, 600, 8, lcg(21))
    const trials = plan.map((stimulus, index) => trialFromPlanned(stimulus, index, iorConditionOf(stimulus) === "cued" ? 430 : 400))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, rtMs: 100, correct: false, suspectRT: true, timeout: true }))
    const summary = computeIorSummary(mainOnly)
    assert.deepEqual(computeIorSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.iorEffect, 30)
    assert.equal(summary.suspectWarning, false)
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as IORTrial)
    assert.deepEqual(computeIorSummary(legacy), summary)
})

test("practice: the setting is clamped like the other practice tasks; an old session runs without practice", () => {
    const definition = taskDefinitions.inhibition_of_return
    assert.equal(validateInhibitionOfReturnConfig({ trialsCount: 50, timeoutMs: 1500, soaMs: 600 }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(definition, definition.validateConfig({ practiceTrials: 5.4 })), { ...IOR_DEFAULT_CONFIG, practiceTrials: 5 })
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/inhibition_of_return.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /buildIorTrialPlan\(trialsCount, soaMs, practiceCount\)/)
})

test("practice: the duration counts practice trials, their feedback and the practice-end button", () => {
    const typical = (practiceTrials: number) => estimateTaskDurationMs("inhibition_of_return", { ...IOR_DEFAULT_CONFIG, practiceTrials }, "typical") as number
    const limit = (practiceTrials: number) => estimateTaskDurationMs("inhibition_of_return", { ...IOR_DEFAULT_CONFIG, practiceTrials }, "limit") as number
    const itiMean = IOR_TIMING.ITI_MIN_MS + (IOR_TIMING.ITI_MAX_MS - IOR_TIMING.ITI_MIN_MS - 1) / 2
    // without practice: the model before v0.25.0
    assert.equal(typical(0), 1000 + 50 * (1000 + 600 + 400) + 49 * itiMean)
    assert.equal(limit(0), 1000 + 50 * (1000 + 600 + 1500) + 49 * itiMean)
    // four practice trials, four feedbacks, the button in place of one pause
    assert.equal(typical(4), typical(0) + 4 * (1000 + 600 + 400) + 4 * 600 + 3 * itiMean + 3000)
    assert.equal(limit(4), limit(0) + 4 * (1000 + 600 + 1500) + 4 * 1500 + 3 * itiMean + 3000)
    assert.ok(typical(8) > typical(4))
})
