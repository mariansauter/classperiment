import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildSymbolDigitDeck,
    buildSymbolDigitTrialPlan,
    computeSymbolDigitSubstitutionSummary,
    SYMBOL_MAP,
    type SymbolDigitStimulus,
    type SymbolDigitSubstitutionTrial
} from "../src/lib/tasks/symbolDigitSubstitutionLogic"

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

// The plan of symbol_digit_substitution.tsx before v0.25.0, word for word
// (with the random source passed in): a run without practice must deal exactly this.
const LEGACY_SYMBOL_MAP = [
    { symbol: "@", digit: 1 },
    { symbol: "#", digit: 2 },
    { symbol: "%", digit: 3 },
    { symbol: "&", digit: 4 }
]
function legacyPlan(trialsCount: number, random: () => number) {
    return shuffle(Array.from({ length: trialsCount }, (_, index) => LEGACY_SYMBOL_MAP[index % LEGACY_SYMBOL_MAP.length]), random)
}

const withoutPracticeFlag = (stimuli: SymbolDigitStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: SymbolDigitStimulus, index: number, rtMs: number, correct = true): SymbolDigitSubstitutionTrial {
    return {
        trialIndex: index,
        ...(stimulus.isPractice ? { isPractice: true } : {}),
        symbol: stimulus.symbol,
        correctDigit: stimulus.digit,
        response: correct ? stimulus.digit : (stimulus.digit % 4) + 1,
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("symbol digit substitution: the code table is the one of the runner before v0.25.0", () => {
    assert.deepEqual(SYMBOL_MAP, LEGACY_SYMBOL_MAP)
})

test("symbol digit substitution: without practice the plan is the plan of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 9, 28, 30, 120]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildSymbolDigitTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyPlan(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("symbol digit substitution: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildSymbolDigitTrialPlan(28, practice, seededRng(seed))
            assert.equal(plan.length, practice + 28)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildSymbolDigitTrialPlan(28, 0, seededRng(seed)))
        }
    }
})

test("symbol digit substitution: four practice trials show every symbol once, with the table's digit", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildSymbolDigitTrialPlan(28, 4, seededRng(seed)).slice(0, 4)
        assert.deepEqual(practice.map((stimulus) => stimulus.symbol).sort(), ["#", "%", "&", "@"])
        for (const stimulus of practice) assert.equal(SYMBOL_MAP.find((entry) => entry.symbol === stimulus.symbol)?.digit, stimulus.digit)
    }
    assert.ok(buildSymbolDigitDeck(6, true, seededRng(3)).every((stimulus) => stimulus.isPractice))
})

test("symbol digit substitution: practice trials never change the summary", () => {
    const plan = buildSymbolDigitTrialPlan(28, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, 700 + index * 10))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials that would pull every number: slow, wrong, timed out or too fast
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, rtMs: index % 2 === 0 ? 2400 : 50, correct: index % 4 === 0, timeout: index === 2, suspectRT: index % 2 !== 0 }))
    const summary = computeSymbolDigitSubstitutionSummary(mainOnly)
    assert.deepEqual(computeSymbolDigitSubstitutionSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.correctCount, 28)
    assert.equal(summary.accuracy, 100)
    // the halves are the main trials' halves: 14 + 14 correct answers
    assert.equal(summary.earlyRt, Math.round((700 + 8 * 10 + 700 + 21 * 10) / 2))
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as SymbolDigitSubstitutionTrial)
    assert.deepEqual(computeSymbolDigitSubstitutionSummary(legacy), summary)
    assert.ok(mainOnly.every((trial) => !("isPractice" in trial)))
})

test("symbol digit substitution: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const task = taskDefinitions.symbol_digit_substitution
    assert.equal(task.defaultConfig.practiceTrials, 4)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.configFields[task.configFields.length - 1].key, "practiceTrials")
    assert.equal(task.validateConfig({ trialsCount: 28, timeoutMs: 2500 }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ trialsCount: 28, timeoutMs: 2500, practiceTrials: 5.4 })), { trialsCount: 28, timeoutMs: 2500, practiceTrials: 5 })
    // not a landscape task: no pause on rotation (it is never covered)
    assert.equal(task.landscapeRequired, false)
    assert.notEqual(task.keepMountedWhenRotated, true)
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/symbol_digit_substitution.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 4\)/)
})

test("symbol digit substitution: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 28, timeoutMs: 2500 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("symbol_digit_substitution", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("symbol_digit_substitution", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 28 x (250 ms + 850 ms), 27 x 200 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 37200)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 83400)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 37200 + 4 * (250 + 850) + 4 * 600 + 3 * 200 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 83400 + 4 * (250 + 2500) + 4 * 1500 + 3 * 200 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
