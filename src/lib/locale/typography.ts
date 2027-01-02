// Typography per language as a rule table (v0.22.0, Batch 7; moved here from
// tests/messagesTypography.test.ts in X2, so a further language adds one
// entry line in this data file instead of editing a test). Read by that test
// only: no app code imports this file, so no bundle carries it. Pure data and
// relative-import-free like registry.ts; it deliberately is not a field of
// LocaleInfo (the registry shape is frozen).
//
// en and de keep a number and its unit on one line: a no-break space (U+00A0)
// between a digit and %, as v0.21.3 did for the English task library and
// v0.22.0 for the remaining 46 texts (DECISIONS-B7 §11 (c)). The same rule
// for €, s and ms is in the table but not enforced: making it so changes about
// 390 more texts, which is outside the six allowed deviations of this round
// (owner's word). French: a narrow no-break space (U+202F) before ; : ! ? %,
// a DRAFT that applies once fr.json has texts (the proof-reading of Batch 8
// confirms it, DECISIONS-B7 §13). Spanish: to be decided, so no rule. Scope:
// the message files and the page texts in src/content/<page>/<locale>.ts.
//
// Adding a language: one line in LOCALE_TYPOGRAPHY, for example
//     it: { status: "undecided", rules: [] },
// ("undecided" checks nothing; "draft" checks once the language has texts of
// its own; "settled" always). scripts/i18n/checkLanguageDiff.cjs allows
// changes inside LOCALE_TYPOGRAPHY only.

export interface TypographyRule {
    id: string
    // what must not occur (a breakable space where the rule wants another)
    breakable: RegExp
    // the rule is checked (else only counted in the test output)
    enforced: boolean
    note: string
}

export interface LocaleTypography {
    status: "settled" | "draft" | "undecided"
    rules: TypographyRule[]
}

const DIGIT_UNIT = (unit: string) => new RegExp(`\\d (?:${unit})(?![\\p{L}\\d])`, "gu")

export const NBSP_RULES: TypographyRule[] = [
    { id: "nbsp-percent", breakable: /\d %/g, enforced: true, note: "digit, U+00A0, %" },
    { id: "nbsp-euro", breakable: /\d €/g, enforced: false, note: "digit, U+00A0, € (not enforced: owner's word)" },
    { id: "nbsp-seconds", breakable: DIGIT_UNIT("s"), enforced: false, note: "digit, U+00A0, s (not enforced: owner's word)" },
    { id: "nbsp-milliseconds", breakable: DIGIT_UNIT("ms"), enforced: false, note: "digit, U+00A0, ms (not enforced: owner's word)" }
]

export const FR_NNBSP_RULES: TypographyRule[] = [
    { id: "nnbsp-before-punctuation", breakable: /[  ][;:!?%]/g, enforced: true, note: "U+202F before ; : ! ? % (draft, Batch 8 proof-reading)" }
]

// one entry per registered locale that is not a pseudo locale; a further
// locale without one counts as undecided (tests/messagesTypography.test.ts
// requires the live ones, en, de, fr, es, pt-BR, it, pl, tr, ja and hu, and accepts
// registered codes only)
export const LOCALE_TYPOGRAPHY: Record<string, LocaleTypography> = {
    en: { status: "settled", rules: NBSP_RULES },
    de: { status: "settled", rules: NBSP_RULES },
    fr: { status: "draft", rules: FR_NNBSP_RULES },
    es: { status: "undecided", rules: [] },
    "pt-BR": { status: "undecided", rules: [] },
    it: { status: "undecided", rules: [] },
    el: { status: "undecided", rules: [] },
    pl: { status: "undecided", rules: [] },
    tr: { status: "undecided", rules: [] },
    "zh-CN": { status: "undecided", rules: [] },
    ja: { status: "undecided", rules: [] },
    ar: { status: "undecided", rules: [] },
    fa: { status: "undecided", rules: [] },
    he: { status: "undecided", rules: [] },
    hu: { status: "undecided", rules: [] }
}
