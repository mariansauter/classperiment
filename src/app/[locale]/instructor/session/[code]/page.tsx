import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { resolveAppLocale } from "@/lib/locale"


// per-screen tab title (WCAG 2.4.2); the locale layout appends "| Classperiment"
export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string; code: string }>
}): Promise<Metadata> {
    const { locale, code } = await params
    const t = await getTranslations({
        locale: resolveAppLocale(locale),
        namespace: "pages.instructorSession"
    })

    return { title: `${t("header.badge")} ${code.toUpperCase()}` }
}

export { default } from "../../../../_screens/instructor/session/session-page"
