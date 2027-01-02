import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import vm from "node:vm"

import ts from "typescript"

import { BASE_LOCALES, DEFAULT_LOCALE, LIVE_LOCALES, LOCALE_REGISTRY, intlTag, numberTag, type AppLocale, type LocaleInfo } from "../src/lib/locale"

// v0.22.0 (Batch 7, S0): the locale registry is the one place that knows
// which languages exist. Its shape is complete from S0 on; later modules
// change values only. en and de reproduce v0.21.3 exactly.

const NBSP = String.fromCharCode(0xa0)
const MINUS = String.fromCharCode(0x2212)

const FIELDS: readonly (keyof LocaleInfo)[] = [
    "code", "bcp47", "numberTag", "nativeName", "flag", "decimal", "pValue", "percentSpace", "minus", "quotes", "listAnd",
    "csvFlavour", "aliases", "mediaLocale", "materialFallback", "defaultCurrency", "script", "fontStack", "lineHeightSafe",
    "hyphenate", "exemplarChars", "fontFallbackChars", "dir", "legal", "verified", "status"
]

const codes = Object.keys(LOCALE_REGISTRY) as AppLocale[]
const entries = codes.map((code) => [code, LOCALE_REGISTRY[code] as LocaleInfo] as const)

test("every entry has exactly the LocaleInfo fields, with values of the right kind", () => {
    // v0.22.0 (Batch 7, X2): invariants instead of today's code list, so a
    // further preview language is a registry row and nothing else. The live
    // set stays literal: production routes exactly these (v0.23: en, de, fr,
    // es, pt-BR, it; v1.1.0: pl, ja; v1.2.0: tr; v1.3.0: hu).
    assert.deepEqual(codes.slice(0, 2), ["en", "de"], "en and de come first")
    assert.deepEqual(codes.filter((code) => (LOCALE_REGISTRY[code].status as string) === "live"), ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"])
    assert.equal(new Set(codes.map((code) => code.toLowerCase())).size, codes.length, "codes are unique")
    assert.deepEqual(codes.filter((code) => LOCALE_REGISTRY[code].status === "pseudo"), ["fr-XA"], "exactly one pseudo row")
    for (const [code, info] of entries) {
        assert.ok(code.length > 0 && code.length <= 5, code)
        assert.deepEqual(Object.keys(info).sort(), [...FIELDS].sort(), code)
        assert.equal(info.code, code)
        assert.ok(["live", "preview", "pseudo"].includes(info.status), code)
        assert.ok(info.decimal === "." || info.decimal === ",", code)
        assert.ok(info.pValue === "apa" || info.pValue === "dgps", code)
        assert.ok(info.percentSpace === "" || info.percentSpace === NBSP, code)
        assert.equal(info.minus, MINUS, code)
        assert.equal(typeof info.quotes.open, "string", code)
        assert.equal(typeof info.quotes.close, "string", code)
        assert.ok(info.listAnd.length > 0, code)
        assert.ok(info.csvFlavour === "comma" || info.csvFlavour === "semicolon", code)
        assert.ok(Array.isArray(info.aliases), code)
        assert.ok(info.mediaLocale === "en" || info.mediaLocale === "de", code)
        assert.equal(info.materialFallback, "en", code)
        assert.equal(info.defaultCurrency, "EUR", code)
        // from right to left: the languages in Arabic and Hebrew script, no other
        assert.equal(info.dir, info.script === "arab" || info.script === "hebr" ? "rtl" : "ltr", code)
        assert.equal(typeof info.hyphenate, "boolean", code)
        assert.equal(typeof info.legal, "boolean", code)
        assert.equal(typeof info.verified, "boolean", code)
        assert.ok(info.nativeName.length > 0, code)
    }
})

test("en, de, fr, es, pt-BR, it, pl, tr, ja and hu are the live locales (the eight further ones unverified), en and de the base locales with today's values; fr-XA the pseudo locale", () => {
    assert.deepEqual([...LIVE_LOCALES], ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"])
    assert.deepEqual([...BASE_LOCALES], ["en", "de"])
    assert.equal(DEFAULT_LOCALE, "en")
    assert.deepEqual(entries.filter(([, info]) => info.status === "live").map(([code]) => code), [...LIVE_LOCALES])
    // v0.23 (owner decision of 2026-11-13; pl, ja and tr: 2027-01-01, hu: 2027-01-02): live with the notice of an unverified translation
    for (const code of ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"] as const) {
        assert.equal(LOCALE_REGISTRY[code].status, "live", code)
        assert.equal(LOCALE_REGISTRY[code].verified, false, code)
    }
    assert.equal(LOCALE_REGISTRY.en.verified, true)
    assert.equal(LOCALE_REGISTRY.de.verified, true)
    assert.equal(LOCALE_REGISTRY["fr-XA"].status, "pseudo")

    const en = LOCALE_REGISTRY.en
    assert.deepEqual([en.bcp47, en.numberTag, en.nativeName, en.flag, en.decimal, en.pValue, en.percentSpace, en.csvFlavour, en.mediaLocale, en.legal],
        ["en", "en-GB", "English", "gb", ".", "apa", "", "comma", "en", true])
    const de = LOCALE_REGISTRY.de
    assert.deepEqual([de.bcp47, de.numberTag, de.nativeName, de.flag, de.decimal, de.pValue, de.percentSpace, de.csvFlavour, de.mediaLocale, de.legal],
        ["de", "de-DE", "Deutsch", "de", ",", "dgps", NBSP, "semicolon", "de", true])
    // only en and de keep a flag; further locales have no reviewed legal pages and no own recordings
    for (const code of ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu", "fr-XA"] as const) {
        assert.equal(LOCALE_REGISTRY[code].flag, null, code)
        assert.equal(LOCALE_REGISTRY[code].legal, false, code)
        assert.equal(LOCALE_REGISTRY[code].mediaLocale, "en", code)
    }
})

test("codes fit feedback.locale (varchar(5)); bcp47 and numberTag are canonical tags", () => {
    for (const [code, info] of entries) {
        assert.ok(code.length <= 5, code)
        assert.equal(Intl.getCanonicalLocales(info.bcp47)[0], info.bcp47, `${code} bcp47`)
        assert.equal(Intl.getCanonicalLocales(info.numberTag)[0], info.numberTag, `${code} numberTag`)
    }
})

test("numberTag and intlTag", () => {
    assert.equal(numberTag("en"), "en-GB")
    assert.equal(numberTag("de"), "de-DE")
    assert.equal(numberTag("de-AT"), "de-DE")
    assert.equal(numberTag("fr-XA"), "fr-FR")
    assert.equal(numberTag("fr"), "fr-FR")
    assert.equal(numberTag("es"), "es-ES")
    assert.equal(numberTag("xx"), "en-GB")
    assert.equal(numberTag(undefined), "en-GB")
    assert.equal(intlTag("en"), "en")
    assert.equal(intlTag("de"), "de")
    assert.equal(intlTag("fr-XA"), "fr-XA")
    // the tag every Intl.NumberFormat ternary uses today, for en and de, the base locales
    for (const locale of ["en", "de"]) {
        assert.equal(numberTag(locale), locale === "de" ? "de-DE" : "en-GB")
    }
})

test("messages/ holds locale files only: every live locale has one, nothing else is there", () => {
    const files = fs.readdirSync(path.resolve(process.cwd(), "messages")).sort()
    for (const file of files) {
        const match = /^(.+)\.json$/.exec(file)
        assert.ok(match, `${file} is not a locale file`)
        const info = (LOCALE_REGISTRY as Record<string, LocaleInfo | undefined>)[match[1]]
        assert.ok(info, `${file} names no registered locale`)
        // the pseudo locale is an in-memory transform and never a file
        assert.ok(info.status === "live" || info.status === "preview", `${file} must not exist (${info.status})`)
    }
    for (const code of LIVE_LOCALES) {
        assert.equal(files.filter((file) => file === `${code}.json`).length, 1, code)
    }
})

// the code of a TS file without its comments
function code(file: string): string {
    const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.ES2020, false, ts.ScriptKind.TS)
    return ts.createPrinter({ removeComments: true }).printFile(source)
}

function walk(directory: string): string[] {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(directory, entry.name)
        return entry.isDirectory() ? walk(full) : /\.(ts|tsx|js|mjs|cjs)$/.test(entry.name) ? [full] : []
    })
}

test("the preview variable is read in one place only: src/lib/locale/enabled.ts", () => {
    const literal = ["process", "env", "NEXT_PUBLIC_PREVIEW_LOCALES"].join(".")
    const hits = walk(path.resolve(process.cwd(), "src")).flatMap((file) => {
        const count = fs.readFileSync(file, "utf8").split(literal).length - 1
        return count > 0 ? [[path.relative(process.cwd(), file).split(path.sep).join("/"), count] as const] : []
    })
    assert.deepEqual(hits, [["src/lib/locale/enabled.ts", 1]])
    // no other environment read anywhere in src/lib/locale
    for (const file of walk(path.resolve(process.cwd(), "src", "lib", "locale"))) {
        const source = code(file)
        const reads = source.split("process.env").length - 1
        assert.equal(reads, file.endsWith("enabled.ts") ? 1 : 0, file)
        // the test runner and the generator compile without path aliases
        assert.doesNotMatch(source, /from "@\//, file)
    }
})

test("registry.ts is pure data: no imports, no process, loadable the way scripts/updateTaskMessages.cjs loads TS files", () => {
    const file = path.resolve(process.cwd(), "src", "lib", "locale", "registry.ts")
    const source = code(file)
    assert.doesNotMatch(source, /^\s*import\s/m)
    assert.doesNotMatch(source, /\brequire\(/)
    assert.doesNotMatch(source, /\bprocess\b/)
    const transpiled = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
    const sandbox = { module: { exports: {} as Record<string, unknown> }, exports: {} as Record<string, unknown> }
    sandbox.exports = sandbox.module.exports
    vm.runInNewContext(transpiled, sandbox, { filename: file })
    const loaded = sandbox.module.exports as { LOCALE_REGISTRY: Record<string, LocaleInfo>; LIVE_LOCALES: readonly string[]; BASE_LOCALES: readonly string[] }
    assert.deepEqual(Object.keys(loaded.LOCALE_REGISTRY), codes)
    assert.deepEqual([...loaded.LIVE_LOCALES], ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"])
    assert.deepEqual([...loaded.BASE_LOCALES], ["en", "de"])
})
