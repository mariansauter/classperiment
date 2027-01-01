import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "use-intl/core"

import {
    createMessageFallback,
    createMessagesFileImporter,
    createMessagesLoader,
    createMessagesOnError,
    importMessagesFile,
    mergeMessages,
    type MessageTree,
    type MessagesImporter
} from "../src/lib/i18nMessages"
import { bidiMessage } from "../src/lib/locale/bidi"
import { BASE_LOCALES, LOCALE_REGISTRY } from "../src/lib/locale/registry"

// v0.22.0 (Batch 7, S0): messages load with English underneath. A locale
// without a file (fr before its first translation) shows English, never a raw
// key; en and de come out exactly as committed.

const messagesDir = path.resolve(process.cwd(), "messages")

function readMessages(locale: string): MessageTree | null {
    const file = path.join(messagesDir, `${locale}.json`)
    if (!fs.existsSync(file)) return null
    return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\ufeff/, "")) as MessageTree
}

// the files as the bundler hands them over: one object per file, loaded once
const fileCache = new Map<string, MessageTree | null>()
const fsImporter: MessagesImporter = async (locale) => {
    if (!fileCache.has(locale)) fileCache.set(locale, readMessages(locale))
    return fileCache.get(locale) ?? null
}

function leaves(tree: MessageTree, prefix = ""): [string, string][] {
    return Object.entries(tree).flatMap(([key, value]) => {
        const keyPath = prefix ? `${prefix}.${key}` : key
        return typeof value === "string" ? [[keyPath, value] as [string, string]] : leaves(value, keyPath)
    })
}

const loadMessages = createMessagesLoader(fsImporter)
const en = readMessages("en") as MessageTree
const de = readMessages("de") as MessageTree

test("a locale without a file gets every English leaf", async () => {
    // the mechanism, whatever files exist today: a loader whose importer finds no file for fr
    const loadWithoutFile = createMessagesLoader(async (locale) => (locale === "fr" ? null : fsImporter(locale)))
    const fr = await loadWithoutFile("fr")
    assert.deepEqual(leaves(fr), leaves(en))
    // memoised: the same object on the next request
    assert.equal(await loadWithoutFile("fr"), fr)
    // a further locale (live or preview, not en or de) with a sparse file of its own (Batch 8): every English key in the English order,
    // its own text where it has one, English everywhere else
    const english = new Map(leaves(en))
    for (const [code, info] of Object.entries(LOCALE_REGISTRY)) {
        const status: string = info.status
        const own = status !== "pseudo" && !(BASE_LOCALES as readonly string[]).includes(code) ? readMessages(code) : null
        if (!own) continue
        const merged = leaves(await loadMessages(code))
        const ownLeaves = new Map(leaves(own))
        assert.deepEqual(merged.map(([key]) => key), leaves(en).map(([key]) => key), code)
        // Arabic, Persian, Hebrew: with direction marks and the number format of ASCII digits
        const shown = (text: string | undefined) => (text !== undefined && (info.dir as string) === "rtl" ? bidiMessage(text) : text)
        for (const [key, value] of merged) assert.equal(value, shown(ownLeaves.get(key) ?? english.get(key)), `${code} ${key}`)
        for (const key of ownLeaves.keys()) assert.ok(english.has(key), `${code}: ${key} is no English key`)
    }
    // the pseudo locale has no file: every English leaf, through its transform (W4, tests/pseudoLocale.test.ts)
    const pseudo = leaves(await loadMessages("fr-XA"))
    assert.deepEqual(pseudo.map(([key]) => key), leaves(en).map(([key]) => key))
    assert.ok(pseudo.every(([, value]) => value.includes("⟦") || value.startsWith("https://")))
    // an unknown code loads English as it is
    assert.equal(await loadMessages("xx"), await fsImporter("en"))
})

test("en is returned as loaded; de comes out exactly as committed (merge changes nothing)", async () => {
    assert.equal(await loadMessages("en"), await fsImporter("en"))
    const merged = await loadMessages("de")
    assert.deepEqual(leaves(merged).map(([key]) => key), leaves(en).map(([key]) => key))
    assert.deepEqual(leaves(merged), leaves(de))
    // same keys, same order, same texts: the payload the client provider gets is unchanged
    assert.equal(JSON.stringify(merged), JSON.stringify(de))
})

test("the file importer unwraps the module and yields null for a missing file", async () => {
    // the same import the bundled code does, resolved from the project root
    // (the compiled test lives in .test-dist, where messages/ is not copied)
    const fromProject = createMessagesFileImporter((locale) => import(path.join(messagesDir, `${locale}.json`)))
    const loadedEn = await fromProject("en")
    assert.ok(loadedEn, "en.json loads")
    assert.deepEqual(leaves(loadedEn), leaves(en))
    assert.equal(Object.prototype.hasOwnProperty.call(loadedEn, "default"), false)
    assert.deepEqual(leaves((await fromProject("de")) as MessageTree), leaves(de))
    assert.equal(await fromProject("zz"), null)

    // module shapes: a namespace with default, a plain object, nothing usable
    assert.deepEqual(await createMessagesFileImporter(async () => ({ default: { a: "A" }, a: "A" }))("x"), { a: "A" })
    assert.deepEqual(await createMessagesFileImporter(async () => ({ a: "A" }))("x"), { a: "A" })
    assert.equal(await createMessagesFileImporter(async () => "text")("x"), null)
    assert.equal(await createMessagesFileImporter(async () => { throw new Error("Cannot find module") })("x"), null)

    // the default importer's template path, read from the source, points at
    // the project's messages/ folder from src/lib/
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "i18nMessages.ts"), "utf8")
    const template = source.match(/import\(`([^`$]+)\$\{locale\}\.json`\)/)
    assert.ok(template, "template import present")
    assert.equal(path.resolve(process.cwd(), "src", "lib", template[1]), messagesDir)
    // in the test build that path does not exist, so the default importer gives null there
    assert.equal(await importMessagesFile("zz"), null)
})

test("a translator over English-merged messages returns the English strings, never a key path", () => {
    const merged = mergeMessages(en, {})
    const errors: string[] = []
    const t = createTranslator({
        locale: "fr",
        messages: merged as Record<string, unknown>,
        onError: (error) => errors.push(error.message),
        getMessageFallback: createMessageFallback(en)
    }) as unknown as (key: string) => string
    // 50 plain leaves spread over the file (no ICU syntax, so the formatted text equals the source)
    const plain = leaves(en).filter(([, value]) => /^[^{}<>'#]+$/.test(value))
    const step = Math.floor(plain.length / 50)
    const sample = Array.from({ length: 50 }, (_, index) => plain[index * step])
    assert.equal(new Set(sample.map(([key]) => key)).size, 50)
    for (const [key, value] of sample) {
        const text = t(key)
        assert.equal(text, value, key)
        assert.notEqual(text, key)
    }
    assert.deepEqual(errors, [])

    // a key English lacks too: the last segment, never the full path
    assert.equal(t("pages.landing.doesNotExist"), "doesNotExist")
    assert.equal(errors.length, 1)
})

test("getMessageFallback: English text where English has the key, else the last segment", () => {
    const fallback = createMessageFallback({ common: { yes: "Yes", nested: { deep: "Deep" } } })
    assert.equal(fallback({ namespace: "common", key: "yes" }), "Yes")
    assert.equal(fallback({ key: "common.nested.deep" }), "Deep")
    assert.equal(fallback({ namespace: "common", key: "missing.leaf" }), "leaf")
    assert.equal(fallback({ key: "common.nested" }), "nested")
    assert.equal(fallback({ key: "plain" }), "plain")

    // a missing message (as next-intl reports it) gets the English text
    assert.equal(fallback({ error: { code: "MISSING_MESSAGE" }, namespace: "common", key: "yes" }), "Yes")
    // every other error gets the last segment, never the unformatted English source
    const counted = createMessageFallback({ pages: { x: { count: "{count} students" } } })
    for (const code of ["FORMATTING_ERROR", "INVALID_MESSAGE", "INSUFFICIENT_PATH", "INVALID_KEY"]) {
        assert.equal(counted({ error: { code }, namespace: "pages.x", key: "count" }), "count", code)
    }
    assert.equal(counted({ error: { code: "MISSING_MESSAGE" }, namespace: "pages.x", key: "count" }), "{count} students")
})

test("a translator on a German page with a missing ICU argument shows the last segment, not the English source", () => {
    const t = createTranslator({
        locale: "de",
        messages: { pages: { x: { count: "{count} Studierende" } } },
        onError: () => undefined,
        getMessageFallback: createMessageFallback({ pages: { x: { count: "{count} students" } } })
    }) as unknown as (key: string, values?: Record<string, unknown>) => string
    assert.equal(t("pages.x.count", { count: 3 }), "3 Studierende")
    // values without the one the message needs: a formatting error
    assert.equal(t("pages.x.count", { total: 3 }), "count")
})

test("mergeMessages: overlay wins on leaves, empty means missing, unknown keys are dropped", () => {
    const base: MessageTree = { a: "A", group: { b: "B", c: "C" }, d: "D" }
    const warnings: string[] = []
    const merged = mergeMessages(base, { group: { c: "Ç", z: "unknown" }, a: "", d: "Δ", extra: "x", e: { f: "g" } }, (message) => warnings.push(message))
    assert.deepEqual(merged, { a: "A", group: { b: "B", c: "Ç" }, d: "Δ" })
    // English key order
    assert.deepEqual(Object.keys(merged), ["a", "group", "d"])
    assert.deepEqual(warnings.sort(), [
        "messages: e does not exist in English; dropped",
        "messages: extra does not exist in English; dropped",
        "messages: group.z does not exist in English; dropped"
    ])
    // the inputs stay untouched
    assert.deepEqual(base, { a: "A", group: { b: "B", c: "C" }, d: "D" })
})

test("mergeMessages: a different shape keeps English", () => {
    const warnings: string[] = []
    const merged = mergeMessages({ a: "A", group: { b: "B" } }, { a: { x: "y" }, group: "flat" }, (message) => warnings.push(message))
    assert.deepEqual(merged, { a: "A", group: { b: "B" } })
    assert.equal(warnings.length, 2)
    assert.deepEqual(mergeMessages({ a: "A" }, null, () => assert.fail("no warning for a missing file")), { a: "A" })
    assert.deepEqual(mergeMessages({ a: "A" }, ["x"], () => undefined), { a: "A" })
})

test("onError: a missing message is reported once per key in development and never in production", () => {
    const warned: string[] = []
    const logged: unknown[] = []
    const development = createMessagesOnError({ production: false, warn: (message) => warned.push(message), log: (error) => logged.push(error) })
    development({ code: "MISSING_MESSAGE", message: "MISSING_MESSAGE: common.x (fr)" })
    development({ code: "MISSING_MESSAGE", message: "MISSING_MESSAGE: common.x (fr)" })
    development({ code: "MISSING_MESSAGE", message: "MISSING_MESSAGE: common.y (fr)" })
    assert.deepEqual(warned, ["MISSING_MESSAGE: common.x (fr)", "MISSING_MESSAGE: common.y (fr)"])
    assert.equal(logged.length, 0)

    const production = createMessagesOnError({ production: true, warn: (message) => warned.push(message), log: (error) => logged.push(error) })
    production({ code: "MISSING_MESSAGE", message: "MISSING_MESSAGE: common.z (fr)" })
    assert.equal(warned.length, 2)

    // other errors are logged as next-intl's default does
    const formatting = { code: "FORMATTING_ERROR", message: "FORMATTING_ERROR: x" }
    production(formatting)
    development(formatting)
    assert.deepEqual(logged, [formatting, formatting])
})
