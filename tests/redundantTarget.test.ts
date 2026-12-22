import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    RTE_ANTICIPATION_MS,
    RTE_SIMULATED_GAIN_SPREAD_MS,
    buildRedundantTargetPlan,
    computeRedundantTargetSummary,
    drawForeperiodMs,
    getForeperiodRange,
    type RedundantTargetCondition,
    type RedundantTargetTrial
} from "../src/lib/tasks/redundantTargetLogic"
import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import {
    RTE_DEFAULT_CONFIG,
    RTE_TASK_VERSION,
    clampConfigToFields,
    getRtePracticeConditions,
    taskDefinitions,
    validateRedundantTargetConfig
} from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"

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

function countBy(conditions: RedundantTargetCondition[]) {
    const counts: Record<RedundantTargetCondition, number> = { left: 0, right: 0, both: 0, catch: 0 }
    for (const condition of conditions) counts[condition] += 1
    return counts
}

let nextIndex = 0
function trial(condition: RedundantTargetCondition, rtMs: number | null, extra: Partial<RedundantTargetTrial> = {}): RedundantTargetTrial {
    const responded = rtMs !== null
    const isCatch = condition === "catch"
    return {
        trialIndex: nextIndex++,
        condition,
        foreperiodMs: 1200,
        isPractice: false,
        responded,
        rtMs: rtMs ?? 1000,
        timeout: !isCatch && !responded,
        falseAlarm: isCatch && responded,
        suspectRT: !isCatch && responded && (rtMs as number) < RTE_ANTICIPATION_MS,
        anticipations: 0,
        timestampIso: "2026-10-05T10:00:00.000Z",
        ...extra
    }
}

test("settings: defaults for garbage, bounds, and a valid 0 for the catch trials", () => {
    assert.deepEqual(validateRedundantTargetConfig(undefined), RTE_DEFAULT_CONFIG)
    assert.deepEqual(validateRedundantTargetConfig({ trialsPerSide: "x", catchTrials: null, timeoutMs: Number.NaN }), RTE_DEFAULT_CONFIG)
    assert.equal(validateRedundantTargetConfig({ catchTrials: 0 }).catchTrials, 0)
    assert.deepEqual(
        validateRedundantTargetConfig({ trialsPerSide: 1000, catchTrials: -4, minForeperiodMs: 1, maxForeperiodMs: 99999, timeoutMs: 10, practiceTrials: 99 }),
        { trialsPerSide: 40, catchTrials: 0, minForeperiodMs: 500, maxForeperiodMs: 5000, timeoutMs: 500, practiceTrials: 8 }
    )
    // the setting of 1.0 is not carried over: a 1.0 session refuses 1.1 summaries anyway
    assert.equal(validateRedundantTargetConfig({ trialsPerCondition: 24 }).trialsPerSide, RTE_DEFAULT_CONFIG.trialsPerSide)
    // already valid settings come back unchanged, also through the create route's clamp
    const custom = { trialsPerSide: 20, catchTrials: 12, minForeperiodMs: 1000, maxForeperiodMs: 3000, timeoutMs: 1500, practiceTrials: 6 }
    assert.deepEqual(validateRedundantTargetConfig(custom), custom)
    assert.deepEqual(clampConfigToFields(taskDefinitions.redundant_target, validateRedundantTargetConfig(custom)), custom)
})

test("the task is registered with one response for the shared touch pad", () => {
    const definition = taskDefinitions.redundant_target
    assert.ok(definition, "redundant_target is registered")
    assert.equal(definition.taskVersion, RTE_TASK_VERSION)
    assert.equal(definition.mobileInputMode, "shared_pad")
    assert.deepEqual(definition.responseButtons?.map((button) => button.key), ["J"])
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.distribution.getValue({ redundancyGain: 17 }), 17)
    assert.equal(definition.distribution.getValue({ redundancyGain: null }), null)
    assert.equal(taskLibraryInfo.redundant_target.isCoreTask, false)
})

test("what students read before the task does not name the effect", () => {
    // the name is everywhere, the principle on the instructions page, the description on /try
    for (const text of [taskDefinitions.redundant_target.displayName, taskLibraryInfo.redundant_target.principle, taskDefinitions.redundant_target.description]) {
        assert.doesNotMatch(text, /faster|redundan|gain|schneller/i, text)
    }
})

test("practice runs through the kinds of dot trial and has no catch trial", () => {
    assert.deepEqual(getRtePracticeConditions(4), ["both", "left", "right", "both"])
    assert.deepEqual(getRtePracticeConditions(6), ["both", "left", "right", "both", "left", "right"])
    assert.deepEqual(getRtePracticeConditions(0), [])
    assert.deepEqual(getRtePracticeConditions(-2), [])
})

test("plan: the right number of trials of every kind, practice first, waits within the range", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
        for (const settings of [
            RTE_DEFAULT_CONFIG,
            { ...RTE_DEFAULT_CONFIG, trialsPerSide: 4, catchTrials: 0, practiceTrials: 0 },
            { ...RTE_DEFAULT_CONFIG, trialsPerSide: 40, catchTrials: 40, practiceTrials: 8 }
        ]) {
            const plan = buildRedundantTargetPlan(settings, seededRng(seed))
            const practice = plan.filter((planned) => planned.isPractice)
            const main = plan.filter((planned) => !planned.isPractice)
            assert.deepEqual(practice.map((planned) => planned.condition), getRtePracticeConditions(settings.practiceTrials))
            assert.deepEqual(plan.slice(0, practice.length), practice, "practice comes first")
            // one and two dots equally often: twice as many two-dot trials as trials per side
            assert.deepEqual(countBy(main.map((planned) => planned.condition)), {
                left: settings.trialsPerSide,
                right: settings.trialsPerSide,
                both: 2 * settings.trialsPerSide,
                catch: settings.catchTrials
            })
            for (const planned of plan) {
                assert.ok(planned.foreperiodMs >= settings.minForeperiodMs && planned.foreperiodMs <= settings.maxForeperiodMs, `wait ${planned.foreperiodMs}`)
                assert.ok(Number.isInteger(planned.foreperiodMs))
            }
        }
    }
})

test("plan: the order is random but reproducible, and not blocked by kind", () => {
    const first = buildRedundantTargetPlan(RTE_DEFAULT_CONFIG, seededRng(11))
    const again = buildRedundantTargetPlan(RTE_DEFAULT_CONFIG, seededRng(11))
    const other = buildRedundantTargetPlan(RTE_DEFAULT_CONFIG, seededRng(12))
    assert.deepEqual(first, again)
    assert.notDeepEqual(first.map((planned) => planned.condition), other.map((planned) => planned.condition))
    // a blocked order (all left, then all right, ...) would have 3 changes
    const main = first.filter((planned) => !planned.isPractice).map((planned) => planned.condition)
    const changes = main.filter((condition, index) => index > 0 && condition !== main[index - 1]).length
    assert.ok(changes > 30, `${changes} changes of kind`)
})

test("a minimum wait above the maximum swaps the two instead of failing", () => {
    const settings = { minForeperiodMs: 3000, maxForeperiodMs: 800 }
    assert.deepEqual(getForeperiodRange(settings), { lower: 800, upper: 3000 })
    const random = seededRng(3)
    for (let index = 0; index < 200; index++) {
        const wait = drawForeperiodMs(settings, random)
        assert.ok(wait >= 800 && wait <= 3000)
    }
    assert.equal(drawForeperiodMs({ minForeperiodMs: 1000, maxForeperiodMs: 1000 }), 1000)
})

test("summary: medians per kind of trial, gain = one dot minus two dots", () => {
    const trials = [
        trial("left", 300), trial("left", 320), trial("left", 340),
        trial("right", 310), trial("right", 330), trial("right", 350),
        trial("both", 290), trial("both", 300), trial("both", 310),
        trial("catch", null), trial("catch", null)
    ]
    const summary = computeRedundantTargetSummary(trials)
    assert.equal(summary.rtLeft, 320)
    assert.equal(summary.rtRight, 330)
    // the mean of the two side medians
    assert.equal(summary.rtSingle, 325)
    assert.equal(summary.rtRedundant, 300)
    assert.equal(summary.redundancyGain, 25)
    // against the faster side (left, 320)
    assert.equal(summary.gainVsFaster, 20)
    assert.equal(summary.validSingle, 6)
    assert.equal(summary.validRedundant, 3)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.falseAlarmRate, 0)
    assert.equal(summary.anticipations, 0)
    assert.equal(summary.suspectCount, 0)
})

test("summary: a negative gain stays negative", () => {
    const summary = computeRedundantTargetSummary([
        trial("left", 300), trial("right", 300), trial("both", 330)
    ])
    assert.equal(summary.redundancyGain, -30)
    assert.equal(summary.gainVsFaster, -30)
})

test("summary: practice, misses, anticipations and false alarms stay out of the reaction times", () => {
    const trials = [
        // practice would pull every median down
        trial("left", 120, { isPractice: true }), trial("both", 110, { isPractice: true }), trial("catch", 200, { isPractice: true }),
        trial("left", 300), trial("left", null),
        trial("right", 320), trial("right", 60),
        trial("both", 280), trial("both", null), trial("both", 99), trial("both", 100),
        trial("catch", 250), trial("catch", null), trial("catch", null), trial("catch", null),
        trial("left", 310, { anticipations: 2 }), trial("both", 290, { anticipations: 1 })
    ]
    const summary = computeRedundantTargetSummary(trials)
    assert.equal(summary.rtLeft, 305)
    assert.equal(summary.rtRight, 320)
    // 280, 100 and 290: a response exactly at the limit counts, one below it does not
    assert.equal(summary.rtRedundant, 280)
    assert.equal(summary.validSingle, 3)
    assert.equal(summary.validRedundant, 3)
    // 2 of 10 dot trials without a response
    assert.equal(summary.timeoutRate, 20)
    // 1 of 4 catch trials answered
    assert.equal(summary.falseAlarmRate, 25)
    assert.equal(summary.anticipations, 3)
    assert.equal(summary.suspectCount, 2)
})

test("summary: an empty kind of trial has no value instead of 0 ms", () => {
    // every two-dot trial missed
    const noRedundant = computeRedundantTargetSummary([trial("left", 300), trial("right", 310), trial("both", null), trial("both", null)])
    assert.equal(noRedundant.rtRedundant, null)
    assert.equal(noRedundant.redundancyGain, null)
    assert.equal(noRedundant.gainVsFaster, null)
    assert.equal(noRedundant.rtSingle, 305)
    assert.equal(noRedundant.timeoutRate, 50)

    // one side never answered: no one-dot value and no gain (the mean needs both sides)
    const oneSide = computeRedundantTargetSummary([trial("left", 300), trial("right", null), trial("both", 280)])
    assert.equal(oneSide.rtRight, null)
    assert.equal(oneSide.rtLeft, 300)
    assert.equal(oneSide.rtSingle, null)
    assert.equal(oneSide.redundancyGain, null)
    assert.equal(oneSide.gainVsFaster, null)
    // an odd sum of the side medians is rounded
    assert.equal(computeRedundantTargetSummary([trial("left", 300), trial("right", 301), trial("both", 280)]).rtSingle, 301)

    // a session without catch trials has no false alarm rate
    assert.equal(computeRedundantTargetSummary([trial("left", 300), trial("both", 280)]).falseAlarmRate, null)

    // nothing at all (also the class aggregate's empty case)
    assert.deepEqual(computeRedundantTargetSummary([]), {
        redundancyGain: null,
        rtSingle: null,
        rtRedundant: null,
        rtLeft: null,
        rtRight: null,
        gainVsFaster: null,
        validSingle: 0,
        validRedundant: 0,
        timeoutRate: 0,
        falseAlarmRate: null,
        anticipations: 0,
        suspectCount: 0,
        timeoutWarning: false,
        suspectWarning: false,
        qualityExclude: false
    })
})

// a run with `count` trials of every kind of dot trial and 8 catch trials
function run(options: {
    count?: number
    rt?: (condition: RedundantTargetCondition, index: number) => number | null
    catchRt?: (index: number) => number | null
    anticipations?: (index: number) => number
}): RedundantTargetTrial[] {
    const count = options.count ?? 24
    const trials: RedundantTargetTrial[] = []
    let position = 0
    for (const condition of ["left", "right", "both"] as const) {
        for (let index = 0; index < count; index++) {
            const rt = options.rt ? options.rt(condition, index) : (condition === "both" ? 280 : 300)
            trials.push(trial(condition, rt, { anticipations: options.anticipations?.(position) ?? 0 }))
            position += 1
        }
    }
    for (let index = 0; index < 8; index++) {
        trials.push(trial("catch", options.catchRt?.(index) ?? null, { anticipations: options.anticipations?.(position) ?? 0 }))
        position += 1
    }
    return trials
}

test("class result: an ordinary run counts, also with some slips", () => {
    assert.equal(computeRedundantTargetSummary(run({})).qualityExclude, false)
    // 3 of 8 catch trials answered, a tenth of the dots missed, a few early presses
    const sloppy = computeRedundantTargetSummary(run({
        rt: (condition, index) => (index % 10 === 0 ? null : condition === "both" ? 280 : 300),
        catchRt: (index) => (index < 3 ? 400 : null),
        anticipations: (index) => (index % 12 === 0 ? 1 : 0)
    }))
    assert.equal(sloppy.falseAlarmRate, 38)
    assert.equal(sloppy.qualityExclude, false)
    assert.equal(sloppy.redundancyGain, 20)
})

test("class result: responses that do not depend on the dot stay out", () => {
    // a key pressed in a steady rhythm: every catch trial answered, early presses in every trial
    const masher = computeRedundantTargetSummary(run({ catchRt: () => 300, anticipations: () => 4 }))
    assert.equal(masher.falseAlarmRate, 100)
    assert.equal(masher.qualityExclude, true)
    assert.equal(masher.suspectWarning, true)

    // half of the catch trials answered, nothing else wrong
    const falseAlarms = computeRedundantTargetSummary(run({ catchRt: (index) => (index % 2 === 0 ? 350 : null) }))
    assert.equal(falseAlarms.falseAlarmRate, 50)
    assert.equal(falseAlarms.qualityExclude, true)
    assert.equal(falseAlarms.suspectWarning, false)

    // an early press in more than half of the trials (41 of 80), exactly half (40) still counts
    assert.equal(computeRedundantTargetSummary(run({ anticipations: (index) => (index < 41 ? 1 : 0) })).qualityExclude, true)
    assert.equal(computeRedundantTargetSummary(run({ anticipations: (index) => (index < 40 ? 1 : 0) })).qualityExclude, false)

    // every dot answered sooner than a reaction can be
    const tooFast = computeRedundantTargetSummary(run({ rt: () => 50 }))
    assert.equal(tooFast.suspectCount, 72)
    assert.equal(tooFast.redundancyGain, null)
    assert.equal(tooFast.qualityExclude, true)
    assert.equal(tooFast.suspectWarning, true)

    // fewer than half of the dot trials with a valid time: a third missed and a third too fast
    const mixed = computeRedundantTargetSummary(run({ rt: (condition, index) => (index % 3 === 0 ? null : index % 3 === 1 ? 60 : 300) }))
    assert.equal(mixed.timeoutRate, 33)
    assert.equal(mixed.suspectCount, 24)
    assert.equal(mixed.validSingle + mixed.validRedundant, 24)
    assert.equal(mixed.qualityExclude, true)
    assert.equal(mixed.timeoutWarning, true)

    // the share counts per kind of trial: every two-dot trial missed excludes the
    // run although two thirds of all dot trials are valid; half of them missed still counts
    const bothMissed = computeRedundantTargetSummary(run({ rt: (condition) => (condition === "both" ? null : 300) }))
    assert.equal(bothMissed.timeoutRate, 33)
    assert.equal(bothMissed.qualityExclude, true)
    const halfBoth = computeRedundantTargetSummary(run({ rt: (condition, index) => (condition === "both" && index % 2 === 0 ? null : 300) }))
    assert.equal(halfBoth.qualityExclude, false)

    // the store reads the flag
    const event = (summary: Record<string, unknown>) => ({ summary, quality: { suspectRate: 0, timeoutRate: 0 } }) as unknown as SummaryEvent
    assert.equal(isQualityExcluded(event({ ...masher })), true)
    assert.equal(isQualityExcluded(event({ ...computeRedundantTargetSummary(run({})) })), false)
})

test("class result: too few catch trials decide nothing, and a session without them has the other rules", () => {
    // 2 of 3 catch trials answered: below the minimum number of catch trials
    const few = [
        ...run({}).filter((entry) => entry.condition !== "catch"),
        trial("catch", 300), trial("catch", 320), trial("catch", null)
    ]
    assert.equal(computeRedundantTargetSummary(few).falseAlarmRate, 67)
    assert.equal(computeRedundantTargetSummary(few).qualityExclude, false)

    const noCatch = run({ anticipations: () => 2 }).filter((entry) => entry.condition !== "catch")
    assert.equal(computeRedundantTargetSummary(noCatch).falseAlarmRate, null)
    assert.equal(computeRedundantTargetSummary(noCatch).qualityExclude, true)
})

test("caution notes: more than a tenth of the dots missed, or of the trials with an early response", () => {
    const tenthMissed = computeRedundantTargetSummary(run({ count: 10, rt: (condition, index) => (index === 0 ? null : 300) }))
    assert.equal(tenthMissed.timeoutRate, 10)
    assert.equal(tenthMissed.timeoutWarning, false)
    const moreMissed = computeRedundantTargetSummary(run({ count: 10, rt: (condition, index) => (index < 2 ? null : 300) }))
    assert.equal(moreMissed.timeoutWarning, true)
    assert.equal(moreMissed.suspectWarning, false)

    // 38 trials: 3 early are below a tenth, 4 are above
    const early = (number: number) => computeRedundantTargetSummary(run({ count: 10, anticipations: (index) => (index < number ? 1 : 0) }))
    assert.equal(early(3).suspectWarning, false)
    assert.equal(early(4).suspectWarning, true)
    assert.equal(early(4).qualityExclude, false)
})

test("summary of a whole simulated run: the programmed gain comes back", () => {
    // every response 300 ms after one dot and 280 ms after two; no response on catch trials
    const plan = buildRedundantTargetPlan(RTE_DEFAULT_CONFIG, seededRng(7))
    const trials = plan.map((planned, index): RedundantTargetTrial => {
        const isCatch = planned.condition === "catch"
        const rt = planned.condition === "both" ? 280 : 300
        return {
            ...planned,
            trialIndex: index,
            responded: !isCatch,
            rtMs: isCatch ? RTE_DEFAULT_CONFIG.timeoutMs : rt,
            timeout: false,
            falseAlarm: false,
            suspectRT: false,
            anticipations: 0,
            timestampIso: "2026-10-05T10:00:00.000Z"
        }
    })
    const summary = computeRedundantTargetSummary(trials)
    assert.equal(summary.redundancyGain, 20)
    assert.equal(summary.validSingle, 32)
    assert.equal(summary.validRedundant, 32)
    assert.equal(summary.falseAlarmRate, 0)
    assert.equal(summary.qualityExclude, false)
})

test("presenter: the gain as the headline, one dot against two dots in the plot and the paired panel", () => {
    const summaries = [
        { redundancyGain: 20, rtSingle: 320, rtRedundant: 300, rtLeft: 318, rtRight: 322, gainVsFaster: 18, timeoutRate: 0, falseAlarmRate: 0, anticipations: 1, suspectCount: 0 },
        { redundancyGain: 10, rtSingle: 290, rtRedundant: 280, rtLeft: 285, rtRight: 295, gainVsFaster: 5, timeoutRate: 3, falseAlarmRate: 13, anticipations: 0, suspectCount: 0 },
        { redundancyGain: -6, rtSingle: 344, rtRedundant: 350, rtLeft: 340, rtRight: 348, gainVsFaster: -10, timeoutRate: 0, falseAlarmRate: 0, anticipations: 2, suspectCount: 1 },
        // every two-dot trial missed: no gain, the row stays out of the headline
        { redundancyGain: null, rtSingle: 400, rtRedundant: null, rtLeft: 400, rtRight: 400, gainVsFaster: null, timeoutRate: 40, falseAlarmRate: null, anticipations: 0, suspectCount: 0 }
    ]
    const presenter = buildInstructorPresenterData("redundant_target", summaries)
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 3)
    assert.equal(presenter.hero.metric?.mean, 8)
    assert.equal(presenter.hero.value.signed, true)
    assert.deepEqual(presenter.plot?.series.map((item) => item.id), ["single", "redundant"])
    assert.deepEqual(presenter.plot?.series.map((item) => item.metric?.count), [4, 3])
    assert.deepEqual(presenter.cards.map((item) => item.id), ["left", "right", "gainVsFaster", "missed", "falseAlarms", "early"])
    const missed = presenter.cards.find((item) => item.id === "missed")
    assert.ok(missed?.metric && missed.metric.ciLow >= 0 && missed.metric.ciHigh <= 100)
    // early responses: before the dot (1, 0, 2, 0) plus sooner than 100 ms after it (0, 0, 1, 0)
    assert.equal(presenter.cards.find((item) => item.id === "early")?.metric?.mean, 1)

    // paired: the three students with both values, in the order of the plot
    // (one dot, two dots); the difference is one dot minus two dots, so its
    // mean is the mean gain with the same sign as the headline
    const contrast = buildPairedContrast("redundant_target", summaries)
    assert.ok(contrast)
    assert.equal(contrast.labelA, "One dot")
    assert.equal(contrast.labelB, "Two dots")
    assert.deepEqual(contrast.pairs, [[320, 300], [290, 280], [344, 350]])
    assert.equal(contrast.differenceOrder, "aMinusB")
    assert.equal(contrast.stats!.n, 3)
    assert.equal(Math.round(contrast.stats!.meanDiff), 8)
    assert.ok(contrast.stats!.dz > 0)
})

test("rehearsal: simulated students keep gain, one dot and two dots consistent, and some gains are negative", () => {
    let state = 7
    const rng = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    const seedSummary = { ...computeRedundantTargetSummary(run({ rt: (condition) => (condition === "both" ? 305 : condition === "left" ? 316 : 324) })) }
    assert.equal(seedSummary.redundancyGain, 15)
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "redundant_target",
        taskVersion: RTE_TASK_VERSION,
        clientId: "seed-client",
        summaryId: "seed-summary",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 80, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-05T10:00:00.000Z"
    }
    const summaries = Array.from({ length: 60 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng }).summary as Record<string, number>)

    for (const summary of summaries) {
        assert.equal(summary.redundancyGain, summary.rtSingle - summary.rtRedundant)
        assert.equal(summary.gainVsFaster, Math.min(summary.rtLeft, summary.rtRight) - summary.rtRedundant)
        assert.ok(Math.abs(summary.redundancyGain - 15) <= RTE_SIMULATED_GAIN_SPREAD_MS)
        assert.ok(Number.isInteger(summary.rtSingle) && Number.isInteger(summary.rtRedundant))
        assert.equal((summary as Record<string, unknown>).qualityExclude, false)
    }
    assert.ok(summaries.some((summary) => summary.redundancyGain < 0), "a single result can be negative")
    assert.ok(new Set(summaries.map((summary) => summary.rtSingle)).size > 20, "students differ in speed")

    // the headline and the paired panel now tell the same story
    const presenter = buildInstructorPresenterData("redundant_target", summaries)
    const contrast = buildPairedContrast("redundant_target", summaries)
    assert.ok(presenter?.hero.metric && contrast)
    assert.ok(Math.abs(presenter.hero.metric.mean - contrast.stats!.meanDiff) < 1e-9)
    assert.ok(Math.abs(presenter.hero.metric.mean - 15) < 6)

    // a seed without a gain (every two-dot trial missed) is left as the generic jitter made it
    const noGain = buildSimulatedSummaryEvent({ ...seed, summary: { ...seedSummary, redundancyGain: null, rtRedundant: null } }, { rng }).summary
    assert.equal(noGain.redundancyGain, null)
    assert.equal(noGain.rtRedundant, null)
})

test("presenter: a count cannot have a negative interval bound, a signed gain can", () => {
    // live check 2026-10-05: early responses 0, 0, 84, 0 read "95% CI -45.8 to 87.8"
    const row = (redundancyGain: number, anticipations: number) => ({ redundancyGain, rtSingle: 300, rtRedundant: 300 - redundancyGain, anticipations })
    const presenter = buildInstructorPresenterData("redundant_target", [row(30, 0), row(-12, 0), row(4, 84), row(-20, 0)])
    assert.ok(presenter)
    const early = presenter.cards.find((item) => item.id === "early")?.metric
    assert.ok(early)
    assert.equal(early.mean, 21)
    assert.equal(early.ciLow, 0)
    assert.ok(early.ciHigh > 80)
    // the gain is a difference: its interval reaches below zero here
    assert.ok(presenter.hero.metric && presenter.hero.metric.ciLow < 0)
})

test("duration: about two and a half minutes with the default settings; a catch trial waits out its window", () => {
    assert.deepEqual(getTaskDurationLabel("redundant_target"), { kind: "minutes", minutes: 2.5 })
    const base = estimateTaskDurationMs("redundant_target") as number
    // one more catch trial: the mean wait and the whole window, in both modes (no pause between trials)
    const meanWait = (RTE_DEFAULT_CONFIG.minForeperiodMs + RTE_DEFAULT_CONFIG.maxForeperiodMs) / 2
    const oneCatch = meanWait + RTE_DEFAULT_CONFIG.timeoutMs
    assert.equal((estimateTaskDurationMs("redundant_target", { ...RTE_DEFAULT_CONFIG, catchTrials: 9 }) as number) - base, oneCatch)
    const limit = estimateTaskDurationMs("redundant_target", undefined, "limit") as number
    assert.equal((estimateTaskDurationMs("redundant_target", { ...RTE_DEFAULT_CONFIG, catchTrials: 9 }, "limit") as number) - limit, oneCatch)
    // practice has no catch trial, so only the 8 catch trials go
    const noCatch = estimateTaskDurationMs("redundant_target", { ...RTE_DEFAULT_CONFIG, catchTrials: 0 }) as number
    assert.equal(base - noCatch, 8 * oneCatch)
    // two more trials per side are 8 more dot trials
    const moreSides = estimateTaskDurationMs("redundant_target", { ...RTE_DEFAULT_CONFIG, trialsPerSide: 18 }) as number
    assert.equal(moreSides - base, 8 * (meanWait + 300))
    // swapped delays give the same estimate
    assert.equal(
        estimateTaskDurationMs("redundant_target", { ...RTE_DEFAULT_CONFIG, minForeperiodMs: 1750, maxForeperiodMs: 1000 }),
        base
    )
})
