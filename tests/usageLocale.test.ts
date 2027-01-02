import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { localeOfPageUrl, matchLocale, resolveUsageLocale } from "../src/lib/server/resolveLocale"

// v0.22.0 (Batch 7, module E): the anonymous usage record keeps the
// instructor's UI locale from the cookie when the build routes it, else
// null, so the usage statistics count only real locales. The route handler
// cannot be imported here (path aliases); its one line is checked as source
// and the rule through matchLocale with the routed locales of this build.

test("usage locale: each routed locale is stored as itself, anything else as null", () => {
    assert.equal(matchLocale("en"), "en")
    assert.equal(matchLocale("de"), "de")
    // v0.23: the live languages are routed in a build without the preview variable
    for (const code of ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) assert.equal(matchLocale(code), code, code)
    for (const value of [undefined, "", "xx", "zz", "el"]) assert.equal(matchLocale(value), null, String(value))
    // the pseudo locale is not routed; as a tag it falls back to its base language, French
    assert.equal(matchLocale("fr-XA"), "fr")
    // the cookie is written by next-intl with the exact code; a spelling like DE now counts as de
    assert.equal(matchLocale("DE"), "de")
})

// v0.31.3: the cookie alone left the field empty for nearly every session (it exists only after a
// switch of the language by hand): 10 of 623 usage rows carried a language.
test("usage locale: the page's own language first, then the language in the page's address, then the cookie; never a guess", () => {
    // the creating page names its language
    assert.equal(resolveUsageLocale({ explicit: "de", referer: "https://classperiment.com/en/instructor", cookie: "fr" }), "de")
    assert.equal(resolveUsageLocale({ explicit: "pt-BR" }), "pt-BR")
    // an older page that sends none: the address of the page that made the request
    assert.equal(resolveUsageLocale({ referer: "https://classperiment.com/de/instructor?preset=abc", cookie: "en" }), "de")
    assert.equal(resolveUsageLocale({ referer: "https://classperiment.com/pt-BR/instructor/session/ABC123" }), "pt-BR")
    // neither: the cookie as before
    assert.equal(resolveUsageLocale({ cookie: "es" }), "es")
    assert.equal(resolveUsageLocale({ explicit: "xx", referer: "https://classperiment.com/admin/stats", cookie: "it" }), "it")
    // nothing usable: empty, not English and not the browser's language
    assert.equal(resolveUsageLocale({}), null)
    assert.equal(resolveUsageLocale({ explicit: 7, referer: "not a url at all ::", cookie: "zz" }), null)
    // the first two sources count as exact routed codes only
    for (const value of ["DE", "de-AT", "fr-XA", " de", "", null, undefined, {}, ["de"]]) assert.equal(resolveUsageLocale({ explicit: value }), null, String(value))
    assert.equal(localeOfPageUrl("https://classperiment.com/de"), "de")
    assert.equal(localeOfPageUrl("/it/try/stroop_short"), "it")
    assert.equal(localeOfPageUrl("https://classperiment.com/"), null)
    assert.equal(localeOfPageUrl("https://classperiment.com/DE/instructor"), null)
    assert.equal(localeOfPageUrl("https://classperiment.com/api/de/instructor"), null)
    assert.equal(localeOfPageUrl("https://classperiment.com/?next=/de/instructor"), null)
    assert.equal(localeOfPageUrl(null), null)
    assert.equal(localeOfPageUrl("https://classperiment.com/de/" + "x".repeat(2100)), null)
})

test("usage locale: the route passes the three sources, and both pages that create a session send their language", () => {
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    const route = read("src/app/api/instructor/session/route.ts")
    const usage = route.slice(route.indexOf("function resolveUsageContext"), route.indexOf("function readOptionalLink"))
    assert.match(usage, /const locale = resolveUsageLocale\(\{ explicit: uiLocale, referer: req\.headers\.get\("referer"\), cookie: req\.cookies\.get\(LOCALE_COOKIE_NAME\)\?\.value \}\)/)
    assert.doesNotMatch(usage, /"en"|"de"|accept-language/)
    // "create" and "clone" are the two actions that create a session
    assert.equal(route.split("usage: resolveUsageContext(req, body.uiLocale)").length - 1, 2)
    assert.equal(route.split("resolveUsageContext(req)").length - 1, 0)
    assert.match(read("src/app/_screens/instructor-page.tsx"), /action: "create",[\s\S]{0,700}uiLocale: locale\r?\n/)
    assert.match(read("src/app/_screens/instructor/session/session-page.tsx"), /instructorToken,\r?\n(?:\s*\/\/[^\n]*\n)*\s*uiLocale: locale,\r?\n\s*\.\.\.extras/)
    // the export reads the explicit body.locale only
    assert.match(route, /buildSessionCsv\(session, summaries, serverStore\.getRepeatSummaries\(sessionCode\), exportCsvFlavour\(body\.locale\)\)/)
    assert.doesNotMatch(route, /germanLocale/)
})
