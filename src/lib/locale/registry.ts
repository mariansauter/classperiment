// The locale registry: every language the code knows, with everything that
// differs between languages and is not a message text. Pure data on purpose:
// no imports and no process.env, because scripts/updateTaskMessages.cjs loads
// files like this one through ts.transpileModule into a vm without `process`.
//
// Status: "live" locales are routed in every build (production: en, de, fr,
// es, pt-BR and it since v0.23; the four further ones went live unverified,
// see `verified`). "preview" and "pseudo" locales are routed only in a build
// that lists them in the preview variable (see enabled.ts); production never
// sets it, so /fr-XA is a 404 there. The shape below is complete from v0.22.0 on:
// later modules change values (through a hand-over), never the fields
// (v0.23 added `verified` for the notice of an unchecked translation).

export type LocaleStatus = "live" | "preview" | "pseudo"
export type LocaleScript = "latn" | "cyrl" | "hans" | "deva" | "beng"

export interface LocaleInfo {
    // URL segment = message file name = cookie value; at most 5 characters
    // (feedback.locale is varchar(5))
    code: string
    // the BCP-47 tag: hreflang (src/lib/seo.ts), the lang attribute of texts
    // inside a page (switcher entries, the legal notice, news chrome and
    // entries), the news feed's xml:lang, and the Intl calls that take the
    // raw tag (intlTag: catalogue and news collation). <html lang> is the
    // code, not this tag (src/app/layout.tsx and [locale]/layout.tsx)
    bcp47: string
    // numbers and dates (en-GB, not en-US, as since v0.1)
    numberTag: string
    // the switcher label, in the language itself
    nativeName: string
    // flag-icons code; only en and de keep a flag (flags stand for countries)
    flag: string | null
    decimal: "." | ","
    // p-value notation: apa "p < .001" / "p = 0.052"; dgps "p < ,001" / "p = ,052"
    pValue: "apa" | "dgps"
    // the space before % in task summaries (the presenter has its own rule)
    percentSpace: "" | "\u00a0"
    minus: "\u2212"
    // for code that composes quotation marks (none does today)
    quotes: { open: string; close: string }
    // the word for "and" in a list of two or more items
    listAnd: string
    // class CSV export: comma = "," and a decimal point; semicolon = ";" and a decimal comma
    csvFlavour: "comma" | "semicolon"
    // further tags that map to this entry besides the base-language rule
    aliases: readonly string[]
    // which tutorial recordings to show (they exist in de and en only); the promo
    // has more languages, see promoLocale() in ../media.ts
    mediaLocale: "en" | "de"
    // material language when a task has no material in this language
    materialFallback: "en"
    defaultCurrency: "EUR"
    script: LocaleScript
    // font stack per script; null = the Latin fonts the app ships
    fontStack: { sans?: readonly string[]; display?: readonly string[] } | null
    // a taller line height for scripts that need one; null = the default
    lineHeightSafe: number | null
    hyphenate: boolean
    // letters beyond ASCII the language needs (font coverage test)
    exemplarChars: string
    // characters allowed to come from a system font (not in the shipped fonts)
    fontFallbackChars: string
    dir: "ltr"
    // reviewed legal pages (privacy, legal notice, accessibility) exist in this language
    legal: boolean
    // a native speaker has read the texts of this language. false: the pages
    // outside the student's way through a task show a notice with a link to
    // English (owner decision of 2026-11-10: a new language goes live with
    // this notice and is checked live)
    verified: boolean
    status: LocaleStatus
}

export const LOCALE_REGISTRY = {
    en: {
        code: "en",
        bcp47: "en",
        numberTag: "en-GB",
        nativeName: "English",
        flag: "gb",
        decimal: ".",
        pValue: "apa",
        percentSpace: "",
        minus: "\u2212",
        quotes: { open: "“", close: "”" },
        listAnd: "and",
        csvFlavour: "comma",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "",
        fontFallbackChars: "",
        dir: "ltr",
        legal: true,
        verified: true,
        status: "live"
    },
    de: {
        code: "de",
        bcp47: "de",
        numberTag: "de-DE",
        nativeName: "Deutsch",
        flag: "de",
        decimal: ",",
        pValue: "dgps",
        percentSpace: "\u00a0",
        minus: "\u2212",
        quotes: { open: "„", close: "“" },
        listAnd: "und",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "de",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "äöüßÄÖÜ",
        fontFallbackChars: "",
        dir: "ltr",
        legal: true,
        verified: true,
        status: "live"
    },
    fr: {
        code: "fr",
        bcp47: "fr",
        numberTag: "fr-FR",
        nativeName: "Français",
        flag: null,
        decimal: ",",
        pValue: "dgps",
        percentSpace: "\u00a0",
        minus: "\u2212",
        quotes: { open: "«\u00a0", close: "\u00a0»" },
        listAnd: "et",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "àâæçéèêëîïôœùûüÿÀÂÇÉÈÊËÎÏÔŒÙÛÜŸ«»",
        fontFallbackChars: "Ÿ\u202f",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    es: {
        code: "es",
        bcp47: "es",
        numberTag: "es-ES",
        nativeName: "Español",
        flag: null,
        decimal: ",",
        pValue: "dgps",
        percentSpace: "\u00a0",
        minus: "\u2212",
        quotes: { open: "«", close: "»" },
        listAnd: "y",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "áéíóúüñÁÉÍÓÚÜÑ¿¡«»",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    // v0.23, prepared on 2026-11-10 (style sheets and sources: internal notes of the owner), translated in
    // the waves that followed and live since v0.23 (unverified). pt-BR: Brazilian papers write "p < 0,001" (comma, leading zero); the
    // registry has no such notation yet, "dgps" (comma, no zero) stands in until the translation wave adds it.
    // The alias maps pt and pt-PT to pt-BR until a pt-PT row exists.
    "pt-BR": {
        code: "pt-BR",
        bcp47: "pt-BR",
        numberTag: "pt-BR",
        nativeName: "Português (Brasil)",
        flag: null,
        decimal: ",",
        pValue: "dgps",
        percentSpace: "",
        minus: "−",
        quotes: { open: "“", close: "”" },
        listAnd: "e",
        csvFlavour: "semicolon",
        aliases: ["pt"],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "áâãàçéêíóôõúÁÂÃÀÇÉÊÍÓÔÕÚºª“”",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    it: {
        code: "it",
        bcp47: "it",
        numberTag: "it-IT",
        nativeName: "Italiano",
        flag: null,
        decimal: ",",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "«", close: "»" },
        listAnd: "e",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "àèéìíîòóùúÀÈÉÌÍÎÒÓÙÚ«»",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    // in-memory transform of English (W4), never a file, never in production;
    // a real language base, so every path that sees the raw code behaves French
    "fr-XA": {
        code: "fr-XA",
        bcp47: "fr-XA",
        numberTag: "fr-FR",
        nativeName: "Pseudo (fr-XA)",
        flag: null,
        decimal: ",",
        pValue: "dgps",
        percentSpace: "\u00a0",
        minus: "\u2212",
        quotes: { open: "«\u00a0", close: "\u00a0»" },
        listAnd: "et",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "àâæçéèêëîïôœùûüÿÀÂÇÉÈÊËÎÏÔŒÙÛÜŸ«»",
        fontFallbackChars: "Ÿ\u202f",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "pseudo"
    }
} as const satisfies Record<string, LocaleInfo>

// every registered code (compile-time); routed are only the enabled ones
export type AppLocale = keyof typeof LOCALE_REGISTRY

// The live locales: status "live", in registry order (en, de, fr, es, pt-BR,
// it). A production build routes exactly these; the sitemap, hreflang and
// robots.txt list them (src/lib/seo.ts).
export type LiveLocale = { [K in AppLocale]: (typeof LOCALE_REGISTRY)[K]["status"] extends "live" ? K : never }[AppLocale]
export const LIVE_LOCALES: readonly LiveLocale[] = (Object.keys(LOCALE_REGISTRY) as AppLocale[]).filter(
    (code): code is LiveLocale => LOCALE_REGISTRY[code].status === "live"
)

// The base locales, en and de: every text is written in them first and kept
// inline in code (Localized<T> requires both), their message files are
// complete, their task runtime copy is bundled statically, the legal pages and
// the news entries exist in them, and money keeps its pinned styles. Every
// further language, live or preview, is optional data on top that falls back
// to English. Not the same as live (status): fr is live but not a base locale.
export const BASE_LOCALES = ["en", "de"] as const
export type BaseLocale = (typeof BASE_LOCALES)[number]
export const DEFAULT_LOCALE: BaseLocale = "en"
