import assert from "node:assert/strict"
import test from "node:test"

import { codeForToken, isModifierChord, keyLabel, keyToken, keyTokens, matchesKey, physicalKeyId, responseIndex, toToken } from "../src/lib/keys"
import { CORE_CODES, DE_ALTGR_LINUX, DVORAK, ES_QWERTY, FR_AZERTY, HI_INSCRIPT, LAYOUTS, LAYOUT_CODES, NUMPAD_NUMLOCK_OFF, RU_JCUKEN, US_QWERTY, ZH_IME, DE_QWERTZ, layoutMatrix } from "./fixtures/keyboardLayouts"

// v0.22.0 (Batch 7, module D): the key helper's rules, case by case, over the eight layouts

const press = (layoutKey: string, code: string, extra: Record<string, unknown> = {}) => ({ key: layoutKey, code, isTrusted: true, ...extra })

test("rule 1: the printed Latin letter wins on QWERTY, QWERTZ, AZERTY, Spanish and Dvorak", () => {
    for (const layout of [US_QWERTY, DE_QWERTZ, FR_AZERTY, ES_QWERTY, DVORAK]) {
        for (const code of CORE_CODES.filter((entry) => entry.startsWith("Key"))) {
            const printed = layout[code].base
            const expected = /^[a-z]$/i.test(printed) ? printed.toLowerCase() : null
            if (expected === null) continue
            assert.equal(keyToken(press(printed, code)), expected, `${code} ${printed}`)
            assert.equal(keyToken(press(layout[code].shift, code, { shiftKey: true })), expected, `Shift ${code}`)
        }
    }
    assert.equal(keyToken(press("y", "KeyZ")), "y", "QWERTZ: the physical Z prints y")
    assert.equal(keyToken(press("a", "KeyQ")), "a", "AZERTY: the physical Q prints a")
    assert.equal(keyToken(press("u", "KeyF")), "u", "Dvorak: the physical F prints u (standard mode)")
})

test("rule 1 before the modifiers: Windows Alt+F and Ctrl+F still say f, Mac Option+F does not", () => {
    assert.equal(keyToken(press("f", "KeyF", { altKey: true })), "f")
    assert.equal(keyToken(press("f", "KeyF", { ctrlKey: true })), "f")
    assert.equal(keyToken(press("ƒ", "KeyF", { altKey: true })), null, "Mac Option+F")
    assert.equal(keyToken(press("@", "KeyQ", { ctrlKey: true, altKey: true })), null, "German AltGr+Q")
    assert.equal(keyToken(press("а", "KeyF", { ctrlKey: true })), null, "a Cyrillic letter with Ctrl: no physical fallback")
})

// Linux (X11, Wayland) and ChromeOS report AltGr only through getModifierState("AltGraph")
const altGraph = { getModifierState: (keyArg: string) => keyArg === "AltGraph" }

test("rule 4 under AltGr on Linux and ChromeOS: no physical fallback, no digit-row exception", () => {
    const cases: Array<[string, string]> = [["đ", "KeyF"], ["Dead", "KeyJ"], ["¶", "KeyR"], ["“", "KeyB"], ["”", "KeyN"], ["µ", "KeyM"], ["ħ", "KeyH"], ["ð", "KeyD"], ["ĸ", "KeyK"], ["ŋ", "KeyG"], ["²", "Digit2"], ["³", "Digit3"], ["{", "Digit7"], ["[", "Digit8"], ["]", "Digit9"], ["}", "Digit0"], ["€", "KeyE"]]
    for (const [key, code] of cases) {
        assert.notEqual(keyToken(press(key, code)), null, `without AltGr ${JSON.stringify(key)} on ${code} would fall back (the guarded case)`)
        assert.equal(keyToken(press(key, code, altGraph)), null, `AltGr ${JSON.stringify(key)} on ${code}`)
    }
    for (const [code, key] of Object.entries(DE_ALTGR_LINUX)) {
        // AltGr+S prints the long s, whose capital is S: S as before v0.22 (rule 1)
        assert.equal(keyToken(press(key, code, altGraph)), code === "KeyS" ? "s" : null, `the whole German AltGr level: ${code} ${JSON.stringify(key)}`)
    }
    assert.equal(keyToken({ key: "ı" }), "i", "the dotless i (Turkish), as toUpperCase gave I")
    assert.equal(keyToken(press("f", "KeyF", altGraph)), "f", "a printed letter still wins (rule 1)")
    assert.equal(keyToken(press("đ", "KeyF", { getModifierState: () => false })), "f", "AltGraph not held: the fallback as before")
    assert.equal(keyToken(press("đ", "KeyF", altGraph), { mode: "physicalAlso" }), "f", "physicalAlso keeps today's union rule without a modifier gate")
    assert.equal(keyToken(press("²", "Digit2", altGraph), { mode: "codeFirst" }), "2", "codeFirst keeps today's code-first rule")
})

test("rule 2: ASCII digits, and decimal digits of other scripts as their ASCII value", () => {
    for (let digit = 0; digit <= 9; digit++) {
        assert.equal(keyToken(press(String(digit), `Digit${digit}`)), String(digit))
        assert.equal(keyToken(press(String(digit), `Numpad${digit}`)), String(digit))
    }
    assert.equal(keyToken({ key: "७" }), "7", "Devanagari seven")
    assert.equal(keyToken({ key: "৭" }), "7", "Bengali seven")
    assert.equal(keyToken({ key: "٣" }), "3", "Arabic-Indic three")
    assert.equal(keyToken({ key: "०" }), "0", "Devanagari zero")
    assert.equal(keyToken({ key: "𝟗" }), "9", "a mathematical digit (an astral run of runs)")
    assert.equal(keyToken({ key: "²" }), null, "a superscript is no decimal digit")
    assert.equal(keyToken(press("1", "Digit1", { shiftKey: true })), "1", "AZERTY Shift+& prints 1")
})

test("rule 3: named keys from key; Process, Unidentified and Dead fall through; other named keys are final", () => {
    assert.equal(keyToken({ key: " " }), "space")
    assert.equal(keyToken({ key: "Spacebar" }), "space")
    const named: Array<[string, string]> = [["Enter", "enter"], ["ArrowLeft", "arrowleft"], ["ArrowRight", "arrowright"], ["ArrowUp", "arrowup"], ["ArrowDown", "arrowdown"], ["Escape", "escape"], ["Backspace", "backspace"], ["Tab", "tab"], ["Home", "home"], ["End", "end"], ["PageUp", "pageup"], ["PageDown", "pagedown"]]
    for (const [key, token] of named) assert.equal(keyToken({ key, code: "KeyF" }), token, key)
    assert.equal(keyToken(press("Process", "KeyJ")), "j", "a CJK input method")
    assert.equal(keyToken(press("Unidentified", "KeyF")), "f")
    assert.equal(keyToken(press("Dead", "KeyN")), "n")
    for (const [code, value] of Object.entries(NUMPAD_NUMLOCK_OFF)) {
        assert.notEqual(keyToken(press(value, code)), code.slice(-1), `Num Lock off ${code} is no digit in standard mode`)
    }
    assert.equal(keyToken(press("Clear", "Numpad5")), null)
    assert.equal(keyToken(press("Shift", "ShiftLeft")), null)
    assert.equal(keyToken(press("F1", "F1")), null)
})

test("rule 4: the physical key on Cyrillic, Devanagari and CJK layouts, never with a modifier", () => {
    assert.equal(keyToken(press("а", "KeyF")), "f", "Russian а on the F key")
    assert.equal(keyToken(press("о", "KeyJ")), "j", "Russian о on the J key")
    assert.equal(keyToken(press("ि", "KeyF")), "f", "InScript ि on the F key")
    assert.equal(keyToken(press("Process", "KeyJ")), "j")
    assert.equal(keyToken(press("&", "Digit1")), "1", "AZERTY & unshifted")
    assert.equal(keyToken(press("é", "Digit2")), "2", "AZERTY é unshifted")
    assert.equal(keyToken(press("&", "Digit7", { shiftKey: true })), null, "US Shift+7 stays rejected")
    assert.equal(keyToken(press("Process", "Numpad4")), "4")
    assert.equal(keyToken(press("Process", "Space")), "space")
    assert.equal(keyToken(press("Process", "NumpadEnter")), "enter")
    assert.equal(keyToken(press("ƒ", "KeyF", { altKey: true })), null)
    assert.equal(keyToken(press("а", "KeyF", { metaKey: true })), null)
    assert.equal(keyToken(press(";", "Semicolon")), null, "a code without a token")
    assert.equal(keyToken(press(",", "KeyM")), null, "AZERTY's comma on the M key is no m")
    assert.equal(keyToken(press(".", "KeyE")), null, "Dvorak's full stop on the E key is no e")
})

test("rule 5 and the edge cases: synthetic rail events, Android, empty values", () => {
    assert.equal(keyToken({ key: "F", isTrusted: false }), "f", "the rails send { key: 'F' } without code")
    assert.equal(keyToken({ key: "J", isTrusted: false }), "j")
    assert.equal(keyToken({ key: "Unidentified", code: "" }), null, "Android")
    assert.equal(keyToken({ key: "f", code: "" }), "f", "Android with a character")
    assert.equal(keyToken({ key: "" }), null)
    assert.equal(keyToken({ key: "?" }), null)
    assert.equal(keyToken({ key: undefined as unknown as string, code: "KeyF" }), "f", "a missing key value")
})

test("every layout: the letter and digit keys give the intended token without modifiers", () => {
    for (const [name, layout] of Object.entries(LAYOUTS)) {
        for (const code of CORE_CODES) {
            const token = keyToken(press(layout[code].base, code))
            if (code.startsWith("Key")) {
                const printed = layout[code].base
                // a Latin letter as printed; ASCII punctuation of a Latin layout (AZERTY's ","
                // on the M key, Dvorak's "." on the E key) is no letter; else the physical key
                const expected = /^[a-z]$/i.test(printed) ? printed.toLowerCase() : /^[!-~]$/.test(printed) ? null : code.slice(3).toLowerCase()
                assert.equal(token, expected, `${name} ${code} ${printed}`)
            } else if (code.startsWith("Digit") || code.startsWith("Numpad") && code.length === 7) {
                assert.equal(token, code.slice(-1), `${name} ${code} ${layout[code].base}`)
            }
        }
    }
    // a non-Latin layout with Shift: letters still by their physical key
    assert.equal(keyToken(press(RU_JCUKEN.KeyF.shift, "KeyF", { shiftKey: true })), "f")
    assert.equal(keyToken(press(HI_INSCRIPT.KeyJ.shift, "KeyJ", { shiftKey: true })), "j")
    assert.equal(keyToken(press(ZH_IME.KeyF.shift, "KeyF", { shiftKey: true })), "f")
    // InScript Shift+digit prints a conjunct: no digit
    assert.equal(keyToken(press(HI_INSCRIPT.Digit7.shift, "Digit7", { shiftKey: true })), null)
})

test("physicalAlso keeps the union of the printed and the physical key, without a modifier gate", () => {
    const opts = { mode: "physicalAlso" as const }
    assert.equal(keyToken(press("u", "KeyF"), opts), "u")
    assert.deepEqual(keyTokens(press("u", "KeyF"), opts), ["u", "f"])
    assert.equal(matchesKey(press("u", "KeyF"), ["f"], opts), true, "Dvorak's physical F")
    assert.equal(matchesKey(press("u", "KeyF"), ["f"]), false, "standard mode: the printed u")
    assert.equal(matchesKey(press("ƒ", "KeyF", { altKey: true }), ["f"], opts), true, "no modifier gate, as today's hybrid sites")
    assert.equal(matchesKey({ key: "F", isTrusted: false }, ["f"], opts), true, "synthetic rail press")
    assert.equal(responseIndex(press("Process", "KeyJ"), [["f"], ["j"]], opts), 1)
    assert.deepEqual(keyTokens(press("f", "KeyF"), opts), ["f"], "one token when both agree")
})

test("codeFirst: the physical digit key first, also with Shift and with Num Lock off", () => {
    const opts = { mode: "codeFirst" as const }
    assert.equal(keyToken(press("!", "Digit1", { shiftKey: true }), opts), "1")
    assert.equal(keyToken(press("End", "Numpad1"), opts), "1")
    assert.equal(keyToken(press("&", "Digit1"), opts), "1")
    assert.equal(keyToken({ key: "3", isTrusted: false }, opts), "3", "the on-screen pad")
    assert.equal(keyToken(press("3", ""), opts), "3")
    assert.equal(keyToken(press("f", "KeyF"), opts), "f", "a letter as in standard mode")
})

test("responseIndex and matchesKey: tokens, key values and legacy code entries", () => {
    assert.equal(responseIndex(press("F", "KeyF", { shiftKey: true }), [["f"], ["j"]]), 0)
    assert.equal(responseIndex(press("а", "KeyF"), [["f"], ["j"]]), 0, "Russian layout")
    assert.equal(responseIndex(press("j", "KeyJ"), [["F"], ["J"]]), 1, "an upper-case entry")
    assert.equal(responseIndex({ key: " " }, [[" "]]), 0, "a key value entry")
    assert.equal(responseIndex({ key: " " }, [["space"]]), 0)
    assert.equal(responseIndex(press("Clear", "Numpad5"), [["Numpad5"]]), 0, "a legacy code entry matches its physical key exactly")
    assert.equal(responseIndex(press("f", "keyf"), [["KeyF"]]), -1)
    assert.equal(responseIndex(press("g", "KeyG"), [["f"], ["j"]]), -1)
    assert.equal(responseIndex({ key: "f" }, []), -1)
    assert.equal(responseIndex({ key: "", code: "" }, [[""]]), -1)
    assert.equal(matchesKey(press("Enter", "NumpadEnter"), ["j", "space", "enter"]), true)
})

test("toToken, keyLabel, codeForToken, physicalKeyId and isModifierChord", () => {
    assert.equal(toToken("F"), "f")
    assert.equal(toToken(" "), "space")
    assert.equal(toToken("space"), "space")
    assert.equal(toToken("Enter"), "enter")
    assert.equal(toToken("KeyF"), null)
    assert.equal(keyLabel("f"), "F")
    assert.equal(keyLabel("F"), "F")
    assert.equal(keyLabel("7"), "7")
    assert.equal(keyLabel("space"), "Space")
    assert.equal(keyLabel("escape"), "Esc")
    assert.equal(keyLabel("space", (key) => `<${key}>`), "<common.keys.space>")
    assert.equal(keyLabel("f", () => "unused"), "F", "letters never go through the messages")
    assert.equal(keyLabel("?"), "")
    assert.equal(codeForToken("f"), "KeyF")
    assert.equal(codeForToken("7"), "Digit7")
    assert.equal(codeForToken("space"), "Space")
    assert.equal(codeForToken("arrowleft"), "ArrowLeft")
    assert.equal(codeForToken("?"), null)
    assert.equal(physicalKeyId({ key: "F", code: "KeyF" }), "KeyF")
    assert.equal(physicalKeyId({ key: "f", code: "" }), "F")
    assert.equal(physicalKeyId({ key: "j" }), "J")
    assert.equal(isModifierChord({}), false)
    assert.equal(isModifierChord({ altKey: true }), true)
})

test("the layout matrix is complete (the oracle runs over it)", () => {
    const us = layoutMatrix("US-QWERTY")
    const de = layoutMatrix("DE-QWERTZ")
    assert.ok(us.length > 1000, String(us.length))
    assert.ok(de.length > us.length, "German adds AltGr")
    for (const [name, events] of [["US", us], ["DE", de]] as const) {
        const codes = new Set(events.map((event) => event.code))
        for (const code of LAYOUT_CODES) assert.ok(codes.has(code), `${name} ${code}`)
    }
    for (const code of ["Backspace", "Tab", "Escape", "Minus", "BracketLeft", "Semicolon", "Quote", "Backquote", "Equal", "Backslash", "IntlBackslash", "Comma", "Period", "Slash", "ShiftLeft", "ControlLeft", "AltRight", "F1", "F12", "Insert", "Delete", "NumpadDecimal", "NumpadAdd", "NumpadSubtract", "NumpadMultiply", "NumpadDivide", "NumLock", "CapsLock"]) {
        assert.ok(LAYOUT_CODES.includes(code), code)
    }
    assert.equal(DE_QWERTZ.Semicolon.base, "ö")
    assert.equal(DE_QWERTZ.Minus.base, "ß")
    assert.equal(DE_QWERTZ.Backquote.base, "Dead")
    assert.equal(DE_QWERTZ.AltRight.base, "AltGraph")
    assert.ok(de.some((event) => event.label.includes("AltGr-Linux") && event.altKey !== true && event.ctrlKey !== true), "the flagless Linux AltGr")
    assert.ok(us.some((event) => event.isTrusted === false && event.code === undefined))
    assert.ok(us.some((event) => event.code === "" && event.key === "Unidentified"))
    assert.ok(us.some((event) => event.label.includes("NumLock off")))
})
