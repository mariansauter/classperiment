import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { RequestsWishlist } from "@/components/requests/RequestsWishlist"
import { orderOpenWishes, type WishlistArea, type WishlistText, type WishlistWish } from "@/components/requests/wishlist"
import {
    FEATURE_REQUESTS,
    FEATURE_REQUEST_AREAS,
    countFeatureRequests,
    featureRequestTextLocale,
    type FeatureRequestEntry
} from "@/lib/featureRequests"
import type { AppLocale } from "@/lib/i18nRouting"
import { localeInfo, pickText, resolveAppLocale, type Localized } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

// the same contact as on the accessibility statement and the legal notice
const CONTACT_EMAIL = "marian.sauter@uni-ulm.de"

// A wishlist text in the page's language, with the lang attribute it needs:
// none while it has its own wording in the page's locale (en and de always),
// else the language it falls back to. The attribute travels only when there
// is a language to name, so /en and /de carry none.
function text(value: Localized<string>, locale: AppLocale): WishlistText {
    const shown = featureRequestTextLocale(value, locale)
    return shown === locale ? { text: pickText(value, locale) } : { text: pickText(value, locale), lang: localeInfo(shown).bcp47 }
}

function wishOf(entry: FeatureRequestEntry, locale: AppLocale): WishlistWish {
    return {
        id: entry.id,
        status: entry.status,
        title: text(entry.title, locale),
        description: text(entry.description, locale),
        ...(entry.buildNote ? { buildNote: text(entry.buildNote, locale) } : {}),
        ...(entry.status === "notPlanned" && entry.reason ? { reason: text(entry.reason, locale) } : {}),
        requests: entry.requests,
        ...(entry.status === "built" && entry.builtIn ? { builtIn: entry.builtIn } : {}),
        ...(entry.status === "built" && entry.taskName ? { tryHref: `/${locale}/try/${entry.taskName}` } : {})
    }
}

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "pages.requests" })

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
        alternates: pageAlternates("/requests", segment)
    }
}

// The wishlist: paradigms (and a few platform features) that colleagues
// asked for, with the state of each wish (lib/featureRequests.ts). v0.29
// layout (design handoff of 2026-11-15): intro with "Submit a wish" and the
// status card, a search, then "Open", "Built" (one disclosure card holding
// the areas, closed by default) and "Not planned" (only while such a wish
// exists), and a closing band. Every wish, its texts and its task link are in
// the server HTML (native <details>, so they open without JavaScript); the
// client part adds the search, "Expand all", "Details" and the dialog.
// Linked from the header menu and the footer.
export default async function RequestsPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)

    const counts = countFeatureRequests()
    // "Open": planned first, then requested; inside each by requests, then file order
    const open = orderOpenWishes(FEATURE_REQUESTS).map((entry) => wishOf(entry, locale))
    // areas without a built wish are not rendered
    const areas: WishlistArea[] = FEATURE_REQUEST_AREAS
        .map((area) => ({
            id: area.id,
            label: text(area.label, locale),
            ...(area.note ? { note: text(area.note, locale) } : {}),
            wishes: FEATURE_REQUESTS.filter((entry) => entry.area === area.id && entry.status === "built").map((entry) => wishOf(entry, locale))
        }))
        .filter((area) => area.wishes.length > 0)
    const notPlanned = FEATURE_REQUESTS.filter((entry) => entry.status === "notPlanned").map((entry) => wishOf(entry, locale))

    return (
        <RequestsWishlist
            contactEmail={CONTACT_EMAIL}
            counts={{ total: counts.total, built: counts.built, open: counts.requested + counts.planned, notPlanned: counts.notPlanned }}
            open={open}
            areas={areas}
            notPlanned={notPlanned}
        />
    )
}
