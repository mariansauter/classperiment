import assert from "node:assert/strict"
import test from "node:test"

import { LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { ALL_LOCALES, BASE_LOCALES, flattenMessages, loadMerged, localesWithMessages, readMessages, withTestLocale } from "./helpers/messages"

// v0.22.0 (Batch 7, module C): the message files for N locales. The base
// locales (en, de) are leaf-complete, exactly as the smoke check demanded
// for de; every further locale's file (live or preview) is sparse and holds no key English
// lacks; and the messages as the app loads them (the file merged over
// English) hold every English leaf for every registered locale, so no page
// can show a raw key.

const english = flattenMessages(readMessages("en"))
const englishKeys = Object.keys(english)

test("every base locale (en, de) has exactly the leaf keys of English", () => {
    assert.deepEqual([...BASE_LOCALES], ["en", "de"])
    for (const locale of BASE_LOCALES) {
        const own = Object.keys(flattenMessages(readMessages(locale)))
        assert.deepEqual(own.slice().sort(), englishKeys.slice().sort(), `${locale}: leaf keys`)
        for (const [key, text] of Object.entries(flattenMessages(readMessages(locale)))) assert.ok(text.trim().length > 0, `${locale}: ${key} is empty`)
    }
})

test("every registered locale with a file has no key outside English, and its texts are strings", () => {
    const withFiles = localesWithMessages()
    assert.ok(withFiles.includes("en") && withFiles.includes("de"))
    for (const locale of withFiles) {
        const raw = readMessages(locale)
        for (const key of Object.keys(flattenMessages(raw))) assert.ok(key in english, `${locale}: ${key} does not exist in English`)
        // no arrays or numbers anywhere: next-intl reads strings and groups only
        const walk = (node: unknown, keyPath: string) => {
            if (typeof node === "string") return
            assert.ok(node !== null && typeof node === "object" && !Array.isArray(node), `${locale}: ${keyPath} is neither a text nor a group`)
            for (const [key, value] of Object.entries(node as Record<string, unknown>)) walk(value, keyPath ? `${keyPath}.${key}` : key)
        }
        walk(raw, "")
    }
})

test("the merged messages hold every English leaf for every registered locale (and for the test-only zz)", () => {
    const check = (locale: string) => {
        const merged = flattenMessages(loadMerged(locale))
        assert.deepEqual(Object.keys(merged), englishKeys, `${locale}: English key order and completeness`)
        for (const key of englishKeys) assert.ok(merged[key].length > 0, `${locale}: ${key}`)
    }
    for (const locale of ALL_LOCALES) check(locale)
    withTestLocale("zz", "preview", () => check("zz"))
    // a locale without a file reads English throughout; the pseudo locale is
    // English through its transform (W4), so for it only the keys above count
    for (const locale of ALL_LOCALES.filter((code) => !localesWithMessages().includes(code))) {
        assert.equal(LOCALE_REGISTRY[locale].status === "live", false, `${locale}: a live locale needs a file`)
        if (LOCALE_REGISTRY[locale].status === "pseudo") continue
        assert.deepEqual(flattenMessages(loadMerged(locale)), english, `${locale}: English underneath`)
    }
})
