import assert from "node:assert/strict"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { classDirection, classOutcome, conditionValues, DIRECTION_MIN_PERSONS, directionRules, hasDirectionRule, judgeEstimate, judgeSigns, LEGACY_STORED_RESULT_MIN_PERSONS, NO_DIRECTION_TASKS, STORED_RESULT_MIN_PERSONS, storedClassResult, type ClassOutcome } from "../src/lib/tasks/expectedDirection"
import { buildGroupComparison, buildInstructorPresenterData, type AssignedDevice, type GroupRow } from "../src/lib/tasks/instructorPresenter"
import { getTaskDefinition, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import type { DirectionOutcome } from "../src/lib/experimentalStatus"

// The expected direction of the class result per experimental task
// (expectedDirection.ts): the table covers every such task, the judgement
// has three outcomes, and every rule finds its number in a class as the
// server builds it.

const ISO = "2026-11-25T10:00:00.000Z"

type SimulatedClass = { rows: GroupRow[]; assigned: AssignedDevice[] }

// a class as "Simulate class" builds it, from a seed run that says only the
// language (the tasks whose simulation draws fresh complete runs)
function simulate(taskName: string, config: Record<string, unknown>, size = 24): SimulatedClass {
    const seed = {
        version: "1.0", sessionCode: "SEED", clientId: "seed", summaryId: "seed", taskName, taskVersion: "1.0", summary: { uiLanguage: "en" },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 0, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "direction-test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: ISO
    } as unknown as SummaryEvent
    const design = getAssignmentDesign(getTaskDefinition(taskName), config)
    const state = design ? createAssignmentState(design) : null
    const random = seededRandom(77)
    const rows: GroupRow[] = []
    const assigned: AssignedDevice[] = []
    for (let k = 0; k < size; k++) {
        const clientId = `c${k}`
        const assignment = design && state ? allocateAssignment(design, state, clientId, random) : undefined
        const event = buildSimulatedSummaryEvent(seed, { clientId, summaryId: `s${k}`, sentAtIso: ISO, rng: seededRandom(1000 + k), assignment, deviceClass: k % 2 === 0 ? "laptop" : "phone" })
        const summary = event.summary as Record<string, unknown>
        rows.push({ summary, assignment: assignment ? { ...assignment } : null, excluded: summary.qualityExclude === true })
        if (assignment) assigned.push({ assignment: { ...assignment }, started: true })
    }
    return { rows, assigned }
}

// the direction as serverStore.sessionDirection judges it
function directionOf(taskName: string, config: Record<string, unknown>, simulated: SimulatedClass): DirectionOutcome | null {
    const summaries = simulated.rows.filter((row) => !row.excluded).map((row) => row.summary)
    return classDirection(taskName, {
        config,
        summaries,
        presenter: () => buildInstructorPresenterData(taskName, summaries, config, []),
        groups: () => buildGroupComparison(taskName, simulated.rows, simulated.assigned)
    })
}

// the numbers and the outcome together, as the usage row reads them
function outcomeOf(taskName: string, config: Record<string, unknown>, simulated: SimulatedClass): ClassOutcome {
    const summaries = simulated.rows.filter((row) => !row.excluded).map((row) => row.summary)
    return classOutcome(taskName, {
        config,
        summaries,
        presenter: () => buildInstructorPresenterData(taskName, summaries, config, []),
        groups: () => buildGroupComparison(taskName, simulated.rows, simulated.assigned)
    })
}

const defaultConfigOf = (taskName: string) => ({ ...(getTaskDefinition(taskName)!.defaultConfig as Record<string, unknown>) })

// a class of handmade runs: only the fields the headline reads
function handmade(taskName: string, summaries: Array<Record<string, unknown>>): DirectionOutcome | null {
    return directionOf(taskName, defaultConfigOf(taskName), { rows: summaries.map((summary) => ({ summary, assignment: null, excluded: false })), assigned: [] })
}

// older tasks whose simulation varies the instructor's own run instead of
// drawing a fresh one: their rule is checked with handmade runs below
const HEADLINE_FIELD: Record<string, string> = {
    iat_flowers_insects: "dScore",
    affective_priming: "primingEffect",
    contingency_learning: "contingencyEffect",
    semantic_priming: "primingEffect",
    color_report: "loadEffect"
}

test("every experimental task has a rule or is listed as without a direction, and nothing else is", () => {
    const inTrial = Object.keys(taskDefinitions).filter((taskName) => taskDefinitions[taskName].experimental).sort()
    const covered = [...Object.keys(directionRules), ...NO_DIRECTION_TASKS].sort()
    // a new experimental task needs its rule (or a place in
    // NO_DIRECTION_TASKS); a task whose status was lifted leaves the table
    assert.deepEqual(covered, inTrial)
    assert.equal(new Set(covered).size, covered.length, "a task is listed twice")
    assert.equal(Object.keys(directionRules).length, 47)
    // v0.36.2: the first lifted status (serial position, the owner's word of 2026-12-21)
    assert.equal(taskDefinitions.serial_position.experimental, false)
    assert.equal(hasDirectionRule("serial_position"), false)
    assert.equal(NO_DIRECTION_TASKS.length, 7)
    assert.equal(hasDirectionRule("stroop_short"), false)
    assert.equal(hasDirectionRule("constructor"), false)
    assert.equal(classDirection("stroop_short", { config: {}, summaries: [], presenter: () => null, groups: () => null }), null)
})

test("three outcomes: the value on the expected side, the whole interval on the other side, everything between", () => {
    assert.equal(judgeEstimate({ value: 12, low: -3, high: 27 }, "above"), "expected")
    assert.equal(judgeEstimate({ value: -4, low: -20, high: 12 }, "above"), "unclear")
    assert.equal(judgeEstimate({ value: -15, low: -28, high: -2 }, "above"), "opposite")
    // exactly the reference is not expected, and an interval that touches it is not opposite
    assert.equal(judgeEstimate({ value: 0, low: -5, high: 5 }, "above"), "unclear")
    assert.equal(judgeEstimate({ value: -6, low: -12, high: 0 }, "above"), "unclear")
    // the other side
    assert.equal(judgeEstimate({ value: -0.4, low: -0.9, high: 0.1 }, "below"), "expected")
    assert.equal(judgeEstimate({ value: 0.2, low: -0.3, high: 0.7 }, "below"), "unclear")
    assert.equal(judgeEstimate({ value: 0.9, low: 0.3, high: 1.5 }, "below"), "opposite")
    // a reference other than 0 (transitive inference: 50 %)
    assert.equal(judgeEstimate({ value: 58, low: 44, high: 72 }, "above", 50), "expected")
    assert.equal(judgeEstimate({ value: 41, low: 33, high: 49 }, "above", 50), "opposite")
    // no interval (a difference of medians): never opposite
    assert.equal(judgeEstimate({ value: -30, low: null, high: null }, "above"), "unclear")
    assert.equal(judgeEstimate({ value: 30, low: null, high: null }, "above"), "expected")
    assert.equal(judgeEstimate(null, "above"), null)
    assert.equal(judgeEstimate({ value: Number.NaN, low: null, high: null }, "above"), null)
})

test("several differences that are not pooled: the signs are counted", () => {
    assert.equal(judgeSigns([5, 2, 9, -1], 3), "expected")
    assert.equal(judgeSigns([5, 2, -9, -1], 3), "unclear")
    assert.equal(judgeSigns([-5, -2, -9, 1], 3), "opposite")
    // a difference of exactly 0 counts for neither side; a question without both groups is left out
    assert.equal(judgeSigns([5, 2, 0, null], 3), "unclear")
    assert.equal(judgeSigns([5, 2, 4, null], 3), "expected")
    assert.equal(judgeSigns([null, null], 3), null)
    assert.equal(judgeSigns([], 3), null)
})

test("every rule finds its number in a simulated class, and no simulated class reads as opposite", () => {
    for (const taskName of Object.keys(directionRules)) {
        if (taskName in HEADLINE_FIELD) continue
        const outcome = directionOf(taskName, defaultConfigOf(taskName), simulate(taskName, defaultConfigOf(taskName)))
        assert.ok(outcome === "expected" || outcome === "unclear", `${taskName}: ${outcome}`)
    }
})

test("the headline rules of the five older tasks read the task's headline value", () => {
    for (const [taskName, field] of Object.entries(HEADLINE_FIELD)) {
        assert.equal(directionRules[taskName].kind, "hero")
        const runs = (values: number[]) => values.map((value) => ({ [field]: value }))
        assert.equal(handmade(taskName, runs([30, 45, 12, 60, 25, 38])), "expected", taskName)
        assert.equal(handmade(taskName, runs([-30, -45, -12, -60, -25, -38])), "opposite", taskName)
        assert.equal(handmade(taskName, runs([-80, 60, -40, 70, -30, 10])), "unclear", taskName)
        // one person has no interval: never opposite
        assert.equal(handmade(taskName, runs([-30])), "unclear", taskName)
        assert.equal(handmade(taskName, []), null, taskName)
    }
})

test("the tasks expected below zero: the simulated class of each lies below", () => {
    for (const taskName of ["mouselab_search", "line_bisection", "snarc"]) {
        const rule = directionRules[taskName]
        assert.ok(rule.kind === "hero" && rule.expected === "below", taskName)
        const simulated = simulate(taskName, defaultConfigOf(taskName))
        const summaries = simulated.rows.filter((row) => !row.excluded).map((row) => row.summary)
        const mean = buildInstructorPresenterData(taskName, summaries, defaultConfigOf(taskName), [])?.hero.metric?.mean
        assert.ok(typeof mean === "number" && mean < 0, `${taskName}: ${mean}`)
        assert.equal(directionOf(taskName, defaultConfigOf(taskName), simulated), "expected", taskName)
    }
})

test("wason selection reads the card of the difference, not the headline share", () => {
    const config = defaultConfigOf("wason_selection")
    const simulated = simulate("wason_selection", config)
    assert.equal(directionOf("wason_selection", config, simulated), "expected")
    // the same persons with the difference turned round: the letter-rule headline stays as it was
    const turned: SimulatedClass = { ...simulated, rows: simulated.rows.map((row) => ({ ...row, summary: { ...row.summary, contentDifference: typeof row.summary.contentDifference === "number" ? -row.summary.contentDifference : row.summary.contentDifference } })) }
    assert.notEqual(directionOf("wason_selection", config, turned), "expected")
})

test("personal values the app shows only per condition: Allais and the Gabor contrast", () => {
    const allais = (pattern: string, strict = true) => ({ pattern, strict, patternADPct: pattern === "AD" ? 100 : 0, patternBCPct: pattern === "BC" ? 100 : 0 })
    const classOf = (patterns: string[]) => patterns.map((pattern) => allais(pattern))
    assert.equal(handmade("allais_choices", classOf(["AD", "AD", "AD", "AC", "BD", "BC", "AD", "AC"])), "expected")
    assert.equal(handmade("allais_choices", classOf(["AD", "BC", "AC", "BD", "AC", "BD"])), "unclear")
    assert.equal(handmade("allais_choices", classOf(["BC", "BC", "BC", "BC", "BC", "AC", "BC", "BC"])), "opposite")
    // persons without two strict choices are left out
    assert.equal(handmade("allais_choices", [allais("AD", false), { strict: true, pattern: null }]), null)

    const gabor = (acc1: number, acc32: number, evaluable = true) => ({ evaluable, accuracy: (acc1 + acc32) / 2, acc1, acc2: acc1, acc4: acc1, acc8: acc32, acc16: acc32, acc32 })
    assert.equal(handmade("gabor_contrast", [gabor(52, 96), gabor(48, 100), gabor(60, 92), gabor(55, 98)]), "expected")
    assert.equal(handmade("gabor_contrast", [gabor(96, 52), gabor(100, 48), gabor(92, 60), gabor(98, 55)]), "opposite")
    assert.equal(handmade("gabor_contrast", [gabor(52, 96, false)]), null)
})

test("the comparison of the versions: the sign follows the versions, medians are never opposite", () => {
    // every version label swapped: the difference changes its sign
    const swapped = (taskName: string, simulated: SimulatedClass, factor: string, a: string, b: string): SimulatedClass => {
        const swap = (assignment: Record<string, string> | null | undefined) => (assignment ? { ...assignment, [factor]: assignment[factor] === a ? b : assignment[factor] === b ? a : assignment[factor] } : assignment)
        return { rows: simulated.rows.map((row) => ({ ...row, assignment: swap(row.assignment) })), assigned: simulated.assigned.map((device) => ({ ...device, assignment: swap(device.assignment)! })) }
    }
    const anchoringConfig = defaultConfigOf("anchoring")
    const anchoring = simulate("anchoring", anchoringConfig)
    assert.equal(directionOf("anchoring", anchoringConfig, anchoring), "expected")
    assert.equal(directionOf("anchoring", anchoringConfig, swapped("anchoring", anchoring, "anchorGroup", "low", "high")), "opposite")

    const endowmentConfig = defaultConfigOf("endowment_hypothetical")
    const endowment = simulate("endowment_hypothetical", endowmentConfig)
    assert.equal(directionOf("endowment_hypothetical", endowmentConfig, endowment), "expected")
    // a difference of medians has no interval
    assert.equal(directionOf("endowment_hypothetical", endowmentConfig, swapped("endowment_hypothetical", endowment, "role", "buy", "sell")), "unclear")

    const easeConfig = defaultConfigOf("ease_of_retrieval")
    const ease = simulate("ease_of_retrieval", easeConfig, 60)
    assert.equal(directionOf("ease_of_retrieval", easeConfig, ease), "expected")
    assert.notEqual(directionOf("ease_of_retrieval", easeConfig, swapped("ease_of_retrieval", ease, "retrievalGroup", "three", "eight")), "expected")

    // a version without answers: nothing to judge
    const oneSided: SimulatedClass = { rows: anchoring.rows.filter((row) => row.assignment?.anchorGroup === "low"), assigned: anchoring.assigned }
    assert.equal(directionOf("anchoring", anchoringConfig, oneSided), null)
})

test("false consensus counts the questions, each with its own two groups", () => {
    const config = defaultConfigOf("false_consensus")
    const simulated = simulate("false_consensus", config, 40)
    const summaries = simulated.rows.filter((row) => !row.excluded).map((row) => row.summary)
    const sets = buildInstructorPresenterData("false_consensus", summaries, config, [])?.subgroupSets ?? []
    assert.equal(sets.length, 4)
    const positive = sets.filter((set) => (set.difference?.estimate ?? 0) > 0).length
    assert.equal(directionOf("false_consensus", config, simulated), positive >= 3 ? "expected" : "unclear")
})

test("the numbers behind the outcome: what each rule reads, named, with the persons behind it", () => {
    const ids = (taskName: string, size = 24) => outcomeOf(taskName, defaultConfigOf(taskName), simulate(taskName, defaultConfigOf(taskName), size)).parts.map((part) => part.id)
    assert.deepEqual(ids("mere_exposure"), ["hero"])
    assert.deepEqual(ids("wason_selection"), ["card:contentDifference"])
    assert.deepEqual(ids("emotional_word_memory"), ["measure:negMixed"])
    assert.deepEqual(ids("gabor_contrast"), ["acc32MinusAcc1"])
    assert.deepEqual(ids("allais_choices"), ["patternADMinusBC"])
    // a task whose status was lifted stores its headline, like every task without a rule
    assert.deepEqual(ids("serial_position"), ["hero"])
    assert.deepEqual(ids("framing"), ["group:risky"])
    assert.equal(ids("anchoring").length, 4)
    assert.ok(ids("anchoring").every((id) => id.startsWith("group:")))
    assert.equal(ids("false_consensus", 40).length, 4)
    assert.ok(ids("false_consensus", 40).every((id) => id.startsWith("set:")))

    // the headline number is the projector's: mean, interval and persons
    const config = defaultConfigOf("mere_exposure")
    const simulated = simulate("mere_exposure", config)
    const summaries = simulated.rows.filter((row) => !row.excluded).map((row) => row.summary)
    const hero = buildInstructorPresenterData("mere_exposure", summaries, config, [])!.hero.metric!
    assert.deepEqual(outcomeOf("mere_exposure", config, simulated).parts, [{ id: "hero", value: hero.mean, low: hero.ciLow, high: hero.ciHigh, n: hero.count }])

    // a difference between the versions counts the persons of both; medians have no interval
    const framing = outcomeOf("framing", defaultConfigOf("framing"), simulate("framing", defaultConfigOf("framing"))).parts[0]
    assert.ok(framing.n > 12 && framing.n <= 24 && framing.low !== null && framing.high !== null)
    const endowment = outcomeOf("endowment_hypothetical", defaultConfigOf("endowment_hypothetical"), simulate("endowment_hypothetical", defaultConfigOf("endowment_hypothetical"))).parts[0]
    assert.deepEqual([endowment.id, endowment.low, endowment.high], ["group:price", null, null])
})

test("a task without a rule has no direction and its headline as the number", () => {
    const runs = [520, 560, 610, 480, 590, 530, 575, 600, 510, 545, 620, 495].map((stroopEffect) => ({ trials: 24, medCongruent: 500, medIncongruent: 500 + stroopEffect / 10, stroopEffect, errCongruent: "2.0", errIncongruent: "4.0" }))
    const outcome = outcomeOf("stroop_short", defaultConfigOf("stroop_short"), { rows: runs.map((summary) => ({ summary, assignment: null, excluded: false })), assigned: [] })
    assert.equal(outcome.direction, null)
    assert.deepEqual(outcome.parts.map((part) => [part.id, part.n]), [["hero", 12]])
    // an experimental task without a direction likewise
    const digitSpan = outcomeOf("digit_span", defaultConfigOf("digit_span"), simulate("digit_span", defaultConfigOf("digit_span")))
    assert.equal(digitSpan.direction, null)
    assert.ok(digitSpan.parts.length <= 1 && digitSpan.parts.every((part) => part.id === "hero"))
    assert.deepEqual(outcomeOf("stroop_short", {}, { rows: [], assigned: [] }), { direction: null, parts: [] })
})

test("what the usage row keeps: only numbers with five persons behind them, at four decimals", () => {
    // v0.34.0 (research clause): five; a session created before keeps ten
    assert.equal(STORED_RESULT_MIN_PERSONS, 5)
    assert.equal(LEGACY_STORED_RESULT_MIN_PERSONS, 10)
    assert.equal(DIRECTION_MIN_PERSONS, 10)
    const part = (id: string, n: number) => ({ id, value: 12.3456789, low: -1.000049, high: 25.99996, n })
    assert.deepEqual(storedClassResult([part("hero", 10)]), { parts: [{ id: "hero", value: 12.3457, low: -1, high: 26, n: 10 }] })
    assert.deepEqual(storedClassResult([part("hero", 5)]), { parts: [{ id: "hero", value: 12.3457, low: -1, high: 26, n: 5 }] })
    assert.equal(storedClassResult([part("hero", 4)]), null)
    assert.equal(storedClassResult([]), null)
    // v0.34.0: the settings and the values per condition, each with five persons behind it
    const condition = (id: string, n: number) => ({ id, mean: 512.34567, sd: 40.123456, low: 500.11111, high: 524.99999, n })
    assert.deepEqual(storedClassResult([part("hero", 6)], { conditions: [condition("plot:congruent", 6), condition("plot:incongruent", 4)], settings: { trialsCount: 24 } }), {
        parts: [{ id: "hero", value: 12.3457, low: -1, high: 26, n: 6 }],
        conditions: [{ id: "plot:congruent", mean: 512.3457, sd: 40.1235, low: 500.1111, high: 525, n: 6 }],
        settings: { trialsCount: 24 }
    })
    // conditions alone are kept, settings alone are not a class value
    assert.deepEqual(storedClassResult([], { conditions: [condition("group:x:a", 5)] }), { parts: [], conditions: [{ id: "group:x:a", mean: 512.3457, sd: 40.1235, low: 500.1111, high: 525, n: 5 }], settings: null })
    assert.equal(storedClassResult([], { conditions: [], settings: { trialsCount: 24 } }), null)
    // read from the numbers the dashboard shows: the series of the class figure
    const stroopRuns = Array.from({ length: 12 }, (_, index) => ({
        trials: 24, medCongruent: 500 + index * 5, medIncongruent: 560 + index * 7, stroopEffect: 60 + index * 2,
        errCongruent: "2.0", errIncongruent: "4.0", suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
    }))
    const stroopPresenter = buildInstructorPresenterData("stroop_short", stroopRuns, defaultConfigOf("stroop_short"), [])
    const values = conditionValues(stroopPresenter, null)
    assert.deepEqual(values.map((value) => [value.id, value.n, value.mean]), [["plot:congruent", 12, 527.5], ["plot:incongruent", 12, 598.5]])
    assert.ok(values.every((value) => value.sd !== null && value.sd > 0 && value.low !== null && value.high !== null && value.low < value.mean && value.mean < value.high))
    assert.deepEqual(conditionValues(null as never, null), [])
    // a session created before the clause: ten, and nothing per condition
    assert.equal(storedClassResult([part("hero", 9)], { minPersons: LEGACY_STORED_RESULT_MIN_PERSONS }), null)
    assert.deepEqual(storedClassResult([part("hero", 10)], { minPersons: LEGACY_STORED_RESULT_MIN_PERSONS }), { parts: [{ id: "hero", value: 12.3457, low: -1, high: 26, n: 10 }] })
    // per number: a question with few persons is left out, the others stay
    assert.deepEqual(storedClassResult([part("set:P1", 31), part("set:P2", 4), { id: "group:price", value: 40, low: null, high: null, n: 22 }])?.parts.map((kept) => [kept.id, kept.low]), [["set:P1", -1], ["group:price", null]])
})
