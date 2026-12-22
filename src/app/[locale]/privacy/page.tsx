import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import PrivacyPage from "../../_screens/privacy-page"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.privacy" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: pageAlternates("/privacy", segment)
    }
}

export default async function LocalizedPrivacyPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    return <PrivacyPage locale={resolveAppLocale((await params).locale)} />
}
