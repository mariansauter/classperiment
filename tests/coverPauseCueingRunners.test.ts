import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.25.0: the rotation pause in the cueing and attention runners. The
// wiring (useCoverPause, isPaused, keepMountedWhenRotated) is checked for
// every kept task in tests/taskCover.test.ts; this file pins which phases
// restart the trial at hand. A phase shown after a record while the index
// has not moved on yet (FEEDBACK, the false-alarm NOTICE) must hold: a
// restart there would record the trial twice.

function restartPhases(file: string): string[] {
    const source = fs.readFileSync(path.join(process.cwd(), "src", "lib", "tasks", file), "utf8")
    const match = /const RESTART_PHASES: readonly \w+\[\] = \[([^\]]*)\]/.exec(source)
    assert.ok(match, `${file}: RESTART_PHASES`)
    return [...match[1].matchAll(/"([A-Z_]+)"/g)].map((item) => item[1])
}

const EXPECTED: Record<string, { file: string; phases: string[] }> = {
    inhibition_of_return: { file: "inhibition_of_return.tsx", phases: ["GET_READY", "FIXATION", "CUE", "SOA", "STIMULUS", "ITI"] },
    navon_global_local: { file: "navon_global_local.tsx", phases: ["GET_READY", "INSTRUCTION", "FIXATION", "STIMULUS", "ITI"] },
    negative_priming: { file: "negative_priming.tsx", phases: ["GET_READY", "FIXATION", "STIMULUS", "ITI"] },
    posner_cueing: { file: "posner_cueing.tsx", phases: ["GET_READY", "FIXATION", "CUE", "DELAY", "STIMULUS", "ITI"] },
    posner_letter_match: { file: "posner_letter_match.tsx", phases: ["GET_READY", "FIXATION", "STIMULUS", "ITI"] },
    attentional_network: { file: "attentional_network.tsx", phases: ["GET_READY", "FIXATION", "CUE", "GAP", "TARGET", "ITI"] },
    redundant_target: { file: "redundant_target.tsx", phases: ["GET_READY", "FOREPERIOD", "TARGET", "WINDOW"] }
}

test("cueing and attention runners: the trial phases restart, feedback, notices, breaks and the end hold", () => {
    for (const [taskName, { file, phases }] of Object.entries(EXPECTED)) {
        assert.equal(taskDefinitions[taskName]?.keepMountedWhenRotated, true, `${taskName} is kept mounted`)
        const listed = restartPhases(file)
        assert.deepEqual(listed, phases, taskName)
        for (const held of ["FEEDBACK", "NOTICE", "PRACTICE_TRANSITION", "COMPLETE"]) {
            assert.ok(!listed.includes(held), `${taskName}: ${held} must hold`)
        }
    }
})

test("the lead-in of a restart only sets a timer: every runner restarts to GET_READY", () => {
    for (const { file } of Object.values(EXPECTED)) {
        const source = fs.readFileSync(path.join(process.cwd(), "src", "lib", "tasks", file), "utf8")
        assert.match(source, /useCoverPause\(phase, RESTART_PHASES, \(\) => (setPhase\("GET_READY"\)|\{)/, file)
        // the GET_READY branch of the phase timers draws nothing
        assert.match(source, /if \(phase === "GET_READY"\) \{\s*const \w+ = setTimeout\(\(\) => setPhase\("\w+"\), [\w.]+\)\s*return \(\) => clearTimeout\(\w+\)\s*\}|case "GET_READY":\s*t = setTimeout\(\(\) => setPhase\("FIXATION"\), POSNER_TIMING\.GET_READY_MS\)/, file)
    }
})

// v0.25.0 review (R2): the restart used to set the early-press counters
// back to 0, which deleted counted presses (whose notices had been shown)
// from the trial record; it now only returns to the lead-in
test("dot reaction task: a restart only returns to the lead-in; the trial keeps its early-press counts and its wait", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "src", "lib", "tasks", "redundant_target.tsx"), "utf8")
    const hook = /useCoverPause\(phase, RESTART_PHASES, \(\) => \{([\s\S]*?)\}\)/.exec(source)
    assert.ok(hook, "the restart of redundant_target.tsx")
    assert.equal(hook[1].replace(/\s+/g, " ").trim(), 'setPhase("GET_READY")')
    assert.doesNotMatch(hook[1], /anticipationsRef|restartsRef|foreperiodRef|setCurrentTrialIdx|trialsRef/)
    // the counters are reset per trial, in advance()
    assert.match(source, /const advance = useCallback\(\(index: number\) => \{[\s\S]*?anticipationsRef\.current = 0\s*restartsRef\.current = 0/)
    // the onset frame and both recording paths respect the cover
    assert.match(source, /useLayoutEffect\(\(\) => \{\s*\/\/ covered: no onset[^\n]*\n\s*if \(paused\) return/)
    assert.match(source, /const handleEarlyResponse = useCallback\(\(\) => \{\s*if \(isPaused\(\)\) return/)
    assert.match(source, /const finalizeTrial = useCallback\(\(responseRtMs: number \| null\) => \{\s*\/\/ covered[^\n]*\n\s*if \(isPaused\(\)\) return/)
})
