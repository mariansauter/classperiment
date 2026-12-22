import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import NewsPage from "../../_screens/news-page"
import { newsFeedPath } from "@/lib/news"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.news" })

    // absolute through the layout's metadataBase
    return {
        title: t("title"),
        description: t("description"),
        alternates: {
            ...pageAlternates("/news", segment),
            types: { "application/atom+xml": newsFeedPath(locale) }
        }
    }
}

export default async function LocalizedNewsPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)
    return <NewsPage locale={locale} />
}
