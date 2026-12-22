import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { csvFlavourFor, exportCsvFlavour, toCsv } from "../src/lib/server/csv"
import { RANKING_CSV_COLUMNS, toRankingCsv, type RankingCsvSourceRow } from "../src/lib/server/rankingCsv"

// v0.22.0 (Batch 7, module E): the public rankings CSV, byte for byte as on
// the seed 0f862e0 (tests/fixtures/server-golden/rankingCsv.golden.json,
// captured from the unchanged toRankingCsv with the route's rule
// `?locale === "de"`). en, de and a missing locale are frozen.
//
// v0.25.0 (owner decision 4) appends two columns, settings and
// standard_settings. The fixture's rows were published before settings were
// stored, so both cells are empty: every frozen line gets two empty cells at
// its end and is otherwise byte-identical (corrected from the plain
// comparison with the fixture; tests/publicationSettings.test.ts covers the
// filled cells).

// the CSV's own record separator (RFC 4180), whatever the checkout's line endings
const CRLF = String.fromCharCode(13, 10)

function withSettingsColumns(output: string, delimiter: string): string {
    return output
        .split(CRLF)
        .map((line, index) => line === "" ? line : index === 0 ? `${line}${delimiter}settings${delimiter}standard_settings` : `${line}${delimiter}${delimiter}`)
        .join(CRLF)
}

interface Golden {
    rows: Array<Omit<RankingCsvSourceRow, "publishedAt"> & { publishedAt: string }>
    outputs: Record<string, string>
}

const golden = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests/fixtures/server-golden/rankingCsv.golden.json"), "utf8")) as Golden
const rows: RankingCsvSourceRow[] = golden.rows.map((row) => ({ ...row, publishedAt: new Date(row.publishedAt) }))
const expected = {
    en: withSettingsColumns(golden.outputs.en, ","),
    de: withSettingsColumns(golden.outputs.de, ";"),
    missing: withSettingsColumns(golden.outputs.missing, ",")
}

test("rankings CSV golden: en and de byte-identical to the seed", () => {
    assert.equal(toRankingCsv(rows, { flavour: "comma" }), expected.en)
    assert.equal(toRankingCsv(rows, { flavour: "semicolon" }), expected.de)
    // the deprecated option still compiles and gives the same bytes
    assert.equal(toRankingCsv(rows, { germanLocale: false }), expected.en)
    assert.equal(toRankingCsv(rows, { germanLocale: true }), expected.de)
})

test("rankings CSV golden: the route's ?locale= rule (explicit parameter only; missing or unknown = comma)", () => {
    assert.equal(toRankingCsv(rows, { flavour: exportCsvFlavour("en") }), expected.en)
    assert.equal(toRankingCsv(rows, { flavour: exportCsvFlavour("de") }), expected.de)
    assert.equal(toRankingCsv(rows, { flavour: exportCsvFlavour(null) }), expected.missing)
    // the seed captured fr as comma (fr was not routed then); since v0.23 fr is
    // live and gets its registry flavour, the German bytes
    assert.equal(golden.outputs.fr, golden.outputs.en, "the fixture's fr output is the comma file")
    assert.equal(toRankingCsv(rows, { flavour: exportCsvFlavour("fr") }), expected.de, "fr is live since v0.23: semicolon, as German")
    assert.equal(toRankingCsv(rows, { flavour: exportCsvFlavour("xx") }), expected.en)
    // non-canonical spellings of German (no page sends them: the link carries the page's locale) now match German
    assert.equal(exportCsvFlavour("DE"), "semicolon")
    assert.equal(exportCsvFlavour("de-AT"), "semicolon")
    assert.equal(csvFlavourFor("de"), "semicolon")
})

test("rankings CSV golden: columns and the text column stay as they are", () => {
    assert.deepEqual(RANKING_CSV_COLUMNS, ["rank", "task", "taskVersion", "country", "institution", "sessionLabel", "participants", "headlineMetric", "headlineLabel", "publishedAt", "settings", "standard_settings"])
    // taskVersion "2.0" keeps its point in the German file
    assert.ok(golden.outputs.de.includes(";digit_span;2.0;"))
    assert.equal(toCsv(["v"], [{ v: "2.0" }], { flavour: "semicolon", textColumns: ["v"] }), "v\r\n2.0\r\n")
})
