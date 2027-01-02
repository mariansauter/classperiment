import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { ENABLED_LOCALES, enabledLocales } from "../src/lib/locale/enabled"
import { shareLocale } from "../src/lib/shareLinks"

// v0.22.0 (Batch 7, module E): the join link, its QR code and the lesson
// links keep the dashboard's live locale; a locale the build does not route
// hands on English. v0.23: a preview build routes its preview locales, so
// there the links keep those too; production routes the ten live locales
// (en, de, fr, es, pt-BR, it, pl, tr, ja, hu), so a French dashboard hands on a French link.

test("shareLocale in a production build: live locales unchanged, anything else English", () => {
    // the test run is a production build: the ten live locales, no preview locale
    assert.deepEqual([...ENABLED_LOCALES], ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"])
    for (const value of ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]) assert.equal(shareLocale(value), value)
    for (const value of ["fr-XA", "el", "pt", "zz", "DE", "FR", "", undefined, null, 42]) assert.equal(shareLocale(value), "en", String(value))
    // the list of a build without the variable is the same
    const production = enabledLocales(undefined)
    for (const value of ["en", "de", "fr", "es", "pt-BR", "it", "pl", "ja", "tr", "hu", "el", "fr-XA", "zz", undefined]) assert.equal(shareLocale(value, production), shareLocale(value), String(value))
})

test("shareLocale in a preview build: the locales the build routes are kept, the others give English", () => {
    const preview = enabledLocales("fr-XA")
    assert.deepEqual(preview, ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu", "fr-XA"])
    for (const value of preview) assert.equal(shareLocale(value, preview), value)
    // a code the registry lacks never is
    for (const value of ["zz", "FR", "", undefined, null]) assert.equal(shareLocale(value, preview), "en", String(value))
    // fr-XA is routed only when the build names it
    assert.equal(shareLocale("fr-XA", enabledLocales("fr,es")), "en")
    // an explicit list without fr (a build of v0.22) hands on English
    assert.equal(shareLocale("fr", ["en", "de"]), "en", "a build that does not route fr hands on English")
})

test("the join link, both lesson links and the publication link go through shareLocale", () => {
    const session = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor/session/session-page.tsx"), "utf8")
    const create = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor-page.tsx"), "utf8")
    assert.match(session, /const joinPath = `\/\$\{shareLocale\(locale\)\}\/consent\?code=\$\{sessionCode\}`/)
    assert.match(session, /`\$\{pageOrigin\}\/\$\{shareLocale\(locale\)\}\/instructor\?preset=\$\{encodeLessonPreset\(/)
    // the publication link a lecturer copies for others (COIL partners)
    assert.match(session, /`\$\{pageOrigin\}\/\$\{shareLocale\(locale\)\}\/rankings\?task=\$\{encodeURIComponent\(meta\.taskName\)\}&a=\$\{publication\.publicationId\}`/)
    // v0.34.0: the link that manages an automatic entry after the session
    assert.match(session, /`\$\{pageOrigin\}\/\$\{shareLocale\(locale\)\}\/rankings#manage=\$\{autoPublication\.manageToken\}`/)
    assert.match(create, /const href = `\$\{window\.location\.origin\}\/\$\{shareLocale\(locale\)\}\/instructor\?preset=\$\{encoded\}`/)
    for (const source of [session, create]) {
        assert.match(source, /import \{ shareLocale \} from "@\/lib\/shareLinks"/)
        assert.doesNotMatch(source, /`\/\$\{locale\}\/consent\?code=|\/\$\{locale\}\/instructor\?preset=|\$\{pageOrigin\}\/\$\{locale\}\//, "no link built from the raw locale")
    }
})
