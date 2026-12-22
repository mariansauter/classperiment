import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    arrangeWithShortRuns,
    buildBlocks,
    buildHalves,
    buildPractice,
    buildVersion,
    computeSemanticPrimingSummary,
    getMaterial,
    responseForKey,
    unrelatedPairs,
    type SpmEndRecord,
    type SpmRecord,
    type SpmStimulus,
    type SpmTrial
} from "../src/lib/tasks/semanticPrimingLogic"
import { SPM_MATERIALS } from "../src/lib/tasks/semanticPrimingMaterials"
import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { SPM_STRUCTURE, SPM_THRESHOLDS, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"

function lcg(seed: number) {
    let state = seed
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
}

const lower = (text: string) => text.toLowerCase()

function runTest(
    stimuli: readonly SpmStimulus[],
    policy: (stimulus: SpmStimulus, index: number) => { response: "word" | "nonword" | null; rtMs: number | null; timeout?: boolean; invalid?: boolean }
): SpmTrial[] {
    return stimuli.map((stimulus, index) => {
        const answer = policy(stimulus, index)
        return {
            trialIndex: index,
            block: Math.floor(index / SPM_STRUCTURE.TRIALS_PER_BLOCK) + 1,
            isPractice: false,
            practiceRound: null,
            prime: stimulus.prime,
            target: stimulus.target,
            condition: stimulus.condition,
            isWord: stimulus.isWord,
            response: answer.response,
            correct: answer.response !== null && (answer.response === "word") === stimulus.isWord,
            rtMs: answer.rtMs,
            timeout: answer.timeout === true,
            premature: answer.rtMs !== null && answer.rtMs < SPM_THRESHOLDS.RT_MIN_MS,
            invalid: answer.invalid === true,
            timestampIso: "2026-10-13T10:00:00.000Z"
        }
    })
}

const correctAnswer = (stimulus: SpmStimulus) => ({ response: stimulus.isWord ? ("word" as const) : ("nonword" as const), rtMs: stimulus.condition === "related" ? 600 : stimulus.condition === "unrelated" ? 650 : 700 })

function endRecord(overrides: Partial<SpmEndRecord> = {}): SpmEndRecord {
    return { kind: "end", skipped: false, practiceRounds: 1, practiceCorrect: [11], version: 1, ...overrides }
}

test("the material: 48 related pairs, 48 nonwords with own primes and 24 practice pairs per language, all strings distinct", () => {
    for (const [language, material] of Object.entries(SPM_MATERIALS)) {
        assert.equal(material.related.length, 48, language)
        assert.equal(material.nonwords.length, 48, language)
        assert.equal(material.practice.length, 2)
        for (const round of material.practice) {
            assert.equal(round.related.length, 3)
            assert.equal(round.unrelated.length, 3)
            assert.equal(round.nonwords.length, 6)
        }
        const targets = material.related.map((pair) => lower(pair.target))
        const primes = material.related.map((pair) => lower(pair.prime))
        const nonwords = material.nonwords.map((pair) => lower(pair.target))
        const nonwordPrimes = material.nonwords.map((pair) => lower(pair.prime))
        const practice = material.practice.flatMap((round) => [...round.related, ...round.unrelated, ...round.nonwords].flatMap((pair) => [lower(pair.prime), lower(pair.target)]))
        const everything = [...targets, ...primes, ...nonwords, ...nonwordPrimes, ...practice]
        assert.equal(new Set(everything).size, everything.length, `${language}: a string appears twice`)
        for (const target of targets) assert.ok(target.length >= 3 && target.length <= 8, `${language}: ${target}`)
        for (const pair of material.related) assert.notEqual(lower(pair.prime), lower(pair.target))
        // bread-butter explains the result; the preview shows pillow -> marpel (Kissen -> Marpel)
        for (const word of ["butter", "brot", "bread", "pillow", "kissen", "marpel"]) assert.ok(!everything.includes(word), `${language}: ${word}`)
        // the nonwords match the word targets letter count by letter count,
        // so the length of a string never gives the answer
        assert.deepEqual(nonwords.map((item) => item.length).sort((a, b) => a - b), targets.map((item) => item.length).sort((a, b) => a - b), language)
    }
})

// the length of the longest common substring and the edit distance
function longestCommon(a: string, b: string): number {
    let best = 0
    for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < b.length; j++) {
            let k = 0
            while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++
            best = Math.max(best, k)
        }
    }
    return best
}
function editDistance(a: string, b: string): number {
    let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
    for (let i = 1; i <= a.length; i++) {
        const current = [i]
        for (let j = 1; j <= b.length; j++) current.push(Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)))
        previous = current
    }
    return previous[b.length]
}

test("the unrelated pairs share no form with their target: no common string of three letters, no near spelling", () => {
    for (const [language, material] of Object.entries(SPM_MATERIALS)) {
        for (const pair of material.related) {
            const prime = lower(pair.unrelatedPrime)
            const target = lower(pair.target)
            assert.ok(longestCommon(prime, target) < 3, `${language}: ${prime} - ${target}`)
            assert.ok(editDistance(prime, target) > 2, `${language}: ${prime} - ${target}`)
        }
    }
})

test("halves and versions: 24 targets each, alike in length; the unrelated pairs re-use the primes of the same half, never a target's own; both versions share all targets and primes", () => {
    for (const material of Object.values(SPM_MATERIALS)) {
        const { A, B } = buildHalves(material)
        assert.equal(A.length, 24)
        assert.equal(B.length, 24)
        const meanLength = (half: typeof A) => half.reduce((sum, pair) => sum + pair.target.length, 0) / half.length
        assert.ok(Math.abs(meanLength(A) - meanLength(B)) < 0.6)

        const unrelated = unrelatedPairs(A)
        assert.deepEqual(unrelated.map((pair) => pair.target), A.map((pair) => pair.target))
        assert.deepEqual([...unrelated.map((pair) => pair.prime)].sort(), [...A.map((pair) => pair.prime)].sort())
        unrelated.forEach((pair, index) => assert.notEqual(pair.prime, A[index].prime))
        const unrelatedB = unrelatedPairs(B)
        assert.deepEqual([...unrelatedB.map((pair) => pair.prime)].sort(), [...B.map((pair) => pair.prime)].sort())
        unrelatedB.forEach((pair, index) => assert.notEqual(pair.prime, B[index].prime))

        const one = buildVersion(material, 1)
        const two = buildVersion(material, 2)
        for (const version of [one, two]) {
            assert.equal(version.length, 96)
            assert.equal(version.filter((item) => item.condition === "related").length, 24)
            assert.equal(version.filter((item) => item.condition === "unrelated").length, 24)
            assert.equal(version.filter((item) => item.condition === "nonword").length, 48)
            assert.equal(new Set(version.map((item) => item.target)).size, 96)
        }
        assert.deepEqual([...one.map((item) => item.target)].sort(), [...two.map((item) => item.target)].sort())
        assert.deepEqual([...one.map((item) => item.prime)].sort(), [...two.map((item) => item.prime)].sort())
        // a target that is related in version 1 is unrelated in version 2
        const relatedInOne = new Set(one.filter((item) => item.condition === "related").map((item) => item.target))
        assert.ok(two.filter((item) => item.condition === "unrelated").every((item) => relatedInOne.has(item.target)))
    }
})

test("blocks: 8 related, 8 unrelated and 16 nonwords each, every target once, at most four answers of one kind in a row", () => {
    for (let seed = 1; seed <= 20; seed++) {
        const blocks = buildBlocks(buildVersion(getMaterial(seed % 2 ? "de" : "en"), seed % 2 ? 1 : 2), lcg(seed))
        assert.equal(blocks.length, 3)
        const all = blocks.flat()
        assert.equal(new Set(all.map((item) => item.target)).size, 96)
        for (const block of blocks) {
            assert.equal(block.length, 32)
            assert.equal(block.filter((item) => item.condition === "related").length, 8)
            assert.equal(block.filter((item) => item.condition === "unrelated").length, 8)
            assert.equal(block.filter((item) => item.condition === "nonword").length, 16)
            let run = 0
            let last: boolean | null = null
            for (const item of block) {
                run = item.isWord === last ? run + 1 : 1
                last = item.isWord
                assert.ok(run <= SPM_STRUCTURE.MAX_RUN, `seed ${seed}: run of ${run}`)
            }
        }
    }
    const practice = buildPractice(getMaterial("de"), 1, lcg(3))
    assert.equal(practice.length, 12)
    assert.equal(practice.filter((item) => item.isWord).length, 6)
    const second = buildPractice(getMaterial("de"), 2, lcg(3))
    assert.equal(new Set([...practice, ...second].map((item) => item.target)).size, 24)
    const arranged = arrangeWithShortRuns([{ isWord: true, id: 1 }, { isWord: true, id: 2 }, { isWord: false, id: 3 }], lcg(1))
    assert.deepEqual(arranged.map((item) => item.id).sort(), [1, 2, 3])
    assert.equal(responseForKey("f"), "word")
    assert.equal(responseForKey("J"), "nonword")
    assert.equal(responseForKey("k"), null)
})

test("scoring: means of the correct word answers, the effect as unrelated minus related, accuracies per condition, the exclusion rules", () => {
    const stimuli = buildBlocks(buildVersion(getMaterial("en"), 1), lcg(7)).flat()
    const summary = computeSemanticPrimingSummary([...runTest(stimuli, correctAnswer), endRecord()])
    assert.equal(summary.relatedRt, 600)
    assert.equal(summary.unrelatedRt, 650)
    assert.equal(summary.primingEffect, 50)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.accuracy, 100)
    assert.equal(summary.accRelated, 100)
    assert.equal(summary.accNonword, 100)
    assert.equal(summary.validRelatedRts, 24)
    assert.equal(summary.validUnrelatedRts, 24)
    assert.equal(summary.testTrials, 96)
    assert.equal(summary.version, 1)
    assert.equal(summary.practicePassed, true)

    // a wrong answer, a timeout and a premature answer, each followed by one excluded RT
    const records = runTest(stimuli, (stimulus, index) => {
        if (index === 3) return { response: stimulus.isWord ? "nonword" : "word", rtMs: 700 }
        if (index === 40) return { response: null, rtMs: null, timeout: true }
        if (index === 70) return { response: stimulus.isWord ? "word" : "nonword", rtMs: 150 }
        if (index === 95) return { response: null, rtMs: null, invalid: true }
        return correctAnswer(stimulus)
    })
    const mixed = computeSemanticPrimingSummary([...records, endRecord()])
    assert.equal(mixed.wrongCount, 1)
    assert.equal(mixed.timeoutCount, 1)
    assert.equal(mixed.prematureCount, 1)
    assert.equal(mixed.suspectCount, 1)
    assert.equal(mixed.invalidCount, 1)
    assert.equal(mixed.accuracy, Number(((92 / 95) * 100).toFixed(1)))
    const excluded = [3, 4, 40, 41, 70, 71, 95].filter((index) => stimuli[index].isWord).length
    assert.equal(mixed.validRelatedRts + mixed.validUnrelatedRts, 48 - excluded)
    assert.equal(mixed.timeoutRate, 1)

    // thresholds: fewer than 12 RTs in a condition, or accuracy below 80 %
    const fewRelated = computeSemanticPrimingSummary([...runTest(stimuli, (stimulus) => stimulus.condition === "related" ? { response: "nonword", rtMs: 700 } : correctAnswer(stimulus)), endRecord()])
    assert.equal(fewRelated.effectReason, "tooFewTrials")
    assert.equal(fewRelated.primingEffect, null)
    assert.equal(fewRelated.accRelated, 0)
    const lowAccuracy = computeSemanticPrimingSummary([...runTest(stimuli, (stimulus) => stimulus.condition === "nonword" && stimulus.target < "m" ? { response: "word", rtMs: 700 } : correctAnswer(stimulus)), endRecord()])
    assert.ok((lowAccuracy.accuracy as number) < 80)
    assert.equal(lowAccuracy.effectReason, "lowAccuracy")
    // two practice rounds below the pass mark, or skipped at the start
    const failed = computeSemanticPrimingSummary([endRecord({ skipped: true, practiceCorrect: [7, 8], practiceRounds: 2 })])
    assert.equal(failed.effectReason, "practiceFailed")
    assert.equal(failed.practicePassed, false)
    assert.equal(failed.testTrials, 0)
    assert.equal(failed.timeoutCount, null)
    const skipped = computeSemanticPrimingSummary([endRecord({ skipped: true, practiceCorrect: [], practiceRounds: 0 })])
    assert.equal(skipped.effectReason, "skipped")

    // the measured prime duration: its median over the test trials
    const timed = runTest(stimuli, correctAnswer).map((trial, index) => ({ ...trial, primeMs: index % 3 === 0 ? 217 : 200 }))
    assert.equal(computeSemanticPrimingSummary([...timed, endRecord()]).primeMsMedian, 200)
    assert.equal(computeSemanticPrimingSummary([...runTest(stimuli, correctAnswer), endRecord()]).primeMsMedian, null)
})

test("the task is registered as experimental and fixed, with the priming effect as its headline; the catalog hides the effect", () => {
    const definition = taskDefinitions.semantic_priming
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "shared_pad")
    assert.equal(definition.landscapeRequired, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.deepEqual(definition.responseButtons?.map((button) => button.key), ["F", "J"])
    assert.equal(definition.distribution.getValue({ primingEffect: 30 }), 30)
    for (const text of [definition.displayName, definition.description, taskLibraryInfo.semantic_priming.principle]) {
        assert.doesNotMatch(text, /prim|related|semantic/i, text)
    }
    assert.match(taskLibraryInfo.semantic_priming.lectureHallFit, /Neely, 1977/)
})

test("presenter: related and unrelated as a paired plot, the accuracies and timeouts as cards", () => {
    const stimuli = buildBlocks(buildVersion(getMaterial("de"), 2), lcg(9)).flat()
    const summaries = [
        computeSemanticPrimingSummary([...runTest(stimuli, correctAnswer), endRecord({ version: 2 })]),
        computeSemanticPrimingSummary([...runTest(stimuli, (stimulus) => ({ ...correctAnswer(stimulus), rtMs: stimulus.condition === "related" ? 700 : 720 })), endRecord()]),
        computeSemanticPrimingSummary([...runTest(stimuli, (stimulus) => ({ ...correctAnswer(stimulus), rtMs: 640 })), endRecord()])
    ].map((summary) => ({ ...summary }))
    const presenter = buildInstructorPresenterData("semantic_priming", summaries)
    assert.ok(presenter)
    assert.equal(presenter.plot?.series.map((item) => item.id).join(","), "related,unrelated")
    assert.deepEqual(presenter.cards.map((item) => item.id), ["accRelated", "accUnrelated", "accNonword", "accuracy", "timeouts"])
    assert.equal(presenter.hero.metric?.mean, (50 + 20 + 0) / 3)
    const contrast = buildPairedContrast("semantic_priming", summaries)
    assert.ok(contrast)
    assert.equal(Math.round(contrast.stats!.meanDiff * 1000) / 1000, Math.round(((50 + 20 + 0) / 3) * 1000) / 1000)

    // a student without a personal effect (accuracy 75 %, fast unrelated RTs)
    // leaves the plot, the paired panel and the word accuracies, not the rest
    const disqualified = computeSemanticPrimingSummary([
        ...runTest(stimuli, (stimulus, index) => index % 4 === 0 ? { response: stimulus.isWord ? "nonword" : "word", rtMs: 700 } : { ...correctAnswer(stimulus), rtMs: stimulus.condition === "related" ? 900 : 450 }),
        endRecord()
    ])
    assert.equal(disqualified.primingEffect, null)
    const withOne = [...summaries, { ...disqualified }]
    const mixed = buildInstructorPresenterData("semantic_priming", withOne)
    assert.ok(mixed)
    assert.equal(mixed.hero.metric?.count, 3)
    for (const id of ["related", "unrelated"]) assert.equal(mixed.plot?.series.find((item) => item.id === id)?.metric?.count, 3, id)
    for (const id of ["accRelated", "accUnrelated"]) assert.equal(mixed.cards.find((item) => item.id === id)?.metric?.count, 3, id)
    for (const id of ["accNonword", "accuracy", "timeouts"]) assert.equal(mixed.cards.find((item) => item.id === id)?.metric?.count, 4, id)
    const mixedContrast = buildPairedContrast("semantic_priming", withOne)
    assert.equal(mixedContrast?.stats?.n, 3)
    assert.equal(Math.round((mixedContrast?.stats?.meanDiff ?? 0) * 1000) / 1000, Math.round(((50 + 20 + 0) / 3) * 1000) / 1000)
})

test("rehearsal: simulated students keep effect = unrelated − related and a version of 1 or 2", () => {
    const stimuli = buildBlocks(buildVersion(getMaterial("en"), 1), lcg(5)).flat()
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "semantic_priming",
        taskVersion: "1.0",
        clientId: "seed-client",
        summaryId: "seed-summary",
        summary: { ...computeSemanticPrimingSummary([...runTest(stimuli, correctAnswer), endRecord()]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const random = lcg(13)
    const versions = new Set<number>()
    for (let index = 0; index < 30; index++) {
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }).summary as Record<string, number | string | null>
        assert.equal(summary.primingEffect, (summary.unrelatedRt as number) - (summary.relatedRt as number))
        assert.ok((summary.accRelated as number) >= 0 && (summary.accRelated as number) <= 100)
        versions.add(summary.version as number)
    }
    assert.deepEqual([...versions].sort(), [1, 2])
})

test("duration: just under four minutes, over five at the time limit", () => {
    const typical = estimateTaskDurationMs("semantic_priming", {}, "typical")
    const limit = estimateTaskDurationMs("semantic_priming", {}, "limit")
    assert.ok(typical !== null && typical > 210_000 && typical < 250_000, `typical ${typical}`)
    assert.ok(limit !== null && limit > 300_000 && limit < 340_000, `limit ${limit}`)
    assert.deepEqual(getTaskDurationLabel("semantic_priming", {}), { kind: "minutes", minutes: 3.5 })
})
