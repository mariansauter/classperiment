"use client"

import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"

import { Link, usePathname } from "@/lib/i18nNavigation"
import { routing } from "@/lib/i18nRouting"
import { LOCALE_REGISTRY, isStartPagePath, showsUnverifiedNotice } from "@/lib/locale"
import { cn } from "@/lib/utils"

// v0.23: a language that no native speaker has read yet goes live with this
// line (owner decision of 2026-11-10) and is checked live. One line under
// the header, in the language of the page, with a link to the same page in
// the default language. A student reads it once on the consent page, where a
// join link or QR code lands; not on instructions, task, result or a try run:
// those pages size the task from the header and the room below it. English
// and German never render it.
//
// v0.27: on the start page the line sits below the join band, which stays
// flush under the header. The layout's instance ("header") leaves the start
// page out; the start page renders its own ("startPage"), as wide as the band.
export function UnverifiedTranslationNotice({ placement = "header" }: { placement?: "header" | "startPage" }) {
    const locale = useLocale()
    const pathname = usePathname() ?? "/"
    const searchParams = useSearchParams()
    const t = useTranslations("common.unverifiedTranslation")

    if (!showsUnverifiedNotice(locale, pathname)) return null
    const onStartPage = isStartPagePath(pathname)
    if (placement === "header" ? onStartPage : !onStartPage) return null

    const queryString = searchParams?.toString()
    const target = routing.defaultLocale
    const { bcp47 } = LOCALE_REGISTRY[target]

    return (
        // an aside: a landmark of its own between the header and the main content
        <aside
            data-unverified-translation=""
            className={cn(
                "w-full bg-amber-50 text-amber-950",
                placement === "header"
                    ? "border-b border-amber-200"
                    : // full width out of the page container: the colour and the bottom
                      // hairline are spread shadows clipped to the line's height
                      "relative [box-shadow:0_0_0_100vmax_#fffbeb] [clip-path:inset(0_-100vmax)] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-amber-200 after:[box-shadow:0_0_0_100vmax_#fde68a] after:[clip-path:inset(0_-100vmax)]"
            )}
        >
            <p className={cn("text-xs leading-relaxed", placement === "header" ? "mx-auto max-w-[1180px] px-4 py-2 sm:px-6 lg:px-8" : "py-2")}>
                {t("text")}{" "}
                <Link href={queryString ? `${pathname}?${queryString}` : pathname} locale={target} hrefLang={bcp47} className="font-semibold underline underline-offset-2 hover:text-amber-800">
                    {t("switch")}
                </Link>
            </p>
        </aside>
    )
}
