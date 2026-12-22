"use client"

import { useSyncExternalStore } from "react"

import { GLOBAL_ERROR_TEXTS, globalErrorLocale, type GlobalErrorLocale } from "@/lib/globalErrorTexts"

// v0.26 (LANG-9): the last resort when the root layout itself fails. It
// replaces the root layout, so there are no messages, no fonts and no
// stylesheet guarantee: plain inline styles and the texts of
// common.errorPages (src/lib/globalErrorTexts.ts). The language comes from
// the address (/fr/...), else the browser, else English.
const noSubscription = () => () => undefined
const clientLocale = () => globalErrorLocale(window.location.pathname, navigator.language)
const serverLocale = (): GlobalErrorLocale => "en"

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    const locale = useSyncExternalStore(noSubscription, clientLocale, serverLocale)
    const texts = GLOBAL_ERROR_TEXTS[locale]

    return (
        <html lang={locale}>
            <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f6f7fb", color: "#151b2e" }}>
                <main style={{ maxWidth: "36rem", margin: "0 auto", padding: "4rem 1rem", textAlign: "center" }}>
                    <h1 style={{ fontSize: "1.75rem", margin: "0 0 1rem" }}>{texts.title}</h1>
                    <p style={{ lineHeight: 1.6, margin: "0 0 1.5rem" }}>{texts.text}</p>
                    <p style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center", margin: 0 }}>
                        <button type="button" onClick={() => reset()} style={{ font: "inherit", padding: "0.6rem 1.2rem", borderRadius: "0.75rem", border: "1px solid #1d4ed8", background: "#1d4ed8", color: "#ffffff", cursor: "pointer" }}>
                            {texts.retry}
                        </button>
                        <a href={`/${locale}`} style={{ padding: "0.6rem 1.2rem", borderRadius: "0.75rem", border: "1px solid #5b6b8f", color: "#151b2e" }}>
                            {texts.home}
                        </a>
                    </p>
                </main>
            </body>
        </html>
    )
}
