import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { normSInv, sdtLogLinear } from "../src/lib/tasks/taskMath"
import { computeNBackSummary, type NBackTrial } from "../src/lib/tasks/nBackLogic"
import { computeRapidVisualProcessingSummary, type RapidVisualProcessingTrial } from "../src/lib/tasks/rapidVisualProcessingLogic"
import { computeSignalSummary, type SignalTrial } from "../src/lib/tasks/signalDetectionLogic"
import { summaryColumnSetFor } from "../src/lib/codebook/summaryColumns"
import { TASK_COLUMN_DESCRIPTIONS } from "../src/lib/codebook/columnDescriptions"
import { N_BACK_TASK_VERSION, RAPID_VISUAL_PROCESSING_TASK_VERSION, SIGNAL_DETECTION_TASK_VERSION, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { isSessionTaskVersionAccepted } from "../src/lib/taskVersionCompat"

// v0.25.0 (DATA-4, owner decision): d′ of n_back, signal_detection and
// rapid_visual_processing from the log-linear corrected rates of Hautus
// (1995) on every run, as task version 1.1. Before, both rates were limited
// to 0.005 and 0.995, so a perfect run scored 5.15 whatever its length.

const TASKS_DIR = path.join(process.cwd(), "src", "lib", "tasks")
const STAMP = "2026-11-14T10:00:00.000Z"

test("log-linear correction: the formula, finite at the extremes, growing with the number of trials", () => {
    const perfect = sdtLogLinear({ hits: 11, signalTrials: 11, falseAlarms: 0, noiseTrials: 23 })
    assert.equal(perfect.hitRate, 11.5 / 12)
    assert.equal(perfect.falseAlarmRate, 0.5 / 24)
    assert.ok(Number.isFinite(perfect.dPrime))
    assert.ok(Math.abs(perfect.dPrime - 3.77) < 0.005, String(perfect.dPrime))
    // the old ceiling, for comparison
    assert.ok(Math.abs(normSInv(1) - normSInv(0) - 5.15) < 0.005)
    // longer runs allow a higher d′ (the old limits gave 5.15 for every length)
    const longer = sdtLogLinear({ hits: 40, signalTrials: 40, falseAlarms: 0, noiseTrials: 80 })
    assert.ok(longer.dPrime > perfect.dPrime)
    // no hit, no false alarm: finite, the criterion strongly conservative
    const noHit = sdtLogLinear({ hits: 0, signalTrials: 11, falseAlarms: 0, noiseTrials: 23 })
    assert.ok(Number.isFinite(noHit.dPrime) && Number.isFinite(noHit.criterionC))
    assert.ok(noHit.criterionC > 1.5)
    // every answer "yes": finite, the criterion strongly liberal
    const allYes = sdtLogLinear({ hits: 11, signalTrials: 11, falseAlarms: 23, noiseTrials: 23 })
    assert.ok(Number.isFinite(allYes.dPrime))
    assert.ok(allYes.criterionC < -1.5)
    assert.ok(Math.abs(allYes.dPrime + noHit.dPrime) < 1e-9)
    // chance: equal counts give 0
    assert.equal(sdtLogLinear({ hits: 5, signalTrials: 10, falseAlarms: 5, noiseTrials: 10 }).dPrime, 0)
    // no trials for a rate: the corrected rate is 0.5 (z = 0)
    assert.equal(sdtLogLinear({ hits: 0, signalTrials: 0, falseAlarms: 0, noiseTrials: 0 }).hitRate, 0.5)
    // a long run never reaches 0 or 1, beyond the old limits: still finite
    const long = sdtLogLinear({ hits: 200, signalTrials: 200, falseAlarms: 0, noiseTrials: 200 })
    assert.ok(Number.isFinite(long.dPrime) && long.dPrime > 5.15)
})

test("log-linear correction: normSInv keeps its limits for every other caller", () => {
    assert.equal(normSInv(0), normSInv(0.005))
    assert.equal(normSInv(1), normSInv(0.995))
    assert.ok(Math.abs(normSInv(0.5)) < 1e-12)
    assert.ok(Math.abs(normSInv(0.975) - 1.96) < 0.001)
    assert.ok(Math.abs(normSInv(0.01) + 2.3263) < 0.001)
})

function nBackRun(answers: Array<{ isTarget: boolean; response: "match" | "nonmatch" | null }>, nLevel = 2): NBackTrial[] {
    return answers.map((answer, index) => ({
        trialIndex: index,
        isPractice: false,
        stimulus: "B",
        nLevel,
        isTarget: answer.isTarget,
        response: answer.response,
        correct: answer.response === (answer.isTarget ? "match" : "nonmatch"),
        rtMs: 600,
        timeout: answer.response === null,
        suspectRT: false,
        timestampIso: STAMP
    }))
}

// the default 2-back: 36 letters, the first 2 warm-up, then 11 targets and 23 non-targets
function nBackDefaultLayout(): boolean[] {
    const scored = Array.from({ length: 34 }, (_, index) => index % 3 === 0 && index < 33)
    return [false, false, ...scored]
}

test("n_back 1.1: a perfect default run has a finite d′ of about 3.77, the raw rates stay plain proportions", () => {
    const layout = nBackDefaultLayout()
    assert.equal(layout.slice(2).filter(Boolean).length, 11)
    assert.equal(layout.slice(2).filter((isTarget) => !isTarget).length, 23)
    const perfect = computeNBackSummary(nBackRun(layout.map((isTarget) => ({ isTarget, response: isTarget ? "match" : "nonmatch" }))))
    assert.equal(perfect.dPrime, 3.77)
    assert.equal(perfect.hitRate, 100)
    assert.equal(perfect.falseAlarmRate, 0)
    assert.equal(perfect.accOverall, 100)
})

test("n_back 1.1: a run without a hit and a run with every false alarm", () => {
    const layout = nBackDefaultLayout()
    const noHit = computeNBackSummary(nBackRun(layout.map((isTarget) => ({ isTarget, response: "nonmatch" }))))
    assert.equal(noHit.hitRate, 0)
    assert.equal(noHit.falseAlarmRate, 0)
    assert.equal(noHit.dPrime, Number(sdtLogLinear({ hits: 0, signalTrials: 11, falseAlarms: 0, noiseTrials: 23 }).dPrime.toFixed(2)))
    assert.ok(Number.isFinite(noHit.dPrime))
    const allFalseAlarms = computeNBackSummary(nBackRun(layout.map((isTarget) => ({ isTarget, response: "match" }))))
    assert.equal(allFalseAlarms.hitRate, 100)
    assert.equal(allFalseAlarms.falseAlarmRate, 100)
    assert.equal(allFalseAlarms.dPrime, Number(sdtLogLinear({ hits: 11, signalTrials: 11, falseAlarms: 23, noiseTrials: 23 }).dPrime.toFixed(2)))
    // the warm-up and the practice still do not count: a practice block in
    // front changes nothing
    const practice = nBackRun([{ isTarget: false, response: "match" }, { isTarget: true, response: "nonmatch" }]).map((trial) => ({ ...trial, isPractice: true }))
    const main = nBackRun(layout.map((isTarget) => ({ isTarget, response: isTarget ? "match" : "nonmatch" }))).map((trial) => ({ ...trial, trialIndex: trial.trialIndex + 2 }))
    assert.equal(computeNBackSummary([...practice, ...main]).dPrime, 3.77)
})

function rvpTrial(isTarget: boolean, response: "present" | "absent" | null, index: number): RapidVisualProcessingTrial {
    return {
        trialIndex: index,
        digits: [1, 2, 4, 6, 8],
        isTarget,
        response,
        correct: (response === "present") === isTarget,
        rtMs: 500,
        timeout: response === null,
        suspectRT: false,
        timestampIso: STAMP
    }
}

test("rapid_visual_processing 1.1: corrected d′ at the default 24 trials, raw rates unchanged", () => {
    const layout = Array.from({ length: 24 }, (_, index) => index % 2 === 0)
    const perfect = computeRapidVisualProcessingSummary(layout.map((isTarget, index) => rvpTrial(isTarget, isTarget ? "present" : "absent", index)))
    // (12.5 / 13, 0.5 / 13): 3.54, not 5.15
    assert.equal(perfect.dPrime, 3.54)
    assert.equal(perfect.hitRate, 100)
    assert.equal(perfect.falseAlarmRate, 0)
    const noHit = computeRapidVisualProcessingSummary(layout.map((isTarget, index) => rvpTrial(isTarget, "absent", index)))
    assert.equal(noHit.hitRate, 0)
    assert.ok(Number.isFinite(noHit.dPrime))
    const allYes = computeRapidVisualProcessingSummary(layout.map((isTarget, index) => rvpTrial(isTarget, "present", index)))
    assert.equal(allYes.falseAlarmRate, 100)
    assert.equal(allYes.dPrime, 0)
    // 9 of 12 hits, 3 of 12 false alarms: raw 75 % and 25 %, d′ from 9.5/13 and 3.5/13
    const mixed = computeRapidVisualProcessingSummary(layout.map((isTarget, index) => {
        const slot = Math.floor(index / 2)
        return rvpTrial(isTarget, isTarget ? (slot < 9 ? "present" : "absent") : (slot < 3 ? "present" : "absent"), index)
    }))
    assert.equal(mixed.hitRate, 75)
    assert.equal(mixed.falseAlarmRate, 25)
    assert.equal(mixed.dPrime, Number(sdtLogLinear({ hits: 9, signalTrials: 12, falseAlarms: 3, noiseTrials: 12 }).dPrime.toFixed(2)))
})

test("signal_detection 1.1: a perfect run is finite, c uses the same corrected rates, missing rates stay empty", () => {
    const trials: SignalTrial[] = Array.from({ length: 50 }, (_, index) => ({
        trialIndex: index,
        signalPresent: index % 2 === 0,
        response: index % 2 === 0 ? "signal" : "noise",
        correct: true,
        rtMs: 600,
        timeout: false,
        suspectRT: false,
        timestampIso: STAMP
    }))
    const perfect = computeSignalSummary(trials)
    const expected = sdtLogLinear({ hits: 25, signalTrials: 25, falseAlarms: 0, noiseTrials: 25 })
    assert.equal(perfect.dPrime, Number(expected.dPrime.toFixed(2)))
    assert.ok(perfect.dPrime! < 5.15 && perfect.dPrime! > 3.5)
    assert.equal(perfect.criterionC, 0)
    assert.equal(perfect.hitRate, 100)
    assert.equal(perfect.falseAlarmRate, 0)
    const allSignal = computeSignalSummary(trials.map((trial) => ({ ...trial, response: "signal", correct: trial.signalPresent })))
    assert.equal(allSignal.falseAlarmRate, 100)
    assert.equal(allSignal.dPrime, 0)
    assert.equal(allSignal.criterionC, Number(sdtLogLinear({ hits: 25, signalTrials: 25, falseAlarms: 25, noiseTrials: 25 }).criterionC.toFixed(2)))
    assert.ok(allSignal.criterionC! < -1.5)
    assert.equal(computeSignalSummary(trials.filter((trial) => trial.signalPresent)).dPrime, null)
})

test("d′ tasks: the three summaries use the shared correction, none keeps a clamp of its own", () => {
    for (const file of ["nBackLogic.ts", "rapidVisualProcessingLogic.ts", "signalDetectionLogic.ts"]) {
        const text = fs.readFileSync(path.join(TASKS_DIR, file), "utf8")
        assert.match(text, /sdtLogLinear\(\{/, `${file} calls sdtLogLinear`)
        assert.doesNotMatch(text, /normSInv|Math\.max\(0\.005|clamp\(/, `${file} has no clamp of its own`)
    }
    for (const file of ["n_back.tsx", "rapid_visual_processing.tsx", "signal_detection.tsx"]) {
        assert.doesNotMatch(fs.readFileSync(path.join(TASKS_DIR, file), "utf8"), /normSInv/, file)
    }
})

test("d′ tasks: version 1.1, the old version is refused, the codebook names the new version", () => {
    const versions: Record<string, string> = {
        n_back: N_BACK_TASK_VERSION,
        signal_detection: SIGNAL_DETECTION_TASK_VERSION,
        rapid_visual_processing: RAPID_VISUAL_PROCESSING_TASK_VERSION
    }
    for (const [taskName, version] of Object.entries(versions)) {
        assert.equal(version, "1.1", taskName)
        assert.equal(taskDefinitions[taskName].taskVersion, "1.1", taskName)
        assert.equal(isSessionTaskVersionAccepted(taskName, "1.1"), true, taskName)
        // a session created before the update shows the banner and is cloned
        assert.equal(isSessionTaskVersionAccepted(taskName, "1.0"), false, taskName)
        assert.ok(summaryColumnSetFor(taskName, "1.1"), taskName)
        assert.equal(summaryColumnSetFor(taskName, "1.0"), undefined, taskName)
        const described = TASK_COLUMN_DESCRIPTIONS[taskName]
        assert.equal(described.version, "1.1", taskName)
        assert.match(described.columns.dPrime.en, /log-linear correction \(Hautus, 1995\)/, taskName)
        assert.match(described.columns.dPrime.de, /log-linearen Korrektur \(Hautus, 1995\)/, taskName)
    }
    // the runners label their summaries with the same version
    for (const [file, constant] of [["n_back.tsx", "N_BACK_TASK_VERSION"], ["signal_detection.tsx", "SIGNAL_DETECTION_TASK_VERSION"], ["rapid_visual_processing.tsx", "RAPID_VISUAL_PROCESSING_TASK_VERSION"]]) {
        assert.match(fs.readFileSync(path.join(TASKS_DIR, file), "utf8"), new RegExp(`taskVersion: ${constant},`), file)
    }
})
