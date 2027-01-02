import assert from "node:assert/strict"
import test from "node:test"

import { routing } from "../src/lib/i18nRouting"
import { ENABLED_LOCALES, enabledLocales, isEnabledLocale, resolveAppLocale } from "../src/lib/locale"

// v0.22.0 (Batch 7, S0): which locales a build routes. Live locales always;
// a preview or pseudo locale only when the build-time variable names it.
// The test environment never sets the variable, like production. v0.23: the
// live locales are en, de, fr, es, pt-BR and it, v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu too (the
// eight further ones unverified); fr-XA stays the pseudo locale, unrouted
// without the variable.

const LIVE = ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]

test("without the variable the ten live locales are enabled, in registry order, and fr-XA is not", () => {
    assert.deepEqual(enabledLocales(undefined), LIVE)
    assert.deepEqual(enabledLocales(""), LIVE)
    assert.deepEqual([...ENABLED_LOCALES], LIVE)
    assert.deepEqual([...routing.locales], LIVE)
    assert.equal(routing.defaultLocale, "en")
    assert.ok(!(ENABLED_LOCALES as readonly string[]).includes("fr-XA"))
})

test("listed preview and pseudo locales join in registry order; unknown codes are ignored", () => {
    assert.deepEqual(enabledLocales("fr,es,fr-XA,zz,xx"), [...LIVE, "fr-XA"])
    assert.deepEqual(enabledLocales(" FR , Es "), LIVE)
    assert.deepEqual(enabledLocales("fr-xa"), [...LIVE, "fr-XA"])
    // a preview row takes its place of the registry, between the live ones
    assert.deepEqual(enabledLocales("fr-XA,zh-CN,el"), ["en", "de", "fr", "es", "pt-BR", "it", "el", "pl", "tr", "zh-CN", "ja", "hu", "fr-XA"])
    // live locales cannot be listed twice or switched off
    assert.deepEqual(enabledLocales("de,en,it,ja,pl,tr,hu,,"), LIVE)
})

test("isEnabledLocale and resolveAppLocale follow this build's list", () => {
    assert.equal(isEnabledLocale("en"), true)
    assert.equal(isEnabledLocale("de"), true)
    for (const code of ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]) assert.equal(isEnabledLocale(code), true, code)
    for (const code of ["el", "zh-CN", "ar", "fa", "he", "fr-XA"]) assert.equal(isEnabledLocale(code), false, code)
    assert.equal(isEnabledLocale("DE"), false)
    assert.equal(isEnabledLocale("pt"), false)
    assert.equal(isEnabledLocale(undefined), false)
    assert.equal(resolveAppLocale("de"), "de")
    assert.equal(resolveAppLocale("en"), "en")
    assert.equal(resolveAppLocale("fr"), "fr")
    assert.equal(resolveAppLocale("pt-BR"), "pt-BR")
    assert.equal(resolveAppLocale("pl"), "pl")
    assert.equal(resolveAppLocale("tr"), "tr")
    assert.equal(resolveAppLocale("ja"), "ja")
    assert.equal(resolveAppLocale("hu"), "hu")
    assert.equal(resolveAppLocale("el"), "en", "a preview locale this build does not route")
    assert.equal(resolveAppLocale("fr-XA"), "en")
    assert.equal(resolveAppLocale("favicon.ico"), "en")
    assert.equal(resolveAppLocale(undefined), "en")
    assert.equal(resolveAppLocale(null), "en")
})
