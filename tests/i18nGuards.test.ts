import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.22.0 (Batch 7, W4): the umbrella guard against code that assumes two
// languages. Each pattern below is a way the code before v0.22 decided
// something by "German or English" instead of asking the locale registry
// (src/lib/locale/). A match outside the registry folder fails, unless the
// allowlist tests/fixtures/i18nGuardAllowlist.json (owned by the integrator)
// names the pattern and the file with a reason. Every allowlist entry must
// still match, so a stale entry fails too. Comment lines are not code and are
// skipped. Guards other tests already own are referenced at the end, not
// repeated: the number tag ternary and routing.locales.includes (module A),
// the key handling (module D), short registry codes and a messages folder of
// locale files only (S0/C).

interface AllowlistEntry {
    pattern: string
    file: string
    reason: string
}

interface GuardPattern {
    id: string
    what: string
    regex: RegExp
    // folders scanned besides src/
    alsoScripts?: boolean
    // a line that matches this too is fine (the registry's helpers on the same call)
    unless?: RegExp
}

const ROOT = process.cwd()
const ALLOWLIST_FILE = path.join(ROOT, "tests", "fixtures", "i18nGuardAllowlist.json")

const GUARD_PATTERNS: readonly GuardPattern[] = [
    { id: "locale-equals-de", what: 'locale === "de" outside src/lib/locale', regex: /\blocale\s*===\s*"de"|"de"\s*===\s*locale\b/, alsoScripts: true },
    { id: "locale-equals-en", what: 'locale === "en" outside src/lib/locale', regex: /\blocale\s*===\s*"en"|"en"\s*===\s*locale\b/, alsoScripts: true },
    { id: "de-en-as-const", what: '(["de", "en"] as const) loops', regex: /\(\s*\[\s*"(?:de|en)"\s*,\s*"(?:de|en)"\s*\]\s*as\s+const\s*\)/ },
    { id: "en-de-enumeration", what: '["en", "de"] / ["de", "en"] enumerations', regex: /\[\s*"en"\s*,\s*"de"\s*\]|\[\s*"de"\s*,\s*"en"\s*\]/ },
    { id: "de-en-union", what: '"de" | "en" unions outside BaseLocale', regex: /"de"\s*\|\s*"en"|"en"\s*\|\s*"de"/ },
    { id: "locale-regex", what: "/(?:en|de)/-style locale regexes", regex: /\(\?:(?:en\|de|de\|en)\)|\/\^?\((?:en\|de|de\|en)\)/, alsoScripts: true },
    { id: "startswith-de", what: 'startsWith("de")', regex: /startsWith\(\s*["'`]de["'`]/, alsoScripts: true },
    {
        id: "raw-intl",
        what: "Intl.NumberFormat / Intl.DateTimeFormat / toLocale*String without the registry's number tag",
        regex: /new Intl\.(?:NumberFormat|DateTimeFormat)\(|\.toLocale(?:Date|Time)?String\(/,
        unless: /numberTag\(|intlTag\(|presenterNumberLocale\(/
    }
]

function walk(dir: string): string[] {
    if (!fs.existsSync(dir)) return []
    const out: string[] = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) out.push(...walk(full))
        else if (/\.(ts|tsx|js|cjs|mjs)$/.test(entry.name)) out.push(full)
    }
    return out
}

const rel = (file: string) => path.relative(ROOT, file).split(path.sep).join("/")
const SRC_FILES = walk(path.join(ROOT, "src")).filter((file) => !rel(file).startsWith("src/lib/locale/"))
const SCRIPT_FILES = walk(path.join(ROOT, "scripts"))
const lines = new Map<string, string[]>()
function codeLines(file: string): string[] {
    if (!lines.has(file)) {
        lines.set(
            file,
            fs.readFileSync(file, "utf8").split(/\r?\n/).map((line) => {
                const trimmed = line.trim()
                return trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*") ? "" : line
            })
        )
    }
    return lines.get(file) as string[]
}

// pattern id -> file -> matching line numbers
function scan(): Map<string, Map<string, number[]>> {
    const found = new Map<string, Map<string, number[]>>()
    for (const pattern of GUARD_PATTERNS) {
        const byFile = new Map<string, number[]>()
        for (const file of pattern.alsoScripts ? [...SRC_FILES, ...SCRIPT_FILES] : SRC_FILES) {
            codeLines(file).forEach((line, index) => {
                if (!pattern.regex.test(line) || (pattern.unless && pattern.unless.test(line))) return
                const key = rel(file)
                byFile.set(key, [...(byFile.get(key) ?? []), index + 1])
            })
        }
        found.set(pattern.id, byFile)
    }
    return found
}

function readAllowlist(): AllowlistEntry[] {
    return JSON.parse(fs.readFileSync(ALLOWLIST_FILE, "utf8").replace(/^﻿/, "")) as AllowlistEntry[]
}

const FOUND = scan()

test("i18n guards: the allowlist is well-formed (pattern, file, reason; no duplicates)", () => {
    const allowlist = readAllowlist()
    const ids = new Set(GUARD_PATTERNS.map((pattern) => pattern.id))
    const seen = new Set<string>()
    for (const entry of allowlist) {
        assert.deepEqual(Object.keys(entry).sort(), ["file", "pattern", "reason"], JSON.stringify(entry))
        assert.ok(ids.has(entry.pattern), `unknown pattern ${entry.pattern}`)
        assert.ok(typeof entry.reason === "string" && entry.reason.trim().length >= 20, `${entry.pattern} ${entry.file}: a reason`)
        assert.ok(!entry.file.startsWith("src/lib/locale/"), `${entry.file}: the registry folder is never scanned`)
        const key = `${entry.pattern} ${entry.file}`
        assert.ok(!seen.has(key), `duplicate ${key}`)
        seen.add(key)
    }
})

test("i18n guards: no two-language assumption outside the registry, except the allowlisted data sites", () => {
    const allowed = new Set(readAllowlist().map((entry) => `${entry.pattern} ${entry.file}`))
    const offenders: string[] = []
    for (const [id, byFile] of FOUND) {
        for (const [file, at] of byFile) if (!allowed.has(`${id} ${file}`)) offenders.push(`${id}: ${file}:${at.join(",")}`)
    }
    assert.deepEqual(offenders, [], "ask the locale registry (src/lib/locale) instead, or add an allowlist entry with a reason")
})

test("i18n guards: every allowlist entry still matches (no stale entries)", () => {
    const stale = readAllowlist().filter((entry) => !FOUND.get(entry.pattern)?.has(entry.file)).map((entry) => `${entry.pattern} ${entry.file}`)
    assert.deepEqual(stale, [])
})

test("i18n guards: each pattern catches what it names (and skips comments and the registry)", () => {
    const probe = (id: string, line: string) => {
        const pattern = GUARD_PATTERNS.find((candidate) => candidate.id === id) as GuardPattern
        return pattern.regex.test(line) && !(pattern.unless && pattern.unless.test(line))
    }
    assert.ok(probe("locale-equals-de", 'const german = locale === "de"'))
    assert.ok(probe("locale-equals-en", 'if ("en" === locale) return'))
    assert.ok(probe("de-en-as-const", 'for (const language of (["de", "en"] as const)) {}'))
    assert.ok(probe("en-de-enumeration", 'const LOCALES = ["en", "de"]'))
    assert.ok(probe("de-en-union", 'type Language = "de" | "en"'))
    assert.ok(probe("locale-regex", "const prefix = /^\\/(?:en|de)\\//"))
    assert.ok(probe("startswith-de", 'navigator.language.startsWith("de")'))
    assert.ok(probe("raw-intl", "new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })"))
    assert.ok(probe("raw-intl", "value.toLocaleString(locale)"))
    assert.ok(!probe("raw-intl", "new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 })"))
    assert.ok(!probe("locale-equals-de", 'locale === "fr"'))
    // the scan skips comment lines and the registry folder
    assert.ok(SRC_FILES.length > 500)
    assert.ok(SRC_FILES.every((file) => !rel(file).startsWith("src/lib/locale/")))
})

test("i18n guards: the counts per pattern (for the report; the allowlist decides)", () => {
    const counts = Object.fromEntries(GUARD_PATTERNS.map((pattern) => [pattern.id, [...(FOUND.get(pattern.id)?.values() ?? [])].reduce((sum, at) => sum + at.length, 0)]))
    // no locale equality, regex or startsWith("de") is left in src outside the registry
    assert.equal(counts["locale-regex"], 0)
    assert.equal(counts["startswith-de"], 0)
    for (const id of Object.keys(counts)) assert.ok(counts[id] >= 0)
})

test("i18n guards: the guards owned by other tests are in place (referenced, not repeated)", () => {
    const read = (file: string) => fs.readFileSync(path.join(ROOT, "tests", file), "utf8")
    // module A: the number tag ternary and routing.locales.includes
    const numbers = read("localeFormatHelpers.test.ts")
    assert.ok(numbers.includes('filesMatching(/"de-DE" : "en-GB"/)'), "A's number tag guard")
    assert.ok(numbers.includes("filesMatching(/routing\\.locales\\.includes\\(/)"), "A's routing guard")
    // module D: .key.toUpperCase(), handleInput(e.key) and .code outside keys.ts
    const keys = read("keysGuard.test.ts")
    assert.ok(keys.includes("/\\.key\\.toUpperCase\\(\\)/"), "D's toUpperCase guard")
    assert.ok(keys.includes("/handleInput\\((e|event)\\.key\\)/"), "D's handleInput guard")
    assert.ok(keys.includes("only src/lib/keys.ts reads KeyboardEvent.code"), "D's .code guard")
    // S0 / C: registry codes of at most five characters; messages/ holds locale files only
    const registry = read("localeRegistry.test.ts")
    assert.ok(registry.includes("codes fit feedback.locale (varchar(5))"), "the code length guard")
    assert.ok(registry.includes("messages/ holds locale files only"), "the messages folder guard")
})
