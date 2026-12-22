import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

import { BASE_LOCALES, LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { flattenMessages, readMessages, readMessagesText } from "./helpers/messages"

// v0.21.0: scripts/updateTaskMessages.cjs is a byte-identical no-op on the
// committed messages (it owns tasks.* only, keeps the file's key order and
// line endings), so a regeneration after a merge shows only real changes.
// The generator runs in a child process with its file writes captured; the
// working tree is never written. A file given to it in another key order
// and with other line endings keeps both.
//
// v0.22.0 (Batch 7, module C): the German texts live in
// scripts/i18n/tasks/de.cjs and the generator builds every live or preview
// locale of the registry that has such a map (full for live locales, sparse
// for preview ones); --check, --report and --print write nothing. Runs that
// need another tree use a temporary copy (--root), never the repository.

const repo = process.cwd()
const generator = path.resolve(repo, "scripts", "updateTaskMessages.cjs")

interface Captured {
    [file: string]: string
}

// runs the generator; `replace` hands it other contents for a messages file
// (by base name) instead of the file on disk. The replacement and the result
// travel through temp files, not the environment or argv: a whole messages
// file is about a megabyte, and Linux refuses an environment string that
// long (CI: the child never started, status null), while Windows accepted it.
function runGenerator(replace: Record<string, string> = {}, args: string[] = []): { captured: Captured; stdout: string } {
    const script = `
const fs = require("node:fs")
const path = require("node:path")
const replace = JSON.parse(fs.readFileSync(process.env.GEN_REPLACE_FILE, "utf8"))
const captured = {}
const realRead = fs.readFileSync
const realWrite = fs.writeFileSync
fs.readFileSync = function (file, ...rest) {
    const name = path.basename(String(file))
    if (String(file).includes("messages") && Object.prototype.hasOwnProperty.call(replace, name)) return replace[name]
    return realRead.call(fs, file, ...rest)
}
fs.writeFileSync = function (file, data) { captured[path.basename(String(file))] = String(data) }
let stdout = ""
process.stdout.write = (chunk) => { stdout += String(chunk); return true }
// as if run as "node scripts/updateTaskMessages.cjs <args>"
process.argv = [process.argv[0], "updateTaskMessages.cjs", ...JSON.parse(process.env.GEN_ARGS)]
require(${JSON.stringify(generator)})
realWrite.call(fs, process.env.GEN_OUT_FILE, JSON.stringify({ captured, stdout }), "utf8")
`
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "classperiment-generator-test-"))
    const replaceFile = path.join(dir, "replace.json")
    const outFile = path.join(dir, "out.json")
    fs.writeFileSync(replaceFile, JSON.stringify(replace), "utf8")
    try {
        const child = spawnSync(process.execPath, ["-e", script], {
            cwd: repo,
            env: { ...process.env, GEN_REPLACE_FILE: replaceFile, GEN_OUT_FILE: outFile, GEN_ARGS: JSON.stringify(args) },
            encoding: "utf8",
            maxBuffer: 64 * 1024 * 1024
        })
        assert.equal(child.error, undefined, String(child.error))
        assert.equal(child.status, 0, child.stderr)
        return JSON.parse(fs.readFileSync(outFile, "utf8")) as { captured: Captured; stdout: string }
    } finally {
        fs.rmSync(dir, { recursive: true, force: true })
    }
}

// the generator as a plain process (exit code and output)
function runPlain(args: string[]): { status: number | null; stdout: string; stderr: string } {
    const child = spawnSync(process.execPath, [generator, ...args], { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    assert.equal(child.error, undefined, String(child.error))
    return { status: child.status, stdout: child.stdout, stderr: child.stderr }
}

// a temporary copy of everything the generator reads
const TREE_FILES = [
    "src/lib/tasks/taskMetadata.ts",
    "src/lib/tasks/taskLibrary.ts",
    "src/lib/locale/registry.ts",
    "scripts/i18n/tasks/de.cjs",
    "messages/en.json",
    "messages/de.json"
]

function makeTree(): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "classperiment-generator-tree-"))
    for (const file of TREE_FILES) {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
        fs.copyFileSync(path.join(repo, file), path.join(root, file))
    }
    return root
}

function taskMapExists(code: string): boolean {
    return fs.existsSync(path.join(repo, "scripts", "i18n", "tasks", `${code}.cjs`))
}

// the registry's live and preview locales the generator writes: en (the
// source) and every further one with a map; never the pseudo locale
const GENERATED = Object.values(LOCALE_REGISTRY)
    .filter((info) => (info.status as string) === "live" || (info.status as string) === "preview")
    .map((info) => info.code)
    .filter((code) => code === "en" || taskMapExists(code))

test("the generator writes the committed messages back byte for byte, for every locale with a messages file and a map", () => {
    const { captured } = runGenerator()
    assert.deepEqual(Object.keys(captured).sort(), GENERATED.map((code) => `${code}.json`).sort())
    assert.ok(GENERATED.includes("en") && GENERATED.includes("de"), "en and de are generated")
    for (const code of Object.keys(LOCALE_REGISTRY)) {
        if (LOCALE_REGISTRY[code as keyof typeof LOCALE_REGISTRY].status === "pseudo") assert.equal(taskMapExists(code), false, `${code}: the pseudo locale has no map`)
    }
    for (const locale of GENERATED) {
        assert.ok(fs.existsSync(path.join(repo, "messages", `${locale}.json`)), `${locale}: a locale with a map has a committed messages file`)
        const committed = readMessagesText(locale)
        const written = captured[`${locale}.json`]
        assert.equal(written.length, committed.length, `${locale}.json: length`)
        assert.ok(written === committed, `${locale}.json: the regenerated file differs from the committed one`)
    }
})

test("every committed locale file with a map holds only keys English has; a base one (de) holds all of them", () => {
    const english = flattenMessages(readMessages("en").tasks, "tasks")
    for (const locale of GENERATED.filter((code) => code !== "en")) {
        const own = flattenMessages(readMessages(locale).tasks, "tasks")
        for (const key of Object.keys(own)) assert.ok(key in english, `${locale}: ${key} is not an English key`)
        if ((BASE_LOCALES as readonly string[]).includes(locale)) assert.deepEqual(Object.keys(own).sort(), Object.keys(english).sort(), `${locale}: leaf-complete`)
    }
})

test("a file in another key order and with LF line endings keeps both; only tasks.* is rewritten", () => {
    const committed = JSON.parse(readMessagesText("en").replace(/^﻿/, "")) as { tasks: { meta: Record<string, unknown>; library: Record<string, unknown> } } & Record<string, unknown>
    // the task list reversed in tasks.meta, a hand-made key outside tasks.*
    // that a parse and stringify would move ("12" before "b"), and LF only
    const metaKeys = Object.keys(committed.tasks.meta)
    const reversedMeta = Object.fromEntries(metaKeys.slice().reverse().map((key) => [key, committed.tasks.meta[key]]))
    const tasksText = JSON.stringify({ ...committed.tasks, meta: reversedMeta }, null, 2).split("\n").join("\n  ")
    const rest = { ...committed }
    delete (rest as Record<string, unknown>).tasks
    const restText = JSON.stringify(rest, null, 2)
    const source = `${restText.slice(0, -2)},\n  "zzHand": { "b": 1, "12": 2 },\n  "tasks": ${tasksText}\n}\n`
    assert.equal(source.includes("\r"), false)

    const written = runGenerator({ "en.json": source }).captured["en.json"]
    assert.equal(written.includes("\r"), false, "LF stays LF")
    assert.ok(written.includes(`"zzHand": { "b": 1, "12": 2 }`), "the text outside tasks.* is kept as it was")
    const parsed = JSON.parse(written) as typeof committed
    assert.deepEqual(Object.keys(parsed.tasks.meta), metaKeys.slice().reverse(), "the file's task order is kept")
    assert.deepEqual(Object.keys(parsed.tasks.library), Object.keys(committed.tasks.library))
    assert.deepEqual(parsed.tasks, JSON.parse(JSON.stringify({ ...committed.tasks, meta: reversedMeta })), "the values are the generated ones")
})

test("equivalence: the generic builder with the German map in full mode gives the committed de.json tasks", () => {
    const german = runPlain(["--print=de"])
    assert.equal(german.status, 0, german.stderr)
    assert.deepEqual(JSON.parse(german.stdout), readMessages("de").tasks)
    const english = runPlain(["--print=en"])
    assert.equal(english.status, 0, english.stderr)
    assert.deepEqual(JSON.parse(english.stdout), readMessages("en").tasks)
})

test("full mode on three edge inputs gives English where the German builder before v0.22.0 gave \"\" or left the key out", () => {
    // a map in a temporary tree: the real German map with an empty list of
    // discussion questions, one category missing and no default touch hints
    type TaskTree = { categories: Record<string, Record<string, string>>; meta: Record<string, Record<string, unknown>>; library: Record<string, Record<string, string>> }
    type GermanMap = { categories: Record<string, unknown>; meta: Record<string, { mobileTouchHint?: string } | undefined>; library: Record<string, { discussionQuestions?: string[] }> }
    const realMap = path.join(repo, "scripts", "i18n", "tasks", "de.cjs")
    const real = JSON.parse(JSON.stringify(require(realMap))) as GermanMap
    const english = readMessages("en").tasks as unknown as TaskTree
    const category = Object.keys(real.categories)[0]
    const questionsTask = Object.keys(english.library).find((name) => Array.isArray(real.library[name]?.discussionQuestions) && "discussionQuestions" in english.library[name]) as string
    const hintTask = Object.keys(english.meta).find((name) => !real.meta[name]?.mobileTouchHint && typeof english.meta[name].mobileTouchHint === "string") as string
    assert.ok(category && questionsTask && hintTask)
    const root = makeTree()
    try {
        fs.writeFileSync(path.join(root, "scripts", "i18n", "tasks", "de.cjs"), [
            `const real = require(${JSON.stringify(realMap)})`,
            "const categories = { ...real.categories }",
            `delete categories[${JSON.stringify(category)}]`,
            `module.exports = { ...real, categories, defaultMobileHints: {}, library: { ...real.library, ${JSON.stringify(questionsTask)}: { ...real.library[${JSON.stringify(questionsTask)}], discussionQuestions: [] } } }`,
            ""
        ].join("\n"), "utf8")
        const result = runPlain(["--print=de", "--root", root])
        assert.equal(result.status, 0, result.stderr)
        const edge = JSON.parse(result.stdout) as TaskTree
        assert.equal(edge.library[questionsTask].discussionQuestions, english.library[questionsTask].discussionQuestions, "an empty list: English (was \"\")")
        assert.deepEqual(edge.categories[category], english.categories[category], "a missing category: English (was left out)")
        assert.equal(edge.meta[hintTask].mobileTouchHint, english.meta[hintTask].mobileTouchHint, "a missing default hint: English (was left out)")
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

test("--check exits 0 on the committed tree and 1 with key-level differences after a changed definition", () => {
    const clean = runPlain(["--check"])
    assert.equal(clean.status, 0, clean.stdout + clean.stderr)
    assert.match(clean.stdout, /messages\/en\.json: up to date/)
    assert.match(clean.stdout, /messages\/de\.json: up to date/)

    const root = makeTree()
    try {
        const before = new Map(TREE_FILES.map((file) => [file, fs.readFileSync(path.join(root, file), "utf8")]))
        const source = before.get("src/lib/tasks/taskMetadata.ts") as string
        const changed = source.replace(/displayName: "([^"]+)"/, 'displayName: "$1 (changed)"')
        assert.notEqual(changed, source)
        fs.writeFileSync(path.join(root, "src/lib/tasks/taskMetadata.ts"), changed, "utf8")
        const dirty = runPlain(["--check", "--root", root])
        assert.equal(dirty.status, 1, dirty.stdout + dirty.stderr)
        assert.match(dirty.stdout, /messages\/en\.json: would change/)
        assert.match(dirty.stdout, /~ tasks\.meta\.[a-z0-9_]+\.displayName \| .* => .*\(changed\)/)
        for (const file of TREE_FILES.filter((name) => name.startsWith("messages/"))) {
            assert.equal(fs.readFileSync(path.join(root, file), "utf8"), before.get(file), `${file} untouched by --check`)
        }
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

test("--report, --print and --check write nothing; the German report counts the English-identical texts as identical by design", () => {
    const { captured, stdout } = runGenerator({}, ["--report"])
    assert.deepEqual(captured, {}, "no file written")
    assert.match(stdout, /== de \(live\)/)
    assert.match(stdout, /untranslated 0, equal to English 0, identical by design 52/)
    assert.match(stdout, /-- stale map entries \(\d+\)/)
    assert.deepEqual(runGenerator({}, ["--print=de"]).captured, {})
    assert.deepEqual(runGenerator({}, ["--check"]).captured, {})
})

test("a preview locale with a map gets a sparse tasks value inserted into its file; nothing else of the file changes", () => {
    const root = makeTree()
    try {
        // fr is a preview locale of the registry: a small map and a file
        // with one hand-edited key and no tasks yet
        fs.writeFileSync(path.join(root, "scripts/i18n/tasks/fr.cjs"), [
            "module.exports = {",
            "    configLabels: { \"Timeout (ms)\": \"Délai (ms)\" },",
            "    meta: { stroop_short: { displayName: \"Stroop (court)\" } },",
            "    library: { stroop_short: { principle: \"\" } }",
            "}",
            ""
        ].join("\n"), "utf8")
        const hand = "{\r\n  \"common\": {\r\n    \"brandName\": \"Classperiment\"\r\n  }\r\n}\r\n"
        fs.writeFileSync(path.join(root, "messages/fr.json"), hand, "utf8")
        fs.writeFileSync(path.join(root, "messages/es.json"), "{}\n", "utf8")

        const check = runPlain(["--check", "--root", root])
        assert.equal(check.status, 1)
        assert.match(check.stdout, /messages\/fr\.json: would change/)
        assert.doesNotMatch(check.stdout, /es\.json/, "a locale without a map is never touched")

        const run = runPlain(["--root", root, "--locale", "fr"])
        assert.equal(run.status, 0, run.stderr)
        // a write names the file and the number of keys it changed, nothing else (v0.23)
        assert.match(run.stdout, /^wrote messages\/fr\.json: \d+ keys changed \(\d+ added, 0 changed, 0 removed\)\r?\n$/)
        const written = fs.readFileSync(path.join(root, "messages/fr.json"), "utf8")
        assert.ok(written.startsWith("{\r\n  \"common\": {\r\n    \"brandName\": \"Classperiment\"\r\n  },\r\n  \"tasks\": {"), written.slice(0, 120))
        assert.equal(written.replace(/\r\n/g, "").includes("\n"), false, "CRLF kept")
        const tasks = JSON.parse(written).tasks
        const leaves = flattenMessages(tasks, "tasks")
        const english = flattenMessages(readMessages("en").tasks, "tasks")
        for (const key of Object.keys(leaves)) assert.ok(key in english, `${key} exists in English`)
        assert.equal(leaves["tasks.meta.stroop_short.displayName"], "Stroop (court)")
        assert.equal(leaves["tasks.meta.flanker.configFields.timeoutMs.label"], "Délai (ms)", "a label entry serves every task with that label")
        assert.equal("tasks.library.stroop_short.principle" in leaves, false, "an empty entry counts as untranslated")
        assert.equal(tasks.categories, undefined, "untranslated groups are left out")
        assert.equal(fs.readFileSync(path.join(root, "messages/es.json"), "utf8"), "{}\n")
        assert.equal(fs.readFileSync(path.join(root, "messages/de.json"), "utf8"), readMessagesText("de"), "--locale fr leaves de alone")

        const again = runPlain(["--check", "--root", root])
        assert.equal(again.status, 0, again.stdout)
        const rewrite = runPlain(["--root", root, "--locale", "fr"])
        assert.equal(rewrite.stdout, "wrote messages/fr.json: no key changed; file unchanged\n")

        const pseudo = runPlain(["--check", "--root", root, "--locale", "fr-XA"])
        assert.equal(pseudo.status, 2, "the pseudo locale is never generated")
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})
