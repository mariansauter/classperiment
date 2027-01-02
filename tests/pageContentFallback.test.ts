import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { LEGAL_FALLBACK, LEGAL_PAGES, PAGE_IDS, PAGE_MODULES, getPageContent, isLegalPage, type PageModule } from "../src/content/index"
import { FEATURE_REQUEST_OVERLAYS } from "../src/content/featureRequests/index"
import { FEATURE_REQUESTS, FEATURE_REQUEST_AREAS, applyFeatureRequestOverlays, featureRequestTextLocale, type FeatureRequestAreaInfo, type FeatureRequestEntry } from "../src/lib/featureRequests"
import { pickText } from "../src/lib/locale/content"
import { localeInfo } from "../src/lib/locale/info"
import { LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { ALL_LOCALES, flattenMessages, readMessages, withTestLocale } from "./helpers/messages"

// v0.22.0 (Batch 7, module C; DECISIONS-B7 §10): the texts of the pages that
// keep them in code (privacy, legal notice, accessibility, support, news),
// for every locale. en and de get their own text, unchanged; any other
// locale gets English with fallback: true; a legal page then shows the
// notice and never a translation nobody reviewed. The wishlist's further
// languages come as overlays that fall back to English per entry and field.

const CONTENT_DIR = path.resolve(process.cwd(), "src", "content")

test("en and de get their own text, without fallback and without the notice", () => {
    for (const page of PAGE_IDS) {
        for (const locale of ["en", "de"] as const) {
            const result = getPageContent(page, locale)
            assert.equal(result.content, PAGE_MODULES[page][locale].content, `${page}/${locale}`)
            assert.equal(result.contentLocale, locale)
            assert.equal(result.fallback, false)
            assert.equal(result.legalNotice, false)
        }
        assert.notDeepEqual(PAGE_MODULES[page].en.content, PAGE_MODULES[page].de.content, `${page}: two languages`)
    }
})

test("every page and every registered locale (and the test-only zz): a text always, English where the locale has none", () => {
    const check = (locale: string) => {
        for (const page of PAGE_IDS) {
            const result = getPageContent(page, locale)
            assert.ok(result.content, `${page}/${locale}`)
            const own = (PAGE_MODULES[page] as Record<string, PageModule<unknown> | undefined>)[locale]
            const usable = own !== undefined && (!isLegalPage(page) || locale === "en" || locale === "de" || Boolean(own.review?.reviewedBy))
            if (localeInfo(locale).status === "pseudo" && locale === localeInfo(locale).code && !isLegalPage(page)) {
                // W4: the pseudo locale shows a non-legal page as the transformed English text (tests/pseudoLocale.test.ts)
                assert.equal(result.contentLocale, locale)
                assert.equal(result.fallback, false)
                assert.equal(result.legalNotice, false)
                assert.notEqual(result.content, PAGE_MODULES[page].en.content)
            } else if (usable) {
                assert.equal(result.contentLocale, locale)
                assert.equal(result.fallback, false)
            } else {
                assert.equal(result.contentLocale, LEGAL_FALLBACK[page], `${page}/${locale}: falls back to ${LEGAL_FALLBACK[page]}`)
                assert.equal(result.content, PAGE_MODULES[page].en.content)
                assert.equal(result.fallback, true)
                // the notice only on the legal pages; news chrome and support just fall back
                assert.equal(result.legalNotice, isLegalPage(page), `${page}/${locale}: notice`)
            }
            if (isLegalPage(page)) assert.ok(["en", "de"].includes(result.contentLocale) || Boolean(own?.review?.reviewedBy), `${page}/${locale}: no unreviewed legal text`)
        }
    }
    for (const locale of ALL_LOCALES) check(locale)
    withTestLocale("zz", "preview", () => check("zz"))
    // unknown and odd codes never throw
    for (const locale of ["xx", "", "  ", "DE", "fr-CA"]) for (const page of PAGE_IDS) assert.ok(getPageContent(page, locale).content)
    assert.equal(getPageContent("privacy", "fr").legalNotice, true)
    assert.equal(getPageContent("support", "fr").legalNotice, false)
    // v0.23: every translated language has its own support and news texts; a registered language without them (the test-only zz) shows English
    assert.equal(getPageContent("news", "es").contentLocale, "es")
    withTestLocale("zz", "preview", () => assert.equal(getPageContent("news", "zz").contentLocale, "en"))
})

test("a legal page never uses a further language's module without a review; with one it does", () => {
    const fake = <T,>(content: T, review?: { reviewedBy: string; reviewedOn: string }): PageModule<T> => (review ? { content, review } : { content })
    const unreviewed = { ...PAGE_MODULES, privacy: { ...PAGE_MODULES.privacy, fr: fake({ ...PAGE_MODULES.privacy.en.content, title: "Politique" }) } }
    const result = getPageContent("privacy", "fr", unreviewed)
    assert.equal(result.contentLocale, "en")
    assert.equal(result.fallback, true)
    assert.equal(result.legalNotice, true)
    const blank = { ...PAGE_MODULES, privacy: { ...PAGE_MODULES.privacy, fr: fake(PAGE_MODULES.privacy.en.content, { reviewedBy: "  ", reviewedOn: "2027-01-01" }) } }
    assert.equal(getPageContent("privacy", "fr", blank).contentLocale, "en")
    const reviewed = { ...PAGE_MODULES, privacy: { ...PAGE_MODULES.privacy, fr: fake({ ...PAGE_MODULES.privacy.en.content, title: "Politique" }, { reviewedBy: "Legal review", reviewedOn: "2027-01-01" }) } }
    const ok = getPageContent("privacy", "fr", reviewed)
    assert.equal(ok.contentLocale, "fr")
    assert.equal(ok.content.title, "Politique")
    assert.equal(ok.fallback, false)
    assert.equal(ok.legalNotice, false)
    // a non-legal page needs no review
    const support = { ...PAGE_MODULES, support: { ...PAGE_MODULES.support, fr: fake({ ...PAGE_MODULES.support.en.content, title: "Soutenir" }) } }
    assert.equal(getPageContent("support", "fr", support).content.title, "Soutenir")
})

test("the legal pages' folders: a module for a language other than en and de exists only with reviewedBy", () => {
    assert.deepEqual([...LEGAL_PAGES], ["privacy", "impressum", "accessibility"])
    for (const page of LEGAL_PAGES) {
        for (const file of fs.readdirSync(path.join(CONTENT_DIR, page))) {
            if (["en.ts", "de.ts", "types.ts"].includes(file)) continue
            const source = fs.readFileSync(path.join(CONTENT_DIR, page, file), "utf8")
            assert.match(source, /export const review\b[\s\S]*?reviewedBy:\s*"[^"\s][^"]*"/, `src/content/${page}/${file}: a legal text needs review.reviewedBy`)
        }
        for (const [locale, module] of Object.entries(PAGE_MODULES[page])) {
            if (locale === "en" || locale === "de") continue
            assert.ok(module?.review?.reviewedBy?.trim(), `${page}/${locale}: registered without a review`)
        }
    }
    // the live locales' legal flag in the registry agrees: only en and de have reviewed legal pages
    for (const [code, info] of Object.entries(LOCALE_REGISTRY)) {
        if (info.legal) assert.ok(code === "en" || code === "de" || LEGAL_PAGES.every((page) => (PAGE_MODULES[page] as Record<string, PageModule<unknown> | undefined>)[code]?.review), `${code}: legal true without reviewed modules`)
    }
})

test("the legal notice is a hand-edited key in both base files (en, de), with the decision's wording", () => {
    const en = flattenMessages(readMessages("en"))
    const de = flattenMessages(readMessages("de"))
    assert.equal(en["common.legalFallbackNotice"], "This page exists in English and German only; the German version is binding.")
    assert.equal(de["common.legalFallbackNotice"], "Diese Seite gibt es nur auf Deutsch und Englisch; die deutsche Fassung ist maßgeblich.")
    const component = fs.readFileSync(path.resolve(process.cwd(), "src", "components", "content", "LegalFallbackNotice.tsx"), "utf8")
    assert.match(component, /t\("legalFallbackNotice"\)/)
    assert.match(component, /href=\{`\/\$\{code\}\/\$\{page\}`\}/)
    assert.match(component, /if \(!fallback\) return children/)
    for (const page of PAGE_IDS) {
        const screen = fs.readFileSync(path.resolve(process.cwd(), "src", "app", "_screens", `${page}-page.tsx`), "utf8")
        assert.match(screen, new RegExp(`getPageContent\\("${page}", locale\\)`), `${page}: looks its texts up`)
        assert.match(screen, /<ContentFallbackFrame /, `${page}: the frame`)
        assert.doesNotMatch(screen, /Localized</, `${page}: no inline texts`)
    }
})

test("the wishlist: overlays for fr, es, it, pt-BR and el; an overlay falls back to English per entry and field, never overwrites en or de", () => {
    assert.deepEqual(Object.keys(FEATURE_REQUEST_OVERLAYS).sort(), ["ar", "el", "es", "fa", "fr", "he", "hu", "it", "ja", "pl", "pt-BR", "tr", "zh-CN"])
    for (const entry of FEATURE_REQUESTS) {
        const codes = Object.keys(entry.title)
        assert.ok(codes.includes("en") && codes.includes("de"), entry.id)
        assert.ok(codes.every((code) => code === "en" || code === "de" || code in FEATURE_REQUEST_OVERLAYS), entry.id)
    }

    const entries: FeatureRequestEntry[] = JSON.parse(JSON.stringify(FEATURE_REQUESTS))
    const areas: FeatureRequestAreaInfo[] = JSON.parse(JSON.stringify(FEATURE_REQUEST_AREAS))
    const [first, second] = entries
    // v0.29: no wish of the list is "not planned" any more; the copy gets a reason of its own
    const withReason = entries.find((entry) => entry.reason) ?? Object.assign(entries[2], { reason: { en: "A reason.", de: "Ein Grund." } })
    const withNote = entries.find((entry) => entry.buildNote && entry.id !== first.id && entry.id !== withReason.id)
    assert.ok(withNote)
    applyFeatureRequestOverlays({
        "fr-XA": {
            entries: {
                [first.id]: { title: "Titre", description: "" },
                [withReason.id]: { reason: "Raison" },
                [withNote.id]: { buildNote: "Réalisé" },
                "no-such-wish": { title: "ignored" }
            },
            areas: { memory: { label: "Mémoire" } }
        },
        de: { entries: { [first.id]: { title: "überschrieben" } } }
    }, entries, areas)
    assert.equal(pickText(first.title, "fr-XA"), "Titre")
    assert.equal(pickText(first.description, "fr-XA"), FEATURE_REQUESTS[0].description.en, "an empty text keeps English")
    assert.equal(pickText(second.title, "fr-XA"), second.title.en, "an entry without overlay keeps English")
    assert.equal(pickText(withReason.reason!, "fr-XA"), "Raison")
    assert.equal(pickText(withReason.title, "fr-XA"), withReason.title.en)
    assert.equal(pickText(withNote.buildNote!, "fr-XA"), "Réalisé", "the build note is a field of its own")
    assert.equal(pickText(withNote.description, "fr-XA"), withNote.description.en)
    assert.equal(first.title.de, FEATURE_REQUESTS[0].title.de, "de is never overwritten")
    assert.equal(pickText(areas.find((area) => area.id === "memory")!.label, "fr-XA"), "Mémoire")
    assert.equal(pickText(areas.find((area) => area.id === "language")!.label, "fr-XA"), "Language")
    assert.equal(pickText(first.title, "zz"), first.title.en, "a language without an overlay shows English")
    // the language a text really shows in (for a lang attribute where it differs from the page)
    assert.equal(featureRequestTextLocale(first.title, "fr-XA"), "fr-XA")
    assert.equal(featureRequestTextLocale(first.description, "fr-XA"), "en", "an empty overlay text shows English")
    assert.equal(featureRequestTextLocale(second.title, "fr-XA"), "en")
    for (const entry of FEATURE_REQUESTS) for (const locale of ["en", "de"] as const) assert.equal(featureRequestTextLocale(entry.title, locale), locale, entry.id)
    // the shared list itself is untouched by the copies
    assert.equal(Object.prototype.hasOwnProperty.call(FEATURE_REQUESTS[0].title, "fr-XA"), false)
})
