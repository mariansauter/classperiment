import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { shouldRestartOnCoverChange } from "../src/lib/tasks/taskCover"

// v0.25.0: the two priming runners (semantic_priming.tsx, affective_priming.tsx)
// pause on a turned phone without their own hidden-page path, which records a
// void (technical) trial and waits for Continue. In both the ITI comes after
// the trial's record and before the index moves on (advance at its end), so
// it must hold like the feedback; only the trial itself restarts.

type Phase = "FIXATION" | "PRIME" | "TARGET" | "ITI" | "COMPLETE"
const RESTART: readonly Phase[] = ["FIXATION", "PRIME", "TARGET"]
const DURATIONS: Record<"FIXATION" | "PRIME" | "ITI", number> = { FIXATION: 500, PRIME: 200, ITI: 1000 }
const RT_MS = 600

function runPrimingModel(trials: number, covers: Array<[number, number]>, restartPhases: readonly Phase[] = RESTART) {
    let phase = "FIXATION" as Phase
    let index = 0
    let presentation = 1
    let answered = 0
    let phaseStart = 0
    let covered = false
    const records: Array<{ index: number; at: number }> = []
    const targets: Array<{ index: number; at: number }> = []
    const enter = (next: Phase, at: number) => {
        phase = next
        phaseStart = at
        if (next === "TARGET") targets.push({ index, at })
    }
    // the runner's startTrial: a new presentation of the trial at `at`
    const startTrial = (at: number, now: number) => {
        presentation += 1
        index = at
        enter("FIXATION", now)
    }
    for (let now = 0; now < 500_000 && phase !== "COMPLETE"; now++) {
        const nextCovered = covers.some(([from, to]) => now >= from && now < to)
        if (nextCovered !== covered) {
            const previous = covered
            covered = nextCovered
            if (shouldRestartOnCoverChange(previous, covered, phase, restartPhases)) startTrial(index, now)
            phaseStart = now
        }
        if (covered) continue
        const elapsed = now - phaseStart
        if (phase === "FIXATION" && elapsed >= DURATIONS.FIXATION) enter("PRIME", now)
        else if (phase === "PRIME" && elapsed >= DURATIONS.PRIME) enter("TARGET", now)
        else if (phase === "TARGET" && elapsed >= RT_MS) {
            // finishTrial: once per presentation
            if (answered !== presentation) {
                answered = presentation
                records.push({ index, at: now })
                enter("ITI", now)
            }
        } else if (phase === "ITI" && elapsed >= DURATIONS.ITI) {
            if (index + 1 >= trials) enter("COMPLETE", now)
            else startTrial(index + 1, now)
        }
    }
    return { records, targets }
}

test("priming pause model: a cover during a trial drops it and shows it again; the ITI holds", () => {
    const reference = runPrimingModel(6, [])
    assert.deepEqual(reference.records.map((record) => record.index), [0, 1, 2, 3, 4, 5])
    // during the prime of the 3rd trial, during the target of the 4th, during the ITI after the 5th
    const prime = reference.targets[2].at - 100
    const target = reference.targets[3].at + 100
    const iti = reference.records[4].at + 300
    for (const at of [prime, target, iti]) {
        const run = runPrimingModel(6, [[at, at + 4000]])
        assert.deepEqual(run.records.map((record) => record.index), [0, 1, 2, 3, 4, 5], `cover at ${at}: every trial once, in order`)
        assert.ok(run.records.every((record) => record.at < at || record.at >= at + 4000), "nothing recorded while covered")
    }
    // a trial dropped during its target is shown again
    const run = runPrimingModel(6, [[target, target + 4000]])
    assert.equal(run.targets.filter((shown) => shown.index === 3).length, 2)
})

test("priming pause model: why the ITI must hold (a restart there would record the trial twice)", () => {
    const reference = runPrimingModel(6, [])
    const iti = reference.records[2].at + 300
    const wrong = runPrimingModel(6, [[iti, iti + 4000]], [...RESTART, "ITI"])
    assert.equal(wrong.records.length, reference.records.length + 1)
})

function source(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), "src", "lib", "tasks", file), "utf8")
}

test("semantic priming: the cover restarts the trial phases only, records nothing and leaves the hidden-page path alone", () => {
    const runner = source("semantic_priming.tsx")
    assert.match(runner, /const RESTART_PHASES: readonly Phase\[\] = \["FIXATION", "PRIME", "TARGET"\]/)
    assert.match(runner, /useCoverPause\(phase, RESTART_PHASES, \(\) => startTrial\(index\)\)/)
    // finishTrial (also the hidden page's void trial) records nothing while covered, before the per-presentation guard
    assert.match(runner, /if \(!stimulus \|\| isPaused\(\)\) return\r?\n\s*if \(answeredRef\.current === presentationRef\.current\) return/)
    // a page hidden under the cover neither voids a trial nor opens the Continue screen
    assert.match(runner, /if \(!document\.hidden \|\| isPaused\(\)\) return/)
})

test("affective priming: the cover stops the steps, records no technical trial and restarts the trial on uncover", () => {
    const runner = source("affective_priming.tsx")
    assert.match(runner, /const RESTART_PHASES: readonly Phase\[\] = \["TRIAL"\]/)
    assert.match(runner, /useCoverPause\(phase, RESTART_PHASES, \(\) => \{\r?\n\s*stopSteps\(\)\r?\n\s*if \(!isTaskCovered\(\)\) startTrial\(index\)\r?\n\s*\}\)/)
    assert.match(runner, /if \(!presented \|\| isPaused\(\)\) return\r?\n\s*if \(answeredRef\.current === presentationRef\.current\) return/)
    // hidden page and blur do nothing under the cover
    assert.match(runner, /const interrupt = \(reason: "hidden" \| "blur"\) => \{\r?\n\s*if \(isPaused\(\)\) return/)
})
