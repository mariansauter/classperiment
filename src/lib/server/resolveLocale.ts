import { cookies, headers } from "next/headers"

import { ENABLED_LOCALES } from "../locale/enabled"
import { isTraditionalChineseTag } from "../locale/info"
import { DEFAULT_LOCALE, LOCALE_REGISTRY, type AppLocale } from "../locale/registry"

// One server-side locale resolver (v0.22.0, Batch 7 module E) for the
// redirect stubs and the root layout (through serverLocale.ts), the route
// handlers and the export routes. Order: an explicit value (a body field, a
// query parameter) > the next-intl cookie cognimize_locale (not renamed: the
// privacy page names it) > Accept-Language (by q, highest first) > English.
// Only the locales this build routes count (production: the live ones, en,
// de, fr, es, pt-BR, it, pl, tr, ja and hu); anything
// else, malformed or missing falls through to the next source. Never throws.

export const LOCALE_COOKIE_NAME = "cognimize_locale"

function isPseudo(code: AppLocale): boolean {
    const status: string = LOCALE_REGISTRY[code].status
    return status === "pseudo"
}

// BCP-47 separates subtags with "-" only; an underscore form such as "de_DE"
// (a POSIX locale name) stays unmatched, as before v0.22.0
function baseOf(tag: string): string {
    return tag.split("-")[0]
}

// The allowed locale a tag stands for: the exact code (case-insensitive),
// then an alias, then the base language ("de-AT" -> de) and a regional
// sibling ("pt-PT" -> pt-BR when that is the only Portuguese entry). The
// pseudo locale matches only by its exact code, so a French browser never
// lands on it. Non-strings, empty strings and unknown tags give null.
export function matchLocale(tag: unknown, allowed: readonly AppLocale[] = ENABLED_LOCALES): AppLocale | null {
    if (typeof tag !== "string") return null
    const lower = tag.trim().toLowerCase()
    if (!lower) return null
    const exact = allowed.find((code) => code.toLowerCase() === lower)
    if (exact) return exact
    const real = allowed.filter((code) => !isPseudo(code))
    const alias = real.find((code) => (LOCALE_REGISTRY[code].aliases as readonly string[]).some((entry) => entry.toLowerCase() === lower))
    if (alias) return alias
    // zh-TW, zh-HK: traditional characters, which the app does not have
    if (isTraditionalChineseTag(lower)) return null
    const base = baseOf(lower)
    return real.find((code) => code.toLowerCase() === base) ?? real.find((code) => baseOf(code.toLowerCase()) === base) ?? null
}

// The language tags of an Accept-Language header, highest q first; equal q
// keep their order (stable); q=0 means "not this one" and is dropped; a q
// that does not parse counts as 1 (as browsers never send one, a lenient
// reading keeps today's answer for broken headers). Before v0.22.0 the list
// order was taken and q ignored (DECISIONS-B7 §11, deviation (d)).
export function parseAcceptLanguage(header: string | null | undefined): string[] {
    if (typeof header !== "string" || header.length === 0) return []
    const entries: Array<{ tag: string; q: number; index: number }> = []
    header.split(",").forEach((part, index) => {
        const [rawTag, ...params] = part.split(";")
        const tag = (rawTag ?? "").trim()
        if (!tag) return
        let q = 1
        for (const param of params) {
            const match = /^\s*q\s*=\s*(.*)$/i.exec(param)
            if (!match) continue
            const value = Number.parseFloat(match[1])
            q = Number.isFinite(value) ? value : 1
        }
        if (q <= 0) return
        entries.push({ tag, q, index })
    })
    return entries.sort((a, b) => b.q - a.q || a.index - b.index).map((entry) => entry.tag)
}

export interface LocaleSources {
    explicit?: unknown
    cookie?: unknown
    acceptLanguage?: string | null
}

export function resolveServerLocale(sources: LocaleSources, allowed: readonly AppLocale[] = ENABLED_LOCALES): AppLocale {
    const explicit = matchLocale(sources.explicit, allowed)
    if (explicit) return explicit
    const fromCookie = matchLocale(sources.cookie, allowed)
    if (fromCookie) return fromCookie
    const tags = parseAcceptLanguage(sources.acceptLanguage)
    // a browser in Taiwan or Hong Kong lists the bare zh after its own tag
    // ("zh-TW,zh;q=0.9,en;q=0.8"): there it does not mean simplified characters
    const traditional = tags.some(isTraditionalChineseTag)
    for (const tag of tags) {
        if (traditional && tag.toLowerCase() === "zh") continue
        const match = matchLocale(tag, allowed)
        if (match) return match
    }
    return DEFAULT_LOCALE
}

// server components and the redirect stubs (next/headers)
export async function getRequestLocale(explicit?: unknown): Promise<AppLocale> {
    const cookieStore = await cookies()
    const headerStore = await headers()
    return resolveServerLocale({
        explicit,
        cookie: cookieStore.get(LOCALE_COOKIE_NAME)?.value,
        acceptLanguage: headerStore.get("accept-language")
    })
}

// the part of a NextRequest the resolver reads (route handlers)
export interface LocaleRequest {
    cookies: { get(name: string): { value: string } | undefined }
    headers: { get(name: string): string | null }
}

export function getRouteLocale(req: LocaleRequest, explicit?: unknown): AppLocale {
    return resolveServerLocale({
        explicit,
        cookie: req.cookies.get(LOCALE_COOKIE_NAME)?.value,
        acceptLanguage: req.headers.get("accept-language")
    })
}

// The lecturer's interface language for the anonymous usage record of a new
// session (v0.31.3). Before, only the cookie was read, and that cookie exists
// only after someone switched the language by hand (no middleware sets it):
// 10 of 623 sessions carried a language. Order: the language the creating
// page names (its own locale), else the one in that page's address (the
// Referer, "/de/instructor"), else the cookie. The first two count as exact
// routed codes only. Never a guess from Accept-Language: the statistics count
// the language a lecturer saw, not the one a browser prefers. Never throws.
export interface UsageLocaleSources {
    explicit?: unknown
    referer?: string | null
    cookie?: unknown
}

function exactLocale(value: unknown, allowed: readonly AppLocale[]): AppLocale | null {
    return typeof value === "string" ? allowed.find((code) => code === value) ?? null : null
}

// the locale a page address carries as its first path segment
export function localeOfPageUrl(url: string | null | undefined, allowed: readonly AppLocale[] = ENABLED_LOCALES): AppLocale | null {
    if (typeof url !== "string" || url.length === 0 || url.length > 2048) return null
    let pathname: string
    try {
        pathname = new URL(url, "http://localhost").pathname
    } catch {
        return null
    }
    return exactLocale(pathname.split("/")[1], allowed)
}

export function resolveUsageLocale(sources: UsageLocaleSources, allowed: readonly AppLocale[] = ENABLED_LOCALES): AppLocale | null {
    return exactLocale(sources.explicit, allowed) ?? localeOfPageUrl(sources.referer, allowed) ?? matchLocale(sources.cookie, allowed)
}
