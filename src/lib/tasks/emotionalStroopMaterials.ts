// Emotional Stroop task (emotional_stroop, v0.18.2): the word material and
// the four colours, frozen. Students see the task as "Words in Colour".
//
// German pool "estroop-de-1" (binding): the specification's own 24 words in
// four sets of six, verbatim and in its order, initial capital as written,
// never upper-cased: E1 and E2 negative / threat-related, N1 and N2 neutral
// household and office objects. Own, unnormed teaching material: no BAWL-R
// or other norm values are used or embedded; frequency, arousal, personal
// relevance and semantic cohesion are uncontrolled, as the specification
// says. Own count of the letters: E1 6.33, E2 7.33 (negative 6.83), N1 7.17,
// N2 6.33 (neutral 6.75); the longest words have 9 letters (the limit is
// 10); no colour term.
//
// English pool "estroop-en-1" (owner decision of 2026-10-21: the device
// locale decides the material; drafted by the implementer for the owner's
// native check): its own pool of the same kind, not a word-for-word
// translation. The same four sets of six nouns with an initial capital;
// E1 holds "Danger" and "Loss", the two words the translated content note
// names (as the German note names Gefahr and Verlust from E1). Selected by
// judgement, without norms: everyday words a first-year student knows, no
// slang, no graphic or clinical words, no proper names, no colour terms
// (also none of orange, lime, rose, violet, olive, plum, gold, silver, cream,
// navy, coral), no diacritics, hyphens or spaces, no British/American
// spelling variants, and no word that is also a key of the task (no "Key",
// no "Box", which is also a verb of fighting, no "Mug", also a verb of
// robbing). Letters: E1 5.17, E2 6.00 (negative 5.58), N1 5.83, N2 6.17
// (neutral 6.00): the categories are 0.42 letters apart, every set is within
// 1 letter of every other; the longest words have 8 letters. Where a
// German word has a close everyday counterpart it is used (Danger, Attack,
// Panic, Threat, Fear, Loss; Accident, Fright, Grief, Menace, Failure;
// Window, Carpet, Folder, Drawer, Cup, Calendar; Curtain, Binder, Shelf,
// Crate); "Harm" stands for Gewalt (Violence would make E2 two letters
// longer than E1), "Stapler" for Klammer and "Cushion" for Schlüssel. A
// changed word is a new material version (ES_MATERIAL_VERSIONS).
//
// The colours are the specification's: Blau #2563EB, Grün #15803D, Orange
// #C2410C, Violett #7E22CE, on a light neutral panel in both themes, in the
// fixed field order F G H J from left to right. The runtime replacement
// tables (runtimeCopy*.ts) must never change a stimulus string: the unit
// tests check both pools and the practice string.

import { ES_COLOUR_IDS, ES_MATERIAL_VERSIONS, ES_SET_IDS, type EsColourId, type EsSetId } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type EsLanguage = "de" | "en"
export type EsCategory = "neg" | "neu"

export interface EsMaterial {
    version: string
    // the language of the words (the device locale at the start of the run)
    language: EsLanguage
    // the four sets of six words, index 0 to 5 in the specification's order
    sets: Readonly<Record<EsSetId, readonly string[]>>
}

export const ES_MATERIALS: Readonly<Record<EsLanguage, EsMaterial>> = {
    de: {
        version: ES_MATERIAL_VERSIONS.de,
        language: "de",
        sets: {
            E1: ["Gefahr", "Angriff", "Panik", "Drohung", "Furcht", "Verlust"],
            E2: ["Unfall", "Schrecken", "Gewalt", "Kummer", "Bedrohung", "Versagen"],
            N1: ["Fenster", "Teppich", "Ordner", "Schublade", "Becher", "Kalender"],
            N2: ["Schlüssel", "Gardine", "Mappe", "Klammer", "Regal", "Kiste"]
        }
    },
    en: {
        version: ES_MATERIAL_VERSIONS.en,
        language: "en",
        sets: {
            E1: ["Danger", "Attack", "Panic", "Threat", "Fear", "Loss"],
            E2: ["Accident", "Fright", "Harm", "Grief", "Menace", "Failure"],
            N1: ["Window", "Carpet", "Folder", "Drawer", "Cup", "Calendar"],
            N2: ["Curtain", "Binder", "Stapler", "Shelf", "Crate", "Cushion"]
        }
    }
}

// the practice string, three times in each colour
export const ES_PRACTICE_STRING = "####"

export interface EsColour {
    id: EsColourId
    hex: string
    // the key and the field's place (F G H J from left to right)
    key: string
    // the written name on the field; the German name comes from the runtime copy
    name: string
    // one letter in the trial codes
    code: string
}

export const ES_COLOURS: readonly EsColour[] = [
    { id: "blue", hex: "#2563EB", key: "F", name: "Blue", code: "b" },
    { id: "green", hex: "#15803D", key: "G", name: "Green", code: "g" },
    { id: "orange", hex: "#C2410C", key: "H", name: "Orange", code: "o" },
    { id: "violet", hex: "#7E22CE", key: "J", name: "Violet", code: "v" }
]

export function getEsColour(id: EsColourId): EsColour {
    return ES_COLOURS.find((colour) => colour.id === id) ?? ES_COLOURS[0]
}

export function esColourOfCode(code: string): EsColourId | null {
    return ES_COLOURS.find((colour) => colour.code === code)?.id ?? null
}

// the material registry's spec (src/lib/tasks/material)
export const ES_MATERIAL_SPEC = defineMaterialSpec<EsMaterial>({
    taskName: "emotional_stroop",
    kinds: ["words"],
    variants: [
        { language: "de", version: ES_MATERIALS.de.version, material: ES_MATERIALS.de },
        { language: "en", version: ES_MATERIALS.en.version, material: ES_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const ES_LANGUAGES = ES_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material of a run: German devices get the German pool, every other
// locale the English one
export function esLanguageOf(locale: string | null | undefined): EsLanguage {
    return variantOf(ES_MATERIAL_SPEC, materialLanguage(locale, ES_LANGUAGES)).language as EsLanguage
}

export function getEsMaterial(language: EsLanguage): EsMaterial {
    return ES_MATERIALS[language]
}

// E sets hold the negative words, N sets the neutral ones
export function esCategoryOf(set: EsSetId): EsCategory {
    return set.startsWith("E") ? "neg" : "neu"
}

export function esSetsOf(category: EsCategory): EsSetId[] {
    return ES_SET_IDS.filter((set) => esCategoryOf(set) === category)
}

// every stimulus string of a pool (and the practice string)
export function allEsStimulusStrings(material: EsMaterial): string[] {
    return [...ES_SET_IDS.flatMap((set) => material.sets[set]), ES_PRACTICE_STRING]
}

// the mean number of letters of a list of words
export function esMeanLetters(words: readonly string[]): number {
    return words.length > 0 ? words.reduce((sum, word) => sum + [...word].length, 0) / words.length : 0
}

// the colour ids in field order (the unit tests check that they equal
// ES_COLOUR_IDS, the order of the keys F G H J)
export const ES_COLOUR_ORDER: readonly EsColourId[] = ES_COLOURS.map((colour) => colour.id)
export const ES_FIELD_KEYS: ReadonlyArray<readonly string[]> = ES_COLOUR_IDS.map((id) => [getEsColour(id).key.toLowerCase()])
