import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countLevels, createAssignmentState, drawAssignment, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import {
    EC_ANSWERS,
    allEcAssignments,
    buildEcRunPlan,
    computeEcSummary,
    decodeEcPairings,
    decodeEcQuestions,
    decodeEcRatings,
    ecAssignmentFrom,
    ecAssignmentOfKey,
    ecAttributionCounts,
    ecAttributionOutcome,
    ecBlockPhases,
    ecKeyOf,
    ecKeyOfSummary,
    ecMeasuredPhaseMs,
    ecNamesPairedInRun,
    ecPairingsShown,
    ecPhaseId,
    ecRatingCode,
    ecTimingQuality,
    ecWordGroupMeans,
    ecWordValues,
    encodeEcPairings,
    formatEcKey,
    hasEcContrast,
    hasEcSixNames,
    parseEcPhaseId,
    reconcileSimulatedEvaluativeConditioningSummary,
    scoreEcRatings,
    type EcAnswer,
    type EcAssignment,
    type EcEndRecord,
    type EcInterruptReason,
    type EcRecord,
    type EcSkipPoint,
    type EcSummary
} from "../src/lib/tasks/evaluativeConditioningLogic"
import { allEcStimulusStrings, EC_MATERIAL, EC_MATERIAL_SPEC, ecMaterialLanguageOfVersion, ecMaterialOfLanguage, ecMaterialOfVersion, ecRunMaterialLanguage, ecWordIdsOf, isEcMaterialVersion, type EcWordId } from "../src/lib/tasks/evaluativeConditioningMaterials"
import { EC_PRESENTER_KEYS } from "../src/lib/tasks/evaluativeConditioningPresenter"
import { buildInstructorPresenterData, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { materialNoticeFor } from "../src/lib/tasks/material/notices"
import { indexedMaterialLanguage, materialLanguagesOf, resolveMaterial } from "../src/lib/tasks/material/resolve"
import { summaryMaterialLanguage } from "../src/lib/tasks/material/summaryFields"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    EC_MATERIAL_VERSION,
    EC_NAME_IDS,
    EC_NAME_PAIRS,
    EC_STRUCTURE,
    EC_TIMING,
    EC_VALENCE_ORDERS,
    EC_VALENCES,
    taskDefinitions,
    type EcNameId,
    type EcValence,
    type TaskAssignmentDesign
} from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

const TIMESTAMP = "2026-10-20T10:00:00.000Z"
// the server's limits (src/lib/server/summaryEvent.ts) and the task's own target
const SUMMARY_KEY_LIMIT = 50
const SUMMARY_STRING_LIMIT = 400

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8"))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

const DEFAULT: EcAssignment = { valenceOrder: "PUN", namePairs: "RT-LM-SV" }

interface Scenario {
    assignment?: EcAssignment
    seed?: number
    pre?: Partial<Record<EcNameId, number | null>>
    post?: Partial<Record<EcNameId, number | null>>
    // a value for every name (overridden by pre/post)
    preAll?: number
    postAll?: number
    words?: Partial<Record<EcWordId, number | null>>
    wordsAll?: number
    answers?: Partial<Record<EcNameId, EcAnswer | null>>
    interrupted?: { reason: EcInterruptReason; block: 1 | 2; shown: number }
    skippedAt?: EcSkipPoint
    repeat?: boolean
    // the first rating of a name before was interrupted once and asked again
    askedAgain?: EcNameId
}

// A whole run in the plan's orders: the practice, the ratings before, two
// blocks, the ratings after, the words and the questions (an interrupted
// or skipped run stops where it ends)
function run(scenario: Scenario = {}): EcRecord[] {
    const assignment = scenario.assignment ?? DEFAULT
    const seed = scenario.seed ?? 7
    const plan = buildEcRunPlan(assignment, seed)
    const records: EcRecord[] = [{ kind: "rating", phase: "practice", isPractice: true, position: 1, item: "D", value: 1, status: "answered", rtMs: null, mode: "pointer", attempts: 1, timestampIso: TIMESTAMP }]
    const rating = (phase: "pre" | "post" | "word", position: number, item: string, value: number | null | undefined): EcRecord => ({
        kind: "rating", phase, isPractice: false, position, item,
        value: typeof value === "number" ? value : null,
        status: typeof value === "number" ? "answered" : "timeout",
        rtMs: typeof value === "number" ? 900 + position * 10 : null,
        mode: typeof value === "number" ? "pointer" : null,
        attempts: phase === "pre" && item === scenario.askedAgain ? 2 : 1,
        timestampIso: TIMESTAMP
    })
    const valueFor = (map: Partial<Record<string, number | null>> | undefined, all: number | undefined, item: string) => (map && item in map ? map[item] : all ?? 0)
    const end = (extra: Partial<EcEndRecord>): EcEndRecord => ({
        kind: "end", materialVersion: EC_MATERIAL_VERSION, valenceOrder: assignment.valenceOrder, namePairs: assignment.namePairs, seed, uiLanguage: "de",
        pairingComplete: false, studyInterrupted: false, interruptReason: null, interruptBlock: null, skipped: false, skippedAt: null, completed: false,
        repeat: scenario.repeat === true, pauseMs: 4200, viewport: "390x844@3", blocks: [...blocks], ...extra
    })
    const blocks: EcEndRecord["blocks"] = []
    if (scenario.skippedAt === "start") return [end({ skipped: true, skippedAt: "start" })]
    plan.preOrder.forEach((name, index) => records.push(rating("pre", index + 1, name, valueFor(scenario.pre, scenario.preAll, name))))
    if (scenario.skippedAt === "pairings") return [...records, end({ skipped: true, skippedAt: "pairings" })]
    const phaseMs = Array.from({ length: 96 }, (_, index) => [400, 400, 1200, 400][index % 4] + (index === 5 ? 60 : 3))
    if (scenario.interrupted?.block === 1) {
        blocks.push({ block: 1, complete: false, pairingsShown: scenario.interrupted.shown, phaseMs: phaseMs.slice(0, scenario.interrupted.shown * 4) })
        return [...records, end({ studyInterrupted: true, interruptReason: scenario.interrupted.reason, interruptBlock: 1 })]
    }
    blocks.push({ block: 1, complete: true, pairingsShown: 24, phaseMs })
    if (scenario.skippedAt === "pause") return [...records, end({ skipped: true, skippedAt: "pause" })]
    if (scenario.interrupted?.block === 2) {
        blocks.push({ block: 2, complete: false, pairingsShown: scenario.interrupted.shown, phaseMs: [] })
        return [...records, end({ studyInterrupted: true, interruptReason: scenario.interrupted.reason, interruptBlock: 2 })]
    }
    blocks.push({ block: 2, complete: true, pairingsShown: 24, phaseMs: phaseMs.map((value) => value - 3) })
    plan.postOrder.forEach((name, index) => records.push(rating("post", index + 1, name, valueFor(scenario.post, scenario.postAll, name))))
    plan.wordOrder.forEach((word, index) => records.push(rating("word", index + 1, word, valueFor(scenario.words, scenario.wordsAll, word))))
    plan.questionOrder.forEach((name, index) => {
        const answer = scenario.answers && name in scenario.answers ? scenario.answers[name] ?? null : plan.key[name]
        records.push({ kind: "question", position: index + 1, item: name, answer, status: answer === null ? "timeout" : "answered", rtMs: answer === null ? null : 1500, mode: answer === null ? null : "key", attempts: 1, timestampIso: TIMESTAMP })
    })
    return [...records, end({ pairingComplete: true, completed: true })]
}

const summaryOf = (scenario: Scenario = {}) => computeEcSummary(run(scenario)) as unknown as Record<string, unknown>

// a person whose pleasantly paired names rise by `pos` and unpleasantly paired fall by `neg`
function personSummary(assignment: EcAssignment, pos: number, neg: number, seed = 3): Record<string, unknown> {
    const key = ecKeyOf(assignment)
    const post: Partial<Record<EcNameId, number>> = {}
    for (const name of EC_NAME_IDS) post[name] = key[name] === "P" ? pos : key[name] === "U" ? -neg : 0
    return summaryOf({ assignment, seed, preAll: 0, post, words: Object.fromEntries(EC_MATERIAL.words.map((entry) => [entry.id, entry.valence === "P" ? 2 : entry.valence === "U" ? -2 : 0])) })
}

// --- material -------------------------------------------------------------------------------------

test("material: the six names, Daku apart and the twelve own words in the specification's groups (ec-word-de-v1)", () => {
    assert.equal(EC_MATERIAL.version, "ec-word-de-v1")
    assert.deepEqual(EC_NAME_IDS.map((id) => EC_MATERIAL.names[id]), ["Ranu", "Tovi", "Lefa", "Meko", "Suna", "Vepi"])
    assert.equal(EC_MATERIAL.practiceName, "Daku")
    assert.deepEqual(ecWordIdsOf("P").map((id) => EC_MATERIAL.words.find((entry) => entry.id === id)?.word), ["Freude", "Freundschaft", "Geborgenheit", "Fröhlichkeit"])
    assert.deepEqual(ecWordIdsOf("U").map((id) => EC_MATERIAL.words.find((entry) => entry.id === id)?.word), ["Streit", "Ärger", "Ekel", "Enttäuschung"])
    assert.deepEqual(ecWordIdsOf("N").map((id) => EC_MATERIAL.words.find((entry) => entry.id === id)?.word), ["Tisch", "Ordner", "Schalter", "Behälter"])
    assert.equal(new Set(allEcStimulusStrings()).size, 19)
    assert.ok(!Object.values(EC_MATERIAL.names).includes(EC_MATERIAL.practiceName))
})

// --- the assignment -------------------------------------------------------------------------------

test("assignment: 6 valence orders x 15 name partitions map one-to-one onto the 90 assignments of the specification", () => {
    assert.equal(EC_VALENCE_ORDERS.length, 6)
    assert.equal(EC_NAME_PAIRS.length, 15)
    const keys = new Set<string>()
    for (const assignment of allEcAssignments()) {
        const key = ecKeyOf(assignment)
        for (const valence of EC_VALENCES) assert.equal(EC_NAME_IDS.filter((name) => key[name] === valence).length, 2)
        keys.add(formatEcKey(key))
        // the inverse gives the same factors back
        assert.deepEqual(ecAssignmentOfKey(key), assignment)
    }
    assert.equal(keys.size, 90)
    // every way to choose two pleasant names, two of the rest unpleasant and the rest neutral: 15 x 6 = 90
    assert.equal(keys.size, (6 * 5 / 2) * (4 * 3 / 2))
    // every partition is valid: three disjoint pairs in list order, the pair with Ranu first
    for (const pairs of EC_NAME_PAIRS) {
        const names = pairs.replace(/-/g, "").split("")
        assert.deepEqual([...names].sort(), [...EC_NAME_IDS].sort())
        assert.equal(names[0], "R")
        for (const pair of pairs.split("-")) assert.ok(EC_NAME_IDS.indexOf(pair[0] as EcNameId) < EC_NAME_IDS.indexOf(pair[1] as EcNameId))
    }
    assert.equal(formatEcKey(ecKeyOf(DEFAULT)), "Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N")
})

test("assignment: nested server blocks hold every one of the 90 assignments once per 90 starts and none repeats before", () => {
    const design = getAssignmentDesign(taskDefinitions.evaluative_conditioning, {}) as TaskAssignmentDesign
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design.condition, undefined)
    assert.deepEqual(design.counterbalance?.map((factor) => [factor.key, factor.within ?? null]), [["valenceOrder", null], ["namePairs", "valenceOrder"]])
    for (let seed = 1; seed <= 12; seed++) {
        const random = seededRandom(seed)
        const state = createAssignmentState(design)
        const seen = new Set<string>()
        for (let index = 0; index < 180; index++) {
            const assigned = allocateAssignment(design, state, `c${index}`, random)
            const key = `${assigned.valenceOrder}/${assigned.namePairs}`
            if (index < 90) {
                assert.ok(!seen.has(key), `seed ${seed}: ${key} repeated at start ${index + 1}`)
                seen.add(key)
            }
            if (index === 5) assert.deepEqual(countLevels(state, design.counterbalance![0]), Object.fromEntries(EC_VALENCE_ORDERS.map((order) => [order, 1])))
            if (index === 89) assert.equal(seen.size, 90, `seed ${seed}`)
        }
        assert.deepEqual(countLevels(state, design.counterbalance![0]), Object.fromEntries(EC_VALENCE_ORDERS.map((order) => [order, 30])))
    }
    // /try: both factors drawn, uniform over the 90
    const drawn = new Set<string>()
    const random = seededRandom(11)
    for (let index = 0; index < 4000; index++) {
        const assignment = drawAssignment(design, random)
        drawn.add(`${assignment.valenceOrder}/${assignment.namePairs}`)
    }
    assert.equal(drawn.size, 90)
    // a missing or foreign level is drawn on the device
    const local = ecAssignmentFrom({ valenceOrder: "XYZ" }, seededRandom(5))
    assert.ok((EC_VALENCE_ORDERS as readonly string[]).includes(local.valenceOrder) && (EC_NAME_PAIRS as readonly string[]).includes(local.namePairs))
    assert.deepEqual(ecAssignmentFrom({ valenceOrder: "NUP", namePairs: "RV-TS-LM" }), { valenceOrder: "NUP", namePairs: "RV-TS-LM" })
})

// --- the plan -------------------------------------------------------------------------------------

test("plan: for all 90 assignments x 20 seeds every name 8 times, each group word twice with it, 16 per group, two blocks with each name-word once, the constraints kept", () => {
    for (const assignment of allEcAssignments()) {
        for (let seed = 1; seed <= 20; seed++) {
            const plan = buildEcRunPlan(assignment, seed * 7919)
            const all = [...plan.blocks[0], ...plan.blocks[1]]
            assert.equal(all.length, EC_STRUCTURE.PAIRINGS)
            for (const valence of EC_VALENCES) assert.equal(all.filter((pairing) => pairing.valence === valence).length, 16)
            for (const name of EC_NAME_IDS) {
                const own = all.filter((pairing) => pairing.name === name)
                assert.equal(own.length, 8)
                for (const word of ecWordIdsOf(plan.key[name])) assert.equal(own.filter((pairing) => pairing.word === word).length, 2)
                assert.ok(own.every((pairing) => pairing.valence === plan.key[name] && pairing.word[0] === plan.key[name]))
            }
            for (const block of plan.blocks) {
                assert.equal(block.length, 24)
                assert.equal(new Set(block.map((pairing) => `${pairing.name}${pairing.word}`)).size, 24)
                for (const name of EC_NAME_IDS) assert.equal(block.filter((pairing) => pairing.name === name).length, 4)
                assert.ok(longestRun(block, (pairing) => pairing.valence) <= 3)
            }
            // no name twice in a row, at most three of one group in a row, across the pause too
            const constraints = { noRepeat: [(pairing: (typeof all)[number]) => pairing.name], runs: [{ value: (pairing: (typeof all)[number]) => pairing.valence, maxRun: 3 }] }
            assert.ok(satisfiesConstraints(all, constraints), `${assignment.valenceOrder}/${assignment.namePairs} seed ${seed}`)
            assert.deepEqual([...plan.preOrder].sort(), [...EC_NAME_IDS].sort())
            assert.deepEqual([...plan.postOrder].sort(), [...EC_NAME_IDS].sort())
            assert.deepEqual([...plan.questionOrder].sort(), [...EC_NAME_IDS].sort())
            assert.deepEqual([...plan.wordOrder].sort(), EC_MATERIAL.words.map((entry) => entry.id).sort())
        }
    }
})

test("plan: one seed rebuilds every order; the pre and post orders are independent; nothing depends on a rating", () => {
    const first = buildEcRunPlan(DEFAULT, 4242)
    assert.deepEqual(buildEcRunPlan(DEFAULT, 4242), first)
    let differentOrders = 0
    for (let seed = 1; seed <= 200; seed++) {
        const plan = buildEcRunPlan(DEFAULT, seed)
        if (plan.preOrder.join("") !== plan.postOrder.join("")) differentOrders++
    }
    assert.ok(differentOrders > 190, `${differentOrders}`)
    // extreme and missing ratings before: the stored pairing order is the plan's
    const extreme = summaryOf({ seed: 4242, pre: { R: 3, T: -3, L: null, M: 3, S: -3, V: null } })
    const plain = summaryOf({ seed: 4242 })
    assert.equal(extreme.pairingOrder, encodeEcPairings(first.blocks))
    assert.equal(plain.pairingOrder, extreme.pairingOrder)
    // the encoded order decodes to the plan
    assert.deepEqual(decodeEcPairings(extreme.pairingOrder, first.key), first.blocks)
    assert.ok(String(extreme.pairingOrder).length <= SUMMARY_STRING_LIMIT)
})

test("block phases: per pairing 400 ms fixation, 400 ms name, 1200 ms name with word, 400 ms blank (2.4 s), 24 per block", () => {
    const phases = ecBlockPhases()
    assert.equal(phases.length, 24 * 4 + 1)
    assert.equal(phases[phases.length - 1].durationMs, null)
    assert.deepEqual(phases.slice(0, 4).map((phase) => phase.durationMs), [400, 400, 1200, 400])
    assert.equal(phases.slice(0, -1).reduce((sum, phase) => sum + (phase.durationMs ?? 0), 0), 57600)
    assert.deepEqual(parseEcPhaseId(ecPhaseId(13, "word")), { index: 13, step: "word" })
    assert.equal(parseEcPhaseId("end"), null)
    // onsets every 400 / 1200 ms give the planned durations; three pairings shown
    const onsets: Record<string, number> = {}
    let at = 0
    for (let index = 0; index < 3; index++) {
        for (const [step, ms] of [["fixation", 400], ["name", 400], ["word", 1200], ["blank", 400]] as const) {
            onsets[ecPhaseId(index, step)] = at
            at += ms + (index === 1 && step === "word" ? 70 : 0)
        }
    }
    onsets[ecPhaseId(3, "fixation")] = at
    const measured = ecMeasuredPhaseMs(onsets)
    assert.deepEqual(measured.slice(0, 12), [400, 400, 1200, 400, 400, 400, 1270, 400, 400, 400, 1200, 400])
    assert.equal(measured[12], null)
    assert.equal(ecPairingsShown(onsets), 3)
    assert.deepEqual(ecTimingQuality(measured), { maxDeviationMs: 70, offCount: 1 })
})

// --- scoring --------------------------------------------------------------------------------------

test("the specification's worked example: pleasant 0 -> +1, unpleasant 0 -> -1 gives +2; neutral 0 -> 0 stays 0", () => {
    const summary = summaryOf({ preAll: 0, post: { R: 1, T: 1, L: -1, M: -1, S: 0, V: 0 } })
    assert.equal(summary.posChange, 1)
    assert.equal(summary.negChange, -1)
    assert.equal(summary.ecContrast, 2)
    assert.equal(summary.neuChange, 0)
    assert.deepEqual([summary.posPre, summary.posPost, summary.negPre, summary.negPost, summary.neuPre, summary.neuPost], [0, 1, 0, -1, 0, 0])
    assert.ok(hasEcContrast(summary) && hasEcSixNames(summary))
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.complete, true)
    // equal, extreme and opposite changes are valid results
    const opposite = summaryOf({ pre: { R: 3, T: 3, L: -3, M: -3, S: 0, V: 0 }, post: { R: -3, T: -3, L: 3, M: 3, S: 0, V: 0 } })
    assert.equal(opposite.ecContrast, -12)
    const equal = summaryOf({ preAll: 2, postAll: 2 })
    assert.equal(equal.ecContrast, 0)
})

test("a missing rating gives no change for that name and never counts as 0", () => {
    // one pleasantly paired name without a rating before: no contrast, the neutral pair still has its change
    const missingPre = summaryOf({ pre: { R: null }, preAll: 0, postAll: 1 })
    assert.equal(missingPre.posChange, null)
    assert.equal(missingPre.negChange, 1)
    assert.equal(missingPre.ecContrast, null)
    assert.equal(missingPre.posPre, null)
    assert.equal(missingPre.neuChange, 1)
    assert.equal(missingPre.timeoutsPre, 1)
    assert.ok(!hasEcContrast(missingPre))
    // a neutral name missing after: the contrast stands, the three-group figure does not take the person
    const missingNeutral = summaryOf({ preAll: 0, post: { R: 2, T: 2, L: 0, M: 0, S: null, V: 0 } })
    assert.equal(missingNeutral.ecContrast, 2)
    assert.equal(missingNeutral.neuChange, null)
    assert.equal(missingNeutral.neuPre, null)
    assert.ok(hasEcContrast(missingNeutral) && !hasEcSixNames(missingNeutral))
    // the logs keep the timeout as "t", never as a value
    assert.match(String(missingPre.preLog), /(^|\|)Rt(\||$)/)
    assert.ok(decodeEcRatings(missingPre.preLog, "names").some((entry) => entry.item === "R" && entry.value === null && entry.status === "timeout"))
})

test("word check: a group's mean needs three of its four words; attribution answers are scored against the own assignment", () => {
    const words = { P1: 3, P2: 2, P3: null, P4: 1, U1: -3, U2: null, U3: null, U4: -2, N1: 0, N2: 1, N3: 0, N4: -1 } as const
    const summary = summaryOf({ words })
    assert.equal(summary.wordPosMean, 2)
    assert.equal(summary.wordNegMean, null)
    assert.equal(summary.wordNeuMean, 0)
    assert.equal(summary.timeoutsWord, 3)
    assert.deepEqual(ecWordGroupMeans(summary.wordLog), { P: 2, U: null, N: 0 })
    assert.equal(ecWordValues(summary).length, 9)
    // R, T pleasant; L, M unpleasant; S, V neutral (DEFAULT)
    const answered = summaryOf({ answers: { R: "P", T: "U", L: "D", M: null, S: "N", V: "P" } })
    assert.deepEqual([answered.attribCorrect, answered.attribWrong, answered.attribDontKnow, answered.attribMissing], [2, 2, 1, 1])
    assert.equal(answered.timeoutsQuestion, 1)
    assert.deepEqual(ecAttributionCounts(answered), {
        P: { correct: 1, wrong: 1, dontKnow: 0, missing: 0 },
        U: { correct: 0, wrong: 0, dontKnow: 1, missing: 1 },
        N: { correct: 1, wrong: 1, dontKnow: 0, missing: 0 }
    })
    assert.equal(ecAttributionOutcome(null, "P"), "missing")
    assert.equal(ecAttributionOutcome("D", "U"), "dontKnow")
    assert.deepEqual(decodeEcQuestions(answered.questionLog).map((entry) => entry.item).sort(), [...EC_NAME_IDS].sort())
    assert.deepEqual(EC_ANSWERS, ["P", "U", "N", "D"])
})

test("an interrupted pairing phase, a skipped run and a repeat leave the class figures; the ratings before stay", () => {
    const interrupted = summaryOf({ interrupted: { reason: "blur", block: 1, shown: 7 }, preAll: 1 })
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.interruptReason, "blur")
    assert.equal(interrupted.pairingComplete, false)
    assert.equal(interrupted.pairingsShown, 7)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(interrupted.complete, false)
    assert.equal(interrupted.ecContrast, null)
    assert.equal(decodeEcRatings(interrupted.preLog, "names").length, 6)
    assert.equal(interrupted.postLog, null)
    const second = summaryOf({ interrupted: { reason: "stage", block: 2, shown: 12 } })
    assert.equal(second.pairingsShown, 36)
    assert.equal(second.interruptReason, "stage")
    for (const point of ["start", "pairings", "pause"] as const) {
        const skipped = summaryOf({ skippedAt: point })
        assert.equal(skipped.skipped, true)
        assert.equal(skipped.skippedAt, point)
        assert.equal(skipped.qualityExclude, true)
        assert.equal(skipped.pairingComplete, false)
    }
    assert.equal(summaryOf({ skippedAt: "pause" }).pairingsShown, 24)
    const repeat = summaryOf({ repeat: true, preAll: 0, postAll: 1 })
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    // its own values are still computed (the student's own view)
    assert.equal(repeat.ecContrast, 0)
})

test("the student's names table groups by word group only once every name appeared with its words; skipped before the pairings or interrupted early it does not", () => {
    // skipped before the pairings or interrupted at the first fixation: ratings before, no pairing
    for (const summary of [summaryOf({ skippedAt: "pairings", preAll: 1 }), summaryOf({ interrupted: { reason: "hidden", block: 1, shown: 0 }, preAll: 1 })]) {
        assert.equal(summary.pairingsShown, 0)
        assert.equal(decodeEcRatings(summary.preLog, "names").length, 6)
        assert.deepEqual(ecNamesPairedInRun(summary), [])
    }
    assert.deepEqual(ecNamesPairedInRun(summaryOf({ skippedAt: "start" })), [])
    // interrupted early: only the names whose pairing appeared
    const plan = buildEcRunPlan(DEFAULT, 7)
    const first = plan.blocks[0][0].name
    assert.deepEqual(ecNamesPairedInRun(summaryOf({ interrupted: { reason: "blur", block: 1, shown: 1 } })), [first])
    const early = ecNamesPairedInRun(summaryOf({ interrupted: { reason: "blur", block: 1, shown: 3 } }))
    assert.deepEqual(early, EC_NAME_IDS.filter((name) => plan.blocks[0].slice(0, 3).some((pairing) => pairing.name === name)))
    assert.ok(early.length < EC_NAME_IDS.length)
    // a complete first block (skipped in the pause), a complete run: every name
    assert.deepEqual(ecNamesPairedInRun(summaryOf({ skippedAt: "pause" })), [...EC_NAME_IDS])
    assert.deepEqual(ecNamesPairedInRun(summaryOf({ preAll: 0, postAll: 0 })), [...EC_NAME_IDS])
    // without a plan nothing counts as paired
    assert.deepEqual(ecNamesPairedInRun({ pairingsShown: 24, pairingOrder: null }), [])
})

test("summary shape: at most 50 keys, every string within 400 characters, the factors under the factor keys, the logs decode", () => {
    const summary = summaryOf({ askedAgain: "T", preAll: -1, postAll: 2 })
    assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= SUMMARY_STRING_LIMIT, key)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    assert.equal(summary.valenceOrder, "PUN")
    assert.equal(summary.namePairs, "RT-LM-SV")
    assert.equal(summary.ecKey, "Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N")
    assert.equal(summary.materialVersion, "ec-word-de-v1")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.practiceRating, 1)
    assert.equal(summary.interruptedRatings, 1)
    assert.equal(summary.viewport, "390x844@3")
    assert.equal(summary.pauseSeconds, 4.2)
    // the timing: one phase 60 ms off in block 1, one 57 ms off in block 2
    assert.equal(summary.pairingOffCount, 2)
    assert.equal(summary.pairingMaxDevMs, 60)
    // "T" asked again: its code carries "r"
    assert.match(String(summary.preLog), /(^|\|)T-1r@\d+/)
    const names = decodeEcRatings(summary.preLog, "names")
    assert.equal(names.find((entry) => entry.item === "T")?.attempts, 2)
    assert.equal(ecRatingCode({ item: "R", value: 3, status: "answered", rtMs: 812, attempts: 1 }), "R+3@812")
    assert.equal(ecRatingCode({ item: "P2", value: -2, status: "answered", rtMs: null, attempts: 1 }), "P2-2")
    assert.equal(ecRatingCode({ item: "S", value: null, status: "interrupted", rtMs: null, attempts: 2 }), "Sxr")
    // every cell starts with a letter: no spreadsheet formula
    for (const key of ["preLog", "postLog", "wordLog", "questionLog", "pairingOrder", "ecKey"]) assert.match(String(summary[key]), /^[A-Za-z]/)
    assert.deepEqual(ecKeyOfSummary(summary), ecKeyOf(DEFAULT))
})

test("the result page counts the ratings and questions as the run's trials: 30 for a complete run, 6 after an interrupted pairing phase", () => {
    assert.equal(countCompletedTrials(run()), 30)
    assert.equal(countCompletedTrials(run({ interrupted: { reason: "hidden", block: 1, shown: 4 } })), 6)
    assert.equal(countCompletedTrials(run({ skippedAt: "start" })), 0)
    // the blocks travel in the end record
    const end = run().find((record) => record.kind === "end") as EcEndRecord
    assert.deepEqual(end.blocks.map((block) => [block.block, block.complete, block.pairingsShown, block.phaseMs.length]), [[1, true, 24, 96], [2, true, 24, 96]])
})

test("the scoring helper: the four-name set needs the four pleasant and unpleasant names, the six-name set all", () => {
    const key = ecKeyOf({ valenceOrder: "NUP", namePairs: "RS-TV-LM" })
    assert.deepEqual(key, { R: "N", S: "N", T: "U", V: "U", L: "P", M: "P" })
    const scores = scoreEcRatings(key, { pre: { R: 0, S: 0, T: 0, V: 0, L: 0, M: 0 }, post: { T: -2, V: -1, L: 1, M: 2, R: 0 } })
    assert.equal(scores.fourNames, true)
    assert.equal(scores.sixNames, false)
    assert.equal(scores.ecContrast, 3)
    assert.equal(scores.posChange, 1.5)
    assert.equal(scores.negChange, -1.5)
})

// --- the class view --------------------------------------------------------------------------------

const presenterOf = (summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData("evaluative_conditioning", summaries, {}, excluded) as InstructorPresenterSnapshot

test("presenter: the hero is the mean of the personal contrasts with a t-interval and the dots at 0; three before/after groups on -3...+3 from the six-name set", () => {
    const people = [personSummary(DEFAULT, 1, 1), personSummary({ valenceOrder: "UPN", namePairs: "RL-TM-SV" }, 2, 0), personSummary({ valenceOrder: "NPU", namePairs: "RV-TS-LM" }, 0, 1)]
    // a person with a neutral name missing: in the headline, not in the three-group figure
    const partial = summaryOf({ preAll: 0, post: { R: 1, T: 1, L: 0, M: 0, S: null, V: 0 } })
    const presenter = presenterOf([...people, partial])
    assert.equal(presenter.hero.metric?.count, 4)
    assert.equal(Number(presenter.hero.metric?.mean.toFixed(3)), Number(((2 + 2 + 1 + 1) / 4).toFixed(3)))
    assert.ok((presenter.hero.metric?.ciLow ?? 0) < (presenter.hero.metric?.mean ?? 0))
    assert.equal(presenter.hero.value.unitLabelKey, "pages.instructorSession.results.presenter.units.scalePoints")
    assert.deepEqual(presenter.heroDots?.values, [1, 1, 2, 2])
    assert.equal(presenter.heroDots?.reference, 0)
    const plot = presenter.plot!
    assert.equal(plot.domain, "scale")
    assert.deepEqual(plot.range, { min: -3, max: 3 })
    assert.equal(plot.showCounts, true)
    assert.deepEqual(plot.groups?.map((group) => group.seriesIds), [["posPre", "posPost"], ["negPre", "negPost"], ["neuPre", "neuPost"]])
    assert.ok(plot.series.every((series) => series.metric?.count === 3), "the six-name set")
    assert.equal(plot.series.find((series) => series.id === "posPost")?.metric?.mean, 1)
    // the further figure: the four-name set with its own n, on the same axis
    const four = presenter.supplementary?.find((item) => item.id === "fourNames")
    assert.equal(four?.count, 4)
    assert.deepEqual(four?.plot.range, { min: -3, max: 3 })
    assert.equal(four?.plot.domain, "scale")
    assert.ok(four?.plot.series.every((series) => series.metric?.count === 4))
    // the sentence that names both sets
    assert.deepEqual(presenter.annotations?.map((annotation) => [annotation.key, annotation.params]), [[EC_PRESENTER_KEYS.denominators, { four: 4, six: 3 }]])
    // cards with their own n
    const card = (id: string) => presenter.cards.find((item) => item.id === id)
    assert.equal(card("posChange")?.metric?.count, 4)
    assert.equal(card("neuChange")?.metric?.count, 3)
    assert.equal(card("wordPos")?.metric?.mean, 1.5)
    assert.equal(card("wordNeg")?.metric?.mean, -1.5)
    assert.equal(card("wordPos")?.metric?.count, 4)
    assert.equal(card("attribMatching")?.metric?.mean, 6)
    // four values: the small-group line (2 to 9), no single observation
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, EC_PRESENTER_KEYS.smallGroup)
    assert.equal(presenter.singleObservation, undefined)
    // the dots, the methods block and the overview are never published
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.heroDots, undefined)
    assert.equal(stripped.methods, undefined)
    assert.equal(stripped.itemOverview, undefined)
})

test("presenter: one person is a single observation; ten persons have no small-group line; a mean shown as 0 gets the specification's sentence", () => {
    const one = presenterOf([personSummary(DEFAULT, 1, 1)])
    assert.equal(one.singleObservation, true)
    // the same persons in the headline and the figure: one short line
    assert.deepEqual(one.annotations?.map((annotation) => [annotation.key, annotation.params]), [[EC_PRESENTER_KEYS.denominatorsSame, { count: 1 }]])
    assert.equal(one.smallGroup, undefined)
    assert.equal(one.heroNoteKey, undefined)
    const ten = presenterOf(Array.from({ length: 10 }, (_, index) => personSummary(allEcAssignments()[index * 9], index % 3, 1, index + 1)))
    assert.equal(ten.smallGroup, undefined)
    assert.equal(ten.hero.metric?.count, 10)
    const zero = presenterOf([personSummary(DEFAULT, 1, -1), personSummary(DEFAULT, 2, -2, 5)])
    assert.equal(zero.hero.metric?.mean, 0)
    assert.equal(zero.heroNoteKey, EC_PRESENTER_KEYS.heroNote)
    const notZero = presenterOf([personSummary(DEFAULT, 1, 0), personSummary(DEFAULT, 1, 0, 5)])
    assert.equal(notZero.heroNoteKey, undefined)
})

test("presenter: two in the headline but one person with all six names: the figure says it is a single observation, not a class mean", () => {
    // the second person timed out on a neutral name after the pairings
    const presenter = presenterOf([personSummary(DEFAULT, 1, 1), summaryOf({ preAll: 0, post: { S: null } })])
    assert.equal(presenter.hero.metric?.count, 2)
    assert.notEqual(presenter.singleObservation, true)
    assert.ok(presenter.plot?.series.every((item) => item.metric?.count === 1))
    assert.deepEqual(presenter.annotations?.map((annotation) => [annotation.key, annotation.params, annotation.tone]), [[EC_PRESENTER_KEYS.denominatorsSingle, { four: 2 }, "caution"]])
    // two persons in the figure: the sentence with both counts again
    const two = presenterOf([personSummary(DEFAULT, 1, 1), personSummary(DEFAULT, 2, 1, 5), summaryOf({ preAll: 0, post: { S: null } })])
    assert.deepEqual(two.annotations?.map((annotation) => [annotation.key, annotation.params]), [[EC_PRESENTER_KEYS.denominators, { four: 3, six: 2 }]])
})

test("presenter: the specification's empty texts follow the runs; every run left out gives the pairing text", () => {
    // complete pairings but a pleasant name missing before: ratings of the same names missing
    const missing = presenterOf([summaryOf({ pre: { R: null } })])
    assert.equal(missing.hero.metric, null)
    assert.equal(missing.emptyKey, EC_PRESENTER_KEYS.empty)
    // only interrupted / skipped runs: excluded by the quality rule
    const interrupted = summaryOf({ interrupted: { reason: "hidden", block: 1, shown: 3 } })
    const skipped = summaryOf({ skippedAt: "start" })
    const none = presenterOf([], [interrupted, skipped])
    assert.equal(none.emptyKey, EC_PRESENTER_KEYS.noPairing)
    assert.equal(none.methods?.rows.find((row) => row.id === "interruptedHidden")?.amount, 1)
    assert.equal(none.methods?.rows.find((row) => row.id === "skipped")?.amount, 1)
    // the reasons of the counts line
    const counted = presenterOf([personSummary(DEFAULT, 1, 1), summaryOf({ pre: { L: null } })], [interrupted, skipped, summaryOf({ repeat: true })])
    assert.deepEqual(counted.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["interrupted", 1], ["skipped", 1], ["missing", 1]])
})

test("presenter: the methods block counts the denominators, the causes, the timeouts and the attribution answers by actual group; the word overview has the twelve words", () => {
    const people = [
        summaryOf({ preAll: 0, postAll: 0, answers: { R: "P", T: "D", L: "U", M: "N", S: "N", V: null } }),
        summaryOf({ preAll: 0, post: { S: null }, words: { P1: null } })
    ]
    const excluded = [summaryOf({ interrupted: { reason: "width", block: 2, shown: 4 } }), summaryOf({ interrupted: { reason: "blur", block: 1, shown: 2 } }), summaryOf({ repeat: true })]
    const presenter = presenterOf(people, excluded)
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)?.amount
    assert.equal(row("received"), 5)
    assert.equal(row("pairingComplete"), 2)
    assert.equal(row("fourNames"), 2)
    assert.equal(row("sixNames"), 1)
    assert.equal(row("interruptedView"), 1)
    assert.equal(row("interruptedBlur"), 1)
    assert.equal(row("repeats"), 1)
    assert.equal(row("timeoutsPost"), 1)
    assert.equal(row("timeoutsWord"), 1)
    assert.equal(row("attribPcorrect"), 3)
    assert.equal(row("attribPdontKnow"), 1)
    assert.equal(row("attribUwrong"), 1)
    assert.equal(row("attribNmissing"), 1)
    // review F2: the row of German-set runs from English pages stands only while there is one
    assert.equal(presenter.methods?.rows.some((item) => item.id === "englishRuns"), false)
    assert.equal(row("timingOff"), 6)
    const overview = presenter.itemOverview!
    assert.equal(overview.rows.length, 12)
    assert.deepEqual(overview.rows.map((item) => item.label).slice(0, 4), ["Freude", "Freundschaft", "Geborgenheit", "Fröhlichkeit"])
    assert.equal(overview.rows[0].cells[0]?.count, 1)
    assert.equal(overview.rows[1].cells[0]?.count, 2)
    assert.equal(overview.count, 2)
    // the item column is headed "Word", not the truth effect's "Statement"
    assert.equal(overview.itemHeader?.label, "Word")
    assert.equal(lookup(en, overview.itemHeader?.labelKey ?? ""), "Word")
    assert.equal(lookup(de, overview.itemHeader?.labelKey ?? ""), "Wort")
})

test("every label and sentence of the presenter exists in both message catalogs", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/evaluativeConditioningPresenter.ts"), "utf8")
    const keys = [...source.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => match[1])
    assert.ok(keys.length > 40)
    for (const messages of [en, de]) {
        for (const key of keys) assert.equal(typeof lookup(messages, `pages.instructorSession.results.presenter.labels.${key}`), "string", key)
        for (const key of Object.values(EC_PRESENTER_KEYS)) assert.equal(typeof lookup(messages, key), "string", key)
        assert.equal(typeof lookup(messages, "pages.instructorSession.results.presenter.axes.ecRating"), "string")
        assert.equal(typeof lookup(messages, "pages.result.resultCard.heldEvaluativeConditioningInterrupted"), "string")
        assert.equal(typeof lookup(messages, "pages.result.glossary.evaluativeConditioningScale.term"), "string")
        for (const order of EC_VALENCE_ORDERS) assert.equal(typeof lookup(messages, `pages.instructorSession.design.evaluative_conditioning.levels.${order}.name`), "string", order)
        for (const factor of ["valenceOrder", "namePairs"]) {
            assert.equal(typeof lookup(messages, `pages.instructorSession.design.evaluative_conditioning.factors.${factor}`), "string")
            assert.equal(typeof lookup(messages, `pages.instructorSession.design.evaluative_conditioning.factorNames.${factor}`), "string")
        }
    }
    // the specification's sentences, verbatim in German
    assert.equal(lookup(de, EC_PRESENTER_KEYS.empty), "Für den Vorher-Nachher-Vergleich fehlen Bewertungen derselben Namen.")
    assert.equal(lookup(de, EC_PRESENTER_KEYS.noPairing), "Noch keine vollständige Paarungsphase.")
    assert.equal(lookup(de, EC_PRESENTER_KEYS.heroNote), "In dieser Runde zeigt sich keine mittlere Bewertungsänderung")
    assert.equal(lookup(de, EC_PRESENTER_KEYS.smallGroup), "Kleine Gruppe – die Veränderung kann deutlich schwanken")
    assert.equal(lookup(de, "tasks.library.evaluative_conditioning.teachingNote"), "Wiederholte Paarungen können beeinflussen, wie ein zuvor wenig bekannter Name bewertet wird. Unsere Runde misst Veränderungen persönlicher Ratings nach sichtbaren Wortpaarungen. Die Bedeutung der Wörter, bewusstes Wissen über die Paarungen und vermutete Aufgabenabsichten können das Ergebnis beeinflussen. Eine kleine oder fehlende Veränderung ist möglich.")
    assert.equal(lookup(de, "tasks.meta.evaluative_conditioning.displayName"), "Namen und Eindrücke")
    // the counts in the descriptions with plurals ("1 person", not "1 persons")
    for (const key of [EC_PRESENTER_KEYS.fourNames, EC_PRESENTER_KEYS.words]) {
        assert.ok(String(lookup(en, key)).includes("{count, plural, one {# person} other {# persons}}"), key)
        assert.ok(String(lookup(de, key)).includes("{count, plural, one {# Person} other {# Personen}}"), key)
    }
    // the student's class comparison has its own closing line (not "Speed and accuracy ...")
    for (const messages of [en, de]) assert.equal(typeof lookup(messages, "pages.result.classComparison.taskCaptions.evaluative_conditioning"), "string")
})

// --- the definition, the duration, the copy ----------------------------------------------------------

test("the definition: experimental, neutral student name, task buttons in portrait, held until the reveal, closed at the reveal, ranked as an effect by the class mean", () => {
    const definition = taskDefinitions.evaluative_conditioning
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Names and Impressions")
    assert.equal(definition.instructorName, "Evaluative conditioning: names and word pairings")
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.getValue(summaryOf({ preAll: 0, post: { R: 1, T: 1, L: -1, M: -1, S: 0, V: 0 } })), 2)
    assert.equal(definition.distribution.getValue(summaryOf({ pre: { R: null } })), null)
    assert.deepEqual(definition.minStage, { width: 280, height: 250, chrome: { width: 16, height: 40 } })
    assert.equal(taskLibraryInfo.evaluative_conditioning.categoryId, "learning_exec")
    assert.equal(taskLibraryInfo.evaluative_conditioning.discussionQuestions?.length, 3)
})

test("duration: about 3.5 min typical, about 5.6 at the limit (every window and the 1-s note after each timeout); the span 3-5 min, slow up to about 6", () => {
    const typical = estimateTaskDurationMs("evaluative_conditioning") as number
    const limit = estimateTaskDurationMs("evaluative_conditioning", undefined, "limit") as number
    assert.equal(Math.round(typical / 100) / 10, 213.9)
    assert.equal(Math.round(limit / 100) / 10, 338.7)
    // the specification's 277.2 s of the timed parts, with 1 s instead of 200 ms after each of the 30 timeouts
    const timed = 48 * 2400 + 12 * (6000 + 200) + 12 * (4000 + 200) + 6 * (6000 + 200)
    assert.equal(timed, 277200)
    assert.equal(EC_TIMING.NO_RATING_MS - EC_TIMING.RATING_BLANK_MS, 800)
    assert.deepEqual(getTaskDurationRange("evaluative_conditioning"), { min: 3, max: 5, slowMax: 6 })
})

test("the runtime copy never changes a name or a word; the specification's German sentences verbatim", () => {
    const words = allEcStimulusStrings()
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, "evaluative_conditioning", section)
            for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
    const runner = getRuntimeReplacementTable("de", "evaluative_conditioning", "runner")
    const de = (text: string) => applyRuntimeReplacements(text, runner)
    assert.equal(de("Start rating"), "Bewerten starten")
    assert.equal(de("Start pairings"), "Paarungen starten")
    assert.equal(de("Continue"), "Weiter")
    assert.equal(de("Skip task"), "Aufgabe überspringen")
    assert.equal(de("How pleasant does this name seem to you?"), "Wie angenehm wirkt dieser Name auf dich?")
    assert.equal(de("very unpleasant"), "sehr unangenehm")
    assert.equal(de("very pleasant"), "sehr angenehm")
    assert.equal(de("neutral"), "neutral")
    assert.equal(de("No rating recorded"), "Keine Bewertung erfasst")
    assert.equal(de("Which words appeared most often with this name?"), "Welche Wörter erschienen meistens mit diesem Namen?")
    assert.deepEqual(["pleasant words", "unpleasant words", "neutral words", "don't know"].map(de), ["angenehme", "unangenehme", "neutrale", "weiß ich nicht"])
    assert.equal(de("How pleasant do the names seem to you now? Rate each name based on your current impression."), "Wie angenehm wirken die Namen jetzt auf dich? Bewerte jeden Namen nach deinem aktuellen Eindruck.")
    const instructions = getRuntimeReplacementTable("de", "evaluative_conditioning", "instructions")
    assert.equal(applyRuntimeReplacements("First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.", instructions),
        "Zuerst bewertest du einige Fantasienamen. Danach erscheinen Namen zusammen mit Wörtern. Schau dir die Paarungen aufmerksam an. Anschließend bewertest du die Namen noch einmal nach deinem persönlichen Eindruck. Es gibt bei diesen Bewertungen keine richtige oder falsche Antwort.")
    const summary = getRuntimeReplacementTable("de", "evaluative_conditioning", "summary")
    assert.equal(applyRuntimeReplacements("For the before-and-after comparison, ratings of the same names are missing.", summary), "Für den Vorher-Nachher-Vergleich fehlen Bewertungen derselben Namen.")
})

// --- rehearsal -------------------------------------------------------------------------------------

test("simulate class: fresh complete runs of the assigned factors, scored by the task, with a plausible class", () => {
    const seed = summaryOf({ preAll: 0, postAll: 0 })
    const design = getAssignmentDesign(taskDefinitions.evaluative_conditioning, {}) as TaskAssignmentDesign
    const state = createAssignmentState(design)
    const random = seededRandom(31)
    const seedEvent: SummaryEvent = {
        version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "s", taskName: "evaluative_conditioning", taskVersion: "1.0",
        summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 78, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: TIMESTAMP
    }
    const summaries: Array<Record<string, unknown>> = []
    for (let index = 0; index < 30; index++) {
        const assignment = allocateAssignment(design, state, `sim${index}`, random)
        const summary = buildSimulatedSummaryEvent(seedEvent, { assignment, rng: random }).summary as Record<string, unknown>
        assert.equal(summary.valenceOrder, assignment.valenceOrder)
        assert.equal(summary.namePairs, assignment.namePairs)
        assert.equal(summary.complete, true)
        assert.equal(summary.qualityExclude, false)
        assert.ok(Object.keys(summary).length <= SUMMARY_KEY_LIMIT)
        assert.equal(summary.ecKey, formatEcKey(ecKeyOf(assignment as unknown as EcAssignment)))
        summaries.push(summary)
    }
    const values = (key: string) => summaries.map((summary) => summary[key]).filter((value): value is number => typeof value === "number")
    const mean = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length
    assert.ok(values("ecContrast").length >= 20)
    assert.ok(mean(values("ecContrast")) > 0)
    assert.ok(mean(values("wordPosMean")) > 1 && mean(values("wordNegMean")) < -1)
    assert.ok(mean(values("attribCorrect")) > 3)
    const presenter = presenterOf(summaries)
    assert.ok((presenter.hero.metric?.count ?? 0) >= 20)
    const reconciled = reconcileSimulatedEvaluativeConditioningSummary({ valenceOrder: "UNP", namePairs: "RS-TL-MV" }, seed, seededRandom(4)) as unknown as EcSummary
    assert.equal(reconciled.ecKey, "Ranu:U,Tovi:N,Lefa:N,Meko:P,Suna:U,Vepi:P")
    const key = ecKeyOf({ valenceOrder: "UNP", namePairs: "RS-TL-MV" })
    assert.deepEqual(Object.fromEntries(EC_VALENCES.map((valence: EcValence) => [valence, EC_NAME_IDS.filter((name) => key[name] === valence).length])), { P: 2, U: 2, N: 2 })
})

// --- v0.23 (Batch 10): the material of fr, es, it and pt ---------------------------------------------

// English since batch 11 (internal/batch11-english), four further languages since batch 10, Greek, Polish, Turkish, Chinese and Japanese since December 2026, Arabic, Persian, Hebrew and Hungarian since January 2027
const FURTHER_LANGUAGES = [["en", "en", "ec-word-en-v1"], ["fr", "fr", "ec-word-fr-v1"], ["es", "es", "ec-word-es-v1"], ["it", "it", "ec-word-it-v1"], ["pt-BR", "pt", "ec-word-pt-BR-v1"], ["el", "el", "ec-word-el-v1"], ["pl", "pl", "ec-word-pl-v1"], ["tr", "tr", "ec-word-tr-v1"], ["zh-CN", "zh", "ec-word-zh-v1"], ["ja", "ja", "ec-word-ja-v1"], ["ar", "ar", "ec-word-ar-v1"], ["fa", "fa", "ec-word-fa-v1"], ["he", "he", "ec-word-he-v1"], ["hu", "hu", "ec-word-hu-v1"]] as const
// a run of another material version: the same records (the plan depends on the ids only), its own version
const inVersion = (records: EcRecord[], version: string): EcRecord[] => records.map((record) => (record.kind === "end" ? { ...record, materialVersion: version, uiLanguage: version.split("-")[2] } : record))
const summaryIn = (version: string, scenario: Scenario = {}) => computeEcSummary(inVersion(run(scenario), version)) as unknown as Record<string, unknown>

// January 2027: the names in the letters of the language: the letter that stands for each id, and consonant, written vowel, consonant, written vowel
const OWN_LETTERS: Partial<Record<string, { initials: Record<EcNameId, string>; shape: RegExp }>> = {
    ar: { initials: { R: "\u0631", T: "\u062a", L: "\u0644", M: "\u0645", S: "\u0633", V: "\u0641" }, shape: /^[\u0628-\u0647][\u0627\u0648\u064a][\u0628-\u0647][\u0627\u0648\u064a]$/ },
    fa: { initials: { R: "\u0631", T: "\u062a", L: "\u0644", M: "\u0645", S: "\u0633", V: "\u0648" }, shape: /^[\u0628-\u0648\u067e\u0686\u0698\u06a9\u06af][\u0627\u0648\u06cc][\u0628-\u0647\u067e\u0686\u0698\u06a9\u06af][\u0627\u0648\u06cc]$/ },
    he: { initials: { R: "\u05e8", T: "\u05d8", L: "\u05dc", M: "\u05de", S: "\u05e1", V: "\u05d5" }, shape: /^[\u05d0-\u05ea][\u05d0\u05d5\u05d9][\u05d0-\u05ea][\u05d4\u05d5\u05d9]$/ }
}

test("material per language: every variant keeps the German shape (six names by their initials, CVCV, Daku apart, twelve words P1-N4 in group order, 19 different strings) under its own version", () => {
    assert.deepEqual(EC_MATERIAL_SPEC.variants.map((variant) => [variant.language, variant.version]), [["de", "ec-word-de-v1"], ["en", "ec-word-en-v1"], ["fr", "ec-word-fr-v1"], ["es", "ec-word-es-v1"], ["it", "ec-word-it-v1"], ["pt", "ec-word-pt-BR-v1"], ["el", "ec-word-el-v1"], ["pl", "ec-word-pl-v1"], ["tr", "ec-word-tr-v1"], ["zh", "ec-word-zh-v1"], ["ja", "ec-word-ja-v1"], ["ar", "ec-word-ar-v1"], ["fa", "ec-word-fa-v1"], ["he", "ec-word-he-v1"], ["hu", "ec-word-hu-v1"]])
    assert.equal(EC_MATERIAL_SPEC.fallback, "de")
    assert.equal(EC_MATERIAL_SPEC.pooling, "by-version")
    for (const variant of EC_MATERIAL_SPEC.variants) {
        const material = variant.material
        const label = variant.language
        assert.equal(material.version, variant.version, label)
        assert.deepEqual(Object.keys(material.names), [...EC_NAME_IDS], label)
        const letters = OWN_LETTERS[label]
        for (const id of EC_NAME_IDS) {
            if (letters) {
                assert.equal(material.names[id][0], letters.initials[id], `${label}: ${material.names[id]} begins with the letter for ${id}`)
                assert.match(material.names[id], letters.shape, `${label}: ${material.names[id]}`)
                continue
            }
            assert.ok(material.names[id].startsWith(id), `${label}: ${material.names[id]} starts with ${id}`)
            assert.match(material.names[id], /^[A-Z][a-z][a-z][a-z]$/, `${label}: ${material.names[id]}`)
            assert.match(material.names[id], /^[^aeiou][aeiou][^aeiou][aeiou]$/i, `${label}: ${material.names[id]} is CVCV`)
        }
        assert.match(material.practiceName, letters?.shape ?? /^[A-Z][a-z][a-z][a-z]$/, label)
        assert.ok(!Object.values(material.names).includes(material.practiceName), label)
        assert.deepEqual(material.words.map((entry) => entry.id), ["P1", "P2", "P3", "P4", "U1", "U2", "U3", "U4", "N1", "N2", "N3", "N4"], label)
        assert.deepEqual(material.words.map((entry) => entry.valence), material.words.map((entry) => entry.id[0]), label)
        for (const valence of EC_VALENCES) assert.equal(ecWordIdsOf(valence, material).length, 4, `${label}/${valence}`)
        const strings = allEcStimulusStrings(material)
        assert.equal(strings.length, 19, label)
        assert.equal(new Set(strings).size, 19, label)
        assert.equal(new Set(strings.map((text) => text.normalize("NFC").toLocaleLowerCase(variant.language))).size, 19, `${label}: different after normalisation`)
        // one word per item, NFC, no space
        for (const entry of material.words) {
            assert.equal(entry.word, entry.word.normalize("NFC"), `${label}: ${entry.word}`)
            assert.match(entry.word, /^\p{L}+$/u, `${label}: ${entry.word}`)
        }
    }
    // the delivered sets: Spanish replaces Lefa and Meko, the others keep the German names
    assert.deepEqual(EC_NAME_IDS.map((id) => ecMaterialOfLanguage("es").names[id]), ["Ranu", "Tovi", "Lepa", "Mebo", "Suna", "Vepi"])
    for (const language of ["en", "fr", "it", "pt", "el"]) assert.deepEqual(ecMaterialOfLanguage(language).names, EC_MATERIAL.names, language)
    for (const language of ["en", "fr", "es", "it", "pt", "el"]) assert.equal(ecMaterialOfLanguage(language).practiceName, "Daku", language)
    // December 2026: the six names and the practice name of each set (a name that means something in the language is replaced)
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("pl").names[id]), ecMaterialOfLanguage("pl").practiceName], ["Rilu", "Tovi", "Lefa", "Mebo", "Suna", "Vepi", "Daku"])
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("tr").names[id]), ecMaterialOfLanguage("tr").practiceName], ["Ranu", "Tovi", "Lefa", "Mepo", "Suta", "Vepi", "Daku"])
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("zh").names[id]), ecMaterialOfLanguage("zh").practiceName], ["Ranu", "Tovi", "Lefa", "Meko", "Suna", "Vepi", "Dako"])
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("ja").names[id]), ecMaterialOfLanguage("ja").practiceName], ["Ranu", "Tovi", "Lefa", "Mupe", "Semu", "Vepi", "Dimo"])
    // January 2027: six names of their own and Daku for the practice, in the letters of the language
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("ar").names[id]), ecMaterialOfLanguage("ar").practiceName], ["رالو", "تيشا", "لوغي", "موكي", "سوتا", "فيزو", "داكو"])
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("fa").names[id]), ecMaterialOfLanguage("fa").practiceName], ["رافو", "تیسی", "لادو", "موکی", "سانو", "واپی", "داکو"])
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("he").names[id]), ecMaterialOfLanguage("he").practiceName], ["ריגי", "טולו", "לוגה", "מיבו", "סוזה", "ויטי", "דאקו"])
    // Hungarian: three names replaced, Daku for the practice
    assert.deepEqual([...EC_NAME_IDS.map((id) => ecMaterialOfLanguage("hu").names[id]), ecMaterialOfLanguage("hu").practiceName], ["Ranu", "Tovo", "Lefa", "Mebo", "Sigu", "Vepi", "Daku"])
    assert.deepEqual(ecMaterialOfLanguage("en").words.map((entry) => entry.word), ["joy", "friendship", "affection", "delight", "quarrel", "anger", "disgust", "frustration", "cupboard", "folder", "switch", "container"])
    // the English words: lower case a to z, at most 11 letters (the 280 px stimulus box; German up to 12)
    for (const entry of ecMaterialOfLanguage("en").words) {
        assert.match(entry.word, /^[a-z]+$/, entry.word)
        assert.ok(entry.word.length <= 11, entry.word)
    }
    assert.deepEqual(ecMaterialOfLanguage("fr").words.map((entry) => entry.word), ["joie", "amitié", "tendresse", "bonheur", "dispute", "colère", "dégoût", "déception", "table", "placard", "interrupteur", "seau"])
    assert.deepEqual(ecMaterialOfLanguage("es").words.map((entry) => entry.word), ["alegría", "amistad", "cariño", "felicidad", "pelea", "odio", "asco", "decepción", "mesa", "carpeta", "interruptor", "recipiente"])
    assert.deepEqual(ecMaterialOfLanguage("it").words.map((entry) => entry.word), ["gioia", "amicizia", "affetto", "allegria", "litigio", "rabbia", "disgusto", "delusione", "tavolo", "matita", "lampada", "sedia"])
    assert.deepEqual(ecMaterialOfLanguage("pt").words.map((entry) => entry.word), ["alegria", "amizade", "aconchego", "felicidade", "briga", "raiva", "nojo", "decepção", "mesa", "cadeira", "lápis", "copo"])
    assert.deepEqual(ecMaterialOfLanguage("el").words.map((entry) => entry.word), ["γέλιο", "φιλία", "τρυφερότητα", "κέφι", "τσακωμός", "θυμός", "αηδία", "απογοήτευση", "καρέκλα", "φάκελος", "διακόπτης", "ντουλάπι"])
    assert.deepEqual(ecMaterialOfLanguage("pl").words.map((entry) => entry.word), ["radość", "przyjaźń", "czułość", "szczęście", "kłótnia", "złość", "wstręt", "rozczarowanie", "krzesło", "segregator", "szafka", "pojemnik"])
    assert.deepEqual(ecMaterialOfLanguage("tr").words.map((entry) => entry.word), ["mutluluk", "dostluk", "şefkat", "keyif", "kavga", "öfke", "tiksinti", "pişmanlık", "sandalye", "klasör", "çekmece", "kablo"])
    assert.deepEqual(ecMaterialOfLanguage("zh").words.map((entry) => entry.word), ["喜悦", "友谊", "温暖", "欢乐", "争吵", "愤怒", "厌恶", "失望", "桌子", "铅笔", "开关", "纸箱"])
    assert.deepEqual(ecMaterialOfLanguage("ja").words.map((entry) => entry.word), ["喜び", "友情", "安心", "幸せ", "争い", "怒り", "嫌悪", "失望", "本棚", "封筒", "電球", "容器"])
    assert.deepEqual(ecMaterialOfLanguage("ar").words.map((entry) => entry.word), ["سعادة", "صداقة", "أمان", "ضحك", "شجار", "غضب", "تقزز", "إحباط", "طاولة", "ملف", "مسطرة", "علبة"])
    assert.deepEqual(ecMaterialOfLanguage("fa").words.map((entry) => entry.word), ["خوشحالی", "دوستی", "آرامش", "محبت", "دعوا", "عصبانیت", "نفرت", "ناامیدی", "صندلی", "پوشه", "دستگیره", "کابینت"])
    assert.deepEqual(ecMaterialOfLanguage("he").words.map((entry) => entry.word), ["הנאה", "ידידות", "חיבה", "צחוק", "מריבה", "כעס", "גועל", "אכזבה", "שולחן", "קלסר", "מגירה", "מזלג"])
    assert.deepEqual(ecMaterialOfLanguage("hu").words.map((entry) => entry.word), ["öröm", "barátság", "szeretet", "jókedv", "veszekedés", "harag", "undor", "csalódás", "asztal", "mappa", "kapcsoló", "szekrény"])
    // the German pin stays as it was; a language without a set reads the German one (batch 11: "en" has its own)
    assert.equal(ecMaterialOfLanguage("de"), EC_MATERIAL)
    assert.equal(ecMaterialOfLanguage("nl"), EC_MATERIAL)
    assert.notEqual(ecMaterialOfLanguage("en"), EC_MATERIAL)
})

test("a page in en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he or hu gets its own names, words and version; de and de-AT get the German set", () => {
    for (const [locale, language, version] of FURTHER_LANGUAGES) {
        const resolved = resolveMaterial(EC_MATERIAL_SPEC, locale)
        assert.deepEqual([resolved.materialLanguage, resolved.version, resolved.isFallback], [language, version, false], locale)
        assert.equal(resolved.material.version, version, locale)
        assert.deepEqual(indexedMaterialLanguage("evaluative_conditioning", locale), { materialLanguage: language, isFallback: false }, locale)
        assert.equal(summaryMaterialLanguage("evaluative_conditioning", locale), language, locale)
    }
    for (const locale of ["de", "de-AT"]) {
        const resolved = resolveMaterial(EC_MATERIAL_SPEC, locale)
        assert.equal(resolved.material, EC_MATERIAL, locale)
        assert.deepEqual([resolved.materialLanguage, resolved.version], ["de", "ec-word-de-v1"], locale)
        assert.equal(resolved.isFallback, false, locale)
        assert.equal(summaryMaterialLanguage("evaluative_conditioning", locale), "de", locale)
    }
    // batch 11: en and en-US get the English set without the notice (until then the German set with it)
    assert.deepEqual([resolveMaterial(EC_MATERIAL_SPEC, "en-US").version, resolveMaterial(EC_MATERIAL_SPEC, "en-US").isFallback], ["ec-word-en-v1", false])
    assert.equal(materialNoticeFor("evaluative_conditioning", "en"), null)
    assert.equal(materialNoticeFor("evaluative_conditioning", "de"), null)
    assert.deepEqual(materialLanguagesOf("evaluative_conditioning"), ["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"])
    // the stored version leads back to its material; anything else is German
    for (const variant of EC_MATERIAL_SPEC.variants) {
        assert.equal(ecMaterialOfVersion(variant.version), variant.material)
        assert.equal(ecMaterialLanguageOfVersion(variant.version), variant.language)
        assert.equal(isEcMaterialVersion(variant.version), true)
    }
    // unknown versions (until batch 11 the tests used "ec-word-en-v1") read the German set
    for (const value of [undefined, null, "", "ec-word-en-v9", "EC-WORD-DE-V1", 1]) {
        assert.equal(ecMaterialOfVersion(value), EC_MATERIAL)
        assert.equal(ecMaterialLanguageOfVersion(value), "de")
        assert.equal(isEcMaterialVersion(value), false)
    }
})

test("a run in a further language: the same plan and scoring by ids, its version and its own names in the key; the word values under its own words", () => {
    const scenario: Scenario = { preAll: 0, post: { R: 2, T: 1, L: -1, M: -2, S: 0, V: 0 }, words: { P1: 3, U2: -3, N4: 1 }, wordsAll: 0 }
    const german = summaryOf(scenario)
    for (const [, language, version] of FURTHER_LANGUAGES) {
        const material = ecMaterialOfLanguage(language)
        // the plan from the ids: every language draws the same orders
        assert.deepEqual(buildEcRunPlan(DEFAULT, 11, material), buildEcRunPlan(DEFAULT, 11))
        const summary = summaryIn(version, scenario)
        assert.equal(summary.materialVersion, version)
        // the scores equal the German run's
        for (const key of ["ecContrast", "posChange", "negChange", "neuChange", "wordPosMean", "wordNegMean", "wordNeuMean", "preLog", "postLog", "wordLog", "questionLog", "attribCorrect"]) assert.deepEqual(summary[key], german[key], `${language}: ${key}`)
        // the key names the run's own names
        assert.equal(summary.ecKey, formatEcKey(ecKeyOf(DEFAULT), material))
        // the word values carry the language: never a German word's row
        const values = ecWordValues(summary)
        assert.equal(values.length, 12)
        assert.ok(values.every((entry) => entry.itemId.startsWith(`${language}:`)), language)
        assert.deepEqual(values.find((entry) => entry.itemId === `${language}:P1`)?.value, 3)
    }
    assert.equal(summaryIn("ec-word-es-v1", scenario).ecKey, "Ranu:P,Tovi:P,Lepa:U,Mebo:U,Suna:N,Vepi:N")
    // a German run keeps its ids and its key
    assert.equal(german.materialVersion, "ec-word-de-v1")
    assert.equal(german.ecKey, "Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N")
    assert.ok(ecWordValues(german).every((entry) => /^[PUN][1-4]$/.test(entry.itemId)))
})

test("presenter with further languages: the name figures pool the runs, the word table keeps each language's words apart, the runs per version and the mixed note appear only then", () => {
    const people = (version: string, count: number) => Array.from({ length: count }, (_, index) => summaryIn(version, { seed: index + 1, preAll: 0, post: { R: 1, T: 1, L: -1, M: -1, S: 0, V: 0 }, words: { P1: 2 }, wordsAll: 0 }))
    const germanOnly = presenterOf(people("ec-word-de-v1", 3))
    const row = (presenter: InstructorPresenterSnapshot, id: string) => presenter.methods?.rows.find((item) => item.id === id)
    // a German (or English) class: nothing new
    assert.equal(germanOnly.itemOverview?.rows.length, 12)
    assert.deepEqual(germanOnly.itemOverview?.rows.map((item) => item.id), ["P1", "P2", "P3", "P4", "U1", "U2", "U3", "U4", "N1", "N2", "N3", "N4"])
    for (const id of ["runsDe", "runsEn", "runsFr", "runsEs", "runsIt", "runsPt", "runsEl", "runsPl", "runsTr", "runsZh", "runsJa", "runsAr", "runsFa", "runsHe", "runsHu"]) assert.equal(row(germanOnly, id), undefined, id)
    assert.deepEqual(germanOnly.methods?.warnings, [])
    // runs stored from English pages before batch 11 ran the German set (their version): German runs, counted in the
    // row of English screen texts, nothing new otherwise
    const storedEnglish = presenterOf([...people("ec-word-de-v1", 2), ...people("ec-word-de-v1", 1).map((summary) => ({ ...summary, uiLanguage: "en" }))])
    assert.equal(row(storedEnglish, "englishRuns")?.amount, 1)
    assert.equal(row(storedEnglish, "englishRuns")?.label, "Runs from English pages with the German material (before English material existed)")
    assert.equal(lookup(en, row(storedEnglish, "englishRuns")?.labelKey ?? ""), "Runs from English pages with the German material (before English material existed)")
    for (const id of ["runsDe", "runsEn"]) assert.equal(row(storedEnglish, id), undefined, id)
    assert.deepEqual(storedEnglish.methods?.warnings, [])
    assert.deepEqual(storedEnglish.itemOverview?.rows.map((item) => item.id).slice(0, 2), ["P1", "P2"])
    // an English class (batch 11): its own twelve rows under "en:", its own row, not counted as English screen texts
    // over the German set; with a stored German-set run from an English page: both rows and the note
    const english = presenterOf(people("ec-word-en-v1", 3))
    assert.deepEqual(english.itemOverview?.rows.map((item) => item.label).slice(0, 4), ["joy", "friendship", "affection", "delight"])
    assert.ok(english.itemOverview?.rows.every((item) => item.id.startsWith("en:") && item.lang === "en"))
    assert.equal(row(english, "runsEn")?.amount, 3)
    assert.equal(row(english, "runsEn")?.label, "Runs with the English material (ec-word-en-v1)")
    // review F2: no row of German-set runs from English pages while there is none (it showed 0 before the fix)
    assert.equal(row(english, "englishRuns"), undefined)
    assert.deepEqual(english.methods?.warnings, [])
    const englishWithStored = presenterOf([...people("ec-word-en-v1", 2), { ...people("ec-word-de-v1", 1)[0], uiLanguage: "en" }])
    assert.deepEqual([row(englishWithStored, "runsDe")?.amount, row(englishWithStored, "runsEn")?.amount, row(englishWithStored, "englishRuns")?.amount], [1, 2, 1])
    assert.deepEqual(englishWithStored.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    // a French class: only the twelve French rows (no empty German rows before them)
    const french = presenterOf(people("ec-word-fr-v1", 3))
    assert.equal(french.hero.metric?.count, 3)
    assert.equal(french.hero.metric?.mean, 2)
    const frRows = french.itemOverview?.rows.filter((item) => item.id.startsWith("fr:")) ?? []
    assert.equal(frRows.length, 12)
    assert.deepEqual(frRows.map((item) => item.label).slice(0, 4), ["joie", "amitié", "tendresse", "bonheur"])
    assert.ok(frRows.every((item) => item.lang === "fr"))
    assert.equal(frRows[0].cells[0]?.count, 3)
    assert.equal(frRows[0].cells[0]?.mean, 2)
    assert.equal(french.itemOverview?.rows.length, 12)
    assert.equal(french.itemOverview?.rows.some((item) => /^[PUN][1-4]$/.test(item.id)), false)
    assert.equal(french.itemOverview?.rows.some((item) => item.id.startsWith("es:")), false)
    assert.equal(row(french, "runsFr")?.amount, 3)
    assert.equal(row(french, "runsDe"), undefined)
    assert.equal(row(french, "englishRuns"), undefined)
    assert.deepEqual(french.methods?.warnings, [])
    // a mixed class: pooled figures, the words apart, the runs per version and the note
    const mixed = presenterOf([...people("ec-word-de-v1", 2), ...people("ec-word-es-v1", 2), ...people("ec-word-pt-BR-v1", 1)])
    assert.equal(mixed.hero.metric?.count, 5)
    assert.deepEqual([row(mixed, "runsDe")?.amount, row(mixed, "runsEs")?.amount, row(mixed, "runsPt")?.amount, row(mixed, "runsFr"), row(mixed, "runsIt")], [2, 2, 1, undefined, undefined])
    assert.deepEqual(mixed.methods?.warnings.map((warning) => warning.key), [EC_PRESENTER_KEYS.mixedLanguages])
    const cell = (id: string) => mixed.itemOverview?.rows.find((item) => item.id === id)?.cells[0]?.count
    assert.deepEqual([cell("P1"), cell("es:P1"), cell("pt:P1")], [2, 2, 1])
    assert.equal(mixed.itemOverview?.rows.find((item) => item.id === "pt:N3")?.label, "lápis")
    // the HTML lang of the Brazilian words
    assert.equal(mixed.itemOverview?.rows.find((item) => item.id === "pt:N3")?.lang, "pt-BR")
    // the languages of the class only: German, Spanish, Portuguese (12 rows each)
    assert.deepEqual([...new Set(mixed.itemOverview?.rows.map((item) => item.lang))], ["de", "es", "pt-BR"])
    assert.equal(mixed.itemOverview?.rows.length, 36)
    // the method rows keep the order of the material languages
    const ids = mixed.methods?.rows.map((item) => item.id) ?? []
    assert.ok(ids.indexOf("runsDe") < ids.indexOf("runsEs") && ids.indexOf("runsEs") < ids.indexOf("runsPt"))
    // a Greek class (December 2026): its twelve rows under "el:", its own row, no note; the label in both catalogs
    const greek = presenterOf(people("ec-word-el-v1", 2))
    assert.deepEqual(greek.itemOverview?.rows.map((item) => item.label), ecMaterialOfLanguage("el").words.map((entry) => entry.word))
    assert.ok(greek.itemOverview?.rows.every((item) => item.id.startsWith("el:") && item.lang === "el"))
    assert.equal(row(greek, "runsEl")?.amount, 2)
    assert.equal(row(greek, "runsEl")?.label, "Runs with the Greek material (ec-word-el-v1)")
    assert.equal(lookup(en, row(greek, "runsEl")?.labelKey ?? ""), row(greek, "runsEl")?.label)
    assert.deepEqual(greek.methods?.warnings, [])
    // a class in each language of the same month and of the next (ar, fa, he, hu): its own twelve rows and lang tag, its own row, no note; the label in the English catalog
    for (const [language, tag, version, id, label] of [
        ["pl", "pl", "ec-word-pl-v1", "runsPl", "Runs with the Polish material (ec-word-pl-v1)"],
        ["tr", "tr", "ec-word-tr-v1", "runsTr", "Runs with the Turkish material (ec-word-tr-v1)"],
        ["zh", "zh-CN", "ec-word-zh-v1", "runsZh", "Runs with the Chinese material (ec-word-zh-v1)"],
        ["ja", "ja", "ec-word-ja-v1", "runsJa", "Runs with the Japanese material (ec-word-ja-v1)"],
        ["ar", "ar", "ec-word-ar-v1", "runsAr", "Runs with the Arabic material (ec-word-ar-v1)"],
        ["fa", "fa", "ec-word-fa-v1", "runsFa", "Runs with the Persian material (ec-word-fa-v1)"],
        ["he", "he", "ec-word-he-v1", "runsHe", "Runs with the Hebrew material (ec-word-he-v1)"],
        ["hu", "hu", "ec-word-hu-v1", "runsHu", "Runs with the Hungarian material (ec-word-hu-v1)"]
    ]) {
        const own = presenterOf(people(version, 2))
        assert.deepEqual(own.itemOverview?.rows.map((item) => item.label), ecMaterialOfLanguage(language).words.map((entry) => entry.word), language)
        assert.ok(own.itemOverview?.rows.every((item) => item.id.startsWith(`${language}:`) && item.lang === tag), language)
        assert.equal(row(own, id)?.amount, 2, language)
        assert.equal(row(own, id)?.label, label)
        assert.equal(lookup(en, row(own, id)?.labelKey ?? ""), label)
        assert.deepEqual(own.methods?.warnings, [], language)
    }
})

test("presenter: a German class keeps its twelve words, an empty word included, exactly as before; nobody yet: the German words", () => {
    // P2 without a rating in both runs (a timeout): its row stays, empty, between the filled ones
    const people = [1, 2].map((seed) => summaryIn("ec-word-de-v1", { seed, preAll: 0, post: { R: 1, T: 1, L: -1, M: -1, S: 0, V: 0 }, words: { P2: null }, wordsAll: 1 }))
    const overview = presenterOf(people).itemOverview!
    assert.deepEqual(overview.rows.map((item) => item.id), ["P1", "P2", "P3", "P4", "U1", "U2", "U3", "U4", "N1", "N2", "N3", "N4"])
    assert.equal(overview.rows[1].cells[0], null)
    assert.ok(overview.rows.filter((item) => item.id !== "P2").every((item) => item.cells[0]?.count === 2))
    assert.equal(overview.hiddenRows, undefined)
    // the same keys as before v0.23 (the group chooses rows, it is not part of a row)
    for (const item of overview.rows) assert.deepEqual(Object.keys(item), ["id", "label", "lang", "tag", "tagKey", "cells"], item.id)
    assert.ok(overview.rows.every((item) => item.lang === "de"))
    // a run without a word rating at all: nothing filled, the twelve German rows (empty), as before
    const noWords = presenterOf([summaryIn("ec-word-de-v1", { preAll: 0, post: { R: 1, T: 1, L: -1, M: -1, S: 0, V: 0 }, words: Object.fromEntries(ecWordIdsOf("P").concat(ecWordIdsOf("U"), ecWordIdsOf("N")).map((id) => [id, null])) })]).itemOverview
    assert.ok(noWords)
    assert.deepEqual(noWords.rows.map((item) => item.id), ["P1", "P2", "P3", "P4", "U1", "U2", "U3", "U4", "N1", "N2", "N3", "N4"])
    assert.ok(noWords.rows.every((item) => item.cells[0] === null))
})

test("an unknown material version stands in no row (as DRM and the truth effect); a run without a version is German", () => {
    const scenario: Scenario = { preAll: 0, post: { R: 1, T: 1, L: -1, M: -1, S: 0, V: 0 }, words: { P1: 2 }, wordsAll: 0 }
    const german = summaryIn("ec-word-de-v1", scenario)
    // the run's language for the item values and the runs per version
    for (const variant of EC_MATERIAL_SPEC.variants) assert.equal(ecRunMaterialLanguage({ materialVersion: variant.version }), variant.language)
    assert.equal(ecRunMaterialLanguage({}), "de")
    assert.equal(ecRunMaterialLanguage({ materialVersion: null }), "de")
    for (const value of ["", "ec-word-en-v9", "EC-WORD-DE-V1", "ec-word-fr-v9", 1]) assert.equal(ecRunMaterialLanguage({ materialVersion: value }), null, String(value))
    // the word values: a run without a version under the German words, an unknown version under none
    const withoutVersion = { ...german, materialVersion: undefined }
    assert.deepEqual(ecWordValues(withoutVersion), ecWordValues(german))
    assert.deepEqual(ecWordValues({ ...german, materialVersion: "ec-word-fr-v9" }), [])
    assert.deepEqual(ecWordValues({ ...german, materialVersion: "ec-word-en-v9" }), [])
    // the result page keeps the German names for such a run (the material, not a row of the class)
    assert.equal(ecMaterialLanguageOfVersion("ec-word-fr-v9"), "de")
    // a German class with one run of an unknown version: its words in no row, no rows per version, no note
    const people = (version: string, count: number) => Array.from({ length: count }, (_, index) => summaryIn(version, { ...scenario, seed: index + 1 }))
    const row = (presenter: InstructorPresenterSnapshot, id: string) => presenter.methods?.rows.find((item) => item.id === id)
    const withUnknown = presenterOf([...people("ec-word-de-v1", 2), { ...people("ec-word-de-v1", 1)[0], materialVersion: "ec-word-xx-v1" }])
    assert.equal(withUnknown.hero.metric?.count, 3)
    assert.deepEqual(withUnknown.itemOverview?.rows.map((item) => item.id), ["P1", "P2", "P3", "P4", "U1", "U2", "U3", "U4", "N1", "N2", "N3", "N4"])
    assert.equal(withUnknown.itemOverview?.rows[0].cells[0]?.count, 2)
    for (const id of ["runsDe", "runsFr", "runsEs", "runsIt", "runsPt", "runsEl", "runsPl", "runsTr", "runsZh", "runsJa", "runsAr", "runsFa", "runsHe", "runsHu"]) assert.equal(row(withUnknown, id), undefined, id)
    assert.deepEqual(withUnknown.methods?.warnings, [])
    // a French class with one run of an unknown version: the French row counts the French runs only, no note
    const frenchWithUnknown = presenterOf([...people("ec-word-fr-v1", 2), { ...people("ec-word-fr-v1", 1)[0], materialVersion: "ec-word-fr-v9" }])
    assert.equal(row(frenchWithUnknown, "runsFr")?.amount, 2)
    assert.equal(row(frenchWithUnknown, "runsDe"), undefined)
    assert.deepEqual(frenchWithUnknown.methods?.warnings, [])
    assert.equal(frenchWithUnknown.itemOverview?.rows.find((item) => item.id === "fr:P1")?.cells[0]?.count, 2)
})

test("the runtime copy of every locale leaves the names and words of every material language as they are", () => {
    for (const variant of EC_MATERIAL_SPEC.variants) {
        for (const locale of RUNTIME_COPY_LOCALES) {
            for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
                const table = getRuntimeReplacementTable(locale, "evaluative_conditioning", section)
                for (const word of allEcStimulusStrings(variant.material)) assert.equal(applyRuntimeReplacements(word, table), word, `${variant.language} on ${locale}/${section}: ${word}`)
            }
        }
    }
})

test("simulate class keeps the seed's material: a French seed gives French runs with the French version", () => {
    const seed = summaryIn("ec-word-fr-v1", { preAll: 0, postAll: 0 })
    const reconciled = reconcileSimulatedEvaluativeConditioningSummary({ valenceOrder: "UNP", namePairs: "RS-TL-MV" }, seed, seededRandom(4)) as unknown as EcSummary
    assert.equal(reconciled.materialVersion, "ec-word-fr-v1")
    assert.equal(reconciled.ecKey, "Ranu:U,Tovi:N,Lefa:N,Meko:P,Suna:U,Vepi:P")
    const spanish = reconcileSimulatedEvaluativeConditioningSummary({ valenceOrder: "UNP", namePairs: "RS-TL-MV" }, { uiLanguage: "es" }, seededRandom(4)) as unknown as EcSummary
    assert.equal(spanish.materialVersion, "ec-word-es-v1")
    assert.equal(spanish.ecKey, "Ranu:U,Tovi:N,Lepa:N,Mebo:P,Suna:U,Vepi:P")
    // batch 11: a seed without a version on an English page takes the English set (until then the German one);
    // a seed stored from an English page with the German set keeps it by its version
    const english = reconcileSimulatedEvaluativeConditioningSummary({ valenceOrder: "UNP", namePairs: "RS-TL-MV" }, { uiLanguage: "en" }, seededRandom(4)) as unknown as EcSummary
    assert.equal(english.materialVersion, "ec-word-en-v1")
    const stored = reconcileSimulatedEvaluativeConditioningSummary({ valenceOrder: "UNP", namePairs: "RS-TL-MV" }, { uiLanguage: "en", materialVersion: "ec-word-de-v1" }, seededRandom(4)) as unknown as EcSummary
    assert.equal(stored.materialVersion, "ec-word-de-v1")
})
