// The material of Probabilistic category learning: weather prediction
// (weather_prediction, v0.17.7), material version weather-own-de-v1 (the
// English interface: weather-own-en-v1, the same symbols and table): four
// own black symbols (circle, triangle, square, plus), a separate star for
// the practice, self-drawn sun and rain signs with their written names, and
// the specification's own probability table. The internal cues 1-4 carry the
// construction weights -2, -1, +1, +2 only to build the table: a combination
// has P(sun) = (4 + the sum of its weights) / 8. A combination is written as
// the presence of cue 1/2/3/4 ("0011": cues 3 and 4) and coded as one number
// 8·c1 + 4·c2 + 2·c3 + c4 (1 to 14; 0000 and 1111 never occur). The table is
// not a reproduction of the norm table of Knowlton, Squire & Gluck (1994).
// A changed symbol, weight or count is a new version. Relative imports only
// (the numbers in taskMetadata.ts, the locale helpers, the material registry).

import { WP_CUE_MAPPINGS, WP_MATERIAL_VERSIONS, WP_STRUCTURE, WP_SYMBOLS } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, isMaterialVersionOf, variantOf } from "./material/resolve"

export type WpSymbol = (typeof WP_SYMBOLS)[number]
export type WpCueMapping = (typeof WP_CUE_MAPPINGS)[number]
// the weather of a trial and a prediction: sun or rain
export type WpWeather = "S" | "R"

// the construction weights of the internal cues 1 to 4
export const WP_WEIGHTS = [-2, -1, 1, 2] as const

export interface WpCombination {
    // 8·c1 + 4·c2 + 2·c3 + c4
    code: number
    // the presence of cue 1/2/3/4, "0011"
    bits: string
    cues: readonly boolean[]
    weightSum: number
    // sunny outcomes of the 8 occurrences
    sunCount: number
    pSun: number
    // the more frequent category; null for the two 50/50 combinations
    majority: WpWeather | null
}

// the specification's table, verbatim: the combination and its sunny
// outcomes of 8 (the unit tests check it against the weights)
const TABLE: ReadonlyArray<readonly [string, number]> = [
    ["0001", 6],
    ["0010", 5],
    ["0011", 7],
    ["0100", 3],
    ["0101", 5],
    ["0110", 4],
    ["0111", 6],
    ["1000", 2],
    ["1001", 4],
    ["1010", 3],
    ["1011", 5],
    ["1100", 1],
    ["1101", 3],
    ["1110", 2]
]

export const WP_COMBINATIONS: readonly WpCombination[] = TABLE.map(([bits, sunCount]) => {
    const cues = bits.split("").map((bit) => bit === "1")
    const half = WP_STRUCTURE.PER_COMBINATION / 2
    return {
        code: parseInt(bits, 2),
        bits,
        cues,
        weightSum: cues.reduce((sum, present, index) => sum + (present ? WP_WEIGHTS[index] : 0), 0),
        sunCount,
        pSun: sunCount / WP_STRUCTURE.PER_COMBINATION,
        majority: sunCount > half ? "S" : sunCount < half ? "R" : null
    }
})

export function wpCombinationByCode(code: number): WpCombination | undefined {
    return WP_COMBINATIONS.find((combination) => combination.code === code)
}

// the complementary combination: every cue present in one is absent in the
// other (0011 and 1100); it gets the opposite weather at each occurrence
export function complementOf(code: number): number {
    return 15 - code
}

// the two 50/50 combinations (0110, 1001): no more frequent category
export const WP_TIE_CODES: readonly number[] = WP_COMBINATIONS.filter((combination) => combination.majority === null).map((combination) => combination.code)

export function isTieCode(code: number): boolean {
    return WP_TIE_CODES.includes(code)
}

// --- the symbols of the cues ------------------------------------------------------

export function isWpCueMapping(value: unknown): value is WpCueMapping {
    return typeof value === "string" && (WP_CUE_MAPPINGS as readonly string[]).includes(value)
}

// "circle-triangle-square-plus" → the symbols of cues 1 to 4, or null
export function parseCueMapping(value: unknown): WpSymbol[] | null {
    if (!isWpCueMapping(value)) return null
    return value.split("-") as WpSymbol[]
}

// the fixed screen place (0 to 3, left to right) of a symbol
export function placeOfSymbol(symbol: WpSymbol): number {
    return WP_SYMBOLS.indexOf(symbol)
}

// the cards of a combination by screen place: the symbol of a place whose
// cue is present, null for an empty place
export function cardsOf(mapping: readonly WpSymbol[], cues: readonly boolean[]): Array<WpSymbol | null> {
    return WP_SYMBOLS.map((symbol) => {
        const cue = mapping.indexOf(symbol)
        return cue >= 0 && cues[cue] ? symbol : null
    })
}

// --- versions ---------------------------------------------------------------------------

// The material registry's spec (src/lib/tasks/material): the symbols are the
// same in both languages, only the version follows the interface language,
// and the class pools both
export const WP_MATERIAL_SPEC = defineMaterialSpec<null>({
    taskName: "weather_prediction",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: WP_MATERIAL_VERSIONS.de, material: null },
        { language: "en", version: WP_MATERIAL_VERSIONS.en, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
})

const WP_LANGUAGES = WP_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material version of the interface language (English for every
// language but German)
export function wpMaterialVersion(locale: string | null | undefined): string {
    return variantOf(WP_MATERIAL_SPEC, materialLanguage(locale, WP_LANGUAGES)).version
}

export function isWpMaterialVersion(value: unknown): value is string {
    return isMaterialVersionOf(WP_MATERIAL_SPEC, value)
}

// the weather hits of the rule "always the more frequent category, one fixed
// category on both 50/50 combinations" over all 112 answered trials: the
// fixed table makes it exactly 76 for every prepared sequence
export function majorityRuleHits(): number {
    return WP_COMBINATIONS.reduce((sum, combination) => sum + Math.max(combination.sunCount, WP_STRUCTURE.PER_COMBINATION - combination.sunCount), 0)
}

// 76 / 112 = 67.86 %, the labelled line of the weather figure
export const WP_MAJORITY_RULE_PCT = Number(((majorityRuleHits() / WP_STRUCTURE.MAIN_TRIALS) * 100).toFixed(2))
