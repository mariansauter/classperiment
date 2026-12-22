import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import Module from "node:module"
import os from "node:os"
import path from "node:path"
import test from "node:test"

import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import { buildClonedSession } from "../src/lib/session/sessionClone"
import { getLocalizedTaskCatalogEntry, instructionsInputMode, landscapeRequiredFor, orientationBlocks, windowMinimaFor as catalogWindowMinimaFor } from "../src/lib/tasks/catalog"
import {
    clampConfigToFields,
    configOptionFor,
    SPERLING_SETTINGS_VERSION,
    SPERLING_TASK_VERSION,
    summaryTaskVersion,
    taskDefinitions,
    taskVersionForConfig,
    type TaskConfigField,
    type TaskDefinition
} from "../src/lib/tasks/taskMetadata"
import { MIN_TASK_VIEWPORT, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { acceptedTaskVersions, isCurrentTaskVersion, matchPublicationTasks } from "../src/lib/taskVersionCompat"
import { BASE_LOCALES } from "./helpers/messages"

// v0.21.0, module A: choice settings (a drop-down select with named
// options, the number stays the stored value), the room and the landscape
// request by the session's settings, and the Sperling settings variant.

type Messages = Record<string, unknown>

function readMessages(locale: "en" | "de"): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

function source(relativePath: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), relativePath), "utf8")
}

const en = readMessages("en")
const de = readMessages("de")

// --- the inventory ---------------------------------------------------------------------------

// every choice setting of the catalog, its options in the select's order (value: English name)
const CHOICE_FIELDS: Record<string, Array<[number, string]>> = {
    "location_probability.errorFeedback": [[1, "After errors"], [0, "Practice only"]],
    "location_probability.confidenceQuestion": [[1, "Ask"], [0, "Skip"]],
    "digit_span.sequencesPerLength": [[2, "Two per length"], [1, "One per length (older)"]],
    "digit_span.forwardBlock": [[1, "Included"], [0, "Left out"]],
    "digit_span.backwardBlock": [[1, "Included"], [0, "Left out"]],
    "digit_span.directionOrder": [[0, "Balanced"], [1, "Forward first"], [2, "Backward first"]],
    "serial_position.fillerTask": [[0, "None"], [1, "Every student"], [2, "Half of the class"]],
    "sperling_partial_report.rowLength": [[4, "3 × 4 field"], [3, "3 × 3 field"]],
    "line_bisection.marking": [[1, "Movable marker"], [0, "First tap counts"]],
    "cancellation_task.fieldFormat": [[0, "Tall field"], [1, "Wide field"]],
    "cancellation_task.stimulusSet": [[0, "Targets open at the top"], [1, "Targets closed"]],
    // v0.25.0: the circles of trail_making's practice board (trailMakingLogic.ts)
    "trail_making.practiceTrials": [[0, "No practice board"], [4, "Four circles"], [6, "Six circles"], [8, "Eight circles"]],
    // v0.29.0: Posner cueing 1.2's cue type (the flash, the default, and the central arrow)
    "posner_cueing.cueType": [[0, "Peripheral (flash)"], [1, "Central (arrow)"]]
}

function choiceFields(): Array<{ taskName: string; field: TaskConfigField }> {
    return Object.entries(taskDefinitions).flatMap(([taskName, definition]) => definition.configFields.filter((field) => field.options).map((field) => ({ taskName, field })))
}

test("the choice settings: exactly the inventory, options within the bounds, the default among them", () => {
    const found = choiceFields()
    assert.deepEqual(found.map(({ taskName, field }) => `${taskName}.${field.key}`).sort(), Object.keys(CHOICE_FIELDS).sort())
    for (const { taskName, field } of found) {
        const id = `${taskName}.${field.key}`
        assert.deepEqual(field.options!.map((option) => [option.value, option.label]), CHOICE_FIELDS[id], id)
        const values = field.options!.map((option) => option.value)
        assert.equal(new Set(values).size, values.length, id)
        for (const value of values) {
            assert.ok(Number.isInteger(value) && value >= field.min && value <= field.max, `${id} ${value}`)
        }
        // the old stepper's whole range is named: the server clamp's bounds keep their meaning
        assert.equal(Math.min(...values), field.min, id)
        assert.equal(Math.max(...values), field.max, id)
        const defaultValue = (taskDefinitions[taskName].defaultConfig as Record<string, number>)[field.key]
        assert.ok(values.includes(defaultValue), id)
        // the message keys of the options
        for (const option of field.options!) {
            assert.equal(option.labelKey, `tasks.meta.${taskName}.configFields.${field.key}.options.${option.value}`)
        }
    }
})

test("option names: short, lecturer register, no numbers (the Sperling field sizes are the brief's own names)", () => {
    for (const { taskName, field } of choiceFields()) {
        for (const option of field.options!) {
            assert.ok(option.label.length <= 24, option.label)
            if (`${taskName}.${field.key}` !== "sperling_partial_report.rowLength") assert.doesNotMatch(option.label, /\d/, option.label)
            assert.doesNotMatch(option.label, /!/, option.label)
            const german = String(lookup(de, option.labelKey!))
            assert.ok(german.length > 0 && german.length <= 24, german)
            assert.doesNotMatch(german, /!/, german)
        }
        // the descriptions name the options instead of "0 = / 1 ="
        assert.doesNotMatch(String(field.description), /\b\d = /, `${taskName}.${field.key}`)
        assert.doesNotMatch(String(lookup(de, field.descriptionKey!)), /\b\d = /, `${taskName}.${field.key}`)
    }
    // the scientific sentence and the citations stay
    assert.match(String(taskDefinitions.serial_position.configFields.find((field) => field.key === "fillerTask")?.description), /Glanzer & Cunitz, 1966/)
    assert.match(String(taskDefinitions.cancellation_task.configFields.find((field) => field.key === "stimulusSet")?.description), /Broken Hearts test of the Oxford Cognitive Screen/)
    assert.match(String(lookup(de, "tasks.meta.cancellation_task.configFields.stimulusSet.description")), /Broken-Hearts-Test des Oxford Cognitive Screen/)
})

test("no task's defaults changed, and the defaults pass the clamp unchanged", () => {
    assert.deepEqual(taskDefinitions.location_probability.defaultConfig, { trainingBlocks: 4, testBlocks: 2, richPer24: 12, itemsPerQuadrant: 3, lOffset: 3, timeoutMs: 4000, practiceTrials: 8, errorFeedback: 1, confidenceQuestion: 1 })
    assert.deepEqual(taskDefinitions.digit_span.defaultConfig, { sequencesPerLength: 2, forwardBlock: 1, backwardBlock: 1, forwardMaxLength: 9, backwardMaxLength: 8, responseTimeoutMs: 15000, directionOrder: 0, maxSpan: 7 })
    assert.deepEqual(taskDefinitions.serial_position.defaultConfig, { lists: 2, recallSeconds: 60, fillerTask: 0 })
    assert.deepEqual(taskDefinitions.sperling_partial_report.defaultConfig, { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
    assert.deepEqual(taskDefinitions.line_bisection.defaultConfig, { marking: 1 })
    assert.deepEqual(taskDefinitions.cancellation_task.defaultConfig, { fieldFormat: 0, stimulusSet: 0 })
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const defaults = definition.defaultConfig as Record<string, unknown>
        const effective = clampConfigToFields(definition, definition.validateConfig({ ...defaults }))
        for (const field of definition.configFields) {
            assert.equal(effective[field.key], defaults[field.key], `${taskName}.${field.key}`)
        }
    }
})

// --- the server clamp and the clone --------------------------------------------------------------

test("the clamp snaps a choice setting to the nearest option (the larger on a tie); steppers keep their rule", () => {
    const definition = {
        configFields: [
            { key: "choice", label: "Choice", min: 0, max: 10, step: 1, options: [{ value: 0, label: "Off" }, { value: 5, label: "Half" }, { value: 10, label: "Full" }] },
            { key: "count", label: "Count", min: 0, max: 10, step: 1 }
        ] satisfies TaskConfigField[]
    }
    assert.deepEqual(clampConfigToFields(definition, { choice: 7, count: 7 }), { choice: 5, count: 7 })
    assert.deepEqual(clampConfigToFields(definition, { choice: 7.5, count: 7.4 }), { choice: 10, count: 7 })
    assert.deepEqual(clampConfigToFields(definition, { choice: 2, count: 2 }), { choice: 0, count: 2 })
    // out of bounds first, then the option
    assert.deepEqual(clampConfigToFields(definition, { choice: 99, count: 99 }), { choice: 10, count: 10 })
    assert.deepEqual(clampConfigToFields(definition, { choice: -Infinity, count: Infinity }), { choice: 0, count: 0 })
    // not a number: left to validateConfig, as before
    assert.deepEqual(clampConfigToFields(definition, { choice: "x" }), { choice: "x" })

    // the real fields: a crafted value between the options
    const filler = taskDefinitions.serial_position
    assert.equal(clampConfigToFields(filler, { lists: 2, recallSeconds: 60, fillerTask: 1.4 }).fillerTask, 1)
    assert.equal(clampConfigToFields(taskDefinitions.sperling_partial_report, { fieldMs: 50, answerSeconds: 8, rowLength: 3.5 }).rowLength, 4)

    // the option shown for a stored value follows the same snap
    const marking = taskDefinitions.line_bisection.configFields[0]
    assert.equal(configOptionFor(marking, 1)?.label, "Movable marker")
    assert.equal(configOptionFor(marking, "0")?.label, "First tap counts")
    assert.equal(configOptionFor(marking, 0.6)?.value, 1)
    assert.equal(configOptionFor({ options: undefined }, 1), undefined)
})

test("a clone takes the snapped value (sessionClone follows the clamp)", () => {
    const resolver = () => ({
        taskVersion: "1.0",
        validateConfig: (config: unknown) => ({ ...(config as Record<string, unknown>) }),
        configFields: [{ key: "mode", label: "Mode", min: 0, max: 2, step: 1, options: [{ value: 0, label: "A" }, { value: 2, label: "C" }] }]
    })
    assert.deepEqual(buildClonedSession({ taskName: "x", config: { mode: 1.2 } }, resolver)?.config, { mode: 2 })
    assert.deepEqual(buildClonedSession({ taskName: "x", config: { mode: 0.4 } }, resolver)?.config, { mode: 0 })
})

// --- the messages ------------------------------------------------------------------------------

test("the generator writes the option names in both languages (a dry run equals the committed files)", () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "p21a-gen-"))
    try {
        const script = [
            "const fs = require('node:fs'); const path = require('node:path');",
            "const out = process.argv[1]; const write = fs.writeFileSync;",
            "fs.writeFileSync = (file, data, enc) => write(path.join(out, path.basename(String(file))), data, enc);",
            "require(path.resolve('scripts/updateTaskMessages.cjs'));"
        ].join(" ")
        const run = spawnSync(process.execPath, ["-e", script, out], { cwd: process.cwd(), encoding: "utf8" })
        assert.equal(run.status, 0, run.stderr)
        const generated = {
            en: JSON.parse(fs.readFileSync(path.join(out, "en.json"), "utf8")) as Messages,
            de: JSON.parse(fs.readFileSync(path.join(out, "de.json"), "utf8")) as Messages
        }
        for (const { taskName, field } of choiceFields()) {
            for (const option of field.options!) {
                const key = `tasks.meta.${taskName}.configFields.${field.key}.options.${option.value}`
                assert.equal(lookup(generated.en, key), option.label, key)
                assert.equal(typeof lookup(generated.de, key), "string", key)
                assert.notEqual(lookup(generated.de, key), option.label, key)
                // the committed files carry the same names
                assert.equal(lookup(en, key), lookup(generated.en, key), key)
                assert.equal(lookup(de, key), lookup(generated.de, key), key)
            }
            for (const locale of BASE_LOCALES) {
                const key = `tasks.meta.${taskName}.configFields.${field.key}.description`
                assert.equal(lookup(locale === "en" ? en : de, key), lookup(generated[locale], key), key)
            }
        }
        // steppers get no options key
        assert.equal(lookup(generated.en, "tasks.meta.sperling_partial_report.configFields.fieldMs.options"), undefined)
    } finally {
        fs.rmSync(out, { recursive: true, force: true })
    }
})

test("the catalog carries the localized option names", () => {
    const german = getLocalizedTaskCatalogEntry("cancellation_task", (key) => {
        const value = lookup(de, key)
        if (typeof value !== "string") throw new Error(`missing ${key}`)
        return value
    })
    const fieldFormat = german?.configFields.find((field) => field.key === "fieldFormat")
    assert.deepEqual(fieldFormat?.options?.map((option) => [option.value, option.label]), [[0, "Hohes Feld"], [1, "Breites Feld"]])
    const english = getLocalizedTaskCatalogEntry("serial_position", () => { throw new Error("no messages") })
    assert.deepEqual(english?.configFields.find((field) => field.key === "fillerTask")?.options?.map((option) => option.label), ["None", "Every student", "Half of the class"])
    assert.equal(english?.configFields.find((field) => field.key === "lists")?.options, undefined)
})

// --- the select on the create page ---------------------------------------------------------------

// ConfigChoiceField.tsx compiled here (the test compiler has no JSX setting)
// with the @/ alias resolved to src/ and .ts/.tsx transpiled on require
type ChoiceModule = {
    choiceFieldIsWide: (field: Pick<TaskConfigField, "options">) => boolean
    ConfigChoiceField: (props: { field: TaskConfigField; value: number | undefined; fallbackValue: number; unavailableValues?: readonly number[]; changed?: boolean; changedLabel?: string; onCommit: (value: number) => void }) => React.ReactElement
    choiceValueFromSelect: (field: Pick<TaskConfigField, "options">, raw: string) => number | undefined
    unavailableChoiceValues: (definition: Pick<TaskDefinition, "configFields" | "validateConfig">, config: Record<string, number>, field: Pick<TaskConfigField, "key" | "options">) => number[]
}

function loadChoiceModule(): ChoiceModule {
    const loader = Module as unknown as {
        _resolveFilename: (request: string, parent: unknown, ...rest: unknown[]) => string
        _extensions: Record<string, (module: { _compile(code: string, filename: string): void }, filename: string) => void>
    }
    const originalResolve = loader._resolveFilename
    const srcRoot = path.resolve(process.cwd(), "src")
    const transpile = (module: { _compile(code: string, filename: string): void }, filename: string) => {
        const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
        }).outputText
        module._compile(output, filename)
    }
    loader._resolveFilename = function (request: string, parent: unknown, ...rest: unknown[]) {
        const mapped = request.startsWith("@/") ? path.join(srcRoot, request.slice(2)) : request
        return originalResolve.call(this, mapped, parent, ...rest)
    }
    const hadTs = Object.prototype.hasOwnProperty.call(loader._extensions, ".ts")
    const hadTsx = Object.prototype.hasOwnProperty.call(loader._extensions, ".tsx")
    loader._extensions[".ts"] = transpile
    loader._extensions[".tsx"] = transpile
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        return require(path.join(srcRoot, "components", "instructor", "ConfigChoiceField.tsx")) as ChoiceModule
    } finally {
        loader._resolveFilename = originalResolve
        if (!hadTs) delete loader._extensions[".ts"]
        if (!hadTsx) delete loader._extensions[".tsx"]
    }
}

test("a choice setting renders a select with its options and stores the option's number", () => {
    const { ConfigChoiceField, choiceValueFromSelect, choiceFieldIsWide } = loadChoiceModule()
    const field = taskDefinitions.serial_position.configFields.find((item) => item.key === "fillerTask")!
    const html = renderToStaticMarkup(React.createElement(ConfigChoiceField, { field, value: 2, fallbackValue: 0, onCommit: () => undefined }))
    assert.match(html, /<select[^>]*id="fillerTask"/)
    assert.match(html, /<label[^>]*for="fillerTask"/)
    // the cell's full width; 40 px high from lg, 44 px below it (v0.28.0)
    assert.match(html, /<select[^>]*class="[^"]*\bw-full\b/)
    assert.match(html, /<select[^>]*class="[^"]*\bh-11\b[^"]*\blg:h-10\b/)
    assert.doesNotMatch(html, /<select[^>]*class="[^"]*\bh-9\b/)
    // a value that is the default has no blue box and no "changed" for screen readers
    assert.doesNotMatch(html, /data-setting-changed|border-primary/)
    const changedHtml = renderToStaticMarkup(React.createElement(ConfigChoiceField, { field, value: 2, fallbackValue: 0, changed: true, changedLabel: "changed", onCommit: () => undefined }))
    assert.match(changedHtml, /^<div class="[^"]*" title="[^"]*" data-config-choice="fillerTask" data-setting-changed=""/)
    assert.match(changedHtml, /<select[^>]*class="[^"]*\bborder-primary\b/)
    assert.match(changedHtml, /<span class="sr-only"> \(changed\)<\/span>/)
    const options = [...html.matchAll(/<option value="(\d+)"( selected="")?>([^<]*)<\/option>/g)].map((match) => [match[1], Boolean(match[2]), match[3]])
    assert.deepEqual(options, [["0", false, "None"], ["1", false, "Every student"], ["2", true, "Half of the class"]])
    // the description: tooltip and screen-reader text, as on the steppers
    assert.match(html, /title="30 s of counting backwards/)
    assert.match(html, /<span class="sr-only"> — 30 s of counting backwards/)
    // no value stored yet: the default's option
    const fallback = renderToStaticMarkup(React.createElement(ConfigChoiceField, { field, value: undefined, fallbackValue: 0, onCommit: () => undefined }))
    assert.match(fallback, /<option value="0" selected="">None<\/option>/)
    // the select's string becomes the stored number
    assert.equal(choiceValueFromSelect(field, "1"), 1)
    assert.equal(typeof choiceValueFromSelect(field, "2"), "number")
    assert.equal(choiceValueFromSelect(field, "garbage"), 0)
    // a long option name takes two columns of the settings grid (one under 360 px)
    assert.equal(choiceFieldIsWide(field), true)
    assert.match(html, /^<div class="[^"]*\bcol-span-2 max-\[359px\]:col-span-1\b/)
    const fieldFormat = taskDefinitions.cancellation_task.configFields.find((item) => item.key === "fieldFormat")!
    assert.equal(choiceFieldIsWide(fieldFormat), false)
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(ConfigChoiceField, { field: fieldFormat, value: 0, fallbackValue: 0, onCommit: () => undefined })), /col-span-2/)
})

test("an option that would not stick with the rest of the form is disabled: digit span keeps one direction", () => {
    const { ConfigChoiceField, unavailableChoiceValues } = loadChoiceModule()
    const digitSpan = taskDefinitions.digit_span
    const forward = digitSpan.configFields.find((item) => item.key === "forwardBlock")!
    const backward = digitSpan.configFields.find((item) => item.key === "backwardBlock")!
    const form = { ...(digitSpan.defaultConfig as Record<string, number>) }
    // both directions included: either may be left out
    assert.deepEqual(unavailableChoiceValues(digitSpan, form, forward), [])
    assert.deepEqual(unavailableChoiceValues(digitSpan, form, backward), [])
    // backward left out: forward cannot be left out as well (the validator would turn both back to included)
    const backwardOut = { ...form, backwardBlock: 0 }
    assert.deepEqual(unavailableChoiceValues(digitSpan, backwardOut, forward), [0])
    assert.deepEqual(unavailableChoiceValues(digitSpan, backwardOut, backward), [])
    const forwardOut = { ...form, forwardBlock: 0 }
    assert.deepEqual(unavailableChoiceValues(digitSpan, forwardOut, backward), [0])
    // the select shows it disabled, the current option never
    const html = renderToStaticMarkup(React.createElement(ConfigChoiceField, { field: forward, value: 1, fallbackValue: 1, unavailableValues: unavailableChoiceValues(digitSpan, backwardOut, forward), onCommit: () => undefined }))
    assert.match(html, /<option value="0" disabled="">Left out<\/option>/)
    assert.match(html, /<option value="1" selected="">Included<\/option>/)
    const current = renderToStaticMarkup(React.createElement(ConfigChoiceField, { field: forward, value: 0, fallbackValue: 1, unavailableValues: [0], onCommit: () => undefined }))
    assert.match(current, /<option value="0" selected="">Left out<\/option>/)
    // every other choice setting of the catalog offers all its options at the defaults
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        for (const field of definition.configFields.filter((item) => item.options)) {
            assert.deepEqual(unavailableChoiceValues(definition, { ...(definition.defaultConfig as Record<string, number>) }, field), [], `${taskName}.${field.key}`)
        }
    }
})

test("the create page: choice settings as the select, quantities as the stepper; no step for a select", () => {
    const page = source("src/app/_screens/instructor-page.tsx")
    assert.match(page, /function TaskSettingsField\(/)
    assert.match(page, /if \(field\.options && field\.options\.length > 0\) \{\s*return <ConfigChoiceField [^>]*onCommit=\{\(nextValue\) => onCommit\(nextValue, true\)\} \/>/)
    assert.match(page, /<TaskSettingsField\s/)
    assert.doesNotMatch(page, /<ConfigStepperField\s+key=/)
    assert.match(page, /canDecrease=\{field\.options \? undefined : canStepDown\(activeTaskDef, formConfig, field\.key\)\}/)
    assert.match(page, /unavailableValues=\{field\.options \? unavailableChoiceValues\(activeTaskDef, formConfig, field\) : undefined\}/)
})

// --- the room and the landscape request by the settings --------------------------------------------

test("windowMinimaFor by the settings: line bisection's marking, cancellation's wide field, a task without resolvers", () => {
    const lineBisection = taskDefinitions.line_bisection
    assert.deepEqual(windowMinimaFor(lineBisection, { marking: 1 }), [{ width: 336, height: 440 }])
    assert.deepEqual(windowMinimaFor(lineBisection, { marking: 0 }), [{ width: 336, height: 390 }])
    // the default config is the movable marker; no config keeps the fixed area
    assert.deepEqual(windowMinimaFor(lineBisection, {}), [{ width: 336, height: 440 }])
    assert.deepEqual(windowMinimaFor(lineBisection), [{ width: 336, height: 390 }])

    const cancellation = taskDefinitions.cancellation_task
    // the wide field: 480 x 338 upright or 632 x 288 beside its controls, with 16 x 6 of page margin
    assert.deepEqual(windowMinimaFor(cancellation, { fieldFormat: 1, stimulusSet: 0 }), [{ width: 496, height: 344 }, { width: 648, height: 294 }])
    // the tall field keeps the runner's own check alone (no minStage on purpose)
    assert.deepEqual(windowMinimaFor(cancellation, { fieldFormat: 0, stimulusSet: 0 }), [MIN_TASK_VIEWPORT])
    assert.deepEqual(windowMinimaFor(cancellation), [MIN_TASK_VIEWPORT])
    assert.deepEqual(windowMinimumFor(cancellation, { fieldFormat: 1 }), { width: 496, height: 344 })

    // a task without resolvers: the config changes nothing
    for (const taskName of ["font_size_jol", "sperling_partial_report", "stroop_short"]) {
        const definition = taskDefinitions[taskName]
        assert.deepEqual(windowMinimaFor(definition, definition.defaultConfig), windowMinimaFor(definition), taskName)
    }
    assert.deepEqual(windowMinimaFor(taskDefinitions.sperling_partial_report, { rowLength: 3 }), [{ width: 300, height: 430 }, { width: 606, height: 240 }])
    // the catalog exposes the same resolver
    assert.equal(catalogWindowMinimaFor, windowMinimaFor)
})

test("landscapeRequiredFor: the wide cancellation field on touch devices; other tasks keep landscapeRequired", () => {
    const cancellation = taskDefinitions.cancellation_task
    assert.equal(landscapeRequiredFor(cancellation, { fieldFormat: 1, stimulusSet: 1 }), true)
    assert.equal(landscapeRequiredFor(cancellation, { fieldFormat: 0, stimulusSet: 1 }), false)
    assert.equal(landscapeRequiredFor(cancellation, {}), false)
    assert.equal(landscapeRequiredFor(cancellation), false)
    // the platform's rotate cover keeps the runner mounted (a field on screen ends through the stage guard)
    assert.equal(cancellation.keepMountedWhenRotated, true)
    assert.equal(cancellation.landscapeRequired, false)
    const landscapeTask = Object.values(taskDefinitions).find((definition) => definition.landscapeRequired && !definition.landscapeRequiredFor)!
    assert.equal(landscapeRequiredFor(landscapeTask, landscapeTask.defaultConfig), true)
    const portraitTask = taskDefinitions.line_bisection
    assert.equal(landscapeRequiredFor(portraitTask, { marking: 0 }), false)
    assert.equal(landscapeRequiredFor(undefined, {}), false)
    // a localized catalog entry works the same way
    const entry = getLocalizedTaskCatalogEntry("cancellation_task", () => { throw new Error("no messages") })
    assert.equal(landscapeRequiredFor(entry, { fieldFormat: 1 }), true)
})

test("the rotate request by the settings: Field Format 1 vs 0 on a touch phone, upright and turned", () => {
    const cancellation = taskDefinitions.cancellation_task
    const wide = { ...(cancellation.defaultConfig as Record<string, number>), fieldFormat: 1 }
    const tall = { ...(cancellation.defaultConfig as Record<string, number>), fieldFormat: 0 }
    const phoneUpright = { isTouchDevice: true, isLandscape: false }
    const phoneTurned = { isTouchDevice: true, isLandscape: true }
    const laptop = { isTouchDevice: false, isLandscape: true }
    const laptopNarrow = { isTouchDevice: false, isLandscape: false }
    // the task page's rotate cover and the /try overlay
    assert.equal(orientationBlocks(cancellation, wide, phoneUpright), true)
    assert.equal(orientationBlocks(cancellation, tall, phoneUpright), false)
    assert.equal(orientationBlocks(cancellation, wide, phoneTurned), false)
    assert.equal(orientationBlocks(cancellation, wide, laptopNarrow), false)
    // /try without a config: the defaults (the tall field)
    assert.equal(orientationBlocks(cancellation, undefined, phoneUpright), false)
    // the instructions page's input line and its landscape note
    assert.equal(instructionsInputMode(cancellation, wide, phoneUpright), "rotate")
    assert.equal(instructionsInputMode(cancellation, tall, phoneUpright), "taskUi")
    assert.equal(instructionsInputMode(cancellation, wide, phoneTurned), "taskUi")
    assert.equal(instructionsInputMode(cancellation, wide, laptop), "keyboard")
    assert.equal(landscapeRequiredFor(cancellation, wide), true)
    assert.equal(landscapeRequiredFor(cancellation, tall), false)
    // a task with a fixed landscape request and a shared pad keep their lines
    const landscapeTask = Object.values(taskDefinitions).find((definition) => definition.landscapeRequired && !definition.landscapeRequiredFor)!
    assert.equal(orientationBlocks(landscapeTask, landscapeTask.defaultConfig, phoneUpright), true)
    assert.equal(instructionsInputMode(landscapeTask, landscapeTask.defaultConfig, phoneUpright), "rotate")
    const sharedPad = Object.values(taskDefinitions).find((definition) => definition.mobileInputMode === "shared_pad")!
    assert.equal(instructionsInputMode(sharedPad, sharedPad.defaultConfig, phoneTurned), "sharedPad")
    // the localized catalog entry the pages hold works the same way
    const entry = getLocalizedTaskCatalogEntry("cancellation_task", () => { throw new Error("no messages") })!
    assert.equal(orientationBlocks(entry, wide, phoneUpright), true)
    assert.equal(instructionsInputMode(entry, tall, phoneUpright), "taskUi")
})

test("the pages use the helpers with the session's or the preview's config: task page, /try overlay, instructions hint", () => {
    const taskPage = source("src/app/_screens/task-page.tsx")
    assert.match(taskPage, /const rotateBlocks = orientationBlocks\(activeDefinition, activeConfig\?\.config, \{ isTouchDevice, isLandscape \}\)/)
    assert.match(taskPage, /const runnerCovered = keepMountedWhenRotated && rotateBlocks\r?\n/)
    assert.match(taskPage, /const shouldBlockForOrientation = shouldRenderRunner && rotateBlocks\r?\n/)
    assert.match(taskPage, /windowMinimaFor\(activeTaskName \? getTaskDefinition\(activeTaskName\) : null, JSON\.parse\(roomConfigSignature\) \?\? undefined\)/)
    // the space hint never takes a covered runner down when the phone turns before the resize event
    assert.match(taskPage, /const shouldBlockForSpace = shouldRenderRunner && !shouldBlockForOrientation && spaceGate && isWindowTooSmall\(roomMinimum\)/)
    assert.match(taskPage, /orientationQuery\.addEventListener\("change", release\)/)

    const tryPage = source("src/app/_screens/try-task-page.tsx")
    assert.match(tryPage, /const rotateBlocks = orientationBlocks\(taskEntry, config \?\? undefined, \{ isTouchDevice, isLandscape \}\)/)
    assert.match(tryPage, /const shouldBlockForOrientation = stage === "running" && rotateBlocks\r?\n/)
    assert.match(tryPage, /windowMinimaFor\(getTaskDefinition\(taskName\), JSON\.parse\(roomConfigSignature\) \?\? undefined\)/)
    assert.match(tryPage, /const shouldBlockForSpace = stage === "running" && !shouldBlockForOrientation && spaceGate && isWindowTooSmall\(roomMinimum\)/)

    const instructions = source("src/app/_screens/instructions-page.tsx")
    assert.match(instructions, /const needsLandscape = landscapeRequiredFor\(taskEntry, activeConfig\.config\)/)
    assert.match(instructions, /const inputMode = instructionsInputMode\(taskEntry, activeConfig\.config, \{ isTouchDevice, isLandscape \}\)/)
    assert.match(instructions, /\{needsLandscape && \(/)

    for (const page of [taskPage, tryPage, instructions]) assert.doesNotMatch(page.replace(/\r\n/g, "\n"), /\.landscapeRequired\b(?!For)/)
})

test("the runners share the platform's area: no own orientation request in the cancellation task", () => {
    const cancellation = source("src/lib/tasks/cancellation_task.tsx")
    assert.match(cancellation, /const stageMinimum = cancellationStage\(config\)/)
    assert.doesNotMatch(cancellation, /data-ct-room="landscape"/)
    assert.doesNotMatch(cancellation, /portraitWindow/)
    // what the platform cannot do stays: the sentence with the skip before every field
    assert.match(cancellation, /data-ct-room="">The whole search field must be visible\. Enlarge the window or turn your device\./)
    const lineBisection = source("src/lib/tasks/line_bisection.tsx")
    assert.match(lineBisection, /const stageMinimum = lineBisectionStage\(config\)/)
    assert.doesNotMatch(lineBisection, /adjustable \? LB_STAGE_MARKER : LB_STAGE/)
})

// --- the Sperling settings variant -------------------------------------------------------------------

test("Sperling: the defaults run 1.0, every other setting the variant 1.0-set, never pooled, not published", () => {
    const definition = taskDefinitions.sperling_partial_report
    assert.equal(SPERLING_TASK_VERSION, "1.0")
    assert.equal(SPERLING_SETTINGS_VERSION, "1.0-set")
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(taskVersionForConfig(definition, {}), "1.0")
    assert.equal(taskVersionForConfig(definition, { fieldMs: 50, answerSeconds: 8, rowLength: 4 }), "1.0")
    for (const config of [{ fieldMs: 100 }, { answerSeconds: 12 }, { answerSeconds: 16 }, { rowLength: 3 }, { fieldMs: 200, answerSeconds: 16, rowLength: 3 }]) {
        assert.equal(taskVersionForConfig(definition, config), "1.0-set", JSON.stringify(config))
    }
    // a value between the choices is snapped first (fieldMs 60 -> 50)
    assert.equal(taskVersionForConfig(definition, { fieldMs: 60 }), "1.0")
    assert.deepEqual([...acceptedTaskVersions("sperling_partial_report")], ["1.0", "1.0-set"])
    // the publish route answers variant_not_ranked: accepted, but not the current version
    assert.equal(isCurrentTaskVersion("sperling_partial_report", "1.0-set"), false)
    assert.equal(isCurrentTaskVersion("sperling_partial_report", "1.0"), true)
    // the compare page and COIL keep the two apart
    assert.equal(matchPublicationTasks({ taskName: "sperling_partial_report", taskVersion: "1.0" }, { taskName: "sperling_partial_report", taskVersion: "1.0-set" }), "differentVersions")
    // a clone of a 3 x 3 session runs the variant, a clone of the standard the standard
    assert.equal(buildClonedSession({ taskName: "sperling_partial_report", config: { fieldMs: 50, answerSeconds: 8, rowLength: 3 } })?.taskVersion, "1.0-set")
    assert.equal(buildClonedSession({ taskName: "sperling_partial_report", config: { fieldMs: 50, answerSeconds: 8, rowLength: 4 } })?.taskVersion, "1.0")
    // the duration model and the defaults are unaffected
    assert.deepEqual(definition.defaultConfig, { fieldMs: 50, answerSeconds: 8, rowLength: 4 })
})

test("the summary's version: a session created before the variant keeps its own, a variant session the variant", () => {
    const sperling = taskDefinitions.sperling_partial_report
    // created with v0.20.9 settings (stored 1.0) and running on: labelled 1.0, as the server stores it
    assert.equal(summaryTaskVersion(sperling, { fieldMs: 50, answerSeconds: 12, rowLength: 3 }, "1.0"), "1.0")
    assert.equal(summaryTaskVersion(sperling, { fieldMs: 50, answerSeconds: 12, rowLength: 3 }, "1.0-set"), "1.0-set")
    assert.equal(summaryTaskVersion(sperling, { rowLength: 4 }, "1.0"), "1.0")
    // a variant session with standard settings (not created that way) keeps the computed one, so the server refuses it as before
    assert.equal(summaryTaskVersion(sperling, { rowLength: 4 }, "1.0-set"), "1.0")
    // without a session: the version of the settings
    assert.equal(summaryTaskVersion(sperling, { rowLength: 3 }), "1.0-set")
    // a session of an earlier version than the standard is not relabelled (digit span 1.0 sessions keep their protocol's version)
    const digitSpan = taskDefinitions.digit_span
    assert.equal(summaryTaskVersion(digitSpan, digitSpan.defaultConfig, "1.0"), taskVersionForConfig(digitSpan, digitSpan.defaultConfig))
    // a task without versionFor: its version
    assert.equal(summaryTaskVersion(taskDefinitions.stroop_short, {}, "0.9"), taskDefinitions.stroop_short.taskVersion)
})
