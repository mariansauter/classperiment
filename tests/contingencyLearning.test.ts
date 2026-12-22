import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    arrangeWithoutColourRepeats,
    buildAssignment,
    buildPracticeBlock,
    buildTestBlock,
    CL_COLOURS,
    CL_WORD_SETS,
    colourForKey,
    computeContingencyLearningSummary,
    formatAssignment,
    getWordSet,
    isValidClRun,
    parseAssignment,
    type ClAssignment,
    type ClColourId,
    type ClEndRecord,
    type ClRecord,
    type ClStimulus,
    type ClTrial
} from "../src/lib/tasks/contingencyLearningLogic"
import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { CL_PREVIEW, CL_STRUCTURE, CL_THRESHOLDS, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"

// a deterministic random source for the lists
function lcg(seed: number) {
    let state = seed
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
}

const WORDS = CL_WORD_SETS.en
const ASSIGNMENT: ClAssignment = { MOVE: "blue", FALL: "green", GRIP: "orange", SENT: "violet" }

function noRepeats(items: readonly { colour: ClColourId }[], previous: ClColourId | null) {
    let last = previous
    for (const item of items) {
        if (item.colour === last) return false
        last = item.colour
    }
    return true
}

// a run of the test: every stimulus answered as the policy says
function runTest(
    stimuli: readonly ClStimulus[],
    policy: (stimulus: ClStimulus, index: number) => { response: ClColourId | null; rtMs: number | null; timeout?: boolean; invalid?: boolean },
    practice: ClTrial[] = []
): ClTrial[] {
    return [
        ...practice,
        ...stimuli.map((stimulus, index) => {
            const answer = policy(stimulus, index)
            const trial: ClTrial = {
                trialIndex: practice.length + index,
                block: Math.floor(index / CL_STRUCTURE.TRIALS_PER_BLOCK) + 1,
                isPractice: false,
                practiceRound: null,
                word: stimulus.word,
                colour: stimulus.colour,
                dominant: stimulus.dominant,
                response: answer.response,
                correct: answer.response !== null && answer.response === stimulus.colour,
                rtMs: answer.rtMs,
                timeout: answer.timeout === true,
                premature: answer.rtMs !== null && answer.rtMs < CL_THRESHOLDS.RT_MIN_MS,
                invalid: answer.invalid === true,
                timestampIso: "2026-10-13T10:00:00.000Z"
            }
            return trial
        })
    ]
}

function fullTest(random = lcg(3)): ClStimulus[] {
    const blocks: ClStimulus[] = []
    let previous: ClColourId | null = null
    for (let block = 0; block < CL_STRUCTURE.BLOCKS; block++) {
        const list = buildTestBlock(WORDS, ASSIGNMENT, previous, random)
        blocks.push(...list)
        previous = list[list.length - 1].colour
    }
    return blocks
}

function endRecord(overrides: Partial<ClEndRecord> = {}): ClEndRecord {
    return {
        kind: "end",
        skipped: false,
        practiceRounds: 1,
        practiceCorrect: [15],
        assignment: ASSIGNMENT,
        noticed: "unsure",
        answers: [
            { word: "MOVE", chosen: "blue", correct: true, confidence: 2 },
            { word: "FALL", chosen: "blue", correct: false, confidence: 0 },
            { word: "GRIP", chosen: "orange", correct: true, confidence: 3 },
            { word: "SENT", chosen: "green", correct: false, confidence: 1 }
        ],
        ...overrides
    }
}

// frequent pairings answered in 600 ms, rare ones in 650 ms, all correct
const fastFrequent = (stimulus: ClStimulus) => ({ response: stimulus.colour, rtMs: stimulus.dominant ? 600 : 650 })

test("the four colours carry the keys S D J K from left to right (1.1; two per hand); the words follow the page language", () => {
    assert.deepEqual(CL_COLOURS.map((colour) => colour.key), ["S", "D", "J", "K"])
    assert.deepEqual(CL_COLOURS.map((colour) => colour.hex), ["#56B4E9", "#009E73", "#E69F00", "#CC79A7"])
    assert.equal(colourForKey("s"), "blue")
    assert.equal(colourForKey("K"), "violet")
    assert.equal(colourForKey("j"), "orange")
    // the 1.0 keys F G H no longer answer
    assert.equal(colourForKey("f"), null)
    assert.equal(colourForKey("x"), null)
    assert.deepEqual(getWordSet("de"), ["HEFT", "PLAN", "KORB", "SITZ"])
    assert.deepEqual(getWordSet("en"), ["MOVE", "FALL", "GRIP", "SENT"])
    for (const words of Object.values(CL_WORD_SETS)) {
        assert.ok(words.every((word) => word.length === 4))
        // no letter shared at the same position
        for (let position = 0; position < 4; position++) {
            assert.equal(new Set(words.map((word) => word[position])).size, words.length, `position ${position}`)
        }
    }
})

test("the assignment: one dominant colour per word, one word per colour, drawn at random", () => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 60; seed++) {
        const assignment = buildAssignment(WORDS, lcg(seed))
        assert.deepEqual(Object.keys(assignment), [...WORDS])
        assert.equal(new Set(Object.values(assignment)).size, 4)
        seen.add(Object.values(assignment).join(","))
    }
    assert.ok(seen.size > 5, "different students get different assignments")
})

test("a test block: every word 12 times, 9 in its dominant colour and once in each other; every colour 12 times; no colour twice in a row", () => {
    for (let seed = 1; seed <= 25; seed++) {
        const previous = CL_COLOURS[seed % 4].id
        const block = buildTestBlock(WORDS, ASSIGNMENT, previous, lcg(seed))
        assert.equal(block.length, 48)
        for (const word of WORDS) {
            const ofWord = block.filter((item) => item.word === word)
            assert.equal(ofWord.length, 12)
            assert.equal(ofWord.filter((item) => item.dominant).length, 9)
            assert.ok(ofWord.filter((item) => item.dominant).every((item) => item.colour === ASSIGNMENT[word]))
            for (const colour of CL_COLOURS) {
                if (colour.id !== ASSIGNMENT[word]) assert.equal(ofWord.filter((item) => item.colour === colour.id).length, 1, `${word} in ${colour.id}`)
            }
        }
        for (const colour of CL_COLOURS) {
            assert.equal(block.filter((item) => item.colour === colour.id).length, 12)
        }
        assert.ok(noRepeats(block, previous), `seed ${seed}`)
    }
})

test("the practice: #### four times in every colour, no colour twice in a row; the arranger keeps the items", () => {
    const practice = buildPracticeBlock("green", lcg(7))
    assert.equal(practice.length, 16)
    assert.ok(practice.every((item) => item.word === "####" && item.dominant === null))
    for (const colour of CL_COLOURS) assert.equal(practice.filter((item) => item.colour === colour.id).length, 4)
    assert.ok(noRepeats(practice, "green"))

    const items = [{ colour: "blue" as const, id: 1 }, { colour: "blue" as const, id: 2 }, { colour: "green" as const, id: 3 }]
    const arranged = arrangeWithoutColourRepeats(items, null, lcg(1))
    assert.deepEqual(arranged.map((item) => item.id).sort(), [1, 2, 3])
    assert.ok(noRepeats(arranged, null))
})

test("scoring: means per pairing, the effect as rare minus frequent, errors over the valid trials", () => {
    const stimuli = fullTest()
    const records: ClRecord[] = [...runTest(stimuli, fastFrequent), endRecord()]
    const summary = computeContingencyLearningSummary(records)
    assert.equal(summary.frequentRt, 600)
    assert.equal(summary.rareRt, 650)
    assert.equal(summary.contingencyEffect, 50)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.errFrequent, 0)
    assert.equal(summary.errRare, 0)
    assert.equal(summary.accuracy, 100)
    assert.equal(summary.validFrequentRts, 108)
    assert.equal(summary.validRareRts, 36)
    assert.equal(summary.testTrials, 144)
    for (const block of [1, 2, 3]) {
        assert.equal(summary[`block${block}Frequent` as "block1Frequent"], 600)
        assert.equal(summary[`block${block}Rare` as "block1Rare"], 650)
        assert.equal(summary[`block${block}Effect` as "block1Effect"], 50)
    }
    assert.equal(summary.noticed, "unsure")
    assert.equal(summary.noticedYesPct, 0)
    assert.equal(summary.awarenessCorrect, 2)
    assert.equal(summary.awarenessConfidence, 1.5)
    // the split by the questions: MOVE and GRIP named, FALL and SENT not; the same times here
    assert.equal(summary.namedFrequentRt, 600)
    assert.equal(summary.namedRareRt, 650)
    assert.equal(summary.namedEffect, 50)
    assert.equal(summary.notNamedFrequentRt, 600)
    assert.equal(summary.notNamedRareRt, 650)
    assert.equal(summary.notNamedEffect, 50)
    assert.equal(summary.practiceRounds, 1)
    assert.equal(summary.practicePassed, true)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
})

test("the split by the questions (1.1): the effect of the words whose dominant colour was named and of the others, from the same usable RTs; empty without all four answers, without a personal effect, or below 18 and 6 RTs in a group", () => {
    const stimuli = fullTest()
    // MOVE and GRIP (named in endRecord) 100 ms slower in their rare pairings, FALL and SENT 20 ms
    const byWord = (stimulus: ClStimulus) => ({ response: stimulus.colour, rtMs: stimulus.dominant ? 600 : (stimulus.word === "MOVE" || stimulus.word === "GRIP" ? 700 : 620) })
    const summary = computeContingencyLearningSummary([...runTest(stimuli, byWord), endRecord()])
    assert.equal(summary.contingencyEffect, 60)
    assert.equal(summary.namedFrequentRt, 600)
    assert.equal(summary.namedRareRt, 700)
    assert.equal(summary.namedEffect, 100)
    assert.equal(summary.notNamedFrequentRt, 600)
    assert.equal(summary.notNamedRareRt, 620)
    assert.equal(summary.notNamedEffect, 20)
    // every dominant colour named: the other group is empty
    const allNamed = computeContingencyLearningSummary([...runTest(stimuli, byWord), endRecord({ answers: WORDS.map((word) => ({ word, chosen: ASSIGNMENT[word], correct: true, confidence: 2 })) })])
    assert.equal(allNamed.awarenessCorrect, 4)
    assert.equal(allNamed.namedEffect, 60)
    assert.equal(allNamed.notNamedFrequentRt, null)
    assert.equal(allNamed.notNamedRareRt, null)
    assert.equal(allNamed.notNamedEffect, null)
    // no answers (the run ended before the questions): no split
    const unanswered = computeContingencyLearningSummary([...runTest(stimuli, byWord), endRecord({ answers: [] })])
    assert.equal(unanswered.contingencyEffect, 60)
    assert.equal(unanswered.namedEffect, null)
    assert.equal(unanswered.notNamedEffect, null)
    // without a personal effect (accuracy below 75 %): nothing, like the headline
    const disqualified = computeContingencyLearningSummary([
        ...runTest(stimuli, (stimulus, index) => ({ response: index % 3 === 0 ? (stimulus.colour === "blue" ? "green" : "blue") : stimulus.colour, rtMs: 600 })),
        endRecord()
    ])
    assert.notEqual(disqualified.effectReason, null)
    assert.equal(disqualified.namedEffect, null)
    assert.equal(disqualified.notNamedFrequentRt, null)
    // one named word whose rare trials are all wrong: its frequent mean stays, the group's rare mean and effect do not (the other three words: 620 against 600)
    const oneNamed = computeContingencyLearningSummary([
        ...runTest(stimuli, (stimulus) => stimulus.word === "MOVE" && stimulus.dominant === false ? { response: stimulus.colour === "blue" ? "green" : "blue", rtMs: 700 } : { response: stimulus.colour, rtMs: stimulus.dominant ? 600 : 620 }),
        endRecord({ answers: WORDS.map((word) => ({ word, chosen: word === "MOVE" ? ASSIGNMENT[word] : "blue", correct: word === "MOVE", confidence: 1 })) })
    ])
    assert.equal(oneNamed.effectReason, null)
    assert.equal(oneNamed.awarenessCorrect, 1)
    assert.ok(oneNamed.namedFrequentRt !== null)
    assert.equal(oneNamed.namedRareRt, null)
    assert.equal(oneNamed.namedEffect, null)
    assert.equal(oneNamed.notNamedEffect, 20)
})

test("exclusions: the trial after an error, a timeout or a premature response leaves the RTs but keeps its accuracy; the rule restarts at a block", () => {
    const stimuli = fullTest()
    // the first trial of block 2 is wrong (index 48); the last of block 1 (47) times out, so block 2's first trial is not excluded by it
    const records = runTest(stimuli, (stimulus, index) => {
        if (index === 47) return { response: null, rtMs: null, timeout: true }
        if (index === 48) return { response: stimulus.colour === "blue" ? "green" : "blue", rtMs: 700 }
        if (index === 10) return { response: stimulus.colour, rtMs: 120 }
        if (index === 20) return { response: stimulus.colour, rtMs: 2000 }
        if (index === 21) return { response: stimulus.colour, rtMs: 2000 }
        return fastFrequent(stimulus)
    })
    const summary = computeContingencyLearningSummary([...records, endRecord()])
    // 144 minus: 47 (timeout), 48 (wrong), 49 (after the error), 10 (premature), 11 (after it); 2000 ms still counts
    assert.equal(summary.validFrequentRts + summary.validRareRts, 144 - 5)
    assert.equal(summary.timeoutCount, 1)
    assert.equal(summary.wrongCount, 1)
    assert.equal(summary.prematureCount, 1)
    assert.equal(summary.suspectCount, 1)
    assert.equal(summary.timeoutRate, 1)
    // three errors out of 144 valid trials
    assert.equal(summary.accuracy, Number(((141 / 144) * 100).toFixed(1)))
    const errorTotal = (summary.errFrequent! * 108 + summary.errRare! * 36) / 100
    assert.ok(Math.abs(errorTotal - 3) < 0.2, `errors ${errorTotal}`)

    // a hidden tab voids the trial for every count and changes nothing else
    const hidden = runTest(stimuli, (stimulus, index) => index === 5 ? { response: null, rtMs: null, invalid: true } : fastFrequent(stimulus))
    const hiddenSummary = computeContingencyLearningSummary([...hidden, endRecord()])
    assert.equal(hiddenSummary.invalidCount, 1)
    assert.equal(hiddenSummary.validFrequentRts + hiddenSummary.validRareRts, 143)
    assert.equal(hiddenSummary.accuracy, 100)
})

test("thresholds: too few usable RTs or accuracy below 75 % leave the effect empty with a reason; a block's means need 18 and 6", () => {
    const stimuli = fullTest()
    // every rare trial wrong: 0 rare RTs, accuracy 75 % exactly
    const noRare = computeContingencyLearningSummary([...runTest(stimuli, (stimulus) => stimulus.dominant ? fastFrequent(stimulus) : { response: stimulus.colour === "blue" ? "green" : "blue", rtMs: 700 }), endRecord()])
    assert.equal(noRare.effectReason, "tooFewTrials")
    assert.equal(noRare.contingencyEffect, null)
    assert.equal(noRare.rareRt, null)
    assert.equal(noRare.accuracy, 75)
    assert.equal(noRare.block1Rare, null)
    assert.equal(noRare.block1Effect, null)

    // the first 40 answers wrong (accuracy 72.2 %); blocks 2 and 3 keep enough RTs of both pairings
    const lowAccuracy = computeContingencyLearningSummary([...runTest(stimuli, (stimulus, index) =>
        index < 40 ? { response: stimulus.colour === "blue" ? "green" : "blue", rtMs: 700 } : fastFrequent(stimulus)
    ), endRecord()])
    assert.equal(lowAccuracy.effectReason, "lowAccuracy")
    assert.equal(lowAccuracy.contingencyEffect, null)
    assert.ok(lowAccuracy.frequentRt !== null && lowAccuracy.rareRt !== null)

    // two practice rounds below the pass mark: only practice trials and the end record
    const skipped = computeContingencyLearningSummary([endRecord({ skipped: true, practiceCorrect: [8, 9], practiceRounds: 2, noticed: null, answers: [] })])
    assert.equal(skipped.effectReason, "practiceFailed")
    // skipped at the colour check
    assert.equal(computeContingencyLearningSummary([endRecord({ skipped: true, practiceCorrect: [], practiceRounds: 0, noticed: null, answers: [] })]).effectReason, "skipped")
    assert.equal(skipped.practicePassed, false)
    assert.equal(skipped.practiceRounds, 2)
    assert.equal(skipped.awarenessCorrect, null)
    assert.equal(skipped.noticedYesPct, null)
    assert.equal(skipped.testTrials, 0)

    // block 3 with only 5 usable rare RTs shows no rare mean, block 1 does
    const thinBlock = computeContingencyLearningSummary([...runTest(stimuli, (stimulus, index) =>
        index >= 96 && !stimulus.dominant && index < 140 ? { response: null, rtMs: null, timeout: true } : fastFrequent(stimulus)
    ), endRecord()])
    assert.equal(thinBlock.block1Rare, 650)
    assert.equal(thinBlock.block3Rare, null)
    assert.equal(thinBlock.block3Effect, null)
    // the run as a whole still has enough rare RTs from blocks 1 and 2
    assert.equal(thinBlock.effectReason, null)
    assert.ok(thinBlock.validRareRts >= CL_THRESHOLDS.MIN_RARE_RTS)
})

test("the task is registered as experimental with the preview as its one setting, with the effect as its headline; the catalog hides the regularity", () => {
    const definition = taskDefinitions.contingency_learning
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.taskVersion, "1.1")
    assert.deepEqual(definition.configFields.map((field) => [field.key, field.min, field.max, field.step]), [["previewMs", 0, 500, 50]])
    assert.deepEqual(definition.defaultConfig, { previewMs: 250 })
    assert.deepEqual(CL_PREVIEW, { DEFAULT_MS: 250, MIN_MS: 0, MAX_MS: 500, STEP_MS: 50 })
    // the runner's own clamping: the default for anything unreadable, the bounds, whole numbers
    assert.deepEqual(definition.validateConfig({}), { previewMs: 250 })
    assert.deepEqual(definition.validateConfig(null), { previewMs: 250 })
    assert.deepEqual(definition.validateConfig({ previewMs: 0 }), { previewMs: 0 })
    assert.deepEqual(definition.validateConfig({ previewMs: 900 }), { previewMs: 500 })
    assert.deepEqual(definition.validateConfig({ previewMs: -20 }), { previewMs: 0 })
    assert.deepEqual(definition.validateConfig({ previewMs: "150" }), { previewMs: 150 })
    assert.deepEqual(definition.validateConfig({ previewMs: 149.6 }), { previewMs: 150 })
    assert.equal(definition.mobileInputMode, "task_ui")
    // portrait allowed: a rotation gate would restart the run mid-test
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.distribution.getValue({ contingencyEffect: 42 }), 42)
    assert.equal(definition.distribution.getValue({ contingencyEffect: null }), null)
    for (const text of [definition.displayName, definition.description, taskLibraryInfo.contingency_learning.principle]) {
        assert.doesNotMatch(text, /contingen|regularit|learn/i, text)
    }
    assert.match(taskLibraryInfo.contingency_learning.lectureHallFit, /Schmidt, Crump, Cheesman & Besner, 2007/)
})

test("presenter: the two pairings as a paired plot, the error rates, the three block effects and the awareness answers as cards", () => {
    const stimuli = fullTest()
    const summaries = [
        computeContingencyLearningSummary([...runTest(stimuli, fastFrequent), endRecord({ noticed: "yes" })]),
        computeContingencyLearningSummary([...runTest(stimuli, (stimulus) => ({ response: stimulus.colour, rtMs: stimulus.dominant ? 700 : 720 })), endRecord()]),
        computeContingencyLearningSummary([...runTest(stimuli, (stimulus) => ({ response: stimulus.colour, rtMs: 640 })), endRecord({ noticed: "no" })])
    ].map((summary) => ({ ...summary }))
    const presenter = buildInstructorPresenterData("contingency_learning", summaries)
    assert.ok(presenter)
    assert.equal(presenter.plot?.series.map((item) => item.id).join(","), "frequent,rare")
    assert.deepEqual(presenter.cards.map((item) => item.id), ["errFrequent", "errRare", "block1", "block2", "block3", "namedEffect", "notNamedEffect", "noticed", "noticedNo", "noticedUnsure", "awarenessCorrect", "confidence"])
    assert.equal(presenter.hero.metric?.mean, (50 + 20 + 0) / 3)
    // the same times for every word here: both groups show the headline's effects
    assert.equal(presenter.cards.find((item) => item.id === "namedEffect")?.metric?.mean, (50 + 20 + 0) / 3)
    assert.equal(presenter.cards.find((item) => item.id === "notNamedEffect")?.metric?.mean, (50 + 20 + 0) / 3)
    assert.equal(presenter.cards.find((item) => item.id === "noticed")?.metric?.mean, 100 / 3)
    assert.equal(presenter.cards.find((item) => item.id === "noticedNo")?.metric?.mean, 100 / 3)
    assert.equal(presenter.cards.find((item) => item.id === "noticedUnsure")?.metric?.mean, 100 / 3)
    assert.equal(presenter.cards.find((item) => item.id === "awarenessCorrect")?.metric?.mean, 2)
    assert.equal(presenter.cards.find((item) => item.id === "confidence")?.metric?.mean, 1.5)
    const contrast = buildPairedContrast("contingency_learning", summaries)
    assert.ok(contrast)
    assert.equal(Math.round(contrast.stats!.meanDiff * 1000) / 1000, Math.round(((50 + 20 + 0) / 3) * 1000) / 1000)
})

test("presenter: a student without a personal effect leaves the plot, the paired panel, the error rates and the blocks, but not the awareness cards", () => {
    const stimuli = fullTest()
    const qualified = [
        computeContingencyLearningSummary([...runTest(stimuli, fastFrequent), endRecord({ noticed: "yes" })]),
        computeContingencyLearningSummary([...runTest(stimuli, (stimulus) => ({ response: stimulus.colour, rtMs: stimulus.dominant ? 700 : 720 })), endRecord()]),
        computeContingencyLearningSummary([...runTest(stimuli, (stimulus) => ({ response: stimulus.colour, rtMs: 640 })), endRecord({ noticed: "no" })])
    ]
    // a third of the answers wrong: accuracy 67 %, no effect, but fast rare RTs
    const disqualified = computeContingencyLearningSummary([
        ...runTest(stimuli, (stimulus, index) => ({ response: index % 3 === 0 ? (stimulus.colour === "blue" ? "green" : "blue") : stimulus.colour, rtMs: stimulus.dominant ? 900 : 400 })),
        endRecord({ noticed: "no" })
    ])
    assert.equal(disqualified.contingencyEffect, null)
    assert.notEqual(disqualified.effectReason, null)
    assert.ok((disqualified.rareRt as number) < (disqualified.frequentRt as number))
    const summaries = [...qualified, disqualified].map((summary) => ({ ...summary }))
    const presenter = buildInstructorPresenterData("contingency_learning", summaries)
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 3)
    for (const id of ["frequent", "rare"]) assert.equal(presenter.plot?.series.find((item) => item.id === id)?.metric?.count, 3, id)
    for (const id of ["errFrequent", "errRare", "block1", "block2", "block3", "namedEffect", "notNamedEffect"]) assert.equal(presenter.cards.find((item) => item.id === id)?.metric?.count, 3, id)
    for (const id of ["noticed", "noticedNo", "awarenessCorrect", "confidence"]) assert.equal(presenter.cards.find((item) => item.id === id)?.metric?.count, 4, id)
    // the paired panel agrees with the headline
    const contrast = buildPairedContrast("contingency_learning", summaries)
    assert.ok(contrast)
    assert.equal(contrast.stats!.n, 3)
    assert.equal(Math.round(contrast.stats!.meanDiff * 1000) / 1000, Math.round(((50 + 20 + 0) / 3) * 1000) / 1000)
})

test("the order: uniform among the allowed colours, so lag-2 repeats stay at the level of an unconstrained order", () => {
    const random = lcg(29)
    let lag2 = 0
    let pairs = 0
    let frequentRepeats = 0
    let frequent = 0
    for (let run = 0; run < 1500; run++) {
        const list = buildTestBlock(WORDS, ASSIGNMENT, null, random)
        assert.ok(noRepeats(list, null))
        for (let index = 2; index < list.length; index++) {
            pairs++
            if (list[index].colour === list[index - 2].colour) lag2++
            if (list[index].dominant) {
                frequent++
                if (list[index].word === list[index - 2].word && list[index].colour === list[index - 2].colour) frequentRepeats++
            }
        }
    }
    // the first-fit order of v0.13.2 to v0.13.4 gave 0.47 and 34 %
    assert.ok(lag2 / pairs > 0.29 && lag2 / pairs < 0.35, `P(lag 2) ${lag2 / pairs}`)
    assert.ok(frequentRepeats / frequent < 0.27, `frequent lag-2 repeats ${frequentRepeats / frequent}`)
})

test("the run: words and assignment are kept only when they are a word set with one colour per word; the summary carries the pairings", () => {
    assert.ok(isValidClRun({ words: [...WORDS], assignment: ASSIGNMENT }))
    assert.ok(isValidClRun({ words: [...CL_WORD_SETS.de], assignment: buildAssignment(CL_WORD_SETS.de, lcg(5)) }))
    assert.ok(!isValidClRun({ words: ["MOVE", "FALL", "GRIP"], assignment: ASSIGNMENT }))
    assert.ok(!isValidClRun({ words: [...WORDS], assignment: { ...ASSIGNMENT, SENT: "blue" } }))
    assert.ok(!isValidClRun({ words: [...WORDS], assignment: { ...ASSIGNMENT, SENT: "red" } }))
    assert.ok(!isValidClRun({ words: ["HEFT", "FALL", "GRIP", "SENT"], assignment: ASSIGNMENT }))
    assert.ok(!isValidClRun(null))
    assert.ok(!isValidClRun("x"))

    assert.equal(formatAssignment(ASSIGNMENT), "MOVE=blue;FALL=green;GRIP=orange;SENT=violet")
    assert.deepEqual(parseAssignment("MOVE=blue;FALL=green;GRIP=orange;SENT=violet")?.map((pair) => pair.colour), ["blue", "green", "orange", "violet"])
    assert.equal(parseAssignment("MOVE=red"), null)
    assert.equal(parseAssignment(null), null)

    const summary = computeContingencyLearningSummary([...runTest(fullTest(), fastFrequent), endRecord({ noticed: "unsure" })])
    assert.equal(summary.assignment, "MOVE=blue;FALL=green;GRIP=orange;SENT=violet")
    assert.deepEqual([summary.noticedYesPct, summary.noticedNoPct, summary.noticedUnsurePct], [0, 0, 100])
    const skipped = computeContingencyLearningSummary([endRecord({ skipped: true, noticed: null, answers: [] })])
    assert.deepEqual([skipped.noticedYesPct, skipped.noticedNoPct, skipped.noticedUnsurePct], [null, null, null])
    assert.equal(skipped.testTrials, 0)
})

test("rehearsal: simulated students keep effect = rare − frequent and the awareness answers in range", () => {
    const stimuli = fullTest()
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "contingency_learning",
        taskVersion: "1.1",
        clientId: "seed-client",
        summaryId: "seed-summary",
        summary: { ...computeContingencyLearningSummary([...runTest(stimuli, fastFrequent), endRecord({ noticed: "yes" })]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 144, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const random = lcg(11)
    const noticed = new Set<string>()
    const assignments = new Set<string>()
    for (let index = 0; index < 30; index++) {
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }).summary as Record<string, number | string | null>
        assert.equal(summary.contingencyEffect, (summary.rareRt as number) - (summary.frequentRt as number))
        for (const block of [1, 2, 3]) {
            assert.equal(summary[`block${block}Effect`], (summary[`block${block}Rare`] as number) - (summary[`block${block}Frequent`] as number))
        }
        assert.ok(Number.isInteger(summary.awarenessCorrect) && (summary.awarenessCorrect as number) >= 0 && (summary.awarenessCorrect as number) <= 4)
        // the split keeps its differences and follows the number of named words
        for (const group of ["named", "notNamed"]) {
            const effect = summary[`${group}Effect`]
            if (effect !== null) assert.equal(effect, (summary[`${group}RareRt`] as number) - (summary[`${group}FrequentRt`] as number), group)
        }
        if (summary.awarenessCorrect === 0) assert.equal(summary.namedEffect, null)
        if (summary.awarenessCorrect === 4) assert.equal(summary.notNamedEffect, null)
        assert.ok((summary.awarenessConfidence as number) >= 0 && (summary.awarenessConfidence as number) <= 3)
        assert.ok(summary.noticedYesPct === 0 || summary.noticedYesPct === 100)
        // the three shares follow the one answer
        assert.equal((summary.noticedYesPct as number) + (summary.noticedNoPct as number) + (summary.noticedUnsurePct as number), 100)
        assert.equal(summary[`noticed${String(summary.noticed).replace(/^./, (letter) => letter.toUpperCase())}Pct`], 100)
        assert.ok((summary.errFrequent as number) >= 0 && (summary.accuracy as number) <= 100)
        assert.ok(parseAssignment(summary.assignment))
        noticed.add(String(summary.noticed))
        assignments.add(String(summary.assignment))
    }
    assert.ok(noticed.size > 1)
    // every simulated student has an assignment of their own draw
    assert.ok(assignments.size > 5)
})

test("duration: about five minutes with the default preview, over eight and a half at the time limit; four and a half without the preview", () => {
    const typical = estimateTaskDurationMs("contingency_learning", {}, "typical")
    const limit = estimateTaskDurationMs("contingency_learning", {}, "limit")
    assert.ok(typical !== null && typical > 290_000 && typical < 330_000, `typical ${typical}`)
    assert.ok(limit !== null && limit > 500_000 && limit < 560_000, `limit ${limit}`)
    assert.deepEqual(getTaskDurationLabel("contingency_learning", {}), { kind: "minutes", minutes: 5 })
    // the preview adds its time to every practice and test trial
    const classic = estimateTaskDurationMs("contingency_learning", { previewMs: 0 }, "typical")
    assert.ok(classic !== null && classic > 240_000 && classic < 300_000, `classic ${classic}`)
    assert.equal((typical as number) - (classic as number), (CL_STRUCTURE.PRACTICE_TRIALS + CL_STRUCTURE.BLOCKS * CL_STRUCTURE.TRIALS_PER_BLOCK) * CL_PREVIEW.DEFAULT_MS)
    assert.deepEqual(getTaskDurationLabel("contingency_learning", { previewMs: 0 }), { kind: "minutes", minutes: 4.5 })
})
