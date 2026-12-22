import assert from "node:assert/strict"
import test from "node:test"
import {
    MAX_SAME_ANSWER_RUN,
    POSNER_LETTERS,
    buildPosnerMainPairs,
    buildPosnerPracticePairs,
    buildPosnerTrialPlan,
    computePosnerLetterMatchSummary,
    countPosnerCells,
    looksLikeAppearanceJudging,
    type PosnerLetterMatchLegacyTrial,
    type PosnerLetterMatchTrial,
    type PosnerPlannedPair
} from "../src/lib/tasks/posnerLetterMatchLogic"

// Seeded generator (mulberry32), so every failing plan can be reproduced
function seededRng(seed: number) {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let value = state
        value = Math.imul(value ^ (value >>> 15), value | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

type Cell = "physical" | "name" | "differentSameCase" | "differentMixedCase"

function cellOf(pair: PosnerPlannedPair): Cell {
    if (pair.pairType === "physical") return "physical"
    if (pair.pairType === "name") return "name"
    return pair.caseCondition === "same_case" ? "differentSameCase" : "differentMixedCase"
}

function isUpper(letter: string) {
    return letter === letter.toUpperCase()
}

function countBy<T>(values: T[], key: (value: T) => string) {
    const counts = new Map<string, number>()
    for (const value of values) counts.set(key(value), (counts.get(key(value)) ?? 0) + 1)
    return counts
}

// largest minus smallest count, with missing keys counted as 0
function spread(counts: Map<string, number>, keys: readonly string[]) {
    const values = keys.map((key) => counts.get(key) ?? 0)
    return Math.max(...values) - Math.min(...values)
}

const UPPER_LETTERS = [...POSNER_LETTERS]
// offset 3 of the rotation: never shown as a Different pair
const EXCLUDED_DIFFERENT_PAIRS = new Set(["A|R", "R|A", "B|D", "D|B", "E|G", "G|E"])
const PLAN_SIZES = [8, 9, 10, 40, 48, 50, 100, 148, 200]
// every stepper value (8..200 step 4) plus typed values, among them the sizes
// whose partial rounds are hardest to cover evenly (29, 30, 41, 42, 53, 54:
// one Different cell one slot longer than the other)
const BALANCE_SIZES = [
    ...Array.from({ length: 49 }, (_, index) => 8 + index * 4),
    9, 10, 13, 17, 29, 30, 41, 42, 50, 53, 54, 101, 199
]

function longestAnswerRun(pairs: PosnerPlannedPair[]) {
    let longest = 0
    let run = 0
    pairs.forEach((pair, index) => {
        run = index > 0 && pairs[index - 1].isSame === pair.isSame ? run + 1 : 1
        longest = Math.max(longest, run)
    })
    return longest
}

function hasIdenticalNeighbours(pairs: PosnerPlannedPair[]) {
    return pairs.some((pair, index) => index > 0 &&
        pairs[index - 1].leftLetter === pair.leftLetter && pairs[index - 1].rightLetter === pair.rightLetter)
}

function assertValidPair(pair: PosnerPlannedPair) {
    const left = pair.leftLetter
    const right = pair.rightLetter
    assert.ok(UPPER_LETTERS.includes(left.toUpperCase() as typeof UPPER_LETTERS[number]), left)
    assert.ok(UPPER_LETTERS.includes(right.toUpperCase() as typeof UPPER_LETTERS[number]), right)
    assert.equal(pair.isSame, pair.pairType !== "different")
    assert.equal(pair.caseCondition, isUpper(left) === isUpper(right) ? "same_case" : "mixed_case")

    if (pair.pairType === "physical") {
        assert.equal(left, right)
    } else if (pair.pairType === "name") {
        assert.notEqual(left, right)
        assert.equal(left.toLowerCase(), right.toLowerCase())
    } else {
        assert.notEqual(left.toLowerCase(), right.toLowerCase())
        assert.ok(!EXCLUDED_DIFFERENT_PAIRS.has(`${left.toUpperCase()}|${right.toUpperCase()}`), `${left}${right}`)
    }
}

test("cell counts follow the floor formulas for every trial count", () => {
    for (let total = 8; total <= 200; total++) {
        const counts = countPosnerCells(total)
        const same = Math.floor(total / 2)
        const different = total - same
        assert.equal(counts.physical + counts.name + counts.differentSameCase + counts.differentMixedCase, total)
        assert.equal(counts.physical, Math.floor(same / 2))
        assert.equal(counts.name, same - Math.floor(same / 2))
        assert.equal(counts.differentSameCase, Math.floor(different / 2))
        assert.equal(counts.differentMixedCase, different - Math.floor(different / 2))
    }
    assert.deepEqual(countPosnerCells(40), { physical: 10, name: 10, differentSameCase: 10, differentMixedCase: 10 })
    assert.deepEqual(countPosnerCells(48), { physical: 12, name: 12, differentSameCase: 12, differentMixedCase: 12 })
    assert.deepEqual(countPosnerCells(9), { physical: 2, name: 2, differentSameCase: 2, differentMixedCase: 3 })
    assert.deepEqual(countPosnerCells(50), { physical: 12, name: 13, differentSameCase: 12, differentMixedCase: 13 })
    assert.deepEqual(countPosnerCells(Number.NaN), { physical: 0, name: 0, differentSameCase: 0, differentMixedCase: 0 })
})

test("main plans deal exactly the cell counts with valid pairs", () => {
    for (const total of PLAN_SIZES) {
        for (let seed = 1; seed <= 20; seed++) {
            const pairs = buildPosnerMainPairs(total, seededRng(seed))
            assert.equal(pairs.length, total)
            const counts = countBy(pairs, cellOf)
            const expected = countPosnerCells(total)
            for (const cell of Object.keys(expected) as Cell[]) {
                assert.equal(counts.get(cell) ?? 0, expected[cell], `${cell} at n = ${total}, seed ${seed}`)
            }
            for (const pair of pairs) {
                assertValidPair(pair)
                assert.equal(pair.isPractice, false)
            }
        }
    }
})

test("letters, case variants and Different partners are balanced within each cell", () => {
    for (const total of BALANCE_SIZES) {
        for (let seed = 1; seed <= 20; seed++) {
            const pairs = buildPosnerMainPairs(total, seededRng(seed))
            for (const cell of ["physical", "name", "differentSameCase", "differentMixedCase"] as Cell[]) {
                const cellPairs = pairs.filter((pair) => cellOf(pair) === cell)
                // case variant = whether the left letter is upper case
                assert.ok(spread(countBy(cellPairs, (pair) => String(isUpper(pair.leftLetter))), ["true", "false"]) <= 1, `${cell} variants, n = ${total}`)
                assert.ok(spread(countBy(cellPairs, (pair) => pair.leftLetter.toUpperCase()), UPPER_LETTERS) <= 1, `${cell} left letters, n = ${total}`)
                assert.ok(spread(countBy(cellPairs, (pair) => pair.rightLetter.toUpperCase()), UPPER_LETTERS) <= 1, `${cell} right letters, n = ${total}`)
            }
        }
    }
})

test("with a trial count divisible by 4, case agreement says nothing about the answer", () => {
    for (const total of [8, 40, 48, 100, 200]) {
        const pairs = buildPosnerMainPairs(total, seededRng(total))
        for (const caseCondition of ["same_case", "mixed_case"]) {
            const subset = pairs.filter((pair) => pair.caseCondition === caseCondition)
            assert.equal(subset.filter((pair) => pair.isSame).length * 2, subset.length, `${caseCondition}, n = ${total}`)
        }
    }
})

function showsLetter(pair: PosnerPlannedPair, letter: string) {
    return pair.leftLetter.toUpperCase() === letter || pair.rightLetter.toUpperCase() === letter
}

// per letter: in how many Same and in how many Different trials it is shown
function lettersPerAnswer(pairs: PosnerPlannedPair[]) {
    const same = new Map<string, number>()
    const different = new Map<string, number>()
    for (const letter of UPPER_LETTERS) {
        same.set(letter, pairs.filter((pair) => pair.isSame && showsLetter(pair, letter)).length)
        different.set(letter, pairs.filter((pair) => !pair.isSame && showsLetter(pair, letter)).length)
    }
    return { same, different }
}

test("at 48 trials every letter is equally often part of a Same and of a Different trial", () => {
    for (let seed = 1; seed <= 20; seed++) {
        const pairs = buildPosnerMainPairs(48, seededRng(seed))
        for (const letter of UPPER_LETTERS) {
            assert.equal(pairs.filter((pair) => pair.isSame && showsLetter(pair, letter)).length, 4, `${letter} in Same trials`)
            assert.equal(pairs.filter((pair) => !pair.isSame && showsLetter(pair, letter)).length, 8, `${letter} in Different trials`)
        }
    }
})

// No letter predicts the answer at any trial count, not only at multiples of
// 24 (a partial rotation round once showed one letter in 4 and another in 8
// of the Different trials at n = 40, the config of old 1.0 sessions)
test("at every trial count each letter is part of the Same and of the Different trials equally often, give or take one", () => {
    for (const total of BALANCE_SIZES) {
        for (let seed = 1; seed <= 20; seed++) {
            const { same, different } = lettersPerAnswer(buildPosnerMainPairs(total, seededRng(seed * 101 + total)))
            assert.ok(spread(same, UPPER_LETTERS) <= 1, `Same trials per letter at n = ${total}, seed ${seed}: ${[...same.values()]}`)
            assert.ok(spread(different, UPPER_LETTERS) <= 1, `Different trials per letter at n = ${total}, seed ${seed}: ${[...different.values()]}`)
            if (total % 24 === 0) {
                assert.equal(spread(same, UPPER_LETTERS), 0, `Same trials per letter at n = ${total}`)
                assert.equal(spread(different, UPPER_LETTERS), 0, `Different trials per letter at n = ${total}`)
            }
        }
    }
    // also with degenerate random sources
    for (const rng of [() => 0, () => 0.999999, () => 1]) {
        for (const total of [36, 40, 41, 54]) {
            const { same, different } = lettersPerAnswer(buildPosnerMainPairs(total, rng))
            assert.ok(spread(same, UPPER_LETTERS) <= 1 && spread(different, UPPER_LETTERS) <= 1, `n = ${total}`)
        }
    }
})

test("long plans use all 24 allowed Different pairs and none of the excluded ones", () => {
    const pairs = buildPosnerMainPairs(200, seededRng(7)).filter((pair) => !pair.isSame)
    const ordered = new Set(pairs.map((pair) => `${pair.leftLetter.toUpperCase()}|${pair.rightLetter.toUpperCase()}`))
    assert.equal(ordered.size, 24)
    for (const excluded of EXCLUDED_DIFFERENT_PAIRS) assert.ok(!ordered.has(excluded), excluded)
})

test("trial order keeps answer runs short and never repeats a pair (constructive, also at 200)", () => {
    for (const total of PLAN_SIZES) {
        for (let seed = 1; seed <= 200; seed++) {
            const pairs = buildPosnerMainPairs(total, seededRng(seed * 31 + total))
            assert.ok(longestAnswerRun(pairs) <= MAX_SAME_ANSWER_RUN, `run of ${longestAnswerRun(pairs)} at n = ${total}, seed ${seed}`)
            assert.ok(!hasIdenticalNeighbours(pairs), `identical neighbours at n = ${total}, seed ${seed}`)
        }
    }
})

test("the planner holds its constraints with degenerate random sources", () => {
    for (const rng of [() => 0, () => 0.999999, () => 1, () => 0.5]) {
        for (const total of [8, 48, 200]) {
            const pairs = buildPosnerMainPairs(total, rng)
            assert.equal(pairs.length, total)
            assert.ok(longestAnswerRun(pairs) <= MAX_SAME_ANSWER_RUN)
            assert.ok(!hasIdenticalNeighbours(pairs))
            pairs.forEach(assertValidPair)
        }
    }
})

test("practice comes first, is tagged, and teaches the Aa pair from two trials on", () => {
    for (let practice = 0; practice <= 8; practice++) {
        for (let seed = 1; seed <= 20; seed++) {
            const practicePairs = buildPosnerPracticePairs(practice, seededRng(seed))
            assert.equal(practicePairs.length, practice)
            assert.ok(practicePairs.every((pair) => pair.isPractice))
            practicePairs.forEach(assertValidPair)
            assert.ok(!hasIdenticalNeighbours(practicePairs))
            const cells = new Set(practicePairs.map(cellOf))
            if (practice >= 2) assert.ok(cells.has("name"), `practice ${practice} without an Aa pair`)
            if (practice >= 4) assert.equal(cells.size, 4, `practice ${practice} misses a cell`)

            const plan = buildPosnerTrialPlan(48, practice, seededRng(seed))
            assert.equal(plan.length, practice + 48)
            assert.ok(plan.slice(0, practice).every((pair) => pair.isPractice))
            assert.ok(plan.slice(practice).every((pair) => !pair.isPractice))
        }
    }
})

// --- Summary ---

let trialCounter = 0

function trialFrom(pair: PosnerPlannedPair, response: "same" | "different" | null, rtMs: number): PosnerLetterMatchTrial {
    const timeout = response === null
    return {
        ...pair,
        trialIndex: trialCounter++,
        response,
        correct: !timeout && (response === "same") === pair.isSame,
        rtMs,
        timeout,
        suspectRT: !timeout && rtMs < 150,
        timestampIso: "2026-10-03T10:00:00.000Z"
    }
}

const RT_BY_TYPE = { physical: 500, name: 580, different: 620 } as const

function perfectRun(total = 48, practice = 0) {
    return buildPosnerTrialPlan(total, practice, seededRng(3)).map((pair) =>
        trialFrom(pair, pair.isSame ? "same" : "different", RT_BY_TYPE[pair.pairType]))
}

test("a perfect responder gets the name cost of the RT difference", () => {
    const summary = computePosnerLetterMatchSummary(perfectRun())
    assert.deepEqual(summary, {
        physicalRt: 500,
        nameRt: 580,
        nameCost: 80,
        differentRt: 620,
        accPhysical: 100,
        accName: 100,
        accDifferent: 100,
        suspectCount: 0,
        suspectWarning: false,
        timeoutRate: 0,
        timeoutWarning: false
    })
    assert.equal(looksLikeAppearanceJudging(summary as unknown as Record<string, unknown>), false)
})

test("judging appearance instead of names empties the name cell and is recognised", () => {
    const trials = buildPosnerMainPairs(48, seededRng(5)).map((pair) =>
        trialFrom(pair, pair.leftLetter === pair.rightLetter ? "same" : "different", 500))
    const summary = computePosnerLetterMatchSummary(trials) as unknown as Record<string, unknown>
    assert.equal(summary.accPhysical, 100)
    assert.equal(summary.accName, 0)
    assert.equal(summary.accDifferent, 100)
    assert.equal(summary.physicalRt, 500)
    assert.equal(summary.nameRt, null)
    assert.equal(summary.nameCost, null)
    assert.equal(looksLikeAppearanceJudging(summary), true)
})

test("practice trials never change the summary", () => {
    const withoutPractice = computePosnerLetterMatchSummary(perfectRun(48, 0))
    const practice = buildPosnerPracticePairs(8, seededRng(9)).map((pair, index) =>
        index % 2 === 0 ? trialFrom(pair, null, 2000) : trialFrom(pair, pair.isSame ? "different" : "same", 90))
    assert.deepEqual(computePosnerLetterMatchSummary([...practice, ...perfectRun(48, 0)]), withoutPractice)
})

test("anticipations and timeouts leave the medians; timeouts count as errors", () => {
    const pairs = buildPosnerMainPairs(48, seededRng(11))
    const physical = pairs.filter((pair) => pair.pairType === "physical")
    const trials = pairs.map((pair) => {
        // 12 timeouts: every Different trial with a same-case pair
        if (pair.pairType === "different" && pair.caseCondition === "same_case") return trialFrom(pair, null, 2000)
        // two anticipations on physical pairs, correct but far too fast
        if (pair === physical[0] || pair === physical[1]) return trialFrom(pair, "same", 100)
        return trialFrom(pair, pair.isSame ? "same" : "different", RT_BY_TYPE[pair.pairType])
    })
    const summary = computePosnerLetterMatchSummary(trials) as unknown as Record<string, unknown>
    assert.equal(summary.physicalRt, 500)
    assert.equal(summary.differentRt, 620)
    assert.equal(summary.accPhysical, 100)
    assert.equal(summary.accDifferent, 50)
    assert.equal(summary.suspectCount, 2)
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutRate, 25)
    assert.equal(summary.timeoutWarning, true)
})

test("trials of the cued v1 task keep their v1 summary", () => {
    const legacy = (rule: "physical" | "name", leftLetter: string, rightLetter: string, isSame: boolean, response: "same" | "different", rtMs: number): PosnerLetterMatchLegacyTrial => ({
        trialIndex: trialCounter++,
        rule,
        leftLetter,
        rightLetter,
        isSame,
        response,
        correct: (response === "same") === isSame,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-09-30T10:00:00.000Z"
    })
    const trials = [
        legacy("physical", "A", "A", true, "same", 500),
        legacy("physical", "b", "b", true, "same", 520),
        legacy("physical", "A", "a", false, "different", 610),
        legacy("physical", "A", "B", false, "different", 590),
        legacy("name", "A", "a", true, "same", 600),
        legacy("name", "e", "E", true, "same", 640),
        legacy("name", "A", "b", false, "different", 650),
        legacy("name", "a", "B", false, "same", 700)
    ]
    assert.deepEqual(computePosnerLetterMatchSummary(trials), {
        physicalRt: 510,
        nameRt: 620,
        nameCost: 110,
        physicalAcc: 100,
        nameAcc: 75,
        suspectWarning: false,
        timeoutWarning: false
    })
})

test("an empty run has no values instead of zeros", () => {
    const summary = computePosnerLetterMatchSummary([])
    assert.deepEqual(summary, {
        physicalRt: null,
        nameRt: null,
        nameCost: null,
        differentRt: null,
        accPhysical: null,
        accName: null,
        accDifferent: null,
        suspectCount: 0,
        suspectWarning: false,
        timeoutRate: 0,
        timeoutWarning: false
    })
    // a run of practice trials only scores like an empty run
    const practiceOnly = buildPosnerPracticePairs(4, seededRng(2)).map((pair) => trialFrom(pair, "same", 600))
    assert.deepEqual(computePosnerLetterMatchSummary(practiceOnly), summary)
})
