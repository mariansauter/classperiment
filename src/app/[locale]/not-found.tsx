import { useLocale, useTranslations } from "next-intl"

import { ErrorPageContent } from "../_screens/error-page"

// v0.26 (LANG-9): a page that calls notFound() under a language (an unknown
// task on /fr/try) shows this inside the site's header and footer, in the
// page's language. An address that matches no route (/fr/xyz, /pt-br) reaches
// the root not-found instead (src/app/not-found.tsx): a catch-all route under
// [locale] would also match /api/ws, and next start closes a WebSocket upgrade
// on any matched route (tests/wsRouteClear.test.ts).
export default function LocaleNotFound() {
    const t = useTranslations("common.errorPages")
    const locale = useLocale()

    return <ErrorPageContent title={t("notFoundTitle")} text={t("notFoundText")} homeHref={`/${locale}`} homeLabel={t("home")} />
}
