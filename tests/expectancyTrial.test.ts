import assert from "node:assert/strict"
import test from "node:test"

import {
    EXPECTANCY_DEFAULT_ARM_MS,
    EXPECTANCY_DEFAULT_OUTCOME_MS,
    EXPECTANCY_DEFAULT_VALUES,
    EXPECTANCY_TIMING_TOLERANCE_MS,
    expectancyInitialState,
    expectancyMaxDurationMs,
    expectancyPhasePlan,
    expectancyPhaseRuns,
    expectancyRecord,
    expectancyReducer,
    formatOnset,
    isEarlyPhase,
    isScaleAnswerKey,
    scaleGroupRecordsKey,
    starPoints,
    type ExpectancyEvent,
    type ExpectancyOutcome,
    type ExpectancyPhase,
    type ExpectancyPlanInput,
    type ExpectancyPlanStep,
    type ExpectancyState
} from "../src/lib/tasks/expectancyTrialLogic"

// the six consumer rows of the Lane C brief (§4)
const ROWS: Record<string, ExpectancyPlanInput> = {
    practice35: { fixationMs: 300, cueAloneMs: 500, rating: { kind: "fixed", ms: 3000 }, outcome: "star", blankMs: 300 },
    baseline35: { fixationMs: 0, cueAloneMs: 0, rating: { kind: "untilAnswer", limitMs: 6000 }, outcome: null, blankMs: 200 },
    main35: { fixationMs: 300, cueAloneMs: 500, rating: { kind: "fixed", ms: 3000 }, outcome: "none", blankMs: 300 },
    practice42: { fixationMs: 300, cueAloneMs: 500, rating: { kind: "fixed", ms: 3000 }, outcome: "none", blankMs: 300 },
    training42: { fixationMs: 300, cueAloneMs: 500, rating: { kind: "fixed", ms: 3000 }, outcome: "star", blankMs: 300 },
    test42: { fixationMs: 300, cueAloneMs: 500, rating: { kind: "untilAnswer", limitMs: 4000 }, outcome: null, blankMs: 300 }
}

function ids(plan: readonly ExpectancyPlanStep[]): string[] {
    return plan.map((step) => step.id)
}

function durations(plan: readonly ExpectancyPlanStep[]): Array<number | null> {
    return plan.map((step) => step.durationMs)
}

// a trial run through the reducer: phases at the given onsets, events in between
function runTrial(plan: readonly ExpectancyPlanStep[], onsets: Partial<Record<ExpectancyPhase | "done", number>>, events: Partial<Record<ExpectancyPhase, ExpectancyEvent[]>> = {}): ExpectancyState {
    let state = expectancyInitialState()
    for (const step of [...plan.map((item) => item.id), "done" as const]) {
        const at = onsets[step]
        if (typeof at !== "number") continue
        state = expectancyReducer(state, { type: "phase", phase: step, at })
        if (step !== "done") {
            for (const event of events[step] ?? []) state = expectancyReducer(state, event)
        }
    }
    return state
}

// the planned onsets of a fixed-kind trial starting at `start`
function plannedOnsets(plan: readonly ExpectancyPlanStep[], start: number, ratingMs?: number): Partial<Record<ExpectancyPhase | "done", number>> {
    const onsets: Partial<Record<ExpectancyPhase | "done", number>> = {}
    let at = start
    for (const step of plan) {
        onsets[step.id] = at
        at += step.durationMs ?? ratingMs ?? step.limitMs ?? 0
    }
    onsets.done = at
    return onsets
}

test("the defaults: eleven values 0-100 in tens, arm 150 ms, outcome 700 ms, tolerance 50 ms", () => {
    assert.deepEqual([...EXPECTANCY_DEFAULT_VALUES], [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100])
    assert.equal(EXPECTANCY_DEFAULT_ARM_MS, 150)
    assert.equal(EXPECTANCY_DEFAULT_OUTCOME_MS, 700)
    assert.equal(EXPECTANCY_TIMING_TOLERANCE_MS, 50)
})

test("phase plans of the six consumer rows: order, durations and totals", () => {
    for (const name of ["practice35", "main35", "practice42", "training42"]) {
        const plan = expectancyPhasePlan(ROWS[name])
        assert.deepEqual(ids(plan), ["fixation", "cue", "rating", "outcome", "blank"], name)
        assert.deepEqual(durations(plan), [300, 500, 3000, 700, 300], name)
        assert.equal(expectancyMaxDurationMs(plan), 4800, `${name}: 4,800 ms`)
    }
    const baseline = expectancyPhasePlan(ROWS.baseline35)
    assert.deepEqual(ids(baseline), ["rating", "blank"], "35 baseline: no fixation, no cue, no outcome")
    assert.deepEqual(durations(baseline), [null, 200], "the untilAnswer rating has no planned duration")
    assert.equal(baseline[0].limitMs, 6000)
    assert.equal(expectancyMaxDurationMs(baseline), 6200, "35 baseline: at most 6,200 ms")
    const testTrial = expectancyPhasePlan(ROWS.test42)
    assert.deepEqual(ids(testTrial), ["fixation", "cue", "rating", "blank"], "42 test: no outcome phase (no \"no star\" either)")
    assert.deepEqual(durations(testTrial), [300, 500, null, 300])
    assert.equal(testTrial[2].limitMs, 4000)
    assert.equal(expectancyMaxDurationMs(testTrial), 5100, "42 test: at most 5,100 ms")
})

test("the plan: the outcome step names the prepared outcome; outcomeMs is honoured; 0-ms and invalid phases left out", () => {
    const star = expectancyPhasePlan(ROWS.training42)
    assert.equal(star.find((step) => step.id === "outcome")?.outcome, "star")
    const none = expectancyPhasePlan(ROWS.main35)
    assert.equal(none.find((step) => step.id === "outcome")?.outcome, "none")
    const longer = expectancyPhasePlan({ ...ROWS.main35, outcomeMs: 900 })
    assert.equal(longer.find((step) => step.id === "outcome")?.durationMs, 900)
    const onlyCue = expectancyPhasePlan({ ...ROWS.main35, fixationMs: 0 })
    assert.deepEqual(ids(onlyCue), ["cue", "rating", "outcome", "blank"], "a 0-ms fixation is left out")
    const onlyFixation = expectancyPhasePlan({ ...ROWS.main35, cueAloneMs: 0 })
    assert.deepEqual(ids(onlyFixation), ["fixation", "rating", "outcome", "blank"], "a 0-ms cue is left out")
    const broken = expectancyPhasePlan({ ...ROWS.main35, fixationMs: Number.NaN, cueAloneMs: -5 })
    assert.deepEqual(ids(broken), ["rating", "outcome", "blank"], "NaN or negative durations count as 0")
})

test("the useTrialPhases runs: one for the fixed kind, two for untilAnswer, each ending with done", () => {
    const fixed = expectancyPhaseRuns(expectancyPhasePlan(ROWS.main35))
    assert.deepEqual(fixed.first.map((step) => step.id), ["fixation", "cue", "rating", "outcome", "blank", "done"])
    assert.equal(fixed.first[fixed.first.length - 1].durationMs, null, "done stays")
    assert.deepEqual(fixed.second, [])
    const testRuns = expectancyPhaseRuns(expectancyPhasePlan(ROWS.test42))
    assert.deepEqual(testRuns.first.map((step) => step.id), ["fixation", "cue", "rating"])
    assert.equal(testRuns.first[2].durationMs, null, "the first run ends with the open rating")
    assert.deepEqual(testRuns.second.map((step) => [step.id, step.durationMs]), [["blank", 300], ["done", null]])
    const baselineRuns = expectancyPhaseRuns(expectancyPhasePlan(ROWS.baseline35))
    assert.deepEqual(baselineRuns.first.map((step) => step.id), ["rating"])
    assert.deepEqual(baselineRuns.second.map((step) => [step.id, step.durationMs]), [["blank", 200], ["done", null]])
})

test("reducer: the first choice locks; later ones, the same value too, are only counted", () => {
    const plan = expectancyPhasePlan(ROWS.main35)
    const state = runTrial(plan, plannedOnsets(plan, 1000), {
        rating: [
            { type: "choice", value: 70, mode: "pointer", at: 1900 },
            { type: "choice", value: 20, mode: "key", at: 2100 },
            { type: "choice", value: 70, mode: "pointer", at: 2300 }
        ]
    })
    assert.equal(state.rating, 70)
    assert.equal(state.ratingAt, 1900)
    assert.equal(state.inputMode, "pointer")
    assert.equal(state.locked, true)
    assert.equal(state.laterPresses, 2, "a different and the same value again")
    assert.equal(state.timedOut, false)
    assert.equal(state.phase, "done")
})

test("reducer: choices outside the rating are ignored; early presses are counted", () => {
    const plan = expectancyPhasePlan(ROWS.main35)
    const state = runTrial(plan, plannedOnsets(plan, 0), {
        fixation: [{ type: "choice", value: 100, mode: "key", at: 100 }, { type: "early" }],
        cue: [{ type: "early" }, { type: "choice", value: 90, mode: "pointer", at: 500 }],
        outcome: [{ type: "choice", value: 10, mode: "pointer", at: 3900 }],
        blank: [{ type: "choice", value: 0, mode: "pointer", at: 4600 }]
    })
    assert.equal(state.rating, null, "no choice in the rating")
    assert.equal(state.laterPresses, 0, "choices outside the rating are not later presses")
    assert.equal(state.earlyPresses, 2)
    assert.equal(state.timedOut, true, "the rating ended without a choice")
    const before = expectancyInitialState()
    assert.equal(expectancyReducer(before, { type: "choice", value: 50, mode: "pointer", at: 1 }), before, "no phase yet: a no-op")
})

test("reducer: the limit without a choice is a missing rating (null, never 0)", () => {
    const plan = expectancyPhasePlan(ROWS.test42)
    let state = runTrial(plan, { fixation: 0, cue: 300, rating: 800 })
    state = expectancyReducer(state, { type: "limit", at: 4800 })
    assert.equal(state.timedOut, true)
    assert.equal(state.rating, null)
    state = expectancyReducer(state, { type: "phase", phase: "blank", at: 4800 })
    state = expectancyReducer(state, { type: "phase", phase: "done", at: 5100 })
    const record = expectancyRecord(state, plan)
    assert.equal(record.rating, null)
    assert.notEqual(record.rating, 0)
    assert.equal(record.rtMs, null)
    assert.equal(record.inputMode, null)
    assert.equal(record.timedOut, true)
    assert.equal(record.outcome, null)
    // a limit after a choice changes nothing
    const answered = expectancyReducer(runTrial(plan, { fixation: 0, cue: 300, rating: 800 }, { rating: [{ type: "choice", value: 0, mode: "key", at: 1500 }] }), { type: "limit", at: 4800 })
    assert.equal(answered.timedOut, false)
    assert.equal(answered.rating, 0, "a chosen 0 stays 0")
})

test("a 0 % answer is a real answer: the first choice 0 locks, later presses are counted, the record keeps it", () => {
    // fixed kind: 0 first, then 70 and 0 again
    const plan = expectancyPhasePlan(ROWS.main35)
    const state = runTrial(plan, plannedOnsets(plan, 1000), {
        rating: [
            { type: "choice", value: 0, mode: "pointer", at: 2000 },
            { type: "choice", value: 70, mode: "key", at: 2200 },
            { type: "choice", value: 0, mode: "pointer", at: 2400 }
        ]
    })
    assert.equal(state.rating, 0, "the first choice 0 is kept, not overwritten by 70")
    assert.equal(state.locked, true)
    assert.equal(state.laterPresses, 2)
    const record = expectancyRecord(state, plan)
    assert.equal(record.rating, 0)
    assert.equal(record.rtMs, 200, "2000 − the rating onset 1800")
    assert.equal(record.inputMode, "pointer")
    assert.equal(record.timedOut, false, "a 0 answer is not a missing rating")
    assert.equal(record.laterPresses, 2)
    // untilAnswer: a single 0 by key, read through the record
    const testPlan = expectancyPhasePlan(ROWS.test42)
    const zero = expectancyRecord(runTrial(testPlan, { fixation: 0, cue: 300, rating: 800, blank: 1517, done: 1817 }, { rating: [{ type: "choice", value: 0, mode: "key", at: 1500 }] }), testPlan)
    assert.equal(zero.rating, 0)
    assert.equal(zero.rtMs, 700)
    assert.equal(zero.inputMode, "key")
    assert.equal(zero.timedOut, false)
    assert.deepEqual(zero.timingFaults, [])
})

test("reducer: a press within the arm time of the rating (early during the rating) is counted and changes nothing else", () => {
    const plan = expectancyPhasePlan(ROWS.main35)
    let state = runTrial(plan, { fixation: 0, cue: 300, rating: 800 })
    const before = state
    state = expectancyReducer(state, { type: "early" })
    assert.equal(state.earlyPresses, 1, "TimedRatingScale's onEarlyPress during the rating")
    assert.equal(state.rating, null)
    assert.equal(state.locked, false)
    assert.equal(state.phase, "rating")
    assert.equal(before.earlyPresses, 0, "the input is not mutated")
    state = expectancyReducer(state, { type: "choice", value: 60, mode: "pointer", at: 1100 })
    state = expectancyReducer(state, { type: "early" })
    assert.equal(state.earlyPresses, 2)
    assert.equal(state.rating, 60, "an early press after the choice keeps it")
    assert.equal(state.laterPresses, 0, "an early press is not a later press")
    const record = expectancyRecord(expectancyReducer(expectancyReducer(expectancyReducer(state, { type: "phase", phase: "outcome", at: 3800 }), { type: "phase", phase: "blank", at: 4500 }), { type: "phase", phase: "done", at: 4800 }), plan)
    assert.equal(record.earlyPresses, 2)
    assert.equal(record.rating, 60)
})

test("reducer: phases only go forward, a repeated phase re-stamps its onset, nothing changes on a no-op", () => {
    let state = expectancyReducer(expectancyInitialState(), { type: "phase", phase: "cue", at: 100 })
    state = expectancyReducer(state, { type: "phase", phase: "cue", at: 116.7 })
    assert.equal(state.onsets.cue, 116.7, "the frame's time replaces the DOM insertion time")
    const same = expectancyReducer(state, { type: "phase", phase: "cue", at: 116.7 })
    assert.equal(same, state, "the same onset again: the same object")
    const back = expectancyReducer(state, { type: "phase", phase: "fixation", at: 200 })
    assert.equal(back, state, "an earlier phase is ignored")
    const nan = expectancyReducer(state, { type: "phase", phase: "rating", at: Number.NaN })
    assert.equal(nan, state, "an invalid onset is ignored")
})

test("the outcome in the record is the prepared outcome for every response pattern", () => {
    const patterns: Record<string, Partial<Record<ExpectancyPhase, ExpectancyEvent[]>>> = {
        early100: { rating: [{ type: "choice", value: 100, mode: "pointer", at: 960 }] },
        late0: { rating: [{ type: "choice", value: 0, mode: "key", at: 3790 }] },
        none: {},
        many: {
            fixation: [{ type: "early" }],
            cue: [{ type: "early" }],
            rating: [10, 20, 30, 40, 100, 0].map((value, index): ExpectancyEvent => ({ type: "choice", value, mode: "pointer", at: 1000 + index * 200 }))
        }
    }
    for (const outcome of ["star", "none"] as ExpectancyOutcome[]) {
        const plan = expectancyPhasePlan({ ...ROWS.main35, outcome })
        const results = Object.entries(patterns).map(([name, events]) => {
            const record = expectancyRecord(runTrial(plan, plannedOnsets(plan, 0), events), plan)
            assert.equal(record.outcome, outcome, `${outcome} / ${name}`)
            return { name, outcomeOnset: record.onsets.outcome, phases: Object.keys(record.onsets) }
        })
        for (const result of results) {
            assert.equal(result.outcomeOnset, 3800, `${result.name}: the outcome's time does not depend on the answer`)
            assert.deepEqual(result.phases, ["fixation", "cue", "rating", "outcome", "blank"], `${result.name}: the same phases`)
        }
    }
    const many = expectancyRecord(runTrial(expectancyPhasePlan(ROWS.main35), plannedOnsets(expectancyPhasePlan(ROWS.main35), 0), patterns.many), expectancyPhasePlan(ROWS.main35))
    assert.equal(many.rating, 10, "the first of many choices counts")
    assert.equal(many.laterPresses, 5)
    assert.equal(many.earlyPresses, 2)
})

test("record: rtMs from the rating onset, the intervals from the onsets, the measured durations", () => {
    const plan = expectancyPhasePlan(ROWS.main35)
    const onsets = { fixation: 1000.4, cue: 1300.6, rating: 1800.2, outcome: 4800.9, blank: 5500.1, done: 5800.3 }
    const record = expectancyRecord(runTrial(plan, onsets, { rating: [{ type: "choice", value: 100, mode: "pointer", at: 1900.7 }] }), plan)
    assert.equal(record.rating, 100)
    assert.equal(record.rtMs, 101, "1900.7 − 1800.2, whole ms")
    assert.equal(record.inputMode, "pointer")
    assert.equal(record.cueToOutcomeMs, 3500)
    assert.equal(record.ratingToOutcomeMs, 3001)
    assert.equal(record.totalMs, 4800)
    assert.deepEqual(record.measured, { fixation: 300, cue: 500, rating: 3001, outcome: 699, blank: 300 })
    assert.deepEqual(record.onsets, { fixation: 1000.4, cue: 1300.6, rating: 1800.2, outcome: 4800.9, blank: 5500.1 }, "the onsets of the phases (done is the total's end)")
    assert.deepEqual(record.timingFaults, [])
    const baselinePlan = expectancyPhasePlan(ROWS.baseline35)
    const baseline = expectancyRecord(runTrial(baselinePlan, { rating: 0, blank: 2400, done: 2600 }, { rating: [{ type: "choice", value: 50, mode: "key", at: 2385 }] }), baselinePlan)
    assert.equal(baseline.cueToOutcomeMs, null, "no cue phase, no outcome")
    assert.equal(baseline.ratingToOutcomeMs, null)
    assert.equal(baseline.rtMs, 2385)
    assert.deepEqual(baseline.measured, { rating: 2400, blank: 200 })
})

test("record: timing faults at 51 ms off but not at 50", () => {
    const plan = expectancyPhasePlan(ROWS.main35)
    const at50 = expectancyRecord(runTrial(plan, { fixation: 0, cue: 350, rating: 800, outcome: 3750, blank: 4500, done: 4800 }), plan)
    assert.deepEqual(at50.timingFaults, [], "fixation +50, rating −50, outcome +50: within the tolerance")
    const fixation51 = expectancyRecord(runTrial(plan, { fixation: 0, cue: 351, rating: 851, outcome: 3851, blank: 4551, done: 4851 }), plan)
    assert.deepEqual(fixation51.timingFaults, ["fixation"], "fixation 351 ms: 51 long")
    const blank51 = expectancyRecord(runTrial(plan, { fixation: 0, cue: 300, rating: 800, outcome: 3800, blank: 4500, done: 4851 }), plan)
    assert.deepEqual(blank51.timingFaults, ["blank"], "blank 351 ms: 51 long (closed by the done frame)")
    const several = expectancyRecord(runTrial(plan, { fixation: 0, cue: 351, rating: 800, outcome: 3851, blank: 4500, done: 4800 }), plan)
    assert.deepEqual(several.timingFaults, ["fixation", "cue", "rating", "outcome"], "every phase 51 off, in plan order")
    const outcomeShort = expectancyRecord(runTrial(plan, { fixation: 0, cue: 300, rating: 800, outcome: 3800, blank: 4449, done: 4749 }), plan)
    assert.deepEqual(outcomeShort.timingFaults, ["outcome"], "outcome 649 ms: 51 short")
    // the untilAnswer rating: only running past its limit by more than the tolerance
    const testPlan = expectancyPhasePlan(ROWS.test42)
    const atLimit = expectancyRecord(runTrial(testPlan, { fixation: 0, cue: 300, rating: 800, blank: 4850, done: 5150 }), testPlan)
    assert.deepEqual(atLimit.timingFaults, [], "4,050 ms: 50 past the limit")
    const pastLimit = expectancyRecord(runTrial(testPlan, { fixation: 0, cue: 300, rating: 800, blank: 4851, done: 5151 }), testPlan)
    assert.deepEqual(pastLimit.timingFaults, ["rating"], "4,051 ms: 51 past the limit")
    const quick = expectancyRecord(runTrial(testPlan, { fixation: 0, cue: 300, rating: 800, blank: 1300, done: 1600 }, { rating: [{ type: "choice", value: 30, mode: "pointer", at: 1290 }] }), testPlan)
    assert.deepEqual(quick.timingFaults, [], "an early answer is no fault")
    const unfinished = expectancyRecord(runTrial(plan, { fixation: 0, cue: 300, rating: 800 }), plan)
    assert.deepEqual(unfinished.timingFaults, [], "a phase that never ended is not judged")
})

test("input rules: the scale's group records every key but the movement keys; early phases and keys", () => {
    for (const key of ["Enter", " ", "Spacebar", "f", "1", "Tab", "Escape"]) assert.equal(scaleGroupRecordsKey({ key }), true, key)
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]) assert.equal(scaleGroupRecordsKey({ key }), false, key)
    assert.equal(scaleGroupRecordsKey({ key: "Enter", ctrlKey: true }), false, "a chord is left to the trial's listener")
    assert.equal(scaleGroupRecordsKey({ key: "Enter", altKey: true }), false, "an Alt chord too")
    assert.equal(scaleGroupRecordsKey({ key: " ", metaKey: true }), false, "a Cmd chord too")
    assert.equal(isScaleAnswerKey({ key: " ", altKey: true }), false)
    assert.equal(isScaleAnswerKey({ key: "Enter", ctrlKey: true }), false)
    assert.equal(isEarlyPhase("fixation"), true)
    assert.equal(isEarlyPhase("cue"), true)
    for (const phase of ["rating", "outcome", "blank", "done", null] as const) assert.equal(isEarlyPhase(phase), false, String(phase))
    assert.equal(isScaleAnswerKey({ key: "Enter" }), true)
    assert.equal(isScaleAnswerKey({ key: " " }), true)
    assert.equal(isScaleAnswerKey({ key: "Spacebar" }), true)
    assert.equal(isScaleAnswerKey({ key: "Enter", metaKey: true }), false)
    assert.equal(isScaleAnswerKey({ key: "f" }), false)
    assert.equal(formatOnset(1234.5678), "1234.6")
    assert.equal(formatOnset(Number.NaN), "")
})

test("starPoints: ten vertices, the first straight up, symmetric, inside the box", () => {
    for (const size of [48, 64, 100]) {
        const points = starPoints(size)
        assert.equal(points.length, 10, `${size}: ten vertices`)
        const centre = size / 2
        const outer = 0.46 * size
        const inner = 0.4 * outer
        assert.ok(Math.abs(points[0][0] - centre) < 1e-9, "the first vertex straight above the centre")
        assert.ok(Math.abs(points[0][1] - (centre - outer)) < 1e-9, "at the outer radius")
        points.forEach(([x, y], index) => {
            const radius = Math.hypot(x - centre, y - centre)
            assert.ok(Math.abs(radius - (index % 2 === 0 ? outer : inner)) < 1e-9, `${size}: vertex ${index} radius`)
            assert.ok(x >= 0 && x <= size && y >= 0 && y <= size, `${size}: vertex ${index} inside the box`)
            // mirrored about the vertical axis: vertex k and vertex 10 − k
            const [mx, my] = points[(10 - index) % 10]
            assert.ok(Math.abs(mx - (2 * centre - x)) < 1e-9 && Math.abs(my - y) < 1e-9, `${size}: vertex ${index} mirrored`)
        })
        // clockwise in screen coordinates: the second vertex right of the first
        assert.ok(points[1][0] > points[0][0])
    }
    // with the 4-unit outline (2 outside the path) the star stays inside the 100-unit viewBox
    const extreme = starPoints(100).flat()
    assert.ok(Math.min(...extreme) - 2 >= 0 && Math.max(...extreme) + 2 <= 100)
    assert.deepEqual(starPoints(Number.NaN), Array.from({ length: 10 }, () => [0, 0]), "an invalid size gives a point")
})
