import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { ENABLED_LOCALES, LIVE_LOCALES, LOCALE_REGISTRY, showsUnverifiedNotice, type AppLocale } from "../src/lib/locale"

// v0.23, owner decision of 2026-11-10: a language nobody has proof-read yet
// goes live with a notice and a link to English, and is checked live.

const codes = Object.keys(LOCALE_REGISTRY) as AppLocale[]

function messages(code: string): Record<string, unknown> {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${code}.json`), "utf8").replace(/^﻿/, "")) as Record<string, unknown>
}

test("English and German are verified and never show the notice; every other language shows it until someone has read it", () => {
    assert.equal(LOCALE_REGISTRY.en.verified, true)
    assert.equal(LOCALE_REGISTRY.de.verified, true)
    for (const pathname of ["/", "/instructor", "/teach", "/en/teach", "/de/news", "/task"]) {
        assert.equal(showsUnverifiedNotice("en", pathname), false, `en ${pathname}`)
        assert.equal(showsUnverifiedNotice("de", pathname), false, `de ${pathname}`)
    }
    for (const code of codes) {
        if (LOCALE_REGISTRY[code].verified) continue
        assert.equal(showsUnverifiedNotice(code, "/"), true, code)
    }
})

test("the notice shows on the consent page (where a join link lands) and on every page outside the task; never on instructions, task and result", () => {
    const shown = ["/", "/instructor", "/instructor/session/ABCD", "/teach", "/tutorials", "/news", "/requests", "/rankings", "/rankings/compare", "/support", "/privacy", "/try", "/consent"]
    const hidden = ["/instructions", "/task", "/result", "/try/stroop_short", "/try/flanker/"]
    for (const pathname of shown) {
        assert.equal(showsUnverifiedNotice("fr", pathname), true, pathname)
        assert.equal(showsUnverifiedNotice("fr", `/fr${pathname === "/" ? "" : pathname}`), true, `/fr${pathname}`)
    }
    for (const pathname of hidden) {
        assert.equal(showsUnverifiedNotice("fr", pathname), false, pathname)
        assert.equal(showsUnverifiedNotice("es", `/es${pathname}`), false, `/es${pathname}`)
    }
    // only whole segments count
    assert.equal(showsUnverifiedNotice("fr", "/tasks"), true)
    assert.equal(showsUnverifiedNotice("fr", "/results-archive"), true)
})

test("v0.23: fr, es, it and pt-BR, v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu are live and unverified, routed in a build without the preview variable, and show the notice as they did as previews", () => {
    for (const code of ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"] as const) {
        assert.equal(LOCALE_REGISTRY[code].status, "live", code)
        assert.equal(LOCALE_REGISTRY[code].verified, false, code)
        assert.ok((ENABLED_LOCALES as readonly string[]).includes(code), `${code} is routed`)
        for (const pathname of ["/", "/consent", "/instructor", "/teach", "/privacy"]) assert.equal(showsUnverifiedNotice(code, `/${code}${pathname === "/" ? "" : pathname}`), true, `${code} ${pathname}`)
        for (const pathname of ["/instructions", "/task", "/result", "/try/flanker"]) assert.equal(showsUnverifiedNotice(code, `/${code}${pathname}`), false, `${code} ${pathname}`)
        // its own sentence and link text (the messages file holds them)
        const common = messages(code).common as Record<string, Record<string, string>>
        assert.ok(common.unverifiedTranslation.text.length > 10 && common.unverifiedTranslation.switch.length > 10, code)
    }
    // every routed language without a native reading shows it: the rule is `verified`, never the status
    for (const code of LIVE_LOCALES) assert.equal(showsUnverifiedNotice(code, "/"), !LOCALE_REGISTRY[code].verified, code)
    // the pseudo locale stays unrouted
    assert.ok(!(ENABLED_LOCALES as readonly string[]).includes("fr-XA"))
    assert.equal(LOCALE_REGISTRY["fr-XA"].status, "pseudo")
    // the layout draws the notice on the verified flag alone (no status check)
    const layout = fs.readFileSync(path.resolve(process.cwd(), "src", "app", "[locale]", "layout.tsx"), "utf8")
    assert.ok(layout.includes("{localeInfo(locale).verified ? null : ("), "the layout's branch")
    const component = fs.readFileSync(path.resolve(process.cwd(), "src", "components", "brand", "UnverifiedTranslationNotice.tsx"), "utf8")
    assert.doesNotMatch(component, /status/)
})

test("the notice has its two texts in English and German (the source for every further language)", () => {
    for (const code of ["en", "de"]) {
        const common = messages(code).common as Record<string, Record<string, string>>
        assert.ok(common.unverifiedTranslation.text.length > 10, code)
        assert.ok(common.unverifiedTranslation.switch.length > 10, code)
    }
})

test("the layout renders the notice component for every page; the component decides", () => {
    const layout = fs.readFileSync(path.resolve(process.cwd(), "src", "app", "[locale]", "layout.tsx"), "utf8")
    assert.match(layout, /<UnverifiedTranslationNotice \/>/)
    const component = fs.readFileSync(path.resolve(process.cwd(), "src", "components", "brand", "UnverifiedTranslationNotice.tsx"), "utf8")
    assert.match(component, /showsUnverifiedNotice\(locale, pathname\)/)
    assert.match(component, /routing\.defaultLocale/)
})
