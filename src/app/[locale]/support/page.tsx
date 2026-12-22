import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import SupportPage from "../../_screens/support-page"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.support" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: pageAlternates("/support", segment)
    }
}

export default async function LocalizedSupportPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    return <SupportPage locale={resolveAppLocale((await params).locale)} />
}
