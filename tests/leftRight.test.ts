import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildLeftRightTrialPlan,
    computeLeftRightSummary,
    type LeftRightStimulus,
    type LeftRightTrial
} from "../src/lib/tasks/leftRightLogic"

function seededRng(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// The deck of left_right.tsx before v0.25.0, word for word (with the random
// source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    const cells: Array<{ word: "left" | "right"; position: "left" | "right" }> = [
        { word: "left", position: "left" },
        { word: "left", position: "right" },
        { word: "right", position: "left" },
        { word: "right", position: "right" }
    ]
    const expanded = Array.from({ length: trialsCount }, (_, index) => cells[index % cells.length])
    return shuffle(expanded, random)
}

const withoutPracticeFlag = (stimuli: LeftRightStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: LeftRightStimulus, index: number, rtMs: number, correct = true): LeftRightTrial {
    const other = stimulus.word === "left" ? "right" : "left"
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        word: stimulus.word,
        position: stimulus.position,
        response: correct ? stimulus.word : other,
        correct,
        corresponding: stimulus.word === stimulus.position,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("left-right: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 10, 40, 41, 200]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildLeftRightTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("left-right: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildLeftRightTrialPlan(40, practice, seededRng(seed))
            assert.equal(plan.length, practice + 40)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildLeftRightTrialPlan(40, 0, seededRng(seed)))
        }
    }
})

test("left-right: four practice trials show both words on both sides", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildLeftRightTrialPlan(40, 4, seededRng(seed)).slice(0, 4)
        const cells = new Set(practice.map((stimulus) => `${stimulus.word}-${stimulus.position}`))
        assert.deepEqual([...cells].sort(), ["left-left", "left-right", "right-left", "right-right"])
    }
})

test("left-right: practice trials never change the summary", () => {
    const plan = buildLeftRightTrialPlan(40, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, stimulus.word === stimulus.position ? 480 : 520))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, rtMs: 1400, correct: false, timeout: true, suspectRT: true }))
    const summary = computeLeftRightSummary(mainOnly)
    assert.deepEqual(computeLeftRightSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.spatialEffect, 40)
    assert.equal(summary.correspondingAcc, 100)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as LeftRightTrial)
    assert.deepEqual(computeLeftRightSummary(legacy), summary)
})

test("left-right: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const definition = taskDefinitions.left_right
    assert.equal(definition.defaultConfig.practiceTrials, 4)
    assert.equal(definition.configFields[definition.configFields.length - 1].key, "practiceTrials")
    assert.equal(definition.validateConfig({ trialsCount: 40, timeoutMs: 1500 }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(definition, definition.validateConfig({ trialsCount: 40, timeoutMs: 1500, practiceTrials: 5.4 })), { trialsCount: 40, timeoutMs: 1500, practiceTrials: 5 })
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/left_right.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 4\)/)
    // the reminder lives in the task's own copy table, translated by the runtime copy
    assert.match(runner, /practiceReminder: "Answer what the word says, not where it appears\."/)
})

test("left-right: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 40, timeoutMs: 1500 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("left_right", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("left_right", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 40 x (350 ms + 550 ms), 39 x 300 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 48700)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 86700)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 48700 + 4 * (350 + 550) + 4 * 600 + 3 * 300 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 86700 + 4 * (350 + 1500) + 4 * 1500 + 3 * 300 + 3000)
    assert.equal(typical({ ...base, practiceTrials: 8 }), 48700 + 8 * (350 + 550) + 8 * 600 + 7 * 300 + 3000)
})
