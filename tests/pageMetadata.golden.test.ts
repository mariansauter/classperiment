import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildAlternates } from "../src/lib/seo"
import { readMessages } from "./helpers/messages"

// v0.22.0 (Batch 7, module E): the rendered <title> and <meta name=
// "description"> of every [locale] page in en and de, as the seed 0f862e0
// served them (tests/fixtures/server-golden/pageMetadata.golden.json, curl
// over a production build). The 14 title/description ternaries moved to the
// hand keys meta.pages.<page>.{title,description}; this test proves the keys
// carry the identical texts. The alternate links are deviation (a): the
// fixture keeps the seed's links, the expected set is pinned below.

interface PageCapture {
    status: number
    title: string | null
    description: string | null
    seedLinks: string[]
    og: string[]
}

const golden = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests/fixtures/server-golden/pageMetadata.golden.json"), "utf8")) as { pages: Record<string, PageCapture> }
const SUFFIX = " | Classperiment"

type Tree = Record<string, unknown>
function message(locale: string, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Tree)[part] : undefined), readMessages(locale))
    assert.equal(typeof value, "string", `${locale}: ${key}`)
    return value as string
}

// where each page's texts come from (title key, description key or null = the layout's meta.description)
const SOURCES: Record<string, [string, string | null]> = {
    // v0.27: the start page says what Classperiment is (owner decision of 2026-11-15);
    // its pair in the fixture (/en, /de) was replaced with the new texts
    "": ["pages.landing.metaTitle", "pages.landing.metaDescription"],
    "/try": ["pages.try.catalog.metaTitle", "pages.try.catalog.subtitle"],
    "/rankings": ["meta.pages.rankings.title", "meta.pages.rankings.description"],
    "/rankings/compare": ["meta.pages.rankingsCompare.title", "meta.pages.rankingsCompare.description"],
    "/privacy": ["meta.pages.privacy.title", "meta.pages.privacy.description"],
    "/impressum": ["meta.pages.impressum.title", "meta.pages.impressum.description"],
    "/accessibility": ["meta.pages.accessibility.title", "meta.pages.accessibility.description"],
    "/support": ["meta.pages.support.title", "meta.pages.support.description"],
    "/news": ["meta.pages.news.title", "meta.pages.news.description"],
    "/requests": ["pages.requests.metaTitle", "pages.requests.metaDescription"],
    "/teach": ["pages.teach.metaTitle", "pages.teach.metaDescription"],
    "/tutorials": ["pages.tutorials.metaTitle", "pages.tutorials.metaDescription"],
    "/consent": ["pages.consent.eyebrow", null],
    "/instructions": ["pages.instructions.eyebrow", null],
    "/instructor": ["pages.instructor.hero.title", null],
    "/result": ["pages.result.eyebrow", null],
    "/task": ["pages.task.header.eyebrow", null]
}

test("page metadata golden: every captured page's title and description equal the texts the page reads now", () => {
    let checked = 0
    for (const locale of ["en", "de"]) {
        for (const [pagePath, [titleKey, descriptionKey]] of Object.entries(SOURCES)) {
            const captured = golden.pages[`/${locale}${pagePath}`]
            assert.ok(captured, `${locale}${pagePath}`)
            assert.equal(captured.status, 200)
            assert.equal(captured.title, message(locale, titleKey) + SUFFIX, `${locale}${pagePath} title`)
            assert.equal(captured.description, message(locale, descriptionKey ?? "meta.description"), `${locale}${pagePath} description`)
            checked += 1
        }
        // the two pages whose title is not a single key
        assert.equal(golden.pages[`/${locale}/try/stroop_short`].title, message(locale, "tasks.meta.stroop_short.displayName") + SUFFIX)
        assert.equal(golden.pages[`/${locale}/instructor/session/ABCD12`].title, `${message(locale, "pages.instructorSession.header.badge")} ABCD12${SUFFIX}`)
    }
    assert.equal(checked, 34)
})

test("page metadata golden: the meta.pages hand keys exist in en and de with the same pages", () => {
    const en = readMessages("en").meta as Tree
    const de = readMessages("de").meta as Tree
    assert.deepEqual(Object.keys(en), ["appName", "description", "pages"])
    assert.deepEqual(Object.keys(de), Object.keys(en))
    assert.deepEqual(Object.keys(en.pages as Tree), ["accessibility", "impressum", "news", "privacy", "rankings", "rankingsCompare", "support"])
    assert.deepEqual(Object.keys(de.pages as Tree), Object.keys(en.pages as Tree))
})

test("page metadata golden: no [locale] page builds a title or description with a German/English ternary", () => {
    const root = path.resolve(process.cwd(), "src/app/[locale]")
    const files: string[] = []
    const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name)
            if (entry.isDirectory()) walk(full)
            else if (entry.name === "page.tsx") files.push(full)
        }
    }
    walk(root)
    // 21 since v0.25.0: the codebook pages (/codebook, /codebook/<task>)
    assert.equal(files.length, 21)
    for (const file of files) {
        const source = fs.readFileSync(file, "utf8")
        const metadata = source.slice(source.indexOf("generateMetadata"), source.indexOf("export default"))
        assert.doesNotMatch(metadata, /locale === "de"|locale === "en"/, path.relative(process.cwd(), file))
        if (source.includes("generateMetadata")) assert.match(metadata, /resolveAppLocale\(/, path.relative(process.cwd(), file))
    }
})

test("page metadata golden: the OpenGraph tags of teach and tutorials are unchanged, and the alternates are the new absolute set (deviation (a))", () => {
    for (const locale of ["en", "de"]) {
        for (const page of ["/teach", "/tutorials"]) {
            const og = golden.pages[`/${locale}${page}`].og
            assert.ok(og.some((tag) => tag.includes(`media/classperiment-${page === "/teach" ? "promo" : "tutorial"}-${locale}.jpg`)), `${locale}${page}`)
        }
        // the seed: absolute on teach, tutorials and news, RELATIVE on requests (ignored by search engines), none elsewhere
        assert.deepEqual(golden.pages[`/${locale}/requests`].seedLinks, ['<link rel="alternate" hrefLang="de" href="/de/requests"/>', '<link rel="alternate" hrefLang="en" href="/en/requests"/>'])
        assert.deepEqual(golden.pages[`/${locale}/privacy`].seedLinks, [])
        // since v0.22.0; since v0.23 with the four further live locales, since v1.1.0 with pl and ja, since v1.2.0 with tr, since v1.3.0 with hu
        assert.deepEqual(buildAlternates("/requests", locale), {
            canonical: `https://classperiment.com/${locale}/requests`,
            languages: {
                en: "https://classperiment.com/en/requests",
                de: "https://classperiment.com/de/requests",
                fr: "https://classperiment.com/fr/requests",
                es: "https://classperiment.com/es/requests",
                "pt-BR": "https://classperiment.com/pt-BR/requests",
                it: "https://classperiment.com/it/requests",
                pl: "https://classperiment.com/pl/requests",
                tr: "https://classperiment.com/tr/requests",
                ja: "https://classperiment.com/ja/requests",
                hu: "https://classperiment.com/hu/requests",
                "x-default": "https://classperiment.com/en/requests"
            }
        })
    }
})
