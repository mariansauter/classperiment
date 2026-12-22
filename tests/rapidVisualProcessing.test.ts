import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildRapidVisualProcessingTrialPlan,
    computeRapidVisualProcessingSummary,
    hasImmediateRepeat,
    includesTargetSequence,
    type RapidVisualProcessingStimulus,
    type RapidVisualProcessingTrial
} from "../src/lib/tasks/rapidVisualProcessingLogic"

// v0.25.0: rapid visual processing gets a practice block (default 2 streams,
// 0 to 8) with feedback; the scored deck, the scoring of main trials (apart
// from the d′ correction of 1.1, tests/dPrimeCorrection.test.ts) and the
// timing stay.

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

// The deck of rapid_visual_processing.tsx before v0.25.0, word for word
// (with the random source passed in): a run without practice must deal
// exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    const TARGET_SEQUENCE = [2, 4, 6]
    const STREAM_LENGTH = 5
    const includesTarget = (digits: number[]) => {
        for (let index = 0; index <= digits.length - 3; index++) {
            if (digits[index] === TARGET_SEQUENCE[0] && digits[index + 1] === TARGET_SEQUENCE[1] && digits[index + 2] === TARGET_SEQUENCE[2]) return true
        }
        return false
    }
    const repeat = (digits: number[]) => {
        for (let index = 1; index < digits.length; index++) if (digits[index] === digits[index - 1]) return true
        return false
    }
    const buildNonTargetDigits = (length: number) => {
        while (true) {
            const digits = Array.from({ length }, () => 1 + Math.floor(random() * 9))
            if (!includesTarget(digits) && !repeat(digits)) return digits
        }
    }
    const buildTargetDigits = (length: number) => {
        while (true) {
            const digits = buildNonTargetDigits(length)
            const startIndex = Math.floor(random() * (length - TARGET_SEQUENCE.length + 1))
            digits.splice(startIndex, TARGET_SEQUENCE.length, ...TARGET_SEQUENCE)
            if (!repeat(digits)) return digits
        }
    }
    const cells = Array.from({ length: trialsCount }, (_, index) => {
        const isTarget = index % 2 === 0
        const digits = isTarget ? buildTargetDigits(STREAM_LENGTH) : buildNonTargetDigits(STREAM_LENGTH)
        return { digits, isTarget }
    })
    return shuffle(cells, random)
}

const withoutPracticeFlag = (stimuli: RapidVisualProcessingStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: RapidVisualProcessingStimulus, index: number, response: "present" | "absent" | null, rtMs = 600): RapidVisualProcessingTrial {
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        digits: stimulus.digits,
        isTarget: stimulus.isTarget,
        response,
        correct: response !== null && (response === "present") === stimulus.isTarget,
        rtMs,
        timeout: response === null,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("rapid visual processing: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 24, 25, 80]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildRapidVisualProcessingTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("rapid visual processing: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildRapidVisualProcessingTrialPlan(24, practice, seededRng(seed))
            assert.equal(plan.length, practice + 24)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildRapidVisualProcessingTrialPlan(24, 0, seededRng(seed)))
        }
    }
})

test("rapid visual processing: practice streams follow the rules of the scored ones, two give one with 2-4-6 and one without", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildRapidVisualProcessingTrialPlan(24, 2, seededRng(seed)).slice(0, 2)
        assert.deepEqual(practice.map((stimulus) => stimulus.isTarget).sort(), [false, true])
        for (const stimulus of buildRapidVisualProcessingTrialPlan(24, 8, seededRng(seed)).slice(0, 8)) {
            assert.equal(stimulus.digits.length, 5)
            assert.equal(includesTargetSequence(stimulus.digits), stimulus.isTarget)
            assert.equal(hasImmediateRepeat(stimulus.digits), false)
        }
    }
})

test("rapid visual processing: practice trials never change the summary", () => {
    const plan = buildRapidVisualProcessingTrialPlan(24, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, index % 4 === 0 ? (stimulus.isTarget ? "absent" : "present") : (stimulus.isTarget ? "present" : "absent")))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, response: index === 0 ? null : "present" as const, timeout: index === 0, suspectRT: index === 1, rtMs: 90, correct: false }))
    const summary = computeRapidVisualProcessingSummary(mainOnly)
    assert.deepEqual(computeRapidVisualProcessingSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as RapidVisualProcessingTrial)
    assert.deepEqual(computeRapidVisualProcessingSummary(legacy), summary)
})

test("rapid visual processing: practice settings are clamped, a missing value gets the default of 2", () => {
    const definition = taskDefinitions.rapid_visual_processing
    assert.equal(definition.defaultConfig.practiceTrials, 2)
    assert.ok(definition.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(definition.configFields[definition.configFields.length - 1].key, "practiceTrials")
    assert.equal(definition.validateConfig({ trialsCount: 24, streamRateMs: 220, timeoutMs: 1500 }).practiceTrials, 2)
    assert.equal(definition.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ practiceTrials: "abc" }).practiceTrials, 2)
    assert.equal(definition.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(
        clampConfigToFields(definition, definition.validateConfig({ trialsCount: 24, streamRateMs: 220, timeoutMs: 1500, practiceTrials: 3.4 })),
        { trialsCount: 24, streamRateMs: 220, timeoutMs: 1500, practiceTrials: 3 }
    )
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/rapid_visual_processing.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 2\)/)
    assert.equal(definition.keepMountedWhenRotated, true)
})

test("rapid visual processing: the duration counts practice streams, their feedback and the practice-end button", () => {
    const base = { trialsCount: 24, streamRateMs: 220, timeoutMs: 1500 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("rapid_visual_processing", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("rapid_visual_processing", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 24 x (300 + 5 x 220 + 600 ms), 23 x 300 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 55900)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 77500)
    assert.equal(typical({ ...base, practiceTrials: 2 }), 55900 + 2 * (300 + 1100 + 600) + 2 * 600 + 1 * 300 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 2 }), 77500 + 2 * (300 + 1100 + 1500) + 2 * 1500 + 1 * 300 + 3000)
    assert.equal(typical({ ...base, practiceTrials: 8 }), 55900 + 8 * (300 + 1100 + 600) + 8 * 600 + 7 * 300 + 3000)
})
