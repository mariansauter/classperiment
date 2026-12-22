import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildNegativePrimingSequence,
    buildNegativePrimingTrialPlan,
    computeNegativePrimingSummary,
    type NegativePrimingStimulus,
    type NegativePrimingTrial
} from "../src/lib/tasks/negativePrimingLogic"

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

// The sequence of negative_priming.tsx before v0.25.0, word for word (with
// the random source passed in): a run without practice must deal exactly this.
function legacySequence(trialsCount: number, random: () => number) {
    const generated: Array<{ target: number, distractor: number, condition: "control" | "negative_priming" | "first_trial" }> = []
    const digits = [2, 3, 4, 5, 6, 7, 8, 9]
    let lastDistractor = -1
    let lastTarget = -1
    for (let i = 0; i < trialsCount; i++) {
        const isNP = i > 0 && random() > 0.5
        let condition: "control" | "negative_priming" | "first_trial" = i === 0 ? "first_trial" : "control"
        let target = -1
        let distractor = -1
        if (isNP && lastDistractor !== -1) {
            target = lastDistractor
            const pool = digits.filter(d => d !== target && d !== lastTarget)
            distractor = pool[Math.floor(random() * pool.length)]
            condition = "negative_priming"
        } else {
            const pool = digits.filter(d => d !== lastDistractor && d !== lastTarget)
            target = pool[Math.floor(random() * pool.length)]
            const distPool = digits.filter(d => d !== target && d !== lastDistractor && d !== lastTarget)
            distractor = distPool[Math.floor(random() * distPool.length)]
        }
        generated.push({ target, distractor, condition })
        lastTarget = target
        lastDistractor = distractor
    }
    return generated
}

const withoutPracticeFlag = (stimuli: NegativePrimingStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: NegativePrimingStimulus, index: number, rtMs: number, correct = true): NegativePrimingTrial {
    const odd = stimulus.target % 2 !== 0
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        targetDigit: stimulus.target,
        distractorDigit: stimulus.distractor,
        condition: stimulus.condition,
        response: correct === odd ? "odd" : "even",
        correct,
        rtMs,
        timeout: false,
        suspectRT: rtMs < 150,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("negative priming: without practice the plan is the sequence of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 9, 50, 240]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildNegativePrimingTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacySequence(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("negative priming: practice comes first as its own sequence; the scored sequence stays the one without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildNegativePrimingTrialPlan(50, practice, seededRng(seed))
            assert.equal(plan.length, practice + 50)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildNegativePrimingTrialPlan(50, 0, seededRng(seed)))
            // the first scored trial starts the scored sequence: never scored
            // as an ignored repetition of the last practice item
            assert.equal(plan[practice].condition, "first_trial")
            if (practice > 0) assert.equal(plan[0].condition, "first_trial")
        }
    }
})

test("negative priming: the practice sequence follows the task's rules (NP target = previous distractor, control repeats nothing)", () => {
    for (const seed of [11, 12, 13, 14, 15]) {
        const practice = buildNegativePrimingSequence(8, true, seededRng(seed))
        for (let i = 1; i < practice.length; i++) {
            const previous = practice[i - 1]
            const current = practice[i]
            assert.notEqual(current.target, current.distractor)
            if (current.condition === "negative_priming") assert.equal(current.target, previous.distractor)
            else {
                assert.equal(current.condition, "control")
                assert.ok(![previous.target, previous.distractor].includes(current.target))
                assert.ok(![previous.target, previous.distractor].includes(current.distractor))
            }
        }
    }
})

test("negative priming: practice trials never change the summary", () => {
    const plan = buildNegativePrimingTrialPlan(50, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, stimulus.condition === "negative_priming" ? 640 : 600))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, rtMs: 100, correct: false, suspectRT: true, timeout: true }))
    const summary = computeNegativePrimingSummary(mainOnly)
    assert.deepEqual(computeNegativePrimingSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.accOverall, 100)
    assert.equal(summary.negativePrimingEffect, 40)
    assert.equal(summary.suspectWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as NegativePrimingTrial)
    assert.deepEqual(computeNegativePrimingSummary(legacy), summary)
})

test("negative priming: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const task = taskDefinitions.negative_priming
    assert.equal(task.defaultConfig.practiceTrials, 4)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.validateConfig({ trialsCount: 50, timeoutMs: 2000 }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ trialsCount: 50, timeoutMs: 2000, practiceTrials: 5.4 })), { trialsCount: 50, timeoutMs: 2000, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs without practice
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/negative_priming.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
})

test("negative priming: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 50, timeoutMs: 2000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("negative_priming", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("negative_priming", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 50 x (500 + 650 ms), 49 x 300 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 73200)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 140700)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 73200 + 4 * (500 + 650) + 4 * 600 + 3 * 300 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 140700 + 4 * (500 + 2000) + 4 * 1500 + 3 * 300 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
