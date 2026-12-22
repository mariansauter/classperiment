import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildRotationObjectsDeck,
    buildRotationObjectsTrialPlan,
    computeRotationObjectsSummary,
    MR_ANGLES,
    type RotationObjectsStimulus,
    type RotationObjectsTrial
} from "../src/lib/tasks/mentalRotationLogic"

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

// The deck of mental_rotation_objects.tsx before v0.25.0, word for word (with
// the random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    type StimulusDef = { angle: 0 | 60 | 120 | 180, isMirrored: boolean, baseRot: number }
    const generated: StimulusDef[] = []
    const angles: (0 | 60 | 120 | 180)[] = [0, 60, 120, 180]
    const mirrors = [false, true]
    const baseTrials: StimulusDef[] = []
    angles.forEach(angle => {
        mirrors.forEach(isMirrored => {
            const baseRot = Math.floor(random() * 36) * 10
            baseTrials.push({ angle, isMirrored, baseRot })
        })
    })
    const reps = Math.ceil(trialsCount / baseTrials.length)
    for (let i = 0; i < reps; i++) {
        generated.push(...baseTrials)
    }
    const sliced = generated.slice(0, trialsCount)
    for (let i = sliced.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [sliced[i], sliced[j]] = [sliced[j], sliced[i]]
    }
    return sliced
}

const withoutPracticeFlag = (stimuli: RotationObjectsStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)

function trialFrom(stimulus: RotationObjectsStimulus, index: number, rtMs: number, correct = true): RotationObjectsTrial {
    return {
        trialIndex: index,
        ...(stimulus.isPractice ? { isPractice: true } : {}),
        angle: stimulus.angle,
        isMirrored: stimulus.isMirrored,
        response: correct === !stimulus.isMirrored ? "same" : "mirror",
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("mental rotation objects: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 10, 32, 33, 200]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildRotationObjectsTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
})

test("mental rotation objects: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildRotationObjectsTrialPlan(32, practice, seededRng(seed))
            assert.equal(plan.length, practice + 32)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            // the scored block is drawn first: same random numbers, same deck
            assert.deepEqual(plan.slice(practice), buildRotationObjectsTrialPlan(32, 0, seededRng(seed)))
        }
    }
})

// v0.25.0 review (R3-3): this test pinned that four practice trials were
// always the cells of 0° and 60°; practice now draws its cells at random
// from all eight
test("mental rotation objects: practice draws distinct cells at random from all eight, not always 0° and 60°", () => {
    const seen = new Set<string>()
    const angleSets = new Set<string>()
    for (let seed = 1; seed <= 200; seed++) {
        const practice = buildRotationObjectsTrialPlan(32, 4, seededRng(seed)).slice(0, 4)
        const cells = practice.map((stimulus) => `${stimulus.angle}-${stimulus.isMirrored}`)
        assert.equal(new Set(cells).size, 4, `seed ${seed}: four different cells`)
        assert.ok(practice.every((stimulus) => stimulus.baseRot % 10 === 0 && stimulus.baseRot >= 0 && stimulus.baseRot < 360))
        for (const cell of cells) seen.add(cell)
        angleSets.add([...new Set(practice.map((stimulus) => stimulus.angle))].sort((a, b) => a - b).join(","))
    }
    // every cell turns up in some practice block, and the blocks differ
    assert.equal(seen.size, 8)
    assert.ok(angleSets.size > 1)
    assert.ok([...angleSets].some((angles) => angles.includes("120") || angles.includes("180")))
    // two practice trials are not always 0°
    const twoAngles = new Set<number>()
    for (let seed = 1; seed <= 50; seed++) {
        for (const stimulus of buildRotationObjectsDeck(2, true, seededRng(seed))) twoAngles.add(stimulus.angle)
    }
    assert.deepEqual([...twoAngles].sort((a, b) => a - b), [...MR_ANGLES])
    // eight practice trials show every cell once
    const eight = buildRotationObjectsDeck(8, true, seededRng(3))
    assert.equal(new Set(eight.map((stimulus) => `${stimulus.angle}-${stimulus.isMirrored}`)).size, 8)
    assert.deepEqual([...new Set(eight.map((stimulus) => stimulus.angle))].sort((a, b) => a - b), [...MR_ANGLES])
    assert.ok(eight.every((stimulus) => stimulus.isPractice))
})

test("mental rotation objects: practice trials never change the summary", () => {
    const plan = buildRotationObjectsTrialPlan(32, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, 1500 + stimulus.angle * 5))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    // practice trials that would pull every number: very slow, all wrong, some too fast
    const noisyPractice = trials.slice(0, 8).map((trial, index) => ({ ...trial, rtMs: index % 2 === 0 ? 6900 : 100, correct: false, suspectRT: index % 2 !== 0 }))
    const summary = computeRotationObjectsSummary(mainOnly)
    assert.deepEqual(computeRotationObjectsSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.rotationSlopeMsPerDegree, 5)
    assert.equal(summary.accOverall, 100)
    assert.equal(summary.errAngle0, 0)
    assert.equal(summary.suspectWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as RotationObjectsTrial)
    assert.deepEqual(computeRotationObjectsSummary(legacy), summary)
    // a main trial is stored without the flag, as before v0.25.0
    assert.ok(mainOnly.every((trial) => !("isPractice" in trial)))
})

test("mental rotation objects: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const task = taskDefinitions.mental_rotation_objects
    assert.equal(task.defaultConfig.practiceTrials, 4)
    assert.ok(task.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(task.configFields[task.configFields.length - 1].key, "practiceTrials")
    assert.equal(task.validateConfig({ trialsCount: 32, timeoutMs: 7000 }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(task.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(task.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(task.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ trialsCount: 32, timeoutMs: 7000, practiceTrials: 5.4 })), { trialsCount: 32, timeoutMs: 7000, practiceTrials: 5 })
    assert.equal(task.keepMountedWhenRotated, true)
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs
    // without practice, like the other tasks that got practice later
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/mental_rotation_objects.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampPracticeTrials\(cfg\?\.practiceTrials, 4\)/)
})

test("mental rotation objects: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 32, timeoutMs: 7000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("mental_rotation_objects", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("mental_rotation_objects", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 32 x (600 ms + 3000 ms), 31 x 500 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 131700)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 259700)
    // 4 practice trials: 4 more trials, 4 feedbacks (600 ms / 1500 ms), the
    // button instead of the pause after the last practice trial
    assert.equal(typical({ ...base, practiceTrials: 4 }), 131700 + 4 * (600 + 3000) + 4 * 600 + 3 * 500 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 259700 + 4 * (600 + 7000) + 4 * 1500 + 3 * 500 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})
