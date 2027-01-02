import assert from "node:assert/strict"
import test from "node:test"

import { studentResultCsv } from "../src/lib/studentResultCsv"

// LANG-6 (v1.0 audit): the student's "Download my result" file follows the
// CSV style of the page's language, like the class export
const ROWS: unknown[][] = [
    ["Colour Words"],
    ["14.11.2026"],
    [],
    ["Metric", "Value"],
    ["stroopEffect", 112.5],
    ["errIncongruent", "4.0"],
    ["delta", "-15"],
    ["note", "=SUM(A1)"],
    ["label", "a, b; c"]
]

test("English: comma delimiter and decimal points, as before", () => {
    assert.equal(
        studentResultCsv(ROWS, "en"),
        "Colour Words\r\n14.11.2026\r\n\r\nMetric,Value\r\nstroopEffect,112.5\r\nerrIncongruent,4.0\r\ndelta,-15\r\nnote,'=SUM(A1)\r\nlabel,\"a, b; c\"\r\n"
    )
})

for (const locale of ["de", "fr", "es", "it", "pt-BR", "pl", "tr", "hu"]) {
    // a decimal comma is quoted, exactly as in the class export (csv.ts)
    test(`${locale}: semicolon delimiter and decimal commas`, () => {
        const csv = studentResultCsv(ROWS, locale)
        const lines = csv.split("\r\n")
        assert.equal(lines[3], "Metric;Value")
        assert.equal(lines[4], "stroopEffect;\"112,5\"")
        assert.equal(lines[5], "errIncongruent;\"4,0\"")
        assert.equal(lines[6], "delta;-15")
        // the date line keeps its points (a text, not a number)
        assert.equal(lines[1], "14.11.2026")
        assert.equal(lines[7], "note;'=SUM(A1)")
        assert.equal(lines[8], "label;\"a, b; c\"")
    })
}

// v1.1.0: the one live language besides English with a decimal point
test("ja: comma delimiter and decimal points, the same file as in English", () => {
    assert.equal(studentResultCsv(ROWS, "ja"), studentResultCsv(ROWS, "en"))
})

test("an unknown language gets the English style", () => {
    assert.equal(studentResultCsv([["x", 1.5]], "xx"), "x,1.5\r\n")
})
