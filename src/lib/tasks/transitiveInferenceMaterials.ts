// The material of Transitive inference: learning a hidden order
// (transitive_inference, v0.16.9), material version transitive-six-de-v1
// (the English interface: transitive-six-en-v1, the same names): six
// invented names that form one fixed ranking per person, and the practice
// pair. The names are our own; they carry no meaning in German or English
// and are shown as plain text on identical neutral cards. The rank letters
// A to F are internal names of the analysis and never shown during
// learning or the test. A changed name is a new version. Relative imports
// only (the numbers in taskMetadata.ts, the locale helpers, the material
// registry).

import { TI_MATERIAL_VERSIONS } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, isMaterialVersionOf, variantOf } from "./material/resolve"

// the six names of the ranking (the order here is no rank: each device
// draws the ranks at random)
export const TI_NAMES = ["Naro", "Veku", "Pali", "Tumo", "Sefi", "Loda"] as const
export type TiName = (typeof TI_NAMES)[number]

// the practice pair: Zavi ranks higher than Meko (never a name of the ranking)
export const TI_PRACTICE = { higher: "Zavi", lower: "Meko" } as const

// Japanese pages show Mupe for the lower name: Meko is close to a coarse word
// there. The pair id ZM, the records and the six names of the ranking stay.
export const TI_PRACTICE_JA = { higher: "Zavi", lower: "Mupe" } as const

export function tiPracticeFor(locale: string): { higher: string; lower: string } {
    return locale === "ja" ? TI_PRACTICE_JA : TI_PRACTICE
}

// the six ranks, A the highest
export const TI_RANKS = ["A", "B", "C", "D", "E", "F"] as const
export type TiRank = (typeof TI_RANKS)[number]

// the kinds of pairs: trained neighbours (distance 1), untrained inner
// pairs (BD and CE at distance 2, BE at distance 3: no endpoint A or F), and
// untrained pairs with an endpoint
export type TiPairType = "neighbour" | "inner" | "endpoint"

export interface TiPairDefinition {
    // the two ranks, the higher first ("BD": B over D)
    id: string
    higher: TiRank
    lower: TiRank
    type: TiPairType
    // the rank distance
    distance: number
}

function pairOf(id: string, type: TiPairType): TiPairDefinition {
    const higher = id[0] as TiRank
    const lower = id[1] as TiRank
    return { id, higher, lower, type, distance: TI_RANKS.indexOf(lower) - TI_RANKS.indexOf(higher) }
}

// the five trained neighbouring pairs, in rank order
export const TI_NEIGHBOUR_PAIRS: readonly TiPairDefinition[] = ["AB", "BC", "CD", "DE", "EF"].map((id) => pairOf(id, "neighbour"))
// the three untrained inner pairs (the primary transfer value)
export const TI_INNER_PAIRS: readonly TiPairDefinition[] = ["BD", "BE", "CE"].map((id) => pairOf(id, "inner"))
// the seven untrained pairs with an endpoint (a control category)
export const TI_ENDPOINT_PAIRS: readonly TiPairDefinition[] = ["AC", "AD", "AE", "AF", "BF", "CF", "DF"].map((id) => pairOf(id, "endpoint"))
export const TI_TEST_PAIRS: readonly TiPairDefinition[] = [...TI_INNER_PAIRS, ...TI_NEIGHBOUR_PAIRS, ...TI_ENDPOINT_PAIRS]
// the practice pair's id in the records ("ZM": Zavi over Meko)
export const TI_PRACTICE_PAIR_ID = "ZM"

export function tiPairById(id: string): TiPairDefinition | undefined {
    return TI_TEST_PAIRS.find((pair) => pair.id === id)
}

// The material registry's spec (src/lib/tasks/material): the invented names
// are the same in both languages, only the version follows the interface
// language, and the class pools both
export const TI_MATERIAL_SPEC = defineMaterialSpec<null>({
    taskName: "transitive_inference",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: TI_MATERIAL_VERSIONS.de, material: null },
        { language: "en", version: TI_MATERIAL_VERSIONS.en, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
})

const TI_LANGUAGES = TI_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material version of the interface language (English for every
// language but German)
export function tiMaterialVersion(locale: string | null | undefined): string {
    return variantOf(TI_MATERIAL_SPEC, materialLanguage(locale, TI_LANGUAGES)).version
}

export function isTiMaterialVersion(value: unknown): value is string {
    return isMaterialVersionOf(TI_MATERIAL_SPEC, value)
}
