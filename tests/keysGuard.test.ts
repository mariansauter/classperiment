import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import de from "../messages/de.json"
import en from "../messages/en.json"
import { codeForToken, keyLabel, toToken } from "../src/lib/keys"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, module D): the key guards. Every runner reads its response
// keys through src/lib/keys.ts; only keys.ts reads KeyboardEvent.code; no
// runner upper-cases event.key or passes it raw to handleInput; the key labels
// come from keyLabel.

const ROOT = path.resolve(__dirname, "..", "..")
const SRC = path.join(ROOT, "src")
const TASKS = path.join(SRC, "lib", "tasks")

function sourceFiles(dir: string, skip: (file: string) => boolean = () => false): string[] {
    const out: string[] = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name)
        if (skip(file)) continue
        if (entry.isDirectory()) out.push(...sourceFiles(file, skip))
        else if (/\.(ts|tsx)$/.test(entry.name)) out.push(file)
    }
    return out
}

const isRuntimeCopy = (file: string) => file.split(path.sep).includes("runtimeCopy")
// the code of a file without its comments (line comments and block comments)
function codeOf(file: string): string {
    return fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1")
}
const rel = (file: string) => path.relative(ROOT, file).split(path.sep).join("/")

test("no runner upper-cases event.key or passes event.key raw to handleInput", () => {
    const offenders: string[] = []
    for (const file of sourceFiles(TASKS, isRuntimeCopy)) {
        const code = codeOf(file)
        if (/\.key\.toUpperCase\(\)/.test(code)) offenders.push(`${rel(file)}: .key.toUpperCase()`)
        if (/handleInput\((e|event)\.key\)/.test(code)) offenders.push(`${rel(file)}: handleInput(e.key)`)
        if (/handleResponseKey\((e|event)\.key\)/.test(code)) offenders.push(`${rel(file)}: handleResponseKey(event.key)`)
        if (/\b(event|e|ev|evt)\.key\.toLowerCase\(\)/.test(code)) offenders.push(`${rel(file)}: event.key.toLowerCase()`)
    }
    assert.deepEqual(offenders, [])
})

test("only src/lib/keys.ts reads KeyboardEvent.code; no code literal outside it", () => {
    const keysFile = path.join(SRC, "lib", "keys.ts")
    const reads: string[] = []
    const literals: string[] = []
    for (const file of sourceFiles(SRC, isRuntimeCopy)) {
        if (file === keysFile) continue
        const code = codeOf(file)
        if (/\b(event|e|ev|evt|nativeEvent|keyEvent|keyboardEvent)\.code\b/.test(code)) reads.push(rel(file))
        if (/["'`](Key[A-Z]|Digit[0-9]|Numpad[0-9]|NumpadEnter)["'`]/.test(code)) literals.push(rel(file))
    }
    assert.deepEqual(reads, [], "event.code read outside keys.ts")
    assert.deepEqual(literals, [], "a KeyboardEvent.code literal outside keys.ts")
    assert.ok(/\.code\b/.test(fs.readFileSync(keysFile, "utf8")), "keys.ts itself reads it")
})

test("every responseButtons key in taskMetadata is a letter or digit token with a non-empty, unchanged label", () => {
    let count = 0
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const lists = [definition.responseButtons ?? []]
        if (definition.responseButtonsFor) {
            for (const assignment of [null, { keyMapping: "positiveLeft" }, { keyMapping: "positiveRight" }]) lists.push(definition.responseButtonsFor(assignment) ?? [])
        }
        for (const button of lists.flat()) {
            count++
            const token = toToken(button.key)
            assert.ok(token !== null && token.length === 1, `${taskName}: ${button.key}`)
            // the instructions pill renders keyLabel(button.key): byte-identical to the raw key
            assert.equal(keyLabel(button.key), button.key, `${taskName}: ${button.key}`)
            assert.ok(codeForToken(button.key) !== null, `${taskName}: ${button.key}`)
        }
    }
    assert.ok(count >= 34 * 1, String(count))
})

test("KEY_HINTS and keyHint props go through keyLabel; their tokens have a label", () => {
    const literalHints: string[] = []
    for (const file of sourceFiles(TASKS, isRuntimeCopy)) {
        const code = codeOf(file)
        for (const match of code.matchAll(/const KEY_HINTS = ([^\n]+)/g)) {
            assert.match(match[1], /^\w+\.map\(\(\[token\]\) => keyLabel\(token\)\)$/, `${rel(file)}: ${match[1]}`)
        }
        for (const match of code.matchAll(/keyHint=("[^"]*"|\{[^}\n]*\}+)/g)) {
            const value = match[1]
            if (!/^\{(keyLabel\(|KEY_HINTS\[|hint\})/.test(value)) literalHints.push(`${rel(file)}: keyHint=${value}`)
        }
        // the tokens behind a KEY_HINTS list
        for (const match of code.matchAll(/const FIELD_KEYS: ReadonlyArray<readonly string\[\]> = (\[\[.*?\]\])\n/g)) {
            for (const entries of JSON.parse(match[1]) as string[][]) {
                for (const token of entries) assert.notEqual(keyLabel(token), "", `${rel(file)}: ${token}`)
                // the hints call keyLabel without a translator: a named key there would show its English name on /de
                for (const token of entries) assert.match(token, /^[a-z0-9]$/, `${rel(file)}: ${token} needs keyLabel(token, t)`)
            }
        }
    }
    assert.deepEqual(literalHints, [])
})

const KEY_NAMES = ["space", "enter", "escape", "backspace", "tab", "arrowleft", "arrowright", "arrowup", "arrowdown", "home", "end", "pageup", "pagedown"]

test("common.keys.* exists in en and de, in the same order, and keyLabel's English fallback equals en", () => {
    const enKeys = (en as { common: { keys: Record<string, string> } }).common.keys
    const deKeys = (de as { common: { keys: Record<string, string> } }).common.keys
    assert.deepEqual(Object.keys(enKeys), KEY_NAMES)
    assert.deepEqual(Object.keys(deKeys), KEY_NAMES)
    for (const name of KEY_NAMES) {
        assert.ok(enKeys[name].length > 0 && deKeys[name].length > 0, name)
        assert.equal(keyLabel(name), enKeys[name], `fallback ${name}`)
        assert.equal(keyLabel(name, (key) => (key === `common.keys.${name}` ? deKeys[name] : "?")), deKeys[name])
    }
})
