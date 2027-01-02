import "./globals.css"

import localFont from "next/font/local"

import { UmamiScript } from "@/components/analytics/UmamiScript"
import { dataScriptFor } from "@/fonts/scripts"
import { routing, type AppLocale } from "@/lib/i18nRouting"
import { dirAttribute, localeInfo } from "@/lib/locale"
import { getPreferredLocale } from "@/lib/serverLocale"

// Mock type system, self-hosted (committed woff2, latin subset covers German;
// the latin-ext files for Polish, Turkish and Hungarian are declared in globals.css, so no
// other page preloads them):
// Space Grotesk for display headings, Public Sans for body, IBM Plex Mono for
// session codes and metric values. No CDN request (Google-Fonts hotlinking is
// a GDPR problem in Germany) and builds stay deterministic.
const publicSans = localFont({
    src: "../fonts/PublicSans-Variable-latin.woff2",
    display: "swap",
    variable: "--font-sans"
})

const spaceGrotesk = localFont({
    src: "../fonts/SpaceGrotesk-Variable-latin.woff2",
    display: "swap",
    variable: "--font-display"
})

const plexMono = localFont({
    src: [
        { path: "../fonts/IBMPlexMono-Regular-latin.woff2", weight: "400", style: "normal" },
        { path: "../fonts/IBMPlexMono-SemiBold-latin.woff2", weight: "600", style: "normal" }
    ],
    display: "swap",
    variable: "--font-mono"
})

// WCAG 3.1.1: the SSR paint must already carry the real document language —
// LangSync only corrects the live DOM after hydration, so /de would announce
// with English pronunciation on first load. The root layout sits above the
// [locale] segment and the next-intl proxy is not active in this setup
// (proxy.ts is not picked up alongside src/), so the URL locale is not
// reachable here; the locale cookie (written by the locale switcher) and
// Accept-Language are the request signals available — the same resolution
// the bare redirect stubs (/, /impressum, ...) use. The [locale] layout
// corrects any URL-vs-header mismatch before first paint.
async function resolveDocumentLang(): Promise<AppLocale> {
    try {
        return await getPreferredLocale()
    } catch (error) {
        // Rethrow Next's dynamic-rendering control flow (static prerenders of
        // stub routes must bail to request-time rendering, not swallow it).
        if (error instanceof Error && "digest" in error && error.digest === "DYNAMIC_SERVER_USAGE") {
            throw error
        }
        return routing.defaultLocale
    }
}

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const lang = await resolveDocumentLang()
    // v0.22.0: data-script only for a script that is not Latin (src/fonts/scripts.ts),
    // so en and de pages keep their markup
    const dataScript = dataScriptFor(localeInfo(lang).script)
    // the same for dir: only a page that runs from right to left has the attribute
    const dir = dirAttribute(lang)

    return (
        <html lang={lang} className={`${publicSans.variable} ${spaceGrotesk.variable} ${plexMono.variable}`} {...(dataScript ? { "data-script": dataScript } : {})} {...(dir ? { dir } : {})}>
            <body className="flex min-h-screen flex-col bg-background font-sans text-foreground selection:bg-primary/20">
                {children}
                {/* cookieless usage analytics; renders nothing unless configured at build time */}
                <UmamiScript />
            </body>
        </html>
    )
}
