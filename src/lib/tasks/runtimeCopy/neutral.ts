// Rendered strings that need no runtime copy in any language: the smoke
// coverage gate, the English template (scripts/i18n/runtimeCopyTemplate.ts)
// and the development miss log (runtimeLocalization.tsx) skip them. Moved
// here from tests/smoke.ts in v0.22.0 (Batch 7, B1) so the browser code can
// share the list; the content is unchanged.

// Rendered strings that are intentionally identical in German (units, shared
// abbreviations, proper names, psychology jargon kept in English by convention).
// Never add translatable English copy here — add a runtimeCopy entry instead.
// Compared against the trimmed rendered string.
export const RUNTIME_COPY_LOCALE_NEUTRAL: string[] = [
    "ms",
    "ms/min",
    "OK",
    // attentional-blink lag conditions ("Lag" is the German term of art too)
    "Lag 2",
    "Lag 4",
    "Lag 8",
    // letter-stream / letter-digit stimulus examples
    "T M P",
    "X K R",
    "2G",
    "A4",
    "(A, E, I...)",
    "(B, C, D...)",
    // Cowan's K formula fragments
    "K =",
    "K ≈"
]

export const LOCALE_NEUTRAL_PATTERNS = [
    // digits, punctuation, math symbols, arrows, units-free glyph runs
    /^[^a-z]*$/i,
    // keyboard key labels such as [R], [F], [J]
    /^\[[a-z]\]$/i
]

export function isLocaleNeutral(value: string): boolean {
    const trimmed = value.trim()

    if (trimmed.length <= 1) return true
    if (LOCALE_NEUTRAL_PATTERNS.some((pattern) => pattern.test(trimmed))) return true

    return RUNTIME_COPY_LOCALE_NEUTRAL.includes(trimmed)
}
