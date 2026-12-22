// Approach–avoidance: word zoom adaptation (approach_avoidance_zoom,
// v0.18.7): the word material in both languages, frozen per language. The
// device's language at the start of a run decides the pool (de → German,
// every other language → English) and stays for the run; summaries carry
// `language` and `materialVersion`, and the class result pools both.
//
// German (aaz-de-own-v1): the specification's own lists, verbatim and in
// its order and case: 8 positive and 8 negative main nouns, 4 + 4 nouns for
// the practice only. Own teaching material compiled for this task, not
// normed: no norm values (BAWL-R or other) are claimed or embedded.
//
// English (aaz-en-own-v1): a pool of the same kind, not a translation,
// drafted under the Batch 4 English-pool rules for the owner's native check:
// everyday nouns a first-year student knows, with an initial capital like
// the German words; clearly positive or clearly negative (the negative ones
// moderately threat-related, never graphic or clinical); no colour terms,
// slang, names, diacritics, hyphens or spaces; no British/American spelling
// variants (hence no holiday/vacation or rubbish/garbage/trash) and no
// obvious homographs or false friends for German readers (hence no "Gift"
// for a present, which means poison in German, and no "Present"). Main
// positive and negative words have mean lengths within 0.5 letters of each
// other (6.0 and 5.75; German 6.375 and 6.25); the longest English word
// (Happiness, 9 letters) fits the 260-px frame at the 1.5 zoom (36 px), as
// the longest German one (Krankheit) does. Overlaps with other English pools
// mirror the German overlaps only: Fear, Pain, Loss, Grief, Accident, War
// and Quarrel stand for words the German pools share with the word tasks of
// Batch 4 (Angst, Schmerz, Verlust, Trauer, Unfall, Krieg, Streit), and Joy,
// Love, Happiness and Hatred for Freude, Liebe, Glück and Hass, which the
// German pool shares with "Assigning words quickly". "Sunshine" stands for
// Sonne because "Sun" is a key of the runtime copy (the weather task), and
// "Melody" for Musik because "music" (and "song") are English targets of
// "Word or Nonword?" (semantic priming), whose German list has no Musik:
// that overlap would exist only in English. No other English word stands in
// another task's English material. The selection is the implementer's
// judgement; no word database is used. The pool was never released, so the
// review change (Music → Melody) keeps aaz-en-own-v1.
//
// A changed word is a new material version (AAZ_MATERIAL_VERSIONS in
// taskMetadata.ts). The runtime replacement tables (runtimeCopy*.ts) must
// never change these words; the unit tests check every pool against every
// table.

import { AAZ_MATERIAL_VERSIONS } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type AazLanguage = "de" | "en"
export type AazValence = "positive" | "negative"

export interface AazWordPool {
    // the material version of the pool
    version: string
    language: AazLanguage
    // main words, eight per valence, in the specification's order: the
    // index into positive is the word's main index 0-7, negative 8-15
    positive: readonly string[]
    negative: readonly string[]
    // practice only, four per valence: practice index 0-3 and 4-7
    practicePositive: readonly string[]
    practiceNegative: readonly string[]
}

export const AAZ_POOLS: Readonly<Record<AazLanguage, AazWordPool>> = {
    de: {
        version: AAZ_MATERIAL_VERSIONS.de,
        language: "de",
        positive: ["Freude", "Liebe", "Glück", "Erfolg", "Geschenk", "Frieden", "Lachen", "Hoffnung"],
        negative: ["Schmerz", "Hass", "Angst", "Unfall", "Verlust", "Krankheit", "Betrug", "Trauer"],
        practicePositive: ["Sonne", "Kuss", "Urlaub", "Musik"],
        practiceNegative: ["Gift", "Krieg", "Müll", "Streit"]
    },
    en: {
        version: AAZ_MATERIAL_VERSIONS.en,
        language: "en",
        positive: ["Joy", "Love", "Happiness", "Success", "Peace", "Laughter", "Hope", "Kindness"],
        negative: ["Pain", "Hatred", "Fear", "Accident", "Loss", "Illness", "Betrayal", "Grief"],
        practicePositive: ["Sunshine", "Kiss", "Melody", "Picnic"],
        practiceNegative: ["Poison", "War", "Filth", "Quarrel"]
    }
}

// the material registry's spec (src/lib/tasks/material)
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const AAZ_MATERIAL_SPEC = defineMaterialSpec<AazWordPool>({
    taskName: "approach_avoidance_zoom",
    kinds: ["words"],
    variants: [
        { language: "de", version: AAZ_POOLS.de.version, material: AAZ_POOLS.de },
        { language: "en", version: AAZ_POOLS.en.version, material: AAZ_POOLS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const AAZ_LANGUAGES = AAZ_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the language of the material for a device language (frozen at the start)
export function aazLanguageOf(locale: string | null | undefined): AazLanguage {
    return variantOf(AAZ_MATERIAL_SPEC, materialLanguage(locale, AAZ_LANGUAGES)).language as AazLanguage
}

export function aazPoolOf(language: AazLanguage): AazWordPool {
    return AAZ_POOLS[language]
}

// the 16 main words in index order (0-7 positive, 8-15 negative)
export function aazMainWords(pool: AazWordPool): string[] {
    return [...pool.positive, ...pool.negative]
}

// the 8 practice words in index order (0-3 positive, 4-7 negative)
export function aazPracticeWords(pool: AazWordPool): string[] {
    return [...pool.practicePositive, ...pool.practiceNegative]
}

// the valence of a main (0-15) or practice (0-7) index
export function aazMainValence(index: number): AazValence {
    return index < 8 ? "positive" : "negative"
}
export function aazPracticeValence(index: number): AazValence {
    return index < 4 ? "positive" : "negative"
}

// every stimulus string of both pools (for the runtime-copy test)
export function allAazStimulusStrings(): string[] {
    return (Object.values(AAZ_POOLS) as AazWordPool[]).flatMap((pool) => [...aazMainWords(pool), ...aazPracticeWords(pool)])
}
