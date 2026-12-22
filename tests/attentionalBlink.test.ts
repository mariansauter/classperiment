import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildBlinkPracticeDeck,
    buildBlinkTrialPlan,
    computeBlinkSummary,
    FULL_STREAM_LENGTH,
    type BlinkStimulus,
    type BlinkTrial
} from "../src/lib/tasks/attentionalBlinkLogic"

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

// The streams of attentional_blink.tsx before v0.25.0, word for word (with
// the random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsPerLag: number, random: () => number) {
    const generated: Array<{ lag: number, stream: (string | number)[], t1: number, t2: number }> = []
    const lags: (2 | 4 | 8)[] = [2, 4, 8]
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ".split("")
    const digits = [2, 3, 4, 5, 6, 7, 8, 9]
    for (let rep = 0; rep < trialsPerLag; rep++) {
        for (const lag of lags) {
            const t1Pos = Math.floor(random() * 6) + 5
            const t2Pos = t1Pos + lag
            const trialLetters = [...letters].sort(() => random() - 0.5)
            const trialDigits = [...digits].sort(() => random() - 0.5)
            const t1 = trialDigits[0]
            const t2 = trialDigits[1]
            const stream: (string | number)[] = []
            for (let i = 0; i < 22; i++) {
                if (i === t1Pos) stream.push(t1)
                else if (i === t2Pos) stream.push(t2)
                else {
                    const l = trialLetters.pop() || "X"
                    stream.push(l)
                }
            }
            generated.push({ lag, stream, t1, t2 })
        }
    }
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

const withoutPracticeFlag = (stimuli: BlinkStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: BlinkStimulus, index: number, t1Correct: boolean, t2Correct: boolean): BlinkTrial {
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        lag: stimulus.lag,
        t1: stimulus.t1,
        t2: stimulus.t2,
        resp1: t1Correct ? stimulus.t1 : stimulus.t2,
        resp2: t2Correct ? stimulus.t2 : stimulus.t1,
        t1Correct,
        t2Correct,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("attentional_blink: without practice the plan is the plan of the runner before v0.25.0", () => {
    for (const trialsPerLag of [1, 3, 10]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildBlinkTrialPlan(trialsPerLag, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsPerLag, seededRng(seed)), `${trialsPerLag} per lag, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("attentional_blink: practice streams come first, are tagged, and the scored streams stay the streams without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildBlinkTrialPlan(10, practice, seededRng(seed))
            assert.equal(plan.length, practice + 30)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            // the scored block is drawn first: same random numbers, same streams
            assert.deepEqual(plan.slice(practice), buildBlinkTrialPlan(10, 0, seededRng(seed)))
        }
    }
})

test("attentional_blink: practice streams are built like scored streams; two of them use two different lags in no fixed order", () => {
    const firstLags = new Set<number>()
    for (let seed = 1; seed <= 30; seed++) {
        const practice = buildBlinkPracticeDeck(2, seededRng(seed))
        assert.equal(practice.length, 2)
        assert.notEqual(practice[0].lag, practice[1].lag)
        firstLags.add(practice[0].lag)
        for (const stimulus of practice) {
            assert.equal(stimulus.stream.length, FULL_STREAM_LENGTH)
            const t1Pos = stimulus.stream.indexOf(stimulus.t1)
            assert.ok(t1Pos >= 5 && t1Pos <= 10)
            assert.equal(stimulus.stream.indexOf(stimulus.t2), t1Pos + stimulus.lag)
            assert.notEqual(stimulus.t1, stimulus.t2)
        }
    }
    // the first practice lag is random, not a rule
    assert.deepEqual([...firstLags].sort((a, b) => a - b), [2, 4, 8])
    assert.equal(buildBlinkPracticeDeck(0).length, 0)
})

test("attentional_blink: practice streams never change the summary", () => {
    const plan = buildBlinkTrialPlan(10, 8, seededRng(21))
    // main: T1 always right; T2 right at lags 4 and 8, wrong at lag 2
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, true, stimulus.lag !== 2))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice streams that would pull every number: T1 wrong, T2 right
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, t1Correct: false, t2Correct: true }))
    const summary = computeBlinkSummary(mainOnly)
    assert.deepEqual(computeBlinkSummary([...noisyPractice, ...mainOnly]), summary)
    assert.deepEqual(summary, { t1Acc: 100, t2AccLag2: 0, t2AccLag4: 100, t2AccLag8: 100, blinkMagnitude: 100 })
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as BlinkTrial)
    assert.deepEqual(computeBlinkSummary(legacy), summary)
})

test("attentional_blink: practice settings are clamped like the other practice tasks, a missing value gets the default 2", () => {
    const task = taskDefinitions.attentional_blink
    assert.equal(task.defaultConfig.practiceTrials, 2)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.validateConfig({ trialsPerLag: 10, rsvpRateMs: 100 }).practiceTrials, 2)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 2)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ trialsPerLag: 10, rsvpRateMs: 100, practiceTrials: 3.4 })), { trialsPerLag: 10, rsvpRateMs: 100, practiceTrials: 3 })
    // the runner: a session stored before v0.25.0 runs without practice; no
    // feedback after a practice stream; a rotation runs the whole stream again
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/attentional_blink.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.doesNotMatch(runner, /PracticeFeedback/)
    assert.match(runner, /RESTART_PHASES: readonly RunnerPhase\[\] = \["GET_READY", "FIXATION", "RSVP", "RESPONSE1", "RESPONSE2"\]/)
    assert.match(runner, /useCoverPause\(phase, RESTART_PHASES, \(\) => \{\r?\n\s+setRsvpIndex\(0\)\r?\n\s+setResp1\(null\)\r?\n\s+setPhase\("GET_READY"\)/)
    assert.equal(task.keepMountedWhenRotated, true)
})

test("attentional_blink: the duration counts the practice streams and the practice-end button", () => {
    const base = { trialsPerLag: 10, rsvpRateMs: 100 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("attentional_blink", config, "typical") as number
    // without practice: the model of before v0.25.0 (30 streams of 1 s + 0.5 s + 2.2 s + 1.5 s + 1 s)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 186000)
    assert.equal(typical({ ...base, practiceTrials: 2 }), 186000 + 2 * 6200 + 3000)
    assert.equal(estimateTaskDurationMs("attentional_blink", { ...base, practiceTrials: 2 }, "limit"), typical({ ...base, practiceTrials: 2 }))
})
