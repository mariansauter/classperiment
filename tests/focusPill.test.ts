import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import { focusPillText } from "../src/lib/taskFocusPill"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.21.0: the task page's focus pill (TaskDefinition.focusPill). Three
// states: the platform's sentence (every task without the option), hidden
// (counting_bounces), the task's own words (by message key, else the English
// label). FocusLostPill.tsx is compiled here as tests/changeBlindnessScenes
// compiles its scene component.

const PLATFORM = "This task noticed that the browser lost focus."

interface CompiledModule {
    filename: string
    paths: string[]
    exports: unknown
    _compile(code: string, filename: string): void
}

let pillComponent: ((props: { text: string | null }) => React.ReactElement | null) | null = null

function loadPill(): (props: { text: string | null }) => React.ReactElement | null {
    if (pillComponent) return pillComponent
    const sourcePath = path.resolve(process.cwd(), "src/components/tasks/FocusLostPill.tsx")
    const output = ts.transpileModule(fs.readFileSync(sourcePath, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
    }).outputText
    const filename = path.join(path.dirname(require.resolve("../src/lib/taskFocusPill")), "FocusLostPill.compiled.js")
    const loader = Module as unknown as { new (id: string, parent?: unknown): CompiledModule; _nodeModulePaths(directory: string): string[] }
    const compiled = new loader(filename, module)
    compiled.filename = filename
    compiled.paths = loader._nodeModulePaths(path.dirname(filename))
    compiled._compile(output, filename)
    pillComponent = (compiled.exports as { FocusLostPill: (props: { text: string | null }) => React.ReactElement | null }).FocusLostPill
    return pillComponent
}

function renderPill(text: string | null): string {
    return renderToStaticMarkup(React.createElement(loadPill(), { text }))
}

const messages: Record<string, string> = { "tasks.meta.demo.focusPill": "Der Browser war kurz nicht im Vordergrund." }
const translate = (key: string) => messages[key]

test("without the option the pill says the platform's sentence, as before", () => {
    assert.equal(focusPillText(undefined, PLATFORM, translate), PLATFORM)
    const html = renderPill(focusPillText(undefined, PLATFORM, translate))
    assert.match(html, /data-focus-pill=""/)
    assert.match(html, /This task noticed that the browser lost focus\./)
    // unchanged presentation: no role, no tab stop, never takes a tap
    assert.match(html, /pointer-events-none/)
    assert.doesNotMatch(html, /role=|tabindex/i)
})

test("hidden: nothing is rendered", () => {
    assert.equal(focusPillText("hidden", PLATFORM, translate), null)
    assert.equal(renderPill(focusPillText("hidden", PLATFORM, translate)), "")
})

test("own words: by message key where it exists, else the English label", () => {
    const byKey = focusPillText({ label: "The browser was in the background for a moment.", labelKey: "tasks.meta.demo.focusPill" }, PLATFORM, translate)
    assert.equal(byKey, "Der Browser war kurz nicht im Vordergrund.")
    assert.match(renderPill(byKey), />Der Browser war kurz nicht im Vordergrund\.</)
    assert.equal(focusPillText({ label: "The browser was in the background for a moment.", labelKey: "tasks.meta.demo.missing" }, PLATFORM, translate), "The browser was in the background for a moment.")
    assert.equal(focusPillText({ label: "The browser was in the background for a moment." }, PLATFORM), "The browser was in the background for a moment.")
    // an empty label never blanks the pill
    assert.equal(focusPillText({ label: " " }, PLATFORM), PLATFORM)
})

test("only counting_bounces sets the option, and it hides the pill", () => {
    const withOption = Object.entries(taskDefinitions).filter(([, definition]) => definition.focusPill !== undefined).map(([name]) => name)
    assert.deepEqual(withOption, ["counting_bounces"])
    assert.equal(taskDefinitions.counting_bounces.focusPill, "hidden")
    assert.equal(focusPillText(taskDefinitions.stroop_short.focusPill, PLATFORM), PLATFORM)
})

test("the task page renders the pill through the option", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/task-page.tsx"), "utf8")
    assert.match(source, /<FocusLostPill\s+text=\{focusPillText\(activeDefinition\?\.focusPill, t\("focusWarning"\)/)
    assert.doesNotMatch(source, /\{t\("focusWarning"\)\}/, "no second, unconditional pill")
})

test("a task's own words get the message key tasks.meta.<task>.focusPill, and the generator writes it in both languages", () => {
    const en = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages/en.json"), "utf8")) as { tasks: { meta: Record<string, Record<string, unknown>> } }
    const de = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages/de.json"), "utf8")) as { tasks: { meta: Record<string, Record<string, unknown>> } }
    for (const [name, definition] of Object.entries(taskDefinitions)) {
        const option = definition.focusPill
        if (option === undefined || option === "hidden") {
            assert.equal(en.tasks.meta[name]?.focusPill, undefined, name)
            continue
        }
        assert.equal(option.labelKey, `tasks.meta.${name}.focusPill`, name)
        assert.equal(en.tasks.meta[name]?.focusPill, option.label, name)
        assert.equal(typeof de.tasks.meta[name]?.focusPill, "string", name)
    }
    const generator = fs.readFileSync(path.resolve(process.cwd(), "scripts/updateTaskMessages.cjs"), "utf8")
    // v0.22.0: the English builder writes the label; the builder of every further locale its map's text, else English
    assert.match(generator, /focusPill: definition\.focusPill\.label/)
    assert.match(generator, /focusPill: pick\(meta\.focusPill, english\.focusPill\)/)
})
