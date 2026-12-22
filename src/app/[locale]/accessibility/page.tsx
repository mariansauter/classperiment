import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import AccessibilityPage from "../../_screens/accessibility-page"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.accessibility" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: pageAlternates("/accessibility", segment)
    }
}

export default async function LocalizedAccessibilityPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    return <AccessibilityPage locale={resolveAppLocale((await params).locale)} />
}
