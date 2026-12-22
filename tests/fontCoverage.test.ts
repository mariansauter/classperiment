import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import coverage from "../src/fonts/coverage.json"
import { SCRIPT_FONTS, dataScriptFor, type ScriptFonts } from "../src/fonts/scripts"
import { LOCALE_REGISTRY } from "../src/lib/locale/registry"

// v0.22.0 (Batch 7, module D): the self-hosted fonts cover the Latin locales'
// characters (or the locale names the ones a system font draws), a locale in
// another script declares its fonts, and the CSS font stacks stay as today for
// Latin: the --font-script-* variables exist only under [data-script=…].

const ROOT = path.resolve(__dirname, "..", "..")
const FONTS = path.join(ROOT, "src", "fonts")
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n")

type FileCoverage = { bytes: number; count: number; ranges: string[] }
const files = (coverage as { files: Record<string, FileCoverage> }).files

function covers(entry: FileCoverage, codePoint: number): boolean {
    return entry.ranges.some((range) => {
        const [from, to = from] = range.split("-").map((hex) => parseInt(hex, 16))
        return codePoint >= from && codePoint <= to
    })
}

test("coverage.json lists every font file with its current size (run scripts/fonts/coverage.py after a font change)", () => {
    const woff2 = fs.readdirSync(FONTS).filter((name) => name.endsWith(".woff2")).sort()
    assert.deepEqual(Object.keys(files).sort(), woff2)
    for (const name of woff2) {
        assert.equal(files[name].bytes, fs.statSync(path.join(FONTS, name)).size, name)
        assert.ok(files[name].count > 200, name)
    }
})

test("every Latin locale's exemplar characters are in every font file or in its fontFallbackChars", () => {
    const missing: string[] = []
    for (const [code, info] of Object.entries(LOCALE_REGISTRY)) {
        if (info.script !== "latn") continue
        const chars = Array.from("ABCZabcz0123456789" + info.exemplarChars)
        for (const char of chars) {
            if (info.fontFallbackChars.includes(char)) continue
            for (const [name, entry] of Object.entries(files)) {
                if (!covers(entry, char.codePointAt(0) as number)) missing.push(`${code}: ${char} (U+${(char.codePointAt(0) as number).toString(16).toUpperCase()}) not in ${name}`)
            }
        }
        // a fallback character really is missing from the files (else it should not be listed)
        for (const char of Array.from(info.fontFallbackChars)) {
            assert.ok(Object.values(files).some((entry) => !covers(entry, char.codePointAt(0) as number)), `${code}: ${char} is covered, drop it from fontFallbackChars`)
        }
    }
    assert.deepEqual(missing, [])
})

test("no font file covers Cyrillic, CJK, Devanagari or Bengali (those scripts use the system fonts of src/fonts/scripts.ts)", () => {
    for (const [name, entry] of Object.entries(files)) {
        for (const codePoint of [0x0416, 0x044f, 0x4e2d, 0x0915, 0x0995]) assert.equal(covers(entry, codePoint), false, `${name}: U+${codePoint.toString(16)}`)
    }
})

// The registry's fontStack and lineHeightSafe of a locale in another script
// must equal the SCRIPT_FONTS entry its script renders with (one source of
// truth for what the page shows: globals.css is checked against SCRIPT_FONTS
// below). fontStack lists family names (a name with a space is quoted in the
// CSS list); lineHeightSafe is the leading-none value, the smallest of the
// three line heights (the registry holds one number; see the module D report,
// foundation request F1).
interface RegistryFonts {
    script: string
    fontStack: { sans?: readonly string[]; display?: readonly string[] } | null
    lineHeightSafe: number | null
}
const cssFontList = (names: readonly string[] | undefined) => (names ?? []).map((name) => (/\s/.test(name) ? `"${name}"` : name)).join(", ")
function registryFontIssues(code: string, info: RegistryFonts): string[] {
    if (info.script === "latn") return info.fontStack === null && info.lineHeightSafe === null ? [] : [`${code}: a Latin locale keeps fontStack and lineHeightSafe null (the shipped fonts)`]
    const fonts = (SCRIPT_FONTS as Record<string, ScriptFonts | undefined>)[info.script]
    if (!fonts) return [`${code}: ${info.script} has no SCRIPT_FONTS entry`]
    if (info.fontStack === null) return [`${code}: fontStack`]
    const issues: string[] = []
    if (cssFontList(info.fontStack.sans) !== fonts.sans) issues.push(`${code}: fontStack.sans ${cssFontList(info.fontStack.sans)} ≠ SCRIPT_FONTS.${info.script}.sans ${fonts.sans}`)
    if (cssFontList(info.fontStack.display) !== fonts.display) issues.push(`${code}: fontStack.display ≠ SCRIPT_FONTS.${info.script}.display`)
    const height = fonts.lineHeight ? fonts.lineHeight.none : null
    if (info.lineHeightSafe !== height) issues.push(`${code}: lineHeightSafe ${info.lineHeightSafe} ≠ ${height}`)
    return issues
}

test("a locale in another script declares the font stack and line height its script renders with; Latin gets no data-script", () => {
    assert.equal(dataScriptFor("latn"), null)
    assert.equal(dataScriptFor("xxxx"), null)
    for (const script of Object.keys(SCRIPT_FONTS)) assert.equal(dataScriptFor(script), script)
    const issues = Object.entries(LOCALE_REGISTRY).flatMap(([code, info]) => registryFontIssues(code, info))
    assert.deepEqual(issues, [])
})

test("the registry check is not vacuous: a Russian or Hindi entry must carry exactly the SCRIPT_FONTS values", () => {
    const ru: RegistryFonts = { script: "cyrl", fontStack: { sans: ["Segoe UI", "Roboto", "Noto Sans", "system-ui"], display: ["Segoe UI", "Roboto", "Noto Sans", "system-ui"] }, lineHeightSafe: null }
    assert.deepEqual(registryFontIssues("ru", ru), [])
    assert.equal(registryFontIssues("ru", { ...ru, fontStack: null }).length, 1, "no stack")
    assert.equal(registryFontIssues("ru", { ...ru, fontStack: { sans: ["Arial"], display: ru.fontStack?.display } }).length, 1, "a stack nothing renders")
    assert.equal(registryFontIssues("ru", { ...ru, lineHeightSafe: 1.3 }).length, 1, "a line height nothing renders")
    const hi: RegistryFonts = { script: "deva", fontStack: { sans: ["Nirmala UI", "Kohinoor Devanagari", "Noto Sans Devanagari", "Mangal", "system-ui"], display: ["Nirmala UI", "Kohinoor Devanagari", "Noto Sans Devanagari", "Mangal", "system-ui"] }, lineHeightSafe: 1.25 }
    assert.deepEqual(registryFontIssues("hi", hi), [])
    assert.equal(registryFontIssues("hi", { ...hi, lineHeightSafe: null }).length, 1)
    assert.equal(registryFontIssues("xx", { script: "grek", fontStack: { sans: ["system-ui"] }, lineHeightSafe: null }).length, 1, "a script without SCRIPT_FONTS entry")
})

// the innermost CSS blocks as [selector, body]
function cssBlocks(css: string): Array<[string, string]> {
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "")
    return Array.from(stripped.matchAll(/([^{}]+)\{([^{}]*)\}/g), (match) => [match[1].trim(), match[2]] as [string, string])
}

test("globals.css declares the --font-script-* variables only under [data-script], with the values of scripts.ts", () => {
    const blocks = cssBlocks(read("src/app/globals.css"))
    for (const [selector, body] of blocks) {
        if (/--font-script-/.test(body.replace(/var\(--font-script-[a-z]+, system-ui\)/g, ""))) {
            assert.match(selector, /^\[data-script="(cyrl|hans|deva|beng)"\]$/, selector)
        }
    }
    for (const [script, fonts] of Object.entries(SCRIPT_FONTS)) {
        const block = blocks.find(([selector]) => selector === `[data-script="${script}"]`)
        assert.ok(block, script)
        assert.ok(block[1].includes(`--font-script-sans: ${fonts.sans};`), `${script} sans`)
        assert.ok(block[1].includes(`--font-script-display: ${fonts.display};`), `${script} display`)
        const heights: Array<[string, number]> = fonts.lineHeight
            ? [["leading-none", fonts.lineHeight.none], ["leading-tight", fonts.lineHeight.tight], ["summary-tile-value", fonts.lineHeight.tile]]
            : []
        for (const [className, value] of heights) {
            const rule = blocks.find(([selector]) => selector.split(",").map((part) => part.trim()).includes(`[data-script="${script}"] .${className}`))
            assert.ok(rule, `${script} .${className}`)
            assert.ok(rule[1].includes(`line-height: ${value};`), `${script} .${className}`)
        }
        if (!fonts.lineHeight) assert.ok(!blocks.some(([selector]) => selector.includes(`[data-script="${script}"] .`)), `${script}: no line-height rule`)
    }
    assert.ok(read("src/app/globals.css").includes("font-family: var(--font-display), var(--font-sans), var(--font-script-display, system-ui), sans-serif;"), "h1")
})

test("the Tailwind stacks read the script variable with today's system-ui as the fallback; the root layout sets data-script through dataScriptFor", () => {
    const tailwind = read("tailwind.config.ts")
    assert.ok(tailwind.includes('sans: ["var(--font-sans)", "var(--font-script-sans, system-ui)", "-apple-system", "Segoe UI", "sans-serif"],'))
    assert.ok(tailwind.includes('display: ["var(--font-display)", "var(--font-sans)", "var(--font-script-display, system-ui)", "sans-serif"],'))
    const layout = read("src/app/layout.tsx")
    assert.ok(layout.includes("const dataScript = dataScriptFor(localeInfo(lang).script)"))
    assert.ok(layout.includes('{...(dataScript ? { "data-script": dataScript } : {})}'))
})
