import assert from "node:assert/strict"
import test from "node:test"
import { csvFlavourFor, exportCsvFlavour, resolveCsvFlavour, toCsv } from "../src/lib/server/csv"

// A cell in the header row and one data row, extracted for one column.
function cellFor(column: string, value: unknown, german = false): string {
    const csv = toCsv([column], [{ [column]: value }], { germanLocale: german })
    // header \r\n dataRow \r\n
    return csv.split("\r\n")[1]
}

test("formula-trigger string cells are neutralized with a leading quote", () => {
    // the classic DDE payload starts with '-', which Excel coerces to a formula
    // (no comma/quote/newline in these, so they are not field-quoted)
    assert.equal(cellFor("note", "-2+3+cmd|'/C calc'!A0"), "'-2+3+cmd|'/C calc'!A0")
    assert.equal(cellFor("note", "=1+1"), "'=1+1")
    assert.equal(cellFor("note", "+1"), "'+1")
    assert.equal(cellFor("note", "@SUM(A1)"), "'@SUM(A1)")
    assert.equal(cellFor("note", "\tlead-tab"), "'\tlead-tab")
})

test("genuine numeric values are never quoted as formulas", () => {
    // a real negative reaction-time effect must stay a number, not become text
    assert.equal(cellFor("effect", -15), "-15")
    assert.equal(cellFor("effect", "-15"), "-15")
    assert.equal(cellFor("effect", "-2.0"), "-2.0")
    assert.equal(cellFor("effect", 42), "42")
})

test("German locale swaps the decimal separator without breaking negatives", () => {
    // the swapped-in comma triggers RFC-4180 field quoting (harmless: Excel
    // strips it), but the value stays a number, not a neutralized text cell
    assert.equal(cellFor("rt", "-2.4", true), '"-2,4"')
    assert.equal(cellFor("rt", 3.5, true), '"3,5"')
    // a formula string in German locale is still neutralized
    assert.equal(cellFor("note", "-cmd", true), "'-cmd")
})

// v0.22.0 (Batch 7, module E): two named flavours; germanLocale stays as the
// deprecated alias of "semicolon", so every older call gives the same bytes
const SAMPLE_COLUMNS = ["participant", "rt", "effect", "label", "version", "note"]
const SAMPLE_ROWS = [
    { participant: "P001", rt: 512.25, effect: -28.25, label: "a;b \"q\"", version: "2.0", note: "=1+1" },
    { participant: "P002", rt: "498.5", effect: "-2.4", label: "plain", version: "1.1", note: null },
    { participant: "P003", rt: 1e-7, effect: 0, label: "line\nbreak", version: "10.0", note: undefined }
]

test("flavour and the deprecated germanLocale alias give the same bytes", () => {
    for (const textColumns of [undefined, ["version"]]) {
        assert.equal(toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { germanLocale: true, textColumns }), toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { flavour: "semicolon", textColumns }))
        assert.equal(toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { germanLocale: false, textColumns }), toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { flavour: "comma", textColumns }))
        assert.equal(toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { textColumns }), toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { flavour: "comma", textColumns }))
    }
    // flavour wins over the alias
    assert.equal(resolveCsvFlavour({ flavour: "comma", germanLocale: true }), "comma")
    assert.equal(resolveCsvFlavour({ germanLocale: true }), "semicolon")
    assert.equal(resolveCsvFlavour({}), "comma")
})

test("the semicolon flavour: one first point made a comma, plain ASCII digits, no grouping (never Intl)", () => {
    assert.equal(cellFor("n", 1234567.5, true), '"1234567,5"')
    assert.equal(toCsv(["n"], [{ n: 1234567.5 }], { flavour: "semicolon" }), "n\r\n\"1234567,5\"\r\n")
    assert.equal(toCsv(["n"], [{ n: 1e21 }], { flavour: "semicolon" }), "n\r\n1e+21\r\n")
    assert.match(toCsv(SAMPLE_COLUMNS, SAMPLE_ROWS, { flavour: "semicolon" }), /^[\u0000-\u007f]*$/, "ASCII only for ASCII input")
})

test("csvFlavourFor reads the registry: en comma, de semicolon (frozen), a further language its registry value, unknown English", () => {
    assert.equal(csvFlavourFor("en"), "comma")
    assert.equal(csvFlavourFor("de"), "semicolon")
    assert.equal(csvFlavourFor("de-AT"), "semicolon")
    assert.equal(csvFlavourFor("fr"), "semicolon", "registry data")
    assert.equal(csvFlavourFor("xx"), "comma")
    assert.equal(csvFlavourFor(undefined), "comma")
})

test("export routes read the explicit parameter only, among the locales this build routes", () => {
    assert.equal(exportCsvFlavour("en"), "comma")
    assert.equal(exportCsvFlavour("de"), "semicolon")
    assert.equal(exportCsvFlavour(undefined), "comma", "missing = comma as before v0.22.0")
    assert.equal(exportCsvFlavour(null), "comma")
    assert.equal(exportCsvFlavour(42), "comma")
    // v0.23: fr, es, it and pt-BR are live, so a build without the preview
    // variable routes them and their pages get their registry flavour
    // (semicolon and a decimal comma, as German)
    for (const code of ["fr", "es", "it", "pt-BR", "pl", "tr", "hu"]) assert.equal(exportCsvFlavour(code), "semicolon", code)
    // v1.1.0 to v1.3.0: pl, tr, ja and hu are live too; Japanese writes a decimal point, as English
    assert.equal(exportCsvFlavour("ja"), "comma")
    assert.equal(exportCsvFlavour("el"), "comma", "a preview locale this build does not route: comma, whatever its registry row says")
    assert.equal(exportCsvFlavour("xx"), "comma", "an unknown code: comma")
    assert.equal(exportCsvFlavour("de-AT"), "semicolon")
})
