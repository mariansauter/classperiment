import assert from "node:assert/strict"
import test from "node:test"

import { routing } from "../src/lib/i18nRouting"
import { ENABLED_LOCALES, enabledLocales, isEnabledLocale, resolveAppLocale } from "../src/lib/locale"

// v0.22.0 (Batch 7, S0): which locales a build routes. Live locales always;
// a preview or pseudo locale only when the build-time variable names it.
// The test environment never sets the variable, like production. v0.23: the
// live locales are en, de, fr, es, pt-BR and it (the four further ones
// unverified); fr-XA stays the pseudo locale, unrouted without the variable.

const SIX = ["en", "de", "fr", "es", "pt-BR", "it"]

test("without the variable the six live locales are enabled, in registry order, and fr-XA is not", () => {
    assert.deepEqual(enabledLocales(undefined), SIX)
    assert.deepEqual(enabledLocales(""), SIX)
    assert.deepEqual([...ENABLED_LOCALES], SIX)
    assert.deepEqual([...routing.locales], SIX)
    assert.equal(routing.defaultLocale, "en")
    assert.ok(!(ENABLED_LOCALES as readonly string[]).includes("fr-XA"))
})

test("listed preview and pseudo locales join in registry order; unknown codes are ignored", () => {
    assert.deepEqual(enabledLocales("fr,es,fr-XA,zz,xx"), [...SIX, "fr-XA"])
    assert.deepEqual(enabledLocales(" FR , Es "), SIX)
    assert.deepEqual(enabledLocales("fr-xa"), [...SIX, "fr-XA"])
    // live locales cannot be listed twice or switched off
    assert.deepEqual(enabledLocales("de,en,it,,"), SIX)
})

test("isEnabledLocale and resolveAppLocale follow this build's list", () => {
    assert.equal(isEnabledLocale("en"), true)
    assert.equal(isEnabledLocale("de"), true)
    for (const code of ["fr", "es", "pt-BR", "it"]) assert.equal(isEnabledLocale(code), true, code)
    assert.equal(isEnabledLocale("fr-XA"), false)
    assert.equal(isEnabledLocale("DE"), false)
    assert.equal(isEnabledLocale("pt"), false)
    assert.equal(isEnabledLocale(undefined), false)
    assert.equal(resolveAppLocale("de"), "de")
    assert.equal(resolveAppLocale("en"), "en")
    assert.equal(resolveAppLocale("fr"), "fr")
    assert.equal(resolveAppLocale("pt-BR"), "pt-BR")
    assert.equal(resolveAppLocale("fr-XA"), "en")
    assert.equal(resolveAppLocale("favicon.ico"), "en")
    assert.equal(resolveAppLocale(undefined), "en")
    assert.equal(resolveAppLocale(null), "en")
})
