"use client"

import { useLocale, useTranslations } from "next-intl"

import type { AppLocale } from "@/lib/i18nRouting"
import { tutorialHref, type TutorialSlug } from "@/lib/tutorials"
import { cn } from "@/lib/utils"
import { resolveAppLocale } from "@/lib/locale"

// Small "Video: <title>" link from a place in the app to the matching video
// on /tutorials. New tab: the dashboard and the create form keep their state
// in memory, and a navigation would throw it away.
export function TutorialInlineLink({ slug, className }: { slug: TutorialSlug; className?: string }) {
    const locale: AppLocale = resolveAppLocale(useLocale())
    const t = useTranslations("pages.tutorials")

    return (
        <a
            href={tutorialHref(locale, slug)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
                "text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground",
                className
            )}
        >
            {t("inlineLink", { title: t(`videos.${slug}.title`) })}
        </a>
    )
}
