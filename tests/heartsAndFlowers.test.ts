import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildHeartsAndFlowersTrialPlan,
    computeHeartsAndFlowersSummary,
    type HeartsAndFlowersPlanItem,
    type HeartsAndFlowersTrial
} from "../src/lib/tasks/heartsAndFlowersLogic"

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

// The plan of hearts_and_flowers.tsx before v0.25.0, word for word (with the
// random source passed in for Math.random): a run without practice must deal
// exactly this.
function legacyPlan(config: { congruentTrials: number; incongruentTrials: number; mixedTrials: number }, random: () => number) {
    const congruent = Array.from({ length: config.congruentTrials }, (_, index) => ({
        block: "congruent" as const,
        stimulus: "heart" as const,
        position: index % 2 === 0 ? "left" as const : "right" as const
    }))
    const incongruent = Array.from({ length: config.incongruentTrials }, (_, index) => ({
        block: "incongruent" as const,
        stimulus: "flower" as const,
        position: index % 2 === 0 ? "left" as const : "right" as const
    }))
    const mixed = shuffle(Array.from({ length: config.mixedTrials }, (_, index) => ({
        block: "mixed" as const,
        stimulus: index % 2 === 0 ? "heart" as const : "flower" as const,
        position: random() > 0.5 ? "left" as const : "right" as const
    })), random)
    return [...shuffle(congruent, random), ...shuffle(incongruent, random), ...mixed].map((trial) => ({
        ...trial,
        correctResponse: trial.stimulus === "heart"
            ? trial.position
            : (trial.position === "left" ? "right" as const : "left" as const)
    }))
}

const DEFAULT_COUNTS = { congruentTrials: 12, incongruentTrials: 12, mixedTrials: 16 }
const withoutPracticeFlag = (plan: HeartsAndFlowersPlanItem[]) => plan.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(item: HeartsAndFlowersPlanItem, index: number, rtMs: number, correct = true): HeartsAndFlowersTrial {
    const other = item.correctResponse === "left" ? "right" : "left"
    return {
        trialIndex: index,
        isPractice: item.isPractice,
        block: item.block,
        stimulus: item.stimulus,
        position: item.position,
        correctResponse: item.correctResponse,
        response: correct ? item.correctResponse : other,
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("hearts and flowers: without practice the plan is the plan of the runner before v0.25.0", () => {
    const configs = [DEFAULT_COUNTS, { congruentTrials: 4, incongruentTrials: 6, mixedTrials: 4 }, { congruentTrials: 80, incongruentTrials: 80, mixedTrials: 120 }, { congruentTrials: 5, incongruentTrials: 7, mixedTrials: 9 }]
    for (const config of configs) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildHeartsAndFlowersTrialPlan(config, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyPlan(config, seededRng(seed)), `${JSON.stringify(config)}, seed ${seed}`)
            assert.ok(plan.every((item) => item.isPractice === false))
        }
    }
})

test("hearts and flowers: each block opens with its own practice round, the scored blocks stay as without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildHeartsAndFlowersTrialPlan(DEFAULT_COUNTS, practice, seededRng(seed))
            assert.equal(plan.length, 40 + 3 * practice)
            // the scored trials, in order, are the plan without practice
            assert.deepEqual(plan.filter((item) => !item.isPractice), buildHeartsAndFlowersTrialPlan(DEFAULT_COUNTS, 0, seededRng(seed)))
            // block by block: practice first (from the block's own rule), then the scored trials
            let offset = 0
            for (const [block, count] of [["congruent", 12], ["incongruent", 12], ["mixed", 16]] as const) {
                const round = plan.slice(offset, offset + practice)
                const scored = plan.slice(offset + practice, offset + practice + count)
                assert.ok(round.every((item) => item.isPractice && item.block === block), `${block} practice`)
                assert.ok(scored.every((item) => !item.isPractice && item.block === block), `${block} scored`)
                offset += practice + count
            }
        }
    }
})

test("hearts and flowers: two practice trials per block show both sides, and both stimuli in the mixed block", () => {
    for (const seed of [11, 12, 13, 14]) {
        const plan = buildHeartsAndFlowersTrialPlan(DEFAULT_COUNTS, 2, seededRng(seed))
        const practice = plan.filter((item) => item.isPractice)
        const hearts = practice.filter((item) => item.block === "congruent")
        const flowers = practice.filter((item) => item.block === "incongruent")
        const mixed = practice.filter((item) => item.block === "mixed")
        assert.deepEqual(hearts.map((item) => item.position).sort(), ["left", "right"])
        assert.ok(hearts.every((item) => item.stimulus === "heart" && item.correctResponse === item.position))
        assert.deepEqual(flowers.map((item) => item.position).sort(), ["left", "right"])
        assert.ok(flowers.every((item) => item.stimulus === "flower" && item.correctResponse !== item.position))
        assert.deepEqual(mixed.map((item) => item.stimulus).sort(), ["flower", "heart"])
    }
})

test("hearts and flowers: practice trials never change the summary", () => {
    const plan = buildHeartsAndFlowersTrialPlan(DEFAULT_COUNTS, 8, seededRng(21))
    const rtFor = { congruent: 420, incongruent: 480, mixed: 560 } as const
    const trials = plan.map((item, index) => trialFrom(item, index, rtFor[item.block]))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisy = trials.map((trial) => trial.isPractice ? { ...trial, rtMs: 1700, correct: false, timeout: true, suspectRT: true } : trial)
    const summary = computeHeartsAndFlowersSummary(mainOnly)
    assert.deepEqual(computeHeartsAndFlowersSummary(noisy), summary)
    assert.equal(summary.mixedCost, 140)
    assert.equal(summary.incongruentCost, 60)
    assert.equal(summary.mixedAcc, 100)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as HeartsAndFlowersTrial)
    assert.deepEqual(computeHeartsAndFlowersSummary(legacy), summary)
})

test("hearts and flowers: practice per block, default 2, clamped like the other practice tasks, its own description", () => {
    const definition = taskDefinitions.hearts_and_flowers
    assert.equal(definition.defaultConfig.practiceTrials, 2)
    const field = definition.configFields[definition.configFields.length - 1]
    assert.equal(field.key, "practiceTrials")
    assert.equal(field.min, PRACTICE_CONFIG_FIELD.min)
    assert.equal(field.max, PRACTICE_CONFIG_FIELD.max)
    assert.equal(field.step, PRACTICE_CONFIG_FIELD.step)
    assert.match(field.description ?? "", /before each of the three blocks/)
    const base = { congruentTrials: 12, incongruentTrials: 12, mixedTrials: 16, timeoutMs: 1800 }
    assert.equal(definition.validateConfig(base).practiceTrials, 2)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: "abc" }).practiceTrials, 2)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(definition, definition.validateConfig({ ...base, practiceTrials: 3.4 })), { ...base, practiceTrials: 3 })
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/hearts_and_flowers.tsx"), "utf8")
    assert.match(runner, /const practicePerBlock = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 2\)/)
})

test("hearts and flowers: the duration counts each block's practice round, its feedback and its practice-end button", () => {
    const base = { ...DEFAULT_COUNTS, timeoutMs: 1800 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("hearts_and_flowers", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("hearts_and_flowers", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 3 cues of 1.2 s, 40 x (300 + 500 ms), 39 x 250 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 46350)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 98350)
    // 2 per block: 6 more trials, 6 feedbacks, 6 more gaps of which three
    // are the practice-end buttons instead of pauses
    assert.equal(typical({ ...base, practiceTrials: 2 }), 46350 + 6 * (300 + 500) + 6 * 600 + (6 - 3) * 250 + 3 * 3000)
    assert.equal(limit({ ...base, practiceTrials: 2 }), 98350 + 6 * (300 + 1800) + 6 * 1500 + (6 - 3) * 250 + 3 * 3000)
    assert.equal(typical({ ...base, practiceTrials: 8 }), 46350 + 24 * (300 + 500) + 24 * 600 + (24 - 3) * 250 + 3 * 3000)
})
