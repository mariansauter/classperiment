import { localeInfo, mediaLocale } from "./locale"

// Self-hosted static files (not in git); the locale is part of the file name
// because each language has its own recording, poster and captions. Shared
// by the lecturers' page (/teach) and the start page.
export function mediaUrl(video: "promo" | "tutorial", locale: string, extension: string): string {
    return `/media/classperiment-${video}-${video === "promo" ? promoLocale(locale) : mediaLocale(locale)}.${extension}`
}

// The promo has its own recording in six languages (fr, es, it and pt-BR
// since November 2026, spoken by library voices); the tutorials exist in de
// and en only. A locale without its own promo gets the recording that
// mediaLocale() names. The file name carries the code as written here.
export const PROMO_LOCALES = ["de", "en", "fr", "es", "it", "pt-BR"] as const
export type PromoLocale = (typeof PROMO_LOCALES)[number]

export function promoLocale(locale: string): PromoLocale {
    const code = localeInfo(locale).code
    return (PROMO_LOCALES as readonly string[]).includes(code) ? (code as PromoLocale) : mediaLocale(locale)
}

// Length of the promo recording per language, for the start page's play
// button (it shows the length before anything of the video is loaded). null:
// not known yet, the button then shows no length. Each language is its own
// recording, so the lengths differ; update the entry with a new recording.
export const PROMO_DURATION_SECONDS: Readonly<Record<PromoLocale, number | null>> = {
    de: 121,
    en: 117,
    fr: 113,
    es: 124,
    it: 127,
    "pt-BR": 126
}

export function promoDurationSeconds(locale: string): number | null {
    return PROMO_DURATION_SECONDS[promoLocale(locale)]
}
