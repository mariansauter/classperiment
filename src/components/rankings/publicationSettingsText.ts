// The one line that describes a publication's settings on the rankings and
// the compare page (v0.25.0): "Standard settings", the fields that differ
// from the task's defaults with their values, or "Settings not recorded".
// Plain functions, no client code: both pages render on the server.

import type { useTranslations } from "next-intl"

import { localiseDecimal } from "@/lib/locale/format"
import { formatPublicationSettings, type PublicationSettingsStatus } from "@/lib/publicationSettings"

type Translate = ReturnType<typeof useTranslations>

// a task's field label or option name, the English text when the key is missing
function translateOr(translate: Translate, key: string | undefined, fallback: string): string {
    if (!key) return fallback
    try {
        if (typeof translate.has === "function" && !translate.has(key as never)) return fallback
        return translate(key as never)
    } catch {
        return fallback
    }
}

export function publicationSettingsText(status: PublicationSettingsStatus, translate: Translate, locale: string): string {
    if (status.kind === "standard") return translate("pages.rankings.settings.standard" as never)
    if (status.kind === "notRecorded") return translate("pages.rankings.settings.notRecorded" as never)
    const list = formatPublicationSettings(status.fields, {
        translate: (key, fallback) => translateOr(translate, key, fallback),
        // settings are whole numbers, shown without grouping as on the
        // create page; a decimal would get the language's mark
        formatNumber: (value) => localiseDecimal(String(value), locale)
    }).join(" · ")
    return translate((status.kind === "different" ? "pages.rankings.settings.different" : "pages.rankings.settings.recorded") as never, { list } as never)
}
