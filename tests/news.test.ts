import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { ANALYTICS_EVENTS } from "../src/lib/analytics"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import {
    NEWS_CARD_STORAGE_KEY,
    NEWS_CONTACT_EMAIL,
    NEWS_ENTRIES,
    NEWS_OVERLAYS,
    NEWS_PAGE_PATH,
    SEMESTER_UPDATE_SUBJECT,
    applyNewsOverlays,
    buildNewsFeed,
    builtWishesFor,
    compareVersions,
    formatNewsDate,
    newsEntryText,
    newsFeedPath,
    newsPagePath,
    newsTextLocale,
    parseVersion,
    semesterUpdateMailto,
    type NewsEntry
} from "../src/lib/news"
import { SITE_ORIGIN } from "../src/lib/seo"
import { pickText, type Localized } from "../src/lib/locale/content"
import { LOCALE_REGISTRY, type AppLocale, type LocaleInfo } from "../src/lib/locale/registry"
import { BASE_LOCALES } from "./helpers/messages"

// v0.21.1: the news page (/news), its Atom feed, the dashboard's news card
// and the what's-new link. The page's one ask is the "Semester update" by
// ordinary mail: the texts never say "newsletter", nothing is stored.

// the live locales (v0.22.0: from the shared test helper)
const LOCALES = BASE_LOCALES

type Messages = Record<string, unknown>

function readMessages(locale: (typeof LOCALES)[number]): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function message(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    assert.equal(typeof value, "string", `missing message ${key}`)
    assert.ok((value as string).trim().length > 0, `empty message ${key}`)
    return value as string
}

function read(rel: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8")
}

const CARD_KEYS = ["title", "bodyCreated", "bodyEnded", "link", "dismiss"] as const

function entryTexts(entry: NewsEntry, locale: (typeof LOCALES)[number]): string[] {
    return [entry.title[locale], entry.summary[locale], ...(entry.items ?? []).map((item) => item[locale])]
}

test("news: entries are unique, dated, versioned and strictly newest first", () => {
    assert.ok(NEWS_ENTRIES.length >= 5)
    const ids = new Set<string>()
    let previous: string | null = null
    for (const entry of NEWS_ENTRIES) {
        assert.match(entry.id, /^\d{4}-\d\d-\d\d-[a-z0-9-]+$/, entry.id)
        assert.ok(!ids.has(entry.id), `duplicate id ${entry.id}`)
        ids.add(entry.id)
        assert.match(entry.date, /^\d{4}-\d\d-\d\d$/, `${entry.id} date`)
        assert.ok(!Number.isNaN(Date.parse(`${entry.date}T00:00:00Z`)), `${entry.id} date parses`)
        assert.ok(entry.id.startsWith(entry.date), `${entry.id} starts with its date`)
        if (previous !== null) assert.ok(entry.date < previous, `${entry.id} comes after ${previous}: one entry per deployment day, newest first`)
        previous = entry.date
        assert.ok(parseVersion(entry.version), `${entry.id} version ${entry.version}`)
        for (const locale of LOCALES) {
            for (const text of entryTexts(entry, locale)) assert.ok(text.trim().length > 0, `${entry.id} ${locale}: empty text`)
        }
    }
})

test("news: versions compare numerically", () => {
    assert.ok(compareVersions("v0.20.10", "v0.20.9") > 0)
    assert.ok(compareVersions("v0.9.1", "v0.12.0") < 0)
    assert.equal(compareVersions("v0.18.15", "v0.18.15"), 0)
    assert.throws(() => compareVersions("0.1", "v0.1.0"))
    assert.equal(parseVersion("v1.2"), null)
    assert.deepEqual(parseVersion("v0.21.1"), [0, 21, 1])
})

test("news: the built ranges are ordered and disjoint, and every wish built inside them is listed under exactly one entry", () => {
    const ranges = NEWS_ENTRIES.flatMap((entry) => (entry.builtRange ? [{ id: entry.id, from: entry.builtRange[0], to: entry.builtRange[1] }] : []))
    assert.ok(ranges.length >= 3)
    for (const range of ranges) assert.ok(compareVersions(range.from, range.to) <= 0, `${range.id}: from after to`)
    for (let index = 1; index < ranges.length; index += 1) {
        assert.ok(compareVersions(ranges[index].to, ranges[index - 1].from) < 0, `ranges newest first and disjoint: ${ranges[index].id} vs ${ranges[index - 1].id}`)
    }
    const oldestFrom = ranges[ranges.length - 1].from
    const newestTo = ranges[0].to
    for (const wish of FEATURE_REQUESTS) {
        if (wish.status !== "built" || !wish.builtIn) continue
        if (compareVersions(wish.builtIn, oldestFrom) < 0 || compareVersions(wish.builtIn, newestTo) > 0) continue
        const owners = NEWS_ENTRIES.filter((entry) => builtWishesFor(entry, FEATURE_REQUESTS, "en").some((listed) => listed.id === wish.id))
        assert.equal(owners.length, 1, `${wish.id} (${wish.builtIn}) is listed under ${owners.map((owner) => owner.id).join(", ") || "no entry"}`)
    }
    const batch6 = NEWS_ENTRIES.find((entry) => entry.id === "2026-11-06-eight-tasks")
    assert.ok(batch6)
    const wishes = builtWishesFor(batch6, FEATURE_REQUESTS, "en")
    assert.ok(wishes.length >= 8, `the eight tasks of v0.20.0 to v0.20.8: ${wishes.length}`)
    for (let index = 1; index < wishes.length; index += 1) {
        assert.ok(compareVersions(wishes[index - 1].builtIn, wishes[index].builtIn) <= 0, "wishes by release")
    }
    assert.deepEqual(builtWishesFor({ ...batch6, builtRange: undefined }, FEATURE_REQUESTS, "en"), [])
})

test("news: the texts never say newsletter, carry no exclamation mark, and the German texts use typographic quotes", () => {
    const NEWSLETTER = /newsletter/i
    const texts: string[] = []
    for (const entry of NEWS_ENTRIES) for (const locale of LOCALES) texts.push(...entryTexts(entry, locale))
    for (const locale of LOCALES) {
        const messages = readMessages(locale)
        texts.push(message(messages, "common.footerNewsLink"), message(messages, "pages.instructor.whatsNew.allNews"))
        for (const key of CARD_KEYS) texts.push(message(messages, `pages.instructorSession.newsCard.${key}`))
    }
    for (const text of texts) {
        assert.doesNotMatch(text, NEWSLETTER, text)
        assert.doesNotMatch(text, /!/, text)
    }
    // the page frame's texts live in src/content/news/<locale>.ts since v0.22.0
    for (const source of ["src/app/_screens/news-page.tsx", "src/content/news/en.ts", "src/content/news/de.ts", "src/components/news/NewsCard.tsx", "src/components/news/NewsActions.tsx", "src/lib/news.ts"]) {
        assert.doesNotMatch(read(source).replace(/never say "newsletter"/, ""), NEWSLETTER, source)
    }
    for (const entry of NEWS_ENTRIES) {
        for (const text of entryTexts(entry, "de")) assert.doesNotMatch(text, /"/, `${entry.id}: straight quote in the German text`)
    }
})

test("news: the semester update is an ordinary mail to the contact address with the fixed subject, and nothing is stored", () => {
    const mailto = semesterUpdateMailto()
    assert.ok(mailto.startsWith(`mailto:${NEWS_CONTACT_EMAIL}?subject=`), mailto)
    assert.equal(decodeURIComponent(mailto.split("subject=")[1]), SEMESTER_UPDATE_SUBJECT)
    assert.equal(SEMESTER_UPDATE_SUBJECT, "Semester-Update")
    const requests = read("src/app/[locale]/requests/page.tsx")
    const contact = requests.match(/const CONTACT_EMAIL = "([^"]+)"/)
    assert.ok(contact, "the wishlist's contact constant")
    assert.equal(NEWS_CONTACT_EMAIL, contact[1], "the same contact as the wishlist")
    for (const source of ["src/app/_screens/news-page.tsx", "src/content/news/en.ts", "src/content/news/de.ts", "src/components/news/NewsActions.tsx"]) {
        assert.doesNotMatch(read(source), /<form|<input|fetch\(|localStorage|sessionStorage/, `${source} stores nothing`)
    }
})

test("news: the Atom feed lists every entry with escaped text, the page as alternate link and the newest date as updated", () => {
    for (const locale of LOCALES) {
        const feed = buildNewsFeed(locale)
        assert.ok(feed.startsWith('<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"'), feed.slice(0, 120))
        assert.equal((feed.match(/<entry>/g) ?? []).length, NEWS_ENTRIES.length)
        assert.equal(SITE_ORIGIN, "https://classperiment.com")
        assert.ok(feed.includes(`href="${SITE_ORIGIN}${newsPagePath(locale)}"`), "alternate link (absolute, the site origin of src/lib/seo.ts)")
        assert.ok(feed.includes(`href="${SITE_ORIGIN}${newsFeedPath(locale)}"`), "self link")
        assert.ok(feed.includes(`<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${locale}">`), "xml:lang of a live locale")
        assert.doesNotMatch(feed, /<entry xml:lang=/, "every entry is in the feed's language")
        assert.ok(feed.includes(`<updated>${NEWS_ENTRIES[0].date}T12:00:00Z</updated>`), "updated = newest entry")
        assert.doesNotMatch(feed.replace(/&(amp|lt|gt|quot|apos);/g, ""), /&/, "every ampersand escaped")
        for (const entry of NEWS_ENTRIES) assert.ok(feed.includes(`<id>tag:classperiment.com,${entry.date}:${entry.id}</id>`), entry.id)
    }
    const escaped = buildNewsFeed("en", [{
        id: "2026-01-01-escape",
        date: "2026-01-01",
        version: "v0.1.0",
        title: { en: "A & B <c>", de: "A & B <c>" },
        summary: { en: "\"q\" it's", de: "„q“" }
    }])
    assert.ok(escaped.includes("<title>A &amp; B &lt;c&gt;</title>"), escaped)
    assert.ok(escaped.includes("<summary type=\"text\">&quot;q&quot; it&apos;s</summary>"), escaped)
})

test("news: the entry text of the feed carries summary, items and the wishes", () => {
    const entry = NEWS_ENTRIES.find((candidate) => candidate.id === "2026-11-06-eight-tasks")
    assert.ok(entry)
    const text = newsEntryText(entry, "de")
    assert.ok(text.startsWith(entry.summary.de))
    assert.ok(text.includes("Gewünscht und gebaut:"))
    assert.ok(text.includes("SNARC"))
    const withItems = NEWS_ENTRIES.find((candidate) => (candidate.items ?? []).length > 0)
    assert.ok(withItems)
    assert.ok(newsEntryText(withItems, "en").includes(`– ${withItems.items![0].en}`))
})

test("news: dates read as calendar days in both languages", () => {
    assert.equal(formatNewsDate("2026-11-07", "en"), "7 November 2026")
    assert.equal(formatNewsDate("2026-11-07", "de"), "7. November 2026")
    assert.equal(formatNewsDate("2026-08-03", "en"), "3 August 2026")
})

test("news: routes, footer link, header menu, what's-new link, guide and the dashboard card are wired", () => {
    for (const file of ["src/app/[locale]/news/page.tsx", "src/app/[locale]/news/feed.xml/route.ts", "src/app/news/page.tsx"]) {
        assert.ok(fs.existsSync(path.resolve(process.cwd(), file)), file)
    }
    assert.equal(NEWS_PAGE_PATH, "news")
    assert.equal(newsFeedPath("de"), "/de/news/feed.xml")
    const layout = read("src/app/[locale]/layout.tsx")
    assert.match(layout, /import \{ NEWS_PAGE_PATH \} from "@\/lib\/news"/)
    const anchor = layout.match(/<a\s+href=\{`\/\$\{locale\}\/\$\{NEWS_PAGE_PATH\}`\}[\s\S]*?<\/a>/)
    assert.ok(anchor, "footer anchor with href={`/${locale}/${NEWS_PAGE_PATH}`}")
    assert.match(anchor[0], /\{t\("footerNewsLink"\)\}/)
    assert.doesNotMatch(anchor[0], /target="_blank"/)
    assert.ok(layout.indexOf("NEWS_PAGE_PATH}`}") < layout.indexOf("SUPPORT_PAGE_PATH}`}"), "news before support in the footer")
    const menu = read("src/components/brand/HeaderMenu.tsx")
    assert.match(menu, /\{ href: "\/news", label: t\("footerNewsLink"\), icon: Newspaper \}/)
    const create = read("src/app/_screens/instructor-page.tsx")
    assert.match(create, /\{t\("whatsNew\.allNews"\)\}/)
    assert.match(create, /href=\{newsPagePath\(locale\)\}/)
    const session = read("src/app/_screens/instructor/session/session-page.tsx")
    assert.match(session, /import \{ NewsCard \} from "@\/components\/news\/NewsCard"/)
    assert.match(
        session,
        /\{\(meta\.status === "created" \|\| meta\.status === "ended"\) && !showProjector && !isReadOnly && \(\s*<NewsCard placement=\{meta\.status === "ended" \? "ended" : "created"\} locale=\{locale\} \/>/,
        "the card only before the start and after the end, never under the projector overlay or on a read-only dashboard"
    )
    assert.doesNotMatch(read("src/app/_screens/instructor/session/projector-view.tsx"), /NewsCard/)
    assert.equal(NEWS_CARD_STORAGE_KEY, "classperiment.newsCard.dismissed")
    assert.match(read("docs/INSTRUCTOR-GUIDE.md"), /^## What's new, and the semester update$/m)
})

test("news: analytics events exist for both placements and for the page's two links, without payload", () => {
    assert.equal(ANALYTICS_EVENTS.newsCardCreatedOpen, "news_card_created_open")
    assert.equal(ANALYTICS_EVENTS.newsCardCreatedDismiss, "news_card_created_dismiss")
    assert.equal(ANALYTICS_EVENTS.newsCardEndedOpen, "news_card_ended_open")
    assert.equal(ANALYTICS_EVENTS.newsCardEndedDismiss, "news_card_ended_dismiss")
    assert.equal(ANALYTICS_EVENTS.newsUpdateMail, "news_update_mail")
    assert.equal(ANALYTICS_EVENTS.newsFeedOpen, "news_feed_open")
    const card = read("src/components/news/NewsCard.tsx")
    const actions = read("src/components/news/NewsActions.tsx")
    for (const call of [...card.matchAll(/track\(([^)]*)\)/g), ...actions.matchAll(/track\(([^)]*)\)/g)]) {
        assert.doesNotMatch(call[1], /,/, `payload-free event: track(${call[1]})`)
    }
})

// v0.22.0 (Batch 7, module E): the wishes under an entry are sorted by
// English title in every language; with a locale the titles compare in that
// language's collation. The full id lists below were captured from the seed
// 0f862e0 (whose builtWishesFor sorted without a locale, every entry with a
// range); en and de must give exactly these lists (deviation (e) pins today's
// order).
const WISH_ORDER_SEED: Record<string, string[]> = {
    "2026-11-06-eight-tasks": [
        "risky_lotteries", "snarc", "oddball", "inattentional_blindness", "multi_attribute_mouselab", "prior_entry",
        "response_priming", "change_blindness"
    ],
    "2026-10-31-five-tasks": [
        "rotation_error_by_angle", "proactive_retroactive_interference", "retrieval_induced_forgetting", "wason_selection", "psychological_refractory_period", "habituation_sensitisation"
    ],
    "2026-10-24-forty-tasks": [
        "temporal_discounting", "digit_span_two_per_length", "color_word_contingency", "serial_position", "semantic_priming_lexical_decision", "between_subjects",
        "framing_loss_aversion", "anchoring", "representativeness", "results_by_device", "laptop_large_view", "affective_priming",
        "metamemory_font_size", "color_continuous_report", "iat", "illusory_truth", "gabor_psychophysics", "affect_misattribution",
        "drm_false_memory", "sperling_partial_report", "transitive_reasoning", "assumed_similarity", "expected_value_paradoxes", "mere_exposure",
        "availability", "visual_masking", "line_bisection", "weather_prediction", "evaluative_conditioning", "schema_scene_memory",
        "endowment", "cancellation_task", "emotional_stroop", "emotional_attentional_blink", "valence_contingency", "classical_conditioning",
        "operant_conditioning", "approach_avoidance", "emotional_memory", "emotional_dot_probe", "emotional_visual_search", "iowa_gambling",
        "habituation_generalisation"
    ],
    "2026-10-06-wish-list": [
        "redundant_target"
    ]
}

test("news: the wishes of every entry keep today's order in en and de (locale-aware collation, deviation (e))", () => {
    const withRange = NEWS_ENTRIES.filter((entry) => entry.builtRange)
    assert.deepEqual(withRange.map((entry) => entry.id), Object.keys(WISH_ORDER_SEED), "every entry with a range is pinned")
    for (const entry of withRange) {
        const seed = WISH_ORDER_SEED[entry.id]
        for (const locale of LOCALES) assert.deepEqual(builtWishesFor(entry, FEATURE_REQUESTS, locale).map((wish) => wish.id), seed, `${entry.id} ${locale}`)
    }
    assert.equal(WISH_ORDER_SEED["2026-10-24-forty-tasks"].length, 43)
})

test("news: the overlays live in src/content/news/overlays/ and never import news.ts", () => {
    const index = read("src/content/news/overlays/index.ts")
    assert.match(index, /export const NEWS_OVERLAYS: Partial<Record<AppLocale, NewsOverlay>> = \{[^}]*\}/)
    for (const file of fs.readdirSync(path.resolve(process.cwd(), "src/content/news/overlays"))) {
        assert.doesNotMatch(read(`src/content/news/overlays/${file}`), /from "[./]*lib\/news"|from "@\/lib\/news"/, file)
    }
    assert.match(read("src/lib/news.ts"), /import \{ NEWS_OVERLAYS, type NewsOverlay \} from "\.\.\/content\/news\/overlays"/)
})

// copies of the first entries with their en and de texts only (a registered
// overlay of a further language does not reach these tests)
function copyEntries(): NewsEntry[] {
    const liveOnly = <T extends { en: string; de: string }>(text: T) => ({ en: text.en, de: text.de })
    return NEWS_ENTRIES.slice(0, 3).map((entry) => ({
        ...entry,
        title: liveOnly(entry.title),
        summary: liveOnly(entry.summary),
        ...(entry.items ? { items: entry.items.map((item) => liveOnly(item)) } : {})
    }))
}

// v0.22.0 (Batch 7, X2): a further language may register an overlay (data);
// what stays pinned is that it belongs to a registered further language and
// names entries that exist, and that en and de never have one.
test("news: every overlay belongs to a registered further language and names existing entries; en and de have none", () => {
    const ids = new Set(NEWS_ENTRIES.map((entry) => entry.id))
    const registry = LOCALE_REGISTRY as Record<string, LocaleInfo>
    for (const [code, overlay] of Object.entries(NEWS_OVERLAYS)) {
        assert.ok(Object.prototype.hasOwnProperty.call(registry, code), `${code}: a registered locale`)
        assert.ok(!(BASE_LOCALES as readonly string[]).includes(code), `${code}: en and de keep their texts inline in src/lib/news.ts`)
        assert.notEqual(registry[code].status, "pseudo", `${code}: the pseudo locale has no overlay`)
        assert.ok(overlay && (overlay.entries || overlay.feed), `${code}: an overlay with entries or feed texts`)
        for (const id of Object.keys(overlay?.entries ?? {})) assert.ok(ids.has(id), `${code}: ${id} is no entry id of src/lib/news.ts`)
    }
    for (const code of BASE_LOCALES) assert.equal(Object.prototype.hasOwnProperty.call(NEWS_OVERLAYS, code), false, code)
    // the merge adds exactly the overlay languages that have a title for an entry
    for (const entry of NEWS_ENTRIES) {
        const translated = Object.entries(NEWS_OVERLAYS).filter(([, overlay]) => (overlay?.entries?.[entry.id]?.title ?? "").trim() !== "").map(([code]) => code)
        assert.deepEqual(Object.keys(entry.title).sort(), ["de", "en", ...translated].sort(), entry.id)
    }
})

test("news: an overlay fills only its locale, field by field, with English for the rest", () => {
    const sharedTitleKeys = Object.keys(NEWS_ENTRIES[0].title).sort()
    const entries = copyEntries()
    const withItems = entries.find((entry) => (entry.items ?? []).length > 1) ?? entries[0]
    const plain = entries.find((entry) => entry !== withItems)!
    const feed: Localized<{ title: string; subtitle: string; fromWishlist: string }> = {
        en: { title: "T", subtitle: "S", fromWishlist: "W" },
        de: { title: "TD", subtitle: "SD", fromWishlist: "WD" }
    }
    const english = { title: withItems.title.en, summary: withItems.summary.en }
    applyNewsOverlays({
        fr: { entries: { [withItems.id]: { title: "Titre", items: ["Premier"] }, "no-such-entry": { title: "ignored" } }, feed: { title: "Nouveautés" } },
        de: { entries: { [withItems.id]: { title: "never" } } },
        en: { entries: { [withItems.id]: { title: "never" } } }
    } as Partial<Record<AppLocale, { entries?: Record<string, { title?: string; summary?: string; items?: string[] }>; feed?: { title?: string } }>>, entries, feed)
    assert.equal(pickText(withItems.title, "fr"), "Titre")
    assert.equal(pickText(withItems.summary, "fr"), english.summary, "missing field: English")
    assert.equal(withItems.title.en, english.title, "en never overwritten")
    assert.notEqual(withItems.title.de, "never", "de never overwritten")
    if ((withItems.items ?? []).length > 1) {
        assert.equal(pickText(withItems.items![0], "fr"), "Premier")
        assert.equal(pickText(withItems.items![1], "fr"), withItems.items![1].en, "missing item: English")
    }
    assert.equal(pickText(plain.title, "fr"), plain.title.en, "an entry without overlay: English")
    assert.equal(newsTextLocale(withItems.title, "fr"), "fr")
    assert.equal(newsTextLocale(withItems.summary, "fr"), "en")
    assert.equal(newsTextLocale(withItems.title, "fr-XA"), "en", "the pseudo locale is its own registry code: English, as pickText shows")
    assert.equal(newsTextLocale(plain.title, "de"), "de")
    assert.deepEqual(feed.fr, { title: "Nouveautés", subtitle: "S", fromWishlist: "W" }, "feed texts field by field")
    // the shared list was not touched
    assert.deepEqual(Object.keys(NEWS_ENTRIES[0].title).sort(), sharedTitleKeys)
})

test("news: a feed in a locale without its own texts is English with xml:lang en; an entry in another language says so", () => {
    const entries = copyEntries()
    applyNewsOverlays({ "fr-XA": { entries: { [entries[0].id]: { title: "Titolo", summary: "Riassunto" } } } }, entries, { en: { title: "T", subtitle: "S", fromWishlist: "W" }, de: { title: "T", subtitle: "S", fromWishlist: "W" } })
    const feed = buildNewsFeed("fr-XA", entries)
    assert.ok(feed.includes('<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">'), "the feed's own texts are English")
    assert.ok(feed.includes("<title>Classperiment news</title>"))
    assert.ok(feed.includes(`  <entry xml:lang="fr-XA">\n    <title>Titolo</title>`), "the translated entry carries its language")
    assert.equal((feed.match(/<entry xml:lang=/g) ?? []).length, 1, "the English entries inherit the feed's language")
    assert.ok(feed.includes(`href="${SITE_ORIGIN}/fr-XA/news#${entries[0].id}"`))
    const english = buildNewsFeed("fr-XA")
    assert.ok(english.includes('xml:lang="en"'))
    assert.doesNotMatch(english, /undefined/)
    for (const entry of NEWS_ENTRIES) assert.ok(english.includes(`<title>${pickText(entry.title, "en").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")}</title>`), entry.id)
})

test("news: the feed route exists only for the routed locales (404 for any other segment, deviation (b))", () => {
    const route = read("src/app/[locale]/news/feed.xml/route.ts")
    assert.match(route, /export const dynamicParams = false/)
    assert.match(route, /export const dynamic = "force-static"/)
    assert.match(route, /return ENABLED_LOCALES\.map\(\(locale\) => \(\{ locale \}\)\)/)
    assert.doesNotMatch(route, /routing\.locales/)
})
