// Generates the material index src/lib/tasks/material/languages.ts from the
// material specs (v0.22.0, Batch 7, module B2): per task the languages it has
// material in, the version strings, the fallback, the kinds, whenMissing and
// pooling, but no material. The catalogue badge, the notice and the tests
// read the index, so no central module imports the 40 materials files (the
// bundle rule). Every spec is an export named *_MATERIAL_SPEC in
//   src/lib/tasks/*Materials.ts
//   src/lib/tasks/serialPositionLogic.ts, src/lib/tasks/contingencyLearningLogic.ts
//   src/lib/tasks/material/neutralSpecs.ts (the tasks without a materials file)
// The sources are transpiled with TypeScript and run in a vm with a small
// CommonJS loader for their relative imports (no package imports). Sorted by
// task name; deterministic; a file keeps its line endings.
// tests/materialIndex.test.ts asserts that a run changes nothing.
//
// usage: node scripts/i18n/generateMaterialIndex.cjs           (writes)
//        node scripts/i18n/generateMaterialIndex.cjs --check   (exit 1 when stale)

const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const ts = require("typescript")

const DEFAULT_ROOT = path.resolve(__dirname, "..", "..")
const TASKS_DIR = path.join("src", "lib", "tasks")
const OUTPUT = path.join(TASKS_DIR, "material", "languages.ts")
const EXTRA_SOURCES = [
    path.join(TASKS_DIR, "serialPositionLogic.ts"),
    path.join(TASKS_DIR, "contingencyLearningLogic.ts"),
    path.join(TASKS_DIR, "material", "neutralSpecs.ts")
]

// the spec files, in a fixed order
function specSources(root) {
    const materials = fs.readdirSync(path.join(root, TASKS_DIR))
        .filter((file) => file.endsWith("Materials.ts"))
        .sort()
        .map((file) => path.join(TASKS_DIR, file))
    return [...materials, ...EXTRA_SOURCES]
}

// a CommonJS loader for TypeScript files with relative imports; the index
// itself is stubbed (it is what this script writes)
function createLoader(root) {
    const cache = new Map()
    const indexFile = path.join(root, OUTPUT)
    function resolveFile(fromFile, request) {
        const base = path.resolve(path.dirname(fromFile), request)
        if (`${base}.ts` === indexFile) return indexFile
        for (const candidate of [`${base}.ts`, path.join(base, "index.ts")]) {
            if (fs.existsSync(candidate)) return candidate
        }
        throw new Error(`${path.relative(root, fromFile)}: cannot resolve ${request}`)
    }
    function load(filePath) {
        if (filePath === indexFile) return { MATERIAL_INDEX: {} }
        if (cache.has(filePath)) return cache.get(filePath).exports
        const module = { exports: {} }
        cache.set(filePath, module)
        const source = fs.readFileSync(filePath, "utf8")
        const transpiled = ts.transpileModule(source, {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }
        }).outputText
        const localRequire = (request) => {
            if (!request.startsWith(".")) throw new Error(`${path.relative(root, filePath)}: package import ${request} (spec files use relative imports only)`)
            return load(resolveFile(filePath, request))
        }
        // enabled.ts reads the preview variable; the specs never depend on it
        const context = { module, exports: module.exports, require: localRequire, process: { env: {} }, Intl, console }
        vm.runInNewContext(transpiled, context, { filename: filePath })
        return module.exports
    }
    return load
}

function collectSpecs(root) {
    const load = createLoader(root)
    const specs = new Map()
    for (const relative of specSources(root)) {
        const exported = load(path.join(root, relative))
        for (const [name, value] of Object.entries(exported)) {
            if (!name.endsWith("_MATERIAL_SPEC")) continue
            if (!value || typeof value.taskName !== "string" || !Array.isArray(value.variants)) throw new Error(`${relative}: ${name} is no material spec`)
            if (specs.has(value.taskName)) throw new Error(`${relative}: ${value.taskName} has a second spec (${name}; first in ${specs.get(value.taskName).source})`)
            specs.set(value.taskName, { spec: value, source: relative, name })
        }
    }
    return specs
}

const quote = (value) => JSON.stringify(value)
const list = (values) => `[${values.map(quote).join(", ")}]`

function render(root = DEFAULT_ROOT) {
    const specs = collectSpecs(root)
    const names = [...specs.keys()].sort()
    const rows = names.map((taskName) => {
        const { spec } = specs.get(taskName)
        const languages = spec.variants.map((variant) => variant.language)
        const versions = spec.variants.map((variant) => variant.version).filter((version) => version !== "")
        return `    ${quote(taskName)}: { languages: ${list(languages)}, versions: ${list([...new Set(versions)])}, fallback: ${quote(spec.fallback)}, kinds: ${list(spec.kinds)}, whenMissing: ${quote(spec.whenMissing)}, pooling: ${quote(spec.pooling)} }`
    })
    const text = [
        "// GENERATED by scripts/i18n/generateMaterialIndex.cjs from the material specs",
        "// (*_MATERIAL_SPEC in src/lib/tasks/*Materials.ts, serialPositionLogic.ts,",
        "// contingencyLearningLogic.ts and material/neutralSpecs.ts). Do not edit;",
        "// run the script after changing a spec. No material here, only what the",
        "// catalogue, the notice and the tests need.",
        "",
        'import type { MaterialIndexEntry } from "./types"',
        "",
        "export const MATERIAL_INDEX: Readonly<Record<string, MaterialIndexEntry>> = {",
        rows.join(",\n"),
        "}",
        ""
    ].join("\n")
    return { text, tasks: names, sources: Object.fromEntries(names.map((taskName) => [taskName, specs.get(taskName).source])) }
}

function withLineEndingsOf(text, existing) {
    return existing !== null && existing.includes("\r\n") ? text.replace(/\r?\n/g, "\r\n") : text
}

function output(root = DEFAULT_ROOT) {
    const filePath = path.join(root, OUTPUT)
    const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : null
    return { filePath, existing, text: withLineEndingsOf(render(root).text, existing) }
}

module.exports = { render, output, OUTPUT }

if (require.main === module) {
    const check = process.argv.includes("--check")
    const { filePath, existing, text } = output()
    if (check) {
        if (existing !== text) {
            console.error(`${OUTPUT} is stale: run node scripts/i18n/generateMaterialIndex.cjs`)
            process.exitCode = 1
        } else {
            console.log(`${OUTPUT} is up to date`)
        }
    } else if (existing !== text) {
        fs.writeFileSync(filePath, text, "utf8")
        console.log(`wrote ${OUTPUT}`)
    } else {
        console.log(`${OUTPUT} unchanged`)
    }
}
