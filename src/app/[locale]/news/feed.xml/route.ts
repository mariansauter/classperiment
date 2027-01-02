import { NextResponse } from "next/server"

import { buildNewsFeed } from "@/lib/news"
import { ENABLED_LOCALES, resolveAppLocale, type AppLocale } from "@/lib/locale"

// The Atom feed of the news page, one per language (/de/news/feed.xml,
// /en/news/feed.xml), built from the same entries as the page. Static: the
// entries are data in the repository and change only with a release. Only
// the locales this build routes exist (production: the live ones, en, de,
// fr, es, pt-BR, it, pl, tr, ja and hu); any other segment is a 404 (v0.22.0; before,
// /fr/news/feed.xml gave the English feed).
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
    return ENABLED_LOCALES.map((locale) => ({ locale }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
    const requested = (await params).locale
    const locale: AppLocale = resolveAppLocale(requested)

    return new NextResponse(buildNewsFeed(locale), {
        headers: {
            "Content-Type": "application/atom+xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600"
        }
    })
}
