import { isEnabledLocale } from "./enabled"
import { BASE_LOCALES, DEFAULT_LOCALE, LIVE_LOCALES, LOCALE_REGISTRY, type AppLocale, type BaseLocale, type LiveLocale, type LocaleInfo } from "./registry"

const REGISTRY_CODES = Object.keys(LOCALE_REGISTRY) as AppLocale[]
const BY_LOWER_CODE = new Map<string, AppLocale>(REGISTRY_CODES.map((code) => [code.toLowerCase(), code]))
const BY_LOWER_ALIAS = new Map<string, AppLocale>(
    REGISTRY_CODES.flatMap((code) => (LOCALE_REGISTRY[code].aliases as readonly string[]).map((alias): [string, AppLocale] => [alias.toLowerCase(), code]))
)

// A Chinese tag for traditional characters: the script subtag Hant, or a region
// that writes them (Taiwan, Hong Kong, Macao) without the subtag Hans. The app
// has simplified Chinese only (zh-CN), and the base-language rule must not hand
// it to these readers: for them the app has no Chinese.
export function isTraditionalChineseTag(tag: string): boolean {
    const [language, ...subtags] = tag.trim().toLowerCase().split(/[-_]/)
    if (language !== "zh" || subtags.includes("hans")) return false
    return subtags.some((subtag) => subtag === "hant" || subtag === "tw" || subtag === "hk" || subtag === "mo")
}

// The registry code a tag stands for: exact code (case-insensitive), then an
// alias, then the base language ("de-AT" -> de, "fr-CA" -> fr; "pt-PT" -> pt-BR
// through the alias pt), else null. Never throws.
export function matchKnownLocale(tag: unknown): AppLocale | null {
    if (typeof tag !== "string") return null
    const lower = tag.trim().toLowerCase()
    if (!lower) return null
    const exact = BY_LOWER_CODE.get(lower) ?? BY_LOWER_ALIAS.get(lower)
    if (exact) return exact
    if (isTraditionalChineseTag(lower)) return null
    const base = lower.split(/[-_]/)[0]
    return BY_LOWER_CODE.get(base) ?? BY_LOWER_ALIAS.get(base) ?? null
}

// Everything the registry knows about a tag; unknown tags get English.
export function localeInfo(code: unknown): LocaleInfo {
    return LOCALE_REGISTRY[matchKnownLocale(code) ?? DEFAULT_LOCALE]
}

// exact registry code (as written in the registry)
export function isKnownLocale(code: unknown): code is AppLocale {
    return typeof code === "string" && Object.prototype.hasOwnProperty.call(LOCALE_REGISTRY, code)
}

// a live locale (status "live", exact code): routed in every build, indexed
// (sitemap, hreflang, no robots noindex); en, de, fr, es, pt-BR, it, pl, tr, ja, hu
export function isLiveLocale(code: unknown): code is LiveLocale {
    return typeof code === "string" && (LIVE_LOCALES as readonly string[]).includes(code)
}

// a base locale (exact code): en or de, the languages with every text inline
// and their runtime copy bundled statically (see BASE_LOCALES in registry.ts)
export function isBaseLocale(code: unknown): code is BaseLocale {
    return typeof code === "string" && (BASE_LOCALES as readonly string[]).includes(code)
}

// The locale a URL segment (or any value) stands for in this build: the
// segment itself if this build routes it, else the default locale.
export function resolveAppLocale(segment: unknown): AppLocale {
    return isEnabledLocale(segment) ? segment : DEFAULT_LOCALE
}

// A pathname without its leading locale segment ("/de/task" -> "/task",
// "/fr-XA/try/x" -> "/try/x"): any registered code, case-insensitive, only
// as a whole segment ("/design/task" stays). Other paths stay as they are.
export function stripLocalePrefix(pathname: string): string {
    const match = /^\/([^/]+)(?=\/|$)/.exec(pathname)
    if (!match || !BY_LOWER_CODE.has(match[1].toLowerCase())) return pathname
    return pathname.slice(match[0].length)
}

// whether a tag stands for German (de, de-AT, DE; registry code de), for
// the few places that build German text in code (card sorting's aria texts)
export function isGermanLocale(locale: unknown): boolean {
    return localeInfo(locale).code === "de"
}

// The student's way through a task after the consent page: instructions,
// the task itself (also a try run) and the result. These pages size the task
// from the header's height, so they carry no extra line. The consent page
// shows the notice: a join link or QR code opens it first, so it is where a
// student reads the notice once.
const TASK_FLOW_PATH = /^\/(?:instructions|task|result|try\/[^/]+)(?:\/|$)/

// the pages that carry no extra line under the header (see above)
export function isTaskFlowPath(pathname: string): boolean {
    return TASK_FLOW_PATH.test(stripLocalePrefix(pathname))
}

// the start page (/, /fr, /fr/): it draws the notice itself, below its join
// band, so that the band sits flush under the header
export function isStartPagePath(pathname: string): boolean {
    const rest = stripLocalePrefix(pathname)
    return rest === "" || rest === "/"
}

// Whether a page of this locale shows the notice "this translation has not
// been verified yet": only for a locale without `verified`, and not on the
// student's way through a task after the consent page. `pathname` with or without the locale segment.
export function showsUnverifiedNotice(locale: unknown, pathname: string): boolean {
    if (localeInfo(locale).verified) return false
    return !TASK_FLOW_PATH.test(stripLocalePrefix(pathname))
}
