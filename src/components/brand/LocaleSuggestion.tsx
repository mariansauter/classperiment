"use client"

import { useLocale } from "next-intl"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { X } from "lucide-react"

import { Link, usePathname } from "@/lib/i18nNavigation"
import { routing } from "@/lib/i18nRouting"
import { closeLocaleSuggestion, isLocaleSuggestionClosed, isTaskFlowPath, LOCALE_REGISTRY, LOCALE_SUGGESTION_TEXTS, suggestedLocale, type AppLocale } from "@/lib/locale"

// v0.23 (owner's decision of 2026-11-13): one line under the header that
// offers the page in the device's language when that differs from the page's
// and the site has it. The line is written in the offered language. Not on
// the student's way through a task (those pages size the task from the
// header and the room below it); a join link or QR code opens the consent
// page, where the line is read. Nothing is rendered on the server.
export function LocaleSuggestion() {
    const locale = useLocale()
    const pathname = usePathname() ?? "/"
    const searchParams = useSearchParams()
    const [offer, setOffer] = useState<AppLocale | null>(null)

    useEffect(() => {
        // the device's languages exist only in the browser
        const languages = typeof navigator === "undefined" ? [] : navigator.languages?.length ? navigator.languages : [navigator.language]
        const next = isLocaleSuggestionClosed() ? null : suggestedLocale(locale, languages, routing.locales)
        // eslint-disable-next-line react-hooks/set-state-in-effect -- read from the browser after mount
        setOffer(next)
    }, [locale])

    if (!offer || isTaskFlowPath(pathname)) return null

    const texts = LOCALE_SUGGESTION_TEXTS[offer]
    const { bcp47 } = LOCALE_REGISTRY[offer]
    const queryString = searchParams?.toString()

    return (
        <div role="note" data-locale-suggestion="" lang={bcp47} className="w-full border-b border-sky-200 bg-sky-50 text-sky-950">
            <div className="mx-auto flex max-w-[1180px] items-start gap-3 px-4 py-2 text-xs leading-relaxed sm:px-6 lg:px-8">
                <p className="min-w-0 flex-1">
                    {texts.text}{" "}
                    <Link href={queryString ? `${pathname}?${queryString}` : pathname} locale={offer} hrefLang={bcp47} className="font-semibold underline underline-offset-2 hover:text-sky-800">
                        {texts.action}
                    </Link>
                </p>
                <button
                    type="button"
                    aria-label={texts.close}
                    onClick={() => {
                        closeLocaleSuggestion()
                        setOffer(null)
                    }}
                    className="-my-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sky-900 transition-colors hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            </div>
        </div>
    )
}
