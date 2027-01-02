// Generates the index of the task runtime copy from the files on disk:
//   src/lib/tasks/runtimeCopy/locales.ts  per locale (status live or preview in
//       the locale registry, never pseudo) the files present, the manifest of
//       complete task blocks, static imports for the base locales (BASE_LOCALES
//       in the registry: en and de) and dynamic loaders for every other one,
//       live or preview (fr, es, it, pt-BR, pl, tr, ja and hu are live and still loaded
//       on demand)
//   src/lib/tasks/runtimeCopy/all.ts      the test-only eager entry (every
//       locale statically imported, for Node tests and scripts)
// Completeness comes from the English template (_template/en.json, written by
// scripts/i18n/runtimeCopyTemplate.ts) and src/lib/tasks/runtimeCopy/coverage.ts,
// the rule the report uses too. Deterministic; a file keeps its line endings.
// tests/runtimeCopyIndex.test.ts asserts that a run changes nothing.
//
// usage: node scripts/i18n/generateRuntimeCopyIndex.cjs           (writes)
//        node scripts/i18n/generateRuntimeCopyIndex.cjs --check   (exit 1 when stale)

const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const ts = require("typescript")

const DEFAULT_ROOT = path.resolve(__dirname, "..", "..")
const COPY_DIR = path.join("src", "lib", "tasks", "runtimeCopy")
const TEMPLATE = path.join(COPY_DIR, "_template", "en.json")
// the generated material index (generateMaterialIndex.cjs): which languages a
// task's material, and with it a code-copy task's own copy, exists in
const MATERIAL_INDEX = path.join("src", "lib", "tasks", "material", "languages.ts")
const OUTPUTS = { locales: path.join(COPY_DIR, "locales.ts"), all: path.join(COPY_DIR, "all.ts") }
// The reference locale (REFERENCE_RUNTIME_COPY_LOCALE in index.ts): the smoke
// gate keeps it complete and the lookup never consults its manifest, so the
// bundled index carries no lists for it (render().manifest still has them).
const REFERENCE = "de"

function loadTs(filePath, requireMap = {}) {
    const source = fs.readFileSync(filePath, "utf8")
    const transpiled = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    const module = { exports: {} }
    const localRequire = (request) => {
        if (Object.prototype.hasOwnProperty.call(requireMap, request)) return requireMap[request]
        throw new Error(`${path.basename(filePath)}: unexpected import ${request} (dictionary files import only ../types)`)
    }
    vm.runInNewContext(transpiled, { module, exports: module.exports, require: localRequire }, { filename: filePath })
    return module.exports
}

function identifier(code, name) {
    return `${code.replace(/[^A-Za-z0-9]/g, "_")}__${name.replace(/[^A-Za-z0-9_]/g, "_")}`
}

function quote(value) {
    return JSON.stringify(value)
}

// the locale folders this index covers, with their registry status and
// whether they are base locales (bundled statically)
function localeFolders(root) {
    const loaded = loadTs(path.join(root, "src", "lib", "locale", "registry.ts"))
    const registry = loaded.LOCALE_REGISTRY
    const baseLocales = new Set(loaded.BASE_LOCALES)
    const base = path.join(root, COPY_DIR)
    const folders = fs.readdirSync(base, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
        .map((entry) => entry.name)
        .sort()
    const result = []
    for (const code of folders) {
        const info = registry[code]
        if (!info) throw new Error(`${COPY_DIR}/${code}/ names no locale of src/lib/locale/registry.ts`)
        if (info.status === "pseudo") throw new Error(`${COPY_DIR}/${code}/: the pseudo locale is an in-memory transform and never has files`)
        result.push({ code, status: info.status, base: baseLocales.has(code) })
    }
    // base locales first, then the rest, each group in registry order
    const order = Object.keys(registry)
    return result.sort((left, right) => (left.base === right.base ? order.indexOf(left.code) - order.indexOf(right.code) : left.base ? -1 : 1))
}

function readLocale(root, code, types, template) {
    const dir = path.join(root, COPY_DIR, code)
    const files = fs.readdirSync(dir).filter((file) => file.endsWith(".ts")).sort()
    const tasks = []
    const copy = { shared: { instructions: {}, runner: {}, summary: {} }, tasks: {} }
    let hasShared = false
    for (const file of files) {
        const name = file.slice(0, -3)
        const exported = loadTs(path.join(dir, file), { "../types": types }).default
        if (!exported || typeof exported !== "object") throw new Error(`${code}/${file}: no default export`)
        if (name === "_shared") {
            copy.shared = exported
            hasShared = true
            continue
        }
        if (!template.bootstrap && !Object.prototype.hasOwnProperty.call(template.tasks, name)) throw new Error(`${code}/${file}: no task of that name`)
        copy.tasks[name] = exported
        tasks.push(name)
    }
    return { code, files, tasks, copy, hasShared }
}

// { task: material languages } and { task: material versions } from the
// generated material index; {} without it (then no code-copy task is complete
// outside the reference locale)
function readMaterialIndex(root) {
    const file = path.join(root, MATERIAL_INDEX)
    if (!fs.existsSync(file)) return { materialLanguages: {}, materialVersions: {} }
    const index = loadTs(file).MATERIAL_INDEX ?? {}
    return {
        materialLanguages: Object.fromEntries(Object.entries(index).map(([task, entry]) => [task, [...entry.languages]])),
        materialVersions: Object.fromEntries(Object.entries(index).map(([task, entry]) => [task, [...entry.versions]]))
    }
}

// bootstrap: without a template (only when the first index must exist before
// the template script can run) every manifest lists no complete task
function render(root = DEFAULT_ROOT, options = {}) {
    const templatePath = path.join(root, TEMPLATE)
    let template
    if (fs.existsSync(templatePath)) template = JSON.parse(fs.readFileSync(templatePath, "utf8").replace(/^\ufeff/, ""))
    else if (options.bootstrap) template = { bootstrap: true, _meta: {}, _shared: { instructions: {}, runner: {}, summary: {} }, tasks: {} }
    else throw new Error(`${TEMPLATE} is missing: run npx tsx scripts/i18n/runtimeCopyTemplate.ts first`)
    const types = loadTs(path.join(root, COPY_DIR, "types.ts"))
    const coverage = loadTs(path.join(root, COPY_DIR, "coverage.ts"))

    const read = localeFolders(root).map(({ code, status, base }) => ({ ...readLocale(root, code, types, template), status, base }))
    // every other locale is measured against the reference (see coverage.ts)
    const reference = read.find((data) => data.code === REFERENCE)
    const { materialLanguages, materialVersions } = readMaterialIndex(root)
    const locales = read.map((data) => {
        const codeCopy = { locale: data.code, materialLanguages, materialVersions }
        const { sharedComplete, complete } = coverage.computeCompleteness(template, data.copy, data.code === REFERENCE || !reference ? undefined : reference.copy, codeCopy)
        return { ...data, sharedComplete, complete: [...complete] }
    })

    const head = [
        "// GENERATED by scripts/i18n/generateRuntimeCopyIndex.cjs - do not edit by hand.",
        "// Regenerate after adding, removing or changing a dictionary file or the",
        "// English template: node scripts/i18n/generateRuntimeCopyIndex.cjs"
    ]

    // bundled statically: the base locales; every other one is loaded on demand
    const live = locales.filter((locale) => locale.base)
    const other = locales.filter((locale) => !locale.base)

    const L = [...head,
        "//",
        "// Per locale with status live or preview (never pseudo): the files in",
        "// src/lib/tasks/runtimeCopy/<locale>/ and the task blocks the template finds",
        "// complete. The base locales (en, de) are bundled statically, every other",
        "// locale, live or preview, is loaded on demand file by file: the shared",
        "// table and the blocks of the tasks a page shows (one chunk per file, never",
        "// part of the en/de bundle).",
        "",
        "import type { LocaleRuntimeCopy, RuntimeCopyLoaders, RuntimeCopyManifestEntry } from \"./types\""]
    for (const locale of live) {
        for (const file of locale.files) {
            const name = file.slice(0, -3)
            L.push(`import ${identifier(locale.code, name)} from ${quote(`./${locale.code}/${name}`)}`)
        }
    }
    L.push("", "export const STATIC_RUNTIME_COPY: Record<string, LocaleRuntimeCopy> = {")
    live.forEach((locale, index) => {
        L.push(`    ${quote(locale.code)}: {`)
        L.push(`        shared: ${locale.hasShared ? identifier(locale.code, "_shared") : "{ instructions: {}, runner: {}, summary: {} }"},`)
        L.push("        tasks: {")
        locale.tasks.forEach((task, taskIndex) => {
            L.push(`            ${task}: ${identifier(locale.code, task)}${taskIndex < locale.tasks.length - 1 ? "," : ""}`)
        })
        L.push("        }")
        L.push(`    }${index < live.length - 1 ? "," : ""}`)
    })
    L.push("}", "", "export const RUNTIME_COPY_MANIFEST: Record<string, RuntimeCopyManifestEntry> = {")
    locales.forEach((locale, index) => {
        L.push(`    ${quote(locale.code)}: {`)
        if (locale.code === REFERENCE) {
            L.push("        // the reference locale: complete by the smoke gate, lists not bundled")
            L.push(`        status: ${quote(locale.status)},`)
            L.push(`        sharedComplete: ${locale.sharedComplete},`)
            L.push("        tasks: [],")
            L.push("        complete: []")
            L.push(`    }${index < locales.length - 1 ? "," : ""}`)
            return
        }
        L.push(`        status: ${quote(locale.status)},`)
        L.push(`        sharedComplete: ${locale.sharedComplete},`)
        const list = (key, values, last) => {
            if (values.length === 0) {
                L.push(`        ${key}: []${last ? "" : ","}`)
                return
            }
            L.push(`        ${key}: [`)
            values.forEach((value, valueIndex) => L.push(`            ${quote(value)}${valueIndex < values.length - 1 ? "," : ""}`))
            L.push(`        ]${last ? "" : ","}`)
        }
        list("tasks", locale.tasks, false)
        list("complete", locale.complete, true)
        L.push(`    }${index < locales.length - 1 ? "," : ""}`)
    })
    // v0.24.0: one loader per file (the shared table, each task block), so a
    // page loads the shared table and the files of its task, not the language
    L.push("}", "", "export const RUNTIME_COPY_LOADERS: Record<string, RuntimeCopyLoaders> = {")
    other.forEach((locale, index) => {
        L.push(`    ${quote(locale.code)}: {`)
        if (locale.hasShared) L.push(`        shared: () => import(${quote(`./${locale.code}/_shared`)}),`)
        if (locale.tasks.length === 0) L.push("        tasks: {}")
        else {
            L.push("        tasks: {")
            locale.tasks.forEach((task, taskIndex) => {
                L.push(`            ${task}: () => import(${quote(`./${locale.code}/${task}`)})${taskIndex < locale.tasks.length - 1 ? "," : ""}`)
            })
            L.push("        }")
        }
        L.push(`    }${index < other.length - 1 ? "," : ""}`)
    })
    L.push("}", "")

    const A = [...head,
        "//",
        "// TEST-ONLY eager entry: every locale's dictionaries, imported statically, for",
        "// Node tests and scripts. App code never imports this file (the import-graph",
        "// test guards it); the app loads every locale but en and de through locales.ts.",
        "",
        "import { provideRuntimeCopy } from \"./index\"",
        "import { STATIC_RUNTIME_COPY } from \"./locales\"",
        "import type { LocaleRuntimeCopy } from \"./types\""]
    for (const locale of other) {
        for (const file of locale.files) {
            const name = file.slice(0, -3)
            A.push(`import ${identifier(locale.code, name)} from ${quote(`./${locale.code}/${name}`)}`)
        }
    }
    A.push("", "export const ALL_RUNTIME_COPY: Record<string, LocaleRuntimeCopy> = {")
    A.push(`    ...STATIC_RUNTIME_COPY${other.length > 0 ? "," : ""}`)
    other.forEach((locale, index) => {
        A.push(`    ${quote(locale.code)}: {`)
        A.push(`        shared: ${locale.hasShared ? identifier(locale.code, "_shared") : "{ instructions: {}, runner: {}, summary: {} }"},`)
        A.push(`        tasks: { ${locale.tasks.map((task) => `${task}: ${identifier(locale.code, task)}`).join(", ")} }`)
        A.push(`    }${index < other.length - 1 ? "," : ""}`)
    })
    A.push("}", "",
        "// hands every locale but en and de to the lookup, so it answers synchronously",
        "export function provideAllRuntimeCopy(): void {",
        "    for (const [code, copy] of Object.entries(ALL_RUNTIME_COPY)) {",
        "        if (!Object.prototype.hasOwnProperty.call(STATIC_RUNTIME_COPY, code)) provideRuntimeCopy(code, copy)",
        "    }",
        "}",
        "")

    return {
        [OUTPUTS.locales]: L.join("\n"),
        [OUTPUTS.all]: A.join("\n"),
        manifest: Object.fromEntries(locales.map((locale) => [locale.code, { status: locale.status, sharedComplete: locale.sharedComplete, tasks: locale.tasks, complete: locale.complete }]))
    }
}

// the generated text with the line endings of the file it replaces (LF for a new file)
function withLineEndingsOf(text, existing) {
    return existing !== null && existing.includes("\r\n") ? text.replace(/\r?\n/g, "\r\n") : text
}

function readOrNull(filePath) {
    return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : null
}

function outputs(root = DEFAULT_ROOT, options = {}) {
    const rendered = render(root, options)
    return [OUTPUTS.locales, OUTPUTS.all].map((relative) => {
        const filePath = path.join(root, relative)
        const existing = readOrNull(filePath)
        return { relative, filePath, existing, text: withLineEndingsOf(rendered[relative], existing) }
    })
}

module.exports = { render, outputs, withLineEndingsOf, OUTPUTS }

if (require.main === module) {
    const check = process.argv.includes("--check")
    let stale = 0
    for (const { relative, filePath, existing, text } of outputs(DEFAULT_ROOT, { bootstrap: process.argv.includes("--bootstrap") })) {
        if (existing === text) continue
        stale += 1
        if (check) console.error(`${relative} is stale: run node scripts/i18n/generateRuntimeCopyIndex.cjs`)
        else {
            fs.writeFileSync(filePath, text, "utf8")
            console.log(`wrote ${relative}`)
        }
    }
    if (check && stale > 0) process.exitCode = 1
    if (!check && stale === 0) console.log("runtime copy index up to date")
}
