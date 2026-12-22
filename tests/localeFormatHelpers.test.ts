import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { formatStepValue } from "../src/lib/histogram"
import { isGermanLocale, listJoin, localiseDecimal, numberTag, percentSuffix, stripLocalePrefix } from "../src/lib/locale"
import { formatPValue } from "../src/lib/pairedStats"
import { formatPresenterNumber, localisePresenterNumberText, presenterNumberLocale } from "../src/lib/tasks/instructorPresenter"
import { VALUES } from "./localeFormatGoldenCases"

// v0.22.0 (Batch 7, module A): the registry-driven formatting helpers and
// the guards that keep the hand-written language switches from coming back.

const NBSP = " "
const NNBSP = " "
const MINUS = "−"

// --- numberTag: the 40 codemodded `new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", …)` calls ---

// every options object those calls pass (the variables over the values they take)
function codemoddedOptions(): Intl.NumberFormatOptions[] {
    const options: Intl.NumberFormatOptions[] = [
        { maximumFractionDigits: 1 },
        { maximumFractionDigits: 0 },
        { maximumFractionDigits: 1, useGrouping: false },
        { minimumFractionDigits: 2, maximumFractionDigits: 2 },
        { minimumFractionDigits: 1, maximumFractionDigits: 1 },
        { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false },
        { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "never" },
        { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" }
    ]
    for (const digits of [0, 1, 2, 3]) {
        options.push({ maximumFractionDigits: digits })
        options.push({ minimumFractionDigits: digits, maximumFractionDigits: digits })
        options.push({ minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false })
        options.push({ minimumFractionDigits: 0, maximumFractionDigits: digits })
    }
    return options
}

test("numberTag: every codemodded formatter gives the old ternary's strings for en and de", () => {
    for (const locale of ["en", "de"]) {
        const oldTag = locale === "de" ? "de-DE" : "en-GB"
        assert.equal(numberTag(locale), oldTag)
        for (const options of codemoddedOptions()) {
            const before = new Intl.NumberFormat(oldTag, options)
            const after = new Intl.NumberFormat(numberTag(locale), options)
            for (const value of VALUES) {
                assert.equal(after.format(value), before.format(value), `${locale} ${JSON.stringify(options)} ${value}`)
            }
        }
    }
})

test("numberTag: the presenter's tag keeps its tolerant German match and gives the preview tags", () => {
    assert.equal(presenterNumberLocale("de"), "de-DE")
    assert.equal(presenterNumberLocale("de-AT"), "de-DE")
    assert.equal(presenterNumberLocale("DE"), "de-DE")
    assert.equal(presenterNumberLocale("en"), "en-GB")
    assert.equal(presenterNumberLocale(undefined), "en-GB")
    assert.equal(presenterNumberLocale("fr"), "fr-FR")
    assert.equal(presenterNumberLocale("es"), "es-ES")
    assert.equal(presenterNumberLocale("fr-XA"), "fr-FR")
})

// --- the preview notation (what /fr and /es show in a preview build) ---

test("preview notation: French groups with U+202F, Spanish does not group four digits, both write a decimal comma", () => {
    const grouped = { format: "number", decimals: 1, grouping: true } as const
    assert.equal(formatPresenterNumber(1234.5, grouped, "fr"), `1${NNBSP}234,5`)
    assert.equal(formatPresenterNumber(1234.5, grouped, "es"), "1234,5")
    assert.equal(formatPresenterNumber(29998.4, grouped, "es"), "29.998,4")
    assert.equal(formatPresenterNumber(-1.3, { format: "number", decimals: 2 }, "fr"), `${MINUS}1,30`)
    assert.equal(localisePresenterNumberText("-4.2", "es"), `${MINUS}4,2`)
    assert.equal(formatStepValue(-1.25, false, "fr"), `${MINUS}1,3`)
    assert.equal(formatPValue(0.0004, "fr"), "p < ,001")
    assert.equal(formatPValue(0.052, "es"), "p = ,052")
    assert.equal(formatPValue(0.052, "fr-XA"), "p = ,052")
})

// --- localiseDecimal ---

test("localiseDecimal: the first point becomes the language's decimal mark", () => {
    assert.equal(localiseDecimal("4.25", "de"), "4,25")
    assert.equal(localiseDecimal("4.25", "en"), "4.25")
    assert.equal(localiseDecimal("4.25", "fr"), "4,25")
    assert.equal(localiseDecimal("1.2.3", "de"), "1,2.3")
    assert.equal(localiseDecimal("12", "de"), "12")
    assert.equal(localiseDecimal("0.75", "zz"), "0.75")
})

// --- percentSuffix ---

test("percentSuffix: the registry's space before %, English none; the ASCII override only where a space exists", () => {
    assert.equal(percentSuffix("en"), "%")
    assert.equal(percentSuffix("de"), `${NBSP}%`)
    assert.equal(percentSuffix("fr"), `${NBSP}%`)
    assert.equal(percentSuffix("es"), `${NBSP}%`)
    assert.equal(percentSuffix("en", { space: " " }), "%")
    assert.equal(percentSuffix("de", { space: " " }), " %")
    assert.equal(percentSuffix("fr", { space: " " }), " %")
    assert.equal(percentSuffix("es", { space: " " }), " %")
    // the two v0.21 sites with an ordinary space and the three with a no-break space
    assert.equal(`40${percentSuffix("de", { space: " " })}`, "40 %")
    assert.equal(`40${percentSuffix("de")}`, `40${NBSP}%`)
})

// --- listJoin ---

test("listJoin: commas between the first items, the language's 'and' before the last, no serial comma", () => {
    const cases: Array<[string, string]> = [["en", "and"], ["de", "und"], ["fr", "et"], ["es", "y"]]
    for (const [locale, and] of cases) {
        assert.equal(listJoin([], locale), "")
        assert.equal(listJoin(["E"], locale), "E")
        assert.equal(listJoin(["E", "7"], locale), `E ${and} 7`)
        assert.equal(listJoin(["E", "4", "7"], locale), `E, 4 ${and} 7`)
    }
})

// --- stripLocalePrefix and isGermanLocale ---

test("stripLocalePrefix: any registered code as a whole first segment, case-insensitive", () => {
    assert.equal(stripLocalePrefix("/en/task"), "/task")
    assert.equal(stripLocalePrefix("/de/task"), "/task")
    assert.equal(stripLocalePrefix("/fr/try/location_probability"), "/try/location_probability")
    assert.equal(stripLocalePrefix("/fr-XA/task"), "/task")
    assert.equal(stripLocalePrefix("/fr-xa/task"), "/task")
    assert.equal(stripLocalePrefix("/DE/task"), "/task")
    assert.equal(stripLocalePrefix("/de"), "")
    assert.equal(stripLocalePrefix("/task"), "/task")
    assert.equal(stripLocalePrefix("/design/task"), "/design/task")
    assert.equal(stripLocalePrefix("/english/task"), "/english/task")
    assert.equal(stripLocalePrefix("/zz/task"), "/zz/task")
    assert.equal(stripLocalePrefix(""), "")
})

test("isGermanLocale: the registry code de (de, de-AT, DE), nothing else", () => {
    for (const tag of ["de", "de-AT", "DE", "de_CH"]) assert.equal(isGermanLocale(tag), true, tag)
    for (const tag of ["en", "fr", "fr-XA", "es", "zz", "", null, undefined, 42]) assert.equal(isGermanLocale(tag), false, String(tag))
})

// --- guards (src only; module W4 widens them into the full guard list) ---

function sourceFiles(dir: string): string[] {
    const out: string[] = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) out.push(...sourceFiles(full))
        else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full)
    }
    return out
}

function filesMatching(pattern: RegExp): string[] {
    const root = path.resolve(process.cwd(), "src")
    return sourceFiles(root)
        .filter((file) => pattern.test(fs.readFileSync(file, "utf8")))
        .map((file) => path.relative(process.cwd(), file).split(path.sep).join("/"))
        .sort()
}

// not module A's: news.ts (formatNewsDate, module E, W3) and the class CSV
// (csv.ts, module E); both leave this list when E switches them over
// v0.22.0 (module E): news.ts reads the registry's date tag, csv.ts the
// decimal helper; nothing is left (the two guards below expect no site)
const NOT_YET: string[] = []

test("guard: no hand-written German/English number tag outside the locale registry", () => {
    const found = filesMatching(/"de-DE" : "en-GB"/).filter((file) => !file.startsWith("src/lib/locale/"))
    assert.deepEqual(found, NOT_YET.filter((file) => file === "src/lib/news.ts"))
})

test("guard: no hand-written decimal comma swap outside the locale helpers", () => {
    const found = filesMatching(/\.replace\("\.", ","\)/).filter((file) => !file.startsWith("src/lib/locale/"))
    assert.deepEqual(found, NOT_YET.filter((file) => file === "src/lib/server/csv.ts"))
})

test("guard: every [locale] page resolves its segment through resolveAppLocale", () => {
    const allowed = new Set(["src/lib/i18nRequest.ts"])
    const found = filesMatching(/routing\.locales\.includes\(/).filter((file) => !file.startsWith("src/lib/locale/") && !allowed.has(file))
    assert.deepEqual(found, [])
    assert.deepEqual(filesMatching(/function resolveLocale\(/), [])
})
