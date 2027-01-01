import assert from "node:assert/strict"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import { BASE_LOCALES, LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { flattenMessages, loadMerged, readMessages, withTestLocale } from "./helpers/messages"

// v0.22.0 (Batch 7, module C): no page in any locale can show a raw key.
// next-intl formats every English message once, with dummy values, over the
// messages as the app loads them for the test-only locale zz (no file, so
// English underneath) and for every preview locale: the error handler is
// never called and no output equals its key path.

interface IcuModule {
    parseIcu(text: string): { ok: boolean; args: string[]; types: Record<string, string>; tags: string[] }
}
const icu = require(path.resolve(process.cwd(), "scripts", "i18n", "icu.cjs")) as IcuModule

const english = flattenMessages(readMessages("en"))

type Translate = ((key: string, values?: Record<string, unknown>) => string) & {
    markup: (key: string, values?: Record<string, unknown>) => string
}

function dummyValues(text: string): { values: Record<string, unknown>; tags: boolean } {
    const parsed = icu.parseIcu(text)
    const values: Record<string, unknown> = {}
    for (const name of parsed.args) {
        const type = parsed.types[name]
        if (type === "plural" || type === "selectordinal" || type === "number") values[name] = 2
        else if (type === "date" || type === "time") values[name] = new Date(Date.UTC(2026, 10, 8))
        else values[name] = "other"
    }
    for (const tag of parsed.tags) values[tag] = (chunks: string) => `[${chunks}]`
    return { values, tags: parsed.tags.length > 0 }
}

function checkLocale(locale: string) {
    const errors: string[] = []
    const t = createTranslator({
        locale: LOCALE_REGISTRY[locale as keyof typeof LOCALE_REGISTRY]?.bcp47 ?? "en",
        messages: loadMerged(locale) as never,
        onError: (error: { code: string; message: string }) => {
            errors.push(`${error.code}: ${error.message}`)
        }
    }) as unknown as Translate
    // a locale may write a label exactly as its key's last segment (Hebrew age ranges with a plain hyphen)
    const own = flattenMessages(loadMerged(locale) as never) as Record<string, string>
    for (const [key, text] of Object.entries(english)) {
        const { values, tags } = dummyValues(text)
        const output = tags ? t.markup(key, values) : t(key, values)
        assert.equal(typeof output, "string", `${locale}: ${key}`)
        assert.notEqual(output, key, `${locale}: ${key} shows its key`)
        const lastSegment = key.split(".").pop()
        if (text !== lastSegment && own[key] !== lastSegment) assert.notEqual(output, lastSegment, `${locale}: ${key} shows its last segment (the fallback for a broken message)`)
    }
    assert.deepEqual(errors, [], `${locale}: next-intl reported errors`)
}

test("every English message formats without an error and never as its key, for the test-only locale zz", () => {
    withTestLocale("zz", "preview", () => checkLocale("zz"))
})

test("the same for every further locale, live or preview (merged over English)", () => {
    const previews = Object.values(LOCALE_REGISTRY).filter((info) => (info.status as string) !== "pseudo" && !(BASE_LOCALES as readonly string[]).includes(info.code)).map((info) => info.code)
    assert.ok(previews.length > 0)
    for (const locale of previews) checkLocale(locale)
})
