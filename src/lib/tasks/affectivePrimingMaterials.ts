// Affective / evaluative priming (affective_priming): the word material of
// the lecture version, one frozen set per material language.
//
// German "de-1": the lists are the specification's own (Batch 2, entry 11):
// eight positive and eight negative primes, eight positive and eight
// negative targets, each list in its defined index order 0 to 7, plus a
// practice set kept apart from the main material. Case as given. The
// valences are editorial assignments, not normed values: no BAWL-R or other
// norms are claimed for these words.
//
// French "fr-1", Spanish "es-1", Italian "it-1" and Brazilian Portuguese
// "pt-BR-1" (language pt; Batch 10, owner's go of 2026-11-13): own sets of
// the same shape, written and checked by native-language material authors,
// pasted here as delivered (internal/batch10-material/material/
// affective_priming/<code>.json and .notes.md). Primes are nouns, targets
// adjectives in their dictionary form, all lower case; the primes and most
// targets are checked against published valence norms of the language (FAN,
// Stadthagen-Gonzalez et al. 2017, Italian ANEW, ANEW-Br; the notes name the
// values), the French and Spanish targets have one form for both genders.
// The index order is the set's own, not a translation key.
//
// English "en-1" (Batch 11, the owner's decision of 2026-11-13): an own set
// of the same shape, pasted as delivered (internal/batch11-english/material/
// affective_priming/en.json and en.notes.md); editorial valences like the
// German set, no norm values claimed; lower case, primes nouns, targets
// adjectives, the index order following the German concepts where a
// translation fits.
//
// A page in one of these languages gets its own set (the exact tag, else
// its base language: a pt-BR page gets pt); every other page gets the German
// set with the "Task language" notice. Swapping a
// word makes a new material version whose class values are kept apart
// (AFP_MATERIAL_VERSIONS in taskMetadata.ts). The runtime replacement tables
// (runtimeCopy*.ts) must never change these words: the unit tests check it
// for every language.

import { AFP_MATERIAL_VERSION, AFP_MATERIAL_VERSIONS } from "./taskMetadata"
import { defineMaterialSpec, resolveMaterial, variantOf } from "./material/resolve"
import type { TaskMaterialSpec } from "./material/types"

// the material languages (pt: the Brazilian set, the material of a pt-BR page)
export type AfpLanguage = keyof typeof AFP_MATERIAL_VERSIONS

export interface AfpWordLists {
    positive: readonly string[]
    negative: readonly string[]
}

export interface AfpMaterial {
    version: string
    // the language of the words (not of the device)
    language: AfpLanguage
    // index 0 to 7 as the specification defines them
    primes: AfpWordLists
    targets: AfpWordLists
    // practice only: two primes and two targets per valence
    practice: { primes: AfpWordLists; targets: AfpWordLists }
}

export const AFP_MATERIAL: AfpMaterial = {
    version: AFP_MATERIAL_VERSION,
    language: "de",
    primes: {
        positive: ["Urlaub", "Geschenk", "Erfolg", "Frieden", "Musik", "Sonne", "Lachen", "Blume"],
        negative: ["Unfall", "Betrug", "Folter", "Krieg", "Müll", "Gift", "Angst", "Verlust"]
    },
    targets: {
        positive: ["angenehm", "freundlich", "schön", "wunderbar", "heiter", "liebenswert", "erfreulich", "herrlich"],
        negative: ["unangenehm", "grausam", "hässlich", "schrecklich", "traurig", "abstoßend", "feindlich", "elend"]
    },
    practice: {
        primes: { positive: ["Glück", "Kuss"], negative: ["Schmerz", "Streit"] },
        targets: { positive: ["nett", "toll"], negative: ["mies", "bitter"] }
    }
}

// one set per material language: the German one, the English one of Batch 11 and the four of Batch 10, as delivered
export const AFP_MATERIALS: Readonly<Record<AfpLanguage, AfpMaterial>> = {
    de: AFP_MATERIAL,
    en: {
        version: AFP_MATERIAL_VERSIONS.en,
        language: "en",
        primes: {
            positive: ["picnic", "prize", "success", "peace", "melody", "sunshine", "laughter", "rainbow"],
            negative: ["accident", "fraud", "torture", "war", "disease", "poison", "anxiety", "loss"]
        },
        targets: {
            positive: ["pleasant", "friendly", "beautiful", "wonderful", "cheerful", "lovely", "delightful", "excellent"],
            negative: ["unpleasant", "cruel", "ugly", "terrible", "sad", "disgusting", "hostile", "miserable"]
        },
        practice: {
            primes: { positive: ["luck", "kiss"], negative: ["pain", "quarrel"] },
            targets: { positive: ["nice", "great"], negative: ["awful", "bitter"] }
        }
    },
    fr: {
        version: AFP_MATERIAL_VERSIONS.fr,
        language: "fr",
        primes: {
            positive: ["voyage", "cadeau", "victoire", "paix", "musique", "soleil", "rire", "fleur"],
            negative: ["maladie", "trahison", "cruauté", "guerre", "crise", "haine", "peur", "chagrin"]
        },
        targets: {
            positive: ["agréable", "aimable", "superbe", "splendide", "sublime", "adorable", "formidable", "magnifique"],
            negative: ["désagréable", "atroce", "détestable", "horrible", "triste", "immonde", "hostile", "misérable"]
        },
        practice: {
            primes: { positive: ["bonheur", "fête"], negative: ["douleur", "malheur"] },
            targets: { positive: ["gentil", "super"], negative: ["nul", "amer"] }
        }
    },
    es: {
        version: AFP_MATERIAL_VERSIONS.es,
        language: "es",
        primes: {
            positive: ["vacaciones", "regalo", "éxito", "paz", "música", "sol", "risa", "flor"],
            negative: ["accidente", "fraude", "tortura", "guerra", "basura", "veneno", "miedo", "pérdida"]
        },
        targets: {
            positive: ["agradable", "amable", "genial", "excelente", "alegre", "adorable", "feliz", "admirable"],
            negative: ["desagradable", "cruel", "horrible", "terrible", "triste", "repugnante", "detestable", "miserable"]
        },
        practice: {
            primes: { positive: ["suerte", "beso"], negative: ["dolor", "pelea"] },
            targets: { positive: ["dulce", "ideal"], negative: ["fatal", "lamentable"] }
        }
    },
    it: {
        version: AFP_MATERIAL_VERSIONS.it,
        language: "it",
        primes: {
            positive: ["vacanza", "regalo", "successo", "pace", "musica", "sole", "risata", "fiore"],
            negative: ["incidente", "truffa", "tortura", "guerra", "puzza", "veleno", "paura", "lutto"]
        },
        targets: {
            positive: ["piacevole", "gentile", "bello", "magnifico", "allegro", "simpatico", "carino", "sereno"],
            negative: ["sgradevole", "crudele", "cattivo", "orribile", "triste", "odioso", "maleducato", "infelice"]
        },
        practice: {
            primes: { positive: ["sorriso", "bacio"], negative: ["dolore", "litigio"] },
            targets: { positive: ["buono", "eccezionale"], negative: ["sporco", "falso"] }
        }
    },
    pt: {
        version: AFP_MATERIAL_VERSIONS.pt,
        language: "pt",
        primes: {
            positive: ["férias", "presente", "sucesso", "paz", "festa", "sol", "risada", "flor"],
            negative: ["acidente", "fraude", "tortura", "guerra", "lixo", "veneno", "medo", "perda"]
        },
        targets: {
            positive: ["agradável", "alegre", "divertido", "feliz", "bonito", "gentil", "adorável", "carinhoso"],
            negative: ["podre", "cruel", "triste", "deprimente", "terrível", "horrível", "violento", "agressivo"]
        },
        practice: {
            primes: { positive: ["beijo", "abraço"], negative: ["dor", "briga"] },
            targets: { positive: ["lindo", "amigável"], negative: ["sujo", "ridículo"] }
        }
    }
}

// the material registry's spec (src/lib/tasks/material): one set per
// material language (German, the fallback, first; then English and the four of
// Batch 10); a page in another language runs the German set with the
// "Task language" notice
export const AFP_MATERIAL_SPEC: TaskMaterialSpec<AfpMaterial> = defineMaterialSpec<AfpMaterial>({
    taskName: "affective_priming",
    kinds: ["words"],
    variants: (Object.keys(AFP_MATERIALS) as AfpLanguage[]).map((language) => ({ language, version: AFP_MATERIALS[language].version, material: AFP_MATERIALS[language] })),
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

// the material a run with this UI locale gets (frozen by the runner at the start)
export function afpMaterialFor(locale: unknown): AfpMaterial {
    return resolveMaterial(AFP_MATERIAL_SPEC, locale).material
}

// the material of a recorded material language (anything unknown: the German set)
export function afpMaterialOf(language: unknown): AfpMaterial {
    return variantOf(AFP_MATERIAL_SPEC, language).material
}

// every string of the material: the main lists, then the practice set
export function allMaterialWords(material: AfpMaterial = AFP_MATERIAL): string[] {
    return [
        ...material.primes.positive,
        ...material.primes.negative,
        ...material.targets.positive,
        ...material.targets.negative,
        ...material.practice.primes.positive,
        ...material.practice.primes.negative,
        ...material.practice.targets.positive,
        ...material.practice.targets.negative
    ]
}
