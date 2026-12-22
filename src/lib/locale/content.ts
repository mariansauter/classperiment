import { isKnownLocale, localeInfo } from "./info"
import { DEFAULT_LOCALE, LOCALE_REGISTRY, type AppLocale, type BaseLocale } from "./registry"

// Text and data held in code per language: en and de are required, further
// languages optional; a missing language falls back to English.
export type Localized<T> = Record<BaseLocale, T> & Partial<Record<AppLocale, T>>

export type MediaLocale = "en" | "de"

function own<T>(record: Localized<T>, key: string): T | undefined {
    return Object.prototype.hasOwnProperty.call(record, key) ? (record as Partial<Record<string, T>>)[key] : undefined
}

// the entry for the locale, else for its registry code (base language), else English
export function pickLocalized<T>(record: Localized<T>, locale: string): T {
    return own(record, locale) ?? own(record, localeInfo(locale).code) ?? record.en
}

export function pickText(record: Localized<string>, locale: string): string {
    return pickLocalized(record, locale)
}

// tutorial recordings exist in de and en only; the promo has more languages
// (promoLocale in ../media.ts) and falls back to this one
export function mediaLocale(locale: unknown): MediaLocale {
    return localeInfo(locale).mediaLocale
}

// The material language for a UI locale among the languages a task has:
// only a registry code (exact, case-sensitive) is looked up: the code itself,
// else its base language (fr-XA -> fr); anything else, and a code whose
// language the task lacks, gets the registry's fallback (en). With the
// default list this is exactly `locale === "de" ? "de" : "en"` for every
// input, regional or untrimmed tags included (" de ", "DE", "de-AT" -> en),
// so it can replace those selectors one for one. It does not follow the 14
// startsWith("de") helpers, and it is not meant for normalising stored values.
export function materialLanguage(locale: unknown, available: readonly string[] = ["de", "en"]): string {
    if (isKnownLocale(locale)) {
        if (available.includes(locale)) return locale
        const base = locale.split("-")[0]
        if (available.includes(base)) return base
        return localeInfo(locale).materialFallback
    }
    return LOCALE_REGISTRY[DEFAULT_LOCALE].materialFallback
}
