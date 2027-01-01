import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { cleanedFieldHandlers, isComposingKey, keepsComposedText } from "../src/lib/composition"
import { toHalfWidth, typedDigits } from "../src/lib/locale/halfWidth"
import { parseMoneyAmount } from "../src/lib/locale/money"
import { cleanTypedCode } from "../src/lib/session/typedCode"
import { parseEstimate } from "../src/lib/tasks/anchoringMaterials"
import { parsePercent as parseConsensus } from "../src/lib/tasks/falseConsensusMaterials"
import { parsePercent as parseProbability } from "../src/lib/tasks/representativenessMaterials"
import { parseFillerEntry } from "../src/lib/tasks/serialPositionLogic"

const wide = (text: string) => Array.from(text, (char) => (char === " " ? char : String.fromCharCode(char.charCodeAt(0) + 0xfee0))).join("")
const max = { maxCents: 1000000 }

test("numbers: full-width digits read as the ASCII ones", () => {
    assert.equal(wide("5").codePointAt(0), 0xff15)
    assert.equal(typedDigits(wide("12"), 2), "12")
    assert.equal(parseFillerEntry(wide("694")), 694)
    assert.equal(parseEstimate(wide("384400")), 384400)
    assert.equal(parseProbability(wide("70")), 70)
    assert.equal(parseConsensus(wide("42%")), 42)
    assert.deepEqual(parseMoneyAmount(wide("12.50"), "ja", "EUR", max), { kind: "ok", cents: 1250 })
    // the rules stay: a sign or a decimal is refused in full width too
    assert.equal(parseEstimate(wide("-5")), null)
    assert.equal(parseProbability(wide("7.5")), null)
    assert.equal(parseProbability(wide("70%")), null)
})

test("numbers: Latin input gives what it gave before, also the characters NFKC would turn into digits", () => {
    for (const text of ["12", " 1a2 ", "5\u00b2", "\u00bd", "\u2460", "1\u00a0000", "12,50 \u20ac", "\u22125"]) {
        assert.equal(toHalfWidth(text), text)
        assert.equal(typedDigits(text, 2), text.replace(/\D/g, "").slice(0, 2), text)
    }
    for (const refused of ["5\u00b2", "\u00bd", "\u2460"]) {
        assert.equal(parseFillerEntry(refused), null, refused)
        assert.equal(parseEstimate(refused), null, refused)
        assert.equal(parseProbability(refused), null, refused)
        assert.equal(parseConsensus(refused), null, refused)
        for (const locale of ["en", "de", "fr", "el"]) assert.deepEqual(parseMoneyAmount(refused, locale, "EUR", max), { kind: "format" }, refused)
    }
})

function field(clean: (text: string) => string) {
    const seen: string[] = []
    const handlers = cleanedFieldHandlers(clean, (text) => seen.push(text))
    return {
        seen,
        type: (value: string, isComposing: boolean) => handlers.onChange({ target: { value }, nativeEvent: { isComposing } } as never),
        end: (value: string) => handlers.onCompositionEnd({ currentTarget: { value } } as never)
    }
}

test("fields: full-width text stays while it is composed and is cleaned at the end", () => {
    const count = field((text) => typedDigits(text, 2))
    count.type(wide("1"), true)
    count.type(wide("12"), true)
    count.end(wide("12"))
    assert.deepEqual(count.seen, [wide("1"), wide("12"), "12"])
    const code = field(cleanTypedCode)
    code.type(wide("k7m2pq"), true)
    code.end(wide("k7m2pq"))
    assert.deepEqual(code.seen, [wide("k7m2pq"), "K7M2PQ"])
})

test("fields: Latin text is rewritten at once, composed or not, as before", () => {
    for (const isComposing of [false, true]) {
        const count = field((text) => typedDigits(text, 2))
        for (const text of ["1", "1a", "123"]) count.type(text, isComposing)
        assert.deepEqual(count.seen, ["1", "1", "12"])
        // the field already holds the cleaned text: nothing more to set
        count.end("12")
        assert.equal(count.seen.length, 3)
        const code = field(cleanTypedCode)
        for (const text of ["k", "k7 ", "K7m2pq"]) code.type(text, isComposing)
        assert.deepEqual(code.seen, ["k", "k7 ", "K7m2pq"].map((text) => text.toUpperCase().replace(/\s+/g, "")))
    }
    assert.equal(keepsComposedText({}, wide("1")), false)
    assert.equal(keepsComposedText({ isComposing: true }, "abc"), false)
})

test("fields: the join field of the start page rewrites Latin text at once too, and every code field takes the Arabic B key", () => {
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), "src", file), "utf8")
    const band = read("components/landing/JoinBand.tsx")
    assert.match(band, /if \(!keepsComposedText\(event\.nativeEvent, event\.target\.value\)\) \{/)
    assert.doesNotMatch(band, /isComposing/)
    for (const [file, fields] of [["components/landing/JoinBand.tsx", 1], ["app/_screens/instructor-page.tsx", 1], ["app/_screens/instructor/session/session-page.tsx", 2]] as const) {
        assert.equal(read(file).split("onKeyDown={typeArabicB}").length - 1, fields, file)
    }
})

test("keys: Enter and Escape of an input method are not the page's", () => {
    assert.equal(isComposingKey({ isComposing: true, keyCode: 13 }), true)
    assert.equal(isComposingKey({ isComposing: false, keyCode: 229 }), true)
    assert.equal(isComposingKey({ isComposing: false, keyCode: 13 }), false)
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), "src", file), "utf8")
    assert.match(read("components/feedback/FeedbackDialog.tsx"), /event\.key === "Escape" && !isComposingKey\(event\)/)
    assert.match(read("lib/tasks/counting_bounces.tsx"), /event\.key !== "Enter" \|\| isComposingKey\(event\.nativeEvent\)/)
})
