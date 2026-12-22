import assert from "node:assert/strict"
import test from "node:test"

import {
    allocateAssignment,
    countLevels,
    createAssignmentState,
    describeAssignmentRatio,
    designFactors,
    drawAssignment,
    getAssignmentDesign,
    hasCondition,
    isAssignmentDesign,
    isValidAssignment,
    takeFromBlock
} from "../src/lib/assignment"
import { CL_COLOURS } from "../src/lib/tasks/contingencyLearningLogic"
import { CL_COLOUR_IDS, CL_PAIRING_BASES, CL_PAIRING_ROTATIONS, taskDefinitions, type TaskAssignmentDesign } from "../src/lib/tasks/taskMetadata"
import { buildAssignmentFromPairing } from "../src/lib/tasks/contingencyLearningLogic"

// v0.14.0: the random assignment of students to versions of a task

// the first outputs of a small seed are nearly equal, so a few are skipped
function lcg(seed: number) {
    let state = seed
    const next = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    for (let index = 0; index < 12; index++) next()
    return next
}

const framingDesign: TaskAssignmentDesign = {
    condition: { key: "frame", levels: ["gain", "loss"] },
    counterbalance: [{ key: "optionOrder", levels: ["SR", "RS"] }]
}

test("blocked randomisation: 20 first starts give 10 and 10, 21 give 10 and 11, in a variable order", () => {
    for (const seed of [1, 7, 42, 2026]) {
        const random = lcg(seed)
        const state = createAssignmentState()
        for (let index = 0; index < 20; index++) allocateAssignment(framingDesign, state, `c${index}`, random)
        assert.deepEqual(countLevels(state, framingDesign.condition!), { gain: 10, loss: 10 }, `seed ${seed}`)
        allocateAssignment(framingDesign, state, "c20", random)
        const counts = countLevels(state, framingDesign.condition!)
        assert.deepEqual([counts.gain, counts.loss].sort(), [10, 11], `seed ${seed}`)
        // at every moment the counts differ by at most one
        const running: Record<string, number> = { gain: 0, loss: 0 }
        for (let index = 0; index < 21; index++) {
            running[state.byClient[`c${index}`].frame] += 1
            assert.ok(Math.abs(running.gain - running.loss) <= 1, `seed ${seed}, start ${index + 1}`)
        }
    }
    // the order within a block is random: over many seeds both orders occur
    const firsts = new Set<string>()
    for (let seed = 1; seed <= 40; seed++) {
        const state = createAssignmentState()
        firsts.add(allocateAssignment(framingDesign, state, "c0", lcg(seed)).frame)
    }
    assert.deepEqual([...firsts].sort(), ["gain", "loss"])
})

test("a counterbalance factor is balanced within every condition level", () => {
    const random = lcg(3)
    const state = createAssignmentState()
    for (let index = 0; index < 40; index++) allocateAssignment(framingDesign, state, `c${index}`, random)
    const cells: Record<string, number> = {}
    for (const assignment of Object.values(state.byClient)) {
        const cell = `${assignment.frame}/${assignment.optionOrder}`
        cells[cell] = (cells[cell] ?? 0) + 1
    }
    assert.deepEqual(cells, { "gain/SR": 10, "gain/RS": 10, "loss/SR": 10, "loss/RS": 10 })
    // an odd number inside one group leaves that group's cells one apart
    allocateAssignment(framingDesign, state, "c40", random)
    const level = state.byClient.c40.frame
    const inLevel = Object.values(state.byClient).filter((assignment) => assignment.frame === level)
    const sr = inLevel.filter((assignment) => assignment.optionOrder === "SR").length
    assert.deepEqual([sr, inLevel.length - sr].sort(), [10, 11])
})

test("the assignment of a client is stable: a second request returns the same levels and takes nothing from the blocks", () => {
    const random = lcg(5)
    const state = createAssignmentState()
    const first = allocateAssignment(framingDesign, state, "phone", random)
    const blocksAfter = JSON.stringify(state.blocks)
    const again = allocateAssignment(framingDesign, state, "phone", random)
    assert.deepEqual(again, first)
    assert.equal(JSON.stringify(state.blocks), blocksAfter)
    assert.equal(Object.keys(state.byClient).length, 1)
})

test("an open block from an earlier design of the task is thrown away", () => {
    const blocks = { form: ["x", "y"] }
    const level = takeFromBlock(blocks, "form", ["a", "b"], lcg(1))
    assert.ok(["a", "b"].includes(level))
    assert.deepEqual(blocks.form, [level === "a" ? "b" : "a"])
    // the last level of a block empties it
    takeFromBlock(blocks, "form", ["a", "b"], lcg(1))
    assert.equal("form" in blocks, false)
})

test("designs are validated: distinct keys, two to four condition levels, at least two levels per factor", () => {
    assert.equal(isAssignmentDesign(framingDesign), true)
    assert.equal(isAssignmentDesign({ counterbalance: [{ key: "form", levels: ["0", "1", "2"] }] }), true)
    assert.equal(isAssignmentDesign({}), false)
    assert.equal(isAssignmentDesign({ condition: { key: "frame", levels: ["gain"] } }), false)
    assert.equal(isAssignmentDesign({ condition: { key: "frame", levels: ["a", "b", "c", "d", "e"] } }), false)
    assert.equal(isAssignmentDesign({ condition: { key: "frame", levels: ["a", "a"] } }), false)
    assert.equal(isAssignmentDesign({ condition: { key: "frame", levels: ["a", "b"] }, counterbalance: [{ key: "frame", levels: ["a", "b"] }] }), false)
    assert.equal(isAssignmentDesign({ condition: { key: "bad key", levels: ["a", "b"] } }), false)
    assert.deepEqual(designFactors(framingDesign).map((factor) => factor.key), ["frame", "optionOrder"])
    assert.equal(hasCondition(framingDesign), true)
    assert.equal(hasCondition({ counterbalance: [{ key: "form", levels: ["0", "1"] }] }), false)
    assert.equal(describeAssignmentRatio(framingDesign.condition!), "1:1")
    assert.equal(describeAssignmentRatio({ key: "k", levels: ["a", "b", "c"] }), "1:1:1")
    assert.equal(isValidAssignment(framingDesign, { frame: "gain", optionOrder: "RS" }), true)
    assert.equal(isValidAssignment(framingDesign, { frame: "gain" }), false)
    assert.equal(isValidAssignment(framingDesign, { frame: "neutral", optionOrder: "RS" }), false)
    assert.equal(isValidAssignment(framingDesign, null), false)
})

test("a random draw (solo mode) covers every level and is valid", () => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 60; seed++) {
        const draw = drawAssignment(framingDesign, lcg(seed))
        assert.equal(isValidAssignment(framingDesign, draw), true)
        seen.add(`${draw.frame}/${draw.optionOrder}`)
    }
    assert.equal(seen.size, 4)
})

test("the registered tasks declare valid designs: the four balanced draws of v0.13 and the immediate side", () => {
    const digitSpan = taskDefinitions.digit_span
    assert.deepEqual(getAssignmentDesign(digitSpan, { sequencesPerLength: 2, directionOrder: 0 }), { counterbalance: [{ key: "directionOrder", levels: ["forward_first", "backward_first"] }] })
    // a fixed order, one direction only, or the one-sequence protocol: nothing to balance
    assert.equal(getAssignmentDesign(digitSpan, { sequencesPerLength: 2, directionOrder: 1 }), null)
    assert.equal(getAssignmentDesign(digitSpan, { sequencesPerLength: 2, directionOrder: 0, backwardBlock: 0 }), null)
    assert.equal(getAssignmentDesign(digitSpan, { sequencesPerLength: 1, directionOrder: 0 }), null)
    assert.equal(getAssignmentDesign(digitSpan, { maxSpan: 5 }), null)
    assert.deepEqual(getAssignmentDesign(taskDefinitions.semantic_priming, {}), { counterbalance: [{ key: "version", levels: ["1", "2"] }] })
    assert.deepEqual(getAssignmentDesign(taskDefinitions.delay_discounting, {}), { counterbalance: [{ key: "immediateSide", levels: ["left", "right"] }] })
    // the recall form as two factors: the list order every two students, the shift every 15
    const forms = getAssignmentDesign(taskDefinitions.serial_position, {})
    assert.deepEqual(forms?.counterbalance?.map((factor) => [factor.key, factor.levels.length]), [["listOrder", 2], ["shift", 15]])
    assert.equal(forms?.counterbalance?.[1].levels[14], "14")
    // the colour pairing as a base order and a rotation: every four students each word has had every colour
    const pairings = getAssignmentDesign(taskDefinitions.contingency_learning, {})
    assert.deepEqual(pairings?.counterbalance?.map((factor) => [factor.key, factor.levels.length]), [["pairingBase", 6], ["pairingRotation", 4]])
    assert.equal(new Set(CL_PAIRING_BASES).size, 6)
    assert.deepEqual(CL_COLOURS.map((colour) => colour.id), [...CL_COLOUR_IDS])
    const words = ["W1", "W2", "W3", "W4"]
    const seen = new Set<string>()
    for (const base of CL_PAIRING_BASES) {
        const perWord: Record<string, Set<string>> = { W1: new Set(), W2: new Set(), W3: new Set(), W4: new Set() }
        for (const rotation of CL_PAIRING_ROTATIONS) {
            const pairing = buildAssignmentFromPairing(words, base, rotation)
            assert.ok(pairing)
            seen.add(words.map((word) => pairing[word]).join("-"))
            for (const word of words) perWord[word].add(pairing[word])
        }
        for (const word of words) assert.equal(perWord[word].size, 4, `${base}: ${word} gets every colour across the rotations`)
    }
    assert.equal(seen.size, 24)
    assert.equal(buildAssignmentFromPairing(words, "blue-green", "0"), null)
    assert.equal(buildAssignmentFromPairing(words, CL_PAIRING_BASES[0], "4"), null)
    // every task with a design declares a valid one for its default settings
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        if (!definition.assignmentFor) continue
        const design = definition.assignmentFor(definition.validateConfig(definition.defaultConfig))
        assert.ok(design === null || isAssignmentDesign(design), taskName)
    }
    // tasks without a design: nothing to allocate
    assert.equal(getAssignmentDesign(taskDefinitions.stroop_short, {}), null)
    assert.equal(getAssignmentDesign(undefined, {}), null)
})
