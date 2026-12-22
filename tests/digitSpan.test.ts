import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { buildClonedSession } from "../src/lib/session/sessionClone"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    buildDirectionOrder,
    computeDigitSpanSummary,
    DS_ALL_PRACTICE_SEQUENCES,
    DS_PRESENTATION,
    expectedResponse,
    generateDigitSequence,
    getMaxLength,
    getStartLength,
    maxSequencesOfDirection,
    parseByLength,
    runsDirection,
    scoreDirection,
    type DigitSpanDirection,
    type DigitSpanTrial
} from "../src/lib/tasks/digitSpanLogic"
import { computeLegacyDigitSpanSummary, type LegacyDigitSpanTrial } from "../src/lib/tasks/digitSpanLegacyLogic"
import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import {
    clampConfigToFields,
    DIGIT_SPAN_DEFAULT_CONFIG,
    DIGIT_SPAN_TASK_VERSION,
    getTaskHeadline,
    isExperimentalConfig,
    taskDefinitions,
    taskVersionForConfig,
    validateDigitSpanConfig
} from "../src/lib/tasks/taskMetadata"
import { acceptedTaskVersions, missingRequiredSummaryKeys } from "../src/lib/taskVersionCompat"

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

let nextIndex = 0
// a scored sequence of the given length; `correct` decides the response
function trial(mode: DigitSpanDirection, length: number, attempt: number, correct: boolean, extra: Partial<DigitSpanTrial> = {}): DigitSpanTrial {
    const sequence = Array.from({ length }, (_, index) => (index * 3 + length) % 10)
    const expected = expectedResponse(mode, sequence)
    return {
        trialIndex: nextIndex++,
        mode,
        sequence,
        response: correct ? expected : expected.slice(0, -1),
        correct,
        rtMs: 2500,
        timeout: false,
        attempt,
        isPractice: false,
        gaveUp: false,
        interrupted: false,
        replaced: false,
        timestampIso: "2026-10-13T10:00:00.000Z",
        ...extra
    }
}

// a direction: `outcomes` lists, per length from the start, the correctness
// of the two sequences; the direction stops as the runner would
function block(mode: DigitSpanDirection, outcomes: Array<[boolean, boolean]>, start: number): DigitSpanTrial[] {
    const trials: DigitSpanTrial[] = []
    outcomes.forEach(([first, second], index) => {
        trials.push(trial(mode, start + index, 1, first), trial(mode, start + index, 2, second))
    })
    return trials
}

const DEFAULTS = validateDigitSpanConfig(undefined)

test("settings: defaults, the ranges of the specification, at least one direction; a config from before v0.13.1 keeps its protocol", () => {
    assert.deepEqual(DEFAULTS, DIGIT_SPAN_DEFAULT_CONFIG)
    // forward 7 to 9, backward 6 to 8, 12, 15 or 20 s
    assert.deepEqual(validateDigitSpanConfig({ sequencesPerLength: 9, forwardMaxLength: 2, backwardMaxLength: 99, responseTimeoutMs: 1, directionOrder: -1 }),
        { ...DIGIT_SPAN_DEFAULT_CONFIG, sequencesPerLength: 2, forwardMaxLength: 7, backwardMaxLength: 8, responseTimeoutMs: 12000, directionOrder: 0 })
    // 12 to 20 s, as the form allows
    assert.equal(validateDigitSpanConfig({ sequencesPerLength: 2, responseTimeoutMs: 17000 }).responseTimeoutMs, 17000)
    assert.equal(validateDigitSpanConfig({ sequencesPerLength: 2, responseTimeoutMs: 5000 }).responseTimeoutMs, 12000)
    assert.equal(validateDigitSpanConfig({ sequencesPerLength: 2, responseTimeoutMs: 30000 }).responseTimeoutMs, 20000)
    // one sequence per length keeps a shorter time of an older link
    assert.equal(validateDigitSpanConfig({ sequencesPerLength: 1, responseTimeoutMs: 9000 }).responseTimeoutMs, 9000)
    // both directions switched off: both run
    const none = validateDigitSpanConfig({ sequencesPerLength: 2, forwardBlock: 0, backwardBlock: 0 })
    assert.equal(none.forwardBlock, 1)
    assert.equal(none.backwardBlock, 1)
    // the create route's clamp leaves valid settings alone
    const custom = { sequencesPerLength: 2, forwardBlock: 1, backwardBlock: 0, forwardMaxLength: 7, backwardMaxLength: 6, responseTimeoutMs: 12000, directionOrder: 1, maxSpan: 7 }
    assert.deepEqual(clampConfigToFields(taskDefinitions.digit_span, validateDigitSpanConfig(custom)), custom)
    // before v0.13.1: one sequence per length from 3 to maxSpan, forward first, its response time
    const legacy = validateDigitSpanConfig({ maxSpan: 4, responseTimeoutMs: 9000 })
    assert.equal(legacy.sequencesPerLength, 1)
    assert.equal(legacy.maxSpan, 4)
    assert.equal(legacy.responseTimeoutMs, 9000)
    assert.equal(legacy.directionOrder, 1)
    // a lesson link of then, merged with today's defaults, still runs the old protocol
    const merged = validateDigitSpanConfig({ ...DIGIT_SPAN_DEFAULT_CONFIG, ...validateDigitSpanConfig({ maxSpan: 7, responseTimeoutMs: 12000 }) })
    assert.equal(merged.sequencesPerLength, 1)
    assert.equal(merged.maxSpan, 7)
})

test("versions: 2.0 for two sequences per length, 1.0 for one, kept apart everywhere; only the new protocol is experimental", () => {
    const definition = taskDefinitions.digit_span
    assert.equal(definition.taskVersion, DIGIT_SPAN_TASK_VERSION)
    assert.equal(taskVersionForConfig(definition, DEFAULTS), "2.0")
    assert.equal(taskVersionForConfig(definition, { sequencesPerLength: 1 }), "1.0")
    assert.equal(taskVersionForConfig(definition, { maxSpan: 7 }), "1.0")
    assert.deepEqual([...acceptedTaskVersions("digit_span")].sort(), ["1.0", "2.0"])
    assert.deepEqual(acceptedTaskVersions("stroop_short"), ["1.0"])
    // a clone keeps the protocol of its settings
    assert.equal(buildClonedSession({ taskName: "digit_span", config: { maxSpan: 7, responseTimeoutMs: 12000 } })?.taskVersion, "1.0")
    assert.equal(buildClonedSession({ taskName: "digit_span", config: DEFAULTS })?.taskVersion, "2.0")

    assert.equal(definition.experimental, true)
    assert.equal(isExperimentalConfig(definition, definition.defaultConfig), true)
    assert.equal(isExperimentalConfig(definition, { sequencesPerLength: 1 }), false)
    assert.equal(isExperimentalConfig(definition, { maxSpan: 7 }), false)
    assert.equal(isExperimentalConfig(taskDefinitions.delay_discounting, {}), true)
    assert.equal(isExperimentalConfig(taskDefinitions.stroop_short, {}), false)
    // a 2.0 summary carries the keys a page of 1.0 cannot compute
    assert.deepEqual(missingRequiredSummaryKeys("digit_span", "2.0", { forwardSpan: 6, backwardSpan: 4 }), ["protocol", "forwardCorrect", "backwardCorrect", "headlineSpan"])
    assert.deepEqual(missingRequiredSummaryKeys("digit_span", "2.0", computeDigitSpanSummary([], DEFAULTS)), [])
    assert.deepEqual(missingRequiredSummaryKeys("digit_span", "1.0", computeLegacyDigitSpanSummary([])), [])
})

test("the headline follows the protocol: forward span, backward span when only that runs, the combined span of the old protocol", () => {
    const definition = taskDefinitions.digit_span
    const forward = getTaskHeadline(definition, DEFAULTS)
    assert.equal(forward?.label, "Forward Span")
    assert.equal(forward?.isDefault, true)
    assert.deepEqual(forward?.benchmark, { min: 6, max: 7, source: "Woods et al., 2011; Treviño et al., 2021" })
    const backward = getTaskHeadline(definition, { ...DEFAULTS, forwardBlock: 0 })
    assert.equal(backward?.label, "Backward Span")
    assert.equal(backward?.isDefault, false)
    assert.equal(backward?.benchmark, undefined)
    const combined = getTaskHeadline(definition, { maxSpan: 7 })
    assert.equal(combined?.label, "Combined Span")
    assert.equal(combined?.isDefault, false)
    // v0.33.5: the combined span of the old protocol has no band
    assert.equal(combined?.benchmark, undefined)
    // other tasks: their own label, always default
    assert.equal(getTaskHeadline(taskDefinitions.stroop_short, {})?.isDefault, true)
})

test("lengths, directions and their order", () => {
    assert.equal(getStartLength("forward"), 3)
    assert.equal(getStartLength("backward"), 2)
    assert.equal(getMaxLength("forward", DEFAULTS), 9)
    assert.equal(getMaxLength("backward", DEFAULTS), 8)
    assert.equal(maxSequencesOfDirection("forward", DEFAULTS), 14)
    assert.equal(maxSequencesOfDirection("backward", DEFAULTS), 14)
    assert.equal(maxSequencesOfDirection("backward", { ...DEFAULTS, backwardBlock: 0 }), 0)
    assert.equal(runsDirection("backward", { ...DEFAULTS, backwardBlock: 0 }), false)

    assert.deepEqual(buildDirectionOrder({ ...DEFAULTS, directionOrder: 1 }), ["forward", "backward"])
    assert.deepEqual(buildDirectionOrder({ ...DEFAULTS, directionOrder: 2 }), ["backward", "forward"])
    assert.deepEqual(buildDirectionOrder({ ...DEFAULTS, forwardBlock: 0 }), ["backward"])
    assert.deepEqual(buildDirectionOrder({ ...DEFAULTS, backwardBlock: 0, directionOrder: 2 }), ["forward"])
    const random = seededRng(5)
    const firsts = new Set(Array.from({ length: 40 }, () => buildDirectionOrder(DEFAULTS, random)[0]))
    assert.deepEqual([...firsts].sort(), ["backward", "forward"])
    assert.deepEqual({ ...DS_PRESENTATION }, { fixationMs: 500, digitMs: 800, blankMs: 200 })
})

test("sequences: digits 0 to 9 without immediate repeats, never a used or practice sequence of either direction, nor a reverse", () => {
    const random = seededRng(9)
    const used: number[][] = []
    // a run uses at most a handful of sequences per length; 20 per length here
    for (let round = 0; round < 160; round++) {
        const length = 2 + (round % 8)
        const sequence = generateDigitSequence(length, random, [...used, ...DS_ALL_PRACTICE_SEQUENCES])
        assert.equal(sequence.length, length)
        for (let index = 0; index < sequence.length; index++) {
            assert.ok(Number.isInteger(sequence[index]) && sequence[index] >= 0 && sequence[index] <= 9)
            if (index > 0) assert.notEqual(sequence[index], sequence[index - 1], `repeat in ${sequence.join("")}`)
        }
        for (const other of [...used, ...DS_ALL_PRACTICE_SEQUENCES]) {
            assert.notDeepEqual(sequence, other)
            assert.notDeepEqual([...sequence].reverse(), [...other])
        }
        used.push(sequence)
    }
    // the backward practice 6-2 and 5-9 and the forward ones 4-1-8, 7-0-3 are all excluded
    assert.equal(DS_ALL_PRACTICE_SEQUENCES.length, 4)
    const leading = Array.from({ length: 200 }, () => generateDigitSequence(3, random)[0])
    assert.ok(leading.includes(0))
    assert.deepEqual(expectedResponse("backward", [6, 2]), [2, 6])
})

test("two sequences per length: the span is the longest length with a correct sequence, two misses end the direction", () => {
    // 3: both, 4: first only, 5: second only, 6: none → span 5, decided
    const forward = block("forward", [[true, true], [true, false], [false, true], [false, false]], 3)
    const score = scoreDirection(forward, "forward", DEFAULTS)
    assert.equal(score.span, 5)
    assert.equal(score.classSpan, 5)
    assert.equal(score.complete, true)
    assert.equal(score.atCeiling, false)
    assert.equal(score.correct, 4)
    assert.equal(score.presented, 8)
    assert.equal(score.accuracy, 50)

    // misses at 4 and at 5 (one each) do not stop; the direction runs to 9 and masters it
    const strong = scoreDirection(block("forward", [[true, true], [false, true], [true, false], [true, true], [true, true], [true, false], [false, true]], 3), "forward", DEFAULTS)
    assert.equal(strong.span, 9)
    assert.equal(strong.atCeiling, true)
    assert.equal(strong.classSpan, 9)

    // nothing correct at the first length: below the start, the class sees start - 1
    const weak = scoreDirection(block("backward", [[false, false]], 2), "backward", DEFAULTS)
    assert.equal(weak.belowStart, true)
    assert.equal(weak.span, null)
    assert.equal(weak.classSpan, 1)

    // one sequence of a length missing (the run ended): incomplete, provisional span, no class value
    const partial = scoreDirection([...block("forward", [[true, true], [true, true]], 3), trial("forward", 5, 1, true)], "forward", DEFAULTS)
    assert.equal(partial.span, 4)
    assert.equal(partial.complete, false)
    assert.equal(partial.classSpan, null)

    // a direction of the session without sequences yet, and one that is not part of it
    assert.equal(scoreDirection(forward, "backward", DEFAULTS).ran, true)
    assert.equal(scoreDirection(forward, "backward", DEFAULTS).complete, false)
    assert.equal(scoreDirection(forward, "forward", { ...DEFAULTS, forwardBlock: 0 }).ran, false)
    // practice sequences do not count
    assert.equal(scoreDirection([trial("forward", 3, 1, false, { isPractice: true }), ...forward], "forward", DEFAULTS).presented, 8)
})

test("interruptions: the interrupted sequence does not count, its replacement does; a second interruption ends the direction incomplete", () => {
    // length 3: first interrupted, replaced (correct), second correct; length 4: two misses
    const once = [
        trial("forward", 3, 1, false, { interrupted: true }),
        trial("forward", 3, 1, true, { replaced: true }),
        trial("forward", 3, 2, true),
        trial("forward", 4, 1, false),
        trial("forward", 4, 2, false)
    ]
    const score = scoreDirection(once, "forward", DEFAULTS)
    assert.equal(score.span, 3)
    assert.equal(score.complete, true)
    assert.equal(score.presented, 4)
    assert.equal(score.interruptions, 1)
    assert.equal(score.replacements, 1)
    // two interruptions never make a 0/2 stop: the direction is incomplete, not "below 3"
    const twice = [
        trial("forward", 3, 1, false, { interrupted: true }),
        trial("forward", 3, 1, false, { interrupted: true, replaced: true })
    ]
    const ended = scoreDirection(twice, "forward", DEFAULTS)
    assert.equal(ended.complete, false)
    assert.equal(ended.belowStart, false)
    assert.equal(ended.classSpan, null)
    assert.equal(ended.presented, 0)
    // a second interruption later in the direction also leaves it incomplete
    const late = [...block("forward", [[true, true]], 3), trial("forward", 4, 1, false, { interrupted: true }), trial("forward", 4, 1, true, { replaced: true }), trial("forward", 4, 2, false, { interrupted: true })]
    assert.equal(scoreDirection(late, "forward", DEFAULTS).complete, false)
    const summary = computeDigitSpanSummary([...once, ...block("backward", [[true, true], [false, false]], 2)], DEFAULTS)
    assert.equal(summary.forwardReplacements, 1)
    assert.equal(summary.backwardReplacements, 0)
})

test("summary: separate directions, class values, the headline, no combined span", () => {
    const trials = [
        ...block("backward", [[true, true], [true, false], [false, false]], 2),
        ...block("forward", [[true, true], [true, true], [false, true], [true, false], [true, true], [true, true], [true, true]], 3)
    ]
    const summary = computeDigitSpanSummary(trials, DEFAULTS)
    assert.equal(summary.protocol, 2)
    assert.equal(summary.directionOrder, "backward_first")
    assert.equal(summary.forwardMax, 9)
    assert.equal(summary.backwardMax, 8)
    assert.equal(summary.forwardSpan, 9)
    assert.equal(summary.backwardSpan, 3)
    assert.equal(summary.forwardSpanClass, 9)
    assert.equal(summary.backwardSpanClass, 3)
    assert.equal(summary.headlineSpan, 9)
    assert.equal("combinedSpan" in summary, false, "no combined span in the two-sequence protocol")
    assert.equal(summary.forwardCorrect, 12)
    assert.equal(summary.forwardPresented, 14)
    assert.equal(summary.backwardCorrect, 3)
    assert.equal(summary.backwardPresented, 6)
    assert.equal(summary.forwardCeilingPct, 100)
    assert.equal(summary.backwardCeilingPct, 0)
    assert.equal(summary.forwardBelowStartPct, 0)
    assert.equal(summary.forwardTimeouts, 0)
    // correct of presented per length, ascending
    assert.equal(summary.forwardByLength, "3:2/2|4:2/2|5:1/2|6:1/2|7:2/2|8:2/2|9:2/2")
    assert.equal(summary.backwardByLength, "2:2/2|3:1/2|4:0/2")
    assert.deepEqual(parseByLength(summary.backwardByLength)[1], { length: 3, correct: 1, presented: 2 })
    assert.deepEqual(parseByLength("garbage"), [])
    // the headline of the session reads headlineSpan
    assert.equal(taskDefinitions.digit_span.distribution.getValue({ ...summary }), 9)

    // the backward direction only: its class value is the headline
    const backwardOnly = computeDigitSpanSummary(block("backward", [[true, true], [true, false], [false, false]], 2), { ...DEFAULTS, forwardBlock: 0 })
    assert.equal(backwardOnly.headlineSpan, 3)
    assert.equal(backwardOnly.forwardSpanClass, null)
    assert.equal(backwardOnly.forwardPresented, null)
    assert.equal(backwardOnly.directionOrder, null)
    assert.equal(backwardOnly.forwardByLength, null)

    // below the start: "below 3" for the student, 2 for the class
    const weak = computeDigitSpanSummary([...block("forward", [[false, false]], 3), ...block("backward", [[true, false], [false, false]], 2)], DEFAULTS)
    assert.equal(weak.forwardBelowStart, true)
    assert.equal(weak.forwardSpan, null)
    assert.equal(weak.forwardSpanClass, 2)
    assert.equal(weak.headlineSpan, 2)
    assert.equal(weak.forwardBelowStartPct, 100)

    // timeouts on more than a tenth of the sequences
    const slow = computeDigitSpanSummary(block("forward", [[true, true], [true, false]], 3).map((entry, index) => ({ ...entry, timeout: index === 3 })), DEFAULTS)
    assert.equal(slow.timeoutWarning, true)
    assert.equal(slow.forwardTimeouts, 1)
})

test("the one-sequence protocol: the 1.0 scoring unchanged, combined span as its headline", () => {
    const legacyTrials: LegacyDigitSpanTrial[] = [3, 4, 5, 6, 7].map((length, index): LegacyDigitSpanTrial => ({
        trialIndex: index, mode: "forward", sequence: Array.from({ length }, (_, i) => i % 10), response: [], correct: length !== 5 && length !== 7, rtMs: 2000, timeout: false, timestampIso: "x"
    })).concat([3, 4, 5].map((length, index): LegacyDigitSpanTrial => ({
        trialIndex: 5 + index, mode: "backward", sequence: Array.from({ length }, (_, i) => i % 10), response: [], correct: length === 4, rtMs: 2000, timeout: false, timestampIso: "x"
    })))
    const legacy = computeLegacyDigitSpanSummary(legacyTrials)
    assert.equal(legacy.forwardSpan, 6)
    assert.equal(legacy.backwardSpan, 4)
    assert.equal(legacy.combinedSpan, 5)
    assert.equal(legacy.accForward, 60)
    assert.equal(taskDefinitions.digit_span.distribution.getValue({ ...legacy }), 5)
    // the task node chooses the scoring by protocol
    const node = taskDefinitions.digit_span
    assert.equal(node.validateConfig({ maxSpan: 5 }).sequencesPerLength, 1)
})

test("presenter: class values in the plot, the shares as cards, the paired panel only for complete directions inside the scale", () => {
    const summaries = [
        computeDigitSpanSummary([...block("forward", [[true, true], [true, true], [true, true], [true, true], [false, false]], 3), ...block("backward", [[true, true], [true, true], [false, false]], 2)], DEFAULTS),
        computeDigitSpanSummary([...block("forward", [[true, true], [true, true], [true, true], [true, true], [true, true], [true, true], [true, true]], 3), ...block("backward", [[true, true], [true, true], [true, false], [false, false]], 2)], DEFAULTS),
        computeDigitSpanSummary([...block("forward", [[true, true], [true, true], [true, false], [false, false]], 3), ...block("backward", [[false, false]], 2)], DEFAULTS)
    ].map((summary) => ({ ...summary }))
    const presenter = buildInstructorPresenterData("digit_span", summaries, DEFAULTS)
    assert.ok(presenter)
    assert.equal(presenter.hero.label, "Forward Span")
    assert.deepEqual(presenter.plot?.series.map((item) => item.id), ["forwardSpan", "backwardSpan"])
    assert.equal(presenter.plot?.series[0].metric?.mean, (6 + 9 + 5) / 3)
    // the third student stayed below 2 backward: counted as 1
    assert.equal(presenter.plot?.series[1].metric?.mean, (3 + 4 + 1) / 3)
    assert.deepEqual(presenter.cards.map((item) => item.id), ["accForward", "accBackward", "forwardCeiling", "backwardCeiling", "forwardBelowStart", "backwardBelowStart"])
    assert.equal(Math.round((presenter.cards.find((item) => item.id === "forwardCeiling")?.metric?.mean ?? 0) * 10) / 10, 33.3)
    assert.equal(presenter.hero.metric?.mean, (6 + 9 + 5) / 3)
    // the headline of a one-sequence session
    assert.equal(buildInstructorPresenterData("digit_span", [{ ...computeLegacyDigitSpanSummary([]) }], { maxSpan: 7 })?.hero.label, "Combined Span")
    // spans are not ms: no paired panel, as before
    assert.equal(buildPairedContrast("digit_span", summaries), null)
})

test("rehearsal: simulated students keep spans inside the limits and counts inside the lengths given", () => {
    const seedSummary = computeDigitSpanSummary([
        ...block("forward", [[true, true], [true, true], [true, true], [true, true], [true, true], [true, true], [true, true]], 3),
        ...block("backward", [[true, true], [true, true], [true, true], [true, true], [true, true], [true, true], [true, true]], 2)
    ], DEFAULTS)
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "digit_span",
        taskVersion: "2.0",
        clientId: "seed-client",
        summaryId: "seed-summary",
        summary: { ...seedSummary },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 28, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const random = seededRng(3)
    for (let index = 0; index < 25; index++) {
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }).summary as Record<string, number | null | boolean>
        assert.ok((summary.forwardSpanClass as number) >= 2 && (summary.forwardSpanClass as number) <= 9)
        assert.ok((summary.backwardSpanClass as number) >= 1 && (summary.backwardSpanClass as number) <= 8)
        assert.ok((summary.forwardCorrect as number) <= (summary.forwardPresented as number))
        assert.ok((summary.forwardPresented as number) <= 14 && (summary.backwardPresented as number) <= 14)
        assert.equal(summary.headlineSpan, summary.forwardSpanClass)
        assert.equal("combinedSpan" in summary, false)
        assert.equal(summary.forwardCeilingPct, summary.forwardSpanClass === 9 ? 100 : 0)
        assert.equal(summary.forwardByLength, null)
    }
})

test("duration: both directions typically about 5 minutes; the one-sequence protocol keeps its 1.0 estimate", () => {
    assert.deepEqual(getTaskDurationLabel("digit_span"), { kind: "minutes", minutes: 5 })
    const typical = estimateTaskDurationMs("digit_span") as number
    const limit = estimateTaskDurationMs("digit_span", undefined, "limit") as number
    assert.ok(typical > 270_000 && typical < 310_000, `typical ${typical}`)
    // every sequence waits out 15 s (and the "Time is up" note) and every length is given
    assert.ok(limit > 700_000 && limit < 800_000, `limit ${limit}`)
    const forwardOnly = estimateTaskDurationMs("digit_span", { ...DIGIT_SPAN_DEFAULT_CONFIG, backwardBlock: 0 }) as number
    assert.ok(forwardOnly < typical * 0.6)
    // 1.0 settings: the numbers of tests/taskDuration.test.ts before v0.13.1
    assert.equal(Math.round(estimateTaskDurationMs("digit_span", { maxSpan: 7, responseTimeoutMs: 12000 }) as number / 100) / 10, 105.5)
    assert.equal(Math.round(estimateTaskDurationMs("digit_span", { maxSpan: 7, responseTimeoutMs: 12000 }, "limit") as number / 100) / 10, 175.5)
})
