import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { LOCALE_REGISTRY, type AppLocale, type LocaleInfo } from "../src/lib/locale/registry"
import { enabledLocales } from "../src/lib/locale/enabled"
import { getRouteLocale, LOCALE_COOKIE_NAME, matchLocale, parseAcceptLanguage, resolveServerLocale } from "../src/lib/server/resolveLocale"

// v0.22.0 (Batch 7, module E): one server-side locale resolver.

// explicit lists: a build with en and de (production until v0.23), one with
// two further languages, one with the pseudo locale; the default list is this
// build's (no preview variable: the ten live locales since v1.3.0)
const EN_DE: AppLocale[] = ["en", "de"]
const PREVIEW: AppLocale[] = ["en", "de", "fr", "es"]
const PRODUCTION: AppLocale[] = ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]
const WITH_PSEUDO: AppLocale[] = ["en", "de", "fr-XA"]

test("matchLocale: exact code (any case), then base language; unknown, empty and non-strings give null; never throws", () => {
    assert.equal(matchLocale("de", EN_DE), "de")
    assert.equal(matchLocale("DE", EN_DE), "de")
    assert.equal(matchLocale(" en ", EN_DE), "en")
    assert.equal(matchLocale("de-AT", EN_DE), "de")
    assert.equal(matchLocale("de-de", EN_DE), "de")
    assert.equal(matchLocale("en-US", EN_DE), "en")
    // the seed split on "-" only: an underscore form stays unmatched (cookie de_DE -> Accept-Language -> en)
    assert.equal(matchLocale("de_CH", EN_DE), null)
    assert.equal(matchLocale("de_DE", EN_DE), null)
    assert.equal(matchLocale("EN_us", EN_DE), null)
    assert.equal(matchLocale("fr", EN_DE), null)
    assert.equal(matchLocale("fr-FR", EN_DE), null)
    assert.equal(matchLocale("xx", EN_DE), null)
    assert.equal(matchLocale("*", EN_DE), null)
    assert.equal(matchLocale("", EN_DE), null)
    assert.equal(matchLocale("   ", EN_DE), null)
    for (const value of [null, undefined, 42, {}, [], true, Symbol("de")]) assert.equal(matchLocale(value, EN_DE), null)
})

test("matchLocale: a preview locale only when the build routes it", () => {
    assert.equal(matchLocale("fr", EN_DE), null)
    assert.equal(matchLocale("fr", PREVIEW), "fr")
    assert.equal(matchLocale("fr-CA", PREVIEW), "fr")
    assert.equal(matchLocale("ES-mx", PREVIEW), "es")
    // the default list is this build's (no preview variable in the test run): since v1.3.0 the ten live locales
    assert.deepEqual(enabledLocales(undefined), PRODUCTION)
    assert.equal(matchLocale("fr"), "fr")
    assert.equal(matchLocale("pt-BR"), "pt-BR")
    assert.equal(matchLocale("it-CH"), "it")
    assert.equal(matchLocale("pl-PL"), "pl")
    assert.equal(matchLocale("tr-TR"), "tr")
    assert.equal(matchLocale("ja-JP"), "ja")
    assert.equal(matchLocale("hu-HU"), "hu")
    assert.equal(matchLocale("el"), null, "a preview locale this build does not route")
    assert.equal(matchLocale("de"), "de")
    assert.equal(matchLocale("nl"), null)
})

test("a first visit without a cookie, by the browser's language (a build without the preview variable, v1.3.0)", () => {
    // the root redirect and the unprefixed stubs take this answer (getRequestLocale)
    const firstVisit = (acceptLanguage: string) => resolveServerLocale({ acceptLanguage })
    assert.equal(firstVisit("fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7"), "fr")
    assert.equal(firstVisit("fr-CA"), "fr")
    assert.equal(firstVisit("es-ES,es;q=0.9"), "es")
    assert.equal(firstVisit("es-419"), "es")
    assert.equal(firstVisit("it-IT,it;q=0.9,en;q=0.5"), "it")
    assert.equal(firstVisit("pt-BR,pt;q=0.9"), "pt-BR")
    assert.equal(firstVisit("pt-PT,pt;q=0.9,en;q=0.5"), "pt-BR", "Portugal: the only Portuguese row (regional sibling, alias pt)")
    assert.equal(firstVisit("pt"), "pt-BR")
    assert.equal(firstVisit("pl-PL,pl;q=0.9,en;q=0.5"), "pl")
    assert.equal(firstVisit("ja,en-US;q=0.9,en;q=0.8"), "ja")
    assert.equal(firstVisit("tr-TR,tr;q=0.9,en-US;q=0.8"), "tr")
    assert.equal(firstVisit("hu-HU,hu;q=0.9,en-US;q=0.8"), "hu")
    assert.equal(firstVisit("en-US,en;q=0.9"), "en")
    assert.equal(firstVisit("de-DE,de;q=0.9,en;q=0.8"), "de")
    assert.equal(firstVisit("nl-NL,nl;q=0.9"), "en", "a language the site does not have: English")
    assert.equal(firstVisit("nl-NL,fr;q=0.8,de;q=0.7"), "fr", "the first language the site has, by q")
    assert.equal(firstVisit(""), "en")
    // a cookie from an earlier choice wins over the browser's language
    assert.equal(resolveServerLocale({ cookie: "de", acceptLanguage: "fr-FR,fr" }), "de")
    assert.equal(resolveServerLocale({ cookie: "fr", acceptLanguage: "de-DE,de" }), "fr")
    // the pseudo locale is never routed in production: its cookie falls back to French
    assert.equal(resolveServerLocale({ cookie: "fr-XA", acceptLanguage: "de" }), "fr")
})

test("matchLocale: the pseudo locale matches only its exact code", () => {
    assert.equal(matchLocale("fr-XA", WITH_PSEUDO), "fr-XA")
    assert.equal(matchLocale("fr-xa", WITH_PSEUDO), "fr-XA")
    assert.equal(matchLocale("fr", WITH_PSEUDO), null, "a French browser never lands on the pseudo locale")
    assert.equal(matchLocale("fr-FR", WITH_PSEUDO), null)
})

test("matchLocale: aliases and regional siblings (with a test registry entry)", () => {
    const registry = LOCALE_REGISTRY as unknown as Record<string, LocaleInfo>
    // pt-BR is a real (live) row since v0.23 with the alias pt; the test entry zh is removed afterwards
    assert.deepEqual([...registry["pt-BR"].aliases], ["pt"])
    registry.zh = { ...LOCALE_REGISTRY.es, code: "zh", bcp47: "zh", aliases: ["zh-CN", "zh-Hans", "zh-SG"], status: "preview" } as LocaleInfo
    try {
        const allowed = ["en", "de", "pt-BR", "zh"] as unknown as AppLocale[]
        assert.equal(matchLocale("pt-br", allowed), "pt-BR")
        assert.equal(matchLocale("pt", allowed), "pt-BR", "alias")
        assert.equal(matchLocale("pt-PT", allowed), "pt-BR", "regional sibling")
        assert.equal(matchLocale("zh-Hans", allowed), "zh", "alias")
        assert.equal(matchLocale("zh-MY", allowed), "zh", "base language")
        assert.equal(matchLocale("zh-TW", allowed), null, "traditional characters: never the simplified row")
        assert.equal(matchLocale("pt", EN_DE), null, "not routed")
    } finally {
        delete registry.zh
    }
})

test("parseAcceptLanguage: by q (stable), q=0 dropped, a broken q counts as 1", () => {
    assert.deepEqual(parseAcceptLanguage("fr;q=0.5, de;q=0.9"), ["de", "fr"])
    assert.deepEqual(parseAcceptLanguage("de;q=0.1, en;q=0.9"), ["en", "de"])
    assert.deepEqual(parseAcceptLanguage("fr-FR,fr;q=0.9,de;q=0.5"), ["fr-FR", "fr", "de"])
    assert.deepEqual(parseAcceptLanguage("en, de, fr"), ["en", "de", "fr"])
    assert.deepEqual(parseAcceptLanguage("en;q=0.8, de;q=0.8, fr"), ["fr", "en", "de"])
    assert.deepEqual(parseAcceptLanguage("en;q=0, de"), ["de"])
    assert.deepEqual(parseAcceptLanguage("en;Q=0.2, de; q = 0.7"), ["de", "en"])
    assert.deepEqual(parseAcceptLanguage(";;,q=,de;q=abc"), ["q=", "de"])
    assert.deepEqual(parseAcceptLanguage(""), [])
    assert.deepEqual(parseAcceptLanguage(null), [])
    assert.deepEqual(parseAcceptLanguage(undefined), [])
})

test("resolveServerLocale: explicit > cookie > Accept-Language > en", () => {
    assert.equal(resolveServerLocale({}, EN_DE), "en")
    assert.equal(resolveServerLocale({ explicit: "de", cookie: "en", acceptLanguage: "en" }, EN_DE), "de")
    assert.equal(resolveServerLocale({ explicit: "xx", cookie: "de", acceptLanguage: "en" }, EN_DE), "de", "an unknown explicit value falls through")
    assert.equal(resolveServerLocale({ cookie: "en", acceptLanguage: "de" }, EN_DE), "en")
    assert.equal(resolveServerLocale({ cookie: "fr", acceptLanguage: "de" }, EN_DE), "de", "a cookie for a locale this build does not route falls through")
    assert.equal(resolveServerLocale({ cookie: "fr", acceptLanguage: "fr" }, PREVIEW), "fr")
    assert.equal(resolveServerLocale({ acceptLanguage: "fr;q=0.5, de;q=0.9" }, PREVIEW), "de")
    assert.equal(resolveServerLocale({ acceptLanguage: "es, fr" }, EN_DE), "en")
    assert.equal(resolveServerLocale({ explicit: 42, cookie: {}, acceptLanguage: "%%%" }, EN_DE), "en")
    // underscore forms fall through exactly as on the seed 0f862e0
    assert.equal(resolveServerLocale({ cookie: "de_DE" }, EN_DE), "en")
    assert.equal(resolveServerLocale({ cookie: "de_DE", acceptLanguage: "de" }, EN_DE), "de")
    assert.equal(resolveServerLocale({ acceptLanguage: "de_DE, en;q=0.5" }, EN_DE), "en")
    assert.equal(resolveServerLocale({ explicit: "de_AT" }, EN_DE), "en", "an export with locale de_AT stays comma, as before")
})

test("getRouteLocale reads the cookie and the header of a request", () => {
    const request = (cookie: string | undefined, acceptLanguage: string | null) => ({
        cookies: { get: (name: string) => (name === LOCALE_COOKIE_NAME && cookie !== undefined ? { value: cookie } : undefined) },
        headers: { get: (name: string) => (name === "accept-language" ? acceptLanguage : null) }
    })
    assert.equal(LOCALE_COOKIE_NAME, "cognimize_locale")
    assert.equal(getRouteLocale(request("de", "en")), "de")
    assert.equal(getRouteLocale(request(undefined, "de-AT,en;q=0.5")), "de")
    assert.equal(getRouteLocale(request(undefined, null)), "en")
    assert.equal(getRouteLocale(request(undefined, "fr-FR,fr;q=0.9")), "fr")
    assert.equal(getRouteLocale(request("it", "de")), "it")
    assert.equal(getRouteLocale(request("de", null), "en"), "en", "explicit first")
})

test("the redirect stubs and the root layout go through the one resolver", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/serverLocale.ts"), "utf8")
    assert.match(source, /import \{ getRequestLocale \} from "\.\/server\/resolveLocale"/)
    assert.match(source, /return getRequestLocale\(\)/)
    const code = source.split("\n").filter((line) => !line.trim().startsWith("//")).join("\n")
    assert.doesNotMatch(code, /accept-language|cognimize_locale|routing\.locales/)
})
