import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.25.0: six more runners pause on a turned phone instead of restarting
// (useCoverPause.ts, the recipe of flanker.tsx and simon.tsx). The pause rule
// itself is tested in taskCover.test.ts; this file pins each runner's wiring:
// the phases that restart, the lead-in they go back to, what the restart
// resets, and that every recording timer and handler checks the cover first.

const TASKS_DIR = path.join(process.cwd(), "src", "lib", "tasks")
const read = (file: string) => fs.readFileSync(path.join(TASKS_DIR, file), "utf8").replace(/\r\n/g, "\n")

const RUNNERS: Record<string, { file: string; restartPhases: string[]; recorder: string }> = {
    n_back: { file: "n_back.tsx", restartPhases: ["GET_READY", "FIXATION", "STIMULUS", "ITI"], recorder: "finalizeTrial" },
    signal_detection: { file: "signal_detection.tsx", restartPhases: ["GET_READY", "FIXATION", "STIMULUS", "ITI"], recorder: "finishTrial" },
    rapid_visual_processing: { file: "rapid_visual_processing.tsx", restartPhases: ["GET_READY", "FIXATION", "STREAM", "RESPONSE", "ITI"], recorder: "finalizeTrial" },
    psychomotor_vigilance: { file: "psychomotor_vigilance.tsx", restartPhases: ["GET_READY", "WAIT", "STIMULUS", "ITI"], recorder: "finalizeTrial" },
    stop_signal: { file: "stop_signal.tsx", restartPhases: ["GET_READY", "FIXATION", "STIMULUS", "ITI"], recorder: "finalizeTrial" },
    task_switching: { file: "task_switching.tsx", restartPhases: ["GET_READY", "FIXATION", "STIMULUS", "ITI"], recorder: "setTrials" }
}

test("detection runners: kept mounted under the rotate overlay, with their restart phases", () => {
    for (const [taskName, runner] of Object.entries(RUNNERS)) {
        assert.equal(taskDefinitions[taskName].keepMountedWhenRotated, true, taskName)
        const source = read(runner.file)
        const listed = /const RESTART_PHASES: readonly RunnerPhase\[\] = \[([^\]]*)\]/.exec(source)
        assert.ok(listed, `${taskName}: RESTART_PHASES`)
        assert.deepEqual(listed[1].split(",").map((phase) => phase.trim().replace(/"/g, "")), runner.restartPhases, taskName)
        // feedback after a recorded practice trial and the practice-complete screen never restart
        assert.doesNotMatch(listed[1], /FEEDBACK|PRACTICE_TRANSITION|COMPLETE/, taskName)
        // the lead-in is GET_READY, whose effect only sets a timer
        assert.match(source, /useCoverPause\(phase, RESTART_PHASES, \(\) => (\{[^}]*setPhase\("GET_READY"\)\s*\}|setPhase\("GET_READY"\))\)/, taskName)
        assert.match(source, /if \(phase === "GET_READY"\) \{\n\s+const (t|timer) = setTimeout\(\(\) => setPhase\("(FIXATION|WAIT)"\), \d+\)/, `${taskName}: GET_READY only waits`)
    }
})

test("detection runners: every timer effect stops while covered, every recording path checks the cover first", () => {
    for (const [taskName, runner] of Object.entries(RUNNERS)) {
        const source = read(runner.file)
        // each useEffect that sets a timer returns early while paused and lists paused
        const effects = source.split(/\n    useEffect\(\(\) => \{/).slice(1).map((chunk) => chunk.slice(0, chunk.indexOf("\n    }, [")+ 200))
        const timerEffects = effects.filter((effect) => /setTimeout\(/.test(effect.slice(0, effect.indexOf("\n    }, ["))))
        assert.ok(timerEffects.length >= 1, `${taskName}: timer effects found`)
        for (const effect of timerEffects) {
            const body = effect.slice(0, effect.indexOf("\n    }, ["))
            const deps = effect.slice(effect.indexOf("\n    }, [")).split("\n")[1]
            assert.match(body, /if \(paused\) return|\|\| paused\) return|&& !paused\)/, `${taskName}: a timer effect without the pause guard:\n${body.slice(0, 160)}`)
            assert.match(deps, /\bpaused\b/, `${taskName}: paused in the deps of ${deps}`)
        }
        // the key handler and every time-out timer that records check isPaused() first
        assert.match(source, /const handleInput = useCallback\(\(\w+: string\) => \{\n\s+if \(phase !== "(STIMULUS|RESPONSE)"( \|\| !current)? \|\| isPaused\(\)\) return/, `${taskName}: handleInput`)
        const timeouts = source.split("setTimeout(() => {").slice(1).filter((chunk) => chunk.slice(0, 1500).includes(`${runner.recorder}(`) || chunk.slice(0, 1500).includes("finishTrial(") || chunk.slice(0, 1500).includes("finalizeTrial("))
        assert.ok(timeouts.length >= 1, `${taskName}: the time-out timer`)
        for (const chunk of timeouts) {
            assert.match(chunk.trimStart(), /^if \(isPaused\(\)/, `${taskName}: a recording timer without isPaused() first`)
        }
    }
})

test("stop signal: a dropped trial leaves the stop-signal delay where it was, and its cue goes", () => {
    const source = read("stop_signal.tsx")
    // the staircase moves in two places only: the start of the run and a recorded main stop trial
    const updates = source.match(/setCurrentStopDelayMs\(/g) ?? []
    assert.equal(updates.length, 2)
    assert.match(source, /setCurrentStopDelayMs\(config\.initialStopDelayMs\)/)
    const finalize = source.slice(source.indexOf("const finalizeTrial = useCallback"), source.indexOf("const handleInput = useCallback"))
    assert.match(finalize, /if \(finalizedTrialRef\.current === trial\.trialIndex\) return/)
    assert.match(finalize, /if \(!trial\.isPractice && trial\.isStopTrial && trial\.stopSignalDelayMs !== null\) \{\n\s+setCurrentStopDelayMs/)
    // the restart takes down a visible stop cue and touches nothing else
    const restart = /useCoverPause\(phase, RESTART_PHASES, \(\) => \{([^}]*)\}\)/.exec(source)
    assert.ok(restart)
    assert.deepEqual(restart[1].trim().split("\n").map((line) => line.trim()), ["setStopCueVisible(false)", "setPhase(\"GET_READY\")"])
    // both sub-timers of the stimulus (the stop cue and the response window) stop while covered
    const stimulusEffect = source.slice(source.indexOf("if (phase !== \"STIMULUS\" || paused) return"))
    assert.match(stimulusEffect.slice(0, 900), /stopSignalTimer = setTimeout\(\(\) => setStopCueVisible\(true\), currentStopDelayMs\)/)
    assert.match(stimulusEffect.slice(0, 2500), /if \(stopSignalTimer\) clearTimeout\(stopSignalTimer\)/)
})

test("rapid visual processing: the restart starts the stream of the trial at hand from its first digit", () => {
    const source = read("rapid_visual_processing.tsx")
    const restart = /useCoverPause\(phase, RESTART_PHASES, \(\) => \{([^}]*)\}\)/.exec(source)
    assert.ok(restart)
    assert.deepEqual(restart[1].trim().split("\n").map((line) => line.trim()), ["setStreamIndex(0)", "setPhase(\"GET_READY\")"])
})
