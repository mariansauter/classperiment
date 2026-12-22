import assert from "node:assert/strict"
import test from "node:test"

import { extractAllRuntimeStrings, isLocaleNeutral } from "../scripts/i18n/runtimeStrings"
import { buildRuntimeCopyTemplate, renderRuntimeCopyTemplate, templateText } from "../scripts/i18n/runtimeCopyTemplate"
import { TEMPLATE_SECTIONS } from "../src/lib/tasks/runtimeCopy/coverage"
import { STATIC_RUNTIME_COPY } from "../src/lib/tasks/runtimeCopy/locales"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, B1): the English template for translators,
// src/lib/tasks/runtimeCopy/_template/en.json, written by
// scripts/i18n/runtimeCopyTemplate.ts. Regenerating it must change nothing
// (an English text changed without regenerating fails here), and it must
// list every German key and every string the extractor finds.

const template = buildRuntimeCopyTemplate()

test("the English template regenerates byte for byte", () => {
    const { existing, text } = templateText()
    assert.notEqual(existing, null, "the template exists")
    assert.ok(existing === text, "the template is stale: run npx tsx scripts/i18n/runtimeCopyTemplate.ts, then node scripts/i18n/generateRuntimeCopyIndex.cjs")
    assert.equal(renderRuntimeCopyTemplate(buildRuntimeCopyTemplate()), renderRuntimeCopyTemplate(template), "deterministic")
})

test("the template is a superset of every German key, in its section, with the German text as the reference", () => {
    const german = STATIC_RUNTIME_COPY.de
    assert.deepEqual(Object.keys(template.tasks), Object.keys(taskDefinitions).sort())
    for (const section of TEMPLATE_SECTIONS) {
        for (const [key, value] of [...Object.entries(german.shared[section].exact ?? {}), ...Object.entries(german.shared[section].substring ?? {})]) {
            assert.ok(Object.prototype.hasOwnProperty.call(template._shared[section], key), `_shared/${section}: ${JSON.stringify(key)}`)
            assert.equal(template._shared[section][key].de, value, `_shared/${section}: ${JSON.stringify(key)}`)
        }
    }
    let keys = 0
    for (const [taskName, block] of Object.entries(german.tasks)) {
        for (const section of TEMPLATE_SECTIONS) {
            for (const [key, value] of Object.entries(block[section]?.exact ?? {})) {
                keys += 1
                assert.ok(Object.prototype.hasOwnProperty.call(template.tasks[taskName][section], key), `${taskName}/${section}: ${JSON.stringify(key)}`)
                assert.equal(template.tasks[taskName][section][key].de, value)
            }
            for (const [key, value] of Object.entries(block[section]?.substring ?? {})) {
                keys += 1
                const entry = template.tasks[taskName][section][key]
                assert.ok(entry, `${taskName}/${section}: ${JSON.stringify(key)}`)
                assert.equal(entry.de, value)
                assert.ok(entry.kind.includes("substring"))
            }
        }
    }
    // 3886 pairs (inventory B) until W4 removed the 16 notice pairs (deviation (g), decision 18);
    // Batch 8 W2: module T1 added 518 (the three former code-copy tasks, the interface texts of ten
    // material modules, the card descriptions, "Board complete"; "No response" replaced), module T4
    // eight ("Accuracy:" twice, " · Comparison ", ": " in five summaries)
    // (4396 after the merge); the review fix took "Timeout" and "Timeouts" out of two blocks;
    // v0.25.0 added simon's practice reminder
    // v0.25.0 added signal_detection's practice reminder
    // v0.25.0 added rapid_visual_processing's practice reminder
    // v0.25.0 added simon's practice reminder, then those of inhibition_of_return, navon_global_local
    // and negative_priming (one each)
    // v0.25.0 added simon's practice reminder; round 25 runner b3 the practice reminders of
    // popout_search, change_detection and motion_decision
    // v0.25.0 added simon's practice reminder; runner group b4 one each (stimulus_quality, left_right)
    // and two for hearts_and_flowers (reminder, practice notice), three for donders_response_types
    // (two reminders, practice notice)
    // v0.25.0 added simon's practice reminder; runner group b5 added 8 (one reminder each for
    // mental_rotation_objects, symbol_digit_substitution and spatial_working_memory, five for
    // trail_making: the rules of the 4- and 6-circle practice boards and the reminder)
    // v0.29.0 added 6 for posner_cueing 1.2 (the central arrow's instructions: two
    // sentences, the rule at 75 % and at 50 %, two fragments around another percentage)
    // v0.35.0 took 2 away: approach_avoidance_zoom 2.0 has two mapping sentences instead of four
    assert.equal(keys, 4505, "the German task blocks hold 4505 pairs")
})

test("the template is a superset of every extracted string (locale-neutral ones aside); SummaryView strings sit in summary", () => {
    for (const extracted of extractAllRuntimeStrings()) {
        const blocks = extracted.taskName === "__shared__" ? template._shared : template.tasks[extracted.taskName]
        for (const value of extracted.staticStrings) {
            if (isLocaleNeutral(value)) continue
            assert.ok(TEMPLATE_SECTIONS.some((section) => Object.prototype.hasOwnProperty.call(blocks[section], value)), `${extracted.taskName} (${extracted.fileName}): ${JSON.stringify(value)}`)
        }
        for (const value of extracted.summaryStrings) {
            if (isLocaleNeutral(value)) continue
            const entry = blocks.summary[value]
            assert.ok(entry, `${extracted.taskName} summary: ${JSON.stringify(value)}`)
            assert.ok(entry.kind.includes("summary"))
            assert.equal(entry.extracted, true)
        }
        if (extracted.taskName !== "__shared__") assert.equal(template.tasks[extracted.taskName].file, extracted.fileName)
    }
})

test("entry kinds: fragments, digits, attributes; keys the extractor does not see are marked", () => {
    const flanker = template.tasks.flanker.instructions
    assert.deepEqual(flanker["Your task is to identify the direction of the "].kind, ["fragment"])
    assert.ok(template.tasks.visual_search_2afc.instructions["The task starts with a short practice block of 6 trials."].kind.includes("has-digits"))
    const attributes = Object.values(template.tasks).flatMap((task) => TEMPLATE_SECTIONS.flatMap((section) => Object.values(task[section]))).filter((entry) => entry.kind.includes("attribute"))
    assert.ok(attributes.length > 0, "attribute strings are marked")
    // assembled at runtime from the practice settings: only the dictionary knows it
    const practice = template.tasks.visual_search_2afc.instructions["The task starts with a short practice block of 6 trials."]
    assert.equal(practice.extracted, false)
    assert.equal(practice.de, "Die Aufgabe beginnt mit einem kurzen Übungsblock von 6 Durchgängen.")
})
