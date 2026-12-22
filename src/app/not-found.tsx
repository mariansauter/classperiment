import { getTranslations } from "next-intl/server"

import { routing, type AppLocale } from "@/lib/i18nRouting"
import { getPreferredLocale } from "@/lib/serverLocale"

import { ErrorPageContent } from "./_screens/error-page"

// v0.26 (LANG-9): an address that matches no route: outside every language
// (/pt-br, /xyz) or an unknown path under a language (/fr/xyz; there is no
// catch-all route under [locale], see src/app/[locale]/not-found.tsx). The
// root layout has no messages and no header, so the page picks its language
// as the root layout's <html lang> does (the locale cookie, then
// Accept-Language) and links to that start page. The address itself is not
// readable here: the app has no proxy or middleware that could pass it on.
async function notFoundLocale(): Promise<AppLocale> {
    try {
        return await getPreferredLocale()
    } catch (error) {
        // Next's dynamic-rendering control flow, as in the root layout
        if (error instanceof Error && "digest" in error && error.digest === "DYNAMIC_SERVER_USAGE") throw error
        return routing.defaultLocale
    }
}

export default async function RootNotFound() {
    const locale = await notFoundLocale()
    const t = await getTranslations({ locale, namespace: "common.errorPages" })

    return (
        <main id="main-content" lang={locale} className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
            <ErrorPageContent title={t("notFoundTitle")} text={t("notFoundText")} homeHref={`/${locale}`} homeLabel={t("home")} />
        </main>
    )
}
