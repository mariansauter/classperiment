import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildMotionPracticeDeck,
    buildMotionTrialPlan,
    computeMotionSummary,
    MOTION_COHERENCES,
    type MotionStimulus,
    type MotionTrial
} from "../src/lib/tasks/motionDecisionLogic"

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

// The deck of motion_decision.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsPerCoherence: number, random: () => number) {
    const generated: Array<{ coherence: number, direction: string }> = []
    const coherences: (0.05 | 0.15 | 0.30)[] = [0.05, 0.15, 0.30]
    const directions: ("left" | "right")[] = ["left", "right"]
    for (let rep = 0; rep < trialsPerCoherence; rep++) {
        for (const coherence of coherences) {
            for (const direction of directions) {
                generated.push({ coherence, direction })
            }
        }
    }
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

const withoutPracticeFlag = (stimuli: MotionStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: MotionStimulus, index: number, correct: boolean, rtMs = 900): MotionTrial {
    const other = stimulus.direction === "left" ? "right" : "left"
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        coherence: stimulus.coherence,
        direction: stimulus.direction,
        response: correct ? stimulus.direction : other,
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("motion_decision: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const reps of [1, 3, 10]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildMotionTrialPlan(reps, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(reps, seededRng(seed)), `${reps} reps, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("motion_decision: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildMotionTrialPlan(10, practice, seededRng(seed))
            assert.equal(plan.length, practice + 60)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            // the scored block is drawn first: same random numbers, same deck
            assert.deepEqual(plan.slice(practice), buildMotionTrialPlan(10, 0, seededRng(seed)))
        }
    }
})

test("motion_decision: practice trials use the easiest coherence of the set, both directions", () => {
    assert.equal(Math.max(...MOTION_COHERENCES), 0.30)
    for (const seed of [11, 12, 13]) {
        const practice = buildMotionPracticeDeck(4, seededRng(seed))
        assert.ok(practice.every((stimulus) => stimulus.coherence === 0.30 && stimulus.isPractice))
        assert.equal(practice.filter((stimulus) => stimulus.direction === "left").length, 2)
    }
    assert.equal(buildMotionPracticeDeck(0).length, 0)
})

test("motion_decision: practice trials never change the summary", () => {
    const plan = buildMotionTrialPlan(10, 8, seededRng(21))
    // main: wrong on half of the 5 % trials, right otherwise
    let lowSeen = 0
    const trials = plan.map((stimulus, index) => {
        if (!stimulus.isPractice && stimulus.coherence === 0.05) {
            lowSeen += 1
            return trialFrom(stimulus, index, lowSeen % 2 === 0)
        }
        return trialFrom(stimulus, index, true)
    })
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials (all at 30 %) that would pull acc30, rt30 and the warnings
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, correct: false, rtMs: 3900, suspectRT: index % 2 === 0, timeout: index % 2 === 1 }))
    const summary = computeMotionSummary(mainOnly)
    assert.deepEqual(computeMotionSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.acc5, 50)
    assert.equal(summary.acc30, 100)
    assert.equal(summary.suspectWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as MotionTrial)
    assert.deepEqual(computeMotionSummary(legacy), summary)
})

test("motion_decision: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const task = taskDefinitions.motion_decision
    assert.equal(task.defaultConfig.practiceTrials, 4)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.validateConfig({ trialsPerCoherence: 10, timeoutMs: 4000 }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ trialsPerCoherence: 10, timeoutMs: 4000, practiceTrials: 5.4 })), { trialsPerCoherence: 10, timeoutMs: 4000, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 runs without practice; the
    // dot animation is gated by the pause
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/motion_decision.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /\/\/ Canvas RDK rendering\r?\n\s+useEffect\(\(\) => \{\r?\n\s+\/\/ covered: no animation \(the cleanup cancels the frame loop\)\r?\n\s+if \(paused\) return/)
    assert.match(runner, /\}, \[phase, paused, currentTrialIdx, stimuli\]\)/)
    assert.equal(task.keepMountedWhenRotated, true)
})

test("motion_decision: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsPerCoherence: 10, timeoutMs: 4000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("motion_decision", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("motion_decision", config, "limit") as number
    // without practice: the model of before v0.25.0
    assert.equal(typical({ ...base, practiceTrials: 0 }), 115600)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 295600)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 115600 + 4 * (500 + 1000) + 4 * 600 + 3 * 400 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 295600 + 4 * (500 + 4000) + 4 * 1500 + 3 * 400 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
