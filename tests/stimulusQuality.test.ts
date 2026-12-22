import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildStimulusQualityTrialPlan,
    computeStimulusQualitySummary,
    type StimulusQualityStimulus,
    type StimulusQualityTrial
} from "../src/lib/tasks/stimulusQualityLogic"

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

// The deck of stimulus_quality.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    const cells: Array<{ digit: "2" | "5"; quality: "clear" | "degraded" }> = [
        { digit: "2", quality: "clear" },
        { digit: "2", quality: "degraded" },
        { digit: "5", quality: "clear" },
        { digit: "5", quality: "degraded" }
    ]
    const expanded = Array.from({ length: trialsCount }, (_, index) => cells[index % cells.length])
    return shuffle(expanded, random)
}

const withoutPracticeFlag = (stimuli: StimulusQualityStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: StimulusQualityStimulus, index: number, rtMs: number, correct = true): StimulusQualityTrial {
    const other = stimulus.digit === "2" ? "5" : "2"
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        digit: stimulus.digit,
        quality: stimulus.quality,
        response: correct ? stimulus.digit : other,
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("stimulus quality: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 10, 40, 41, 200]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildStimulusQualityTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("stimulus quality: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildStimulusQualityTrialPlan(40, practice, seededRng(seed))
            assert.equal(plan.length, practice + 40)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildStimulusQualityTrialPlan(40, 0, seededRng(seed)))
        }
    }
})

test("stimulus quality: four practice trials show both digits clear and degraded", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildStimulusQualityTrialPlan(40, 4, seededRng(seed)).slice(0, 4)
        const cells = new Set(practice.map((stimulus) => `${stimulus.digit}-${stimulus.quality}`))
        assert.deepEqual([...cells].sort(), ["2-clear", "2-degraded", "5-clear", "5-degraded"])
    }
})

test("stimulus quality: practice trials never change the summary", () => {
    const plan = buildStimulusQualityTrialPlan(40, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, stimulus.quality === "clear" ? 450 : 520))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, rtMs: 1700, correct: false, timeout: true, suspectRT: true }))
    const summary = computeStimulusQualitySummary(mainOnly)
    assert.deepEqual(computeStimulusQualitySummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.qualityCost, 70)
    assert.equal(summary.clearAcc, 100)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as StimulusQualityTrial)
    assert.deepEqual(computeStimulusQualitySummary(legacy), summary)
})

test("stimulus quality: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const definition = taskDefinitions.stimulus_quality
    assert.equal(definition.defaultConfig.practiceTrials, 4)
    assert.ok(definition.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(definition.configFields[definition.configFields.length - 1].key, "practiceTrials")
    assert.equal(definition.validateConfig({ trialsCount: 40, timeoutMs: 1800 }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(definition, definition.validateConfig({ trialsCount: 40, timeoutMs: 1800, practiceTrials: 5.4 })), { trialsCount: 40, timeoutMs: 1800, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs without practice
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/stimulus_quality.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 4\)/)
})

test("stimulus quality: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 40, timeoutMs: 1800 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("stimulus_quality", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("stimulus_quality", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 40 x (300 ms + 520 ms), 39 x 250 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 43550)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 94750)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 43550 + 4 * (300 + 520) + 4 * 600 + 3 * 250 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 94750 + 4 * (300 + 1800) + 4 * 1500 + 3 * 250 + 3000)
    assert.equal(typical({ ...base, practiceTrials: 8 }), 43550 + 8 * (300 + 520) + 8 * 600 + 7 * 250 + 3000)
})
