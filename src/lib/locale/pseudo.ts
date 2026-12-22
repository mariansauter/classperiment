import type { RuntimeReplacementTable } from "../tasks/runtimeCopy/types"
import type { LocaleInfo } from "./registry"

// The pseudo locale fr-XA (v0.22.0, Batch 7): an in-memory transform of the
// English texts, never a file and never routed in production. It exists only
// in a local preview build that lists it in NEXT_PUBLIC_PREVIEW_LOCALES and
// shows, without a translator, where a longer language with accents would
// break the layout and which texts bypass the messages and the runtime copy.
//
// Rules (applied to the literal text only):
// - every text is wrapped in ⟦…⟧; leading and trailing white space stays
//   outside the brackets;
// - letters get accents: a→à, c→ç, e→é, n→ñ, o→ø, s→š, oe→œ (and the
//   upper-case forms); every other character is kept;
// - the text grows by the length of the original visible text, padded with
//   " ·ɑ·" syllables inside the closing bracket: up to 10 characters +100 %,
//   11-20 +80 %, 21-30 +60 %, 31-70 +40 %, more than 70 +30 % (rounded to
//   whole syllables, at least one);
// - untouched: ICU placeholders and syntax at every depth ({name},
//   {count, plural, one {…} other {…}}, select, styles, `#`, apostrophe
//   quoting; only the literal segments change, read by the small brace-depth
//   scanner below), rich-text tags (<link>…</link>, <b>), every token that
//   contains a digit (numbers such as 1 234,5, .001, 2AFC, 3s), the percent
//   sign, single upper-case letter tokens (key letters such as F or J), the
//   key names of common.keys.* (KEY_NAME_TOKENS), URLs, paths and e-mail
//   addresses; a text that is a URL or an e-mail address as a whole is
//   returned unchanged (no brackets);
// - runtime copy (the DOM rewrite of runner texts): only values that contain
//   a space or end with sentence punctuation (. ! ? : …) are transformed;
//   single words stay as they are, because stimulus words and key letters
//   live there and must never change; a substring entry whose key the
//   transform would leave unchanged ("A:", "B:") also stays, because it would
//   match again inside a transformed text and nest the brackets;
// - page texts (src/content): only the non-legal pages (support, news); a
//   legal page keeps its English fallback with the notice (decision 10), the
//   caller (src/content/index.ts) never passes one here.
//
// Every function returns its input unchanged (the same object) for a locale
// whose status is not "pseudo", so en and de never pass through a
// transformed path. Deterministic: the same input gives the same output.

const ACCENTS: Readonly<Record<string, string>> = {
    a: "à",
    c: "ç",
    e: "é",
    n: "ñ",
    o: "ø",
    s: "š",
    A: "À",
    C: "Ç",
    E: "É",
    N: "Ñ",
    O: "Ø",
    S: "Š"
}

export const PSEUDO_OPEN = "⟦"
export const PSEUDO_CLOSE = "⟧"
export const PSEUDO_SYLLABLE = " ·ɑ·"

// the letter tokens of the English common.keys.* labels (tests/pseudoLocale
// keeps the list equal to messages/en.json)
export const KEY_NAME_TOKENS: readonly string[] = ["Space", "Enter", "Esc", "Backspace", "Tab", "Home", "End", "Page", "Up", "Down"]

// one protected token per alternative: URL, e-mail, path, a token with a
// digit, a single upper-case letter, a key name
const PROTECTED = new RegExp(
    [
        "(?:https?:\\/\\/|www\\.)[^\\s<>\"]+",
        "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",
        "(?<![\\p{L}\\p{N}])\\/[A-Za-z0-9_\\-.\\/?=&#]+",
        "[\\p{L}\\p{N}_]*\\p{N}[\\p{L}\\p{N}_.,]*",
        "(?<![\\p{L}\\p{N}])\\p{Lu}(?![\\p{L}\\p{N}])",
        `(?<![\\p{L}\\p{N}])(?:${KEY_NAME_TOKENS.join("|")})(?![\\p{L}\\p{N}])`
    ].join("|"),
    "gu"
)
const WHOLE_LINK = /^(?:(?:https?:\/\/|www\.)\S+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})$/
const SENTENCE_END = /[.!?:…]$/

function accent(text: string): string {
    return text.replace(/oe|Oe|OE|[acenosACENOS]/g, (match) => {
        if (match === "oe") return "œ"
        if (match === "Oe" || match === "OE") return "Œ"
        return ACCENTS[match] ?? match
    })
}

// a literal run of text: accents on everything but the protected tokens
export function pseudoLiteral(text: string): string {
    let out = ""
    let last = 0
    PROTECTED.lastIndex = 0
    for (let match = PROTECTED.exec(text); match !== null; match = PROTECTED.exec(text)) {
        if (match[0].length === 0) {
            PROTECTED.lastIndex += 1
            continue
        }
        out += accent(text.slice(last, match.index)) + match[0]
        last = match.index + match[0].length
    }
    return out + accent(text.slice(last))
}

// the expansion rule: the share to add for a visible length
export function pseudoExpansionRate(length: number): number {
    if (length <= 10) return 1
    if (length <= 20) return 0.8
    if (length <= 30) return 0.6
    if (length <= 70) return 0.4
    return 0.3
}

export function pseudoPadding(visibleLength: number): string {
    const target = visibleLength * pseudoExpansionRate(visibleLength)
    const syllables = Math.max(1, Math.round(target / PSEUDO_SYLLABLE.length))
    return PSEUDO_SYLLABLE.repeat(syllables)
}

function wrap(source: string, transform: (core: string) => { out: string; visible: number }): string {
    const edges = /^(\s*)([\s\S]*?)(\s*)$/.exec(source)
    if (!edges || edges[2] === "") return source
    const core = edges[2]
    if (WHOLE_LINK.test(core)) return source
    const { out, visible } = transform(core)
    return `${edges[1]}${PSEUDO_OPEN}${out}${pseudoPadding(visible)}${PSEUDO_CLOSE}${edges[3]}`
}

// ---- ICU messages: a brace-depth scanner (the same reading as
// scripts/i18n/icu.cjs, which is CommonJS and not importable here)

const SELECTOR_TYPES = new Set(["plural", "select", "selectordinal"])
// a simple argument counts as this many visible characters (a short number)
const ARGUMENT_WIDTH = 4

interface Scan {
    out: string
    visible: number
    end: number
}

class IcuShapeError extends Error {}

function readToken(text: string, index: number): { token: string; end: number } {
    const match = /^(\s*)([^\s{},#<>]+)(\s*)/.exec(text.slice(index))
    if (!match) throw new IcuShapeError("name expected")
    return { token: match[2], end: index + match[0].length }
}

function scanMessage(text: string, start: number, inPlural: boolean, depth: number): Scan {
    let out = ""
    let visible = 0
    let literal = ""
    let index = start
    const flush = () => {
        if (literal) {
            out += pseudoLiteral(literal)
            visible += literal.length
            literal = ""
        }
    }
    while (index < text.length) {
        const char = text[index]
        if (char === "'") {
            const next = text[index + 1]
            if (next === "'") {
                flush()
                out += "''"
                visible += 1
                index += 2
                continue
            }
            if (next === "{" || next === "}" || (inPlural && next === "#") || next === "<") {
                const close = text.indexOf("'", index + 1)
                const end = close === -1 ? text.length : close + 1
                flush()
                out += text.slice(index, end)
                visible += Math.max(0, end - index - 2)
                index = end
                continue
            }
            literal += char
            index += 1
            continue
        }
        if (char === "{") {
            flush()
            const argument = scanArgument(text, index, depth)
            out += argument.out
            visible += argument.visible
            index = argument.end
            continue
        }
        if (char === "}") {
            if (depth > 0) break
            throw new IcuShapeError("unmatched }")
        }
        if (char === "#" && inPlural) {
            flush()
            out += "#"
            visible += 1
            index += 1
            continue
        }
        if (char === "<") {
            const tag = /^<\/?[A-Za-z][\w-]*\s*\/?>/.exec(text.slice(index))
            if (tag) {
                flush()
                out += tag[0]
                index += tag[0].length
                continue
            }
        }
        literal += char
        index += 1
    }
    if (depth > 0 && index >= text.length) throw new IcuShapeError("unclosed {")
    flush()
    return { out, visible, end: index }
}

function scanArgument(text: string, start: number, depth: number): Scan {
    const name = readToken(text, start + 1)
    let index = name.end
    if (text[index] === "}") return { out: text.slice(start, index + 1), visible: ARGUMENT_WIDTH, end: index + 1 }
    if (text[index] !== ",") throw new IcuShapeError("unexpected character in an argument")
    const type = readToken(text, index + 1)
    index = type.end
    if (!SELECTOR_TYPES.has(type.token)) {
        // {name, number}, {name, number, ::style}, {name, date, short}
        const close = text.indexOf("}", index)
        if (close === -1) throw new IcuShapeError("unclosed argument")
        return { out: text.slice(start, close + 1), visible: ARGUMENT_WIDTH, end: close + 1 }
    }
    if (text[index] !== ",") throw new IcuShapeError("selector without branches")
    index += 1
    let out = text.slice(start, index)
    let visible = 0
    for (;;) {
        const space = /^\s*/.exec(text.slice(index))?.[0] ?? ""
        out += space
        index += space.length
        if (index >= text.length) throw new IcuShapeError("unclosed selector")
        if (text[index] === "}") {
            out += "}"
            index += 1
            break
        }
        const key = readToken(text, index)
        out += text.slice(index, key.end)
        index = key.end
        if (key.token.startsWith("offset:")) continue
        if (text[index] !== "{") throw new IcuShapeError("branch without a message")
        out += "{"
        const branch = scanMessage(text, index + 1, type.token !== "select", depth + 1)
        out += branch.out
        visible = Math.max(visible, branch.visible)
        index = branch.end
        if (text[index] !== "}") throw new IcuShapeError("unclosed branch")
        out += "}"
        index += 1
    }
    return { out, visible, end: index }
}

// One ICU message: the literal segments transformed at every depth, the
// syntax copied as it is. A message the scanner cannot read (none of
// messages/en.json, tests/pseudoLocale.test.ts checks it) is wrapped without
// accents.
export function pseudoMessage(message: string): string {
    return wrap(message, (core) => {
        try {
            const scan = scanMessage(core, 0, false, 0)
            return { out: scan.out, visible: scan.visible }
        } catch (error) {
            if (!(error instanceof IcuShapeError)) throw error
            return { out: core, visible: core.length }
        }
    })
}

// A plain text (runtime copy, page texts): no ICU syntax, the same token rules.
export function pseudoText(text: string): string {
    return wrap(text, (core) => ({ out: pseudoLiteral(core), visible: core.length }))
}

// the runtime-copy rule: a value with a space or with sentence punctuation at
// its end; a single word (stimulus words, key letters) stays as it is
export function isPseudoRuntimeValue(value: string): boolean {
    const trimmed = value.trim()
    return trimmed !== "" && (/\s/.test(trimmed) || SENTENCE_END.test(trimmed))
}

// a runtime-copy substring key without a letter that takes an accent outside
// the protected tokens: the transform leaves it unchanged, so it would still
// match inside a transformed text
export function isNestingSubstringKey(key: string): boolean {
    return pseudoLiteral(key) === key
}

function mapTree(value: unknown, leaf: (text: string) => string): unknown {
    if (typeof value === "string") return leaf(value)
    if (Array.isArray(value)) return value.map((item) => mapTree(item, leaf))
    if (value !== null && typeof value === "object") {
        const out: Record<string, unknown> = {}
        for (const [key, item] of Object.entries(value)) out[key] = mapTree(item, leaf)
        return out
    }
    return value
}

// The messages loader (mergeLocaleMessages in src/lib/i18nMessages.ts) calls
// this for a locale whose status is "pseudo", with the English tree merged
// over the pseudo locale's (absent) file.
export function applyPseudoMessages<T>(messages: T, info: LocaleInfo): T {
    if (info.status !== "pseudo") return messages
    return mapTree(messages, pseudoMessage) as T
}

// The runtime-copy lookup (src/lib/tasks/runtimeCopy/index.ts) calls this for
// a locale whose status is "pseudo", with the English identity table of the
// task and section (every German key mapped to itself); the keys stay, the
// values follow the runtime-copy rule above.
export function applyPseudoRuntimeCopy(table: RuntimeReplacementTable, info: LocaleInfo): RuntimeReplacementTable {
    if (info.status !== "pseudo") return table
    const value = (text: string) => (isPseudoRuntimeValue(text) ? pseudoText(text) : text)
    // a substring key the transform leaves as it is ("A:", "B:") would match
    // again inside an already transformed text and nest the brackets; such
    // entries keep their value (isNestingSubstringKey)
    const substring = (key: string, text: string) => (isNestingSubstringKey(key) ? text : value(text))
    return {
        exact: Object.fromEntries(Object.entries(table.exact).map(([key, text]) => [key, value(text)])),
        substringEntries: table.substringEntries.map(([key, text]) => [key, substring(key, text)] as [string, string])
    }
}

// The page texts (getPageContent in src/content/index.ts) for a pseudo
// locale on a non-legal page: the English module's text leaves transformed.
// Cached per content object (the modules are constants).
const pageContentCache = new WeakMap<object, unknown>()

export function applyPseudoPageContent<T>(content: T, info: LocaleInfo): T {
    if (info.status !== "pseudo" || content === null || typeof content !== "object") return content
    const key = content as unknown as object
    const cached = pageContentCache.get(key)
    if (cached !== undefined) return cached as T
    const transformed = mapTree(content, pseudoText) as T
    pageContentCache.set(key, transformed)
    return transformed
}
