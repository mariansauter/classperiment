// Emotional word memory and semantic relatedness (emotional_word_memory,
// v0.18.8), shown to students as "Remembering a word list": the word
// material of both languages. The device's language at the start of a run
// decides which pool it gets (German devices the German one, every other
// locale the English one), frozen for the run; the summary records
// `language` and `materialVersion`, and the class result pools both.
//
// German (ewm-de-own-v1): the specification's own pool, verbatim and in its
// base order: twelve moderately threat-related negative words, twelve
// neutral words of one theme (tools and hardware), twelve unrelated neutral
// everyday words, and the practice words "Schachtel" and "Wiese". Own,
// unnormed teaching material: word frequency, arousal and relatedness are
// not matched.
//
// English (ewm-en-own-v1): its own pool of the same kind, drafted by the
// implementer for the owner's native check, not a translation and not
// normed (no word database was used). The same counts and structure: twelve
// moderately threat-related negative nouns (none graphic or clinical),
// twelve tool and hardware nouns (one coherent theme), twelve unrelated
// everyday nouns, two neutral practice words; initial capitals as in the
// German pool; one word each, no diacritics, hyphens or spaces, no colour
// terms, no British/American spelling variants, homographs avoided where an
// everyday alternative exists (Saw, File, Plane, Nut, Screw, Drill and Vice
// for Säge, Feile, Hobel, Mutter, Schraube, Bohrer and Schraubstock were
// left out for that reason). Where a German word has a plain English
// counterpart it was taken, unless that would add a word overlap (below).
// The mean lengths of the three English groups (5.9, 6.3 and 5.8 letters)
// lie within half a letter of each other, as the German ones do (5.9, 6.1,
// 6.3); the longest English word, "Screwdriver", fits one line at 32 CSS
// px on a 320 px phone like the German "Schraubstock".
//
// Overlaps with other English pools only mirror the German pools: Danger,
// Fear, Loss, Panic, Cup, Cloud, Candle and the practice word Meadow stand
// in "Two Highlighted Words" / "Two Words and a Dot" (their German pools
// share Gefahr, Angst, Verlust, Panik, Tasse, Wolke, Kerze and Wiese);
// Pliers, Coat and Candle stand in "Remembering Words" (serial_position;
// its German pool shares Zange, Mantel and Kerze); Cloud, Bridge, Candle and
// the example word Compass stand in "Word or Nonword?" (semantic_priming;
// its German pool shares Wolke, Brücke, Kerze and Kompass). Words that
// would add an overlap the German pool lacks were replaced: "Hammer",
// "Guitar", "Valley" and "Bottle" stand in semantic_priming's English pool
// while Hammer, Geige, Insel and Schachtel are not in its German one, so
// the pool takes "Wrench", "Trumpet", "Forest" and the practice word
// "Basket"; "Island" (for Insel) is in serial_position's English pool and
// "Violin" (for Geige) a key of serial_position's runtime copy.
//
// No stimulus string may equal a key of a runtime-copy table (the German
// interface rewrites matching text nodes; tests/emotionalWordMemory.test.ts
// checks both pools). The words are rendered exactly as listed, every one
// in its own lang element.

import { EWM_MATERIAL_VERSIONS } from "./taskMetadata"
import { localeInfo, materialLanguage } from "../locale"
import { defineMaterialSpec, isMaterialLanguageOf, variantOf } from "./material/resolve"

export type EwmLanguage = "de" | "en"
// the three word groups: negative / threat, neutral / tools, neutral / mixed
export type EwmCategory = "neg" | "tool" | "mixed"
export const EWM_CATEGORIES: readonly EwmCategory[] = ["neg", "tool", "mixed"]
// the letter of a group in the item ids (N1 ... N12, T1 ... T12, M1 ... M12)
export const EWM_CATEGORY_CODES: Readonly<Record<EwmCategory, "N" | "T" | "M">> = { neg: "N", tool: "T", mixed: "M" }

export interface EwmMaterial {
    language: EwmLanguage
    materialVersion: string
    // the three pools in their base order (twelve words each)
    groups: Readonly<Record<EwmCategory, readonly string[]>>
    // the two practice words, shown in this order; never scored
    practice: readonly [string, string]
    // the example word of the instructions page (in no pool)
    preview: string
}

export const EWM_MATERIALS: Readonly<Record<EwmLanguage, EwmMaterial>> = {
    de: {
        language: "de",
        materialVersion: EWM_MATERIAL_VERSIONS.de,
        groups: {
            neg: ["Gefahr", "Angst", "Unfall", "Drohung", "Verlust", "Panik", "Angriff", "Flucht", "Alarm", "Schreck", "Schaden", "Not"],
            tool: ["Hammer", "Zange", "Säge", "Bohrer", "Feile", "Hobel", "Meißel", "Schraube", "Nagel", "Mutter", "Dübel", "Schraubstock"],
            mixed: ["Fenster", "Wolke", "Tasse", "Geige", "Insel", "Mantel", "Teppich", "Kalender", "Brücke", "Kerze", "Schublade", "Fahrrad"]
        },
        practice: ["Schachtel", "Wiese"],
        preview: "Kompass"
    },
    en: {
        language: "en",
        materialVersion: EWM_MATERIAL_VERSIONS.en,
        groups: {
            neg: ["Danger", "Fear", "Accident", "Threat", "Loss", "Panic", "Attack", "Injury", "Alarm", "Fright", "Damage", "Emergency"],
            tool: ["Wrench", "Pliers", "Chisel", "Mallet", "Clamp", "Hinge", "Rivet", "Trowel", "Toolbox", "Hacksaw", "Screwdriver", "Dowel"],
            mixed: ["Window", "Cloud", "Cup", "Trumpet", "Forest", "Coat", "Carpet", "Calendar", "Bridge", "Candle", "Drawer", "Bicycle"]
        },
        practice: ["Basket", "Meadow"],
        preview: "Compass"
    }
}

// the material registry's spec (src/lib/tasks/material)
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const EWM_MATERIAL_SPEC = defineMaterialSpec<EwmMaterial>({
    taskName: "emotional_word_memory",
    kinds: ["words"],
    variants: [
        { language: "de", version: EWM_MATERIALS.de.materialVersion, material: EWM_MATERIALS.de },
        { language: "en", version: EWM_MATERIALS.en.materialVersion, material: EWM_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const EWM_LANGUAGES = EWM_MATERIAL_SPEC.variants.map((variant) => variant.language)

// German devices get the German pool, every other locale the English one
export function ewmLanguageOf(locale: string | null | undefined): EwmLanguage {
    return variantOf(EWM_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, EWM_LANGUAGES)).language as EwmLanguage
}

export function isEwmLanguage(value: unknown): value is EwmLanguage {
    return isMaterialLanguageOf(EWM_MATERIAL_SPEC, value)
}

export function ewmMaterialFor(language: EwmLanguage): EwmMaterial {
    return EWM_MATERIALS[language]
}

// the material of a stored language, the German one for anything else
export function ewmMaterialOf(language: unknown): EwmMaterial {
    return EWM_MATERIALS[isEwmLanguage(language) ? language : "de"]
}

// the 36 study words in the base order of the summary's codes: the negative
// words, then the tool words, then the mixed words (base position 1 ... 36)
export function ewmTargets(material: EwmMaterial): string[] {
    return EWM_CATEGORIES.flatMap((category) => [...material.groups[category]])
}

// the words of a pool by group, for the resolution and the projector's panel
export function ewmGroupsOfLanguage(language: EwmLanguage): Array<{ category: EwmCategory; words: readonly string[] }> {
    return EWM_CATEGORIES.map((category) => ({ category, words: EWM_MATERIALS[language].groups[category] }))
}

// every stimulus string of a material (the fit check and the tests)
export function ewmAllWords(material: EwmMaterial): string[] {
    return [...ewmTargets(material), ...material.practice, material.preview]
}

// the item id of a base position (1 ... 36): N1 ... N12, T1 ... T12, M1 ... M12
export function ewmItemId(basePosition: number): string {
    const index = basePosition - 1
    const category = EWM_CATEGORIES[Math.floor(index / 12)] ?? "neg"
    return `${EWM_CATEGORY_CODES[category]}${(index % 12) + 1}`
}
