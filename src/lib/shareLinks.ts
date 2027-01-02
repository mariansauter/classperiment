import { ENABLED_LOCALES } from "./locale/enabled"
import { DEFAULT_LOCALE, type AppLocale } from "./locale/registry"

// The locale of a link a lecturer hands on: the join link and its QR code
// (the dashboard and the projector view), the lesson preset link and the
// publication link (v0.22.0, Batch 7 module E). The dashboard's own locale
// when this build routes it, else English. A production build routes the
// live locales (v1.3.0: en, de, fr, es, pt-BR, it, pl, tr, ja, hu), so a link keeps the
// dashboard's language: students join in it and can switch (as en and de
// since v0.1; a French dashboard hands on a French join link). A preview
// build also routes its preview locales. A link never
// names a locale its own build cannot open. Runs on the client; relative
// imports only.
export function shareLocale(locale: unknown, enabled: readonly string[] = ENABLED_LOCALES): AppLocale {
    return typeof locale === "string" && enabled.includes(locale) ? (locale as AppLocale) : DEFAULT_LOCALE
}
