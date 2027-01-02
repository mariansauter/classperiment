import { ENABLED_LOCALES, isEnabledLocale } from "./locale/enabled"
import { isLiveLocale, localeInfo } from "./locale/info"
import { DEFAULT_LOCALE, LIVE_LOCALES, type LiveLocale } from "./locale/registry"
import { joinSentences } from "./locale/sentences"

// What search engines read (v0.22.0, Batch 7 module E; DECISIONS-B7 §6):
// one origin, absolute hreflang links with x-default, a canonical link per
// page, the sitemap and robots.txt. Live locales only (v1.3.0: en, de, fr,
// es, pt-BR, it, pl, tr, ja and hu; the eight further ones are indexed like en and de, their
// notice of an unverified translation changes nothing here): a preview
// locale exists only in a preview build and never appears in hreflang or the
// sitemap (its pages carry noindex, see [locale]/layout.tsx). Relative
// imports only (tests compile without path aliases); the routed locales come
// from locale/enabled (no process.env here).
//
// v0.23: a preview build (a local one, or the proof-readers' host with its own
// address and database) is not for search engines at all: robots.txt
// disallows everything, the sitemap is empty, and next.config.js sends
// X-Robots-Tag: noindex, nofollow with every response
// (scripts/i18n/previewBuild.cjs, the same rule as isPreviewBuild below).
// A production build keeps its robots.txt and sitemap (with every live locale).

export const SITE_ORIGIN = "https://classperiment.com"

// the absolute URL of a path on the site ("/en/news" -> https://classperiment.com/en/news)
export function absoluteUrl(path: string): string {
    return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`
}

// "/news" -> "/de/news"; "" or "/" -> "/de" (the landing page)
export function localizedPath(pathWithoutLocale: string, locale: string): string {
    const rest = pathWithoutLocale === "/" ? "" : pathWithoutLocale
    return `/${locale}${rest && !rest.startsWith("/") ? `/${rest}` : rest}`
}

export interface PageAlternates {
    canonical: string
    languages: Record<string, string>
}

// Canonical link of the page in its own locale plus one hreflang link per
// live locale and x-default (the English page). A preview locale gets the
// same live-only set, so its canonical names its own (noindex) URL and no
// live page ever links to it. `search` is a query string that selects what
// the page shows ("?task=flanker"); it is kept on every link.
export function buildAlternates(pathWithoutLocale: string, locale: string, search = ""): PageAlternates {
    const languages: Record<string, string> = {}
    for (const live of LIVE_LOCALES) languages[localeInfo(live).bcp47] = absoluteUrl(localizedPath(pathWithoutLocale, live)) + search
    languages["x-default"] = absoluteUrl(localizedPath(pathWithoutLocale, DEFAULT_LOCALE)) + search
    return { canonical: absoluteUrl(localizedPath(pathWithoutLocale, locale)) + search, languages }
}

// The alternates a public [locale] page puts in its metadata, for the URL
// segment it was requested under: none when the segment is not a locale this
// build routes (/fr-XA in production, /support): the locale layout answers 404
// then, and a 404 names no canonical page and no language versions (its
// response stays as before v0.22.0).
export function pageAlternates(pathWithoutLocale: string, segment: string, search = ""): PageAlternates | undefined {
    return isEnabledLocale(segment) ? buildAlternates(pathWithoutLocale, segment, search) : undefined
}

// The public pages (alternates), without the locale. Not the session-bound
// pages (task, consent, instructions, result, the dashboard) and not the
// create page.
export const PUBLIC_PAGE_PATHS = ["", "/try", "/rankings", "/rankings/compare", "/privacy", "/impressum", "/accessibility", "/support", "/news", "/requests", "/teach", "/tutorials", "/codebook"] as const

// The public pages the sitemap lists: all but the comparison page, which
// without its two publications (?a=&b=) only says that it needs two
const SITEMAP_EXCLUDED_PATHS: readonly string[] = ["/rankings/compare"]
export const SITEMAP_PAGE_PATHS: readonly string[] = PUBLIC_PAGE_PATHS.filter((path) => !SITEMAP_EXCLUDED_PATHS.includes(path))

export const SITEMAP_LOCALES: readonly LiveLocale[] = LIVE_LOCALES

export interface SitemapEntry {
    url: string
    alternates: { languages: Record<string, string> }
}

// one entry per public page and live locale, each with the page's hreflang
// set; the try pages of the tasks are listed by the caller (they come from
// the task catalogue)
export function sitemapEntries(paths: readonly string[] = SITEMAP_PAGE_PATHS): SitemapEntry[] {
    return paths.flatMap((path) => SITEMAP_LOCALES.map((locale) => {
        const alternates = buildAlternates(path, locale)
        return { url: alternates.canonical, alternates: { languages: alternates.languages } }
    }))
}

// robots.txt: everything public is allowed; the API, the operator pages and
// the session-bound pages are not for search engines. The session-bound
// rules are spelled out per live locale: in robots.txt "*" also matches "/",
// so a wildcard segment ("/*/task") would block /en/try/task_switching too.
export const ROBOTS_DISALLOW: readonly string[] = [
    "/api/",
    "/admin",
    ...LIVE_LOCALES.flatMap((locale) => [`/${locale}/task`, `/${locale}/result`, `/${locale}/instructor/session/`, `/${locale}/consent`, `/${locale}/instructions`])
]

// The meta description of a task's try page (v0.23): built from the library's
// texts, never written per task. Whole sentences of what the students do,
// then of the principle, as long as they fit; a task whose first sentence is
// already too long gets its name and its catalogue line.
export const META_DESCRIPTION_LIMIT = 160

// a Chinese or Japanese sentence ends without a space; closing quotation marks and brackets stay with it
const SENTENCE_BREAK = /(?<=[.!?])\s+|(?<=[\u3002\uff01\uff1f][\u2019\u201d\u300d\u300f\uff09]*)(?![\u2019\u201d\u300d\u300f\uff09])\s*/

export function taskMetaDescription(parts: { displayName: string; short: string; studentAction: string; principle: string }, limit = META_DESCRIPTION_LIMIT): string {
    const sentences = [parts.studentAction, parts.principle].flatMap((text) => text.trim().split(SENTENCE_BREAK).filter(Boolean))
    let description = ""
    for (const sentence of sentences) {
        const next = description ? joinSentences(description, sentence) : sentence
        if (next.length > limit) break
        description = next
    }
    if (description) return description
    const fallback = [parts.displayName, parts.short].filter(Boolean).join(": ")
    return fallback.length > limit ? `${fallback.slice(0, limit - 1).trimEnd()}…` : fallback
}

export const SITEMAP_URL = absoluteUrl("/sitemap.xml")

// a preview build routes at least one locale that is not live (a production
// build routes exactly the live ones, so it is never a preview build)
export function isPreviewBuild(enabled: readonly string[] = ENABLED_LOCALES): boolean {
    return enabled.some((code) => !isLiveLocale(code))
}

// robots.txt of a preview build: nothing may be crawled, no sitemap
export const PREVIEW_ROBOTS = { rules: { userAgent: "*", disallow: "/" } } as const
