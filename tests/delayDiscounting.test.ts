import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { toPublicServerConfig } from "../src/lib/server/sessionView"
import type { SessionMeta } from "../src/lib/serverStore"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    computeDelayDiscountingSummary,
    DD_DELAY_STAGES,
    DD_HISTOGRAM_OPTIONS,
    DD_RESULT_STAGES,
    DD_START_STAGE,
    describeDelay,
    formatDelayCount,
    getDelayStage,
    getResultBounds,
    getResultEd50Days,
    interpolateEd50Days,
    kFromEd50,
    laterChoicesOfOutcome,
    nextDelayStage,
    resolveResultStage,
    type DelayChoice,
    type DelayDiscountingTrial
} from "../src/lib/tasks/delayDiscountingLogic"
import { createDelayFormatter } from "../src/lib/delayDisplay"
import { buildIntegerHistogramBins, findHistogramBinIndex } from "../src/lib/histogram"
import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { DD_DECISIONS, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { TASK_LIBRARY_CATEGORIES, taskLibraryInfo } from "../src/lib/tasks/taskLibrary"

// a run of the task: the choices in order, the delays follow the rule
function run(choices: DelayChoice[]): DelayDiscountingTrial[] {
    let stage = DD_START_STAGE
    return choices.map((choice, index) => {
        const trial: DelayDiscountingTrial = {
            trialIndex: index,
            delayStage: stage,
            delayDays: getDelayStage(stage).days,
            choice,
            immediateSide: "left",
            rtMs: 1200,
            timestampIso: "2026-10-13T10:00:00.000Z"
        }
        stage = nextDelayStage(stage, choice, index)
        return trial
    })
}

function closeTo(actual: number, expected: number, relative = 0.002) {
    assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * relative, `${actual} is not within ${relative * 100} % of ${expected}`)
}

test("the delay list: 31 delays from one hour to 25 years, growing, starting at three weeks", () => {
    assert.equal(DD_DELAY_STAGES.length, 31)
    assert.deepEqual(DD_DELAY_STAGES[0], { count: 1, unit: "hour", days: 1 / 24 })
    assert.deepEqual(DD_DELAY_STAGES[30], { count: 25, unit: "year", days: 25 * 365.25 })
    for (let index = 1; index < DD_DELAY_STAGES.length; index++) {
        assert.ok(DD_DELAY_STAGES[index].days > DD_DELAY_STAGES[index - 1].days, `delay ${index + 1} is longer than its predecessor`)
    }
    assert.deepEqual(getDelayStage(DD_START_STAGE), { count: 3, unit: "week", days: 21 })
    // 1.5 days is a real entry, and the helper clamps
    assert.deepEqual(getDelayStage(9), { count: 1.5, unit: "day", days: 1.5 })
    assert.equal(getDelayStage(0).count, 1)
    assert.equal(getDelayStage(99).count, 25)
})

test("the adjusting delay: steps of 8, 4, 2 and 1, always immediate or always later reach the ends", () => {
    const allNow = run(["now", "now", "now", "now", "now"]).map((trial) => trial.delayStage)
    assert.deepEqual(allNow, [16, 8, 4, 2, 1])
    const allLater = run(["later", "later", "later", "later", "later"]).map((trial) => trial.delayStage)
    assert.deepEqual(allLater, [16, 24, 28, 30, 31])
    // mixed: three weeks → two years → four months → eight months → six months
    assert.deepEqual(run(["later", "now", "later", "now", "now"]).map((trial) => trial.delayStage), [16, 24, 20, 22, 21])
    // after the fifth decision nothing moves
    assert.equal(nextDelayStage(21, "later", 4), 21)
})

test("outcomes: every one of the 32 paths ends in its own outcome, in order of the choices", () => {
    const outcomes = new Map<string, number>()
    for (let mask = 0; mask < 32; mask++) {
        const choices = Array.from({ length: DD_DECISIONS }, (_, index): DelayChoice => (mask & (1 << (4 - index)) ? "later" : "now"))
        const trials = run(choices)
        const last = trials[trials.length - 1]
        const outcome = resolveResultStage(last.delayStage, last.choice)
        assert.ok(outcome >= 1 && outcome <= DD_RESULT_STAGES)
        // the last delay is always an odd position: the outcomes between delays
        assert.equal(last.delayStage % 2, 1)
        outcomes.set(choices.join(","), outcome)
        // the choices read as a binary number give the outcome: the procedure
        // is a binary search over the scale
        assert.equal(outcome, mask + 1)
    }
    assert.equal(new Set(outcomes.values()).size, 32)
})

test("ED50: the geometric mean of the two bounding delays, the table of Koffarnus & Bickel (2014)", () => {
    // Table 1 (days), outcomes 1 to 32: below 1 hour, 1-2 h, 2-3 h, ...
    const table = [
        0.04167, 0.05893, 0.1021, 0.1444, 0.2041, 0.3062, 0.433, 0.7071,
        1.225, 1.732, 2.449, 3.464, 5.292, 8.573, 12.12, 17.15,
        25.28, 43.05, 74.56, 105.4, 149.1, 210.9, 298.2, 516.5,
        894.7, 1265, 1633, 2310, 3579, 5368, 7748, 9131
    ]
    table.forEach((expected, index) => closeTo(getResultEd50Days(index + 1), expected))
    // the ends of the scale carry only one bound
    assert.deepEqual(getResultBounds(1), { lower: null, upper: DD_DELAY_STAGES[0] })
    assert.deepEqual(getResultBounds(32), { lower: DD_DELAY_STAGES[30], upper: null })
    assert.deepEqual(getResultBounds(16), { lower: DD_DELAY_STAGES[14], upper: DD_DELAY_STAGES[15] })
    // k = 1 / ED50 under the hyperbolic model
    closeTo(kFromEd50(getResultEd50Days(1)), 24)
    closeTo(kFromEd50(getResultEd50Days(17)), 1 / 25.28)
})

test("summary: outcome, bounds, k and the counts; an incomplete run has no outcome", () => {
    const summary = computeDelayDiscountingSummary(run(["later", "now", "now", "later", "now"]))
    // 16 → 24 → 20 → 18 → 19, immediate at 19 (3 months): between 2 and 3 months
    assert.equal(summary.decisions, 5)
    assert.equal(summary.ed50Stage, 19)
    closeTo(summary.ed50Days!, 74.56)
    closeTo(summary.kPerDay!, 1 / 74.56, 0.01)
    closeTo(summary.lowerDelayDays!, 60.875)
    closeTo(summary.upperDelayDays!, 91.3125)
    assert.equal(summary.boundary, null)
    assert.equal(summary.laterChoices, 2)
    assert.equal(summary.firstChoiceLaterPct, 100)
    assert.equal(summary.atBoundaryPct, 0)

    const impatient = computeDelayDiscountingSummary(run(["now", "now", "now", "now", "now"]))
    assert.equal(impatient.ed50Stage, 1)
    assert.equal(impatient.boundary, "lower")
    assert.equal(impatient.lowerDelayDays, null)
    closeTo(impatient.upperDelayDays!, 1 / 24)
    assert.equal(impatient.atBoundaryPct, 100)
    assert.equal(impatient.firstChoiceLaterPct, 0)
    assert.equal(impatient.laterChoices, 0)

    const patient = computeDelayDiscountingSummary(run(["later", "later", "later", "later", "later"]))
    assert.equal(patient.ed50Stage, 32)
    assert.equal(patient.boundary, "upper")
    assert.equal(patient.upperDelayDays, null)
    assert.equal(patient.laterChoices, 5)

    const partial = computeDelayDiscountingSummary(run(["later", "now", "now"]))
    assert.equal(partial.decisions, 3)
    assert.equal(partial.ed50Stage, null)
    assert.equal(partial.ed50Days, null)
    assert.equal(partial.kPerDay, null)
    assert.equal(partial.laterChoices, 1)
    assert.equal(partial.firstChoiceLaterPct, 100)
    assert.equal(partial.atBoundaryPct, null)
    assert.equal(computeDelayDiscountingSummary([]).firstChoiceLaterPct, null)
})

test("display: a class mean between two outcomes interpolates on the log scale; readable units", () => {
    assert.equal(interpolateEd50Days(19), getResultEd50Days(19))
    const between = interpolateEd50Days(19.5)
    assert.ok(between > getResultEd50Days(19) && between < getResultEd50Days(20))
    closeTo(between, Math.sqrt(getResultEd50Days(19) * getResultEd50Days(20)))
    assert.equal(interpolateEd50Days(-3), getResultEd50Days(1))
    assert.equal(interpolateEd50Days(99), getResultEd50Days(32))

    assert.deepEqual(describeDelay(0.5), { count: 12, unit: "hour" })
    assert.deepEqual(describeDelay(0.433), { count: 10, unit: "hour" })
    assert.deepEqual(describeDelay(0.3062), { count: 7.3, unit: "hour" })
    assert.deepEqual(describeDelay(1.5), { count: 1.5, unit: "day" })
    assert.deepEqual(describeDelay(10), { count: 10, unit: "day" })
    assert.deepEqual(describeDelay(21), { count: 3, unit: "week" })
    assert.deepEqual(describeDelay(100), { count: 3.3, unit: "month" })
    assert.deepEqual(describeDelay(1000), { count: 2.7, unit: "year" })
    assert.deepEqual(describeDelay(9131.25), { count: 25, unit: "year" })
    assert.equal(formatDelayCount(1.5), "1½")
    assert.equal(formatDelayCount(3), "3")
    assert.equal(formatDelayCount(2.7), "2.7")
})

test("the task is registered as experimental, without settings, with the delay scale as its headline", () => {
    const definition = taskDefinitions.delay_discounting
    assert.ok(definition)
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.validateConfig({ anything: 3 }), {})
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.distribution.valueFormat, "delayStage")
    assert.equal(definition.distribution.getValue({ ed50Stage: 19 }), 19)
    assert.equal(definition.distribution.getValue({ ed50Stage: null }), null)
    assert.equal(taskLibraryInfo.delay_discounting.categoryId, "judgement_decision")
    assert.ok(TASK_LIBRARY_CATEGORIES.some((category) => category.id === "judgement_decision"))
    // the principle shown before the task does not promise a direction
    assert.doesNotMatch(taskLibraryInfo.delay_discounting.principle, /impulsiv|patien|discount/i)
    // every other task is regular
    assert.equal(taskDefinitions.redundant_target.experimental, false)
    assert.equal(taskDefinitions.redundant_target.status, undefined)
    // digit span's two-sequence protocol (v0.13.1), contingency learning (v0.13.2), semantic priming (v0.13.4) and framing (v0.14.0) are the other experimental entries;
    // serial position (v0.13.3) left the list in v0.36.2, the first lifted status
    const experimentalTasks = [
        "affect_misattribution",
        "affective_priming",
        "anchoring",
        "color_report",
        "contingency_learning",
        "delay_discounting",
        "digit_span",
        "drm_false_recognition",
        "font_size_jol",
        "framing",
        "gabor_contrast",
        "iat_flowers_insects",
        "representativeness",
        "semantic_priming",
        "sperling_partial_report",
        "transitive_inference",
        "truth_effect",
        // >>> b3:21
        "false_consensus",
        // <<< b3:21
        // >>> b3:22a
        "allais_choices",
        // <<< b3:22a
        // >>> b3:22b
        "repeated_pair_choices",
        // <<< b3:22b
        // >>> b3:23
        "mere_exposure",
        // <<< b3:23
        // >>> b3:24
        "ease_of_retrieval",
        // <<< b3:24
        // >>> b3:25
        "visual_masking",
        // <<< b3:25
        // >>> b3:26
        "line_bisection",
        // <<< b3:26
        // >>> b3:27
        "weather_prediction",
        // <<< b3:27
        // >>> b3:28
        "evaluative_conditioning",
        // <<< b3:28
        // >>> b3:29
        "schema_scene_memory",
        // <<< b3:29
        // >>> b3:30
        "endowment_hypothetical",
        // <<< b3:30
        // >>> b4:31
        "cancellation_task",
        // <<< b4:31
        // >>> b4:32
        "emotional_stroop",
        // <<< b4:32
        // >>> b4:33
        "emotional_attentional_blink",
        // <<< b4:33
        // >>> b4:34
        "valence_contingency",
        // <<< b4:34
        // >>> b4:35
        "classical_expectancy",
        // <<< b4:35
        // >>> b4:36
        "operant_fixed_schedules",
        // <<< b4:36
        // >>> b4:37
        "approach_avoidance_zoom",
        // <<< b4:37
        // >>> b4:38
        "emotional_word_memory",
        // <<< b4:38
        // >>> b4:39
        "emotional_dot_probe",
        // <<< b4:39
        // >>> b4:40
        "emotional_face_search",
        // <<< b4:40
        // >>> b4:41
        "four_deck_learning",
        // <<< b4:41
        // >>> b4:42
        "discrimination_generalization",
        // <<< b4:42
        // >>> b5:43
        "paired_associate_interference",
        // <<< b5:43
        // >>> b5:44
        "retrieval_induced_forgetting",
        // <<< b5:44
        // >>> b5:45
        "wason_selection",
        // <<< b5:45
        // >>> b5:46
        "psychological_refractory_period",
        // <<< b5:46
        // >>> b5:47
        "habituation_sensitisation",
        // <<< b5:47
        // >>> b6:48
        "risky_lotteries",
        // <<< b6:48
        // >>> b6:49
        "mouselab_search",
        // <<< b6:49
        // >>> b6:50
        "oddball",
        // <<< b6:50
        // >>> b6:51
        "response_priming",
        // <<< b6:51
        // >>> b6:52
        "prior_entry",
        // <<< b6:52
        // >>> b6:53
        "counting_bounces",
        // <<< b6:53
        // >>> b6:54
        "change_blindness",
        // <<< b6:54
        // >>> b6:55
        "snarc",
        // <<< b6:55
        "visual_foraging",
    ]
    const experimental = Object.entries(taskDefinitions).filter(([, task]) => task.experimental).map(([name]) => name)
    assert.deepEqual([...experimental].sort(), [...experimentalTasks].sort())
    assert.equal(taskDefinitions.serial_position.experimental, false)
})

test("a session created from an experimental task tells the students' devices so", () => {
    const base: SessionMeta = {
        sessionCode: "ABC123",
        taskName: "delay_discounting",
        taskVersion: "1.0",
        config: {},
        createdAtIso: "2026-10-13T10:00:00.000Z",
        status: "created",
        revealStage: "hidden",
        allowJoin: true
    }
    assert.equal(toPublicServerConfig({ ...base, experimental: true }).experimental, true)
    assert.equal("experimental" in toPublicServerConfig(base), false)
})

test("presenter: the mean outcome as the headline, three cards, no plot and no paired panel", () => {
    const summaries = [
        computeDelayDiscountingSummary(run(["later", "now", "now", "later", "now"])),
        computeDelayDiscountingSummary(run(["now", "later", "later", "now", "later"])),
        computeDelayDiscountingSummary(run(["later", "later", "now", "now", "now"])),
        computeDelayDiscountingSummary(run(["now", "now", "now", "now", "now"]))
    ].map((summary) => ({ ...summary }))
    const presenter = buildInstructorPresenterData("delay_discounting", summaries)
    assert.ok(presenter)
    assert.equal(presenter.plot, null)
    assert.equal(presenter.hero.metric?.count, 4)
    assert.equal(presenter.hero.metric?.mean, (19 + 14 + 25 + 1) / 4)
    assert.deepEqual(presenter.cards.map((item) => item.id), ["laterChoices", "firstLater", "atBoundary"])
    assert.equal(presenter.cards.find((item) => item.id === "laterChoices")?.metric?.mean, (2 + 3 + 2 + 0) / 4)
    assert.equal(presenter.cards.find((item) => item.id === "firstLater")?.metric?.mean, 50)
    assert.equal(presenter.cards.find((item) => item.id === "atBoundary")?.metric?.mean, 25)
    assert.equal(buildPairedContrast("delay_discounting", summaries), null)
})

test("rehearsal: simulated students keep a whole outcome in range with matching values", () => {
    let state = 11
    const rng = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "delay_discounting",
        taskVersion: "1.0",
        clientId: "seed-client",
        summaryId: "seed-summary",
        summary: { ...computeDelayDiscountingSummary(run(["later", "now", "now", "later", "now"])) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 5, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const stages = new Set<number>()
    for (let index = 0; index < 40; index++) {
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng }).summary as Record<string, number | string | null>
        const stage = summary.ed50Stage as number
        assert.ok(Number.isInteger(stage) && stage >= 15 && stage <= 23, `stage ${stage}`)
        stages.add(stage)
        closeTo(summary.ed50Days as number, getResultEd50Days(stage), 0.001)
        closeTo(summary.kPerDay as number, 1 / getResultEd50Days(stage), 0.001)
        // the choices that lead to the outcome: outcome − 1 in binary, read as later = 1
        assert.equal(summary.laterChoices, laterChoicesOfOutcome(stage))
        assert.equal(summary.firstChoiceLaterPct, stage > DD_START_STAGE ? 100 : 0)
        assert.equal(summary.decisions, 5)
        assert.ok(summary.immediateSide === "left" || summary.immediateSide === "right")
    }
    assert.ok(stages.size > 3, "the simulated class varies")
})

test("duration: under a minute, the same with and without time limits", () => {
    assert.deepEqual(getTaskDurationLabel("delay_discounting"), { kind: "underMinute" })
    assert.equal(estimateTaskDurationMs("delay_discounting"), 36_000)
    assert.equal(estimateTaskDurationMs("delay_discounting", undefined, "limit"), 36_000)
})

test("the choices of an outcome: outcome 1 is five immediate choices, outcome 32 five later choices", () => {
    assert.equal(laterChoicesOfOutcome(1), 0)
    assert.equal(laterChoicesOfOutcome(32), 5)
    assert.equal(laterChoicesOfOutcome(16), 4) // 15 = 0b01111
    assert.equal(laterChoicesOfOutcome(17), 1) // 16 = 0b10000
    for (let stage = 1; stage <= DD_RESULT_STAGES; stage++) {
        const choices: DelayChoice[] = []
        let position = DD_START_STAGE
        // the path to this outcome: later whenever the target lies above the current delay
        for (let index = 0; index < DD_DECISIONS; index++) {
            const choice: DelayChoice = stage > position ? "later" : "now"
            choices.push(choice)
            position = nextDelayStage(position, choice, index)
        }
        const summary = computeDelayDiscountingSummary(run(choices))
        assert.equal(summary.ed50Stage, stage)
        assert.equal(summary.laterChoices, laterChoicesOfOutcome(stage))
    }
})

test("summary: the side of the immediate amount and the median decision time go to the class CSV", () => {
    const trials = run(["later", "now", "later", "now", "now"]).map((trial, index) => ({ ...trial, immediateSide: "right" as const, rtMs: 800 + index * 200 }))
    const summary = computeDelayDiscountingSummary(trials)
    assert.equal(summary.immediateSide, "right")
    assert.equal(summary.medianDecisionMs, 1200)
    assert.equal(computeDelayDiscountingSummary([]).immediateSide, null)
    assert.equal(computeDelayDiscountingSummary([]).medianDecisionMs, null)
})

test("bins of whole outcomes: single steps over the sampled range, or rows of four over the whole scale", () => {
    const bins = buildIntegerHistogramBins([16, 17, 17, 19, 16.4, 20])
    assert.deepEqual(bins.map((bin) => [bin.start, bin.end, bin.count]), [[16, 17, 2], [17, 18, 2], [18, 19, 0], [19, 20, 1], [20, 21, 1]])
    assert.equal(findHistogramBinIndex(bins, 20), 4)
    assert.equal(findHistogramBinIndex(bins, 16), 0)
    assert.deepEqual(buildIntegerHistogramBins([]), [])
    assert.deepEqual(buildIntegerHistogramBins([7, 7]), [{ start: 7, end: 8, count: 2 }])

    // the class histogram of the task: eight rows, always all of them
    const rows = buildIntegerHistogramBins([1, 16, 17, 32, 20, 4], DD_HISTOGRAM_OPTIONS)
    assert.deepEqual(rows.map((bin) => [bin.start, bin.end, bin.count]), [[1, 5, 2], [5, 9, 0], [9, 13, 0], [13, 17, 1], [17, 21, 2], [21, 25, 0], [25, 29, 0], [29, 33, 1]])
    assert.equal(findHistogramBinIndex(rows, 17), 4)
    assert.equal(findHistogramBinIndex(rows, 16), 3)
    assert.equal(buildIntegerHistogramBins([], DD_HISTOGRAM_OPTIONS).length, 8)
})

test("display: the limits of the scale read as limits, an outcome as the span between its two delays", () => {
    // a translator that prints the key with its values, so the output shows what was asked for
    const translate = ((key: string, values?: Record<string, string | number>) =>
        `${key.replace("common.delay.", "")}(${Object.values(values ?? {}).join("|")})`) as never
    const format = createDelayFormatter(translate)
    assert.equal(format.plain(1), "atMost(long.hour(1))")
    assert.equal(format.plain(32), "atLeast(long.year(25))")
    assert.equal(format.plain(17), "long.week(3.6)") // between 3 weeks and 1 month
    assert.equal(format.plain(19), "long.month(2.4)") // between 2 and 3 months
    assert.equal(format.approx(0.5), "atMost(long.hour(1))")
    assert.equal(format.approx(19.5), "approx(long.month(2.9))")
    assert.equal(format.approx(40), "atLeast(long.year(25))")
    assert.equal(format.outcomes(1), "atMost(short.hour(1))")
    assert.equal(format.outcomes(32), "atLeast(short.year(25))")
    assert.equal(format.outcomes(19), "range(short.month(2)|short.month(3))")
    assert.equal(format.outcomes(19.4), "range(short.month(2)|short.month(3))")
    // the rows of four: the lower delay of the first outcome to the upper delay of the last
    assert.equal(format.outcomes(1, 4), "atMost(short.hour(4))")
    assert.equal(format.outcomes(5, 8), "range(short.hour(4)|short.day(1))")
    assert.equal(format.outcomes(17, 20), "range(short.week(3)|short.month(4))")
    assert.equal(format.outcomes(29, 32), "atLeast(short.year(8))")
})

test("presenter: the interval of a count stops at five choices", () => {
    const all = Array.from({ length: 6 }, (_, index) => ({
        clientId: `c${index}`,
        summaryId: `s${index}`,
        summary: { ...computeDelayDiscountingSummary(run(["later", "later", "later", "later", "later"])) },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }))
    const presenter = buildInstructorPresenterData("delay_discounting", all.map((item) => item.summary))
    const card = presenter?.cards.find((item) => item.id === "laterChoices")
    assert.ok(card?.metric)
    assert.equal(card.metric.mean, 5)
    assert.ok(card.metric.ciHigh <= 5, `ciHigh ${card.metric.ciHigh}`)
})
