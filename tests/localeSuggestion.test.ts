import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { ENABLED_LOCALES, isTaskFlowPath, LOCALE_REGISTRY, LOCALE_SUGGESTION_TEXTS, suggestedLocale } from "../src/lib/locale"

// v0.23 (owner's decision of 2026-11-13): one line under the header offers
// the page in the device's language when the site has it and the page is in
// another one (src/components/brand/LocaleSuggestion.tsx).

const SIX = ["en", "de", "fr", "es", "pt-BR", "it", "fr-XA"]

test("locale suggestion: the first device language the site has, unless it is the page's own", () => {
    // a French phone on the lecturer's German page
    assert.equal(suggestedLocale("de", ["fr-FR", "fr", "en-US"], SIX), "fr")
    // the base language decides: Austrian German, European Portuguese, American English
    assert.equal(suggestedLocale("en", ["de-AT"], SIX), "de")
    assert.equal(suggestedLocale("en", ["pt-PT"], SIX), "pt-BR")
    assert.equal(suggestedLocale("de", ["en-US"], SIX), "en")
    assert.equal(suggestedLocale("en", ["pt-BR"], SIX), "pt-BR")
    // the page is already in the device's first known language: nothing, whatever follows
    assert.equal(suggestedLocale("fr", ["fr-CA", "en"], SIX), null)
    assert.equal(suggestedLocale("de", ["nl", "de", "en"], SIX), null)
    // a language the site does not have is skipped, the next one counts
    assert.equal(suggestedLocale("de", ["nl-NL", "es-MX"], SIX), "es")
    assert.equal(suggestedLocale("de", ["nl", "ja"], SIX), null)
    assert.equal(suggestedLocale("de", [], SIX), null)
    assert.equal(suggestedLocale("de", [undefined, "", 7, "it"], SIX), "it")
})

test("locale suggestion: only routed languages are offered, never the pseudo locale", () => {
    // a build that routes English and German only (production until v0.23)
    assert.equal(suggestedLocale("de", ["fr-FR"], ["en", "de"]), null)
    assert.equal(suggestedLocale("de", ["fr-FR", "en"], ["en", "de"]), "en")
    assert.equal(suggestedLocale("en", ["de"], ["en", "de"]), "de")
    assert.equal(suggestedLocale("en", ["fr-XA"], ["en", "fr-XA"]), null)
})

test("locale suggestion in a build without the preview variable (v0.23): the six live languages can be offered, fr-XA never", () => {
    const routed = ENABLED_LOCALES
    assert.deepEqual([...routed], ["en", "de", "fr", "es", "pt-BR", "it"])
    assert.equal(suggestedLocale("de", ["fr-FR", "fr"], routed), "fr")
    assert.equal(suggestedLocale("en", ["es-ES"], routed), "es")
    assert.equal(suggestedLocale("en", ["it-IT"], routed), "it")
    assert.equal(suggestedLocale("de", ["pt-PT"], routed), "pt-BR")
    assert.equal(suggestedLocale("fr", ["de-DE"], routed), "de")
    assert.equal(suggestedLocale("en", ["fr-XA"], routed), "fr", "a pseudo tag is read as its base language")
    assert.equal(suggestedLocale("de", ["nl", "ja"], routed), null)
    // an English or German page with an English or German device: nothing, as before
    assert.equal(suggestedLocale("en", ["en-GB", "fr"], routed), null)
    assert.equal(suggestedLocale("de", ["de-AT", "fr"], routed), null)
})

test("locale suggestion: every language of the registry that is no pseudo locale has its sentence, link and close label in its own language", () => {
    const real = Object.values(LOCALE_REGISTRY).filter((info) => info.status !== "pseudo").map((info) => info.code)
    assert.deepEqual(Object.keys(LOCALE_SUGGESTION_TEXTS).sort(), [...real].sort())
    for (const code of real) {
        const { text, action, close } = LOCALE_SUGGESTION_TEXTS[code]
        for (const value of [text, action, close]) assert.ok(value.trim().length > 3 && value === value.trim(), `${code}: ${value}`)
        assert.match(text, /[.]$/, code)
    }
    assert.equal(new Set(Object.values(LOCALE_SUGGESTION_TEXTS).map((entry) => entry.text)).size, real.length)
})

test("locale suggestion: not on the student's way through a task; in the layout under the header; the switcher closes it", () => {
    for (const pathname of ["/de/task", "/fr/instructions", "/result", "/it/try/flanker", "/pt-BR/try/stroop_short/"]) assert.equal(isTaskFlowPath(pathname), true, pathname)
    for (const pathname of ["/", "/de", "/fr/consent", "/en/try", "/es/instructor", "/it/news"]) assert.equal(isTaskFlowPath(pathname), false, pathname)
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    const layout = read("src/app/[locale]/layout.tsx")
    assert.ok(layout.indexOf("<LocaleSuggestion />") > layout.indexOf("</header>"), "under the header")
    const component = read("src/components/brand/LocaleSuggestion.tsx")
    assert.ok(component.includes("isTaskFlowPath(pathname)") && component.includes("isLocaleSuggestionClosed()"))
    assert.equal((read("src/components/brand/LocaleSwitcher.tsx").match(/closeLocaleSuggestion/g) ?? []).length, 3, "imported and called in both switchers")
})
