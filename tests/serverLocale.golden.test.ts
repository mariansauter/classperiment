import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { resolveServerLocale } from "../src/lib/server/resolveLocale"

// v0.22.0 (Batch 7, module E): the locale the unprefixed redirect stubs
// (/, /news, /try, ...) and the root layout's <html lang> choose. The
// fixture records what the seed 0f862e0 gave in a production build (curl
// over 19 cookie / Accept-Language combinations); getPreferredLocale is now
// a wrapper around resolveServerLocale with the build's routed locales
// (production: en and de). Every row keeps the seed's answer except the
// three marked with deviation (d) (Accept-Language sorted by q).

interface Case {
    name: string
    cookie: string | null
    acceptLanguage: string | null
    seed: string
    expected: string
    deviation?: string
}

const golden = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests/fixtures/server-golden/serverLocale.golden.json"), "utf8")) as { cases: Case[] }

test("server locale golden: every row of the seed's redirect matrix", () => {
    assert.equal(golden.cases.length, 19)
    for (const row of golden.cases) {
        const got = resolveServerLocale({ cookie: row.cookie ?? undefined, acceptLanguage: row.acceptLanguage }, ["en", "de"])
        assert.equal(got, row.expected, row.name)
    }
})

test("server locale golden: only the q-disagreeing headers changed, and only to the higher-q language", () => {
    const changed = golden.cases.filter((row) => row.expected !== row.seed)
    assert.deepEqual(changed.map((row) => row.name), ["al_de;q=0.1, en;q=0.9", "al_en;q=0.2, de;q=0.8", "al_en;q=0, de"])
    for (const row of changed) {
        assert.ok(row.deviation?.startsWith("(d)"), row.name)
        assert.equal(row.cookie, null, "no cookie on a changed row: the cookie still wins")
    }
    // the inventory's example: production today sends fr-FR,fr;q=0.9,de;q=0.5 to /de, and still does
    assert.equal(golden.cases.find((row) => row.name === "al_fr-FR,fr;q=0.9,de;q=0.5")?.expected, "de")
})

test("server locale golden: <html lang> followed the same answer on the seed", () => {
    // the capture asserted redirect target == <html lang> for every row (write_fixtures.py); the expected column is the one value for both
    for (const row of golden.cases) assert.match(row.expected, /^(en|de)$/, row.name)
})
