import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import CodebookPage from "../../_screens/codebook-page"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "pages.codebook" })

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
        alternates: pageAlternates("/codebook", segment)
    }
}

// The codebook of the class CSV (v0.25.0): public, server rendered, linked
// from the dashboard next to "Download Class CSV"
export default async function LocalizedCodebookPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)
    return <CodebookPage locale={locale} />
}
