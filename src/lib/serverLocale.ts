import { getRequestLocale } from "./server/resolveLocale"
import type { AppLocale } from "./i18nRouting"

// The locale the unprefixed redirect stubs send a visitor to and the root
// layout's <html lang> guess: cookie cognimize_locale > Accept-Language (by
// q since v0.22.0) > English, among the locales this build routes. A
// wrapper since v0.22.0: the one resolver is src/lib/server/resolveLocale.ts.
export async function getPreferredLocale(): Promise<AppLocale> {
    return getRequestLocale()
}

export function buildSearchString(searchParams?: Record<string, string | string[] | undefined>) {
    if (!searchParams) return ""

    const params = new URLSearchParams()

    for (const [key, value] of Object.entries(searchParams)) {
        if (Array.isArray(value)) {
            value.forEach((entry) => params.append(key, entry))
        } else if (typeof value === "string") {
            params.set(key, value)
        }
    }

    const query = params.toString()
    return query ? `?${query}` : ""
}
