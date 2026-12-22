// The material of valence contingency learning (valence_contingency,
// v0.18.4; students see "Assigning words quickly"): four letter strings
// (nonwords) that come before the words, three pleasant and three
// unpleasant target words, and the practice sign XXXX. Two frozen pools:
//
// - valence-own-de-v1 (the specification's own German list, verbatim): the
//   nonwords TAFEKU, BONIVA, LUMASE, RIPODA; pleasant Freude, Glück, Liebe;
//   unpleasant Ärger, Ekel, Hass.
// - valence-own-en-v1 (the English pool, drafted under the Batch 4 pool
//   rules, awaiting the native check): the nonwords TAFEKU, BOGINU, LUMASE,
//   RIPODA; pleasant Joy, Love, Happiness; unpleasant Anger, Disgust, Hate.
//   BONIVA is replaced in the English pool only, because Boniva is the brand
//   name of a widely advertised medicine in English-speaking countries; the
//   replacement keeps the initial B (the letter of the assignment code), the
//   six-letter consonant-vowel pattern and consonants no other nonword uses.
//   The six words are everyday emotion nouns of the same kind as the German
//   ones (two near-synonyms of joy and one of love; anger, disgust, hate),
//   with an initial capital as in German; both categories have a mean
//   length of 5.33 letters (German: 5.33 and 4.33). No colour words. Joy,
//   Love, Happiness and Hate mirror German words that the approach-avoidance
//   task (entry 37) shares with this list (Freude, Liebe, Glück, Hass); no
//   other overlap is added.
//
// Nothing here is normed: the selection is our own and unnormed (no BAWL-R
// or other norm file, no original stimulus files of Schmidt & De Houwer,
// 2012); name similarity or personal associations with the letter strings
// cannot be ruled out. The device locale at the start of a run picks the
// pool (de: German, every other locale: English) for the whole run. A
// changed word or letter string is a new material version. The runtime
// replacement tables (runtimeCopy*.ts) must never change these strings: the
// unit tests check it.

import { VCL_MATERIAL_VERSIONS } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type VclLanguage = "de" | "en"
// the four letter strings by their place in the specification's list
export type VclNonwordId = "a" | "b" | "c" | "d"
// P: an intended pleasant word, U: an intended unpleasant word
export type VclValence = "P" | "U"
// 1-3 the pleasant words, 4-6 the unpleasant words, in list order
export type VclTargetId = 1 | 2 | 3 | 4 | 5 | 6

export const VCL_NONWORD_IDS: readonly VclNonwordId[] = ["a", "b", "c", "d"]
export const VCL_TARGET_IDS: readonly VclTargetId[] = [1, 2, 3, 4, 5, 6]
// the letter of each nonword in the assignment codes (VCL_SPLITS): the
// initial of its German string (T TAFEKU, B BONIVA, L LUMASE, R RIPODA)
export const VCL_NONWORD_CODES: Readonly<Record<VclNonwordId, "T" | "B" | "L" | "R">> = { a: "T", b: "B", c: "L", d: "R" }

export interface VclMaterial {
    version: string
    // the language of the words (not of the device)
    language: VclLanguage
    nonwords: Readonly<Record<VclNonwordId, string>>
    // the three words of each category, in list order (ids 1-3 and 4-6)
    targets: { P: readonly [string, string, string]; U: readonly [string, string, string] }
    // the neutral sign before every practice word
    practiceSign: string
}

export const VCL_MATERIALS: Readonly<Record<VclLanguage, VclMaterial>> = {
    de: {
        version: VCL_MATERIAL_VERSIONS.de,
        language: "de",
        nonwords: { a: "TAFEKU", b: "BONIVA", c: "LUMASE", d: "RIPODA" },
        targets: { P: ["Freude", "Glück", "Liebe"], U: ["Ärger", "Ekel", "Hass"] },
        practiceSign: "XXXX"
    },
    en: {
        version: VCL_MATERIAL_VERSIONS.en,
        language: "en",
        nonwords: { a: "TAFEKU", b: "BOGINU", c: "LUMASE", d: "RIPODA" },
        targets: { P: ["Joy", "Love", "Happiness"], U: ["Anger", "Disgust", "Hate"] },
        practiceSign: "XXXX"
    }
}

// the material registry's spec (src/lib/tasks/material)
export const VCL_MATERIAL_SPEC = defineMaterialSpec<VclMaterial>({
    taskName: "valence_contingency",
    kinds: ["words"],
    variants: [
        { language: "de", version: VCL_MATERIALS.de.version, material: VCL_MATERIALS.de },
        { language: "en", version: VCL_MATERIALS.en.version, material: VCL_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const VCL_LANGUAGES = VCL_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the pool of a run: German on a German device, English on every other
export function vclLanguageOf(locale: string | null | undefined): VclLanguage {
    return variantOf(VCL_MATERIAL_SPEC, materialLanguage(locale, VCL_LANGUAGES)).language as VclLanguage
}

export function vclMaterialOf(language: VclLanguage): VclMaterial {
    return VCL_MATERIALS[language] ?? VCL_MATERIALS.en
}

export function vclMaterialVersion(language: VclLanguage): string {
    return vclMaterialOf(language).version
}

// the category of a target word
export function vclValenceOfTarget(target: VclTargetId): VclValence {
    return target <= 3 ? "P" : "U"
}

// the word of a target id in a pool
export function vclTargetWord(material: VclMaterial, target: VclTargetId): string {
    return target <= 3 ? material.targets.P[target - 1] : material.targets.U[target - 4]
}

// the three target ids of a category
export function vclTargetsOf(valence: VclValence): readonly VclTargetId[] {
    return valence === "P" ? [1, 2, 3] : [4, 5, 6]
}

// every string of a pool: the nonwords, the six words, the practice sign
export function vclMaterialStrings(material: VclMaterial): string[] {
    return [...VCL_NONWORD_IDS.map((id) => material.nonwords[id]), ...material.targets.P, ...material.targets.U, material.practiceSign]
}
