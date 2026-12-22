import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import LandingPage from "../_screens/landing-page"

import { ScreenSuspenseBoundary } from "@/components/ui/screen-suspense-boundary"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"

// per-screen tab title (WCAG 2.4.2). The layout's title.template does not
// apply to the page of its own segment, so the suffix is composed here.
// v0.27: title and description say what Classperiment is (owner decision of
// 2026-11-15); the page now speaks to everyone, not only to students.
export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "pages.landing" })
    const tMeta = await getTranslations({ locale, namespace: "meta" })

    return {
        title: `${t("metaTitle")} | ${tMeta("appName")}`,
        description: t("metaDescription"),
        alternates: pageAlternates("", segment)
    }
}

// The page reads no query string on the server. /?code=… is forwarded in
// the browser by the join band (see landing-page.tsx), because the forward
// depends on the session saved in that browser.
export default async function LocalizedLandingPage({
    params
}: {
    params: Promise<{ locale: string }>
}) {
    const locale = resolveAppLocale((await params).locale)
    setRequestLocale(locale)

    return (
        <ScreenSuspenseBoundary>
            <LandingPage locale={locale} />
        </ScreenSuspenseBoundary>
    )
}
