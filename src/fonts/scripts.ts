// Font stacks and line heights per writing system (v0.22.0). The app ships
// Latin font files only (Public Sans, Space Grotesk, IBM Plex Mono; latin
// subset, see LICENSES.md and coverage.json). A page in another script sets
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

export type FontScript = "latn" | "cyrl" | "hans" | "deva" | "beng"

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
    hans: {
        sans: "\"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", \"Source Han Sans SC\", system-ui",
        display: "\"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", \"Source Han Sans SC\", system-ui",
        lineHeight: null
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
    }
}

// the data-script value of <html> for a script: none for Latin
export function dataScriptFor(script: string): string | null {
    return script === "latn" || !(script in SCRIPT_FONTS) ? null : script
}
