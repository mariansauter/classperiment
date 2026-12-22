import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { CL_COLOURS } from "../src/lib/tasks/contingencyLearningLogic"
import { SPR_LETTERS, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, W4): the hand-kept lists of scripts/sweep/keypress_smoke.py
// (a Python release gate, not run by npm test). Its runner list is derived
// from the source; three runners keep their response keys as data in another
// module, so the script names them in SUPPLEMENT. This test keeps those
// entries, and the exclusion lists, in step with the code they describe.

const ROOT = process.cwd()
const SCRIPT = fs.readFileSync(path.join(ROOT, "scripts", "sweep", "keypress_smoke.py"), "utf8")
const TASKS = path.join(ROOT, "src", "lib", "tasks")

// the entries of one top-level dict literal of the script: { task: first string }
function dictEntries(name: string): Record<string, string> {
    const block = new RegExp(`^${name} = \\{\\r?\\n([\\s\\S]*?)^\\}`, "m").exec(SCRIPT)
    assert.ok(block, `${name} not found in keypress_smoke.py`)
    const out: Record<string, string> = {}
    for (const match of block[1].matchAll(/^\s{4}"([a-z_0-9]+)": \(?"([^"]*)"/gm)) out[match[1]] = match[2]
    return out
}

test("keypress smoke: the supplement names the three runners whose keys are data, with a key they take", () => {
    const supplement = dictEntries("SUPPLEMENT")
    assert.deepEqual(supplement, { contingency_learning: "s", emotional_stroop: "f", sperling_partial_report: "b" })
    // the keys are the data the runners read
    assert.ok(CL_COLOURS.some((colour) => colour.key === "S"))
    assert.ok((SPR_LETTERS as readonly string[]).includes("B"))
    const emotionalStroop = fs.readFileSync(path.join(TASKS, "emotionalStroopMaterials.ts"), "utf8")
    assert.match(emotionalStroop, /key: "F"/)
    // and the runners read them through the helpers the script names
    const runner = (file: string) => fs.readFileSync(path.join(TASKS, file), "utf8")
    assert.match(runner("contingency_learning.tsx"), /colourForKey\(/)
    assert.match(runner("emotional_stroop.tsx"), /keyLabel\(colour\.key\)/)
    assert.match(runner("sperling_partial_report.tsx"), /slotValueForKey\(/)
})

test("keypress smoke: every task the script names exists, and the exclusions carry a reason", () => {
    for (const name of ["SUPPLEMENT", "NOT_RESPONSE_KEYS", "KNOWN_UNDRIVEN"]) {
        const entries = dictEntries(name)
        // KNOWN_UNDRIVEN may be empty (it is since v0.23)
        if (name !== "KNOWN_UNDRIVEN") assert.ok(Object.keys(entries).length > 0, name)
        for (const [task, value] of Object.entries(entries)) {
            assert.ok(Object.prototype.hasOwnProperty.call(taskDefinitions, task), `${name}: ${task} is no task`)
            assert.ok(value.length > 0, `${name}: ${task} has no reason or key`)
        }
    }
    // owner decision 31 (X2) put emotional_word_memory on the list next to three others; v0.23 (Batch 8, W2 T3)
    // drives all four by script (SCRIPTED), so the list is empty
    assert.deepEqual(Object.keys(dictEntries("KNOWN_UNDRIVEN")), [])
    for (const task of ["emotional_word_memory", "retrieval_induced_forgetting", "schema_scene_memory", "truth_effect"]) {
        assert.match(SCRIPT, new RegExp(`^ {4}"${task}": \\{\\r?$`, "m"), `${task} is SCRIPTED`)
    }
    // a task is either pressed or excluded, never both
    const supplement = Object.keys(dictEntries("SUPPLEMENT"))
    for (const task of Object.keys(dictEntries("NOT_RESPONSE_KEYS"))) assert.ok(!supplement.includes(task), task)
})

test("keypress smoke: the acceptance limit is 100 ms by default and an option (--latency-ms)", () => {
    assert.match(SCRIPT, /^LATENCY_MS = 100\r?$/m)
    assert.match(SCRIPT, /add_argument\("--latency-ms", type=int, default=LATENCY_MS/)
    // worker processes take the limit from their job, not from the parent's globals
    assert.match(SCRIPT, /set_latency\(job\.get\("latencyMs", LATENCY_MS\)\)/)
})

test("keypress smoke: the scripted response signals exist in the runners", () => {
    const runner = (file: string) => fs.readFileSync(path.join(TASKS, file), "utf8")
    assert.match(runner("psychological_refractory_period.tsx"), /data-prp-phase/)
    assert.match(runner("change_blindness.tsx"), /data-chb-action=\{phase === "LOCATE" \? "confirm"/)
    const operant = runner("operant_fixed_schedules.tsx")
    for (const marker of ["data-op-choose-input", "data-op-start-practice", "data-op-phase", "data-op-presses"]) assert.ok(operant.includes(marker), marker)
    assert.match(fs.readFileSync(path.join(TASKS, "ChoiceCards.tsx"), "utf8"), /data-choice-value=\{option\.value\}/)
    // Donders (2026-11-10): F, the first of its responseButtons, answers only the choice block; the simple block
    // comes first in the trial list and takes J, Space and Enter. The script therefore waits for the simple
    // stimulus (the filled circle) and presses J. A restyle of the circle must change the script's selector with it.
    const donders = runner("donders_response_types.tsx")
    assert.match(donders, /if \(current\.condition === "choice"\) \{\s+if \(key === "f"\) response = "left"/)
    assert.match(donders, /\} else if \(\["j", "space", "enter"\]\.includes\(key\)\) \{\s+response = "go"/)
    // v0.25.0: the plan lives in dondersLogic.ts; the simple block still comes first, its practice round
    // (simple circles too, answered with J) included
    assert.match(fs.readFileSync(path.join(TASKS, "dondersLogic.ts"), "utf8"), /for \(const condition of \["simple", "go_nogo", "choice"\] as const\)/)
    assert.match(donders, /if \(current\.condition === "simple"\) \{\s+return <><div className="h-28 w-28 rounded-full bg-primary /)
    assert.match(SCRIPT, /^ {4}"donders_response_types": \{"ready": "div\.h-28\.w-28\.rounded-full\.bg-primary", "signal": "gone", "key": "j"\},\r?$/m)
})

// v0.23 (Batch 8, W2 T3): the four runners whose F/J answer an even/odd digit task behind a timed phase. The script
// drives each to its digits and judges F by the "even" field taking the answer; these pins keep its selectors, the
// signal attributes and "F = even" in step with the runners (a renamed attribute must change the script with it).
test("keypress smoke: the four digit-task runners keep the selectors and signals the script drives them by", () => {
    const runner = (file: string) => fs.readFileSync(path.join(TASKS, file), "utf8")
    const entry = (task: string) => {
        const match = new RegExp(`^ {4}"${task}": \\{\\r?\\n([\\s\\S]*?)^ {4}\\},\\r?$`, "m").exec(SCRIPT)
        assert.ok(match, `${task} not SCRIPTED`)
        assert.match(match[1], /"key": "f",/, `${task} presses F`)
        return match[1]
    }

    const truth = runner("truth_effect.tsx")
    const te = entry("truth_effect")
    assert.match(te, /"drive": \[\("click", "\[data-te-practice\]"\)\]/)
    assert.match(te, /"ready": "\[data-te-digit\]"/)
    assert.match(te, /"signal": \("\[data-te-filler-answer='even'\]", "aria-pressed"\)/)
    assert.match(truth, /onClick=\{onStartPractice\} data-te-practice=""/)
    assert.match(truth, /data-te-digit=\{digit\}/)
    assert.match(truth, /aria-pressed=\{fillerAnswer === answer\}\s+onClick=\{\(\) => answerDigit\(answer\)\}\s+data-te-filler-answer=\{answer\}/)
    assert.match(truth, /answerDigit\(key === "f" \? "even" : "odd"\)/)
    // the practice reaches the filler: one sentence, then its digits
    assert.match(truth, /if \(practice\) return part === "filler" \? TE_STRUCTURE\.PRACTICE_DIGITS : 1/)

    const scene = runner("schema_scene_memory.tsx")
    const scm = entry("schema_scene_memory")
    assert.match(scm, /"drive": \[\("click", "\[data-scm-confirm\]"\), \("click", "\[data-scm-show-room\]"\)\]/)
    assert.match(scm, /"ready": "\[data-scm-digit\]"/)
    assert.match(scm, /"signal": \("\[data-scm-parity='even'\]", "class"\)/)
    for (const marker of ['onClick={onConfirmSize} data-scm-confirm=""', 'onClick={onShowRoom} data-scm-show-room=""', "data-scm-digit={digit}"]) assert.ok(scene.includes(marker), marker)
    // the chosen parity button changes its class; F is the left button, the left one is "even"
    assert.match(scene, /\{answerButton\("left", <span>even<\/span>, true, \{ "data-scm-button": "left", "data-scm-parity": "even" \}, parityChoice === "even"\)\}/)
    assert.match(scene, /chosen && "border-primary bg-primary\/10 ring-2 ring-primary"/)
    const sceneLogic = runner("schemaSceneLogic.ts")
    assert.match(sceneLogic, /return side === "left" \? "even" : "odd"/)
    assert.match(sceneLogic, /return field === 0 \? "left" : field === 1 \? "right" : null/)

    const rif = runner("retrieval_induced_forgetting.tsx")
    const rifEntry = entry("retrieval_induced_forgetting")
    for (const button of ["try", "startSamples", "startStudy", "startInterim", "startDigits"]) {
        assert.ok(rifEntry.includes(`[data-rif-button='${button}']`), `script: ${button}`)
        assert.ok(rif.includes(button === "try" ? 'data-rif-button="try"' : `data: "${button}"`), `runner: ${button}`)
    }
    assert.match(rif, /data-rif-button=\{button\.data\}/)
    assert.match(rifEntry, /"submit", "\[data-rif-quiz='practice'\]\[data-rif-quiz-stage='cue'\]", "Enter"/)
    assert.match(rifEntry, /"submit", "\[data-rif-quiz='interim'\]\[data-rif-quiz-stage='cue'\]", "Enter"/)
    assert.match(rif, /data-rif-quiz=\{quizView\.kind\} data-rif-quiz-stage=\{quizView\.stage\}/)
    // an empty Enter ends a question as "no answer"
    assert.match(rif, /emptySubmit: "end",/)
    assert.match(rifEntry, /"ready": "\[data-rif-digit\]"/)
    assert.match(rifEntry, /"signal": \("\[data-rif-parity='even'\]", "data-response-field-highlighted"\)/)
    assert.match(rif, /const FIELD_KEYS: ReadonlyArray<readonly string\[\]> = \[\["f"\], \["j"\]\]\r?\nconst PARITY_OF_FIELD: readonly RifParity\[\] = \["even", "odd"\]/)
    assert.match(rif, /<ResponseField \{\.\.\.fields\.fieldProps\(0\)\} label=\{<span>even<\/span>\} [^\n]*highlighted=\{digitChoice === "even"\} data-rif-parity="even" \/>/)
    assert.match(runner("ResponseField.tsx"), /data-response-field-highlighted=\{highlighted \? "true" : undefined\}/)

    const words = runner("emotional_word_memory.tsx")
    const ewm = entry("emotional_word_memory")
    assert.match(ewm, /"drive": \[\("click", "\[data-ewm-start\]"\), \("click", "\[data-ewm-start-list\]", 40000\)\]/)
    assert.match(ewm, /"ready": "\[data-ewm-digit\]"/)
    assert.match(ewm, /"signal": \("\[data-ewm-parity='even'\]", "data-ewm-parity-chosen"\)/)
    for (const marker of ['onClick={onStartPractice} data-ewm-start=""', 'onClick={onStartList} data-ewm-start-list=""', "data-ewm-digit={digit}", 'data-ewm-parity-chosen={parityChoice === parity ? "true" : undefined}']) assert.ok(words.includes(marker), marker)
    const wordsLogic = runner("emotionalWordMemoryLogic.ts")
    assert.match(wordsLogic, /return side === "left" \? "even" : "odd"/)
    assert.match(wordsLogic, /const SIDE_KEYS: ReadonlyArray<readonly string\[\]> = \[\["f"\], \["j"\]\]/)
})

// the derived runner list (brief X2: 63 runners with response keys; v0.23: all
// 63 gated, none known undriven): python keypress_smoke.py --list needs only
// the standard library; skipped without a Python 3 on the PATH
test("keypress smoke: --list derives 63 runners with response keys, all 63 gated (skipped without Python 3)", (t) => {
    const command = ["python3", "python"].find((candidate) => spawnSync(candidate, ["-c", "import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)"]).status === 0)
    if (!command) {
        t.skip("no Python 3 on the PATH")
        return
    }
    const run = spawnSync(command, [path.join(ROOT, "scripts", "sweep", "keypress_smoke.py"), "--list"], {
        cwd: ROOT,
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", PYTHONIOENCODING: "utf-8" }
    })
    assert.equal(run.status, 0, run.stderr)
    const counts = /^(\d+) runners with response keys \((\d+) gated, (\d+) known undriven\)\r?$/m.exec(run.stdout)
    assert.ok(counts, run.stdout.slice(-400))
    assert.deepEqual(counts.slice(1).map(Number), [63, 63 - Object.keys(dictEntries("KNOWN_UNDRIVEN")).length, Object.keys(dictEntries("KNOWN_UNDRIVEN")).length])
    assert.equal(Number(counts[3]), 0)
    // the scripted runners press their own key: Donders J (its simple block), not the F of its responseButtons
    assert.match(run.stdout, /^donders_response_types\tj\tresponseButtons\t.*\(scripted\)\r?$/m)
    for (const task of ["truth_effect", "schema_scene_memory", "retrieval_induced_forgetting", "emotional_word_memory"]) {
        assert.match(run.stdout, new RegExp(`^${task}\\tf\\t.*\\(scripted\\)\\r?$`, "m"), task)
    }
})
