import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildChangePracticeDeck,
    buildChangeTrialPlan,
    CHANGE_COLORS,
    computeChangeSummary,
    type ChangeStimulus,
    type ChangeTrial
} from "../src/lib/tasks/changeDetectionLogic"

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

// The deck of change_detection.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must deal exactly this.
function legacyDeck(repsPerSetSize: number, random: () => number) {
    type SquareDef = { id: number, color: string, left: string, top: string }
    const generated: Array<{ setSize: number, isChangeTrial: boolean, memArr: SquareDef[], testArr: SquareDef[] }> = []
    const setSizes: (2 | 4 | 6)[] = [2, 4, 6]
    const conditions = [true, false]
    for (let rep = 0; rep < repsPerSetSize; rep++) {
        for (const setSize of setSizes) {
            for (const isChangeTrial of conditions) {
                const shuffledColors = [...CHANGE_COLORS].sort(() => random() - 0.5)
                const selectedColors = shuffledColors.slice(0, setSize)
                const posList: { l: number, t: number }[] = []
                const tooClose = (l: number, t: number) => {
                    for (const p of posList) {
                        if (Math.abs(p.l - l) < 15 && Math.abs(p.t - t) < 15) return true
                    }
                    if (Math.abs(l - 50) < 10 && Math.abs(t - 50) < 10) return true
                    return false
                }
                for (let i = 0; i < setSize; i++) {
                    let l = 0, t = 0;
                    let valid = false
                    let attempts = 0
                    while (!valid && attempts < 100) {
                        l = 10 + random() * 80
                        t = 10 + random() * 80
                        if (!tooClose(l, t)) valid = true
                        attempts++
                    }
                    posList.push({ l, t })
                }
                const memArr: SquareDef[] = []
                const testArr: SquareDef[] = []
                for (let i = 0; i < setSize; i++) {
                    memArr.push({ id: i, color: selectedColors[i], left: posList[i].l + "%", top: posList[i].t + "%" })
                }
                for (let i = 0; i < setSize; i++) {
                    testArr.push({ ...memArr[i] })
                }
                if (isChangeTrial) {
                    const unusedColors = CHANGE_COLORS.filter(c => !selectedColors.includes(c))
                    const replacementColor = unusedColors[Math.floor(random() * unusedColors.length)]
                    const targetIdx = Math.floor(random() * setSize)
                    testArr[targetIdx].color = replacementColor
                }
                generated.push({ setSize, isChangeTrial, memArr, testArr })
            }
        }
    }
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

const withoutPracticeFlag = (stimuli: ChangeStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: ChangeStimulus, index: number, correct: boolean, rtMs = 800): ChangeTrial {
    const right = stimulus.isChangeTrial ? "different" : "same"
    const wrong = stimulus.isChangeTrial ? "same" : "different"
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        setSize: stimulus.setSize,
        isChangeTrial: stimulus.isChangeTrial,
        response: correct ? right : wrong,
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("change_detection: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const reps of [1, 2, 5]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildChangeTrialPlan(reps, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(reps, seededRng(seed)), `${reps} reps, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("change_detection: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildChangeTrialPlan(5, practice, seededRng(seed))
            assert.equal(plan.length, practice + 30)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            // the scored block is drawn first: same random numbers, same deck
            assert.deepEqual(plan.slice(practice), buildChangeTrialPlan(5, 0, seededRng(seed)))
        }
    }
})

test("change_detection: four practice arrays: 2 and 4 squares, each with and without a change, built like scored arrays", () => {
    for (const seed of [11, 12, 13, 14]) {
        const practice = buildChangePracticeDeck(4, seededRng(seed))
        const cells = new Set(practice.map((stimulus) => `${stimulus.setSize}-${stimulus.isChangeTrial}`))
        assert.deepEqual([...cells].sort(), ["2-false", "2-true", "4-false", "4-true"])
        for (const stimulus of practice) {
            assert.equal(stimulus.memArr.length, stimulus.setSize)
            const changed = stimulus.memArr.filter((square, index) => square.color !== stimulus.testArr[index].color).length
            assert.equal(changed, stimulus.isChangeTrial ? 1 : 0)
        }
    }
    assert.equal(buildChangePracticeDeck(0).length, 0)
})

test("change_detection: practice trials never change the summary", () => {
    const plan = buildChangeTrialPlan(5, 8, seededRng(21))
    // main: every change trial seen, every no-change trial right except at set size 6
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, stimulus.isChangeTrial || stimulus.setSize !== 6))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials that would pull every number: all wrong, too fast or timed out
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, correct: false, rtMs: 100, suspectRT: index % 2 === 0, timeout: index % 2 === 1 }))
    const summary = computeChangeSummary(mainOnly)
    assert.deepEqual(computeChangeSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.k2, 2)
    assert.equal(summary.k6, 0)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as ChangeTrial)
    assert.deepEqual(computeChangeSummary(legacy), summary)
})

test("change_detection: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const task = taskDefinitions.change_detection
    assert.equal(task.defaultConfig.practiceTrials, 4)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.validateConfig({ repsPerSetSize: 5, timeoutMs: 3000 }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ repsPerSetSize: 5, timeoutMs: 3000, practiceTrials: 5.4 })), { repsPerSetSize: 5, timeoutMs: 3000, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs
    // without practice; the memory array, the retention and the test restart
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/change_detection.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /RESTART_PHASES: readonly RunnerPhase\[\] = \["GET_READY", "FIXATION", "MEMORY", "RETENTION", "TEST", "ITI"\]/)
    assert.equal(task.keepMountedWhenRotated, true)
})

test("change_detection: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { repsPerSetSize: 5, timeoutMs: 3000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("change_detection", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("change_detection", config, "limit") as number
    // without practice: the model of before v0.25.0
    assert.equal(typical({ ...base, practiceTrials: 0 }), 88500)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 151500)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 88500 + 4 * (500 + 100 + 900 + 900) + 4 * 600 + 3 * 500 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 151500 + 4 * (500 + 100 + 900 + 3000) + 4 * 1500 + 3 * 500 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
