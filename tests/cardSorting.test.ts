import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import {
    buildMainDeck,
    buildMainTrial,
    buildPracticeDeck,
    buildPracticeTrial,
    classifyResponse,
    computeCardSortingSummary,
    correctPileFor,
    describeCardToSort,
    describeKeyCard,
    describeSortingCard,
    failureToMaintainSetThreshold,
    INITIAL_SORTING_STATE,
    isCardSortingSummaryAccepted,
    isHeldActivationKey,
    isCardSortingV2Summary,
    isRunFinished,
    KEY_CARDS,
    markPerseverativeErrors,
    RULE_SEQUENCE,
    sameCard,
    SORTING_RULES,
    UNAMBIGUOUS_DECK,
    type CardSortingSummary,
    type CardSortingTrial,
    type LegacyCardSortingTrial,
    type SortingCard,
    type SortingRule
} from "../src/lib/tasks/cardSortingLogic"
import {
    CARD_SORTING_DEFAULT_CONFIG,
    clampConfigToFields,
    minimumCardSortingMaxCards,
    taskDefinitions,
    validateCardSortingConfig
} from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { BASE_LOCALES } from "./helpers/messages"

// Card sorting 2.1: deck, rule progression and scoring (cardSortingLogic.ts).
// The scripted responders below play whole runs through the same functions
// the runner uses (buildMainTrial, isRunFinished). Every card is unambiguous,
// so their results do not depend on the deck order; each runs with 3 seeds.

function mulberry32(seed: number) {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6D2B79F5) >>> 0
        let value = state
        value = Math.imul(value ^ (value >>> 15), value | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

const SEEDS = [1, 42, 20261003]
const ORDER: readonly SortingRule[] = ["color", "shape", "count"]

type Outcome = "correct" | "wrong" | "timeout"

interface Responder {
    // pile 0-3, or null to let the card time out
    choose: (card: SortingCard) => number | null
    learn: (outcome: Outcome) => void
}

interface RunOptions {
    seed: number
    criterionRun?: number
    maxCards?: number
}

function playRun(responder: Responder, { seed, criterionRun = 6, maxCards = 64 }: RunOptions) {
    const deck = buildMainDeck(maxCards, mulberry32(seed))
    const trials: CardSortingTrial[] = []
    let state = INITIAL_SORTING_STATE

    for (let index = 0; index < deck.length; index++) {
        const responsePile = responder.choose(deck[index])
        const { trial, next } = buildMainTrial(state, {
            trialIndex: index,
            card: deck[index],
            responsePile,
            rtMs: responsePile === null ? 15000 : 1500,
            timestampIso: "2026-10-03T10:00:00.000Z"
        }, criterionRun)
        trials.push(trial)
        state = next
        responder.learn(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
        if (isRunFinished(state, index + 1, maxCards)) break
    }

    return { trials, summary: computeCardSortingSummary(trials) as CardSortingSummary }
}

function errorsPerCategory(summary: CardSortingSummary) {
    return [summary.errorsCategory1, summary.errorsCategory2, summary.errorsCategory3, summary.errorsCategory4, summary.errorsCategory5, summary.errorsCategory6]
}

// Knows the order colour, shape, number and moves on after every "Wrong"
function sequenceAware(): Responder {
    let position = 0
    return {
        choose: (card) => correctPileFor(card, ORDER[position % ORDER.length]),
        learn: (outcome) => {
            if (outcome === "wrong") position += 1
        }
    }
}

// Tries colour, shape, number in this order: after "Wrong" the first
// dimension not yet tried since the last "Correct"
function hypothesisTester(): Responder {
    let hypothesis: SortingRule = "color"
    let tried: SortingRule[] = []
    return {
        choose: (card) => correctPileFor(card, hypothesis),
        learn: (outcome) => {
            if (outcome === "correct") {
                tried = []
                return
            }
            tried.push(hypothesis)
            const untried = ORDER.find((rule) => !tried.includes(rule))
            if (!untried) tried = []
            hypothesis = untried ?? ORDER[0]
        }
    }
}

// The tester, but in category 2, after 3 correct sorts in a row, it sorts
// one card by number by mistake. The slip changes nothing: its feedback is
// ignored and the hypothesis stays shape.
function setLoser(criterion = 6): Responder {
    const tester = hypothesisTester()
    let streak = 0
    let categoriesSeen = 0
    let slipping = false
    let slipped = false
    return {
        choose: (card) => {
            if (!slipped && categoriesSeen === 1 && streak === 3) {
                slipping = true
                slipped = true
                return correctPileFor(card, "count")
            }
            return tester.choose(card)
        },
        learn: (outcome) => {
            if (slipping) {
                slipping = false
                streak = 0
                return
            }
            streak = outcome === "correct" ? streak + 1 : 0
            if (streak >= criterion) {
                categoriesSeen += 1
                streak = 0
            }
            tester.learn(outcome)
        }
    }
}

// Sorts by one dimension, whatever the feedback
function fixedRule(rule: SortingRule): Responder {
    return { choose: (card) => correctPileFor(card, rule), learn: () => {} }
}

function nonResponder(): Responder {
    return { choose: () => null, learn: () => {} }
}

// Plays like sequenceAware through two categories. In category 3 (number) it
// gets "Wrong" for shape, the rule that just stopped working, and then goes
// back to colour, the rule of category 1, for the rest of the run. This is
// the case that separates Heaton's perseverated-to principle (rule (c): three
// errors in a row to colour make colour the principle) from counting only
// errors to the previous category's rule.
function returnsToOldRule(criterion = 6): Responder {
    const aware = sequenceAware()
    let streak = 0
    let categoriesSeen = 0
    let stuckOnColor = false
    return {
        choose: (card) => stuckOnColor ? correctPileFor(card, "color") : aware.choose(card),
        learn: (outcome) => {
            if (outcome === "wrong" && categoriesSeen >= 2) stuckOnColor = true
            streak = outcome === "correct" ? streak + 1 : 0
            if (streak >= criterion) {
                categoriesSeen += 1
                streak = 0
            }
            aware.learn(outcome)
        }
    }
}

// The previous-rule-only definition (Milner-type, the v0.12.3 spec): a wrong
// sort by the rule of the last completed category. For comparison only.
function countPreviousRuleErrors(trials: CardSortingTrial[]) {
    let previousRule: SortingRule | null = null
    let count = 0
    for (const trial of trials) {
        if (!trial.correct && !trial.timeout && previousRule !== null && trial.responseMatch === previousRule) count += 1
        if (trial.completedCategory && trial.rule !== "identity") previousRule = trial.rule
    }
    return count
}

test("the deck holds the 24 unambiguous cards: one dimension per key card, one pile per rule", () => {
    assert.equal(UNAMBIGUOUS_DECK.length, 24)
    const keys = new Set(UNAMBIGUOUS_DECK.map((card) => `${card.color}/${card.shape}/${card.count}`))
    assert.equal(keys.size, 24)

    for (const card of UNAMBIGUOUS_DECK) {
        for (const key of KEY_CARDS) {
            const shared = SORTING_RULES.filter((rule) => key[rule] === card[rule]).length
            assert.ok(shared <= 1, `${JSON.stringify(card)} shares ${shared} attributes with a key card`)
        }
        const piles = SORTING_RULES.map((rule) => correctPileFor(card, rule))
        assert.equal(new Set(piles).size, 3, `the three rules point to three different piles for ${JSON.stringify(card)}`)
    }

    for (const rule of SORTING_RULES) {
        const perPile = [0, 0, 0, 0]
        for (const card of UNAMBIGUOUS_DECK) perPile[correctPileFor(card, rule)] += 1
        assert.deepEqual(perPile, [6, 6, 6, 6], rule)
    }
})

test("key cards follow Grant & Berg (1948) and the rules run colour, shape, number twice", () => {
    assert.deepEqual(KEY_CARDS.map((card) => `${card.count} ${card.color} ${card.shape}`), ["1 red triangle", "2 green star", "3 yellow cross", "4 blue circle"])
    assert.deepEqual(RULE_SEQUENCE, ["color", "shape", "count", "color", "shape", "count"])
})

test("main cards are dealt without replacement, in passes, never twice in a row", () => {
    for (const seed of [...SEEDS, 7, 99, 12345]) {
        const deck = buildMainDeck(64, mulberry32(seed))
        assert.equal(deck.length, 64)
        for (let index = 1; index < deck.length; index++) {
            assert.ok(!sameCard(deck[index], deck[index - 1]), `seed ${seed}: card ${index} repeats its neighbour`)
        }
        for (const start of [0, 24]) {
            const pass = new Set(deck.slice(start, start + 24).map((card) => `${card.color}/${card.shape}/${card.count}`))
            assert.equal(pass.size, 24, `seed ${seed}: cards ${start}-${start + 23} are one full pass`)
        }
    }
    assert.equal(buildMainDeck(0).length, 0)
    assert.equal(buildMainDeck(Number.NaN).length, 0)
    assert.equal(buildMainDeck(41.7).length, 41)
})

test("practice cards are copies of the key cards, balanced, never twice in a row", () => {
    for (const seed of SEEDS) {
        const deck = buildPracticeDeck(8, mulberry32(seed))
        assert.equal(deck.length, 8)
        for (const card of deck) assert.ok(KEY_CARDS.some((key) => sameCard(key, card)))
        for (const key of KEY_CARDS) assert.equal(deck.filter((card) => sameCard(card, key)).length, 2)
        for (let index = 1; index < deck.length; index++) assert.ok(!sameCard(deck[index], deck[index - 1]))
    }
    assert.equal(buildPracticeDeck(0).length, 0)
})

test("a practice card is right on its twin and reveals no rule", () => {
    const card = KEY_CARDS[2]
    const onTwin = buildPracticeTrial({ trialIndex: 0, card, responsePile: 2, rtMs: 900, timestampIso: "" }, 6)
    assert.equal(onTwin.correct, true)
    assert.equal(onTwin.responseMatch, "identical")
    assert.equal(onTwin.rule, "identity")
    assert.equal(onTwin.category, 0)
    // a copy of key 3 shares nothing with key 1
    const elsewhere = buildPracticeTrial({ trialIndex: 1, card, responsePile: 0, rtMs: 900, timestampIso: "" }, 6)
    assert.equal(elsewhere.correct, false)
    assert.equal(elsewhere.responseMatch, "other")
    const timeout = buildPracticeTrial({ trialIndex: 2, card, responsePile: null, rtMs: 15000, timestampIso: "" }, 6)
    assert.equal(timeout.timeout, true)
    assert.equal(timeout.correct, false)
})

test("every sort matches exactly one dimension, or none", () => {
    const card: SortingCard = { color: "blue", shape: "triangle", count: 3 }
    assert.equal(classifyResponse(card, 0), "shape")
    assert.equal(classifyResponse(card, 1), "other")
    assert.equal(classifyResponse(card, 2), "count")
    assert.equal(classifyResponse(card, 3), "color")
    assert.equal(classifyResponse(KEY_CARDS[1], 1), "identical")
})

interface Expected {
    cards: number
    categories: number
    errors: number | null
    perseverative: number | null
    nonPerseverative: number | null
    toFirstCategory: number | null
    lostSet: number | null
    perCategory: Array<number | null>
    timeouts: number
}

const NONE = [null, null, null, null, null, null]

const RESPONDERS: Array<{ name: string; make: () => Responder; expected: Expected }> = [
    {
        name: "sequence-aware ideal",
        make: sequenceAware,
        expected: { cards: 41, categories: 6, errors: 5, perseverative: 5, nonPerseverative: 0, toFirstCategory: 6, lostSet: 0, perCategory: [0, 1, 1, 1, 1, 1], timeouts: 0 }
    },
    {
        name: "hypothesis tester",
        make: hypothesisTester,
        expected: { cards: 43, categories: 6, errors: 7, perseverative: 5, nonPerseverative: 2, toFirstCategory: 6, lostSet: 0, perCategory: [0, 1, 2, 1, 1, 2], timeouts: 0 }
    },
    {
        name: "set loser",
        make: () => setLoser(),
        expected: { cards: 47, categories: 6, errors: 8, perseverative: 5, nonPerseverative: 3, toFirstCategory: 6, lostSet: 1, perCategory: [0, 2, 2, 1, 1, 2], timeouts: 0 }
    },
    {
        name: "perseverator (always colour)",
        make: () => fixedRule("color"),
        // category 2 is never completed, so its 58 errors are not a category value
        expected: { cards: 64, categories: 1, errors: 58, perseverative: 58, nonPerseverative: 0, toFirstCategory: 6, lostSet: 0, perCategory: [0, null, null, null, null, null], timeouts: 0 }
    },
    {
        name: "shape only",
        make: () => fixedRule("shape"),
        // rule (a): the first error sets shape as the principle (not
        // perseverative itself), the other 63 are perseverative
        expected: { cards: 64, categories: 0, errors: 64, perseverative: 63, nonPerseverative: 1, toFirstCategory: null, lostSet: 0, perCategory: NONE, timeouts: 0 }
    },
    {
        name: "returns to an old rule",
        make: () => returnsToOldRule(),
        // 1 + 1 errors to the previous rule, then 50 colour errors: the
        // first three make colour the principle (rule (c): the second and
        // the third count, the first does not), 47 follow it
        expected: { cards: 64, categories: 2, errors: 52, perseverative: 51, nonPerseverative: 1, toFirstCategory: 6, lostSet: 0, perCategory: [0, 1, null, null, null, null], timeouts: 0 }
    },
    {
        name: "non-responder",
        make: nonResponder,
        expected: { cards: 64, categories: 0, errors: null, perseverative: null, nonPerseverative: null, toFirstCategory: null, lostSet: null, perCategory: NONE, timeouts: 64 }
    }
]

for (const { name, make, expected } of RESPONDERS) {
    test(`scripted responder: ${name}`, () => {
        for (const seed of SEEDS) {
            const { summary } = playRun(make(), { seed })
            const label = `${name}, seed ${seed}`
            assert.equal(summary.trialsAdministered, expected.cards, `${label}: cards`)
            assert.equal(summary.categoriesCompleted, expected.categories, `${label}: categories`)
            assert.equal(summary.totalErrors, expected.errors, `${label}: errors`)
            assert.equal(summary.perseverativeErrors, expected.perseverative, `${label}: perseverative`)
            assert.equal(summary.nonPerseverativeErrors, expected.nonPerseverative, `${label}: non-perseverative`)
            assert.equal(summary.trialsToFirstCategory, expected.toFirstCategory, `${label}: cards to 1st category`)
            assert.equal(summary.failuresToMaintainSet, expected.lostSet, `${label}: failures to maintain set`)
            assert.deepEqual(errorsPerCategory(summary), expected.perCategory, `${label}: errors per category`)
            assert.equal(summary.timeouts, expected.timeouts, `${label}: timeouts`)
        }
    })
}

test("the old-rule responder separates Heaton's principle from the previous-rule count", () => {
    const { trials, summary } = playRun(returnsToOldRule(), { seed: SEEDS[0] })
    assert.equal(summary.perseverativeErrors, 51)
    assert.equal(countPreviousRuleErrors(trials), 2)
    // for the ideal sorter both definitions agree: one error per change
    const ideal = playRun(sequenceAware(), { seed: SEEDS[0] })
    assert.equal(countPreviousRuleErrors(ideal.trials), ideal.summary.perseverativeErrors)
})

// Plays the main cards by a list of rules (null = no answer), then keeps the
// last one.
function scripted(script: Array<SortingRule | null>): Responder {
    let step = 0
    return {
        choose: (card) => {
            const rule = script[Math.min(step, script.length - 1)]
            step += 1
            return rule === null ? null : correctPileFor(card, rule)
        },
        learn: () => {}
    }
}

// Rule (c), taskVersion 2.1. Category 1 done by colour, then in category 2
// (shape): number, number, number, colour, number, shape.
test("three wrong sorts in a row to another dimension change the principle: the second and third are perseverative", () => {
    const script: SortingRule[] = ["color", "color", "color", "color", "color", "color", "count", "count", "count", "color", "count", "shape"]
    const { trials } = playRun(scripted(script), { seed: SEEDS[1], maxCards: 48 })
    const firstTwelve = trials.slice(0, 12)
    assert.equal(firstTwelve[5].completedCategory, true)
    // colour is the principle after category 1. Number, number, number: the
    // first is a plain error, the second and third are perseverative and make
    // number the principle; the colour sort after them follows the OLD
    // principle and is a plain error; the next number sort is perseverative
    assert.deepEqual(markPerseverativeErrors(firstTwelve), [false, false, false, false, false, false, false, true, true, false, true, false])
    const summary = computeCardSortingSummary(firstTwelve) as CardSortingSummary
    assert.equal(summary.totalErrors, 5)
    assert.equal(summary.perseverativeErrors, 3)
    assert.equal(summary.nonPerseverativeErrors, 2)
})

// Rule (c) in category 1 (colour): shape sets the principle, three number
// sorts replace it.
test("the change of principle also holds in category 1, and two wrong sorts in a row change nothing", () => {
    const inCategoryOne: SortingRule[] = ["shape", "count", "count", "count", "shape", "count", "color"]
    const first = playRun(scripted(inCategoryOne), { seed: SEEDS[2], maxCards: 48 }).trials.slice(0, 7)
    assert.deepEqual(markPerseverativeErrors(first), [false, false, true, true, false, true, false])

    // number, number, then a correct colour sort, then number: no run of three,
    // shape stays the principle, so only the shape sort at the end counts
    const broken: SortingRule[] = ["shape", "count", "count", "color", "count", "shape", "color"]
    const second = playRun(scripted(broken), { seed: SEEDS[2], maxCards: 48 }).trials.slice(0, 7)
    assert.deepEqual(markPerseverativeErrors(second), [false, false, false, false, false, true, false])
    // a wrong sort to the principle breaks the run as well, and counts itself
    const byPrinciple: SortingRule[] = ["shape", "count", "count", "shape", "count", "count", "color"]
    const third = playRun(scripted(byPrinciple), { seed: SEEDS[2], maxCards: 48 }).trials.slice(0, 7)
    assert.deepEqual(markPerseverativeErrors(third), [false, false, false, true, false, false, false])
})

test("a run without any answer reports timeouts, not errors", () => {
    const { summary } = playRun(nonResponder(), { seed: SEEDS[0] })
    assert.equal(summary.timeoutRate, 100)
    assert.equal(summary.timeoutWarning, true)
    assert.equal(summary.medianRt, null)
    assert.equal(summary.suspectCount, 0)
})

// Category 1 done by colour, then in category 2 (shape): number, number,
// timeout, number, colour, ...
test("a timeout is no error, resets the run, is never perseverative and breaks a run of three", () => {
    const script: Array<SortingRule | null> = ["color", "color", "color", "color", "color", "color", "count", "count", null, "count", "color", "shape"]
    let step = 0
    const responder: Responder = {
        choose: (card) => {
            const rule = script[Math.min(step, script.length - 1)]
            step += 1
            return rule === null ? null : correctPileFor(card, rule)
        },
        learn: () => {}
    }
    const { trials } = playRun(responder, { seed: SEEDS[1], maxCards: 48 })
    const firstTwelve = trials.slice(0, 12)
    const summary = computeCardSortingSummary(firstTwelve) as CardSortingSummary

    const timeout = firstTwelve[8]
    assert.equal(timeout.timeout, true)
    assert.equal(timeout.correct, false)
    assert.equal(timeout.runBefore, 0)
    // 4 wrong sorts (count, count, count, colour); the timeout is not one
    assert.equal(summary.totalErrors, 4)
    assert.equal(summary.timeouts, 1)
    assert.equal(summary.timeoutRate, 8)
    // the timeout broke count-count-count, so colour stayed the principle and
    // the colour error after it is perseverative
    assert.equal(summary.perseverativeErrors, 1)
    // the shape sort after the errors is right again, with an empty run before it
    assert.equal(firstTwelve[11].correct, true)
    assert.equal(firstTwelve[11].runBefore, 0)
})

test("a timeout after a correct run resets it without a failure to maintain set", () => {
    const script: Array<SortingRule | null> = ["color", "color", "color", "color", "color", null, "color", "color"]
    let step = 0
    const responder: Responder = {
        choose: (card) => {
            const rule = script[Math.min(step, script.length - 1)]
            step += 1
            return rule === null ? null : correctPileFor(card, rule)
        },
        learn: () => {}
    }
    const { trials } = playRun(responder, { seed: SEEDS[2], maxCards: 48 })
    const summary = computeCardSortingSummary(trials.slice(0, 8)) as CardSortingSummary
    assert.equal(summary.failuresToMaintainSet, 0)
    assert.equal(summary.categoriesCompleted, 0)
    assert.equal(trials[6].runBefore, 0)
})

test("failure-to-maintain-set threshold scales with the criterion", () => {
    assert.deepEqual([4, 6, 7, 10].map(failureToMaintainSetThreshold), [3, 3, 4, 5])
})

test("the run ends after 6 categories or at the card cap", () => {
    const done = { category: 7, run: 0, categoriesCompleted: 6 }
    assert.equal(isRunFinished(done, 41, 64), true)
    assert.equal(isRunFinished({ category: 3, run: 2, categoriesCompleted: 2 }, 63, 64), false)
    assert.equal(isRunFinished({ category: 3, run: 2, categoriesCompleted: 2 }, 64, 64), true)
    // criterion 10: the ideal sorter needs 65 cards, which the raised cap allows
    const settings = validateCardSortingConfig({ criterionRun: 10, maxCards: 64 })
    assert.equal(settings.maxCards, 72)
    const { summary } = playRun(sequenceAware(), { seed: SEEDS[0], criterionRun: 10, maxCards: settings.maxCards })
    assert.equal(summary.categoriesCompleted, 6)
    assert.equal(summary.trialsAdministered, 65)
})

test("practice cards are left out of the summary", () => {
    const { trials } = playRun(sequenceAware(), { seed: SEEDS[0] })
    const practice = buildPracticeDeck(4, mulberry32(3)).map((card, index) =>
        buildPracticeTrial({ trialIndex: index, card, responsePile: 0, rtMs: 40, timestampIso: "" }, 6))
    const withPractice = computeCardSortingSummary([...practice, ...trials])
    assert.deepEqual(withPractice, computeCardSortingSummary(trials))
})

test("an empty run has no error counts", () => {
    const summary = computeCardSortingSummary([]) as CardSortingSummary
    assert.equal(summary.trialsAdministered, 0)
    assert.equal(summary.totalErrors, null)
    assert.equal(summary.perseverativeErrors, null)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.timeoutWarning, false)
    assert.deepEqual(errorsPerCategory(summary), NONE)
})

// v1 trials (taskVersion 1.0) from the localStorage of a run before the
// rebuild; the expected values were produced by the v0.12.3 scoring code
// (git HEAD card_sorting.tsx), not derived by hand
test("trials of version 1.0 keep their old summary", () => {
    const rules: SortingRule[] = ["color", "shape", "count", "color"]
    const plan: Array<Array<[number, number, string?]>> = [
        [[1, 900], [1, 850], [0, 1200, "o"], [1, 800], [1, 760], [1, 700]],
        [[0, 1100, "p"], [0, 1000, "p"], [1, 950], [1, 900], [1, 880], [1, 870]],
        [[0, 1300, "p"], [0, 3500, "t"], [1, 1000], [0, 990, "o"], [1, 940], [1, 120]],
        [[0, 1250, "p"], [1, 1000], [1, 980], [1, 960], [1, 940], [1, 930]]
    ]
    const trials: LegacyCardSortingTrial[] = []
    for (let index = 0; index < 4; index++) {
        trials.push({ trialIndex: index, isPractice: true, rule: "color", ruleSegment: 0, previousRule: null, card: { color: "Red", shape: "Star", count: 2 }, correctPile: 0, responsePile: 1, correct: false, perseverativeError: false, rtMs: 50, timeout: false, timestampIso: "2026-10-01T10:00:00.000Z" })
    }
    plan.forEach((block, segment) => block.forEach(([ok, rtMs, kind]) => {
        trials.push({
            trialIndex: trials.length,
            isPractice: false,
            rule: rules[segment],
            ruleSegment: segment,
            previousRule: segment > 0 ? rules[segment - 1] : null,
            card: { color: "Blue", shape: "Circle", count: 3 },
            correctPile: 1,
            responsePile: kind === "t" ? null : ok ? 1 : kind === "p" ? 2 : 3,
            correct: ok === 1,
            perseverativeError: kind === "p",
            rtMs,
            timeout: kind === "t",
            timestampIso: "2026-10-01T10:00:00.000Z"
        })
    }))

    assert.deepEqual(computeCardSortingSummary(trials), {
        categoriesCompleted: 2,
        totalErrors: 7,
        perseverativeErrors: 4,
        medianRt: 900,
        setShiftCost: 145,
        timeoutWarning: false,
        suspectWarning: false
    })
})

test("settings: defaults, the mapping of version 1.0 configs and the card cap", () => {
    assert.deepEqual(validateCardSortingConfig({}), CARD_SORTING_DEFAULT_CONFIG)
    assert.deepEqual(CARD_SORTING_DEFAULT_CONFIG, { criterionRun: 6, maxCards: 64, timeoutMs: 15000, practiceTrials: 4 })
    assert.deepEqual(validateCardSortingConfig(null), CARD_SORTING_DEFAULT_CONFIG)
    assert.deepEqual(validateCardSortingConfig("garbage"), CARD_SORTING_DEFAULT_CONFIG)
    assert.deepEqual(validateCardSortingConfig({ criterionRun: 0, maxCards: Infinity, timeoutMs: "abc" }), CARD_SORTING_DEFAULT_CONFIG)

    // version 1.0 default config: run length -> criterion, trial count -> cap
    // (raised to 48, the smallest cap that allows 6 categories at criterion
    // 6), the speeded 3.5 s limit -> the default
    assert.deepEqual(validateCardSortingConfig({ trialsCount: 24, ruleRunLength: 6, timeoutMs: 3500, practiceTrials: 4 }),
        { criterionRun: 6, maxCards: 48, timeoutMs: 15000, practiceTrials: 4 })
    // the v1 keys win over the defaults a preset prefill merges in
    assert.deepEqual(validateCardSortingConfig({ ...CARD_SORTING_DEFAULT_CONFIG, trialsCount: 48, ruleRunLength: 12 }),
        { criterionRun: 10, maxCards: 72, timeoutMs: 15000, practiceTrials: 4 })

    // out of range: clamped, and the cap raised with the criterion
    assert.deepEqual(validateCardSortingConfig({ criterionRun: 99, maxCards: 1000, timeoutMs: 100, practiceTrials: 20 }),
        { criterionRun: 10, maxCards: 128, timeoutMs: 5000, practiceTrials: 8 })
    assert.deepEqual(validateCardSortingConfig({ criterionRun: 4.4, maxCards: 24, timeoutMs: 15000.6 }),
        { criterionRun: 4, maxCards: 32, timeoutMs: 15001, practiceTrials: 4 })
    assert.deepEqual([4, 5, 6, 7, 8, 9, 10].map(minimumCardSortingMaxCards), [32, 40, 48, 48, 56, 64, 72])
    for (let criterion = 4; criterion <= 10; criterion++) {
        assert.ok(minimumCardSortingMaxCards(criterion) >= 6 * criterion + 5, `criterion ${criterion}`)
    }

    // the clamp after validateConfig (create route, clone) changes nothing
    const definition = taskDefinitions.card_sorting
    assert.equal(definition.taskVersion, "2.1")
    assert.equal(definition.landscapeRequired, false)
    for (const config of [{}, { criterionRun: 10, maxCards: 24 }, { trialsCount: 12, ruleRunLength: 4, timeoutMs: 1000 }, { criterionRun: 99, timeoutMs: 1e9 }]) {
        const validated = validateCardSortingConfig(config)
        assert.deepEqual(clampConfigToFields(definition, validated), validated, JSON.stringify(config))
        assert.deepEqual(validateCardSortingConfig(validated), validated, `idempotent: ${JSON.stringify(config)}`)
    }
})

test("ingest shape guard: a 2.0 session takes v2 summaries only", () => {
    const v2 = playRun(hypothesisTester(), { seed: SEEDS[0] }).summary
    // what an old JS bundle sends for a v2 config: the v1 scoring of no trial
    const oldBundle = computeCardSortingSummary([
        { trialIndex: 0, isPractice: true, rule: "color", ruleSegment: 0, previousRule: null, card: { color: "Red", shape: "Circle", count: 1 }, correctPile: 0, responsePile: 0, correct: true, perseverativeError: false, rtMs: 800, timeout: false, timestampIso: "" }
    ])
    assert.equal(isCardSortingV2Summary(oldBundle), false)
    assert.equal((oldBundle as { totalErrors: number }).totalErrors, 0)

    for (const version of ["2.0", "2.1"]) {
        assert.equal(isCardSortingSummaryAccepted(version, v2), true)
        assert.equal(isCardSortingSummaryAccepted(version, oldBundle), false)
        assert.equal(isCardSortingSummaryAccepted(version, null), false)
        assert.equal(isCardSortingSummaryAccepted(version, { trialsAdministered: "64" }), false)
    }
    // the guard takes any shape in a 1.0 session; summaries of the current
    // app carry the 2.1 label there, which the version check refuses first
    // (serverStore.ingestSummary, tests/summaryShapeGuards.test.ts)
    assert.equal(isCardSortingSummaryAccepted("1.0", oldBundle), true)
    assert.equal(isCardSortingSummaryAccepted("1.0", v2), true)
})

test("a v2 summary with nulls passes the summary ingest validation", () => {
    const summary = playRun(nonResponder(), { seed: SEEDS[0] }).summary
    assert.ok(Object.keys(summary).length <= 20)
    const parsed = parseSummaryEvent({
        version: "1.0",
        sessionCode: "ABC123",
        clientId: "client-1",
        summaryId: "summary-1",
        taskName: "card_sorting",
        taskVersion: "2.1",
        summary,
        quality: { suspectRate: 0, timeoutRate: 1, completedTrials: 68, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 390, viewportHeight: 844 },
        sentAtIso: "2026-10-03T10:00:00.000Z"
    })
    assert.equal(parsed.ok, true)
    if (parsed.ok) assert.deepEqual(parsed.event.summary, summary)
})

test("card descriptions for screen readers, in English and German", () => {
    assert.equal(describeSortingCard({ color: "blue", shape: "triangle", count: 3 }, "en"), "three blue triangles")
    assert.equal(describeSortingCard(KEY_CARDS[0], "en"), "one red triangle")
    assert.equal(describeSortingCard({ color: "yellow", shape: "cross", count: 2 }, "en"), "two yellow crosses")
    assert.equal(describeSortingCard(KEY_CARDS[0], "de"), "ein rotes Dreieck")
    assert.equal(describeSortingCard({ color: "green", shape: "star", count: 1 }, "de"), "ein grüner Stern")
    assert.equal(describeSortingCard({ color: "yellow", shape: "cross", count: 1 }, "de"), "ein gelbes Kreuz")
    assert.equal(describeSortingCard({ color: "blue", shape: "circle", count: 1 }, "de"), "ein blauer Kreis")
    assert.equal(describeSortingCard(KEY_CARDS[2], "de"), "drei gelbe Kreuze")
    assert.equal(describeSortingCard(KEY_CARDS[3], "de"), "vier blaue Kreise")
    assert.equal(describeKeyCard(1, KEY_CARDS[0], "de"), "Schlüsselkarte 1: ein rotes Dreieck")
    assert.equal(describeKeyCard(2, KEY_CARDS[1], "en"), "Key card 2: two green stars")
    assert.equal(describeCardToSort({ color: "blue", shape: "triangle", count: 3 }, "de"), "Zu sortierende Karte: drei blaue Dreiecke")
})

// a held Enter/Space on a focused key card: only the first keydown may
// activate the button, the auto-repeated ones are suppressed by the runner
test("held Enter or Space on a key card does not sort again", () => {
    assert.equal(isHeldActivationKey({ key: "Enter", repeat: true }), true)
    assert.equal(isHeldActivationKey({ key: " ", repeat: true }), true)
    assert.equal(isHeldActivationKey({ key: "Spacebar", repeat: true }), true)
    assert.equal(isHeldActivationKey({ key: "Enter", repeat: false }), false)
    assert.equal(isHeldActivationKey({ key: " ", repeat: false }), false)
    assert.equal(isHeldActivationKey({ key: "Tab", repeat: true }), false)
    assert.equal(isHeldActivationKey({ key: "1", repeat: true }), false)
})

function readMessages(locale: "en" | "de") {
    const filePath = path.resolve(process.cwd(), "messages", `${locale}.json`)
    return JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, ""))
}

// Decision 7.5 #4: the rule changes come unannounced. The library principle
// is printed on the student instructions page and the meta description on
// /try, both just before the task, so neither may name the change or the
// perseveration it provokes (the instructor-only fields may).
test("texts students see before the task do not give the rule changes away", () => {
    const giveaway = /chang|switch|shift|persever|old rule|wechsel|alten regel|unangek/i
    const texts: Array<[string, string]> = [
        ["taskLibrary principle", taskLibraryInfo.card_sorting.principle],
        ["taskMetadata description", taskDefinitions.card_sorting.description]
    ]
    for (const locale of BASE_LOCALES) {
        const messages = readMessages(locale)
        texts.push([`${locale} principle`, messages.tasks.library.card_sorting.principle])
        texts.push([`${locale} description`, messages.tasks.meta.card_sorting.description])
    }
    for (const [label, text] of texts) {
        assert.equal(typeof text, "string", label)
        assert.doesNotMatch(text, giveaway, label)
    }
    assert.equal(readMessages("en").tasks.library.card_sorting.principle, taskLibraryInfo.card_sorting.principle)
    assert.equal(readMessages("en").tasks.meta.card_sorting.description, taskDefinitions.card_sorting.description)
})

// one name for one measure: the student tile says "Lost the Rule"
test("the dashboard card has the same name as the student tile", () => {
    const en = readMessages("en").pages.instructorSession.results.presenter.labels
    const de = readMessages("de").pages.instructorSession.results.presenter.labels
    assert.equal(en.failuresToMaintainSet, "Lost the Rule")
    assert.equal(de.failuresToMaintainSet, "Regel verloren")
})
