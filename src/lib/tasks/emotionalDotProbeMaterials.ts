import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import { EDP_MATERIAL_VERSIONS } from "./taskMetadata"

// The word material of "Two Words and a Dot" (emotional_dot_probe, v0.18.9),
// the emotional dot probe as a methods demonstration. Two frozen pools, one
// per material language; the device locale at the start of a run chooses
// one (de -> German, every other locale -> English) and the run keeps it.
//
// German "Dot-Probe DE 1" (dot-probe-de-1): the specification's 12 pairs
// verbatim, a negative-emotional and a neutral word of the same number of
// letters each, the pairing fixed; practice pairs BUCH–HAUS and DOSE–HEFT.
// Own working categories, not normed for frequency, concreteness or
// emotional strength, no database licence (eigene, unnormierte
// Lehrmaterialien).
//
// English "Dot-Probe EN 1" (dot-probe-en-1): the 12 pairs fixed for this task
// and for "Two Highlighted Words" (emotional_attentional_blink, which keeps
// its own frozen copy; no import between the two tasks), UPPER CASE like the
// German list, at most 7 letters, equal letters within each pair: the
// negative words moderately threat- or loss-related everyday words (never
// graphic or clinical), the neutral ones concrete household objects. The
// practice pairs BOOK–LAMP and WALL–DESK come from that task's English T1
// pool. Chosen by judgement, without norms (no external word database), as
// the German pool; listed for the owner's native check.
//
// Both pools share their words with "Two Highlighted Words" (all 24 main
// words); the German one also overlaps "Classifying words" (ANGST, KRIEG,
// UNFALL, SCHMERZ, VERLUST, STREIT, ELEND), "Sorting words" (KRIEG, SCHMERZ)
// and "Names and Impressions" (STREIT, ORDNER). A changed word is a new
// material version. Relative imports only (the locale helpers, the material
// registry, the version strings in taskMetadata.ts): the unit tests load it
// directly.

export type EdpLanguage = "de" | "en"

export interface EdpPair {
    // "A" ... "L": the pair's letter in the CSV codes
    id: string
    negative: string
    neutral: string
}

export interface EdpPracticePair {
    first: string
    second: string
}

export interface EdpMaterial {
    language: EdpLanguage
    materialVersion: string
    pairs: readonly EdpPair[]
    practice: readonly EdpPracticePair[]
}

const pair = (id: string, negative: string, neutral: string): EdpPair => ({ id, negative, neutral })

// "Dot-Probe DE 1", the specification's table in its order
const DE: EdpMaterial = {
    language: "de",
    materialVersion: "dot-probe-de-1",
    pairs: [
        pair("A", "ANGST", "KABEL"),
        pair("B", "PANIK", "TASSE"),
        pair("C", "KRIEG", "REGAL"),
        pair("D", "GEFAHR", "ORDNER"),
        pair("E", "UNFALL", "GARTEN"),
        pair("F", "SCHMERZ", "SCHRANK"),
        pair("G", "TRAUER", "BECHER"),
        pair("H", "VERLUST", "STIEFEL"),
        pair("I", "KRISE", "MOTOR"),
        pair("J", "STREIT", "BALKON"),
        pair("K", "FURCHT", "KISSEN"),
        pair("L", "ELEND", "GABEL")
    ],
    practice: [
        { first: "BUCH", second: "HAUS" },
        { first: "DOSE", second: "HEFT" }
    ]
}

// "Dot-Probe EN 1": the English pairs shared with Two Highlighted Words
const EN: EdpMaterial = {
    language: "en",
    materialVersion: "dot-probe-en-1",
    pairs: [
        pair("A", "WAR", "CUP"),
        pair("B", "FEAR", "VASE"),
        pair("C", "PAIN", "FORK"),
        pair("D", "LOSS", "SOFA"),
        pair("E", "PANIC", "CABLE"),
        pair("F", "CRASH", "SHELF"),
        pair("G", "GRIEF", "MOTOR"),
        pair("H", "DREAD", "TOWEL"),
        pair("I", "DANGER", "FOLDER"),
        pair("J", "CRISIS", "GARDEN"),
        pair("K", "MISERY", "PILLOW"),
        pair("L", "QUARREL", "BALCONY")
    ],
    practice: [
        { first: "BOOK", second: "LAMP" },
        { first: "WALL", second: "DESK" }
    ]
}

export const EDP_MATERIALS: Readonly<Record<EdpLanguage, EdpMaterial>> = { de: DE, en: EN }

// the material registry's spec (src/lib/tasks/material)
export const EDP_MATERIAL_SPEC = defineMaterialSpec<EdpMaterial>({
    taskName: "emotional_dot_probe",
    kinds: ["words"],
    variants: [
        { language: "de", version: EDP_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: EDP_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const EDP_LANGUAGES = EDP_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material language of a device locale: German for "de", else English
export function edpLanguage(locale: string): EdpLanguage {
    return variantOf(EDP_MATERIAL_SPEC, materialLanguage(locale, EDP_LANGUAGES)).language as EdpLanguage
}

export function getEdpMaterial(locale: string): EdpMaterial {
    return variantOf(EDP_MATERIAL_SPEC, edpLanguage(locale)).material
}

// every stimulus string of every material variant (the runtime-copy check
// of the tests; a further language's variant in the spec is included)
export function edpStimulusWords(): string[] {
    return EDP_MATERIAL_SPEC.variants.flatMap(({ material }) => {
        return [
            ...material.pairs.flatMap((entry) => [entry.negative, entry.neutral]),
            ...material.practice.flatMap((entry) => [entry.first, entry.second])
        ]
    })
}
