import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildNewsFeed, type NewsEntry } from "../src/lib/news"

// v0.22.0 (Batch 7, module E): the Atom feed, byte for byte as the seed
// 0f862e0 built it (tests/fixtures/server-golden/feed.golden.json, captured
// from the unchanged buildNewsFeed for fixed entries, so a new news entry
// never touches this test). en and de are frozen; the feed of a further
// locale is tested in tests/news.test.ts.

const golden = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests/fixtures/server-golden/feed.golden.json"), "utf8")) as {
    entries: NewsEntry[]
    outputs: { en: string; de: string; emptyEn: string; emptyDe: string }
}

test("feed golden: en and de byte-identical to the seed", () => {
    assert.equal(buildNewsFeed("en", golden.entries), golden.outputs.en)
    assert.equal(buildNewsFeed("de", golden.entries), golden.outputs.de)
})

test("feed golden: an empty feed byte-identical to the seed", () => {
    assert.equal(buildNewsFeed("en", []), golden.outputs.emptyEn)
    assert.equal(buildNewsFeed("de", []), golden.outputs.emptyDe)
})

test("feed golden: what the fixture covers", () => {
    assert.ok(golden.outputs.de.includes('xml:lang="de"'))
    assert.ok(golden.outputs.en.includes("<title>Two &amp; &lt;more&gt;</title>"), "escaping")
    assert.ok(golden.outputs.de.includes("– Zweiter Punkt: 50 %"), "items with their dash, a no-break space kept")
    assert.ok(golden.outputs.en.includes('<link rel="self" type="application/atom+xml" href="https://classperiment.com/en/news/feed.xml"/>'))
})
