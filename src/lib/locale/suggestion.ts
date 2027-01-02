import { LOCALE_REGISTRY, type AppLocale } from "./registry"
import { isKnownLocale, isTraditionalChineseTag, matchKnownLocale } from "./info"

// v0.23 (owner's decision of 2026-11-13): with three or more languages the
// header shows a language menu instead of two flags, and a student who
// follows the lecturer's link lands on a page in the lecturer's language.
// When the device prefers another language that the site has, one line under
// the header offers it, in that language. The line is shown until it is
// closed or a language is picked in the menu. Relative imports only.

// The sentence, the link and the close label of each language, in that
// language (the reader may not understand the page's own).
export const LOCALE_SUGGESTION_TEXTS: Readonly<Record<string, { text: string; action: string; close: string }>> = {
    en: { text: "This page is also available in English.", action: "Switch to English", close: "Close" },
    de: { text: "Diese Seite gibt es auch auf Deutsch.", action: "Zu Deutsch wechseln", close: "Schließen" },
    fr: { text: "Cette page existe aussi en français.", action: "Passer au français", close: "Fermer" },
    es: { text: "Esta página también está disponible en español.", action: "Cambiar a español", close: "Cerrar" },
    it: { text: "Questa pagina è disponibile anche in italiano.", action: "Passa all’italiano", close: "Chiudi" },
    "pt-BR": { text: "Esta página também está disponível em português.", action: "Mudar para português", close: "Fechar" },
    el: { text: "Αυτή η σελίδα είναι διαθέσιμη και στα ελληνικά.", action: "Άλλαξε στα ελληνικά", close: "Κλείσιμο" },
    pl: { text: "Ta strona jest dostępna także po polsku.", action: "Przełącz na polski", close: "Zamknij" },
    tr: { text: "Bu sayfanın Türkçesi de var.", action: "Türkçeye geç", close: "Kapat" },
    "zh-CN": { text: "本页面也有简体中文版。", action: "切换到简体中文", close: "关闭" },
    ja: { text: "このページには日本語版もあります。", action: "日本語に切り替える", close: "閉じる" },
    ar: { text: "هذه الصفحة متاحة أيضًا بالعربية.", action: "الانتقال إلى العربية", close: "إغلاق" },
    fa: { text: "این صفحه به فارسی هم در دسترس است.", action: "رفتن به نسخه فارسی", close: "بستن" },
    he: { text: "הדף הזה זמין גם בעברית.", action: "מעבר לעברית", close: "סגירה" },
    hu: { text: "Ez az oldal magyarul is elérhető.", action: "Váltás magyarra", close: "Bezárás" }
}

export const LOCALE_SUGGESTION_STORAGE_KEY = "classperiment.localeSuggestion.closed"

const base = (tag: string) => tag.toLowerCase().split(/[-_]/)[0]

// The routed locale a device language stands for: the exact tag, else the
// first routed locale of the same base language ("de-AT" -> de, "pt-PT" ->
// pt-BR). A pseudo locale and a locale without a sentence are never offered.
function routedLocaleOf(deviceLanguage: string, routed: readonly string[]): AppLocale | null {
    const offered = routed.filter((code): code is AppLocale => isKnownLocale(code) && LOCALE_REGISTRY[code].status !== "pseudo" && Object.prototype.hasOwnProperty.call(LOCALE_SUGGESTION_TEXTS, code))
    const exact = offered.find((code) => code.toLowerCase() === deviceLanguage.toLowerCase())
    if (exact || isTraditionalChineseTag(deviceLanguage)) return exact ?? null
    // last an alias of the registry: an old device calls Hebrew iw
    return offered.find((code) => base(code) === base(deviceLanguage)) ?? offered.find((code) => code === matchKnownLocale(deviceLanguage)) ?? null
}

// The language to offer on a page: the first device language the site has,
// unless that is the page's own. A device whose first known language is the
// page's gets nothing, whatever follows in its list.
export function suggestedLocale(pageLocale: string, deviceLanguages: readonly unknown[], routed: readonly string[]): AppLocale | null {
    // a device in Taiwan or Hong Kong lists the bare zh after its own tag: there it does not mean simplified characters
    const traditional = deviceLanguages.some((language) => typeof language === "string" && isTraditionalChineseTag(language))
    for (const language of deviceLanguages) {
        if (typeof language !== "string" || language === "") continue
        if (traditional && language.toLowerCase() === "zh") continue
        const match = routedLocaleOf(language, routed)
        if (match) return match === pageLocale ? null : match
    }
    return null
}

// closed by the reader, or a language picked in the menu: no line any more
export function closeLocaleSuggestion(): void {
    try {
        window.localStorage.setItem(LOCALE_SUGGESTION_STORAGE_KEY, "1")
    } catch {
        // private mode or blocked storage: the line comes back on the next page, nothing else is lost
    }
}

export function isLocaleSuggestionClosed(): boolean {
    try {
        return window.localStorage.getItem(LOCALE_SUGGESTION_STORAGE_KEY) === "1"
    } catch {
        return false
    }
}
