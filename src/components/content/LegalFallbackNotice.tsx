import type { ReactNode } from "react"
import { getTranslations } from "next-intl/server"

import type { PageId } from "@/content"
import { importMessagesFile, type MessageTree } from "@/lib/i18nMessages"
import { localeInfo, type AppLocale } from "@/lib/locale"

// v0.22.0 (Batch 7, module C; DECISIONS-B7 §10): a page whose text is not in
// the page's language. Rendered only then, so /en and /de stay exactly as
// they were. The content block carries the language of its text; a legal
// page (privacy, legal notice, accessibility) also shows the notice that
// only the English and German versions exist and the German one is binding,
// with a link to each (labels: the languages' own names from the registry).

const LINKED_LOCALES = ["de", "en"] as const

// the notice sentence's language: the page's when the locale's own messages
// file has it, else English (the merged messages fill in English's sentence)
function hasOwnNotice(own: MessageTree | null): boolean {
    const common = own?.common
    return typeof common === "object" && common !== null && typeof common.legalFallbackNotice === "string" && common.legalFallbackNotice !== ""
}

export async function LegalFallbackNotice({ page, locale }: { page: PageId; locale: AppLocale }) {
    const t = await getTranslations({ locale, namespace: "common" })
    const noticeLocale: AppLocale = hasOwnNotice(await importMessagesFile(locale)) ? locale : "en"

    return (
        <div className="flex justify-center pt-6">
            <aside
                role="note"
                data-legal-fallback-notice=""
                className="w-full max-w-4xl rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
                <p className="font-medium" lang={localeInfo(noticeLocale).bcp47}>{t("legalFallbackNotice")}</p>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {LINKED_LOCALES.map((code) => (
                        <a
                            key={code}
                            href={`/${code}/${page}`}
                            lang={localeInfo(code).bcp47}
                            hrefLang={localeInfo(code).bcp47}
                            className="font-medium underline underline-offset-4 hover:text-amber-950"
                        >
                            {localeInfo(code).nativeName}
                        </a>
                    ))}
                </p>
            </aside>
        </div>
    )
}

// The frame around a page in fallback: the notice for a legal page, and the
// content block with the language of its text. Without fallback the page
// is returned as it is. markContent={false} leaves the lang attributes to the
// page (news: its chrome and its entries can be in different languages), so
// the frame then adds only the notice, if any.
export function ContentFallbackFrame({
    page,
    locale,
    contentLocale,
    fallback,
    legalNotice,
    markContent = true,
    children
}: {
    page: PageId
    locale: AppLocale
    contentLocale: AppLocale
    fallback: boolean
    legalNotice: boolean
    markContent?: boolean
    children: ReactNode
}) {
    if (!fallback) return children
    if (!markContent && !legalNotice) return children
    if (!markContent) {
        return (
            <div className="flex flex-1 flex-col">
                <LegalFallbackNotice page={page} locale={locale} />
                {children}
            </div>
        )
    }

    return (
        <div className="flex flex-1 flex-col">
            {legalNotice && <LegalFallbackNotice page={page} locale={locale} />}
            <div lang={localeInfo(contentLocale).bcp47} data-page-content="" className="flex flex-1 flex-col">
                {children}
            </div>
        </div>
    )
}
