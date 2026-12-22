import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildPsychomotorVigilanceTrialPlan,
    computePsychomotorVigilanceSummary,
    type PsychomotorVigilanceTrial
} from "../src/lib/tasks/psychomotorVigilanceLogic"

// v0.25.0: the PVT gets a practice block (default 2 trials, 0 to 8) without
// feedback (no answer is wrong); the scored foreperiods, the scoring of main
// trials and the timing stay.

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

// The foreperiods of psychomotor_vigilance.tsx before v0.25.0, word for word
// (with the random source passed in)
function legacyForeperiods(config: { trialsCount: number; minForeperiodMs: number; maxForeperiodMs: number }, random: () => number): number[] {
    return Array.from({ length: config.trialsCount }, () => (
        Math.round(config.minForeperiodMs + random() * (config.maxForeperiodMs - config.minForeperiodMs))
    ))
}

function trial(index: number, isPractice: boolean, foreperiodMs: number, rtMs: number, startMs: number, extra: Partial<PsychomotorVigilanceTrial> = {}): PsychomotorVigilanceTrial {
    return {
        trialIndex: index,
        isPractice,
        foreperiodMs,
        rtMs,
        timeout: false,
        suspectRT: rtMs < 100,
        lapse: rtMs >= 500,
        timestampIso: new Date(Date.UTC(2026, 10, 14, 10) + startMs + rtMs).toISOString(),
        ...extra
    }
}

test("PVT: without practice the plan has the foreperiods of the runner before v0.25.0", () => {
    for (const config of [{ trialsCount: 55, minForeperiodMs: 1000, maxForeperiodMs: 4000 }, { trialsCount: 4, minForeperiodMs: 500, maxForeperiodMs: 800 }]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildPsychomotorVigilanceTrialPlan(config.trialsCount, config.minForeperiodMs, config.maxForeperiodMs, 0, seededRng(seed))
            assert.deepEqual(plan.map((stimulus) => stimulus.foreperiodMs), legacyForeperiods(config, seededRng(seed)))
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("PVT: practice comes first, is tagged, has foreperiods in the range, and the scored ones stay the same", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildPsychomotorVigilanceTrialPlan(55, 1000, 4000, practice, seededRng(seed))
            assert.equal(plan.length, practice + 55)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice && stimulus.foreperiodMs >= 1000 && stimulus.foreperiodMs <= 4000))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildPsychomotorVigilanceTrialPlan(55, 1000, 4000, 0, seededRng(seed)))
        }
    }
})

test("PVT: practice trials never change the summary, the time-on-task slope included", () => {
    const main: PsychomotorVigilanceTrial[] = Array.from({ length: 30 }, (_, index) => trial(index + 2, false, index % 2 === 0 ? 1500 : 3500, 300 + index * 3 + (index % 2 === 0 ? 20 : 0), 20_000 + index * 4000))
    // two slow practice trials long before, a lapse and a too-fast press
    const practice = [trial(0, true, 2000, 900, 0), trial(1, true, 3000, 60, 5000)]
    const summary = computePsychomotorVigilanceSummary(main)
    assert.deepEqual(computePsychomotorVigilanceSummary([...practice, ...main]), summary)
    assert.equal(summary.lapseCount, 0)
    assert.ok(summary.timeOnTaskSlopeMsPerMin !== null && summary.timeOnTaskSlopeMsPerMin > 0)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = main.map(({ isPractice: _isPractice, ...rest }) => rest as PsychomotorVigilanceTrial)
    assert.deepEqual(computePsychomotorVigilanceSummary(legacy), summary)
})

test("PVT: practice settings are clamped, a missing value gets the default of 2", () => {
    const definition = taskDefinitions.psychomotor_vigilance
    assert.equal(definition.defaultConfig.practiceTrials, 2)
    assert.ok(definition.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(definition.configFields[definition.configFields.length - 1].key, "practiceTrials")
    assert.equal(definition.validateConfig({ trialsCount: 55, minForeperiodMs: 1000, maxForeperiodMs: 4000, timeoutMs: 2000 }).practiceTrials, 2)
    assert.equal(definition.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(definition.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(definition.validateConfig({ practiceTrials: "abc" }).practiceTrials, 2)
    assert.equal(definition.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(
        clampConfigToFields(definition, definition.validateConfig({ trialsCount: 55, minForeperiodMs: 1000, maxForeperiodMs: 4000, timeoutMs: 2000, practiceTrials: 1.4 })),
        { trialsCount: 55, minForeperiodMs: 1000, maxForeperiodMs: 4000, timeoutMs: 2000, practiceTrials: 1 }
    )
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/psychomotor_vigilance.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(config\?\.practiceTrials, 2\)/)
    // Space and Enter answer: the practice-end button waits before it takes a key
    assert.match(runner, /<PracticeTransition onContinue=\{\(\) => setPhase\("WAIT"\)\} armDelayMs=\{PRACTICE_TRANSITION_ARM_MS\} \/>/)
    assert.match(runner, /const PRACTICE_TRANSITION_ARM_MS = 600/)
    // no right or wrong here: no feedback after a practice trial
    assert.doesNotMatch(runner, /PracticeFeedback/)
    assert.equal(definition.keepMountedWhenRotated, true)
})

test("PVT: the duration counts practice trials and the practice-end button, no feedback", () => {
    const base = { trialsCount: 55, minForeperiodMs: 1000, maxForeperiodMs: 4000, timeoutMs: 2000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("psychomotor_vigilance", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("psychomotor_vigilance", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 55 x (2500 + 330 ms), 54 x 500 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 183650)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 275500)
    assert.equal(typical({ ...base, practiceTrials: 2 }), 183650 + 2 * (2500 + 330) + 1 * 500 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 2 }), 275500 + 2 * (2500 + 2000) + 1 * 500 + 3000)
    assert.equal(typical({ ...base, practiceTrials: 8 }), 183650 + 8 * (2500 + 330) + 7 * 500 + 3000)
})
