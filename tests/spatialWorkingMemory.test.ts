import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildCorsiDeck,
    buildCorsiTrialPlan,
    computeCorsiSummary,
    CORSI_LENGTHS,
    type CorsiStimulus,
    type CorsiTrial
} from "../src/lib/tasks/spatialWorkingMemoryLogic"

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

// The deck of spatial_working_memory.tsx before v0.25.0, word for word (with
// the random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    type StimulusDef = { length: number, sequence: number[] }
    const GRID_SIZE = 4
    const generated: StimulusDef[] = []
    const baseLengths = [3, 4, 5, 6, 7]
    for (let i = 0; i < trialsCount; i++) {
        const length = baseLengths[i % baseLengths.length]
        const seq: number[] = []
        const usedChoices = new Set<number>()
        while (seq.length < length) {
            const choice = Math.floor(random() * (GRID_SIZE * GRID_SIZE))
            if (!usedChoices.has(choice)) {
                seq.push(choice)
                usedChoices.add(choice)
            }
        }
        generated.push({ length, sequence: seq })
    }
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

const withoutPracticeFlag = (stimuli: CorsiStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: CorsiStimulus, index: number, correct: boolean, timeout = false): CorsiTrial {
    return {
        trialIndex: index,
        ...(stimulus.isPractice ? { isPractice: true } : {}),
        sequenceLength: stimulus.length,
        correctSequence: stimulus.sequence,
        responseSequence: correct ? stimulus.sequence : [...stimulus.sequence].reverse(),
        correct,
        rtMs: timeout ? 8000 : 2400,
        timeout,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("spatial working memory: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [5, 7, 20, 21, 50]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildCorsiTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("spatial working memory: practice sequences come first, are tagged, have the shortest length, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildCorsiTrialPlan(20, practice, seededRng(seed))
            assert.equal(plan.length, practice + 20)
            const practiceBlock = plan.slice(0, practice)
            assert.ok(practiceBlock.every((stimulus) => stimulus.isPractice && stimulus.length === CORSI_LENGTHS[0] && stimulus.length === 3))
            // the same rule as the scored sequences: distinct boxes of the 4 x 4 grid
            assert.ok(practiceBlock.every((stimulus) => stimulus.sequence.length === 3 && new Set(stimulus.sequence).size === 3 && stimulus.sequence.every((box) => box >= 0 && box < 16)))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildCorsiTrialPlan(20, 0, seededRng(seed)))
        }
    }
    // the scored deck keeps its lengths: 20 trials = 4 of each length 3..7
    const lengths = buildCorsiDeck(20, seededRng(9)).map((stimulus) => stimulus.length)
    for (const length of CORSI_LENGTHS) assert.equal(lengths.filter((value) => value === length).length, 4)
})

test("spatial working memory: practice sequences never change the summary", () => {
    const plan = buildCorsiTrialPlan(20, 2, seededRng(21))
    // main: lengths 3 to 5 right, 6 and 7 wrong
    const main = plan.slice(2).map((stimulus, index) => trialFrom(stimulus, index + 2, stimulus.length <= 5))
    // practice that would pull every number: both wrong, one timed out
    const noisyPractice = plan.slice(0, 2).map((stimulus, index) => trialFrom(stimulus, index, false, index === 0))
    const summary = computeCorsiSummary(main)
    assert.deepEqual(computeCorsiSummary([...noisyPractice, ...main]), summary)
    assert.equal(summary.meanSpanEstimate, 5)
    assert.equal(summary.maxSpanReached, 5)
    assert.equal(summary.accLength3, 100)
    assert.equal(summary.accOverall, 60)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = main.map(({ isPractice: _isPractice, ...rest }) => rest as CorsiTrial)
    assert.deepEqual(computeCorsiSummary(legacy), summary)
    assert.ok(main.every((trial) => !("isPractice" in trial)))
})

test("spatial working memory: practice settings are clamped like the other practice tasks, a missing value gets the default of 2", () => {
    const task = taskDefinitions.spatial_working_memory
    assert.equal(task.defaultConfig.practiceTrials, 2)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.configFields[task.configFields.length - 1].key, "practiceTrials")
    assert.equal(task.validateConfig({ trialsCount: 20, timeoutMs: 8000 }).practiceTrials, 2)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 2)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ trialsCount: 20, timeoutMs: 8000, practiceTrials: 3.4 })), { trialsCount: 20, timeoutMs: 8000, practiceTrials: 3 })
    // not a landscape task: no pause on rotation (it is never covered)
    assert.equal(task.landscapeRequired, false)
    assert.notEqual(task.keepMountedWhenRotated, true)
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/spatial_working_memory.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(cfg\?\.practiceTrials, 2\)/)
    // after the practice block the scored deck starts with the get-ready screen
    assert.match(runner, /<PracticeTransition onContinue=\{\(\) => setPhase\("GET_READY"\)\} \/>/)
})

test("spatial working memory: the duration counts practice sequences, their feedback, the practice-end button and the second get-ready", () => {
    const base = { trialsCount: 20, timeoutMs: 8000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("spatial_working_memory", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("spatial_working_memory", config, "limit") as number
    // without practice: the model of before v0.25.0
    assert.equal(typical({ ...base, practiceTrials: 0 }), 164500)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 250500)
    // a practice sequence of 3: 3 flashes of 600 ms, 1 s retention, the
    // answer (450 ms + 3 x 650 ms, or the 8 s limit), its feedback; one pause
    // between the two, the button and the get-ready after them
    assert.equal(typical({ ...base, practiceTrials: 2 }), 164500 + 2 * (1800 + 1000 + 2400 + 600) + 500 + 3000 + 1000)
    assert.equal(limit({ ...base, practiceTrials: 2 }), 250500 + 2 * (1800 + 1000 + 8000 + 1500) + 500 + 3000 + 1000)
    assert.ok(typical({ ...base, practiceTrials: 4 }) > typical({ ...base, practiceTrials: 2 }))
})
