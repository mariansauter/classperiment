import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

// v0.22.0 (Batch 7, module C): the translation export/import skeleton
// (scripts/i18n/export.cjs, import.cjs) in a round trip with the test-only
// locale zz, entirely in a temporary copy of the tree (the copied registry
// gets a zz entry as a preview locale); the repository is never written.
// Large data travels through files, never through argv or the environment.

const repo = process.cwd()
const exportScript = path.join(repo, "scripts", "i18n", "export.cjs")
const importScript = path.join(repo, "scripts", "i18n", "import.cjs")

const TREE_FILES = [
    "src/lib/tasks/taskMetadata.ts",
    "src/lib/tasks/taskLibrary.ts",
    "src/lib/locale/registry.ts",
    "scripts/i18n/tasks/de.cjs",
    "messages/en.json",
    "messages/de.json"
]

interface Row {
    key: string
    namespace: string
    en: string
    de: string
    target: string
    args: string
    status: string
    notes: string
    map: string
    mapKey: string
    field: string
}

function makeTree(): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "classperiment-exchange-"))
    for (const file of TREE_FILES) {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
        fs.copyFileSync(path.join(repo, file), path.join(root, file))
    }
    // the test-only locale, in the copy only
    fs.appendFileSync(path.join(root, "src/lib/locale/registry.ts"), "\n;(LOCALE_REGISTRY as any).zz = { ...LOCALE_REGISTRY.es, code: \"zz\", bcp47: \"zz\", nativeName: \"zz\", status: \"preview\" }\n", "utf8")
    return root
}

function run(script: string, args: string[]) {
    const child = spawnSync(process.execPath, [script, ...args], { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    assert.equal(child.error, undefined, String(child.error))
    return child
}

function exportRows(root: string, file: string, csv = false): Row[] {
    const result = run(exportScript, ["--locale", "zz", "--root", root, "--out", file, ...(csv ? ["--csv"] : [])])
    assert.equal(result.status, 0, result.stderr)
    if (csv) return []
    return (JSON.parse(fs.readFileSync(file, "utf8")) as { rows: Row[] }).rows
}

test("export: one row per English leaf with reference, arguments and the task map coordinates; legal pages never", () => {
    const root = makeTree()
    try {
        const file = path.join(root, "out", "zz.json")
        const rows = exportRows(root, file)
        const english = JSON.parse(fs.readFileSync(path.join(repo, "messages", "en.json"), "utf8"))
        const count = (node: unknown): number => (typeof node === "string" ? 1 : Object.values(node as Record<string, unknown>).reduce<number>((sum, value) => sum + count(value), 0))
        assert.equal(rows.length, count(english))
        const summary = rows.find((row) => row.key === "pages.requests.countFiltered") as Row
        assert.deepEqual({ ...summary }, { key: "pages.requests.countFiltered", namespace: "pages.requests", en: "{shown} of {total} wishes", de: "{shown} von {total} Wünschen", target: "", args: "shown total", status: "untranslated", notes: "", map: "", mapKey: "", field: "" })
        const timeout = rows.find((row) => row.key === "tasks.meta.flanker.configFields.timeoutMs.label") as Row
        assert.equal(timeout.map, "configLabels")
        assert.equal(timeout.mapKey, "Timeout (ms)")
        assert.match(timeout.notes, /one entry for \d+ keys/)
        const questions = rows.find((row) => row.key.endsWith(".discussionQuestions")) as Row
        assert.equal(questions.map, "library")
        assert.equal(questions.field, "discussionQuestions")
        // only message keys: the legal pages are code-held content and named as excluded
        const exported = JSON.parse(fs.readFileSync(file, "utf8")) as { excluded: string[]; elsewhere: Record<string, string[]> }
        assert.deepEqual(exported.excluded, ["src/content/privacy", "src/content/impressum", "src/content/accessibility"])
        // the non-legal page texts held in code have their own export since v0.23 (tests/contentExchange.test.ts), and the file says so
        assert.deepEqual(exported.elsewhere, { "scripts/i18n/contentExport.cjs": ["src/content/support", "src/content/news", "src/content/featureRequests"] })
        for (const row of rows) assert.match(row.key, /^(meta|common|pages|tasks)\./, row.key)

        const csvFile = path.join(root, "out", "zz.csv")
        exportRows(root, csvFile, true)
        const csv = fs.readFileSync(csvFile, "utf8")
        assert.ok(csv.startsWith("﻿key,namespace,en,de,target,args,status,notes,map,mapKey,field\r\n"))

        const refused = run(exportScript, ["--locale", "zz", "--root", root, "--out", path.join(root, "messages", "zz-export.json")])
        assert.notEqual(refused.status, 0, "an export into messages/ is refused")
        assert.equal(fs.existsSync(path.join(root, "messages", "zz-export.json")), false)
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

test("import: validates, then writes the sparse messages, the task map keyed like de.cjs and the status; the export shows the texts again", () => {
    const root = makeTree()
    try {
        const file = path.join(root, "out", "zz.json")
        const rows = exportRows(root, file)
        const fill: Record<string, string> = {
            "pages.requests.countFiltered": "{shown} zz-of {total} zz-wishes",
            "common.footerNewsLink": "ZZ news",
            "tasks.meta.flanker.configFields.timeoutMs.label": "ZZ timeout (ms)",
            "tasks.meta.stroop_short.displayName": "ZZ Stroop"
        }
        const questionsRow = rows.find((row) => row.key === "tasks.library.stroop_short.discussionQuestions")
        if (questionsRow) fill[questionsRow.key] = "ZZ one?\nZZ two?"
        const filled = rows.map((row) => (row.key in fill ? { ...row, target: fill[row.key], status: row.key === "common.footerNewsLink" ? "reviewed" : "" } : row))
        const input = path.join(root, "out", "zz-filled.json")
        fs.writeFileSync(input, JSON.stringify({ format: "classperiment-i18n-export/1", locale: "zz", rows: filled }), "utf8")

        const result = run(importScript, ["--locale", "zz", input, "--root", root])
        assert.equal(result.status, 0, result.stderr + result.stdout)

        const messages = JSON.parse(fs.readFileSync(path.join(root, "messages", "zz.json"), "utf8"))
        assert.equal(messages.pages.requests.countFiltered, fill["pages.requests.countFiltered"])
        assert.equal(messages.common.footerNewsLink, "ZZ news")
        assert.deepEqual(Object.keys(messages), ["common", "pages", "tasks"], "English's top-level order, tasks from the generator")
        assert.equal(messages.tasks.meta.flanker.configFields.timeoutMs.label, "ZZ timeout (ms)")
        assert.equal(messages.tasks.meta.simon.configFields.timeoutMs.label, "ZZ timeout (ms)", "one label entry serves every task")
        assert.equal(messages.tasks.meta.stroop_short.displayName, "ZZ Stroop")
        assert.equal(messages.tasks.meta.flanker.displayName, undefined, "sparse: untranslated texts are left out")

        delete require.cache[path.join(root, "scripts", "i18n", "tasks", "zz.cjs")]
        const map = require(path.join(root, "scripts", "i18n", "tasks", "zz.cjs"))
        assert.deepEqual(map.configLabels, { "Timeout (ms)": "ZZ timeout (ms)" })
        assert.deepEqual(map.meta, { stroop_short: { displayName: "ZZ Stroop" } })
        if (questionsRow) assert.deepEqual(map.library.stroop_short.discussionQuestions, ["ZZ one?", "ZZ two?"])

        const status = JSON.parse(fs.readFileSync(path.join(root, "scripts", "i18n", "status", "zz.status.json"), "utf8"))
        assert.equal(status["common.footerNewsLink"], "reviewed")
        assert.equal(status["pages.requests.countFiltered"], "machine-draft")
        // v0.26 (LANG-5): the source record knows the English each imported text was made from
        const drift = require(path.join(repo, "scripts", "i18n", "messagesDrift.cjs")) as { hashText(text: string): string; driftFor(root: string, code: string): { changed: string[]; unrecorded: string[]; retranslated: string[] } }
        const source = JSON.parse(fs.readFileSync(path.join(root, "scripts", "i18n", "status", "zz.source.json"), "utf8")) as { keys: Record<string, string> }
        const summaryRow = rows.find((row) => row.key === "pages.requests.countFiltered") as Row
        assert.equal(source.keys["pages.requests.countFiltered"], `${drift.hashText(summaryRow.en)} ${drift.hashText(fill["pages.requests.countFiltered"])}`)
        assert.ok(source.keys["tasks.meta.simon.configFields.timeoutMs.label"], "a map entry's every key is recorded")
        const state = drift.driftFor(root, "zz")
        assert.deepEqual([...state.changed, ...state.unrecorded, ...state.retranslated], [])

        const again = exportRows(root, path.join(root, "out", "zz-again.json"))
        for (const [key, text] of Object.entries(fill)) assert.equal(again.find((row) => row.key === key)?.target, text, key)
        assert.equal(again.find((row) => row.key === "tasks.meta.simon.configFields.timeoutMs.label")?.target, "ZZ timeout (ms)")
        assert.equal(again.find((row) => row.key === "common.footerNewsLink")?.status, "reviewed")

        // the CSV form imports the same way
        const csvFile = path.join(root, "out", "zz-again.csv")
        exportRows(root, csvFile, true)
        const csvImport = run(importScript, ["--locale", "zz", csvFile, "--root", root, "--dry-run"])
        assert.equal(csvImport.status, 0, csvImport.stderr)
        assert.match(csvImport.stdout, /texts valid \(dry run/)
        assert.match(csvImport.stdout, /a CSV file names no locale; it is imported as zz/)
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

test("the imports write every further locale, live or preview; en, de, the pseudo locale and unknown codes are refused (v0.23)", () => {
    const { isImportableLocale } = require(exportScript) as { isImportableLocale(root: string, code: string): boolean }
    for (const code of ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) assert.equal(isImportableLocale(repo, code), true, `${code}: live and unverified, proof-read live through the imports`)
    for (const code of ["en", "de", "fr-XA", "xx", "FR", "pt"]) assert.equal(isImportableLocale(repo, code), false, code)
})

test("import refuses wrong arguments, unknown keys, conflicting map texts and the base locales, and then writes nothing", () => {
    const root = makeTree()
    try {
        const rows = exportRows(root, path.join(root, "out", "zz.json"))
        const write = (name: string, fill: Record<string, string>) => {
            const file = path.join(root, "out", name)
            const filled = rows.map((row) => (row.key in fill ? { ...row, target: fill[row.key] } : row))
            const extra = Object.keys(fill).filter((key) => !rows.some((row) => row.key === key)).map((key) => ({ key, target: fill[key] }))
            fs.writeFileSync(file, JSON.stringify({ format: "classperiment-i18n-export/1", locale: "zz", rows: [...filled, ...extra] }), "utf8")
            return file
        }
        const cases: [string, Record<string, string>, RegExp][] = [
            ["args.json", { "pages.requests.countFiltered": "{count} zz" }, /arguments "count" differ from English "shown total"/],
            ["unknown.json", { "pages.nowhere.key": "zz" }, /not an English key/],
            ["broken.json", { "pages.requests.countFiltered": "{shown zz {total}" }, /pages\.requests\.countFiltered/],
            ["conflict.json", { "tasks.meta.flanker.configFields.timeoutMs.label": "ZZ a", "tasks.meta.simon.configFields.timeoutMs.label": "ZZ b" }, /already has another text/]
        ]
        for (const [name, fill, message] of cases) {
            const result = run(importScript, ["--locale", "zz", write(name, fill), "--root", root])
            assert.equal(result.status, 1, `${name}: ${result.stdout}`)
            assert.match(result.stderr, message, name)
            assert.equal(fs.existsSync(path.join(root, "messages", "zz.json")), false, `${name}: nothing written`)
            assert.equal(fs.existsSync(path.join(root, "scripts", "i18n", "tasks", "zz.cjs")), false)
            assert.equal(fs.existsSync(path.join(root, "scripts", "i18n", "status", "zz.status.json")), false)
            assert.equal(fs.existsSync(path.join(root, "scripts", "i18n", "status", "zz.source.json")), false)
        }
        // a file exported for another locale is refused (the JSON names its locale)
        const foreignFile = path.join(root, "out", "fr-filled.json")
        fs.writeFileSync(foreignFile, JSON.stringify({ format: "classperiment-i18n-export/1", locale: "fr", rows: rows.map((row) => (row.key === "common.footerNewsLink" ? { ...row, target: "Actualités" } : row)) }), "utf8")
        const foreign = run(importScript, ["--locale", "zz", foreignFile, "--root", root])
        assert.equal(foreign.status, 1, foreign.stdout)
        assert.match(foreign.stderr, /exported for fr, not for zz/)
        assert.equal(fs.existsSync(path.join(root, "messages", "zz.json")), false, "foreign file: nothing written")
        assert.equal(fs.existsSync(path.join(root, "scripts", "i18n", "status", "zz.status.json")), false)

        const live = run(importScript, ["--locale", "de", write("de.json", { "common.footerNewsLink": "X" }), "--root", root])
        assert.equal(live.status, 2)
        const before = fs.readFileSync(path.join(repo, "messages", "de.json"), "utf8")
        assert.equal(fs.readFileSync(path.join(root, "messages", "de.json"), "utf8"), before)
        const pseudo = run(importScript, ["--locale", "fr-XA", write("xa.json", { "common.footerNewsLink": "X" }), "--root", root])
        assert.equal(pseudo.status, 2)
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})
