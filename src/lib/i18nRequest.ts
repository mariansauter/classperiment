import { getRequestConfig } from "next-intl/server"

import { createMessageFallback, createMessagesOnError, mergeLocaleMessages, type MessageTree } from "./i18nMessages"
import { ASCII_DIGITS, isRtlLocale, resolveAppLocale } from "./locale"

// a missing key is reported once per process (development only)
const onError = createMessagesOnError()

// English underneath every other locale: loaded once when this module is
// first evaluated (not a static import, see the request config), so the
// merge below normally needs no further await
let EN: MessageTree | null = null
const englishReady: Promise<MessageTree> = import("../../messages/en.json").then((loaded) => {
    EN = loaded.default as MessageTree
    return EN
})
// next-intl's fallback: the English text for a key the page's locale lacks
// (before English is loaded, never in practice, the key's last segment)
let fallback: { english: MessageTree; fallback: ReturnType<typeof createMessageFallback> } | null = null
const getMessageFallback: ReturnType<typeof createMessageFallback> = (info) => {
    const english = EN ?? {}
    if (!fallback || fallback.english !== english) fallback = { english, fallback: createMessageFallback(english) }
    return fallback.fallback(info)
}

// v0.22.0 (Batch 7, module A): exactly one awaited import of the locale's own
// file, as in v0.21. S0's loader awaited English and the locale file in turn
// (and English once more for the fallback), so the config resolved a few
// microtasks later and the prerendered pages streamed their identical RSC
// rows in another order (the head row earlier). A static import of en.json
// shifts it the other way (an English page's own import then finds the
// module loaded). Hence: English preloaded above and merged synchronously,
// the locale file imported as before; the stream order equals v0.21.3's. The
// merge itself is mergeLocaleMessages() in i18nMessages.ts, the same step
// loadMessages() takes (tests/messagesMerge.test.ts compares the two).
export default getRequestConfig(async ({ requestLocale }) => {
    const locale = resolveAppLocale(await requestLocale)
    let own: MessageTree | null
    try {
        own = (await import(`../../messages/${locale}.json`)).default as MessageTree
    } catch {
        // a locale without a file (the pseudo locale): English underneath only
        own = null
    }

    return {
        locale,
        // Arabic, Persian, Hebrew only: the number format their messages name
        ...(isRtlLocale(locale) ? { formats: ASCII_DIGITS } : {}),
        messages: mergeLocaleMessages(locale, own, EN ?? (await englishReady)),
        onError,
        getMessageFallback
    }
})
