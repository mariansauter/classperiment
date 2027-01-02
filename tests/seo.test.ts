import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { mediaLocale } from "../src/lib/locale/content"
import { mediaUrl } from "../src/lib/media"
import { PUBLIC_PAGE_PATHS, META_DESCRIPTION_LIMIT, ROBOTS_DISALLOW, SITE_ORIGIN, SITEMAP_PAGE_PATHS, SITEMAP_URL, absoluteUrl, buildAlternates, localizedPath, pageAlternates, sitemapEntries, taskMetaDescription } from "../src/lib/seo"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { tutorialMediaUrl } from "../src/lib/tutorials"

// v0.22.0 (Batch 7, module E; DECISIONS-B7 §6, deviation (a)): canonical,
// absolute hreflang with x-default, one metadataBase, sitemap and robots.

function read(rel: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8")
}

// the source without its comment lines
function code(rel: string): string {
    return read(rel).split(/\r?\n/).filter((line) => !line.trim().startsWith("//")).join("\n")
}

test("seo: one origin, absolute URLs", () => {
    assert.equal(SITE_ORIGIN, "https://classperiment.com")
    assert.equal(absoluteUrl("/en/news"), "https://classperiment.com/en/news")
    assert.equal(absoluteUrl("de"), "https://classperiment.com/de")
    assert.equal(localizedPath("", "de"), "/de")
    assert.equal(localizedPath("/", "en"), "/en")
    assert.equal(localizedPath("/rankings/compare", "de"), "/de/rankings/compare")
    assert.equal(localizedPath("news", "en"), "/en/news")
})

// v0.23: the live locales (owner decision of 2026-11-13; v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu);
// hreflang uses the registry's BCP-47 tag, which equals the code for all ten
const LIVE = ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]
const languagesOf = (path: string, search = "") => ({
    ...Object.fromEntries(LIVE.map((code) => [code, `https://classperiment.com/${code}${path}${search}`])),
    "x-default": `https://classperiment.com/en${path}${search}`
})

test("seo: alternates name the page's own canonical URL and the live locales plus x-default, never a preview locale", () => {
    assert.deepEqual(buildAlternates("/news", "de"), { canonical: "https://classperiment.com/de/news", languages: languagesOf("/news") })
    assert.deepEqual(buildAlternates("", "en"), { canonical: "https://classperiment.com/en", languages: languagesOf("") })
    // a live but unverified language is a language version like en and de (indexed, in hreflang)
    assert.deepEqual(buildAlternates("/teach", "fr"), { canonical: "https://classperiment.com/fr/teach", languages: languagesOf("/teach") })
    assert.deepEqual(Object.keys(buildAlternates("/teach", "pt-BR").languages), [...LIVE, "x-default"])
    const preview = buildAlternates("/teach", "fr-XA")
    assert.equal(preview.canonical, "https://classperiment.com/fr-XA/teach", "a preview page names itself (and carries noindex)")
    assert.deepEqual(Object.keys(preview.languages), [...LIVE, "x-default"])
    for (const url of Object.values(preview.languages)) assert.doesNotMatch(url, /\/fr-XA(\/|$)/)
    // a query that selects the page's content stays on every link
    assert.deepEqual(buildAlternates("/rankings", "de", "?task=flanker"), {
        canonical: "https://classperiment.com/de/rankings?task=flanker",
        languages: languagesOf("/rankings", "?task=flanker")
    })
})

test("seo: a page requested under a segment this build does not route (the layout's 404) names no alternates", () => {
    assert.deepEqual(pageAlternates("/privacy", "de"), buildAlternates("/privacy", "de"))
    assert.deepEqual(pageAlternates("", "en"), buildAlternates("", "en"))
    for (const code of ["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"]) assert.deepEqual(pageAlternates("/privacy", code), buildAlternates("/privacy", code), code)
    for (const segment of ["fr-XA", "el", "pt", "support", "DE", "xx", ""]) assert.equal(pageAlternates("/privacy", segment), undefined, segment)
})

test("seo: the sitemap lists every public page in the ten live locales with its hreflang set, nothing else", () => {
    const entries = sitemapEntries()
    assert.deepEqual([...SITEMAP_PAGE_PATHS], PUBLIC_PAGE_PATHS.filter((path) => path !== "/rankings/compare"))
    assert.equal(entries.length, SITEMAP_PAGE_PATHS.length * LIVE.length)
    for (const entry of entries) {
        assert.match(entry.url, /^https:\/\/classperiment\.com\/(en|de|fr|es|pt-BR|it|pl|tr|ja|hu)(\/|$)/)
        assert.deepEqual(Object.keys(entry.alternates.languages), [...LIVE, "x-default"])
    }
    assert.ok(!entries.some((entry) => entry.url.includes("/fr-XA")), "never the pseudo locale")
    assert.deepEqual(entries.filter((entry) => entry.url.endsWith("/news")).map((entry) => entry.url), LIVE.map((code) => `https://classperiment.com/${code}/news`))
    assert.ok(entries.some((entry) => entry.url === "https://classperiment.com/de/rankings"))
    assert.ok(!entries.some((entry) => entry.url.includes("/rankings/compare")), "the comparison page without a pair only asks for two")
    for (const path of PUBLIC_PAGE_PATHS) assert.doesNotMatch(path, /task|result|consent|instructions|instructor/, "no session-bound page")
    const sitemap = code("src/app/sitemap.ts")
    assert.match(sitemap, /Object\.keys\(taskDefinitions\)\.map\(\(taskId\) => `\/try\/\$\{taskId\}`\)/, "every task's try page")
    assert.doesNotMatch(sitemap, /lastModified/, "deterministic file")
})

// robots.txt matching as Google and Bing do it: a rule is a prefix of the
// path; "*" matches any characters (also "/"); a trailing "$" anchors the end
function robotsRuleMatches(rule: string, urlPath: string): boolean {
    const anchored = rule.endsWith("$")
    const body = (anchored ? rule.slice(0, -1) : rule).split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")
    return new RegExp(`^${body}${anchored ? "$" : ""}`).test(urlPath)
}

test("seo: robots.txt allows everything public and names the sitemap", () => {
    assert.deepEqual([...ROBOTS_DISALLOW], [
        "/api/",
        "/admin",
        "/en/task",
        "/en/result",
        "/en/instructor/session/",
        "/en/consent",
        "/en/instructions",
        "/de/task",
        "/de/result",
        "/de/instructor/session/",
        "/de/consent",
        "/de/instructions",
        // v0.23: the further live locales get the same rules (v1.1.0: pl and ja, v1.2.0: tr, v1.3.0: hu too)
        ...["fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"].flatMap((locale) => [`/${locale}/task`, `/${locale}/result`, `/${locale}/instructor/session/`, `/${locale}/consent`, `/${locale}/instructions`])
    ])
    // the matcher itself
    assert.ok(robotsRuleMatches("/*/task", "/en/try/task_switching"), "why a wildcard segment was wrong")
    assert.ok(robotsRuleMatches("/en/task", "/en/task?session=X"))
    assert.ok(!robotsRuleMatches("/en/task", "/en/try/task_switching"))
    // no URL of the sitemap is blocked, every session-bound page is
    const sitemapPaths = sitemapEntries([...SITEMAP_PAGE_PATHS, ...Object.keys(taskDefinitions).map((taskId) => `/try/${taskId}`)])
        .map((entry) => entry.url.slice(SITE_ORIGIN.length))
    assert.ok(sitemapPaths.includes("/en/try/task_switching"))
    for (const urlPath of sitemapPaths) {
        for (const rule of ROBOTS_DISALLOW) assert.ok(!robotsRuleMatches(rule, urlPath), `${urlPath} blocked by ${rule}`)
    }
    for (const locale of LIVE) {
        for (const urlPath of [`/${locale}/task`, `/${locale}/task?session=ABCD12`, `/${locale}/result`, `/${locale}/instructor/session/ABCD12`, `/${locale}/consent?session=ABCD12`, `/${locale}/instructions`]) {
            assert.ok(ROBOTS_DISALLOW.some((rule) => robotsRuleMatches(rule, urlPath)), urlPath)
        }
    }
    assert.equal(SITEMAP_URL, "https://classperiment.com/sitemap.xml")
    const robots = read("src/app/robots.ts")
    assert.match(robots, /rules: \{ userAgent: "\*", allow: "\/", disallow: \[\.\.\.ROBOTS_DISALLOW\] \}/)
    assert.match(robots, /sitemap: SITEMAP_URL/)
})

test("seo: every task's try page has a description of its own, built from the library texts of the language", () => {
    for (const locale of ["en", "de"]) {
        const tasks = JSON.parse(read(`messages/${locale}.json`).replace(/^\ufeff/, "")).tasks as { meta: Record<string, { displayName: string; description: string }>; library: Record<string, { studentAction: string; principle: string }> }
        const seen = new Map<string, string>()
        for (const taskId of Object.keys(taskDefinitions)) {
            const description = taskMetaDescription({ displayName: tasks.meta[taskId].displayName, short: tasks.meta[taskId].description, studentAction: tasks.library[taskId].studentAction, principle: tasks.library[taskId].principle })
            assert.ok(description.length >= 25 && description.length <= META_DESCRIPTION_LIMIT, `${locale}/${taskId}: ${description.length} characters`)
            assert.ok(!seen.has(description), `${locale}/${taskId}: the same description as ${seen.get(description)}`)
            seen.set(description, taskId)
        }
    }
    // whole sentences only; a first sentence that does not fit gives the name and the catalogue line
    assert.equal(taskMetaDescription({ displayName: "N", short: "S", studentAction: "One. Two is far too long for the limit.", principle: "P." }, 10), "One.")
    assert.equal(taskMetaDescription({ displayName: "N", short: "S", studentAction: "One.", principle: "Two." }, 10), "One. Two.")
    assert.equal(taskMetaDescription({ displayName: "Name", short: "Line", studentAction: "A first sentence that does not fit.", principle: "" }, 12), "Name: Line")
    assert.equal(taskMetaDescription({ displayName: "Name", short: "", studentAction: "", principle: "" }), "Name")
    const page = read("src/app/[locale]/try/[taskId]/page.tsx")
    assert.match(page, /const description = taskMetaDescription\(\{/)
    assert.match(page, /studentAction: text\(`tasks\.library\.\$\{taskId\}\.studentAction`\)/)
})

test("seo: the locale layout sets metadataBase once and noindex for a locale that is not live", () => {
    const layout = read("src/app/[locale]/layout.tsx")
    assert.match(layout, /metadataBase: new URL\(SITE_ORIGIN\)/)
    assert.match(layout, /\.\.\.\(isLiveLocale\(locale\) \? \{\} : \{ robots: \{ index: false, follow: false \} \}\)/)
    // no page sets its own origin any more
    for (const page of ["news", "teach", "tutorials", "requests"]) assert.doesNotMatch(code(`src/app/[locale]/${page}/page.tsx`), /metadataBase|https:\/\/classperiment\.com|languages: \{/, page)
})

const PUBLIC_PAGES: Record<string, string> = {
    "src/app/[locale]/page.tsx": '""',
    "src/app/[locale]/try/page.tsx": '"/try"',
    "src/app/[locale]/try/[taskId]/page.tsx": "`/try/${taskId}`",
    "src/app/[locale]/rankings/page.tsx": '"/rankings"',
    "src/app/[locale]/rankings/compare/page.tsx": '"/rankings/compare"',
    "src/app/[locale]/privacy/page.tsx": '"/privacy"',
    "src/app/[locale]/impressum/page.tsx": '"/impressum"',
    "src/app/[locale]/accessibility/page.tsx": '"/accessibility"',
    "src/app/[locale]/support/page.tsx": '"/support"',
    "src/app/[locale]/news/page.tsx": '"/news"',
    "src/app/[locale]/requests/page.tsx": '"/requests"',
    "src/app/[locale]/teach/page.tsx": '"/teach"',
    "src/app/[locale]/tutorials/page.tsx": '"/tutorials"',
    // v0.25.0: the codebook of the class CSV and its per-task pages
    "src/app/[locale]/codebook/page.tsx": '"/codebook"',
    "src/app/[locale]/codebook/[task]/page.tsx": "`/codebook/${task}`"
}

test("seo: every public [locale] page builds its alternates from its path; the session-bound pages do not", () => {
    for (const [file, pathLiteral] of Object.entries(PUBLIC_PAGES)) {
        const source = read(file)
        assert.ok(source.includes(`pageAlternates(${pathLiteral}, segment`) || source.includes(`pageAlternates(${pathLiteral}, requestedLocale)`), file)
        assert.match(source, /import \{ (?:\w+, )*pageAlternates(?:, \w+)* \} from "@\/lib\/seo"/, file)
    }
    for (const page of ["consent", "instructions", "instructor", "instructor/session/[code]", "result", "task"]) {
        assert.doesNotMatch(read(`src/app/[locale]/${page}/page.tsx`), /buildAlternates|pageAlternates|alternates/, page)
    }
    // the two pages whose content a query selects keep it on their links
    // v0.29 (owner decision 4 of 2026-11-17): /rankings without a task shows
    // the task with the most entries, which changes over time; so /rankings
    // is its own canonical page and every list named by ?task= keeps its own
    assert.match(read("src/app/[locale]/rankings/page.tsx"), /pageAlternates\("\/rankings", segment, task === null \? "" : `\?task=\$\{encodeURIComponent\(task\)\}`\)/)
    assert.match(read("src/app/[locale]/rankings/compare/page.tsx"), /pageAlternates\("\/rankings\/compare", segment, pair\.length === 2 \? `\?a=\$\{pair\[0\]\}&b=\$\{pair\[1\]\}` : ""\)/)
})

test("media: a locale without tutorial recordings gets the English files, also on the OpenGraph images; the promo has its own languages", () => {
    assert.equal(mediaLocale("en"), "en")
    assert.equal(mediaLocale("de"), "de")
    assert.equal(mediaLocale("fr"), "en")
    assert.equal(mediaLocale("fr-XA"), "en")
    assert.equal(tutorialMediaUrl("ablauf", "fr", "jpg"), "/media/classperiment-tutorial-en.jpg")
    assert.equal(tutorialMediaUrl("daten", "de", "mp4"), "/media/classperiment-tutorial-daten-de.mp4")
    const teach = read("src/app/[locale]/teach/page.tsx")
    // v0.27: the address helper is shared with the start page
    assert.equal(mediaUrl("tutorial", "fr", "mp4"), "/media/classperiment-tutorial-en.mp4")
    assert.equal(mediaUrl("promo", "fr", "jpg"), "/media/classperiment-promo-fr.jpg")
    assert.equal(mediaUrl("promo", "fr-XA", "jpg"), "/media/classperiment-promo-en.jpg")
    assert.match(teach, /import \{ mediaUrl, promoLocale \} from "@\/lib\/media"/)
    assert.match(teach, /images: \[mediaUrl\("promo", locale, "jpg"\)\]/)
    assert.match(read("src/app/[locale]/tutorials/page.tsx"), /images: \[tutorialMediaUrl\("ablauf", locale, "jpg"\)\]/)
    // the player reports the recording's language, a plain string since v0.22.0
    const player = read("src/components/teach/VideoPlayer.tsx")
    assert.match(player, /\n    lang: string\r?\n/)
    assert.match(player, /track\(ANALYTICS_EVENTS\.videoPlay, \{ video: videoId, lang \}\)/)
    for (const page of ["teach", "tutorials"]) assert.match(read(`src/app/[locale]/${page}/page.tsx`), /lang=\{mediaLocale\(locale\)\}/, page)
})
