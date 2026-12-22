import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import ImpressumPage from "../../_screens/impressum-page"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.impressum" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: pageAlternates("/impressum", segment)
    }
}

export default async function LocalizedImpressumPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    return <ImpressumPage locale={resolveAppLocale((await params).locale)} />
}
