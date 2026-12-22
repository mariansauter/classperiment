import assert from "node:assert/strict"
import path from "node:path"
import test from "node:test"

import { flattenMessages, localesWithMessages, readMessages } from "./helpers/messages"

// v0.22.0 (Batch 7, module C): ICU placeholders across languages. Every
// message parses; per key, every locale with its own text uses the same
// argument names and rich-text tags as English (a translation that drops or
// renames {count} breaks the page in that language only); every
// plural/select has an `other` branch. The parser is scripts/i18n/icu.cjs
// (no dependency), also used by the translation import.

interface IcuResult {
    ok: boolean
    error: string | null
    args: string[]
    types: Record<string, string>
    tags: string[]
    selectors: { arg: string; type: string; keys: string[] }[]
}
interface IcuModule {
    parseIcu(text: string): IcuResult
    placeholderSignature(text: string): string[]
    missingOther(text: string): string[]
}
const icu = require(path.resolve(process.cwd(), "scripts", "i18n", "icu.cjs")) as IcuModule

// Known mismatches, each with the module that removes it.
// keys whose placeholder sets differ from English on purpose while a fix is pending (empty since module B2
// made mouselab_search_shape {c2}/{c5} in every locale); an entry is removed as soon as its fix lands
const KNOWN_MISMATCHES = new Set<string>([])

const english = flattenMessages(readMessages("en"))

test("icu parser: arguments, types, plural and select branches, #, tags and quoting", () => {
    const plain = icu.parseIcu("Hello {name}, you have {count, number} points")
    assert.equal(plain.ok, true)
    assert.deepEqual(plain.args, ["count", "name"])
    assert.deepEqual(plain.types, { name: "string", count: "number" })

    const plural = icu.parseIcu("{count, plural, =0 {none} one {# item {who}} other {# items}}")
    assert.equal(plural.ok, true)
    assert.deepEqual(plural.args, ["count", "who"])
    assert.deepEqual(plural.selectors, [{ arg: "count", type: "plural", keys: ["=0", "one", "other"] }])

    // branch words are text, not arguments (the restNote case)
    const rest = icu.parseIcu("The rest {count, plural, one {is} other {are}} hidden")
    assert.deepEqual(rest.args, ["count"])

    const select = icu.parseIcu("{side, select, left {links} right {rechts} other {?}}")
    assert.deepEqual(select.selectors[0].keys, ["left", "right", "other"])
    assert.deepEqual(icu.missingOther("{side, select, left {l} right {r}}"), ["side"])
    assert.deepEqual(icu.missingOther("{n, plural, offset:1 one {a} other {b}}"), [])

    const tags = icu.parseIcu("More on the <link>tutorials page</link> and <b>{n}</b>")
    assert.deepEqual(tags.tags, ["b", "link"])
    assert.deepEqual(icu.placeholderSignature("More on the <link>tutorials page</link> and <b>{n}</b>"), ["<b>", "<link>", "n"])

    // quoting: '' is an apostrophe, '{…}' is literal text
    assert.deepEqual(icu.parseIcu("the authors' OSF project, don''t").args, [])
    assert.deepEqual(icu.parseIcu("literal '{braces}' and {real}").args, ["real"])
    assert.deepEqual(icu.parseIcu("p < .001 and 1 < 2").tags, [])
    assert.deepEqual(icu.parseIcu("{d, date, short} {t, time}").types, { d: "date", t: "time" })

    for (const broken of ["{name", "a } b", "{count, plural, one {x}", "{, x}", "{n, plural, one}"]) {
        assert.equal(icu.parseIcu(broken).ok, false, broken)
    }
})

test("every message of every locale file parses, and every plural/select has an other branch", () => {
    for (const locale of localesWithMessages()) {
        for (const [key, text] of Object.entries(flattenMessages(readMessages(locale)))) {
            const parsed = icu.parseIcu(text)
            assert.equal(parsed.ok, true, `${locale}: ${key}: ${parsed.error}`)
            assert.deepEqual(icu.missingOther(text), [], `${locale}: ${key} lacks an other branch`)
        }
    }
})

test("per key, every locale with its own text uses English's argument names and tags", () => {
    const mismatches: string[] = []
    for (const locale of localesWithMessages().filter((code) => code !== "en")) {
        for (const [key, text] of Object.entries(flattenMessages(readMessages(locale)))) {
            if (!(key in english)) continue
            const ours = icu.placeholderSignature(text)
            const theirs = icu.placeholderSignature(english[key])
            if (JSON.stringify(ours) !== JSON.stringify(theirs)) {
                if (KNOWN_MISMATCHES.has(key)) continue
                mismatches.push(`${locale}: ${key}: ${JSON.stringify(ours)} vs English ${JSON.stringify(theirs)}`)
            }
        }
    }
    assert.deepEqual(mismatches, [])
})

test("the known mismatches are still mismatches (an entry is removed once fixed)", () => {
    const german = flattenMessages(readMessages("de"))
    for (const key of KNOWN_MISMATCHES) {
        assert.ok(key in english, `${key} exists`)
        assert.notDeepEqual(icu.placeholderSignature(german[key]), icu.placeholderSignature(english[key]), `${key} is fixed: remove it from KNOWN_MISMATCHES`)
    }
})
