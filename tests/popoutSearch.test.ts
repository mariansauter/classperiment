import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shuffle } from "../src/lib/tasks/taskMath"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildPopoutPracticeDeck,
    buildPopoutTrialPlan,
    computePopoutSummary,
    type PopoutStimulus,
    type PopoutTrial
} from "../src/lib/tasks/popoutSearchLogic"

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

// The deck of popout_search.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must deal exactly this.
function legacyDeck(repsPerCondition: number, random: () => number) {
    const SEARCH_NUM_POSITIONS = 36
    const conditions: ("popout" | "hard")[] = ["popout", "hard"]
    const setSizes: (6 | 12 | 18)[] = [6, 12, 18]
    const presences: boolean[] = [true, false]
    const block: Array<{ condition: string, setSize: number, targetPresent: boolean, shapes: Array<{ id: number, type: string, pos: number }> }> = []
    for (let rep = 0; rep < repsPerCondition; rep++) {
        for (const condition of conditions) {
            for (const setSize of setSizes) {
                for (const targetPresent of presences) {
                    const positions = []
                    for (let i = 0; i < SEARCH_NUM_POSITIONS; i++) positions.push(i)
                    for (let i = positions.length - 1; i > 0; i--) {
                        const j = Math.floor(random() * (i + 1));
                        [positions[i], positions[j]] = [positions[j], positions[i]]
                    }
                    const shapes: Array<{ id: number, type: string, pos: number }> = []
                    let currentShapeIdx = 0
                    if (targetPresent) {
                        shapes.push({ id: currentShapeIdx++, type: "target", pos: positions.pop()! })
                    }
                    const numDistractors = targetPresent ? setSize - 1 : setSize
                    const distractorTypes: ("distractor1" | "distractor2")[] = []
                    for (let i = 0; i < numDistractors; i++) {
                        distractorTypes.push(condition === "hard" && i % 2 === 1 ? "distractor2" : "distractor1")
                    }
                    for (const type of shuffle(distractorTypes, random)) {
                        shapes.push({ id: currentShapeIdx++, type, pos: positions.pop()! })
                    }
                    block.push({ condition, setSize, targetPresent, shapes })
                }
            }
        }
    }
    for (let i = block.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [block[i], block[j]] = [block[j], block[i]]
    }
    return block
}

const withoutPracticeFlag = (stimuli: PopoutStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: PopoutStimulus, index: number, rtMs: number, correct = true): PopoutTrial {
    const right = stimulus.targetPresent ? "present" : "absent"
    const wrong = stimulus.targetPresent ? "absent" : "present"
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        condition: stimulus.condition,
        setSize: stimulus.setSize,
        targetPresent: stimulus.targetPresent,
        response: correct ? right : wrong,
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("popout_search: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const reps of [1, 2, 5]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildPopoutTrialPlan(reps, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(reps, seededRng(seed)), `${reps} reps, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("popout_search: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildPopoutTrialPlan(2, practice, seededRng(seed))
            assert.equal(plan.length, practice + 24)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            // the scored block is drawn first: same random numbers, same deck
            assert.deepEqual(plan.slice(practice), buildPopoutTrialPlan(2, 0, seededRng(seed)))
        }
    }
})

test("popout_search: four practice displays show both searches with and without the target, built like scored displays", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildPopoutPracticeDeck(4, seededRng(seed))
        const cells = new Set(practice.map((stimulus) => `${stimulus.condition}-${stimulus.targetPresent}`))
        assert.deepEqual([...cells].sort(), ["hard-false", "hard-true", "popout-false", "popout-true"])
        for (const stimulus of practice) {
            assert.equal(stimulus.shapes.length, stimulus.setSize)
            assert.equal(stimulus.shapes.filter((shape) => shape.type === "target").length, stimulus.targetPresent ? 1 : 0)
            assert.equal(new Set(stimulus.shapes.map((shape) => shape.pos)).size, stimulus.setSize)
            if (stimulus.condition === "popout") assert.ok(!stimulus.shapes.some((shape) => shape.type === "distractor2"))
        }
    }
    assert.equal(buildPopoutPracticeDeck(0).length, 0)
})

test("popout_search: practice trials never change the summary", () => {
    const plan = buildPopoutTrialPlan(2, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, (stimulus.condition === "popout" ? 500 : 700) + stimulus.setSize * (stimulus.condition === "popout" ? 1 : 20)))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials that would pull every number: slow, wrong, too fast or timed out
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, rtMs: 3900, correct: false, suspectRT: index % 2 === 0, timeout: index % 2 === 1 }))
    const summary = computePopoutSummary(mainOnly)
    assert.deepEqual(computePopoutSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.slopePopout, 1)
    assert.equal(summary.slopeHard, 20)
    assert.equal(summary.errRate, "0.0")
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as PopoutTrial)
    assert.deepEqual(computePopoutSummary(legacy), summary)
})

test("popout_search: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const task = taskDefinitions.popout_search
    assert.equal(task.defaultConfig.practiceTrials, 4)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.validateConfig({ repsPerCondition: 2, timeoutMs: 4000 }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ repsPerCondition: 2, timeoutMs: 4000, practiceTrials: 5.4 })), { repsPerCondition: 2, timeoutMs: 4000, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs without practice
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/popout_search.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.equal(task.keepMountedWhenRotated, true)
})

test("popout_search: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { repsPerCondition: 2, timeoutMs: 4000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("popout_search", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("popout_search", config, "limit") as number
    // without practice: the model of before v0.25.0 (2 s get-ready, 24 x (500 ms + 1000 ms), 23 x 300 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 44900)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 116900)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 44900 + 4 * (500 + 1000) + 4 * 600 + 3 * 300 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 116900 + 4 * (500 + 4000) + 4 * 1500 + 3 * 300 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
