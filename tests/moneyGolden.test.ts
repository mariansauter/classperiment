import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { formatMoney, parseMoneyAmount, usesIntlMoney } from "../src/lib/locale/money"
import { getAllaisMaterial } from "../src/lib/tasks/allaisChoicesMaterials"
import { formatEndowmentEuros } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { getMlsMaterial } from "../src/lib/tasks/mouselabSearchMaterials"
import { getRpcMaterial } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { getRlMaterial } from "../src/lib/tasks/riskyLotteriesMaterials"
import { parseEuroAmount } from "../src/lib/tasks/endowmentHypotheticalLogic"
import { computeMoneyGolden, serialiseMoneyGolden } from "./moneyGoldenCases"

// v0.22.0 (Batch 7, module B2): byte-identity of every en/de money string of
// the six money tasks while their formatting moves onto
// src/lib/locale/money.ts. The fixture was captured from the unchanged W2
// seed (b5474ce) before money.ts existed and is never regenerated to make
// this test pass. The three German euro styles stay as they are (DECISIONS-B7
// defaults: pinned, not unified).

const FIXTURE = path.resolve(process.cwd(), "tests", "fixtures", "moneyGolden.json")

function readFixture(): Record<string, string> {
    return JSON.parse(fs.readFileSync(FIXTURE, "utf8")) as Record<string, string>
}

test("money golden: every en/de money string as on the v0.22 seed", () => {
    const expected = readFixture()
    const actual = computeMoneyGolden()
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort())
    for (const key of Object.keys(expected)) {
        assert.equal(actual[key], expected[key], key)
    }
})

test("money golden: the fixture is the canonical serialisation with explicit code points", () => {
    const text = fs.readFileSync(FIXTURE, "utf8").replace(/\r\n/g, "\n")
    assert.equal(text, serialiseMoneyGolden(readFixture()))
    assert.doesNotMatch(text, /[^\x20-\x7e\n]/)
})

test("money golden: the pinned German styles and the English ones", () => {
    const fixture = readFixture()
    const list = (key: string) => JSON.parse(fixture[key]) as string[]
    // Allais: grouping with U+00A0, the euro sign after a U+00A0
    assert.ok(list("formatAllaisEuros|de").includes("1\u00a0000\u00a0000\u00a0€"))
    assert.ok(list("formatAllaisEuros|en").includes("€1,000,000"))
    // risky lotteries: the minus sign U+2212
    assert.ok(list("formatRlEuros|de").includes("\u221280\u00a0€"))
    assert.ok(list("formatRlEuros|en").includes("\u2212€80"))
    // repeated pair choices: two decimals, 0 without them
    assert.ok(list("formatRpcAmount|de").includes("5,00\u00a0€"))
    assert.ok(list("formatRpcAmount|en").includes("€5.00"))
    assert.equal(list("formatRpcAmount|de")[0], "0\u00a0€")
    assert.equal(list("formatRpcAmount|en")[0], "€0")
    // endowment: no grouping, the euro sign after the number in both languages
    assert.ok(list("formatEndowmentEuros|de").includes("12,50\u00a0€"))
    assert.ok(list("formatEndowmentEuros|en").includes("12.50\u00a0€"))
    assert.ok(list("formatEndowmentEuros|de").includes("1234,56\u00a0€"))
    // delay discounting: the German rewrite groups with a dot
    assert.ok(list("delayDiscounting|de").includes("500 € jetzt"))
    assert.ok(list("delayDiscounting|de").includes("1.000 € in"))
    // (the parser's inputs include U+202F on purpose)
    const outputs = Object.entries(fixture).filter(([key]) => key !== "parseEuroAmount").map(([, value]) => value)
    assert.ok(!outputs.join("").includes("\u202f"), "en/de never give U+202F")
})

test("money: a further registry language gets the Intl notation (fr: U+202F groups, U+00A0 before the euro sign)", () => {
    assert.equal(usesIntlMoney("en"), false)
    assert.equal(usesIntlMoney("de"), false)
    assert.equal(usesIntlMoney("de-AT"), false)
    assert.equal(usesIntlMoney("zz"), false)
    assert.equal(usesIntlMoney("fr"), true)
    assert.equal(formatMoney(1000000, { locale: "fr", style: "allais" }), "1 000 000 €")
    assert.equal(formatMoney(2500000, { locale: "fr", style: "allais" }), "2 500 000 €")
    assert.equal(formatMoney(0, { locale: "fr", style: "pairChoices" }), "0 €")
    assert.equal(formatMoney(5, { locale: "fr", style: "pairChoices" }), "5,00 €")
    assert.equal(formatMoney(12.5, { locale: "fr", style: "endowment" }), "12,50 €")
    // an unknown tag keeps the English style, a live one its pinned style
    assert.equal(formatMoney(1000000, { locale: "zz", style: "allais" }), "€1,000,000")
    assert.equal(formatMoney(1000000, { locale: "de", style: "allais" }), "1 000 000 €")
    // a French page runs with the English material, and its amounts keep the material's
    // notation: the sentences carry amounts as text, so one screen never mixes two notations
    assert.equal(getAllaisMaterial("fr"), getAllaisMaterial("en"))
    assert.equal(getAllaisMaterial("fr").euros(1000000), "€1,000,000")
    assert.equal(getRlMaterial("fr"), getRlMaterial("en"))
    assert.equal(getRpcMaterial("fr"), getRpcMaterial("en"))
    assert.equal(getMlsMaterial("fr"), getMlsMaterial("en"))
    assert.equal(formatEndowmentEuros(1250, "fr"), formatEndowmentEuros(1250, "en"))
})

test("money: the endowment price field reads with the page's locale (a further language's spelling on a preview page)", () => {
    // the runner passes its locale; en and de read exactly as without it (v0.21)
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "endowment_hypothetical.tsx"), "utf8")
    assert.ok(source.includes("parseEuroAmount(input, locale)"))
    for (const raw of ["12,50 €", "12.50", "1 000", "5 euros", "5,-", "€ 7", "1.000,00", "1 000,50"]) {
        assert.deepEqual(parseEuroAmount(raw, "en"), parseEuroAmount(raw), raw)
        assert.deepEqual(parseEuroAmount(raw, "de"), parseEuroAmount(raw), raw)
    }
    assert.deepEqual(parseEuroAmount("12,50 euros", "fr"), { kind: "ok", cents: 1250 })
    assert.deepEqual(parseEuroAmount("12,50 euros", "en"), { kind: "format" })
})

test("money: parseMoneyAmount reads en and de as v0.21 and a further language's own spelling", () => {
    const max = { maxCents: 1000000 }
    for (const locale of ["en", "de"]) {
        assert.deepEqual(parseMoneyAmount("12,50 €", locale, "EUR", max), { kind: "ok", cents: 1250 })
        assert.deepEqual(parseMoneyAmount("1 000", locale, "EUR", max), { kind: "format" })
        assert.deepEqual(parseMoneyAmount("5 euros", locale, "EUR", max), { kind: "format" })
        assert.deepEqual(parseMoneyAmount("1 000", locale, "EUR", max), parseEuroAmount("1 000", locale))
    }
    assert.deepEqual(parseMoneyAmount("1 000,50", "fr", "EUR", max), { kind: "ok", cents: 100050 })
    assert.deepEqual(parseMoneyAmount("1 000,50 €", "fr", "EUR", max), { kind: "ok", cents: 100050 })
    assert.deepEqual(parseMoneyAmount("5 euros", "fr", "EUR", max), { kind: "ok", cents: 500 })
    assert.deepEqual(parseMoneyAmount("12,5", "fr", "EUR", max), { kind: "ok", cents: 1250 })
    assert.deepEqual(parseMoneyAmount("1 00", "fr", "EUR", max), { kind: "format" })
    assert.deepEqual(parseMoneyAmount("20 000", "fr", "EUR", max), { kind: "outOfRange" })
    assert.deepEqual(parseMoneyAmount("-5", "fr", "EUR", max), { kind: "outOfRange" })
    assert.deepEqual(parseMoneyAmount("", "fr", "EUR", max), { kind: "empty" })
})
