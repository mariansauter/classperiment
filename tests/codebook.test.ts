import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { TASK_COLUMN_DESCRIPTIONS, columnDescriptionsFor } from "../src/lib/codebook/columnDescriptions"
import { TASK_SUMMARY_COLUMNS, summaryColumnSetFor } from "../src/lib/codebook/summaryColumns"
import { currentTaskVersion } from "../src/lib/taskVersionCompat"
import { functionSource, fingerprintOf } from "./helpers/codebookFingerprint"

// v0.25.0 (owner decisions 1 and 2): the codebook describes a summary column
// only where the description was checked against the code that computes it.
// These tests keep that true: a described column must exist, the task version
// must still be the one the descriptions were written for, and the summary
// function must still be the code they were checked against.

const TASKS_DIR = path.join(process.cwd(), "src", "lib", "tasks")

function findTaskFile(name: string, dir = TASKS_DIR): string | undefined {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
            const found = findTaskFile(name, full)
            if (found) return found
        } else if (entry.name === name) {
            return full
        }
    }
    return undefined
}

// every set of descriptions with the version it was checked against: a task's
// descriptions of its current standard version, and those of the column sets
// of its other versions (digit span's one-sequence protocol)
function describedSets() {
    return Object.entries(TASK_COLUMN_DESCRIPTIONS).flatMap(([taskName, described]) => [
        { taskName, label: taskName, version: described.version, source: described.source, columns: described.columns },
        ...Object.entries(described.otherVersions ?? {}).map(([version, other]) => ({ taskName, label: `${taskName} ${version}`, version, source: other.source, columns: other.columns }))
    ])
}

test("codebook: every described task exists and its descriptions name its current standard version", () => {
    for (const [taskName, described] of Object.entries(TASK_COLUMN_DESCRIPTIONS)) {
        assert.ok(Object.prototype.hasOwnProperty.call(TASK_SUMMARY_COLUMNS, taskName), `${taskName}: not a task of the column list`)
        assert.equal(
            described.version,
            currentTaskVersion(taskName),
            `${taskName}: the descriptions were checked for version ${described.version}, the task now runs ${currentTaskVersion(taskName)}; check every description against the new version, then set the version`
        )
    }
})

test("codebook: the descriptions of another version belong to a column set of the task that the current standard version does not use", () => {
    let others = 0
    for (const [taskName, described] of Object.entries(TASK_COLUMN_DESCRIPTIONS)) {
        const current = summaryColumnSetFor(taskName, described.version)
        for (const version of Object.keys(described.otherVersions ?? {})) {
            others += 1
            assert.notEqual(version, currentTaskVersion(taskName), `${taskName}: ${version} is the current standard version; its descriptions belong in the task's columns`)
            const set = summaryColumnSetFor(taskName, version)
            assert.ok(set, `${taskName}: no column set for version ${version}`)
            assert.notEqual(set, current, `${taskName}: version ${version} shares the column set of version ${described.version}`)
        }
    }
    assert.ok(others >= 1, "digit span describes its version 1.0")
})

test("codebook: every described column is a summary column of the described version", () => {
    for (const { taskName, label, version, columns } of describedSets()) {
        const set = summaryColumnSetFor(taskName, version)
        assert.ok(set, `${label}: no column set for version ${version}`)
        const keys = new Set(set.columns.map(([key]) => key))
        for (const key of Object.keys(columns)) {
            assert.ok(keys.has(key), `${label}: ${key} is described but is not a column of version ${version}`)
        }
    }
})

test("codebook: the summary functions still have the code the descriptions were checked against", () => {
    const changed: string[] = []
    for (const { label, source } of describedSets()) {
        // the task's own file first, then the shared code it names (v0.33.1)
        const texts = [{ file: source.file, functions: source.functions }, ...(source.shared ?? [])].flatMap((part) => {
            const file = findTaskFile(part.file)
            assert.ok(file, `${label}: no file ${part.file} under src/lib/tasks`)
            const text = fs.readFileSync(file, "utf8")
            return part.functions.map((name) => functionSource(text, name))
        })
        const fingerprint = fingerprintOf(texts)
        if (fingerprint !== source.fingerprint) changed.push(`${label}: ${source.fingerprint} -> ${fingerprint}`)
    }
    assert.deepEqual(
        changed,
        [],
        "A summary function changed. Check the task's column descriptions against the new code, then put the new fingerprint into src/lib/codebook/columnDescriptions.ts:\n" + changed.join("\n")
    )
})

test("codebook: descriptions are filled in both languages and written without dashes as punctuation", () => {
    for (const { label, columns } of describedSets()) {
        for (const [key, description] of Object.entries(columns)) {
            for (const language of ["en", "de"] as const) {
                const text = description[language]
                assert.ok(text.trim().length > 0, `${label}.${key}: empty ${language} text`)
                assert.doesNotMatch(text, /—|–| - /, `${label}.${key} (${language}): dash as punctuation`)
                assert.equal(text, text.trim(), `${label}.${key} (${language}): leading or trailing space`)
                assert.doesNotMatch(text, / {2}/, `${label}.${key} (${language}): double space`)
            }
        }
    }
})

test("codebook: German percentages keep a no-break space before the percent sign", () => {
    for (const { label, columns } of describedSets()) {
        for (const [key, description] of Object.entries(columns)) {
            assert.doesNotMatch(description.de, /\d( )?%/, `${label}.${key}: German percentage without a no-break space`)
        }
    }
})

test("codebook: the lookup knows the described tasks and nothing else", () => {
    assert.equal(columnDescriptionsFor("stroop_short")?.version, "1.0")
    assert.equal(columnDescriptionsFor("no_such_task"), undefined)
    assert.equal(columnDescriptionsFor("constructor"), undefined)
    assert.equal(columnDescriptionsFor("__proto__"), undefined)
})

test("codebook: the fingerprint ignores layout and line endings but not code", () => {
    const module = "export function f(a: number) {\n    return a + 1\n}\n\nfunction g() {\n}\n"
    const crlf = module.replace(/\n/g, "\r\n")
    assert.equal(functionSource(module, "f"), "export function f(a: number) {\n    return a + 1\n}")
    assert.equal(fingerprintOf([functionSource(module, "f")]), fingerprintOf([functionSource(crlf, "f")]))
    assert.notEqual(fingerprintOf([functionSource(module, "f")]), fingerprintOf([functionSource(module.replace("a + 1", "a + 2"), "f")]))
    assert.throws(() => functionSource(module, "h"))
})
