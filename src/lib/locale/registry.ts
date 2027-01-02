// The locale registry: every language the code knows, with everything that
// differs between languages and is not a message text. Pure data on purpose:
// no imports and no process.env, because scripts/updateTaskMessages.cjs loads
// files like this one through ts.transpileModule into a vm without `process`.
//
// Status: "live" locales are routed in every build (production: en, de, fr,
// es, pt-BR and it since v0.23, pl and ja since v1.1.0, tr since v1.2.0, hu since v1.3.0; the eight further ones went live unverified,
// see `verified`). "preview" and "pseudo" locales are routed only in a build
// that lists them in the preview variable (see enabled.ts); production never
// sets it, so /fr-XA is a 404 there. The shape below is complete from v0.22.0 on:
// later modules change values (through a hand-over), never the fields
// (v0.23 added `verified` for the notice of an unchecked translation).

export type LocaleStatus = "live" | "preview" | "pseudo"
export type LocaleScript = "latn" | "cyrl" | "grek" | "hans" | "jpan" | "deva" | "beng" | "arab" | "hebr"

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
    // rtl: <html dir="rtl"> and direction marks when a text is loaded (bidi.ts)
    dir: "ltr" | "rtl"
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
    // Greek: a preview row since 2026-12 (owner decision: translate and keep, not
    // published). The first language in another script: the Greek letters come
    // from system fonts (src/fonts/scripts.ts, grek). Informal address (εσύ).
    el: {
        code: "el",
        bcp47: "el",
        numberTag: "el-GR",
        nativeName: "Ελληνικά",
        flag: null,
        decimal: ",",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "«", close: "»" },
        listAnd: "και",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "grek",
        fontStack: { sans: ["Segoe UI", "Roboto", "Noto Sans", "system-ui"], display: ["Segoe UI", "Roboto", "Noto Sans", "system-ui"] },
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "αβγδεζηθικλμνξοπρσςτυφχψωάέήίόύώϊϋΐΰΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΆΈΉΊΌΎΏ«»",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "preview"
    },
    // Polish: translated in the wave of 2026-12-31, live since v1.1.0 (unverified; not
    // read by a native speaker yet). Informal address (ty), without a form that fixes the reader's gender.
    // Eight of its nine own letters (all but ó) come from the latin-ext font files
    // (the rule html:lang(pl) in globals.css).
    pl: {
        code: "pl",
        bcp47: "pl",
        numberTag: "pl-PL",
        nativeName: "Polski",
        flag: null,
        decimal: ",",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "„", close: "”" },
        listAnd: "i",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    // Turkish: translated in the wave of 2026-12-31, live since v1.2.0 (unverified). Address with siz. The percent sign stands
    // before the number in Turkish (%95): the registry has no field for that yet. ğ, ş and İ
    // come from the latin-ext font files (the rule html:lang(tr) in globals.css).
    tr: {
        code: "tr",
        bcp47: "tr",
        numberTag: "tr-TR",
        nativeName: "Türkçe",
        flag: null,
        decimal: ",",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "“", close: "”" },
        listAnd: "ve",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "çğıöşüâîûÇĞİÖŞÜÂÎÛ“”",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    // Mandarin Chinese in simplified characters: a preview row since 2026-12-31. System
    // fonts only (src/fonts/scripts.ts, hans). The aliases send zh, zh-Hans and zh-SG here;
    // tags for traditional characters (zh-TW, zh-HK, zh-MO, zh-Hant) are not matched
    // (isTraditionalChineseTag in info.ts). Its material language is zh.
    "zh-CN": {
        code: "zh-CN",
        bcp47: "zh-CN",
        numberTag: "zh-CN",
        nativeName: "简体中文",
        flag: null,
        decimal: ".",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "“", close: "”" },
        listAnd: "和",
        csvFlavour: "comma",
        aliases: ["zh", "zh-Hans", "zh-SG"],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "hans",
        fontStack: { sans: ["PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "system-ui", "sans-serif"], display: ["PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "system-ui", "sans-serif"] },
        lineHeightSafe: 1.2,
        hyphenate: false,
        exemplarChars: "，。、：；？！（）“”《》",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "preview"
    },
    // Japanese: translated in the wave of 2026-12-31, live since v1.1.0 (unverified). Polite style. System fonts only
    // (src/fonts/scripts.ts, jpan).
    ja: {
        code: "ja",
        bcp47: "ja",
        numberTag: "ja-JP",
        nativeName: "日本語",
        flag: null,
        decimal: ".",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "「", close: "」" },
        listAnd: "と",
        csvFlavour: "comma",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "jpan",
        fontStack: { sans: ["Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Yu Gothic", "Meiryo", "Noto Sans CJK JP", "Noto Sans JP", "system-ui", "sans-serif"], display: ["Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Yu Gothic", "Meiryo", "Noto Sans CJK JP", "Noto Sans JP", "system-ui", "sans-serif"] },
        lineHeightSafe: 1.2,
        hyphenate: false,
        exemplarChars: "、。：；？！（）「」『』・ー",
        fontFallbackChars: "",
        dir: "ltr",
        legal: false,
        verified: false,
        status: "live"
    },
    // Arabic (Modern Standard Arabic): a preview row since 2027-01-01, from right to left. ASCII
    // digits and the Gregorian calendar through the number tag: the tasks show ASCII digits.
    ar: {
        code: "ar",
        bcp47: "ar",
        numberTag: "ar-u-ca-gregory-nu-latn",
        nativeName: "العربية",
        flag: null,
        decimal: ".",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "«", close: "»" },
        listAnd: "و",
        csvFlavour: "comma",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "arab",
        fontStack: { sans: ["Segoe UI", "Tahoma", "Geeza Pro", "SF Arabic", "Noto Sans Arabic", "Noto Naskh Arabic", "system-ui", "sans-serif"], display: ["Segoe UI", "Tahoma", "Geeza Pro", "SF Arabic", "Noto Sans Arabic", "Noto Naskh Arabic", "system-ui", "sans-serif"] },
        lineHeightSafe: 1.25,
        hyphenate: false,
        exemplarChars: "ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي،؛؟«»",
        fontFallbackChars: "",
        dir: "rtl",
        legal: false,
        verified: false,
        status: "preview"
    },
    // Persian: a preview row since 2027-01-01, from right to left. Without the number tag the
    // digits were Persian ones and the dates those of the Persian calendar (10 Dey 1405).
    fa: {
        code: "fa",
        bcp47: "fa",
        numberTag: "fa-u-ca-gregory-nu-latn",
        nativeName: "فارسی",
        flag: null,
        decimal: ".",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "«", close: "»" },
        listAnd: "و",
        csvFlavour: "comma",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "arab",
        fontStack: { sans: ["Segoe UI", "Tahoma", "Geeza Pro", "SF Arabic", "Noto Sans Arabic", "Noto Naskh Arabic", "system-ui", "sans-serif"], display: ["Segoe UI", "Tahoma", "Geeza Pro", "SF Arabic", "Noto Sans Arabic", "Noto Naskh Arabic", "system-ui", "sans-serif"] },
        lineHeightSafe: 1.25,
        hyphenate: false,
        exemplarChars: "آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئءؤأ\u200c،؛؟«»",
        fontFallbackChars: "",
        dir: "rtl",
        legal: false,
        verified: false,
        status: "preview"
    },
    // Hebrew: a preview row since 2027-01-01, from right to left. iw is the old code of the
    // language, which some devices still send.
    he: {
        code: "he",
        bcp47: "he",
        numberTag: "he-IL",
        nativeName: "עברית",
        flag: null,
        decimal: ".",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "״", close: "״" },
        listAnd: "ו",
        csvFlavour: "comma",
        aliases: ["iw", "iw-IL"],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "hebr",
        fontStack: { sans: ["Segoe UI", "Arial Hebrew", "SF Hebrew", "Noto Sans Hebrew", "Arial", "system-ui", "sans-serif"], display: ["Segoe UI", "Arial Hebrew", "SF Hebrew", "Noto Sans Hebrew", "Arial", "system-ui", "sans-serif"] },
        lineHeightSafe: null,
        hyphenate: false,
        exemplarChars: "אבגדהוזחטיךכלםמןנסעףפץצקרשת־׳״",
        fontFallbackChars: "",
        dir: "rtl",
        legal: false,
        verified: false,
        status: "preview"
    },
    // Hungarian: translated in the wave of 2027-01-02, live since v1.3.0 (unverified). Address with te. ő and ű: latin-ext font files (globals.css).
    hu: {
        code: "hu",
        bcp47: "hu",
        numberTag: "hu-HU",
        nativeName: "Magyar",
        flag: null,
        decimal: ",",
        pValue: "apa",
        percentSpace: "",
        minus: "−",
        quotes: { open: "„", close: "”" },
        listAnd: "és",
        csvFlavour: "semicolon",
        aliases: [],
        mediaLocale: "en",
        materialFallback: "en",
        defaultCurrency: "EUR",
        script: "latn",
        fontStack: null,
        lineHeightSafe: null,
        hyphenate: true,
        exemplarChars: "áéíóöőúüűÁÉÍÓÖŐÚÜŰ„”",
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
// it, pl, tr, ja, hu). A production build routes exactly these; the sitemap, hreflang and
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
