import assert from "node:assert/strict"
import { test } from "node:test"
import { typeArabicB } from "../src/lib/composition"
import { cleanTypedCode } from "../src/lib/session/typedCode"

test("join field: Latin input is put in upper case and loses its spaces, as before", () => {
    assert.equal(cleanTypedCode(" 88zj du "), "88ZJDU")
    assert.equal(cleanTypedCode("K7M2PQ"), "K7M2PQ")
    assert.equal(cleanTypedCode(""), "")
})

test("join field: a code typed with the Greek keyboard layout becomes the Latin letters of the same keys", () => {
    // the keys 8 8 Z J D U with the layout set to Greek
    assert.equal(cleanTypedCode("88ζξδθ"), "88ZJDU")
    assert.equal(cleanTypedCode("88ΖΞΔΘ"), "88ZJDU")
    // final sigma is the W key, sigma the S key, the semicolon the Q key
    assert.equal(cleanTypedCode("ςσ;", "grek"), "WSQ")
    assert.equal(cleanTypedCode("Σ"), "S")
    // a letter typed with its accent still maps
    assert.equal(cleanTypedCode("άέ"), "AE")
    // every letter of the code alphabet can be reached
    const typed = ";ςερτυθιοπασδφγηξκλζχψωβνμ"
    const reached = new Set(cleanTypedCode(typed, "grek"))
    for (const letter of "ABCDEFGHJKMNPQRSTUVWXYZ") assert.ok(reached.has(letter), letter)
})

test("join field: full-width letters and digits of a Chinese or Japanese input method become the ASCII ones", () => {
    const wide = (text: string) => Array.from(text, (char) => String.fromCharCode(char.charCodeAt(0) + 0xfee0)).join("")
    assert.equal(wide("8Z").codePointAt(0), 0xff18)
    assert.equal(cleanTypedCode(wide("88ZJDU")), "88ZJDU")
    assert.equal(cleanTypedCode(wide("88zjdu")), "88ZJDU")
    // half of it typed after the input method was switched off, and the ideographic space
    assert.equal(cleanTypedCode(`${wide("88z")}\u3000jdu`), "88ZJDU")
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    assert.equal(cleanTypedCode(wide(alphabet)), alphabet)
    // characters that are no letter of a code stay, so the field names the problem
    assert.equal(cleanTypedCode("\u3042\u4e2d"), "\u3042\u4e2d")
})

test("join field: a sign stays a sign on every page but the Greek and the Hebrew one, as before", () => {
    for (const sign of [";", ":", "/", "'", "-", "."]) {
        for (const script of [null, "hans", "jpan", "arab"]) assert.equal(cleanTypedCode(`k7m2p${sign}`, script), `K7M2P${sign}`, `${sign} ${script}`)
    }
    assert.equal(cleanTypedCode(";:", "grek"), "QQ")
    assert.equal(cleanTypedCode("/'", "hebr"), "QW")
    assert.equal(cleanTypedCode("/'", "grek"), "/'")
})

test("join field: the B key of the Arabic layout writes a B, also at the last place; every other key is left alone", () => {
    const press = (value: string, key: string, code: string, selection: [number, number] = [value.length, value.length]) => {
        const seen = { prevented: false, events: 0 }
        const field = {
            value, maxLength: 6, selectionStart: selection[0], selectionEnd: selection[1],
            setRangeText(text: string, start: number, end: number) { this.value = this.value.slice(0, start) + text + this.value.slice(end) },
            dispatchEvent() { seen.events += 1 }
        }
        typeArabicB({ key, code, ctrlKey: false, metaKey: false, altKey: false, currentTarget: field, preventDefault: () => { seen.prevented = true } } as never)
        return { value: field.value, ...seen }
    }
    const lamAlef = "\u0644\u0627"
    assert.deepEqual(press("K7M2P", lamAlef, "KeyB"), { value: "K7M2PB", prevented: true, events: 1 })
    assert.deepEqual(press("K7M2P", "Unidentified", "KeyB"), { value: "K7M2PB", prevented: true, events: 1 })
    assert.deepEqual(press("K7PQ", lamAlef, "KeyB", [2, 2]), { value: "K7BPQ", prevented: true, events: 1 })
    assert.deepEqual(press("K7M2PQ", lamAlef, "KeyB", [5, 6]), { value: "K7M2PB", prevented: true, events: 1 })
    // a full field takes nothing more
    assert.deepEqual(press("K7M2PQ", lamAlef, "KeyB"), { value: "K7M2PQ", prevented: true, events: 0 })
    // Latin layouts, lam alone, a phone keyboard (no code)
    for (const [key, code] of [["b", "KeyB"], ["B", "KeyB"], ["\u0644", "KeyG"], ["Unidentified", ""], ["Process", "KeyB"]]) {
        assert.deepEqual(press("K7", key, code), { value: "K7", prevented: false, events: 0 }, `${key} ${code}`)
    }
})

test("join field: the Turkish letters for I give the code letter I, the other letters are as before", () => {
    assert.equal(cleanTypedCode("\u0131\u0130iI"), "IIII")
    // a dotted capital that an app put in lower case: i and a combining dot
    assert.equal(cleanTypedCode("i\u0307k7"), "IK7")
    assert.equal(cleanTypedCode("k7m2pq"), "K7M2PQ")
})
