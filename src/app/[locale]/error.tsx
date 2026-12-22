"use client"

import { useLocale, useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"

import { ErrorPageContent } from "../_screens/error-page"

// v0.26 (LANG-9): an uncaught error in a page under a language, inside the
// site's header and footer, in the page's language: retry or go home
export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    const t = useTranslations("common.errorPages")
    const locale = useLocale()

    return (
        <ErrorPageContent title={t("errorTitle")} text={t("errorText")} homeHref={`/${locale}`} homeLabel={t("home")}>
            <Button type="button" size="lg" onClick={() => reset()}>{t("retry")}</Button>
        </ErrorPageContent>
    )
}
