import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import ts from "typescript"

import { BASE_LOCALES } from "../src/lib/locale/registry"

// v0.22.0 (Batch 7, B1): the en/de bundle stays as it was. The DOM rewrite
// (runtimeLocalization.tsx) and the lookup reach the dictionaries of the base
// locales (en, de) through static imports and every other locale (the live
// fr, es, it, pt-BR, pl, tr, ja and hu too) only through the dynamic
// import() calls of the generated locales.ts; the test-only eager entry
// (all.ts) and the English template are never part of the app's graph.

const ROOT = process.cwd()
const SRC = path.join(ROOT, "src")
const COPY_DIR = path.join(SRC, "lib", "tasks", "runtimeCopy")

function resolveModule(fromFile: string, specifier: string): string | null {
    let base: string
    if (specifier.startsWith("@/")) base = path.join(SRC, specifier.slice(2))
    else if (specifier.startsWith(".")) base = path.resolve(path.dirname(fromFile), specifier)
    else return null
    for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
    }
    throw new Error(`${path.relative(ROOT, fromFile)}: cannot resolve ${specifier}`)
}

// the static value imports and re-exports of one file (type-only ones and
// dynamic import() calls are not part of the bundle's static graph)
function staticImports(file: string): string[] {
    const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
    const result: string[] = []
    for (const statement of source.statements) {
        if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
            if (statement.importClause?.isTypeOnly) continue
            const named = statement.importClause?.namedBindings
            if (statement.importClause && !statement.importClause.name && named && ts.isNamedImports(named) && named.elements.length > 0 && named.elements.every((element) => element.isTypeOnly)) continue
            result.push(statement.moduleSpecifier.text)
        } else if (ts.isExportDeclaration(statement) && statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)) {
            if (statement.isTypeOnly) continue
            result.push(statement.moduleSpecifier.text)
        }
    }
    return result
}

function staticGraph(entries: string[]): Set<string> {
    const seen = new Set<string>()
    const queue = entries.map((entry) => path.join(ROOT, entry))
    while (queue.length > 0) {
        const file = queue.shift() as string
        if (seen.has(file)) continue
        seen.add(file)
        for (const specifier of staticImports(file)) {
            const resolved = resolveModule(file, specifier)
            if (resolved && !seen.has(resolved)) queue.push(resolved)
        }
    }
    return seen
}

function relative(file: string): string {
    return path.relative(ROOT, file).split(path.sep).join("/")
}

test("the DOM rewrite, the lookup and the task pages reach no non-live dictionary, no test-only entry and no template statically", () => {
    const graph = staticGraph([
        "src/lib/tasks/runtimeLocalization.tsx",
        "src/lib/tasks/runtimeCopy/index.ts",
        "src/lib/tasks/runtimeCopy.ts",
        "src/app/_screens/task-page.tsx",
        "src/app/_screens/try-task-page.tsx"
    ])
    const inCopy = [...graph].filter((file) => file.startsWith(COPY_DIR + path.sep)).map(relative).sort()
    // the guard looks where it should: the German tables are in the graph
    assert.ok(inCopy.includes("src/lib/tasks/runtimeCopy/de/_shared.ts"))
    assert.ok(inCopy.includes("src/lib/tasks/runtimeCopy/de/flanker.ts"))
    for (const file of inCopy) {
        assert.notEqual(file, "src/lib/tasks/runtimeCopy/all.ts", "the test-only eager entry")
        assert.ok(!file.includes("/_template/"), file)
        const folder = /^src\/lib\/tasks\/runtimeCopy\/([^/]+)\//.exec(file)?.[1]
        if (folder) assert.ok((BASE_LOCALES as readonly string[]).includes(folder), `${file}: a dictionary other than en's and de's in the static graph`)
    }
})

test("locales.ts imports only base-locale folders (de) statically; every other folder, live or preview, only through import()", () => {
    const file = path.join(COPY_DIR, "locales.ts")
    for (const specifier of staticImports(file)) {
        const folder = /^\.\/([^/]+)\//.exec(specifier)?.[1]
        if (folder) assert.ok((BASE_LOCALES as readonly string[]).includes(folder), `static import ${specifier}`)
    }
    const folders = fs.readdirSync(COPY_DIR, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !entry.name.startsWith("_")).map((entry) => entry.name)
    const source = fs.readFileSync(file, "utf8")
    for (const folder of folders.filter((name) => !(BASE_LOCALES as readonly string[]).includes(name))) {
        assert.match(source, new RegExp(`import\\("\\./${folder}/`), `${folder} is loaded on demand`)
    }
    // no app file imports the test-only entry
    const offenders: string[] = []
    const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name)
            if (entry.isDirectory()) walk(full)
            else if (/\.(ts|tsx)$/.test(entry.name) && full !== path.join(COPY_DIR, "all.ts")) {
                for (const specifier of staticImports(full)) {
                    const resolved = resolveModule(full, specifier)
                    if (resolved === path.join(COPY_DIR, "all.ts")) offenders.push(relative(full))
                }
            }
        }
    }
    walk(SRC)
    assert.deepEqual(offenders, [])
})
