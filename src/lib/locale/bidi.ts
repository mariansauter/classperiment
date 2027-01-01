// Right-to-left pages (Arabic, Persian, Hebrew). Two jobs:
//
// 1. The direction of the page: <html dir="rtl"> for a language whose
//    registry row says so, no attribute for the others (dirAttribute,
//    dirSyncSnippet). The layout rules are in globals.css.
// 2. Invisible direction marks. The message files, the runtime copy and the
//    page texts hold plain text in reading order; the marks are added when a
//    text is loaded, so no translator, checker or test of the files ever sees
//    one. The browser orders letters by itself; it needs help where a number,
//    a sign or a Latin letter stands in a right-to-left sentence:
//    - LRM (U+200E) in front of every number and every inserted value, with
//      its sign: "-5 ms", "50-100", "3 / 24", "95%" keep their order. Without
//      it the unit, the sign and the end of a range change sides;
//    - LRM on both sides of < > and their relatives: they are mirrored
//      characters, and "<" would be drawn as ">" (the arrow of a flanker);
//    - RLM (U+200F) in front of a text that does not begin with a
//      right-to-left letter: inside a task the first letter decides the
//      direction of a paragraph (unicode-bidi: plaintext), and the "F" of
//      "F for left" would turn the whole sentence round;
//    - LRM at the end of a text that ends with a space, a colon, an opening
//      bracket or "=": the code puts a number or a key after it;
//    - LRM behind a sign that ends a Latin name ("CS+", "d\u2032") and behind a
//      percent sign after a space;
//    - a label with a left and a right end ("left <- ... -> right", the axis
//      of a figure) keeps left on the left. Arrows never change direction: one
//      that means "then" or "stands for" is a word or a colon in the texts.
// Never for a text that is compared with what a student types, for a key of
// an object or for a file: stripBidiMarks takes the marks off again.
// Every function returns its input for a left-to-right language.
import type { RuntimeReplacementTable } from "../tasks/runtimeCopy/types"
import { localeInfo } from "./info"
import type { LocaleInfo } from "./registry"

export const LRM = "\u200e"
export const RLM = "\u200f"
const LRI = "\u2066"
const FSI = "\u2068"
const PDI = "\u2069"

export function isRtlLocale(locale: unknown): boolean {
    return localeInfo(locale).dir === "rtl"
}

// the dir attribute of <html>: none for a left-to-right language, so its pages keep their markup
export function dirAttribute(locale: unknown): "rtl" | null {
    return isRtlLocale(locale) ? "rtl" : null
}

// What the inline script of the [locale] layout adds (as dataScriptSyncSnippet
// in src/fonts/scripts.ts): the root layout takes the direction from the
// cookie or Accept-Language, which can differ from the page's language. Empty
// while no enabled language runs from right to left.
export function dirSyncSnippet(pageLocale: string, enabled: readonly string[]): string {
    if (!enabled.some(isRtlLocale)) return ""
    return isRtlLocale(pageLocale)
        ? ";document.documentElement.setAttribute(\"dir\",\"rtl\")"
        : ";document.documentElement.removeAttribute(\"dir\")"
}

// U+200E, U+200F, U+061C, U+202A to U+202E, U+2066 to U+2069
const MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g
export function stripBidiMarks(text: string): string {
    return text.replace(MARKS, "")
}

// a number the code formats itself ("-12.3", "+4"), for a place where a unit
// or a right-to-left word may follow or precede it
export function ltrNumber(text: string, locale: unknown): string {
    return isRtlLocale(locale) && text !== "" && !text.startsWith(LRM) ? `${LRM}${text}` : text
}

// constructed: the project targets ES2017, whose regex literals know no \p{...}
const RTL = "\\p{Script=Arabic}\\p{Script=Hebrew}"
const RTL_LETTER = new RegExp(`[${RTL}]`, "u")
const RTL_WORD = new RegExp(`[${RTL}]+`, "uy")
const OTHER_WORD = new RegExp(`(?:(?![${RTL}])\\p{L})+`, "uy")
const LETTER_OR_DIGIT = new RegExp("[\\p{L}\\d]", "u")
// an address: one piece, never a mark inside it
const ADDRESS = /(?:https?:\/\/|www\.)[^\s<>"]+|[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}|[A-Za-z][\w-]*(?:\.[\w-]+)*\.(?:com|org|net|eu|de)(?:\/[^\s<>"]*)?/y
// a number, or numbers joined by a dash, a slash, a hyphen, a minus or a times sign
const NUMBERS = /[.,]?\d[\d.,:]*(?:\s?[\u2013\u2212\-/\u00d7]\s?\d[\d.,:]*)*/y
const SIGN = /[\u00b1\u2248~]\s|[+\-\u2212\u00b1\u2248~]/y
// what may stand before a sign (a hyphen after a letter is no minus)
const BEFORE_SIGN = /^$|[\s(\[\u00ab\u201c"\u05f3\u05f4]/
const MIRRORED = /[<>\u2264\u2265]/
const OPENS_VALUE = /[\s:(\[=]$/
// the sign that ends a Latin name: CS+, CS\u2212, d\u2032
const NAME_SIGN = new RegExp("[+\\u2212\\u2032\\u2033](?![\\p{L}\\d])", "uy")

type Token = { kind: "text" | "arg" | "tag" | "syntax"; value: string }

// An ICU message as a flat list: literal text, values ({name}, {n, number},
// # inside a plural), rich-text tags, and the frame of plural and select.
// A # and a {n, number} come out as {n, number, latn} (ASCII_DIGITS below).
// null for a message this reader does not understand (it stays as it is).
function readMessage(message: string): Token[] | null {
    const tokens: Token[] = []
    // the variable of each open plural, null for a select
    const plural: Array<string | null> = []
    let index = 0
    const add = (kind: Token["kind"], value: string) => {
        const last = tokens[tokens.length - 1]
        if (kind === "text" && last?.kind === "text") last.value += value
        else tokens.push({ kind, value })
        index += value.length
    }
    while (index < message.length) {
        const rest = message.slice(index)
        const char = rest[0]
        if (char === "'") {
            const quoted = /^''|^'[{}<#][^']*(?:'|$)/.exec(rest)
            if (quoted && quoted[0] !== "''") add("syntax", quoted[0])
            else add("text", quoted ? "''" : "'")
        } else if (char === "{") {
            const branches = /^\{\s*([^\s{},]+)\s*,\s*(plural|select|selectordinal)\s*,\s*(?:offset:\d+\s*)?[^\s{}]+\s*\{/.exec(rest)
            const value = /^\{\s*[^\s{},]+\s*(?:,[^{}]*)?\}/.exec(rest)
            if (branches) {
                plural.push(branches[2] === "select" ? null : branches[1])
                add("syntax", branches[0])
            } else if (value) {
                add("arg", value[0])
                tokens[tokens.length - 1].value = value[0].replace(/^\{\s*([^\s{},]+)\s*,\s*number\s*\}$/, "{$1, number, latn}")
            }
            else return null
        } else if (char === "}") {
            if (plural.length === 0) return null
            const next = /^\}\s*[^\s{}]+\s*\{/.exec(rest)
            const end = /^\}\s*\}/.exec(rest)
            if (next) add("syntax", next[0])
            else if (end) {
                plural.pop()
                add("syntax", end[0])
            } else return null
        } else if (char === "#" && plural[plural.length - 1]) {
            add("arg", "#")
            tokens[tokens.length - 1].value = `{${plural[plural.length - 1]}, number, latn}`
        } else {
            const tag = /^<\/?[A-Za-z][\w-]*\s*\/?>/.exec(rest)
            add(tag ? "tag" : "text", tag ? tag[0] : char)
        }
    }
    return plural.length === 0 ? tokens : null
}

// "left <- ... -> right" as a whole label or inside quotation marks: laid out
// from left to right, each part still read from right to left
const TWO_ENDS = /^[^.,:;!?\u061f\u060c\u061b\u00ab\u00bb\u201c\u201d\u201e"\u2190\u2192]*\u2190[^.,:;!?\u061f\u060c\u061b\u00ab\u00bb\u201c\u201d\u201e"\u2190\u2192]*\u2192[^.,:;!?\u061f\u060c\u061b\u00ab\u00bb\u201c\u201d\u201e"\u2190\u2192]*$/
const QUOTED_TWO_ENDS = /([\u00ab\u201c\u201e\u05f4"])([^\u00ab\u00bb\u201c\u201d\u05f4"]*\u2190[^\u00ab\u00bb\u201c\u201d\u05f4"]*\u2192[^\u00ab\u00bb\u201c\u201d\u05f4"]*)([\u00bb\u201c\u201d\u05f4"])/g
const twoEnds = (text: string) => `${LRI}${text.replace(/[\u2190\u2192]/g, (arrow) => `${LRM}${arrow}${LRM}`)}${PDI}`

// An assignment on one line, the left key first ("Left: even \u00b7 Right: odd",
// snarc): the half for the left key stays on the left, each half still read
// from right to left. Known by its English key.
const LEFT_THEN_RIGHT = /^Left\b[^\u00b7]* \u00b7 Right\b[^\u00b7]*$/
function leftThenRight(text: string): string {
    const halves = text.split(" \u00b7 ")
    return halves.length === 2 ? `${LRI}${halves.map((half) => `${FSI}${bidiText(half)}${PDI}`).join(" \u00b7 ")}${PDI}` : bidiText(text)
}

// The end of an axis in a figure: the arrow on the outer side of the label
export function axisEndText(label: string, side: "left" | "right", locale: unknown): string {
    if (!isRtlLocale(locale)) return side === "left" ? `\u2190 ${label}` : `${label} \u2192`
    return side === "left" ? `${LRM}\u2190 ${FSI}${label}${PDI}` : `${LRM}${FSI}${label}${PDI} \u2192`
}

type Strong = "rtl" | "ltr" | null

function mark(tokens: Token[], edges: boolean): string {
    const out: string[] = []
    let first: Strong = null
    // the last character that is no mark
    let previous = ""
    const push = (value: string, strong: Strong = null) => {
        first = first ?? strong
        out.push(value)
        previous = value[value.length - 1]
    }
    const lrm = (at = out.length) => out.splice(at, 0, LRM)
    for (const token of tokens) {
        if (token.kind === "tag") out.push(token.value)
        else if (token.kind === "syntax") {
            first = first ?? "ltr"
            out.push(token.value)
            previous = ""
        } else if (token.kind === "arg") {
            // a sign in front of the value belongs to it
            let at = out.length
            if (/^\s$/.test(out[at - 1] ?? "") && /^[\u00b1\u2248~]$/.test(out[at - 2] ?? "")) at -= 2
            else if (/^[+\-\u2212\u00b1\u2248~]$/.test(out[at - 1] ?? "") && BEFORE_SIGN.test(out[at - 2]?.slice(-1) ?? "")) at -= 1
            lrm(at)
            push(token.value, "ltr")
        } else {
            const text = token.value
            let index = 0
            const read = (pattern: RegExp, from = index) => {
                pattern.lastIndex = from
                return pattern.exec(text)?.[0] ?? ""
            }
            while (index < text.length) {
                const inWord = LETTER_OR_DIGIT.test(previous)
                const address = inWord ? "" : read(ADDRESS)
                const sign = address === "" && BEFORE_SIGN.test(previous) ? read(SIGN) : ""
                const numbers = address === "" ? read(NUMBERS, index + sign.length) : ""
                const rtl = address || numbers ? "" : read(RTL_WORD)
                const other = address || numbers || rtl ? "" : read(OTHER_WORD)
                if (address) push(address, "ltr")
                else if (numbers) {
                    // "T2" is a name: its digit follows a Latin letter
                    if (!/[A-Za-z]/.test(previous)) lrm()
                    push(sign + numbers, "ltr")
                } else if (rtl) push(rtl, "rtl")
                else if (other) {
                    const sign = read(NAME_SIGN, index + other.length)
                    push(other + sign, "ltr")
                    if (sign) {
                        lrm()
                        index += sign.length
                    }
                } else {
                    const char = text[index]
                    if (MIRRORED.test(char)) {
                        lrm()
                        push(char, "ltr")
                        lrm()
                    } else {
                        // "75 %", also as a piece " %" the code puts behind its number
                        const apart = char === "%" && /\s/.test(previous) && /^$|[\d}#]$/.test(out[out.length - 2] ?? "")
                        push(char, char === LRM ? "ltr" : null)
                        if (apart) lrm()
                    }
                }
                index += Math.max(1, address.length + (numbers ? sign.length + numbers.length : 0) + rtl.length + other.length)
            }
        }
    }
    const text = out.join("")
    if (!edges) return text
    const last = tokens[tokens.length - 1]
    return `${first === "ltr" ? RLM : ""}${text}${last.kind === "text" && OPENS_VALUE.test(last.value) ? LRM : ""}`
}

function transform(text: string, tokens: Token[] | null, edges: boolean): string {
    if (tokens === null || !RTL_LETTER.test(text)) return text
    if (TWO_ENDS.test(text) && tokens.every((token) => token.kind === "text")) return twoEnds(text)
    for (const token of tokens) if (token.kind === "text") token.value = token.value.replace(QUOTED_TWO_ENDS, (_, open: string, label: string, close: string) => `${open}${twoEnds(label)}${close}`)
    return mark(tokens, edges)
}

// a plain text (runtime copy, page texts)
export function bidiText(text: string, options: { edges?: boolean } = {}): string {
    return transform(text, [{ kind: "text", value: text }], options.edges !== false)
}

// An ICU message. The numbers it formats itself follow the page's language,
// which in Persian means Persian digits, in Arabic whatever the browser
// prefers: they name the format "latn" (src/lib/i18nRequest.ts hands it to
// next-intl for these languages), in English texts underneath as well.
export const ASCII_DIGITS = { number: { latn: { numberingSystem: "latn" } } }
export function bidiMessage(message: string): string {
    if (RTL_LETTER.test(message)) return transform(message, readMessage(message), true)
    return /#|,\s*number/.test(message) ? (readMessage(message)?.map((token) => token.value).join("") ?? message) : message
}

function mapTexts(value: unknown, leaf: (text: string) => string): unknown {
    if (typeof value === "string") return leaf(value)
    if (Array.isArray(value)) return value.map((item) => mapTexts(item, leaf))
    if (value !== null && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapTexts(item, leaf)]))
    return value
}

// The messages loader (mergeLocaleMessages in src/lib/i18nMessages.ts), after
// the merge: a text without a right-to-left letter (English underneath) stays.
export function applyBidiMessages<T>(messages: T, info: LocaleInfo): T {
    return info.dir === "rtl" ? (mapTexts(messages, bidiMessage) as T) : messages
}

// The runtime-copy lookup (src/lib/tasks/runtimeCopy/index.ts): the values only, the keys are the English texts.
export function applyBidiRuntimeCopy(table: RuntimeReplacementTable, info: LocaleInfo): RuntimeReplacementTable {
    if (info.dir !== "rtl") return table
    return {
        exact: Object.fromEntries(Object.entries(table.exact).map(([key, text]) => [key, LEFT_THEN_RIGHT.test(key) ? leftThenRight(text) : bidiText(text)])),
        substringEntries: table.substringEntries.map(([key, text]) => [key, bidiText(text)] as [string, string])
    }
}

// The page texts (getPageContent in src/content/index.ts). No marks at the
// ends of a text: these pages have a direction of their own, and the support
// page looks for one text inside another (splitEmphasis).
const pageTexts = new WeakMap<object, unknown>()
export function applyBidiPageContent<T>(content: T, info: LocaleInfo): T {
    if (info.dir !== "rtl" || content === null || typeof content !== "object") return content
    const known = pageTexts.get(content)
    if (known !== undefined) return known as T
    const marked = mapTexts(content, (text) => bidiText(text, { edges: false })) as T
    pageTexts.set(content, marked)
    return marked
}
