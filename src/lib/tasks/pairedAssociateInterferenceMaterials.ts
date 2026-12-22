// Proactive and retroactive interference with A–B, A–C word pairs
// (paired_associate_interference, v0.19.1), shown to students as
// "Remembering word pairs": the word material of both languages. The
// device's language at the start of a run decides which pool it gets
// (German devices the German one, every other locale the English one),
// frozen for the run; the summary records `language` and
// `materialVersion`, and the class result pools both.
//
// Both pools are own, unnormed teaching material chosen by judgement (no
// word database, no norms): 20 units of a cue word and two second words
// (w1 for the first list, w2 for the second) in four sets of five (S1-S4,
// units 01-20 as in the specification's table), plus two practice pairs.
// Frequent, concrete, imageable nouns with an initial capital; within a
// unit the cue, w1 and w2 start with different letters and have no visible
// relation; w1 and w2 differ by at most two letters; cue words have 3-8
// letters, second words (the practice ones too) 5-8, so the typo pass holds
// for every target; no umlaut, ß, hyphen or space; no two words of a pool
// one edit apart; no word stands in another task's material, text or code
// string, none is a key of a runtime-copy table, and none is a category
// example of entry 44's draft pools (retrieval-induced forgetting).
// tests/pairedAssociateInterference.test.ts checks every rule.
//
// German (pai-de-1): the specification's pool, verbatim. English (pai-en-1):
// its own list of the same kind (not a translation), drafted for the
// owner's native check; no British/American spelling variants and no
// obvious homographs. A changed word is a new material version.
//
// The words are rendered exactly as listed, every one in its own lang
// element.

import { PAI_MATERIAL_VERSIONS } from "./taskMetadata"
import { localeInfo, materialLanguage } from "../locale"
import { defineMaterialSpec, isMaterialLanguageOf, variantOf } from "./material/resolve"

export type PaiLanguage = "de" | "en"

// one unit of the table: the cue word, its second word in the first list
// (w1) and in the second list (w2); set 0-3 = S1-S4, id 1-20 = Nr. 01-20
export interface PaiUnit {
    id: number
    set: number
    cue: string
    w1: string
    w2: string
}

export interface PaiPracticePair {
    cue: string
    response: string
}

export interface PaiMaterial {
    language: PaiLanguage
    materialVersion: string
    // the 20 units in the order of the table (S1 01-05, S2 06-10, S3 11-15, S4 16-20)
    units: readonly PaiUnit[]
    // the two practice pairs, shown and asked in this order; never scored
    practice: readonly [PaiPracticePair, PaiPracticePair]
}

// [cue, w1, w2] per unit, 01 to 20
type UnitRow = readonly [string, string, string]

function unitsOf(rows: readonly UnitRow[]): PaiUnit[] {
    return rows.map(([cue, w1, w2], index) => ({ id: index + 1, set: Math.floor(index / 5), cue, w1, w2 }))
}

const DE_UNITS: readonly UnitRow[] = [
    // S1
    ["Zebra", "Schere", "Bagger"],
    ["Fuchs", "Waffel", "Sessel"],
    ["Ziege", "Brille", "Rakete"],
    ["Biber", "Pfanne", "Kreisel"],
    ["Frosch", "Schwamm", "Honig"],
    // S2
    ["Kamel", "Schal", "Ampel"],
    ["Igel", "Fernrohr", "Stempel"],
    ["Dachs", "Ballon", "Gurke"],
    ["Pinguin", "Brezel", "Zitrone"],
    ["Delfin", "Hantel", "Tablett"],
    // S3
    ["Pyramide", "Flasche", "Murmel"],
    ["Vulkan", "Laterne", "Magnet"],
    ["Oase", "Trichter", "Karton"],
    ["Kaktus", "Banane", "Zwiebel"],
    ["Tanne", "Pizza", "Fackel"],
    // S4
    ["Ritter", "Kutsche", "Treppe"],
    ["Zauberer", "Globus", "Schaufel"],
    ["Matrose", "Teekanne", "Rucksack"],
    ["Zirkus", "Puppe", "Sanduhr"],
    ["Schnecke", "Paddel", "Weste"]
]

const EN_UNITS: readonly UnitRow[] = [
    // S1
    ["Zebra", "Scissors", "Pancake"],
    ["Beaver", "Waffle", "Sweater"],
    ["Goat", "Umbrella", "Rattle"],
    ["Eagle", "Saucepan", "Battery"],
    ["Turtle", "Crayon", "Mustard"],
    // S2
    ["Camel", "Sponge", "Flute"],
    ["Hedgehog", "Suitcase", "Tomato"],
    ["Owl", "Balloon", "Cucumber"],
    ["Penguin", "Robot", "Muffin"],
    ["Dolphin", "Shovel", "Whistle"],
    // S3
    ["Igloo", "Toaster", "Marble"],
    ["Volcano", "Lantern", "Magnet"],
    ["Windmill", "Feather", "Puzzle"],
    ["Cactus", "Pizza", "Onion"],
    ["Giraffe", "Banana", "Chimney"],
    // S4
    ["Kangaroo", "Teacup", "Peanut"],
    ["Wizard", "Globe", "Hammock"],
    ["Sailor", "Puppet", "Doorbell"],
    ["Circus", "Hanger", "Tractor"],
    ["Snail", "Canoe", "Ribbon"]
]

export const PAI_MATERIALS: Readonly<Record<PaiLanguage, PaiMaterial>> = {
    de: {
        language: "de",
        materialVersion: PAI_MATERIAL_VERSIONS.de,
        units: unitsOf(DE_UNITS),
        practice: [{ cue: "Wal", response: "Hocker" }, { cue: "Lama", response: "Kelle" }]
    },
    en: {
        language: "en",
        materialVersion: PAI_MATERIAL_VERSIONS.en,
        units: unitsOf(EN_UNITS),
        practice: [{ cue: "Whale", response: "Mitten" }, { cue: "Llama", response: "Saucer" }]
    }
}

// the material registry's spec (src/lib/tasks/material)
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const PAI_MATERIAL_SPEC = defineMaterialSpec<PaiMaterial>({
    taskName: "paired_associate_interference",
    kinds: ["words"],
    variants: [
        { language: "de", version: PAI_MATERIALS.de.materialVersion, material: PAI_MATERIALS.de },
        { language: "en", version: PAI_MATERIALS.en.materialVersion, material: PAI_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const PAI_LANGUAGES = PAI_MATERIAL_SPEC.variants.map((variant) => variant.language)

// German devices get the German pool, every other locale the English one
export function paiLanguageOf(locale: string | null | undefined): PaiLanguage {
    return variantOf(PAI_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, PAI_LANGUAGES)).language as PaiLanguage
}

export function isPaiLanguage(value: unknown): value is PaiLanguage {
    return isMaterialLanguageOf(PAI_MATERIAL_SPEC, value)
}

// the material of a stored language, the German one for anything else
export function paiMaterialOf(language: unknown): PaiMaterial {
    return PAI_MATERIALS[isPaiLanguage(language) ? language : "de"]
}

// the unit with a table number (1-20)
export function paiUnit(material: PaiMaterial, id: number): PaiUnit {
    const unit = material.units[id - 1]
    if (!unit || unit.id !== id) throw new Error(`no unit ${id}`)
    return unit
}

// every word of a pool: the 20 cues, the 20 w1, the 20 w2 and the four
// practice words (64 distinct words)
export function paiAllWords(material: PaiMaterial): string[] {
    return [
        ...material.units.map((unit) => unit.cue),
        ...material.units.map((unit) => unit.w1),
        ...material.units.map((unit) => unit.w2),
        ...material.practice.flatMap((pair) => [pair.cue, pair.response])
    ]
}

// the second words of a pool (the practice responses included): the
// targets of the questions, 5-8 letters each
export function paiSecondWords(material: PaiMaterial): string[] {
    return [...material.units.flatMap((unit) => [unit.w1, unit.w2]), ...material.practice.map((pair) => pair.response)]
}

// a pair as one text ("Zebra – Schere"): the screen reader's live region,
// the projector's example and the result's explanation
export function paiPairText(cue: string, word: string): string {
    return `${cue} – ${word}`
}

// every pair string a run of this pool can show (both lists and the practice)
export function paiAllPairTexts(material: PaiMaterial): string[] {
    return [
        ...material.units.flatMap((unit) => [paiPairText(unit.cue, unit.w1), paiPairText(unit.cue, unit.w2)]),
        ...material.practice.map((pair) => paiPairText(pair.cue, pair.response))
    ]
}

// the projector's example (the specification's: unit 07, Igel / Hedgehog)
export const PAI_EXAMPLE_UNIT_ID = 7
