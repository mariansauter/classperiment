// Response keys (v0.22.0): one helper decides per keydown which key a student
// meant, whatever the keyboard layout. The layout is not the page language (a
// German student may type on a Russian layout, a French one on AZERTY or
// QWERTY), so nothing here reads a locale. Every runner reads its response
// keys through this file, and only this file reads KeyboardEvent.code.
//
// A token is the key in one spelling: a lower-case Latin letter ("f"), an
// ASCII digit ("7") or a named key ("space", "enter", "escape", "backspace",
// "tab", "arrowleft", "arrowright", "arrowup", "arrowdown", "home", "end",
// "pageup", "pagedown").
//
// keyToken, mode "standard" (the default), in this order:
// 1. key is one ASCII letter: that letter, lower case (QWERTY, QWERTZ, AZERTY,
//    Dvorak: the printed letter wins); the two letters whose capital is an
//    ASCII letter count as that letter, as the toUpperCase lookups before
//    v0.22 did: long s "ſ" (German AltGr+S on Linux) → s, dotless "ı"
//    (Turkish) → i;
// 2. key is one ASCII digit: the digit; one decimal digit of another script
//    (Devanagari ०-९, Bengali ০-৯, Arabic-Indic ٠-٩, …): its ASCII value;
// 3. a named key from key (" " and "Spacebar" → space, Enter, the arrows,
//    Escape, Backspace, Tab, Home, End, PageUp, PageDown); "Process",
//    "Unidentified" and "Dead" fall through to rule 4, any other named key the
//    browser reports ("Shift", "Clear", "Insert", "F1", …) is final: null (so
//    the numeric keypad without Num Lock stays no digit, as before v0.22);
// 4. the physical key, only without Alt, Ctrl, Meta and AltGr (Mac Option+F
//    "ƒ" and AltGr symbols never count; Windows reports AltGr as Ctrl + Alt,
//    Linux and ChromeOS only through getModifierState("AltGraph")): KeyX → x, NumpadN → N, DigitN → N only
//    without Shift (AZERTY's unshifted digit row; QWERTY Shift+7 "&" stays
//    rejected), Space → space, Enter/NumpadEnter → enter. This covers
//    Cyrillic, Greek, Arabic, Persian, Hebrew, Devanagari and Bengali layouts
//    and an active CJK input method (key "Process", code "KeyF"). A key printing ASCII punctuation (a Latin
//    layout) falls back on the digit row only: AZERTY's "&" is 1, but its ","
//    on the M key and Dvorak's "." on the E key are no letters;
// 5. else null.
// The touch rails dispatch synthetic keydowns with { key: "F" } and no code
// (rule 1), so no rule may ever match on the code alone.
//
// Mode "physicalAlso" (the hybrid runners): today's union rule, the printed
// key (rules 1–3) OR the physical key without a modifier gate (Dvorak's
// physical F counts as f too); with physicalFirst (responseIndex only: the
// two helpers that checked the code first) the physical key decides before
// the printed one when they name different fields. Mode "codeFirst" (emotional attentional blink,
// visual masking): the physical digit key (DigitN/NumpadN, also with Shift
// and with Num Lock off) before the printed key.
//
// Pure, no imports (tests load it in node), no allocation on the hot path.

export type KeyToken = string
export type KeyMode = "standard" | "physicalAlso" | "codeFirst"

export interface KeyLike {
    key: string
    code?: string
    shiftKey?: boolean
    altKey?: boolean
    ctrlKey?: boolean
    metaKey?: boolean
    isTrusted?: boolean
    // KeyboardEvent.getModifierState (read for "AltGraph" only)
    getModifierState?(keyArg: string): boolean
}

export interface KeyOptions {
    mode?: KeyMode
    // with mode "physicalAlso" in responseIndex: the physical key's field
    // before the printed key's (affect misattribution, Gabor contrast)
    physicalFirst?: boolean
}

const LOWER: readonly string[] = "abcdefghijklmnopqrstuvwxyz".split("")
const DIGITS: readonly string[] = "0123456789".split("")
const NAMED_TOKENS: ReadonlySet<string> = new Set(["space", "enter", "escape", "backspace", "tab", "arrowleft", "arrowright", "arrowup", "arrowdown", "home", "end", "pageup", "pagedown"])

// the decimal digit of another script (Unicode Nd: contiguous runs of ten from
// zero), as its ASCII digit; null for anything else
// (a constructed RegExp: the project targets ES2017, whose regex literals
// have no \p{…} classes; every supported browser has them)
const ND = new RegExp("^\\p{Nd}$", "u")
function nativeDigit(key: string): string | null {
    const cp = key.codePointAt(0)
    if (cp === undefined || cp < 0x80 || key.length !== (cp > 0xffff ? 2 : 1) || !ND.test(key)) return null
    // walk back to the first digit of the run (a run of runs keeps the ten-step)
    let start = cp
    while (start > 0 && ND.test(String.fromCodePoint(start - 1))) start--
    return DIGITS[(cp - start) % 10]
}

// rule 3: the token of a named key value; undefined when the value is not one
function namedToken(key: string): string | undefined {
    switch (key) {
        case " ":
        case "Spacebar": return "space"
        case "Enter": return "enter"
        case "Escape": return "escape"
        case "Backspace": return "backspace"
        case "Tab": return "tab"
        case "ArrowLeft": return "arrowleft"
        case "ArrowRight": return "arrowright"
        case "ArrowUp": return "arrowup"
        case "ArrowDown": return "arrowdown"
        case "Home": return "home"
        case "End": return "end"
        case "PageUp": return "pageup"
        case "PageDown": return "pagedown"
        default: return undefined
    }
}

// a named key value the browser reports ("Shift", "Clear", "F1"): two or more
// ASCII letters or digits starting with a capital letter
function isNamedKeyValue(key: string): boolean {
    if (key.length < 2) return false
    const first = key.charCodeAt(0)
    if (first < 65 || first > 90) return false
    for (let index = 1; index < key.length; index++) {
        const c = key.charCodeAt(index)
        if (!((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122))) return false
    }
    return true
}

// Rules 1–3 (the printed key). Returns a token, null for a final no, or
// undefined when the physical key may decide (rule 4).
function printed(key: string): string | null | undefined {
    if (key.length === 1) {
        const c = key.charCodeAt(0)
        if (c >= 65 && c <= 90) return LOWER[c - 65]
        if (c >= 97 && c <= 122) return LOWER[c - 97]
        if (c >= 48 && c <= 57) return DIGITS[c - 48]
        if (c === 32) return "space"
        if (c < 0x80) return undefined
        if (c === 0x17f) return "s"
        if (c === 0x131) return "i"
    }
    const named = namedToken(key)
    if (named !== undefined) return named
    if (key === "Process" || key === "Unidentified" || key === "Dead" || key.length === 0) return undefined
    if (isNamedKeyValue(key)) return null
    return nativeDigit(key) ?? undefined
}

// the token of a physical key code; shifted: whether Shift is down (DigitN
// counts without Shift only, unless `anyShift`)
function physical(code: string | undefined, shifted: boolean, anyShift: boolean): string | null {
    if (typeof code !== "string") return null
    const length = code.length
    if (length === 4 && code.charCodeAt(0) === 75 && code.startsWith("Key")) {
        const c = code.charCodeAt(3)
        return c >= 65 && c <= 90 ? LOWER[c - 65] : null
    }
    if (length === 6 && code.startsWith("Digit")) {
        const c = code.charCodeAt(5)
        return c >= 48 && c <= 57 && (anyShift || !shifted) ? DIGITS[c - 48] : null
    }
    if (length === 7 && code.startsWith("Numpad")) {
        const c = code.charCodeAt(6)
        return c >= 48 && c <= 57 ? DIGITS[c - 48] : null
    }
    if (code === "Space") return "space"
    if (code === "Enter" || code === "NumpadEnter") return "enter"
    return null
}

// the physical digit key (DigitN, NumpadN) whatever Shift or Num Lock does
function physicalDigit(code: string | undefined): string | null {
    if (typeof code !== "string") return null
    if ((code.length === 6 && code.startsWith("Digit")) || (code.length === 7 && code.startsWith("Numpad"))) {
        const c = code.charCodeAt(code.length - 1)
        return c >= 48 && c <= 57 ? DIGITS[c - 48] : null
    }
    return null
}

// Alt, Ctrl, Meta or AltGr: AltGr arrives as Ctrl + Alt on Windows, but on
// Linux (X11, Wayland) and ChromeOS altKey and ctrlKey stay false and only
// getModifierState("AltGraph") says so
function hasModifier(e: KeyLike): boolean {
    if (e.altKey === true || e.ctrlKey === true || e.metaKey === true) return true
    return typeof e.getModifierState === "function" && e.getModifierState("AltGraph") === true
}

function standardToken(e: KeyLike): KeyToken | null {
    const key = typeof e.key === "string" ? e.key : ""
    const first = printed(key)
    if (first !== undefined) return first
    if (hasModifier(e)) return null
    const token = physical(e.code, e.shiftKey === true, false)
    // ASCII punctuation comes from a Latin layout, whose letter keys print
    // their letters (rule 1): only the digit row falls back there (AZERTY's
    // "&" is the 1 key), never a letter key (AZERTY's "," on the M key,
    // Dvorak's "." on the E key)
    if (token !== null && key.length === 1 && key.charCodeAt(0) < 0x80 && !isDigitCode(e.code) && !isHebrewLetterKey(key, e.code)) return null
    return token
}

// The Hebrew layout prints "/" on the Q key and "'" on the W key; its other
// letter keys print Hebrew letters. No Latin layout has these two pairs
// (Dvorak's "'" is on Q, its "/" right of P).
function isHebrewLetterKey(key: string, code: string | undefined): boolean {
    return (key === "/" && code === "KeyQ") || (key === "'" && code === "KeyW")
}

function isDigitCode(code: string | undefined): boolean {
    return typeof code === "string" && code.length === 6 && code.startsWith("Digit")
}

// The token of a keydown (see the rules above); for "physicalAlso" the printed
// token, else the physical one.
export function keyToken(e: KeyLike, opts?: KeyOptions): KeyToken | null {
    const mode = opts?.mode
    if (mode === undefined || mode === "standard") return standardToken(e)
    if (mode === "codeFirst") return physicalDigit(e.code) ?? standardToken(e)
    const key = typeof e.key === "string" ? e.key : ""
    return printed(key) ?? physical(e.code, false, true)
}

// Every token a keydown stands for: one (or none) in "standard" and
// "codeFirst", the printed and the physical one in "physicalAlso".
export function keyTokens(e: KeyLike, opts?: KeyOptions): KeyToken[] {
    if (opts?.mode !== "physicalAlso") {
        const token = keyToken(e, opts)
        return token === null ? [] : [token]
    }
    const key = typeof e.key === "string" ? e.key : ""
    const first = printed(key) ?? null
    const second = physical(e.code, false, true)
    const out: KeyToken[] = []
    if (first !== null) out.push(first)
    if (second !== null && second !== first) out.push(second)
    return out
}

// a legacy code entry of a response list ("KeyF", "Digit1", "Numpad1",
// "Space", "NumpadEnter"): it names one physical key and matches only that
// key exactly (responseFieldsLogic.ts keeps such lists working; the runners'
// lists hold tokens since v0.22.0)
export function isCodeName(entry: string): boolean {
    return /^(?:Key[A-Z]|Digit[0-9]|Numpad[0-9]|Space|NumpadEnter)$/.test(entry)
}

// the token a list entry or a stored value stands for: a token as it is,
// else the token of the key value ("F" → f, " " → space, "Enter" → enter)
export function toToken(value: string): KeyToken | null {
    if (NAMED_TOKENS.has(value)) return value
    const first = printed(value)
    return first === undefined ? null : first
}

// The token of what a key helper was given: a keydown (keyToken with the
// mode) or a string, which is a token or a key value (toToken: "f", "F" and
// " " as before).
export function inputToken(input: string | KeyLike, opts?: KeyOptions): KeyToken | null {
    return typeof input === "string" ? toToken(input) : keyToken(input, opts)
}

// the token a code entry names on a QWERTY layout ("KeyF" → f, "Digit1" and
// "Numpad1" → 1), for a held key known only by its token
export function codeEntryToken(entry: string): KeyToken | null {
    return isCodeName(entry) ? physical(entry, false, true) : null
}

function entryMatches(entry: string, first: string | null, second: string | null, e: KeyLike): boolean {
    if (entry.length === 0) return false
    if (isCodeName(entry)) return typeof e.code === "string" && e.code === entry
    const want = toToken(entry)
    return want !== null && (want === first || want === second)
}

// The field a keydown belongs to (the first list holding one of its tokens),
// or -1. Entries are tokens ("f", "space"); a key value ("F", " ") counts as
// its token; a legacy code entry ("KeyF") matches that physical key only.
export function responseIndex(e: KeyLike, fields: ReadonlyArray<readonly string[]>, opts?: KeyOptions): number {
    const also = opts?.mode === "physicalAlso"
    const first = also ? (printed(typeof e.key === "string" ? e.key : "") ?? null) : keyToken(e, opts)
    const second = also ? physical(e.code, false, true) : null
    if (also && opts?.physicalFirst === true && second !== null) {
        for (let index = 0; index < fields.length; index++) {
            const entries = fields[index]
            for (let at = 0; at < entries.length; at++) {
                if (entryMatches(entries[at], null, second, e)) return index
            }
        }
    }
    for (let index = 0; index < fields.length; index++) {
        const entries = fields[index]
        for (let at = 0; at < entries.length; at++) {
            if (entryMatches(entries[at], first, second, e)) return index
        }
    }
    return -1
}

export function matchesKey(e: KeyLike, expected: readonly KeyToken[], opts?: KeyOptions): boolean {
    const also = opts?.mode === "physicalAlso"
    const first = also ? (printed(typeof e.key === "string" ? e.key : "") ?? null) : keyToken(e, opts)
    const second = also ? physical(e.code, false, true) : null
    for (let at = 0; at < expected.length; at++) {
        if (entryMatches(expected[at], first, second, e)) return true
    }
    return false
}

// a key with Ctrl, Cmd or Alt belongs to the browser
export function isModifierChord(e: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean }): boolean {
    return e.ctrlKey === true || e.metaKey === true || e.altKey === true
}

// The physical key of a press for the held-key guard (keyPressGuard.ts): the
// code where the browser names it (KeyF stays KeyF with Shift), else the key
// in capitals.
export function physicalKeyId(e: KeyLike): string {
    return typeof e.code === "string" && e.code.length > 0 ? e.code : e.key.toUpperCase()
}

// The B key of a press whose key the browser does not name: the Arabic layout
// types two letters with it (composition.ts, typeArabicB).
export function isUnnamedKeyB(e: KeyLike): boolean {
    return e.key === "Unidentified" && e.code === "KeyB"
}

// the English names, the fallback when no translator is passed
const NAMED_LABELS: Readonly<Record<string, string>> = {
    space: "Space",
    enter: "Enter",
    escape: "Esc",
    backspace: "Backspace",
    tab: "Tab",
    arrowleft: "←",
    arrowright: "→",
    arrowup: "↑",
    arrowdown: "↓",
    home: "Home",
    end: "End",
    pageup: "Page Up",
    pagedown: "Page Down"
}

// The label of a key: a letter as its Latin capital (the legend printed on
// every keyboard, also next to Cyrillic or Devanagari letters), a digit as it
// is, a named key through the messages (common.keys.<name>), else its English
// name. "" for a value that is no key.
export function keyLabel(token: KeyToken, t?: (key: string) => string): string {
    const normal = toToken(token)
    if (normal === null) return ""
    if (normal.length === 1) {
        const c = normal.charCodeAt(0)
        return c >= 97 && c <= 122 ? String.fromCharCode(c - 32) : normal
    }
    if (t) return t(`common.keys.${normal}`)
    return NAMED_LABELS[normal] ?? ""
}

const NAMED_CODES: Readonly<Record<string, string>> = {
    space: "Space",
    enter: "Enter",
    escape: "Escape",
    backspace: "Backspace",
    tab: "Tab",
    arrowleft: "ArrowLeft",
    arrowright: "ArrowRight",
    arrowup: "ArrowUp",
    arrowdown: "ArrowDown",
    home: "Home",
    end: "End",
    pageup: "PageUp",
    pagedown: "PageDown"
}

// The physical code of a token on a QWERTY layout ("f" → "KeyF", "7" →
// "Digit7", "space" → "Space"), null for a value that is no key.
export function codeForToken(token: KeyToken): string | null {
    const normal = toToken(token)
    if (normal === null) return null
    if (normal.length === 1) {
        const c = normal.charCodeAt(0)
        return c >= 97 && c <= 122 ? `Key${String.fromCharCode(c - 32)}` : `Digit${normal}`
    }
    return NAMED_CODES[normal] ?? null
}
