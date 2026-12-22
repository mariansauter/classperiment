import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildDondersTrialPlan,
    computeDondersSummary,
    type DondersPlanItem,
    type DondersTrial
} from "../src/lib/tasks/dondersLogic"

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

// The plan of donders_response_types.tsx before v0.25.0, word for word (with
// the random source passed in): a run without practice must deal exactly this.
function legacyPlan(config: { simpleTrials: number; goNoGoTrials: number; choiceTrials: number }, random: () => number) {
    const simple = Array.from({ length: config.simpleTrials }, () => ({
        condition: "simple" as const,
        stimulus: "go" as const
    }))
    const goNoGoBase = Array.from({ length: config.goNoGoTrials }, (_, index) => ({
        condition: "go_nogo" as const,
        stimulus: index % 2 === 0 ? "nogo" as const : "go" as const
    }))
    const choiceBase = Array.from({ length: config.choiceTrials }, (_, index) => ({
        condition: "choice" as const,
        stimulus: index % 2 === 0 ? "left" as const : "right" as const
    }))
    return [...simple, ...shuffle(goNoGoBase, random), ...shuffle(choiceBase, random)]
}

const DEFAULT_COUNTS = { simpleTrials: 10, goNoGoTrials: 16, choiceTrials: 16 }
const withoutPracticeFlag = (plan: DondersPlanItem[]) => plan.map(({ isPractice: _isPractice, ...rest }) => rest)

// a correct answer for every item: go for simple and go, nothing for no-go, the arrow's side for choice
function trialFrom(item: DondersPlanItem, index: number, rtMs: number): DondersTrial {
    const withheld = item.stimulus === "nogo"
    return {
        trialIndex: index,
        isPractice: item.isPractice,
        condition: item.condition,
        stimulus: item.stimulus,
        response: withheld ? null : item.condition === "choice" ? (item.stimulus as "left" | "right") : "go",
        correct: true,
        rtMs: withheld ? 1400 : rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("donders: without practice the plan is the plan of the runner before v0.25.0", () => {
    const configs = [DEFAULT_COUNTS, { simpleTrials: 4, goNoGoTrials: 8, choiceTrials: 8 }, { simpleTrials: 80, goNoGoTrials: 120, choiceTrials: 120 }, { simpleTrials: 5, goNoGoTrials: 9, choiceTrials: 11 }]
    for (const config of configs) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildDondersTrialPlan(config, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyPlan(config, seededRng(seed)), `${JSON.stringify(config)}, seed ${seed}`)
            assert.ok(plan.every((item) => item.isPractice === false))
        }
    }
})

test("donders: each block opens with its own practice round, the scored blocks stay as without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildDondersTrialPlan(DEFAULT_COUNTS, practice, seededRng(seed))
            assert.equal(plan.length, 42 + 3 * practice)
            assert.deepEqual(plan.filter((item) => !item.isPractice), buildDondersTrialPlan(DEFAULT_COUNTS, 0, seededRng(seed)))
            let offset = 0
            for (const [condition, count] of [["simple", 10], ["go_nogo", 16], ["choice", 16]] as const) {
                const round = plan.slice(offset, offset + practice)
                const scored = plan.slice(offset + practice, offset + practice + count)
                assert.ok(round.every((item) => item.isPractice && item.condition === condition), `${condition} practice`)
                assert.ok(scored.every((item) => !item.isPractice && item.condition === condition), `${condition} scored`)
                offset += practice + count
            }
        }
    }
})

test("donders: two practice trials per block show the block's stimuli (go and no-go, both arrows)", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildDondersTrialPlan(DEFAULT_COUNTS, 2, seededRng(seed)).filter((item) => item.isPractice)
        assert.deepEqual(practice.filter((item) => item.condition === "simple").map((item) => item.stimulus), ["go", "go"])
        assert.deepEqual(practice.filter((item) => item.condition === "go_nogo").map((item) => item.stimulus).sort(), ["go", "nogo"])
        assert.deepEqual(practice.filter((item) => item.condition === "choice").map((item) => item.stimulus).sort(), ["left", "right"])
    }
})

test("donders: practice trials never change the summary", () => {
    const plan = buildDondersTrialPlan(DEFAULT_COUNTS, 8, seededRng(21))
    const rtFor = { simple: 260, go_nogo: 380, choice: 430 } as const
    const trials = plan.map((item, index) => trialFrom(item, index, rtFor[item.condition]))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice that would pull every number: wrong, slow, too fast, missed
    const noisy = trials.map((trial) => trial.isPractice ? { ...trial, rtMs: 100, correct: false, timeout: true, suspectRT: true } : trial)
    const summary = computeDondersSummary(mainOnly)
    assert.deepEqual(computeDondersSummary(noisy), summary)
    assert.equal(summary.goNoGoCost, 120)
    assert.equal(summary.choiceCost, 170)
    assert.equal(summary.noGoAccuracy, 100)
    assert.equal(summary.suspectWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as DondersTrial)
    assert.deepEqual(computeDondersSummary(legacy), summary)
})

test("donders: practice per block, default 2, clamped like the other practice tasks, its own description", () => {
    const definition = taskDefinitions.donders_response_types
    assert.equal(definition.defaultConfig.practiceTrials, 2)
    const field = definition.configFields[definition.configFields.length - 1]
    assert.equal(field.key, "practiceTrials")
    assert.equal(field.min, PRACTICE_CONFIG_FIELD.min)
    assert.equal(field.max, PRACTICE_CONFIG_FIELD.max)
    assert.match(field.description ?? "", /before each of the three blocks/)
    const base = { simpleTrials: 10, goNoGoTrials: 16, choiceTrials: 16, timeoutMs: 1400 }
    assert.equal(definition.validateConfig(base).practiceTrials, 2)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: "abc" }).practiceTrials, 2)
    assert.equal(definition.validateConfig({ ...base, practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(definition, definition.validateConfig({ ...base, practiceTrials: 3.4 })), { ...base, practiceTrials: 3 })
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/donders_response_types.tsx"), "utf8")
    assert.match(runner, /const practicePerBlock = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 2\)/)
    // Space and Enter answer: the practice-end button arms late
    assert.match(runner, /<PracticeTransition\s+armDelayMs=\{600\}/)
})

test("donders: a turned phone restarts only the fixation and the stimulus, and keeps the trial's foreperiod", () => {
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/donders_response_types.tsx"), "utf8")
    // the get-ready screen, the block cue and the ITI hold: they lead to the
    // block cue or draw the next foreperiod, which a jump to FIXATION skips
    assert.match(runner, /const RESTART_PHASES: readonly RunnerPhase\[\] = \["FIXATION", "STIMULUS"\]/)
    // the restart goes to FIXATION without drawing a new foreperiod
    assert.match(runner, /useCoverPause\(phase, RESTART_PHASES, \(\) => setPhase\("FIXATION"\)\)/)
})

test("donders: the duration counts each block's practice round, its feedback and its practice-end button", () => {
    const base = { ...DEFAULT_COUNTS, timeoutMs: 1400 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("donders_response_types", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("donders_response_types", config, "limit") as number
    // without practice: the model of before v0.25.0
    assert.equal(typical({ ...base, practiceTrials: 0 }), 74420)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 109300)
    // 2 per block: 2 simple (280 ms), go/no-go 1 go (400 ms) + 1 no-go (the full 1400 ms), 2 choice (420 ms);
    // each with an 800 ms foreperiod and its feedback (600 ms; in "limit" 1500 ms, the withheld no-go stays
    // correct); 6 more gaps of which three are the practice-end buttons
    const extraTypical = 6 * 800 + 2 * 280 + 400 + 1400 + 2 * 420 + 6 * 600 + (6 - 3) * 300 + 3 * 3000
    assert.equal(typical({ ...base, practiceTrials: 2 }), 74420 + extraTypical)
    const extraLimit = 6 * 800 + 6 * 1400 + 5 * 1500 + 600 + (6 - 3) * 300 + 3 * 3000
    assert.equal(limit({ ...base, practiceTrials: 2 }), 109300 + extraLimit)
})
