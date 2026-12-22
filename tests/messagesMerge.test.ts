import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    createLocaleMessagesMerger,
    createMessagesLoader,
    mergeLocaleMessages,
    type MessageTree,
    type MessagesImporter
} from "../src/lib/i18nMessages"
import { localeInfo } from "../src/lib/locale/info"
import { applyPseudoMessages } from "../src/lib/locale/pseudo"

// v0.22.0 (Batch 7, module A): the request config merges synchronously with
// mergeLocaleMessages(); loadMessages() takes the same step after its two
// awaited imports. One merge path: both give the same messages for every
// kind of locale (live, preview without a file, pseudo, unknown).

const messagesDir = path.resolve(process.cwd(), "messages")

function readMessages(locale: string): MessageTree | null {
    const file = path.join(messagesDir, `${locale}.json`)
    if (!fs.existsSync(file)) return null
    return JSON.parse(fs.readFileSync(file, "utf8").replace(/^﻿/, "")) as MessageTree
}

// one object per file, as the bundler hands them over
const fileCache = new Map<string, MessageTree | null>()
const fsImporter: MessagesImporter = async (locale) => {
    if (!fileCache.has(locale)) fileCache.set(locale, readMessages(locale))
    return fileCache.get(locale) ?? null
}

const loadMessages = createMessagesLoader(fsImporter)

test("mergeLocaleMessages gives what loadMessages gives: en, de, fr (a sparse file or none), fr-XA (pseudo), zz (unknown)", async () => {
    const en = (await fsImporter("en")) as MessageTree
    for (const locale of ["en", "de", "fr", "fr-XA", "zz"]) {
        const own = await fsImporter(locale)
        const merged = mergeLocaleMessages(locale, own, en)
        const loaded = await loadMessages(locale)
        assert.deepEqual(merged, loaded, locale)
        // same keys in the same order: the payload the client provider gets
        assert.equal(JSON.stringify(merged), JSON.stringify(loaded), locale)
    }
    // en as loaded, whether its own import is passed (the request config) or not
    assert.equal(mergeLocaleMessages("en", en, en), en)
    assert.equal(mergeLocaleMessages("en", null, en), en)
    // an unknown code is English as loaded
    assert.equal(mergeLocaleMessages("zz", null, en), en)
    // de over English changes nothing: exactly the committed file
    assert.equal(JSON.stringify(mergeLocaleMessages("de", await fsImporter("de"), en)), JSON.stringify(await fsImporter("de")))
    // a locale without a file (as the request config's catch passes it): every English leaf
    assert.deepEqual(mergeLocaleMessages("fr", null, en), en)
})

test("mergeLocaleMessages is memoised while both files stay the same objects", () => {
    const merge = createLocaleMessagesMerger()
    const english: MessageTree = { a: "A", group: { b: "B" } }
    const own: MessageTree = { group: { b: "Ḃ" } }
    const first = merge("fr", own, english)
    assert.deepEqual(first, { a: "A", group: { b: "Ḃ" } })
    assert.equal(merge("fr", own, english), first)
    // a changed file (development) is merged again
    const changed: MessageTree = { a: "Á" }
    assert.deepEqual(merge("fr", changed, english), { a: "Á", group: { b: "B" } })
    const newEnglish: MessageTree = { a: "A2", group: { b: "B2" } }
    assert.deepEqual(merge("fr", changed, newEnglish), { a: "Á", group: { b: "B2" } })
    // the pseudo locale has no file: English through its transform (W4: src/lib/locale/pseudo.ts)
    assert.deepEqual(merge("fr-XA", null, english), applyPseudoMessages(english, localeInfo("fr-XA")))
    assert.notDeepEqual(merge("fr-XA", null, english), english)
})

test("the request config has no merge code of its own", () => {
    // the code without its line comments (they name the loader on purpose)
    const source = fs
        .readFileSync(path.resolve(process.cwd(), "src", "lib", "i18nRequest.ts"), "utf8")
        .split(/\r?\n/)
        .filter((line) => !/^\s*\/\//.test(line))
        .join("\n")
    assert.match(source, /mergeLocaleMessages\(locale, own, /)
    assert.doesNotMatch(source, /\bmergeMessages\b|\bapplyPseudoMessages\b|\bloadMessages\b/)
})
