import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { LOCALE_TYPOGRAPHY, type LocaleTypography } from "../src/lib/locale/typography"
import { flattenMessages, localesWithMessages, readMessages } from "./helpers/messages"

// v0.22.0 (Batch 7, module C): typography per language, as a rule table.
// The table itself is data in src/lib/locale/typography.ts (moved there in
// X2, so a further language adds an entry line there and edits no test);
// the rules, their scope and the owner's decisions are described in its
// header. This test checks the table's coverage and applies it.

// a locale's texts: its own message leaves and its page texts
function textsOf(locale: string): { where: string; text: string }[] {
    const texts: { where: string; text: string }[] = []
    if (localesWithMessages().includes(locale as never)) {
        for (const [key, text] of Object.entries(flattenMessages(readMessages(locale)))) texts.push({ where: `messages/${locale}.json ${key}`, text })
    }
    const contentDir = path.resolve(process.cwd(), "src", "content")
    for (const page of fs.readdirSync(contentDir)) {
        const file = path.join(contentDir, page, `${locale}.ts`)
        if (!fs.existsSync(file)) continue
        for (const match of fs.readFileSync(file, "utf8").matchAll(/"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) {
            texts.push({ where: `src/content/${page}/${locale}.ts`, text: match[1] ?? match[2] })
        }
    }
    return texts
}

// a draft applies once the locale has texts of its own; a settled table always
function applies(locale: string, typography: LocaleTypography): boolean {
    if (typography.status === "undecided") return false
    if (typography.status === "draft") return textsOf(locale).length > 0
    return true
}

// a registered locale without an entry counts as "undecided" (checks nothing),
// so a further language passes without a test edit and without the line; the
// line (CONTRIBUTING, "Adding a language") records the decision. The live
// languages must have theirs, and every entry names a registered locale.
test("the rule table covers the live locales, names registered locales only (a further one without a line counts as undecided), and en/de share the no-break-space rules", (t) => {
    for (const [code, info] of Object.entries(LOCALE_REGISTRY)) {
        if (info.status === "pseudo") continue
        if (info.status === "live") assert.ok(code in LOCALE_TYPOGRAPHY, `${code} has a typography entry: add a line to LOCALE_TYPOGRAPHY in src/lib/locale/typography.ts`)
        else if (!(code in LOCALE_TYPOGRAPHY)) t.diagnostic(`${code}: no typography entry, counts as undecided (add a line to LOCALE_TYPOGRAPHY in src/lib/locale/typography.ts once decided)`)
    }
    for (const code of Object.keys(LOCALE_TYPOGRAPHY)) {
        const info = (LOCALE_REGISTRY as Record<string, { status: string } | undefined>)[code]
        assert.ok(info !== undefined && info.status !== "pseudo", `${code}: a typography entry for a registered locale that is no pseudo locale`)
    }
    assert.equal(LOCALE_TYPOGRAPHY.en.rules, LOCALE_TYPOGRAPHY.de.rules)
    // test-only data: no app module imports the table, so no bundle carries it
    const importers: string[] = []
    const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name)
            if (entry.isDirectory()) walk(full)
            else if (/\.(ts|tsx)$/.test(entry.name) && /from ["'][^"']*locale\/typography["']|from ["']\.\/typography["']/.test(fs.readFileSync(full, "utf8"))) importers.push(path.relative(process.cwd(), full))
        }
    }
    walk(path.resolve(process.cwd(), "src"))
    assert.deepEqual(importers, [])
    assert.equal(LOCALE_TYPOGRAPHY.fr.status, "draft")
    assert.deepEqual(LOCALE_TYPOGRAPHY.es.rules, [])
})

test("no breakable space where an enforced rule wants a no-break one (en, de; further locales once they have texts)", () => {
    const problems: string[] = []
    for (const [locale, typography] of Object.entries(LOCALE_TYPOGRAPHY)) {
        if (!applies(locale, typography)) continue
        for (const rule of typography.rules.filter((entry) => entry.enforced)) {
            for (const { where, text } of textsOf(locale)) {
                for (const match of text.matchAll(rule.breakable)) problems.push(`${rule.id}: ${where}: …${text.slice(Math.max(0, (match.index ?? 0) - 20), (match.index ?? 0) + 12)}…`)
            }
        }
    }
    // the baseline is empty: the 46 breakable "digit %" were fixed in v0.22.0
    assert.deepEqual(problems, [])
})

// The breakable "digit €/s/ms" of v0.22.0's seed, per locale and rule. Until
// the owner decides whether these become no-break spaces too (a change of
// about 390 en/de texts, outside the six allowed deviations), the count may
// fall but never rise: a new breakable unit fails here instead of passing
// silently. Lower the number when a text is fixed.
const NOT_ENFORCED_BASELINE: Record<string, Record<string, number>> = {
    en: { "nbsp-euro": 10, "nbsp-seconds": 68, "nbsp-milliseconds": 113 },
    de: { "nbsp-euro": 22, "nbsp-seconds": 67, "nbsp-milliseconds": 112 }
}

test("the rules not enforced yet are counted and pinned at the seed's numbers, so the owner's decision has them and nothing new slips in", (t) => {
    for (const locale of ["en", "de"]) {
        const rules = LOCALE_TYPOGRAPHY[locale].rules.filter((entry) => !entry.enforced)
        assert.deepEqual(rules.map((rule) => rule.id).sort(), Object.keys(NOT_ENFORCED_BASELINE[locale]).sort(), `${locale}: a baseline per rule not enforced`)
        for (const rule of rules) {
            const count = textsOf(locale).reduce((sum, { text }) => sum + [...text.matchAll(rule.breakable)].length, 0)
            t.diagnostic(`${locale} ${rule.id}: ${count} breakable (${rule.note})`)
            assert.ok(count <= NOT_ENFORCED_BASELINE[locale][rule.id], `${locale} ${rule.id}: ${count} breakable, the baseline is ${NOT_ENFORCED_BASELINE[locale][rule.id]} (use a no-break space U+00A0 between the number and the unit)`)
        }
    }
    // the % rule's no-break space really is U+00A0 in both files
    for (const locale of ["en", "de"]) {
        const leaves = Object.values(flattenMessages(readMessages(locale)))
        assert.ok(leaves.some((text) => /\d %/.test(text)), `${locale}: digit, U+00A0, %`)
        assert.equal(leaves.some((text) => /\d %/.test(text)), false, `${locale}: no narrow no-break space before %`)
    }
})
