import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildSimonDeck,
    buildSimonTrialPlan,
    computeSimonSummary,
    type SimonStimulus,
    type SimonTrial
} from "../src/lib/tasks/simonLogic"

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

// The deck of simon.tsx before v0.25.0, word for word (with the random
// source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    const congruentCount = Math.floor(trialsCount / 2)
    const incongruentCount = trialsCount - congruentCount
    const buildCondition = (condition: "congruent" | "incongruent", count: number) => {
        const sides: ("left" | "right")[] = []
        for (let i = 0; i < Math.floor(count / 2); i++) sides.push("left", "right")
        if (count % 2 !== 0) sides.push(random() > 0.5 ? "left" : "right")
        return sides.map(stimulusSide => ({
            color: (condition === "congruent") === (stimulusSide === "left") ? "blue" : "green",
            stimulusSide,
            condition
        }))
    }
    return shuffle([
        ...buildCondition("congruent", congruentCount),
        ...buildCondition("incongruent", incongruentCount)
    ], random)
}

const withoutPracticeFlag = (stimuli: SimonStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: SimonStimulus, index: number, rtMs: number, correct = true): SimonTrial {
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        condition: stimulus.condition,
        stimulusSide: stimulus.stimulusSide,
        color: stimulus.color,
        response: correct ? (stimulus.color === "blue" ? "left" : "right") : (stimulus.color === "blue" ? "right" : "left"),
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("simon: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 9, 40, 41, 200]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildSimonTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("simon: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildSimonTrialPlan(40, practice, seededRng(seed))
            assert.equal(plan.length, practice + 40)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            // the scored block is drawn first: same random numbers, same deck
            assert.deepEqual(plan.slice(practice), buildSimonTrialPlan(40, 0, seededRng(seed)))
        }
    }
})

test("simon: practice trials come from the same generator and four show every colour on both sides", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildSimonTrialPlan(40, 4, seededRng(seed)).slice(0, 4)
        const cells = new Set(practice.map((stimulus) => `${stimulus.color}-${stimulus.stimulusSide}`))
        assert.deepEqual([...cells].sort(), ["blue-left", "blue-right", "green-left", "green-right"])
        for (const stimulus of practice) {
            // the mapping rule of the scored deck: blue = left key, congruent on its own side
            assert.equal(stimulus.condition === "congruent", (stimulus.color === "blue") === (stimulus.stimulusSide === "left"))
        }
    }
    const deck = buildSimonDeck(6, true, seededRng(3))
    assert.equal(deck.filter((stimulus) => stimulus.condition === "congruent").length, 3)
    assert.ok(deck.every((stimulus) => stimulus.isPractice))
})

test("simon: practice trials never change the summary", () => {
    const plan = buildSimonTrialPlan(40, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, stimulus.condition === "congruent" ? 400 : 450))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials that would pull every number: very slow and all wrong
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, rtMs: 1400, correct: false, suspectRT: true }))
    const summary = computeSimonSummary(mainOnly)
    assert.deepEqual(computeSimonSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.simonEffect, 50)
    assert.equal(summary.suspectCount, 0)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as SimonTrial)
    assert.deepEqual(computeSimonSummary(legacy), summary)
})

test("simon: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const simon = taskDefinitions.simon
    assert.equal(simon.defaultConfig.practiceTrials, 4)
    assert.ok(simon.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(simon.validateConfig({ trialsCount: 40, timeoutMs: 1500 }).practiceTrials, 4)
    assert.equal(simon.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(simon.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(simon.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(simon.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(simon, simon.validateConfig({ trialsCount: 40, timeoutMs: 1500, practiceTrials: 5.4 })), { trialsCount: 40, timeoutMs: 1500, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs
    // without practice, like the other tasks that got practice later
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/simon.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
})

test("simon: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 40, timeoutMs: 1500 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("simon", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("simon", config, "limit") as number
    // without practice: the model of before v0.25.0 (2 s get-ready, 40 x (300 ms + 480 ms), 39 x 300 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 44900)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 85700)
    // 4 practice trials: 4 more trials, 4 feedbacks (600 ms / 1500 ms), the
    // button instead of the pause after the last practice trial
    assert.equal(typical({ ...base, practiceTrials: 4 }), 44900 + 4 * (300 + 480) + 4 * 600 + 3 * 300 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 85700 + 4 * (300 + 1500) + 4 * 1500 + 3 * 300 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
