import assert from "node:assert/strict"
import test from "node:test"

import {
    LOCALE_REGISTRY,
    isBaseLocale,
    isKnownLocale,
    isLiveLocale,
    localeInfo,
    materialLanguage,
    mediaLocale,
    pickLocalized,
    pickText,
    type Localized
} from "../src/lib/locale"

// v0.22.0 (Batch 7, S0): text and data held in code per language fall back
// to English; a tag resolves exact code, then alias, then base language.

const allCodes = Object.keys(LOCALE_REGISTRY)

test("pickLocalized: the locale's entry, else its base language, else English", () => {
    const record: Localized<string> = { en: "a", de: "b" }
    assert.equal(pickLocalized(record, "fr"), "a")
    assert.equal(pickLocalized(record, "de-AT"), "b")
    assert.equal(pickLocalized(record, "de"), "b")
    assert.equal(pickLocalized(record, "en"), "a")
    assert.equal(pickLocalized(record, "xx"), "a")
    assert.equal(pickLocalized(record, ""), "a")
    // the test-only fallback locale has no data anywhere
    assert.equal(pickLocalized(record, "zz"), "a")
    // never an inherited property
    assert.equal(pickLocalized(record, "constructor"), "a")
    assert.equal(pickLocalized(record, "__proto__"), "a")

    const withFrench: Localized<{ title: string }> = { en: { title: "News" }, de: { title: "Neuigkeiten" }, fr: { title: "Nouveautés" } }
    assert.equal(pickLocalized(withFrench, "fr").title, "Nouveautés")
    assert.equal(pickLocalized(withFrench, "fr-CA").title, "Nouveautés")
    assert.equal(pickLocalized(withFrench, "es").title, "News")
    assert.equal(pickText({ en: "and", de: "und" }, "de"), "und")
    assert.equal(pickText({ en: "and", de: "und" }, "es"), "and")
})

test("mediaLocale: tutorial recordings exist in de and en only", () => {
    assert.equal(mediaLocale("fr"), "en")
    assert.equal(mediaLocale("es"), "en")
    assert.equal(mediaLocale("fr-XA"), "en")
    assert.equal(mediaLocale("de"), "de")
    assert.equal(mediaLocale("de-AT"), "de")
    assert.equal(mediaLocale("en"), "en")
    assert.equal(mediaLocale(undefined), "en")
})

test("materialLanguage returns what `locale === \"de\" ? \"de\" : \"en\"` returns for every value", () => {
    const ternary = (locale: unknown) => locale === "de" ? "de" : "en"
    for (const locale of [...allCodes, "de-AT", "de_CH", " de ", "DE", "De", "xx", "zz", "", "  ", undefined, null, 42, {}, "constructor"]) {
        assert.equal(materialLanguage(locale), ternary(locale), JSON.stringify(locale) ?? String(locale))
    }
    // a task with other languages: registry codes only, then their base language
    assert.equal(materialLanguage("fr", ["en", "fr"]), "fr")
    assert.equal(materialLanguage("fr-XA", ["en", "fr"]), "fr")
    assert.equal(materialLanguage("fr-CA", ["en", "fr"]), "en")
    assert.equal(materialLanguage("es", ["de"]), "en")
    assert.equal(materialLanguage("de", ["en"]), "en")
})

test("localeInfo never throws and falls back to English", () => {
    for (const value of [null, undefined, 0, 42, NaN, {}, [], "XX", "", "  ", "nl-BE", "zz", "-", "de-"]) {
        assert.doesNotThrow(() => localeInfo(value))
    }
    assert.equal(localeInfo(null).code, "en")
    assert.equal(localeInfo(7).code, "en")
    assert.equal(localeInfo("XX").code, "en")
    assert.equal(localeInfo("nl-BE").code, "en")
    // v0.23: pt-BR and it are rows; pt and pt-PT reach pt-BR through its alias, it-CH reaches it by the base rule
    assert.equal(localeInfo("pt-BR").code, "pt-BR")
    assert.equal(localeInfo("pt").code, "pt-BR")
    assert.equal(localeInfo("pt-PT").code, "pt-BR")
    assert.equal(localeInfo("it-CH").code, "it")
    assert.equal(localeInfo("DE").code, "de")
    assert.equal(localeInfo("de-AT").code, "de")
    assert.equal(localeInfo("de_CH").code, "de")
    assert.equal(localeInfo("fr-CA").code, "fr")
    assert.equal(localeInfo("fr-xa").code, "fr-XA")
    assert.equal(localeInfo("es-MX").code, "es")
})

test("isKnownLocale, isLiveLocale and isBaseLocale check exact registry codes", () => {
    for (const code of allCodes) assert.equal(isKnownLocale(code), true, code)
    assert.equal(isKnownLocale("FR"), false)
    assert.equal(isKnownLocale("zz"), false)
    assert.equal(isKnownLocale("toString"), false)
    assert.equal(isLiveLocale("en"), true)
    assert.equal(isLiveLocale("de"), true)
    // v0.23: fr, es, pt-BR and it are live (unverified), v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu; a preview row is not, the pseudo locale never is
    for (const code of ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]) assert.equal(isLiveLocale(code), true, code)
    assert.equal(isLiveLocale("el"), false)
    assert.equal(isLiveLocale("fr-XA"), false)
    assert.equal(isLiveLocale("FR"), false)
    assert.equal(isLiveLocale("pt"), false)
    // the base locales stay en and de
    assert.equal(isBaseLocale("en"), true)
    assert.equal(isBaseLocale("de"), true)
    for (const code of ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu", "fr-XA", "DE", "zz"]) assert.equal(isBaseLocale(code), false, code)
})
