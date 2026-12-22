import assert from "node:assert/strict"
import test from "node:test"
import { computeChangeSummary, type ChangeTrial } from "../src/lib/tasks/changeDetectionLogic"
import { computeSignalSummary, type SignalTrial } from "../src/lib/tasks/signalDetectionLogic"
import { computeStimulusQualitySummary, type StimulusQualityTrial } from "../src/lib/tasks/stimulusQualityLogic"

// Owner decision (QA round 3, known item h): a cell without trials has no
// value (null, shown as "—"), never 0; values computed from it (K, d', c)
// are null too. Cells that have trials keep their numbers.

let trialIndex = 0

function changeTrial(setSize: 2 | 4 | 6, isChangeTrial: boolean, correct: boolean, extra: Partial<ChangeTrial> = {}): ChangeTrial {
    return {
        trialIndex: trialIndex++,
        setSize,
        isChangeTrial,
        response: correct === isChangeTrial ? "different" : "same",
        correct,
        rtMs: 600,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-10-03T10:00:00.000Z",
        ...extra
    }
}

function signalTrial(signalPresent: boolean, response: "signal" | "noise" | null, extra: Partial<SignalTrial> = {}): SignalTrial {
    return {
        trialIndex: trialIndex++,
        signalPresent,
        response,
        correct: (response === "signal") === signalPresent,
        rtMs: 500,
        timeout: response === null,
        suspectRT: false,
        timestampIso: "2026-10-03T10:00:00.000Z",
        ...extra
    }
}

function qualityTrial(quality: "clear" | "degraded", correct: boolean, rtMs = 450): StimulusQualityTrial {
    return {
        trialIndex: trialIndex++,
        digit: "2",
        quality,
        response: correct ? "2" : "5",
        correct,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-10-03T10:00:00.000Z"
    }
}

// two change and two same trials per set size: 2 hits, 1 false alarm
function fullSetSize(setSize: 2 | 4 | 6): ChangeTrial[] {
    return [
        changeTrial(setSize, true, true),
        changeTrial(setSize, true, true),
        changeTrial(setSize, false, true),
        changeTrial(setSize, false, false)
    ]
}

test("change detection: complete set sizes keep their accuracy and K", () => {
    const summary = computeChangeSummary([...fullSetSize(2), ...fullSetSize(4), ...fullSetSize(6)])
    // K = set size * (hit rate 1 - false-alarm rate 0.5)
    assert.equal(summary.k2, 1)
    assert.equal(summary.k4, 2)
    assert.equal(summary.k6, 3)
    assert.equal(summary.acc4, 75)
    assert.equal(summary.overallCapacityK, 2.5)
})

test("change detection: a set size without valid trials has no accuracy and no K", () => {
    const summary = computeChangeSummary([
        // set size 2: only timeouts, so no valid trial
        changeTrial(2, true, false, { timeout: true, response: null }),
        changeTrial(2, false, false, { timeout: true, response: null }),
        ...fullSetSize(4),
        ...fullSetSize(6)
    ])
    assert.equal(summary.acc2, null)
    assert.equal(summary.k2, null)
    // the bug this guards against: an empty set size read as 0 % / K = 0
    assert.notEqual(summary.acc2, 0)
    assert.equal(summary.acc4, 75)
    assert.equal(summary.overallCapacityK, 2.5)
})

test("change detection: K needs change AND same trials; the overall K needs set sizes 4 and 6", () => {
    const summary = computeChangeSummary([
        ...fullSetSize(2),
        // set size 4: change trials only, so no false-alarm rate
        changeTrial(4, true, true),
        changeTrial(4, true, false),
        ...fullSetSize(6)
    ])
    assert.equal(summary.acc4, 50)
    assert.equal(summary.k4, null)
    assert.equal(summary.k6, 3)
    assert.equal(summary.overallCapacityK, null)
})

test("change detection: no trials at all gives no values and no warnings", () => {
    const summary = computeChangeSummary([])
    assert.deepEqual(
        [summary.k2, summary.k4, summary.k6, summary.acc2, summary.acc4, summary.acc6, summary.overallCapacityK, summary.medRt],
        [null, null, null, null, null, null, null, null]
    )
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutWarning, false)
})

test("signal detection: both rates give d' and c from the log-linear corrected rates (1.1)", () => {
    const summary = computeSignalSummary([
        // 4 of 5 signal trials detected, 1 of 4 noise trials a false alarm
        signalTrial(true, "signal"),
        signalTrial(true, "signal"),
        signalTrial(true, "signal"),
        signalTrial(true, "signal"),
        signalTrial(true, "noise"),
        signalTrial(false, "signal"),
        signalTrial(false, "noise"),
        signalTrial(false, "noise"),
        signalTrial(false, "noise")
    ])
    assert.equal(summary.hitRate, 80)
    assert.equal(summary.falseAlarmRate, 25)
    // corrected: (4 + 0.5) / (5 + 1) = 0.75, (1 + 0.5) / (4 + 1) = 0.3;
    // z(0.75) = 0.6745, z(0.3) = -0.5244 (1.0 used the raw 0.8 and 0.25: d' 1.52)
    assert.equal(summary.dPrime, 1.2)
    assert.equal(summary.criterionC, -0.08)
})

test("signal detection: without valid noise trials there is no false-alarm rate, d' or c", () => {
    const summary = computeSignalSummary([
        signalTrial(true, "signal"),
        signalTrial(true, "noise"),
        // the only noise trial timed out: not valid
        signalTrial(false, null)
    ])
    assert.equal(summary.hitRate, 50)
    assert.equal(summary.falseAlarmRate, null)
    assert.equal(summary.dPrime, null)
    assert.equal(summary.criterionC, null)
})

test("signal detection: without valid signal trials there is no hit rate, d' or c", () => {
    const summary = computeSignalSummary([
        signalTrial(false, "noise"),
        signalTrial(false, "signal"),
        signalTrial(true, "signal", { suspectRT: true })
    ])
    assert.equal(summary.hitRate, null)
    assert.equal(summary.falseAlarmRate, 50)
    assert.equal(summary.dPrime, null)
    assert.equal(summary.criterionC, null)
})

test("stimulus quality: a quality level without trials has no accuracy", () => {
    const summary = computeStimulusQualitySummary([
        qualityTrial("clear", true, 440),
        qualityTrial("clear", true, 460),
        qualityTrial("clear", false)
    ])
    assert.equal(summary.clearAcc, 67)
    assert.equal(summary.clearRt, 450)
    assert.equal(summary.degradedAcc, null)
    assert.equal(summary.degradedRt, null)
    assert.equal(summary.qualityCost, null)
})

test("stimulus quality: wrong answers still count for accuracy, not for RT", () => {
    const summary = computeStimulusQualitySummary([
        qualityTrial("clear", true, 450),
        qualityTrial("degraded", false),
        qualityTrial("degraded", false)
    ])
    // degraded trials exist, all wrong: 0 % is a real value, the RT is missing
    assert.equal(summary.degradedAcc, 0)
    assert.equal(summary.degradedRt, null)
    assert.equal(summary.qualityCost, null)
})
