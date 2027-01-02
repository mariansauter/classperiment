// Font stacks and line heights per writing system (v0.22.0). The app ships
// Latin font files only (Public Sans, Space Grotesk, IBM Plex Mono; latin
// subset, see LICENSES.md and coverage.json; the latin-ext subset for the
// letters of Polish, Turkish and Hungarian is wired in globals.css). A page in another script sets
// <html data-script="…"> (src/app/layout.tsx; only for a script that is not
// Latin, so en and de pages keep their markup), and globals.css then puts the
// system fonts of that script after the app's font: --font-script-sans and
// --font-script-display are not declared for Latin, so the stacks fall back to
// today's (system-ui). The values below are the ones globals.css declares
// (tests/fontCoverage.test.ts compares them); no new font files (Batch 7
// decision), Cyrillic files are decided when Russian is scheduled.
// Keyed by script, not by locale: the locales of one script share them. A
// registry locale in another script must carry the same values in its
// fontStack and lineHeightSafe (the leading-none value; the test checks it),
// so the registry never holds a stack nothing renders.
// Pure data, no imports.

export type FontScript = "latn" | "cyrl" | "grek" | "hans" | "jpan" | "deva" | "beng" | "arab" | "hebr"

export interface ScriptFonts {
    // the system fonts after the app's sans and display font (CSS list)
    sans: string
    display: string
    // the line height of leading-none, leading-tight and the summary tile
    // values where marks above and below the line need room; null = as today
    lineHeight: { none: number; tight: number; tile: number } | null
}

export const SCRIPT_FONTS: Readonly<Record<Exclude<FontScript, "latn">, ScriptFonts>> = {
    cyrl: {
        sans: "\"Segoe UI\", Roboto, \"Noto Sans\", system-ui",
        display: "\"Segoe UI\", Roboto, \"Noto Sans\", system-ui",
        lineHeight: null
    },
    grek: {
        sans: "\"Segoe UI\", Roboto, \"Noto Sans\", system-ui",
        display: "\"Segoe UI\", Roboto, \"Noto Sans\", system-ui",
        lineHeight: null
    },
    hans: {
        sans: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", \"Noto Sans SC\", \"Source Han Sans SC\", system-ui, sans-serif",
        display: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", \"Noto Sans SC\", \"Source Han Sans SC\", system-ui, sans-serif",
        lineHeight: { none: 1.2, tight: 1.35, tile: 1.25 }
    },
    jpan: {
        sans: "\"Hiragino Sans\", \"Hiragino Kaku Gothic ProN\", \"Yu Gothic UI\", \"Yu Gothic\", Meiryo, \"Noto Sans CJK JP\", \"Noto Sans JP\", system-ui, sans-serif",
        display: "\"Hiragino Sans\", \"Hiragino Kaku Gothic ProN\", \"Yu Gothic UI\", \"Yu Gothic\", Meiryo, \"Noto Sans CJK JP\", \"Noto Sans JP\", system-ui, sans-serif",
        lineHeight: { none: 1.2, tight: 1.35, tile: 1.25 }
    },
    deva: {
        sans: "\"Nirmala UI\", \"Kohinoor Devanagari\", \"Noto Sans Devanagari\", Mangal, system-ui",
        display: "\"Nirmala UI\", \"Kohinoor Devanagari\", \"Noto Sans Devanagari\", Mangal, system-ui",
        lineHeight: { none: 1.25, tight: 1.4, tile: 1.35 }
    },
    beng: {
        sans: "\"Nirmala UI\", \"Kohinoor Bangla\", \"Noto Sans Bengali\", Vrinda, system-ui",
        display: "\"Nirmala UI\", \"Kohinoor Bangla\", \"Noto Sans Bengali\", Vrinda, system-ui",
        lineHeight: { none: 1.25, tight: 1.4, tile: 1.35 }
    },
    // The app's sans, display and mono are named again for these two scripts
    // (globals.css), without the Arial that next/font puts behind them.
    arab: {
        sans: "\"Segoe UI\", Tahoma, \"Geeza Pro\", \"SF Arabic\", \"Noto Sans Arabic\", \"Noto Naskh Arabic\", system-ui, sans-serif",
        display: "\"Segoe UI\", Tahoma, \"Geeza Pro\", \"SF Arabic\", \"Noto Sans Arabic\", \"Noto Naskh Arabic\", system-ui, sans-serif",
        lineHeight: { none: 1.25, tight: 1.4, tile: 1.35 }
    },
    hebr: {
        sans: "\"Segoe UI\", \"Arial Hebrew\", \"SF Hebrew\", \"Noto Sans Hebrew\", Arial, system-ui, sans-serif",
        display: "\"Segoe UI\", \"Arial Hebrew\", \"SF Hebrew\", \"Noto Sans Hebrew\", Arial, system-ui, sans-serif",
        lineHeight: null
    }
}

// the data-script value of <html> for a script: none for Latin
export function dataScriptFor(script: string): string | null {
    return script === "latn" || !(script in SCRIPT_FONTS) ? null : script
}

// What the inline script of the [locale] layout adds after it has corrected
// the lang attribute: the root layout sets data-script from the cookie or
// Accept-Language, which can differ from the language of the page. Empty
// while no enabled language has a script of its own, so the en and de pages
// keep their markup.
export function dataScriptSyncSnippet(pageScript: string, enabledScripts: readonly string[]): string {
    if (!enabledScripts.some((script) => dataScriptFor(script) !== null)) return ""
    const own = dataScriptFor(pageScript)
    return own
        ? `;document.documentElement.setAttribute("data-script",${JSON.stringify(own)})`
        : `;document.documentElement.removeAttribute("data-script")`
}
