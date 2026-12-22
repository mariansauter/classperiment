import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { computeLocaleFormatGolden, serialiseGolden } from "./localeFormatGoldenCases"

// v0.22.0 (Batch 7, module A): byte-identity of every en/de formatter while
// the formatting moves onto the locale registry. The fixture was captured
// from the unchanged seed (37e14d6) before module A's first refactor; it is
// never regenerated to make this test pass. A deliberate change of an en/de
// output is an owner decision (DECISIONS-B7 section 11), not a fixture update.
// v0.31.0: a new task (visual_foraging) joined the catalogue, so the two
// catalogue orders (catalogOrder|en, catalogOrder|de) hold its name; a script
// that stops at any other differing key wrote those two strings.

const FIXTURE = path.resolve(process.cwd(), "tests", "fixtures", "localeFormat.golden.json")

function readFixture(): Record<string, string> {
    return JSON.parse(fs.readFileSync(FIXTURE, "utf8")) as Record<string, string>
}

test("golden: every en/de formatter gives exactly the strings captured from the v0.22 seed", () => {
    const expected = readFixture()
    const actual = computeLocaleFormatGolden()
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort())
    for (const key of Object.keys(expected)) {
        assert.equal(actual[key], expected[key], key)
    }
})

test("golden: the fixture file is the canonical serialisation (explicit code points, no raw non-ASCII)", () => {
    const text = fs.readFileSync(FIXTURE, "utf8").replace(/\r\n/g, "\n")
    assert.equal(text, serialiseGolden(readFixture()))
    assert.doesNotMatch(text, /[^\x20-\x7e\n]/)
})

test("golden: the fixture pins the typographic characters as code points", () => {
    const fixture = readFixture()
    const all = Object.values(fixture).join("\n")
    // the presenter's real minus sign and the German no-break space before €
    assert.ok(all.includes("−"), "U+2212 minus sign")
    assert.ok(all.includes(" "), "U+00A0 no-break space")
    // en-GB and de-DE never produce the narrow no-break space (fr-FR does)
    assert.ok(!all.includes(" "), "no U+202F in en/de")
    assert.equal(JSON.parse(fixture["formatPValue|\"de\""])[0], "p < ,001")
    assert.equal(JSON.parse(fixture["formatPValue|\"en\""])[9], "p = 0.052")
    assert.equal(JSON.parse(fixture["formatPValue|\"de\""])[9], "p = ,052")
})
