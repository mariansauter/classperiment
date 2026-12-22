import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildSignalDetectionPracticeDeck,
    buildSignalDetectionTrialPlan,
    computeSignalSummary,
    type SignalStimulus,
    type SignalTrial
} from "../src/lib/tasks/signalDetectionLogic"

// v0.25.0: signal detection gets a practice block (default 4, 0 to 8) with
// feedback; the scored deck, the scoring of main trials (apart from the d′
// correction of 1.1, tests/dPrimeCorrection.test.ts) and the timing stay.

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

// The deck of signal_detection.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number): boolean[] {
    const generated: boolean[] = []
    for (let i = 0; i < trialsCount; i++) {
        generated.push(random() > 0.5) // true = signal present
    }
    return generated
}

function trialFrom(stimulus: SignalStimulus, index: number, response: "signal" | "noise" | null, rtMs = 600): SignalTrial {
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        signalPresent: stimulus.signalPresent,
        response,
        correct: response !== null && (response === "signal") === stimulus.signalPresent,
        rtMs,
        timeout: response === null,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("signal detection: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [10, 50, 55, 240]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildSignalDetectionTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(plan.map((stimulus) => stimulus.signalPresent), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("signal detection: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildSignalDetectionTrialPlan(50, practice, seededRng(seed))
            assert.equal(plan.length, practice + 50)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildSignalDetectionTrialPlan(50, 0, seededRng(seed)))
        }
    }
})

test("signal detection: the practice block shows the target and plain noise, half and half", () => {
    for (const seed of [11, 12, 13, 14, 15, 16]) {
        for (const count of [2, 4, 6, 8]) {
            const practice = buildSignalDetectionPracticeDeck(count, seededRng(seed))
            assert.equal(practice.filter((stimulus) => stimulus.signalPresent).length, count / 2, `${count}, seed ${seed}`)
            assert.ok(practice.every((stimulus) => stimulus.isPractice))
        }
        for (const count of [1, 3, 5, 7]) {
            const signals = buildSignalDetectionPracticeDeck(count, seededRng(seed)).filter((stimulus) => stimulus.signalPresent).length
            assert.ok(signals === Math.floor(count / 2) || signals === Math.ceil(count / 2), `${count}, seed ${seed}`)
        }
    }
})

test("signal detection: practice trials never change the summary", () => {
    const plan = buildSignalDetectionTrialPlan(50, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, index % 5 === 0 ? (stimulus.signalPresent ? "noise" : "signal") : (stimulus.signalPresent ? "signal" : "noise")))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials that would pull every number: all "signal", one timed out, one too fast
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, response: index === 0 ? null : "signal" as const, timeout: index === 0, suspectRT: index === 1, rtMs: 90 }))
    const summary = computeSignalSummary(mainOnly)
    assert.deepEqual(computeSignalSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as SignalTrial)
    assert.deepEqual(computeSignalSummary(legacy), summary)
})

test("signal detection: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const definition = taskDefinitions.signal_detection
    assert.equal(definition.defaultConfig.practiceTrials, 4)
    assert.ok(definition.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(definition.configFields[definition.configFields.length - 1].key, "practiceTrials")
    assert.equal(definition.validateConfig({ trialsCount: 50, timeoutMs: 2500, signalAmp: 40 }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(definition.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(
        clampConfigToFields(definition, definition.validateConfig({ trialsCount: 50, timeoutMs: 2500, signalAmp: 40, practiceTrials: 5.4 })),
        { trialsCount: 50, timeoutMs: 2500, signalAmp: 40, practiceTrials: 5 }
    )
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs without practice
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/signal_detection.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.equal(definition.keepMountedWhenRotated, true)
})

test("signal detection: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 50, timeoutMs: 2500, signalAmp: 40 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("signal_detection", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("signal_detection", config, "limit") as number
    // without practice: the model of before v0.25.0 (2 s get-ready, 50 x (500 ms + 800 ms), 49 x 400 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 86600)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 171600)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 86600 + 4 * (500 + 800) + 4 * 600 + 3 * 400 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 171600 + 4 * (500 + 2500) + 4 * 1500 + 3 * 400 + 3000)
    assert.equal(typical({ ...base, practiceTrials: 8 }), 86600 + 8 * (500 + 800) + 8 * 600 + 7 * 400 + 3000)
})
