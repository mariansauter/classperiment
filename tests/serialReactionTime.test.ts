import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.25.0: the serial reaction time task gets no practice setting. Its random
// warm-up block is its practice: it is left out of every summary value, so
// the runner shows the practice label during it and changes nothing else.
// The runner holds JSX and its summary function, so these checks read the
// source (the column test in sessionCsvColumns.test.ts pins the summary
// function's text by fingerprint).
const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/serial_reaction_time.tsx"), "utf8")

function summarySource(): string {
    const start = runner.indexOf("function computeSerialReactionTimeSummary(")
    assert.ok(start >= 0, "summary function not found")
    const end = runner.indexOf("\nexport const serialReactionTimeTask", start)
    return runner.slice(start, end)
}

test("serial reaction time: every summary value is computed from the trials after the warm-up", () => {
    const source = summarySource()
    // the one filter on the raw trials drops the warm-up block
    assert.match(source, /const scoredTrials = trials\.filter\(\(trial\) => trial\.blockType !== "warmup"\)/)
    const rawUses = source.match(/\btrials\.(filter|map|length|slice)/g) ?? []
    assert.deepEqual(rawUses, ["trials.filter"], "no value reads the raw trials except through scoredTrials")
})

test("serial reaction time: the practice label shows during the warm-up only and goes off with its last trial", () => {
    assert.match(runner, /currentStimulus\.blockType === "warmup" && <PracticeBadge \/>/)
    assert.match(runner, /if \(trial\.blockType === "warmup" && stimuli\[trial\.trialIndex \+ 1\]\?\.blockType !== "warmup"\) reportPracticeEnded\(\)/)
    // the warm-up stays what it was: 12 random trials, no setting, no new trial field
    assert.match(runner, /const WARMUP_TRIALS = 12\r?\n/)
    assert.doesNotMatch(runner, /practiceTrials|isPractice/)
    const task = taskDefinitions.serial_reaction_time
    assert.deepEqual(task.configFields.map((field) => field.key), ["sequenceRepetitions", "timeoutMs"])
    assert.deepEqual(task.defaultConfig, { sequenceRepetitions: 10, timeoutMs: 1400 })
})

test("serial reaction time: a turned phone pauses the run", () => {
    assert.equal(taskDefinitions.serial_reaction_time.keepMountedWhenRotated, true)
    assert.match(runner, /const RESTART_PHASES: readonly RunnerPhase\[\] = \["GET_READY", "FIXATION", "STIMULUS", "ITI"\]/)
    assert.match(runner, /useCoverPause\(phase, RESTART_PHASES, \(\) => setPhase\("GET_READY"\)\)/)
    // the one recording path (keys, lane taps and the time-out all end in finalizeTrial)
    assert.match(runner, /if \(isPaused\(\) \|\| answeredTrialRef\.current === trial\.trialIndex\) return/)
})
