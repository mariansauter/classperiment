import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import ResultPage from "../../_screens/result-page"

import { ScreenSuspenseBoundary } from "@/components/ui/screen-suspense-boundary"
import { resolveAppLocale } from "@/lib/locale"

// per-screen tab title (WCAG 2.4.2); the locale layout appends "| Classperiment"
export async function generateMetadata({
    params
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const t = await getTranslations({
        locale: resolveAppLocale((await params).locale),
        namespace: "pages.result"
    })

    return { title: t("eyebrow") }
}

export default function LocalizedResultPage() {
    return (
        <ScreenSuspenseBoundary>
            <ResultPage />
        </ScreenSuspenseBoundary>
    )
}
