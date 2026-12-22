// Emotional attentional blink: second word target (emotional_attentional_blink,
// v0.18.3), shown to students as "Two Highlighted Words": the word material of
// both languages. The device's language at the start of a run decides which
// list it gets (German devices the German one, every other locale the English
// one), frozen for the run; the summary records `language` and
// `materialVersion`, and the class result pools both.
//
// German: the specification's material "Emotion-T2 DE 1" (eab-de-1),
// verbatim: 12 T1 words, 24 distractors, 8 practice T2 and twelve negative /
// neutral T2 pairs of equal letter length. Own, unnormed teaching material:
// emotional strength, frequency, concreteness and familiarity are not
// matched, only the length within each pair.
//
// English (eab-en-1): its own list of the same kind, not a translation, for
// the owner's native check. The twelve T2 pairs are fixed by the
// orchestrator because "Two Words and a Dot" (emotional_dot_probe) shares
// them (WAR/CUP ... QUARREL/BALCONY, equal letters per pair, every word at
// most 7 letters); the T1 list contains BOOK, LAMP, WALL and DESK (the dot
// probe's practice words), the other eight T1 words, the 24 distractors and
// the 8 practice words were chosen by the implementer: everyday concrete
// nouns a first-year student knows (T1 3-5 letters, distractors 3-6), no
// slang, brand or proper names, no diacritics, hyphens or spaces, no
// British/American spelling variants and no obvious homographs; where a
// German word has a plain English counterpart it was taken (CLOUD, CANDLE
// mirror the German Wolke/Kerze that "Remembering a word list" shares). An
// overlap with serial_position's English pool only mirrors one of the German
// lists (JAR, THREAD, BROOM, GLASS, CANDLE, PLATE, LADDER, SHOE and FORK for
// DOSE, FADEN, BESEN, GLAS, KERZE, TELLER, LEITER, SCHUH and GABEL); KANNE
// and TAFEL are not in its German pool, so their words here (TEAPOT, CHALK;
// JUG and BOARD avoided as homographs) are not in its English one. No
// norms and no external word database were used for either language.
//
// Near-synonym clusters: the specification draws a random base order of each
// T2 category and offers, for the target at index i, the entries i+1, i+4
// and i+7 (mod 12) as the three wrong options. A near-synonym among them would
// make a gist recognition count as wrong (ANGST chosen for FURCHT), which
// would hit the emotional category harder than the neutral one. The base
// orders are therefore drawn so that the words of a cluster are never options
// of each other (generator eab-gen-1, emotionalAttentionalBlinkLogic.ts); the
// clusters below are the orchestrator's (decision 33.5) plus the English
// list's own.
//
// Every list is disjoint from every other list of its language, so no answer
// option can ever be a distractor of the stream just seen. No stimulus string
// may equal or contain a key of a runtime-copy table (the German interface
// rewrites matching text nodes; tests/emotionalAttentionalBlink.test.ts checks
// it). Words are rendered in upper case exactly as listed.

import { EAB_MATERIAL_VERSIONS } from "./taskMetadata"
import { localeInfo, materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type EabLanguage = "de" | "en"

export interface EabMaterial {
    language: EabLanguage
    materialVersion: string
    // the specification's name of the material
    label: string
    // the 12 first targets (neutral household nouns)
    t1: readonly string[]
    // the 24 distractors (16 different ones per stream)
    distractors: readonly string[]
    // the 8 practice second targets, in the listed order (the practice base list)
    practiceT2: readonly string[]
    // the twelve pairs: emotional[i] and neutral[i] have the same number of letters
    emotional: readonly string[]
    neutral: readonly string[]
    // words that must never be offered as options of each other
    clusters: { emotional: ReadonlyArray<readonly string[]>; neutral: ReadonlyArray<readonly string[]> }
}

export const EAB_MATERIALS: Readonly<Record<EabLanguage, EabMaterial>> = {
    de: {
        language: "de",
        materialVersion: EAB_MATERIAL_VERSIONS.de,
        label: "Emotion-T2 DE 1",
        t1: ["HAUS", "TISCH", "STUHL", "BETT", "BUCH", "LAMPE", "WAND", "HEFT", "DOSE", "BANK", "UHR", "STEIN"],
        distractors: [
            "FADEN", "KNOPF", "BODEN", "ROHR", "BESEN", "ZWEIG", "WOLKE", "KORB", "RAD", "LINEAL", "MAPPE", "BRETT",
            "DECKEL", "PAPIER", "GLAS", "SEIL", "STOFF", "KERZE", "WIESE", "TELLER", "KANNE", "LEISTE", "WAGEN", "SAND"
        ],
        practiceT2: ["PFLANZE", "LEITER", "SCHUH", "KARTE", "TAFEL", "SEIFE", "HOLZ", "BAUM"],
        emotional: ["ANGST", "PANIK", "KRIEG", "GEFAHR", "UNFALL", "SCHMERZ", "TRAUER", "VERLUST", "KRISE", "STREIT", "FURCHT", "ELEND"],
        neutral: ["KABEL", "TASSE", "REGAL", "ORDNER", "GARTEN", "SCHRANK", "BECHER", "STIEFEL", "MOTOR", "BALKON", "KISSEN", "GABEL"],
        clusters: {
            emotional: [["ANGST", "FURCHT", "PANIK"], ["TRAUER", "VERLUST"], ["KRIEG", "STREIT"]],
            neutral: [["TASSE", "BECHER"], ["SCHRANK", "REGAL"]]
        }
    },
    en: {
        language: "en",
        materialVersion: EAB_MATERIAL_VERSIONS.en,
        label: "Emotion-T2 EN 1",
        t1: ["HOUSE", "TABLE", "CHAIR", "BED", "BOOK", "LAMP", "WALL", "DESK", "JAR", "BENCH", "CLOCK", "STONE"],
        distractors: [
            "THREAD", "BUTTON", "FLOOR", "PIPE", "BROOM", "TWIG", "CLOUD", "BASKET", "WHEEL", "PENCIL", "BINDER", "PLANK",
            "LID", "PAPER", "GLASS", "ROPE", "CLOTH", "CANDLE", "MEADOW", "PLATE", "TEAPOT", "BRICK", "CART", "SAND"
        ],
        practiceT2: ["FLOWER", "LADDER", "SHOE", "CARD", "CHALK", "SOAP", "WOOD", "TREE"],
        emotional: ["WAR", "FEAR", "PAIN", "LOSS", "PANIC", "CRASH", "GRIEF", "DREAD", "DANGER", "CRISIS", "MISERY", "QUARREL"],
        neutral: ["CUP", "VASE", "FORK", "SOFA", "CABLE", "SHELF", "MOTOR", "TOWEL", "FOLDER", "GARDEN", "PILLOW", "BALCONY"],
        clusters: {
            emotional: [["FEAR", "DREAD", "PANIC"], ["GRIEF", "LOSS", "MISERY"], ["WAR", "QUARREL"]],
            // no near-synonyms among the English neutral words
            neutral: []
        }
    }
}

// the material registry's spec (src/lib/tasks/material)
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const EAB_MATERIAL_SPEC = defineMaterialSpec<EabMaterial>({
    taskName: "emotional_attentional_blink",
    kinds: ["words"],
    variants: [
        { language: "de", version: EAB_MATERIALS.de.materialVersion, material: EAB_MATERIALS.de },
        { language: "en", version: EAB_MATERIALS.en.materialVersion, material: EAB_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const EAB_LANGUAGES = EAB_MATERIAL_SPEC.variants.map((variant) => variant.language)

// German devices get the German list, every other locale the English one
export function eabLanguageOf(locale: string | null | undefined): EabLanguage {
    return variantOf(EAB_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, EAB_LANGUAGES)).language as EabLanguage
}

export function eabMaterialFor(language: EabLanguage): EabMaterial {
    return EAB_MATERIALS[language]
}

// every stimulus string of a material (the fit check, the glyph warm-up, the tests)
export function eabAllWords(material: EabMaterial): string[] {
    return [...material.t1, ...material.distractors, ...material.practiceT2, ...material.emotional, ...material.neutral]
}
