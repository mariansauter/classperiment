// Keyboard layouts for the key tests (v0.22.0, src/lib/keys.ts): what
// KeyboardEvent.key a browser reports for each physical key (KeyboardEvent.code)
// of eight layouts, without and with Shift. All eight layouts cover
// CORE_CODES: KeyA–KeyZ, Digit0–Digit9, Numpad0–Numpad9, Space, Enter,
// NumpadEnter and the four arrows. US-QWERTY and DE-QWERTZ cover the complete
// keyboard (LAYOUT_CODES): also the punctuation and umlaut keys with their
// German base and Shift values and dead keys, Escape, Tab, Backspace, Insert,
// Delete, Home, End, PageUp, PageDown, CapsLock, NumLock, ScrollLock, Pause,
// PrintScreen, ContextMenu, Shift, Control, Alt, AltGraph and Meta pressed on
// their own, F1–F12 and the numeric keypad's operators. The numeric keypad is
// given with Num Lock on; NUMPAD_NUMLOCK_OFF has the values without Num Lock
// (Windows also reports these for Shift+Numpad).
// Sources: the layouts as Windows and macOS ship them (US, German T1, French
// AZERTY, Spanish, Russian ЙЦУКЕН, US Dvorak, Hindi InScript); "zh-IME" is a
// Chinese input method in composition mode, which reports "Process" for the
// letter and digit keys while code keeps the physical key.

export interface LayoutKey {
    base: string
    shift: string
}

export type Layout = Readonly<Record<string, LayoutKey>>

const LETTER_CODES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => `Key${letter}`)
const DIGIT_CODES = "0123456789".split("").map((digit) => `Digit${digit}`)
const NUMPAD_CODES = "0123456789".split("").map((digit) => `Numpad${digit}`)
export const CORE_CODES: readonly string[] = [...LETTER_CODES, ...DIGIT_CODES, ...NUMPAD_CODES, "Space", "Enter", "NumpadEnter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]

// the rest of a full US (ANSI plus the ISO key IntlBackslash) and German (ISO)
// keyboard: the punctuation codes (their values per layout below), then the
// named keys, whose key value is the same on both layouts and with Shift
const PUNCTUATION_CODES = ["Backquote", "Minus", "Equal", "BracketLeft", "BracketRight", "Backslash", "Semicolon", "Quote", "Comma", "Period", "Slash", "IntlBackslash"]
const FUNCTION_CODES = Array.from({ length: 12 }, (_, index) => `F${index + 1}`)
const NAMED_KEYS: Readonly<Record<string, string>> = {
    Escape: "Escape", Tab: "Tab", Backspace: "Backspace", CapsLock: "CapsLock", Insert: "Insert", Delete: "Delete",
    Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown", PrintScreen: "PrintScreen", ScrollLock: "ScrollLock",
    Pause: "Pause", NumLock: "NumLock", ContextMenu: "ContextMenu",
    ShiftLeft: "Shift", ShiftRight: "Shift", ControlLeft: "Control", ControlRight: "Control", AltLeft: "Alt",
    MetaLeft: "Meta", MetaRight: "Meta",
    ...Object.fromEntries(FUNCTION_CODES.map((code) => [code, code]))
}
// the keypad's operators (AltRight: "Alt" on US, "AltGraph" on German, below)
const NUMPAD_OPERATORS: Readonly<Record<string, string>> = { NumpadAdd: "+", NumpadSubtract: "-", NumpadMultiply: "*", NumpadDivide: "/" }
export const LAYOUT_CODES: readonly string[] = [...CORE_CODES, ...PUNCTUATION_CODES, ...Object.keys(NAMED_KEYS), "AltRight", ...Object.keys(NUMPAD_OPERATORS), "NumpadDecimal"]

// Numpad0–9 and NumpadDecimal without Num Lock
export const NUMPAD_NUMLOCK_OFF: Readonly<Record<string, string>> = {
    Numpad0: "Insert", Numpad1: "End", Numpad2: "ArrowDown", Numpad3: "PageDown", Numpad4: "ArrowLeft",
    Numpad5: "Clear", Numpad6: "ArrowRight", Numpad7: "Home", Numpad8: "ArrowUp", Numpad9: "PageUp", NumpadDecimal: "Delete"
}

// the full keyboard: the core layout plus the punctuation keys (base and
// Shift values in PUNCTUATION_CODES order), the named keys, AltRight and the
// keypad (the decimal key per layout)
function full(core: Layout, punctuation: readonly string[], punctuationShifted: readonly string[], altRight: string, decimal: string): Layout {
    const layout: Record<string, LayoutKey> = { ...core }
    PUNCTUATION_CODES.forEach((code, index) => {
        layout[code] = { base: punctuation[index], shift: punctuationShifted[index] }
    })
    for (const [code, key] of Object.entries(NAMED_KEYS)) layout[code] = { base: key, shift: key }
    layout.AltRight = { base: altRight, shift: altRight }
    for (const [code, key] of Object.entries(NUMPAD_OPERATORS)) layout[code] = { base: key, shift: key }
    layout.NumpadDecimal = { base: decimal, shift: NUMPAD_NUMLOCK_OFF.NumpadDecimal }
    return layout
}

// letters: the 26 base characters in the order of KeyA … KeyZ (shift: upper case unless given)
function build(letters: readonly string[], digits: readonly string[], shiftedDigits: readonly string[], shiftedLetters?: readonly string[], space = " "): Layout {
    const layout: Record<string, LayoutKey> = {}
    LETTER_CODES.forEach((code, index) => {
        layout[code] = { base: letters[index], shift: shiftedLetters ? shiftedLetters[index] : letters[index].toUpperCase() }
    })
    DIGIT_CODES.forEach((code, index) => {
        layout[code] = { base: digits[index], shift: shiftedDigits[index] }
    })
    NUMPAD_CODES.forEach((code, index) => {
        layout[code] = { base: String(index), shift: NUMPAD_NUMLOCK_OFF[code] }
    })
    layout.Space = { base: space, shift: space }
    layout.Enter = { base: "Enter", shift: "Enter" }
    layout.NumpadEnter = { base: "Enter", shift: "Enter" }
    for (const arrow of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) layout[arrow] = { base: arrow, shift: arrow }
    return layout
}

const ASCII_DIGITS = "0123456789".split("")
const LATIN = "abcdefghijklmnopqrstuvwxyz".split("")

// KeyA … KeyZ; the US punctuation ` - = [ ] \ ; ' , . / and the ISO key \
export const US_QWERTY: Layout = full(
    build(LATIN, ASCII_DIGITS, ")!@#$%^&*(".split("")),
    ["`", "-", "=", "[", "]", "\\", ";", "'", ",", ".", "/", "\\"],
    ["~", "_", "+", "{", "}", "|", ":", "\"", "<", ">", "?", "|"],
    "Alt",
    "."
)
// German T1: Y and Z swapped; ^ and ´ are dead keys (` with Shift), then ß ü + # ö ä , . - <
export const DE_QWERTZ: Layout = full(
    build("abcdefghijklmnopqrstuvwxzy".split(""), ASCII_DIGITS, ["=", "!", "\"", "§", "$", "%", "&", "/", "(", ")"]),
    ["Dead", "ß", "Dead", "ü", "+", "#", "ö", "ä", ",", ".", "-", "<"],
    ["°", "?", "Dead", "Ü", "*", "'", "Ö", "Ä", ";", ":", "_", ">"],
    "AltGraph",
    ","
)
// French AZERTY: A/Q and Z/W swapped, M on the Semicolon key (KeyM gives ","), the digit row needs Shift
export const FR_AZERTY: Layout = build(
    ["q", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", ",", "n", "o", "p", "a", "r", "s", "t", "u", "v", "z", "x", "y", "w"],
    ["à", "&", "é", "\"", "'", "(", "-", "è", "_", "ç"],
    ASCII_DIGITS,
    ["Q", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "?", "N", "O", "P", "A", "R", "S", "T", "U", "V", "Z", "X", "Y", "W"]
)
// Spanish: Latin letters as US
export const ES_QWERTY: Layout = build(LATIN, ASCII_DIGITS, ["=", "!", "\"", "·", "$", "%", "&", "/", "(", ")"])
// Russian ЙЦУКЕН
const RU_LETTERS = ["ф", "и", "с", "в", "у", "а", "п", "р", "ш", "о", "л", "д", "ь", "т", "щ", "з", "й", "к", "ы", "е", "г", "м", "ц", "ч", "н", "я"]
export const RU_JCUKEN: Layout = build(RU_LETTERS, ASCII_DIGITS, [")", "!", "\"", "№", ";", "%", ":", "?", "*", "("])
// US Dvorak: the physical F prints u, the physical J prints h
const DVORAK_LETTERS = ["a", "x", "j", "e", ".", "u", "i", "d", "c", "h", "t", "n", "m", "b", "r", "l", "'", "p", "o", "y", "g", "k", ",", "q", "f", ";"]
const DVORAK_SHIFTED = ["A", "X", "J", "E", ">", "U", "I", "D", "C", "H", "T", "N", "M", "B", "R", "L", "\"", "P", "O", "Y", "G", "K", "<", "Q", "F", ":"]
export const DVORAK: Layout = build(DVORAK_LETTERS, ASCII_DIGITS, ")!@#$%^&*(".split(""), DVORAK_SHIFTED)
// a Chinese input method in composition: letters and digits report "Process"
const PROCESS = LATIN.map(() => "Process")
export const ZH_IME: Layout = build(PROCESS, ASCII_DIGITS.map(() => "Process"), ASCII_DIGITS.map(() => "Process"), PROCESS)
// Hindi InScript (Devanagari digits on the number row)
const HI_LETTERS = ["ो", "व", "म", "्", "ा", "ि", "ु", "प", "ग", "र", "क", "त", "स", "ल", "द", "ज", "ौ", "ी", "े", "ू", "ह", "न", "ै", "ं", "ब", "ॆ"]
const HI_SHIFTED = ["ओ", "ऴ", "ण", "अ", "आ", "इ", "उ", "फ", "घ", "ऱ", "ख", "थ", "श", "ळ", "ध", "झ", "औ", "ई", "ए", "ऊ", "ङ", "ऩ", "ऐ", "ँ", "भ", "ऎ"]
export const HI_INSCRIPT: Layout = build(HI_LETTERS, "०१२३४५६७८९".split(""), [")", "ऍ", "ॅ", "्र", "र्", "ज्ञ", "त्र", "क्ष", "श्र", "("], HI_SHIFTED)

export const LAYOUTS: Readonly<Record<string, Layout>> = {
    "US-QWERTY": US_QWERTY,
    "DE-QWERTZ": DE_QWERTZ,
    "FR-AZERTY": FR_AZERTY,
    ES: ES_QWERTY,
    "RU-JCUKEN": RU_JCUKEN,
    Dvorak: DVORAK,
    "zh-IME": ZH_IME,
    "hi-InScript": HI_INSCRIPT
}

// Mac Option (alt) characters on a US layout: letters give symbols or a dead
// key, digits symbols; never a Latin letter or an ASCII digit
const MAC_OPTION_LETTERS = ["å", "∫", "ç", "∂", "Dead", "ƒ", "©", "˙", "Dead", "∆", "˚", "¬", "µ", "Dead", "ø", "π", "œ", "®", "ß", "†", "Dead", "√", "∑", "≈", "¥", "Ω"]
const MAC_OPTION_DIGITS = ["º", "¡", "™", "£", "¢", "∞", "§", "¶", "•", "ª"]
export function macOptionKey(code: string): string | null {
    const letter = /^Key([A-Z])$/.exec(code)
    if (letter) return MAC_OPTION_LETTERS[letter[1].charCodeAt(0) - 65]
    const digit = /^Digit([0-9])$/.exec(code)
    if (digit) return MAC_OPTION_DIGITS[Number(digit[1])]
    return null
}

// German AltGr on Windows (Windows reports Ctrl + Alt)
export const DE_ALTGR: Readonly<Record<string, string>> = {
    KeyQ: "@", KeyE: "€", KeyM: "µ", Digit2: "²", Digit3: "³", Digit7: "{", Digit8: "[", Digit9: "]", Digit0: "}",
    Minus: "\\", BracketRight: "~", IntlBackslash: "|"
}

// German AltGr on Linux (X11, Wayland) and ChromeOS: the third level of the
// xkb "de" layout; altKey and ctrlKey stay false, only
// getModifierState("AltGraph") is true. "Dead" is a dead key (belowdot on J,
// cedilla on ´, diaeresis on ü, tilde on +, double acute on ö, caron on ä).
export const DE_ALTGR_LINUX: Readonly<Record<string, string>> = {
    Digit1: "¹", Digit2: "²", Digit3: "³", Digit4: "¼", Digit5: "½", Digit6: "¬", Digit7: "{", Digit8: "[", Digit9: "]", Digit0: "}",
    Backquote: "′", Minus: "\\", Equal: "Dead",
    KeyQ: "@", KeyW: "ł", KeyE: "€", KeyR: "¶", KeyT: "ŧ", KeyY: "←", KeyU: "↓", KeyI: "→", KeyO: "ø", KeyP: "þ", BracketLeft: "Dead", BracketRight: "Dead",
    KeyA: "æ", KeyS: "ſ", KeyD: "ð", KeyF: "đ", KeyG: "ŋ", KeyH: "ħ", KeyJ: "Dead", KeyK: "ĸ", KeyL: "ł", Semicolon: "Dead", Quote: "Dead", Backslash: "’",
    IntlBackslash: "|", KeyZ: "»", KeyX: "«", KeyC: "¢", KeyV: "„", KeyB: "“", KeyN: "”", KeyM: "µ", Comma: "·", Period: "…", Slash: "–"
}
const ALTGRAPH_STATE = (keyArg: string) => keyArg === "AltGraph"

export interface MatrixEvent {
    key: string
    code?: string
    shiftKey?: boolean
    altKey?: boolean
    ctrlKey?: boolean
    metaKey?: boolean
    repeat?: boolean
    isTrusted?: boolean
    // Linux/ChromeOS AltGr: true for "AltGraph"
    getModifierState?(keyArg: string): boolean
    // a readable label for failure messages
    label: string
}

// The full matrix of a layout: every code it covers × Shift × each modifier
// (none, Ctrl, Meta, Alt as on Windows, Mac Option, for DE AltGr as on
// Windows and as on Linux/ChromeOS) × repeat, plus Num Lock off, the synthetic
// { key } events of the touch rails (isTrusted false, no code) and Android's
// empty code.
export function layoutMatrix(name: string): MatrixEvent[] {
    const layout = LAYOUTS[name]
    const events: MatrixEvent[] = []
    for (const code of LAYOUT_CODES) {
        if (!layout[code]) continue
        for (const shiftKey of [false, true]) {
            const key = shiftKey ? layout[code].shift : layout[code].base
            const variants: Array<{ key: string; mods: Partial<MatrixEvent>; tag: string }> = [
                { key, mods: {}, tag: "" },
                { key, mods: { ctrlKey: true }, tag: "Ctrl" },
                { key, mods: { metaKey: true }, tag: "Meta" },
                { key, mods: { altKey: true }, tag: "Alt" }
            ]
            const option = macOptionKey(code)
            if (option !== null) variants.push({ key: option, mods: { altKey: true }, tag: "Option" })
            if (name === "DE-QWERTZ" && DE_ALTGR[code] && !shiftKey) variants.push({ key: DE_ALTGR[code], mods: { ctrlKey: true, altKey: true }, tag: "AltGr" })
            if (name === "DE-QWERTZ" && DE_ALTGR_LINUX[code] && !shiftKey) variants.push({ key: DE_ALTGR_LINUX[code], mods: { getModifierState: ALTGRAPH_STATE }, tag: "AltGr-Linux" })
            for (const variant of variants) {
                for (const repeat of [false, true]) {
                    events.push({ key: variant.key, code, shiftKey, ...variant.mods, repeat, isTrusted: true, label: `${name} ${variant.tag}${shiftKey ? "+Shift" : ""} ${code} ${JSON.stringify(variant.key)}${repeat ? " repeat" : ""}` })
                }
            }
            // Android: code "" with the character (or "Unidentified")
            events.push({ key, code: "", shiftKey, isTrusted: true, label: `${name} android ${JSON.stringify(key)}` })
        }
        if (NUMPAD_NUMLOCK_OFF[code]) {
            events.push({ key: NUMPAD_NUMLOCK_OFF[code], code, isTrusted: true, label: `${name} NumLock off ${code}` })
        }
    }
    events.push({ key: "Unidentified", code: "", isTrusted: true, label: `${name} android Unidentified` })
    // the touch rails and the on-screen pads: { key } only
    for (const key of ["F", "J", "R", "B", "D", "K", "S", "G", "H", "f", "j", " ", "Enter", "1", "2", "3", "4", "5", "9", "0"]) {
        events.push({ key, isTrusted: false, label: `synthetic ${JSON.stringify(key)}` })
    }
    return events
}
