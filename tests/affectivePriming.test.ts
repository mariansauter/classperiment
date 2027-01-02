import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign, hasCondition } from "../src/lib/assignment"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    AFP_CELLS,
    AFP_SEQUENCE_CONSTRAINTS,
    buildPracticeItems,
    buildRunPlan,
    buildSectionItems,
    classifyTrial,
    computeAffectivePrimingSummary,
    satisfiesAfpConstraints,
    sideForKey,
    sideForValence,
    valenceForSide,
    type AfpCell,
    type AfpEndRecord,
    type AfpItem,
    type AfpRecord,
    type AfpTrial
} from "../src/lib/tasks/affectivePrimingLogic"
import { AFP_MATERIAL, AFP_MATERIAL_SPEC, AFP_MATERIALS, afpMaterialFor, afpMaterialOf, allMaterialWords, type AfpLanguage } from "../src/lib/tasks/affectivePrimingMaterials"
import { getLocalizedResponseButtons, getLocalizedTaskCatalogEntry } from "../src/lib/tasks/catalog"
import { buildInstructorPresenterData, buildPairedContrast, deriveMainResultCounts, hasPresenterInterval, SMALL_SAMPLE_LIMIT } from "../src/lib/tasks/instructorPresenter"
import { createKeyPressTracker } from "../src/lib/tasks/keyPressGuard"
import { materialBadgeFor, materialNoticeFor } from "../src/lib/tasks/material/notices"
import { resolveMaterial } from "../src/lib/tasks/material/resolve"
import { withSummaryLocaleFields } from "../src/lib/tasks/material/summaryFields"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { provideAllRuntimeCopy } from "../src/lib/tasks/runtimeCopy/all"
import { lookupRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy/index"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { getTaskLibraryInfo, TASK_LIBRARY_CATEGORIES } from "../src/lib/tasks/taskLibrary"
import { AFP_STRUCTURE, AFP_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { arrangeSequence, drawSeed, longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { checkPhaseTiming, isPhaseDue, measurePhaseDurations, type PhaseSpec } from "../src/lib/tasks/trialPhases"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

// --- helpers ------------------------------------------------------------------

type Answer = { rtMs: number | null; correct?: boolean; timeout?: boolean; technical?: AfpTrial["technical"] }

function trialOf(item: AfpItem, index: number, answer: Answer, overrides: Partial<AfpTrial> = {}): AfpTrial {
    const correct = answer.correct ?? true
    const response = answer.rtMs === null || answer.timeout || answer.technical ? null : correct ? item.targetValence : item.targetValence === "positive" ? "negative" : "positive"
    return {
        ...item,
        trialIndex: index,
        section: Math.floor(index / 32) + 1,
        isPractice: false,
        practiceRound: null,
        position: (index % 32) + 1,
        side: response === null ? null : sideForValence(response, "positiveLeft"),
        response,
        correct: response !== null && correct,
        rtMs: answer.technical || answer.timeout ? null : answer.rtMs,
        timeout: answer.timeout === true,
        technical: answer.technical ?? null,
        inputMode: response === null ? null : "key",
        earlyPresses: 0,
        primeMs: 200,
        blankMs: 100,
        timestampIso: "2026-10-13T10:00:00.000Z",
        ...overrides
    }
}

function endRecord(overrides: Partial<AfpEndRecord> = {}): AfpEndRecord {
    return { kind: "end", practiceRounds: 1, practiceCorrect: [11], keyMapping: "positiveLeft", orderSeed: 12345, materialVersion: "de-1", uiLanguage: "de", ...overrides }
}

// 96 main trials in the order of a run plan; the policy answers each
function runMain(policy: (item: AfpItem, index: number) => Answer, seed = 7): AfpTrial[] {
    return buildRunPlan(seed).sections.flat().map((item, index) => trialOf(item, index, policy(item, index)))
}

const CELL_RT: Record<AfpCell, number> = { PP: 600, NN: 620, PN: 650, NP: 670 }

// --- material -------------------------------------------------------------------

test("the material: the specification's lists in index order, the practice set apart, 36 distinct strings, version de-1", () => {
    assert.deepEqual(AFP_MATERIAL.primes.positive, ["Urlaub", "Geschenk", "Erfolg", "Frieden", "Musik", "Sonne", "Lachen", "Blume"])
    assert.deepEqual(AFP_MATERIAL.primes.negative, ["Unfall", "Betrug", "Folter", "Krieg", "Müll", "Gift", "Angst", "Verlust"])
    assert.deepEqual(AFP_MATERIAL.targets.positive, ["angenehm", "freundlich", "schön", "wunderbar", "heiter", "liebenswert", "erfreulich", "herrlich"])
    assert.deepEqual(AFP_MATERIAL.targets.negative, ["unangenehm", "grausam", "hässlich", "schrecklich", "traurig", "abstoßend", "feindlich", "elend"])
    assert.deepEqual(AFP_MATERIAL.practice.primes, { positive: ["Glück", "Kuss"], negative: ["Schmerz", "Streit"] })
    assert.deepEqual(AFP_MATERIAL.practice.targets, { positive: ["nett", "toll"], negative: ["mies", "bitter"] })
    const words = allMaterialWords()
    assert.equal(words.length, 40)
    assert.equal(new Set(words).size, 40)
    assert.equal(AFP_MATERIAL.version, "de-1")
    assert.equal(AFP_MATERIAL.language, "de")
    // the practice words never appear in the main lists
    const main = new Set([...AFP_MATERIAL.primes.positive, ...AFP_MATERIAL.primes.negative, ...AFP_MATERIAL.targets.positive, ...AFP_MATERIAL.targets.negative])
    assert.equal(main.size, 32)
    for (const word of [...AFP_MATERIAL.practice.primes.positive, ...AFP_MATERIAL.practice.primes.negative, ...AFP_MATERIAL.practice.targets.positive, ...AFP_MATERIAL.practice.targets.negative]) assert.ok(!main.has(word), word)
})

test("no material word is changed by the German or English runtime replacement tables", () => {
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of sections) {
            const table = getRuntimeReplacementTable(locale, "affective_priming", section)
            for (const word of allMaterialWords()) {
                assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
            }
        }
    }
    // the pure replacement is the one the runtime uses: an exact entry and a substring entry
    assert.equal(applyRuntimeReplacements("Correct", getRuntimeReplacementTable("de", "affective_priming", "runner")), "Richtig")
    assert.equal(applyRuntimeReplacements("Section ", getRuntimeReplacementTable("de", "affective_priming", "runner")), "Abschnitt ")
})

// --- pairing ----------------------------------------------------------------------

test("pairing: 96 trials, 24 per cell, 8 per cell per section, prime i with target (i + r) mod 8", () => {
    const sections = [0, 1, 2].map((section) => buildSectionItems(section))
    const all = sections.flat()
    assert.equal(all.length, 96)
    for (const [r, items] of sections.entries()) {
        assert.equal(items.length, 32)
        for (const cell of AFP_CELLS) {
            const cellItems = items.filter((entry) => entry.cell === cell)
            assert.equal(cellItems.length, 8, `${r}/${cell}`)
            for (const entry of cellItems) {
                assert.equal(entry.targetIndex, (entry.primeIndex + r) % 8)
                assert.equal(entry.prime, AFP_MATERIAL.primes[entry.primeValence][entry.primeIndex])
                assert.equal(entry.target, AFP_MATERIAL.targets[entry.targetValence][entry.targetIndex])
                assert.equal(entry.match, entry.primeValence === entry.targetValence)
            }
        }
    }
    for (const cell of AFP_CELLS) assert.equal(all.filter((entry) => entry.cell === cell).length, 24)
    const count = (values: string[]) => values.reduce<Record<string, number>>((acc, value) => ({ ...acc, [value]: (acc[value] ?? 0) + 1 }), {})
    const primes = count(all.map((entry) => entry.prime))
    const targets = count(all.map((entry) => entry.target))
    assert.equal(Object.keys(primes).length, 16)
    assert.equal(Object.keys(targets).length, 16)
    for (const value of [...Object.values(primes), ...Object.values(targets)]) assert.equal(value, 6)
    // every target three times matching and three times mismatching
    for (const target of Object.keys(targets)) {
        assert.equal(all.filter((entry) => entry.target === target && entry.match).length, 3, target)
        assert.equal(all.filter((entry) => entry.target === target && !entry.match).length, 3, target)
    }
    // no pair of words twice
    assert.equal(new Set(all.map((entry) => `${entry.prime}|${entry.target}`)).size, 96)
})

test("practice: 12 trials, 3 per cell, the pairs (1,1), (2,2), (1,2) of the practice set", () => {
    const items = buildPracticeItems()
    assert.equal(items.length, 12)
    for (const cell of AFP_CELLS) {
        const cellItems = items.filter((entry) => entry.cell === cell)
        assert.deepEqual(cellItems.map((entry) => [entry.primeIndex, entry.targetIndex]), [[0, 0], [1, 1], [0, 1]])
    }
    assert.deepEqual(items.filter((entry) => entry.cell === "PN").map((entry) => `${entry.prime}-${entry.target}`), ["Glück-mies", "Kuss-bitter", "Glück-bitter"])
    assert.deepEqual(items.filter((entry) => entry.cell === "NP").map((entry) => `${entry.prime}-${entry.target}`), ["Schmerz-nett", "Streit-toll", "Schmerz-toll"])
})

// --- the order ------------------------------------------------------------------------

test("order over 10,000 seeds: every section and both practice rounds keep the constraints, with their own items", () => {
    const sectionKeys = [0, 1, 2].map((section) => buildSectionItems(section).map((entry) => `${entry.prime}|${entry.target}`).sort().join(","))
    const practiceKey = buildPracticeItems().map((entry) => `${entry.prime}|${entry.target}`).sort().join(",")
    let practiceOrdersDiffer = 0
    for (let seed = 1; seed <= 10000; seed++) {
        const plan = buildRunPlan(seed)
        assert.equal(plan.sections.length, 3)
        for (const [index, section] of plan.sections.entries()) {
            assert.equal(section.length, 32)
            assert.ok(satisfiesAfpConstraints(section), `seed ${seed} section ${index}`)
            assert.equal(section.map((entry) => `${entry.prime}|${entry.target}`).sort().join(","), sectionKeys[index])
        }
        assert.equal(plan.practice.length, 2)
        for (const round of plan.practice) {
            assert.ok(satisfiesAfpConstraints(round), `seed ${seed} practice`)
            assert.equal(round.map((entry) => `${entry.prime}|${entry.target}`).sort().join(","), practiceKey)
        }
        if (plan.practice[0].map((entry) => entry.prime + entry.target).join() !== plan.practice[1].map((entry) => entry.prime + entry.target).join()) practiceOrdersDiffer++
    }
    // the repeat re-orders the same set
    assert.ok(practiceOrdersDiffer > 9900)
})

test("the order is reproducible from its seed and independent of the key mapping", () => {
    const a = buildRunPlan(424242)
    const b = buildRunPlan(424242)
    assert.deepEqual(a, b)
    assert.notDeepEqual(buildRunPlan(424243).sections, a.sections)
})

test("the generic sequencer: run limits and no-repeat fields, the backtracking fallback, impossible constraints", () => {
    const random = seededRandom(99)
    // 12 a and 12 b, at most 2 in a row
    const items = Array.from({ length: 24 }, (_, index) => ({ kind: index < 12 ? "a" : "b", word: `w${index % 6}` }))
    const constraints = { runs: [{ value: (item: { kind: string }) => item.kind, maxRun: 2 }], noRepeat: [(item: { word: string }) => item.word] }
    for (let round = 0; round < 500; round++) {
        const order = arrangeSequence(items, constraints, random)
        assert.equal(order.length, 24)
        assert.ok(longestRun(order, (item) => item.kind) <= 2)
        assert.ok(satisfiesConstraints(order, constraints))
    }
    // no forward attempts: the backtracking search alone finds an order
    const searched = arrangeSequence(items, constraints, random, { attempts: 0 })
    assert.ok(satisfiesConstraints(searched, constraints))
    // impossible (three a, max run 1, nothing else): a plain shuffle of the same items
    const impossible = arrangeSequence(["a", "a", "a"].map((kind) => ({ kind })), { runs: [{ value: (item: { kind: string }) => item.kind, maxRun: 1 }] }, random, { attempts: 3, maxSteps: 50 })
    assert.equal(impossible.length, 3)
    // seeds
    assert.deepEqual(Array.from({ length: 5 }, seededRandom(1)), Array.from({ length: 5 }, seededRandom(1)))
    for (let index = 0; index < 1000; index++) {
        const seed = drawSeed()
        assert.ok(Number.isInteger(seed) && seed >= 1 && seed <= 2147483647)
    }
    assert.equal(AFP_SEQUENCE_CONSTRAINTS.runs?.length, 2)
})

// --- responses ----------------------------------------------------------------------------

test("key mapping: F means positive for positiveLeft and negative for positiveRight; other keys never answer", () => {
    assert.equal(valenceForSide("F", "positiveLeft"), "positive")
    assert.equal(valenceForSide("J", "positiveLeft"), "negative")
    assert.equal(valenceForSide("F", "positiveRight"), "negative")
    assert.equal(valenceForSide("J", "positiveRight"), "positive")
    assert.equal(sideForValence("positive", "positiveRight"), "J")
    assert.equal(sideForKey("f"), "F")
    assert.equal(sideForKey("J"), "J")
    assert.equal(sideForKey(" "), null)
    assert.equal(sideForKey("k"), null)
})

test("held keys: auto-repeats and keys still down never answer; side buttons are new presses every time", () => {
    const tracker = createKeyPressTracker()
    assert.equal(tracker.keyDown({ key: "f", code: "KeyF", isTrusted: true }), true)
    // held: a repeat with and without the flag
    assert.equal(tracker.keyDown({ key: "f", code: "KeyF", isTrusted: true, repeat: true }), false)
    assert.equal(tracker.keyDown({ key: "F", code: "KeyF", isTrusted: true }), false)
    tracker.keyUp({ key: "F", code: "KeyF", isTrusted: true })
    assert.equal(tracker.keyDown({ key: "f", code: "KeyF", isTrusted: true }), true)
    // the side buttons send synthetic keydowns without keyup
    assert.equal(tracker.keyDown({ key: "J", isTrusted: false }), true)
    assert.equal(tracker.keyDown({ key: "J", isTrusted: false }), true)
    // a lost focus forgets the keys held
    tracker.reset()
    assert.equal(tracker.isHeld({ key: "f", code: "KeyF" }), false)
    assert.equal(tracker.keyDown({ key: "f", code: "KeyF", isTrusted: true }), true)
})

test("timing: phases switch one frame ahead; a prime or blank phase more than 50 ms off makes the trial technically invalid", () => {
    assert.equal(isPhaseDue(0, 183.4, 16.7, 200), true)
    assert.equal(isPhaseDue(0, 170, 16.7, 200), false)
    const phases: PhaseSpec<"fixation" | "prime" | "blank" | "target">[] = [
        { id: "fixation", durationMs: 400 },
        { id: "prime", durationMs: 200 },
        { id: "blank", durationMs: 100 },
        { id: "target", durationMs: null }
    ]
    assert.deepEqual(measurePhaseDurations(phases, { fixation: 0, prime: 400.4, blank: 600.8, target: 701 }), { fixation: 400, prime: 200, blank: 100 })
    const late = checkPhaseTiming(phases, { fixation: 0, prime: 400, blank: 651, target: 751 }, ["prime", "blank"], 50)
    assert.deepEqual(late.outOfTolerance, ["prime"])
    assert.equal(late.withinTolerance, false)
    assert.equal(checkPhaseTiming(phases, { fixation: 0, prime: 400, blank: 649, target: 798 }, ["prime", "blank"], 50).withinTolerance, true)
    // a phase that never ended is not judged
    assert.equal(checkPhaseTiming(phases, { fixation: 0, prime: 400 }, ["prime", "blank"], 50).withinTolerance, true)
    assert.equal(AFP_TIMING.TIMING_TOLERANCE_MS, 50)
})

// --- scoring --------------------------------------------------------------------------------

test("categories are exclusive in the order technical, timeout, fast, error, usable; 200 and 1800 ms are usable", () => {
    assert.equal(classifyTrial({ technical: "timing", timeout: true, rtMs: null, correct: false }), "technical")
    assert.equal(classifyTrial({ technical: null, timeout: true, rtMs: null, correct: false }), "timeout")
    assert.equal(classifyTrial({ technical: null, timeout: false, rtMs: 1801, correct: true }), "timeout")
    assert.equal(classifyTrial({ technical: null, timeout: false, rtMs: 199, correct: false }), "fast")
    assert.equal(classifyTrial({ technical: null, timeout: false, rtMs: 199, correct: true }), "fast")
    assert.equal(classifyTrial({ technical: null, timeout: false, rtMs: 500, correct: false }), "error")
    assert.equal(classifyTrial({ technical: null, timeout: false, rtMs: 200, correct: true }), "usable")
    assert.equal(classifyTrial({ technical: null, timeout: false, rtMs: 1800, correct: true }), "usable")
})

test("scoring on hand-made data: cell medians (odd and even counts), C, I and the difference", () => {
    // every cell: 24 trials; the first 23 usable at the cell's time, the
    // 24th usable at a time that moves the median by half the gap
    const trials = runMain((item) => ({ rtMs: CELL_RT[item.cell] }))
    // PP: one trial 40 ms slower -> even count of 24: median stays 600
    const ppIndex = trials.findIndex((trial) => trial.cell === "PP")
    trials[ppIndex] = { ...trials[ppIndex], rtMs: 640 }
    // NN: one error -> 23 usable (odd), median 620
    const nnIndex = trials.findIndex((trial) => trial.cell === "NN")
    trials[nnIndex] = { ...trials[nnIndex], correct: false, response: "positive" }
    const summary = computeAffectivePrimingSummary([...trials, endRecord()])
    assert.equal(summary.ppRt, 600)
    assert.equal(summary.nnRt, 620)
    assert.equal(summary.pnRt, 650)
    assert.equal(summary.npRt, 670)
    assert.equal(summary.matchRt, 610)
    assert.equal(summary.mismatchRt, 660)
    assert.equal(summary.primingEffect, 50)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.nnUsable, 23)
    assert.equal(summary.nnError, 1)
    assert.equal(summary.accNN, Number(((23 / 24) * 100).toFixed(1)))
    assert.equal(summary.mainTrials, 96)

    // even medians: two values per cell
    const even = computeAffectivePrimingSummary([
        ...[601, 604].map((rt, index) => trialOf(buildSectionItems(0).find((item) => item.cell === "PP")!, index, { rtMs: rt })),
        endRecord()
    ])
    assert.equal(even.ppRt, 602.5)
    assert.equal(even.effectReason, "incomplete")
    assert.equal(even.primingEffect, null)
})

test("a difference of 0 ms is a valid value; a missing value is never 0", () => {
    const flat = computeAffectivePrimingSummary([...runMain(() => ({ rtMs: 640 })), endRecord()])
    assert.equal(flat.primingEffect, 0)
    assert.equal(flat.effectReason, null)
    const none = computeAffectivePrimingSummary([...runMain(() => ({ rtMs: null, timeout: true })), endRecord()])
    assert.equal(none.primingEffect, null)
    assert.equal(none.ppRt, null)
    assert.equal(none.matchRt, null)
    assert.equal(none.accPP, 0)
    assert.equal(none.timeoutCount, 96)
})

test("accuracy: correct first answers over technically valid trials; timeouts not correct, fast correct answers correct", () => {
    const trials = runMain((item, index) => {
        if (item.cell !== "PP") return { rtMs: CELL_RT[item.cell] }
        const nth = index % 4
        return nth === 0 ? { rtMs: 150, correct: true } : nth === 1 ? { rtMs: null, timeout: true } : { rtMs: 600 }
    })
    const pp = trials.filter((trial) => trial.cell === "PP")
    // two technically invalid PP trials: completed, but outside every denominator
    const technicalIndices = trials.map((trial, index) => (trial.cell === "PP" && trial.rtMs === 600 ? index : -1)).filter((index) => index >= 0).slice(0, 2)
    for (const index of technicalIndices) trials[index] = { ...trials[index], technical: "blur", response: null, correct: false, rtMs: null, side: null }
    const summary = computeAffectivePrimingSummary([...trials, endRecord()])
    const fast = pp.filter((trial) => trial.rtMs === 150).length
    const timeouts = pp.filter((trial) => trial.timeout).length
    assert.equal(summary.ppTechnical, 2)
    assert.equal(summary.ppFast, fast)
    assert.equal(summary.ppTimeout, timeouts)
    assert.equal(summary.ppUsable, 24 - 2 - fast - timeouts)
    // fast correct answers count as correct, timeouts do not
    assert.equal(summary.ppCorrect, 22 - timeouts)
    assert.equal(summary.accPP, Number((((22 - timeouts) / 22) * 100).toFixed(1)))
    assert.equal(summary.mainTrials, 96)
    assert.equal(summary.technicalCount, 2)
})

test("validity: 95 trials, 11 usable in a cell, 12 everywhere, two failed practice rounds", () => {
    const full = runMain((item) => ({ rtMs: CELL_RT[item.cell] }))
    const incomplete = computeAffectivePrimingSummary([...full.slice(0, 95), endRecord()])
    assert.equal(incomplete.primingEffect, null)
    assert.equal(incomplete.effectReason, "incomplete")

    // exactly 12 usable in every cell: the other 12 of each cell are errors
    const counts: Record<string, number> = {}
    const twelve = runMain((item) => {
        counts[item.cell] = (counts[item.cell] ?? 0) + 1
        return counts[item.cell] <= 12 ? { rtMs: CELL_RT[item.cell] } : { rtMs: 700, correct: false }
    })
    const valid = computeAffectivePrimingSummary([...twelve, endRecord()])
    assert.equal(valid.effectReason, null)
    assert.equal(valid.primingEffect, 50)
    for (const prefix of ["pp", "nn", "pn", "np"] as const) assert.equal(valid[`${prefix}Usable` as "ppUsable"], 12)

    // 11 in one cell
    const npFirst = twelve.findIndex((trial) => trial.cell === "NP" && trial.correct)
    const eleven = twelve.map((trial, index) => (index === npFirst ? { ...trial, technical: "hidden" as const, response: null, correct: false, rtMs: null } : trial))
    const tooFew = computeAffectivePrimingSummary([...eleven, endRecord()])
    assert.equal(tooFew.npUsable, 11)
    assert.equal(tooFew.primingEffect, null)
    assert.equal(tooFew.effectReason, "tooFewTrials")
    // the cells keep their medians for the personal detail
    assert.equal(tooFew.npRt, 670)

    // two practice rounds below 8 of 12: no main data
    const practiceFailed = computeAffectivePrimingSummary([endRecord({ practiceRounds: 2, practiceCorrect: [6, 7] })])
    assert.equal(practiceFailed.effectReason, "practiceFailed")
    assert.equal(practiceFailed.primingEffect, null)
    assert.equal(practiceFailed.practicePassed, false)
    assert.equal(practiceFailed.practiceCorrect1, 6)
    assert.equal(practiceFailed.practiceCorrect2, 7)
    assert.equal(practiceFailed.mainTrials, 0)
})

test("the summary: at most 60 primitive keys, the run's metadata, no platform quality keys", () => {
    const summary = computeAffectivePrimingSummary([...runMain((item) => ({ rtMs: CELL_RT[item.cell] })), endRecord({ keyMapping: "positiveRight", uiLanguage: "en" })])
    const keys = Object.keys(summary)
    assert.ok(keys.length <= 60, `${keys.length} keys`)
    for (const value of Object.values(summary)) assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value))
    assert.equal(summary.keyMapping, "positiveRight")
    assert.equal(summary.materialVersion, "de-1")
    assert.equal(summary.uiLanguage, "en")
    assert.equal(summary.orderSeed, 12345)
    assert.equal(summary.primeMsMedian, 200)
    assert.equal(summary.blankMsMedian, 100)
    // the task's own rules decide; the platform's suspect and timeout rates stay 0
    assert.ok(!("suspectCount" in summary))
    assert.ok(!("timeoutRate" in summary))
    assert.ok(!("qualityExclude" in summary))
})

// --- design and catalog -------------------------------------------------------------------------

test("the design: one balanced factor keyMapping with two levels, no condition, counts within one of each other", () => {
    const definition = taskDefinitions.affective_priming
    const design = getAssignmentDesign(definition, {})
    assert.deepEqual(design, { counterbalance: [{ key: "keyMapping", levels: ["positiveLeft", "positiveRight"] }] })
    assert.equal(hasCondition(design), false)
    const state = createAssignmentState(design!)
    const counts: Record<string, number> = { positiveLeft: 0, positiveRight: 0 }
    for (let index = 0; index < 41; index++) {
        counts[allocateAssignment(design!, state, `client-${index}`).keyMapping] += 1
        assert.ok(Math.abs(counts.positiveLeft - counts.positiveRight) <= 1)
    }
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.mobileInputMode, "shared_pad")
    assert.equal(definition.landscapeRequired, true)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.getValue({ primingEffect: 0 }), 0)
    assert.equal(definition.distribution.getValue({ primingEffect: null }), null)
})

test("the side buttons follow the key mapping; every other task keeps its catalog buttons", () => {
    const t = (key: string) => (key.endsWith("responseLabels.positive") ? "Positiv" : key.endsWith("responseLabels.negative") ? "Negativ" : key)
    const entry = getLocalizedTaskCatalogEntry("affective_priming", t)!
    assert.deepEqual(getLocalizedResponseButtons(entry, { keyMapping: "positiveLeft" }, t)?.map((button) => [button.key, button.label]), [["F", "Positiv"], ["J", "Negativ"]])
    assert.deepEqual(getLocalizedResponseButtons(entry, { keyMapping: "positiveRight" }, t)?.map((button) => [button.key, button.label]), [["F", "Negativ"], ["J", "Positiv"]])
    // without an assignment: the catalog's buttons
    assert.equal(getLocalizedResponseButtons(entry, null, t), entry.responseButtons)
    const spm = getLocalizedTaskCatalogEntry("semantic_priming", (key) => key)!
    assert.equal(getLocalizedResponseButtons(spm, { version: "1" }, (key) => key), spm.responseButtons)
    // only this task maps its buttons per student
    assert.deepEqual(Object.entries(taskDefinitions).filter(([, definition]) => definition.responseButtonsFor).map(([name]) => name), ["affective_priming"])
})

test("the library: its own category, not judgement and decision (the ready line stays on)", () => {
    const info = getTaskLibraryInfo("affective_priming")!
    assert.equal(info.categoryId, "social_affective")
    assert.ok(TASK_LIBRARY_CATEGORIES.some((category) => category.id === "social_affective"))
    assert.equal(info.isCoreTask, false)
    assert.ok(info.teachingNote?.startsWith("A preceding word can influence the evaluation of the next word."))
    assert.equal(info.discussionQuestions?.length, 3)
    // the principle shown before the task gives nothing away
    assert.doesNotMatch(info.principle, /prim|match|fit|Fazio/i)
})

test("duration: about 3.5 to 4.5 minutes with typical answers", () => {
    const typical = (estimateTaskDurationMs("affective_priming") as number) / 60000
    assert.ok(typical >= 3.5 && typical <= 4.5, `${typical} min`)
    assert.equal(AFP_STRUCTURE.PRACTICE_TRIALS + AFP_STRUCTURE.MAIN_TRIALS, 108)
})

// --- class view ---------------------------------------------------------------------------------

function validSummary(effect: number, base = 600): Record<string, unknown> {
    const pp = base
    const nn = base + 20
    const pn = base + effect
    const np = base + 20 + effect
    return {
        primingEffect: effect, effectReason: null, matchRt: (pp + nn) / 2, mismatchRt: (pn + np) / 2,
        ppRt: pp, nnRt: nn, pnRt: pn, npRt: np, accPP: 95, accNN: 90, accPN: 85, accNP: 80, accuracy: 87.5,
        ppUsable: 20, nnUsable: 20, pnUsable: 20, npUsable: 20, mainTrials: 96, keyMapping: "positiveLeft"
    }
}

const invalidSummary: Record<string, unknown> = { primingEffect: null, effectReason: "tooFewTrials", matchRt: 610, mismatchRt: null, ppRt: 600, nnRt: 620, pnRt: 650, npRt: null, accPP: 90, accuracy: 70, mainTrials: 96 }

test("presenter: the hero is the mean of the valid differences; plot, paired panel and cards come from the same people", () => {
    const summaries = [validSummary(10), validSummary(30), validSummary(50), validSummary(-10), validSummary(20), invalidSummary, { primingEffect: null, effectReason: "practiceFailed", mainTrials: 0 }]
    const presenter = buildInstructorPresenterData("affective_priming", summaries)!
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.mean, 20)
    assert.equal(presenter.hero.metric?.count, 5)
    assert.equal(presenter.plot?.series.map((item) => item.metric?.count).join(), "5,5")
    assert.equal(presenter.plot?.series[0].metric?.mean, 610)
    assert.equal(presenter.plot?.series[1].metric?.mean, 630)
    // cards over the same five people (the invalid one has a PP median, but stays out)
    assert.ok(presenter.cards.every((card) => card.metric === null || card.metric.count === 5))
    assert.equal(presenter.cards.find((card) => card.id === "ppRt")?.metric?.mean, 600)
    assert.deepEqual(presenter.mainResult, { finished: 7, valid: 5, notInMain: 2 })
    assert.equal(presenter.smallGroup, undefined)
    assert.equal(presenter.emptyKey, undefined)
    const paired = buildPairedContrast("affective_priming", summaries)!
    assert.equal(paired.pairs.length, 5)
    // I − C, the second series minus the first
    assert.equal(paired.stats!.meanDiff, 20)
})

test("presenter: nobody valid shows only the empty text; one to four values get the small-group line and one value no interval", () => {
    const empty = buildInstructorPresenterData("affective_priming", [invalidSummary])!
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.emptyStates.affective_priming")
    assert.equal(empty.hero.metric, null)
    assert.equal(empty.plot, null)
    assert.deepEqual(empty.cards, [])
    assert.deepEqual(empty.mainResult, { finished: 1, valid: 0, notInMain: 1 })
    assert.equal(buildInstructorPresenterData("affective_priming", []), null)

    const one = buildInstructorPresenterData("affective_priming", [validSummary(25), invalidSummary])!
    assert.equal(one.smallGroup, true)
    assert.equal(one.hero.metric?.count, 1)
    assert.equal(hasPresenterInterval(one.hero.metric), false)
    for (const series of one.plot?.series ?? []) assert.equal(hasPresenterInterval(series.metric), false)

    const four = buildInstructorPresenterData("affective_priming", [validSummary(10), validSummary(20), validSummary(30), validSummary(40)])!
    assert.equal(four.smallGroup, true)
    assert.equal(hasPresenterInterval(four.hero.metric), true)
    const five = buildInstructorPresenterData("affective_priming", [validSummary(10), validSummary(20), validSummary(30), validSummary(40), validSummary(50)])!
    assert.equal(five.smallGroup, undefined)
    assert.equal(SMALL_SAMPLE_LIMIT, 5)

    // other tasks keep their snapshots without the additions
    const spm = buildInstructorPresenterData("semantic_priming", [{ primingEffect: 20, relatedRt: 600, unrelatedRt: 620 }])!
    assert.equal(spm.emptyKey, undefined)
    assert.equal(spm.smallGroup, undefined)
    assert.equal(spm.mainResult, undefined)
    assert.equal(buildInstructorPresenterData("semantic_priming", [{ primingEffect: null, effectReason: "skipped" }]), null)
})

test("the main-result line: not finished and finished without a valid value, each person counted once", () => {
    // the dashboard knows the started count; the presenter only the finished runs
    const presenter = buildInstructorPresenterData("affective_priming", [
        ...Array.from({ length: 12 }, (_, index) => validSummary(index * 5)),
        invalidSummary, invalidSummary, { primingEffect: null, effectReason: "practiceFailed", mainTrials: 0 }
    ])!
    assert.deepEqual(presenter.mainResult, { finished: 15, valid: 12, notInMain: 3 })
    const counts = deriveMainResultCounts({ started: 20, finished: 15, valid: presenter.mainResult!.valid })
    assert.deepEqual(counts, { started: 20, finished: 15, valid: 12, notFinished: 5, withoutValid: 3, afterReveal: 0 })
    assert.equal(counts.notFinished + counts.withoutValid + counts.afterReveal + counts.valid, counts.started)

    // two of the finished arrived after the reveal: they are neither valid nor without a value
    const late = deriveMainResultCounts({ started: 20, finished: 15, valid: 10, afterReveal: 2 })
    assert.deepEqual(late, { started: 20, finished: 15, valid: 10, notFinished: 5, withoutValid: 3, afterReveal: 2 })
    // a started count below the finished one (pings lost): started follows finished
    assert.deepEqual(deriveMainResultCounts({ started: 3, finished: 5, valid: 4 }), { started: 5, finished: 5, valid: 4, notFinished: 0, withoutValid: 1, afterReveal: 0 })
    // never negative, never more valid than finished
    assert.deepEqual(deriveMainResultCounts({ started: 0, finished: 0, valid: 2, afterReveal: 1 }), { started: 0, finished: 0, valid: 0, notFinished: 0, withoutValid: 0, afterReveal: 0 })
})

// --- simulation ------------------------------------------------------------------------------------

test("simulate class: the difference follows the cells, the counts stay whole, the mapping follows the assignment", () => {
    const seedSummary = computeAffectivePrimingSummary([...runMain((item) => ({ rtMs: CELL_RT[item.cell] })), endRecord()])
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "AFP001", clientId: "seed", summaryId: "seed-1", taskName: "affective_priming", taskVersion: "1.0",
        summary: seedSummary as unknown as Record<string, unknown>,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const random = seededRandom(5)
    for (let index = 0; index < 50; index++) {
        const mapping = index % 2 === 0 ? "positiveLeft" : "positiveRight"
        const event = buildSimulatedSummaryEvent(seed, { rng: random, assignment: { keyMapping: mapping } })
        const summary = event.summary as Record<string, number | string | null>
        const match = ((summary.ppRt as number) + (summary.nnRt as number)) / 2
        const mismatch = ((summary.pnRt as number) + (summary.npRt as number)) / 2
        assert.ok(Math.abs((summary.primingEffect as number) - (mismatch - match)) < 0.11)
        assert.ok(Math.abs((summary.matchRt as number) - match) < 0.06)
        assert.equal(summary.ppUsable, seedSummary.ppUsable)
        assert.equal(summary.mainTrials, 96)
        assert.equal(summary.keyMapping, mapping)
        assert.ok((summary.accPP as number) <= 100)
    }
})

test("simulate class: the practice result, the phase medians and the accuracies stay possible", () => {
    // a perfect seed: 12 of 12 in the practice, every answer correct, phases on plan
    const seedSummary = computeAffectivePrimingSummary([...runMain((item) => ({ rtMs: CELL_RT[item.cell] })), endRecord({ practiceCorrect: [12] })])
    assert.equal(seedSummary.practiceCorrect1, 12)
    assert.equal(seedSummary.accPP, 100)
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "AFP001", clientId: "seed", summaryId: "seed-1", taskName: "affective_priming", taskVersion: "1.0",
        summary: seedSummary as unknown as Record<string, unknown>,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const round1 = (value: number) => Number(value.toFixed(1))
    const random = seededRandom(11)
    for (let index = 0; index < 50; index++) {
        const summary = buildSimulatedSummaryEvent(seed, { rng: random }).summary as Record<string, number | boolean | null>
        assert.ok((summary.practiceCorrect1 as number) <= AFP_STRUCTURE.PRACTICE_TRIALS)
        assert.equal(summary.practiceCorrect1, 12)
        assert.equal(summary.practiceCorrect2, null)
        assert.equal(summary.practicePassed, true)
        assert.ok(Math.abs((summary.primeMsMedian as number) - AFP_TIMING.PRIME_MS) <= AFP_TIMING.TIMING_TOLERANCE_MS)
        assert.ok(Math.abs((summary.blankMsMedian as number) - AFP_TIMING.BLANK_MS) <= AFP_TIMING.TIMING_TOLERANCE_MS)
        assert.equal(summary.timingInvalidCount, 0)
        for (const prefix of ["pp", "nn", "pn", "np"] as const) {
            const valid = (["Timeout", "Fast", "Error", "Usable"] as const).reduce((sum, field) => sum + (summary[`${prefix}${field}`] as number), 0)
            assert.equal(summary[`acc${prefix.toUpperCase()}`], round1(((summary[`${prefix}Correct`] as number) / valid) * 100))
        }
        assert.equal(summary.accuracy, 100)
    }

    // a seed with errors and timeouts: the accuracies follow its counts, not a jitter
    const mixed = computeAffectivePrimingSummary([...runMain((item, index) => (index % 7 === 0 ? { rtMs: 650, correct: false } : index % 11 === 0 ? { rtMs: null, timeout: true } : { rtMs: CELL_RT[item.cell] })), endRecord({ practiceCorrect: [7, 9], practiceRounds: 2 })])
    const mixedSeed: SummaryEvent = { ...seed, summary: mixed as unknown as Record<string, unknown> }
    for (let index = 0; index < 20; index++) {
        const summary = buildSimulatedSummaryEvent(mixedSeed, { rng: random }).summary as Record<string, number | boolean | null>
        assert.equal(summary.accPP, mixed.accPP)
        assert.equal(summary.accNP, mixed.accNP)
        assert.equal(summary.accuracy, mixed.accuracy)
        assert.equal(summary.practiceCorrect1, 7)
        assert.equal(summary.practiceCorrect2, 9)
    }
})

// --- records in the shape the runner writes ----------------------------------------------------------

test("a whole run as the runner records it: practice, 96 trials, the end record", () => {
    const plan = buildRunPlan(31337)
    const records: AfpRecord[] = []
    plan.practice[0].forEach((item, index) => records.push({ ...trialOf(item, records.length, { rtMs: 700 }), section: 0, isPractice: true, practiceRound: 1, position: index + 1 }))
    plan.sections.flat().forEach((item, index) => records.push(trialOf(item, records.length, { rtMs: CELL_RT[item.cell] + (index % 3) })))
    records.push(endRecord({ practiceRounds: 1, practiceCorrect: [12], orderSeed: 31337 }))
    const summary = computeAffectivePrimingSummary(records)
    assert.equal(summary.mainTrials, 96)
    assert.equal(summary.practicePassed, true)
    assert.equal(summary.practiceCorrect1, 12)
    assert.equal(summary.practiceCorrect2, null)
    assert.equal(summary.effectReason, null)
    assert.equal(typeof summary.primingEffect, "number")
    assert.equal(summary.orderSeed, 31337)
})

// --- the further material languages (Batch 10) ---------------------------------------------------------

// the delivered sets beside the German one (English: batch 11; fr, es, it, pt: batch 10; el, pl, tr, zh, ja: December 2026; ar, fa, he, hu: January 2027): the material
// language (pt: the Brazilian set, the material of a pt-BR page) and the version id as delivered
const AFP_FURTHER: ReadonlyArray<{ locale: string; language: AfpLanguage; version: string }> = [
    { locale: "en", language: "en", version: "en-1" },
    { locale: "fr", language: "fr", version: "fr-1" },
    { locale: "es", language: "es", version: "es-1" },
    { locale: "it", language: "it", version: "it-1" },
    { locale: "pt-BR", language: "pt", version: "pt-BR-1" },
    { locale: "el", language: "el", version: "el-1" },
    { locale: "pl", language: "pl", version: "pl-1" },
    { locale: "tr", language: "tr", version: "tr-1" },
    { locale: "zh-CN", language: "zh", version: "zh-1" },
    { locale: "ja", language: "ja", version: "ja-1" },
    { locale: "ar", language: "ar", version: "ar-1" },
    { locale: "fa", language: "fa", version: "fa-1" },
    { locale: "he", language: "he", version: "he-1" },
    { locale: "hu", language: "hu", version: "hu-1" }
]

const afpMainWords = (material: typeof AFP_MATERIAL) => [...material.primes.positive, ...material.primes.negative, ...material.targets.positive, ...material.targets.negative]
const afpPracticeWords = (material: typeof AFP_MATERIAL) => [...material.practice.primes.positive, ...material.practice.primes.negative, ...material.practice.targets.positive, ...material.practice.targets.negative]

test("material languages: a page in en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he or hu gets its own set and version, de and every other locale the German one", () => {
    assert.deepEqual(AFP_MATERIAL_SPEC.variants.map((variant) => [variant.language, variant.version]), [["de", "de-1"], ["en", "en-1"], ["fr", "fr-1"], ["es", "es-1"], ["it", "it-1"], ["pt", "pt-BR-1"], ["el", "el-1"], ["pl", "pl-1"], ["tr", "tr-1"], ["zh", "zh-1"], ["ja", "ja-1"], ["ar", "ar-1"], ["fa", "fa-1"], ["he", "he-1"], ["hu", "hu-1"]])
    assert.equal(AFP_MATERIAL_SPEC.fallback, "de")
    for (const variant of AFP_MATERIAL_SPEC.variants) {
        assert.equal(variant.material.version, variant.version)
        assert.equal(variant.material.language, variant.language)
    }
    for (const { locale, language, version } of AFP_FURTHER) {
        const resolved = resolveMaterial(AFP_MATERIAL_SPEC, locale)
        assert.equal(resolved.materialLanguage, language, locale)
        assert.equal(resolved.version, version, locale)
        assert.equal(resolved.isFallback, false, locale)
        assert.equal(afpMaterialFor(locale), AFP_MATERIALS[language], locale)
        assert.equal(afpMaterialOf(language), AFP_MATERIALS[language], language)
    }
    // the German set, pinned: on de as its own, on every locale without a set as the fallback
    for (const locale of ["de", "de-AT", "zz", "", undefined, null, 7]) {
        assert.equal(afpMaterialFor(locale), AFP_MATERIAL, String(locale))
        assert.equal(afpMaterialFor(locale).version, "de-1")
    }
    assert.equal(resolveMaterial(AFP_MATERIAL_SPEC, "de").isFallback, false)
    // batch 11: an English page (en-US too) runs the English set, no longer the German one
    assert.equal(afpMaterialFor("en-US"), AFP_MATERIALS.en)
    assert.equal(resolveMaterial(AFP_MATERIAL_SPEC, "en").isFallback, false)
    // a stored language without a set of its own reads the German one
    assert.equal(afpMaterialOf("pt-BR"), AFP_MATERIAL)
    assert.equal(afpMaterialOf("nl"), AFP_MATERIAL)
    // the "Task language" notice names the set's language (the hand-edited message of the page), no
    // "Material in ..." badge; the English page says "Task language: English." (batch 11; until then
    // "Task language: German. Please take part ..."), the German page keeps its German sentence
    for (const { locale, language } of AFP_FURTHER.filter((entry) => entry.locale !== "en")) {
        assert.deepEqual(materialNoticeFor("affective_priming", locale), { kind: "message", materialLanguage: language }, locale)
        assert.equal(materialBadgeFor("affective_priming", locale), null, locale)
    }
    assert.deepEqual(materialNoticeFor("affective_priming", "en"), { kind: "text", text: "Task language: English.", materialLanguage: "en" })
    assert.equal(materialBadgeFor("affective_priming", "en"), null)
    assert.deepEqual(materialNoticeFor("affective_priming", "de"), { kind: "text", text: "Aufgabensprache: Deutsch. Bitte nimm teil, wenn du gewöhnliche Wörter in dieser Sprache gut erkennst.", materialLanguage: "de" })
})

test("material languages: every set has the German set's shape (8 + 8 primes, 8 + 8 targets, 2 per practice list kept apart, 40 distinct strings), one lower-case NFC word per item", () => {
    for (const { language } of AFP_FURTHER) {
        const material = AFP_MATERIALS[language]
        for (const list of [material.primes.positive, material.primes.negative, material.targets.positive, material.targets.negative]) assert.equal(list.length, 8, language)
        for (const list of [material.practice.primes.positive, material.practice.primes.negative, material.practice.targets.positive, material.practice.targets.negative]) assert.equal(list.length, 2, language)
        const words = allMaterialWords(material)
        assert.equal(words.length, 40, language)
        assert.equal(new Set(words).size, 40, language)
        // also distinct when case is ignored
        assert.equal(new Set(words.map((word) => word.toLocaleLowerCase(language))).size, 40, language)
        const main = new Set(afpMainWords(material))
        assert.equal(main.size, 32, language)
        for (const word of afpPracticeWords(material)) assert.ok(!main.has(word), `${language}: practice word ${word} in the main lists`)
        for (const word of words) {
            assert.match(word, /^\p{L}+$/u, `${language}: ${word}`)
            assert.equal(word, word.normalize("NFC"), `${language}: ${word}`)
            assert.equal(word, word.toLocaleLowerCase(language), `${language}: ${word}`)
        }
    }
    // the Italian authors' rule, kept by the Greek, Polish, Turkish, Arabic, Persian, Hebrew and Hungarian sets: no word sits inside another word of the set
    for (const own of [allMaterialWords(AFP_MATERIALS.it), allMaterialWords(AFP_MATERIALS.el), allMaterialWords(AFP_MATERIALS.pl), allMaterialWords(AFP_MATERIALS.tr), allMaterialWords(AFP_MATERIALS.ar), allMaterialWords(AFP_MATERIALS.fa), allMaterialWords(AFP_MATERIALS.he), allMaterialWords(AFP_MATERIALS.hu)]) {
        for (const word of own) assert.deepEqual(own.filter((other) => other !== word && other.includes(word)), [], word)
    }
})

test("material languages: pairing, practice and order work the same with every set (each target 3 times matching and 3 times mismatching, constraints over 300 seeds)", () => {
    for (const { language } of AFP_FURTHER) {
        const material = AFP_MATERIALS[language]
        const all = [0, 1, 2].flatMap((section) => buildSectionItems(section, material))
        assert.equal(all.length, 96)
        for (const cell of AFP_CELLS) assert.equal(all.filter((entry) => entry.cell === cell).length, 24, `${language}/${cell}`)
        for (const entry of all) {
            assert.equal(entry.prime, material.primes[entry.primeValence][entry.primeIndex])
            assert.equal(entry.target, material.targets[entry.targetValence][entry.targetIndex])
        }
        for (const target of afpMainWords(material).filter((word) => material.targets.positive.includes(word) || material.targets.negative.includes(word))) {
            assert.equal(all.filter((entry) => entry.target === target && entry.match).length, 3, `${language}: ${target}`)
            assert.equal(all.filter((entry) => entry.target === target && !entry.match).length, 3, `${language}: ${target}`)
        }
        assert.equal(new Set(all.map((entry) => `${entry.prime}|${entry.target}`)).size, 96, language)
        const practice = buildPracticeItems(material)
        assert.equal(practice.length, 12)
        const practiceWords = new Set(afpPracticeWords(material))
        for (const entry of practice) assert.ok(practiceWords.has(entry.prime) && practiceWords.has(entry.target), `${language}: ${entry.prime}-${entry.target}`)
        for (let seed = 1; seed <= 300; seed++) {
            const plan = buildRunPlan(seed, material)
            for (const [index, section] of plan.sections.entries()) assert.ok(satisfiesAfpConstraints(section), `${language} seed ${seed} section ${index}`)
            for (const round of plan.practice) assert.ok(satisfiesAfpConstraints(round), `${language} seed ${seed} practice`)
        }
    }
})

test("material languages: no runtime replacement table of any locale (loaded, both policies) changes a word of any set", () => {
    // the preview locales' tables load on demand in the app; here all of them at once
    provideAllRuntimeCopy()
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of sections) {
            for (const partial of [false, true]) {
                const table = lookupRuntimeReplacementTable(locale, "affective_priming", section, { partial })
                for (const variant of AFP_MATERIAL_SPEC.variants) {
                    for (const word of allMaterialWords(variant.material)) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word} (${variant.language})`)
                }
            }
        }
    }
    assert.ok(RUNTIME_COPY_LOCALES.includes("fr") && RUNTIME_COPY_LOCALES.includes("pt-BR"))
})

test("material languages: a run records its set's version; the summary names the material language the page resolved (the result page's call)", () => {
    for (const { locale, language, version } of [...AFP_FURTHER, { locale: "de", language: "de" as AfpLanguage, version: "de-1" }]) {
        const material = afpMaterialFor(locale)
        const plan = buildRunPlan(4242, material)
        const records: AfpRecord[] = plan.sections.flat().map((item, index) => trialOf(item, index, { rtMs: CELL_RT[item.cell] }))
        records.push(endRecord({ materialVersion: material.version, uiLanguage: locale }))
        const summary = computeAffectivePrimingSummary(records)
        assert.equal(summary.materialVersion, version, locale)
        assert.equal(summary.effectReason, null, locale)
        // as result-page.tsx calls it: the run language is the summary's uiLanguage
        const sent = withSummaryLocaleFields("affective_priming", summary as unknown as Record<string, unknown>, locale, summary.uiLanguage)
        assert.equal(sent.materialLanguage, language, locale)
        assert.equal(sent.uiLocale, locale, locale)
    }
})

test("material languages: the runner takes its words from the page's set, never the German set by hand", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "affective_priming.tsx"), "utf8")
    assert.doesNotMatch(source, /lang="de"/)
    assert.doesNotMatch(source, /AFP_MATERIAL\b/)
    // v0.25: the locale of the session's material language, else the page's (useMaterialLocale)
    assert.match(source, /const materialLocale = useMaterialLocale\("affective_priming"\)/)
    assert.match(source, /useState\(\(\) => afpMaterialFor\(materialLocale\)\)/)
    assert.match(source, /buildRunPlan\(seed, material\)/)
    assert.match(source, /materialVersion: material\.version/)
    // December 2026: the word itself is tagged too, or a device draws Japanese characters in their Chinese shapes
    assert.match(source, /lang=\{materialLangTag\(material\.language\)\} className=\{WORD_CLASS\} data-afp-word=""/)
})
