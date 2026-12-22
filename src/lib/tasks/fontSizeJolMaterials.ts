// The word material of the font-size task (font_size_jol): per material
// language a pool of 24 concrete nouns in its binding base order, the two
// practice words and the example word of the instructions page.
//
// German (font-de-own-v1): the specification's own pool. The words were put
// together for this specification; they are neither a normed list nor a
// translation of published stimuli.
//
// English (font-en-own-v1; Batch 11, the owner's decision of 2026-11-13): an
// own, unnormed pool built by the German method (not a translation), delivered
// in internal/batch11-english/material/font_size_jol/en.json and taken over
// exactly as delivered, in lower case (the checker's "mask" at index 8 and
// the preview word "mug"). It keeps the same rules as the further pools below
// (a to z only; the typed German words "wolke" and "hammer" stay unknown).
//
// French, Spanish, Italian and Brazilian Portuguese (v0.23, Batch 10; the
// owner's decision of 2026-11-13): own pools built by the German method (not
// word-for-word translations), checked against the frequency and
// concreteness norms named in
// internal/batch10-material/material/font_size_jol/<code>.notes.md, and taken
// over exactly as delivered, in lower case:
//   font-fr-own-v1     Lexique 3.83, FAN (imageability), SemantiQc
//   font-es-own-v1     OpenSubtitles 2018 frequencies, Stadthagen-González
//                      et al. (2017), Guasch et al. (2016)
//   font-it-own-v1     SUBTLEX-IT
//   font-pt-BR-own-v1  SUBTLEX-PT-BR, Janczura et al. (2007) concreteness
// Every pool keeps the rules the recall depends on (tests/fontSizeJol.test.ts):
// 24 + 2 distinct words after the recall's normalisation, no two within one
// edit, the example word outside both lists and not within one edit, at most
// 7 letters. The English pool and the four further pools use only the letters a to z, so a typed
// word never hinges on an accent (the scoring folds accents for them anyway,
// fontSizeJolLogic.ts). The Brazilian pool has the material language "pt" (a
// pt-BR page resolves to it; the delivered file says "pt-BR"); its version id
// keeps the delivered spelling. A changed word is a new version. No runtime
// imports apart from taskMetadata's constants, the locale registry and the
// material registry.

import { FSJ_MATERIAL_VERSION } from "./taskMetadata"
import { isMaterialVersionOf, materialVariant, resolveMaterial } from "./material/resolve"
import type { MaterialVariant, TaskMaterialSpec } from "./material/types"

export type FsjSize = "small" | "large"

// the material languages (the Brazilian pool: "pt")
export type FsjLanguage = "de" | "en" | "fr" | "es" | "it" | "pt"

export interface FsjMaterial {
    version: string
    language: FsjLanguage
    // the 24 targets in the base order; a target's id is its 1-based place here
    words: readonly string[]
    // the practice words with their sizes (first small, second large); typed
    // in the test recall they count as intrusions
    practice: ReadonlyArray<{ word: string; size: FsjSize }>
    // the example of the instructions page, in neither list
    previewWord: string
}

export const FSJ_MATERIAL: FsjMaterial = {
    version: FSJ_MATERIAL_VERSION,
    language: "de",
    words: [
        "Wolke", "Hammer", "Käse", "Hafen", "Birne", "Kreide", "Wiese", "Becher",
        "Vogel", "Papier", "Turm", "Seil", "Fahrrad", "Suppe", "Kiesel", "Jacke",
        "Bürste", "Schale", "Wald", "Marke", "Korb", "Ofen", "Segel", "Knopf"
    ],
    practice: [
        { word: "Blume", size: "small" },
        { word: "Tasche", size: "large" }
    ],
    previewWord: "Lampe"
}

// font-en-own-v1 (delivered 2026-11-13, en.json)
export const FSJ_MATERIAL_EN: FsjMaterial = {
    version: "font-en-own-v1",
    language: "en",
    words: [
        "star", "barrel", "cheese", "sword", "pear", "stamp", "scarf", "boat",
        "mask", "oven", "kite", "peach", "saddle", "chain", "lemon", "bell",
        "statue", "sock", "nest", "harp", "parrot", "shell", "cabbage", "arrow"
    ],
    practice: [
        { word: "leaf", size: "small" },
        { word: "bag", size: "large" }
    ],
    previewWord: "mug"
}

// font-fr-own-v1 (delivered 2026-11-13, fr.json)
export const FSJ_MATERIAL_FR: FsjMaterial = {
    version: "font-fr-own-v1",
    language: "fr",
    words: [
        "nuage", "marteau", "fromage", "pont", "poire", "craie", "jardin", "tasse",
        "oiseau", "miroir", "lune", "corde", "chapeau", "soupe", "tambour", "gant",
        "brosse", "bougie", "sapin", "timbre", "panier", "citron", "plume", "clou"
    ],
    practice: [
        { word: "fleur", size: "small" },
        { word: "valise", size: "large" }
    ],
    previewWord: "lampe"
}

// font-es-own-v1 (delivered 2026-11-13, es.json)
export const FSJ_MATERIAL_ES: FsjMaterial = {
    version: "font-es-own-v1",
    language: "es",
    words: [
        "nube", "clavo", "queso", "puerto", "pera", "globo", "lago", "taza",
        "loro", "papel", "torre", "cuerda", "barco", "sopa", "piedra", "abrigo",
        "cepillo", "plato", "bosque", "moneda", "caja", "horno", "ancla", "anillo"
    ],
    practice: [
        { word: "flor", size: "small" },
        { word: "bolsa", size: "large" }
    ],
    previewWord: "mesa"
}

// font-it-own-v1 (delivered 2026-11-13, it.json)
export const FSJ_MATERIAL_IT: FsjMaterial = {
    version: "font-it-own-v1",
    language: "it",
    words: [
        "nuvola", "chiodo", "zuppa", "ponte", "pera", "gesso", "prato", "tazza",
        "piuma", "matita", "torre", "corda", "treno", "limone", "sasso", "giacca",
        "cuscino", "ciotola", "bosco", "candela", "cesto", "forno", "vela", "bottone"
    ],
    practice: [
        { word: "fiore", size: "small" },
        { word: "borsa", size: "large" }
    ],
    previewWord: "lampada"
}

// font-pt-BR-own-v1 (delivered 2026-11-13, pt-BR.json; material language pt)
export const FSJ_MATERIAL_PT: FsjMaterial = {
    version: "font-pt-BR-own-v1",
    language: "pt",
    words: [
        // "cenoura" stands where the delivered pool had "banana": a pt-BR page runs the pair task with its
        // English words, and "Banana" is one of them (Janczura concreteness 6.78, banana 6.75)
        "nuvem", "martelo", "queijo", "porto", "cenoura", "caneta", "campo", "copo",
        "pombo", "papel", "torre", "corda", "trem", "sopa", "pedra", "casaco",
        "escova", "tigela", "lago", "selo", "cesta", "forno", "barco", "agulha"
    ],
    practice: [
        { word: "flor", size: "small" },
        { word: "bolsa", size: "large" }
    ],
    previewWord: "abajur"
}

// the material registry's spec (src/lib/tasks/material): German (the
// fallback), English, then the four further languages; a page without a
// variant of its own runs the German pool with the "Task language" notice
export const FSJ_MATERIAL_SPEC: TaskMaterialSpec<FsjMaterial> = {
    taskName: "font_size_jol",
    kinds: ["words"],
    variants: [
        { language: "de", version: FSJ_MATERIAL_VERSION, material: FSJ_MATERIAL },
        { language: "en", version: FSJ_MATERIAL_EN.version, material: FSJ_MATERIAL_EN },
        { language: "fr", version: FSJ_MATERIAL_FR.version, material: FSJ_MATERIAL_FR },
        { language: "es", version: FSJ_MATERIAL_ES.version, material: FSJ_MATERIAL_ES },
        { language: "it", version: FSJ_MATERIAL_IT.version, material: FSJ_MATERIAL_IT },
        { language: "pt", version: FSJ_MATERIAL_PT.version, material: FSJ_MATERIAL_PT }
    ],
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
}

// The variant a run with this page language gets (the registry's chain: the
// exact language, its base language, else German), frozen by the runner at
// the start of a run; isFallback: the page's language has no pool of its own;
// the page tag as it is (review F3): a tag outside the registry (nl, zz, empty) gets the German fallback, as the notice and the recorded material language say
export function fsjVariantFor(locale: unknown): MaterialVariant<FsjMaterial> & { isFallback: boolean } {
    const resolved = resolveMaterial(FSJ_MATERIAL_SPEC, locale)
    return { language: resolved.materialLanguage, version: resolved.version, material: resolved.material, isFallback: resolved.isFallback }
}

// The pool a stored run used, from its material version (the summary's
// poolVersion); a run without one or with an unknown one used the German
// pool (every run before v0.23)
export function fsjMaterialOfVersion(version: unknown): FsjMaterial {
    const hit = typeof version === "string" ? FSJ_MATERIAL_SPEC.variants.find((variant) => variant.version === version) : undefined
    return (hit ?? (materialVariant(FSJ_MATERIAL_SPEC, FSJ_MATERIAL_SPEC.fallback) as MaterialVariant<FsjMaterial>)).material
}

// one of the material versions of the spec (the registry's validator)
export function isFsjMaterialVersion(value: unknown): value is string {
    return isMaterialVersionOf(FSJ_MATERIAL_SPEC, value)
}
