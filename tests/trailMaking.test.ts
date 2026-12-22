import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildNodeLayout,
    buildTrailMakingPlan,
    clampTrailPracticeCircles,
    computeTrailMakingSummary,
    TRAIL_LABELS,
    TRAIL_PRACTICE_CHOICES,
    type TrailMakingTrial
} from "../src/lib/tasks/trailMakingLogic"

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

// The boards of trail_making.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must lay out exactly these.
function legacyLayout(labels: string[], random: () => number) {
    const nodes: Array<{ label: string; order: number; x: number; y: number }> = []
    const minDistance = 14
    for (let order = 0; order < labels.length; order++) {
        let attempts = 0
        while (attempts < 200) {
            const candidate = { label: labels[order], order, x: 12 + random() * 76, y: 12 + random() * 76 }
            const overlaps = nodes.some((node) => {
                const dx = node.x - candidate.x
                const dy = node.y - candidate.y
                return Math.sqrt(dx * dx + dy * dy) < minDistance
            })
            if (!overlaps) {
                nodes.push(candidate)
                break
            }
            attempts += 1
        }
    }
    return nodes
}
function legacyPlan(random: () => number) {
    return [
        { part: "A" as const, nodes: legacyLayout(["1", "2", "3", "4", "5", "6", "7", "8"], random) },
        { part: "B" as const, nodes: legacyLayout(["1", "A", "2", "B", "3", "C", "4", "D"], random) }
    ]
}

function board(part: "A" | "B", trialIndex: number, completionTimeMs: number, errors: number, isPractice = false, timeout = false): TrailMakingTrial {
    return {
        trialIndex,
        ...(isPractice ? { isPractice: true } : {}),
        part,
        completionTimeMs,
        meanSegmentMs: Math.round(completionTimeMs / 7),
        errors,
        completed: !timeout,
        timeout,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("trail making: without practice the plan is the two boards of the runner before v0.25.0", () => {
    for (const seed of [1, 2, 3, 42, 99]) {
        const plan = buildTrailMakingPlan(0, seededRng(seed))
        assert.deepEqual(plan.map(({ isPractice: _isPractice, ...rest }) => rest), legacyPlan(seededRng(seed)), `seed ${seed}`)
        assert.ok(plan.every((item) => item.isPractice === false))
    }
    assert.deepEqual(buildNodeLayout(TRAIL_LABELS.A, seededRng(5)), legacyLayout(TRAIL_LABELS.A, seededRng(5)))
})

test("trail making: a practice board of the chosen size comes before each part; the scored boards stay the boards without practice", () => {
    for (const circles of [4, 6, 8]) {
        for (const seed of [5, 6, 7]) {
            const plan = buildTrailMakingPlan(circles, seededRng(seed))
            assert.deepEqual(plan.map((item) => `${item.part}${item.isPractice ? "-practice" : ""}`), ["A-practice", "A", "B-practice", "B"])
            // the scored boards are laid out first: same random numbers, same boards
            const scored = plan.filter((item) => !item.isPractice)
            assert.deepEqual(scored, buildTrailMakingPlan(0, seededRng(seed)))
            // practice: the first circles of the part's own order, never more than asked
            assert.deepEqual(plan[0].nodes.map((node) => node.label), TRAIL_LABELS.A.slice(0, circles))
            assert.deepEqual(plan[2].nodes.map((node) => node.label), TRAIL_LABELS.B.slice(0, circles))
        }
    }
    assert.deepEqual(buildTrailMakingPlan(6, seededRng(1))[2].nodes.map((node) => node.label), ["1", "A", "2", "B", "3", "C"])
})

test("trail making: the practice boards are never part of a summary value", () => {
    const main = [board("A", 1, 9000, 1), board("B", 3, 15000, 2)]
    const summary = computeTrailMakingSummary(main)
    assert.equal(summary.completionA, 9000)
    assert.equal(summary.completionB, 15000)
    assert.equal(summary.switchCost, 6000)
    assert.equal(summary.errorsA, 1)
    assert.equal(summary.errorsB, 2)
    assert.equal(summary.timeoutWarning, false)
    // practice boards come first in the record (find() would pick them) and
    // would pull every value: slow, many errors, a timeout
    const withPractice = [board("A", 0, 18000, 9, true, true), main[0], board("B", 2, 17000, 7, true), main[1]]
    assert.deepEqual(computeTrailMakingSummary(withPractice), summary)
    // runs stored before v0.25.0 carry no flag and count as they did
    assert.deepEqual(computeTrailMakingSummary([board("A", 0, 9000, 1), board("B", 1, 15000, 2)]), summary)
    assert.ok(main.every((trial) => !("isPractice" in trial)))
})

test("trail making: the practice board's circles are 0, 4, 6 or 8; a stored 2 counts as 4, a missing value gets 6", () => {
    assert.deepEqual([...TRAIL_PRACTICE_CHOICES], [0, 4, 6, 8])
    const task = taskDefinitions.trail_making
    assert.equal(task.defaultConfig.practiceTrials, 6)
    const field = task.configFields.find((item) => item.key === "practiceTrials")
    assert.ok(field)
    assert.deepEqual([field.min, field.max, field.step], [0, 8, 2])
    // a choice, not a stepper: a stepper would offer 2, which snaps back to 4
    assert.deepEqual(field.options?.map((option) => option.value), [...TRAIL_PRACTICE_CHOICES])
    assert.deepEqual(field.options?.map((option) => option.label), ["No practice board", "Four circles", "Six circles", "Eight circles"])
    assert.equal(field.label, "Practice Circles")
    assert.match(field.description ?? "", /practice board before each part/)
    assert.equal(task.configFields[task.configFields.length - 1].key, "practiceTrials")
    const cases: Array<[unknown, number]> = [[undefined, 6], ["abc", 6], [0, 0], [2, 4], [3, 4], [4, 4], [5, 6], [6, 6], [7, 8], [8, 8], [99, 8], [-3, 0], [1, 0]]
    for (const [stored, expected] of cases) {
        assert.equal(task.validateConfig({ timeoutMs: 18000, practiceTrials: stored }).practiceTrials, expected, `metadata: ${String(stored)}`)
        // the runner's own validator (trail_making.tsx) and the runner's clamp agree
        assert.equal(clampTrailPracticeCircles(stored, 6), expected, `logic: ${String(stored)}`)
    }
    assert.deepEqual(clampConfigToFields(task, task.validateConfig({ timeoutMs: 18000, practiceTrials: 2 })), { timeoutMs: 18000, practiceTrials: 4 })
    // not a landscape task: no pause on rotation (it is never covered)
    assert.equal(task.landscapeRequired, false)
    assert.notEqual(task.keepMountedWhenRotated, true)
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/trail_making.tsx"), "utf8")
    // a session stored before v0.25.0 (no practiceTrials) runs without a practice board
    assert.match(runner, /const practiceCircles = clampTrailPracticeCircles\(config\.practiceTrials, 0\)/)
    assert.match(runner, /practiceTrials: clampTrailPracticeCircles\(config\?\.practiceTrials, 6\)/)
    // after a practice board, the part's scored board starts with its rule screen
    assert.match(runner, /<PracticeTransition onContinue=\{\(\) => setPhase\("INSTRUCTION"\)\} \/>/)
})

test("trail making: the duration counts each practice board with its instruction, feedback and the practice-end button", () => {
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("trail_making", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("trail_making", config, "limit") as number
    // without practice: the model of before v0.25.0
    assert.equal(typical({ timeoutMs: 18000, practiceTrials: 0 }), 21900)
    assert.equal(limit({ timeoutMs: 18000, practiceTrials: 0 }), 43500)
    // 6 circles: part A 2.5 s + 6 x 700 ms, part B 3.5 s + 6 x 1100 ms, each with 600 ms feedback and the 3 s button
    assert.equal(typical({ timeoutMs: 18000, practiceTrials: 6 }), 21900 + (2500 + 4200 + 600 + 3000) + (3500 + 6600 + 600 + 3000))
    assert.equal(limit({ timeoutMs: 18000, practiceTrials: 6 }), 43500 + (2500 + 18000 + 1500 + 3000) + (3500 + 18000 + 1500 + 3000))
    assert.ok(typical({ timeoutMs: 18000, practiceTrials: 8 }) > typical({ timeoutMs: 18000, practiceTrials: 4 }))
})
