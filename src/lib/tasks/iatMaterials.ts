// Flower-insect IAT (iat_flowers_insects): the word material of the lecture
// version, one frozen set per material language: exactly five words for
// each of the four categories, the four category labels and the four
// combined labels. No pictures, no stimulus database.
//
// German "de-1": the specification's own set (Batch 2, entry 14) with the
// category names as given. The words are an editorial selection, not taken
// from a normed collection; that flowers are on average rated more
// positively than insects is a group expectation, single people may see
// wasps, ants or flowers differently, and the fixed sorting rule stays the
// same.
//
// French "fr-1", Spanish "es-1", Italian "it-1" and Brazilian Portuguese
// "pt-BR-1" (language pt; Batch 10, owner's go of 2026-11-13): own sets by
// the method of the German one, written and checked by native-language
// material authors and pasted here as delivered, labels included
// (internal/batch10-material/material/iat_flowers_insects/<code>.json and
// .notes.md): words lower case as the languages write common nouns, labels
// capitalised as in German, combined labels "<target> <or> <evaluation>";
// no first names, brands or second readings; the evaluation words checked
// against the language's valence norms (the notes name them).
//
// English "en-1" (Batch 11, the owner's decision of 2026-11-13): an own set
// pasted as delivered (internal/batch11-english/material/iat_flowers_insects/
// en.json and en.notes.md): the five insects and four of the five flowers
// are in Greenwald, McGhee & Schwartz (1998), Appendix A ("sunflower" is our
// own; rose and lily are left out as first names); the evaluation words are
// our own, after the German set; no norm values. Words lower case, labels
// capitalised, combined labels "<Target> or <evaluation>".
//
// The material is the one source of the labels: the runner, the category
// overview, the side rails and the swap notice of section 5 read them from
// the run's set. A page in one of these languages gets its own set (the
// exact tag, else its base language: a pt-BR page gets pt); every other
// page gets the German set with the "Task language" notice. Swapping a word makes a new version whose classes are kept apart
// (IAT_MATERIAL_VERSIONS in taskMetadata.ts). The runtime replacement
// tables (runtimeCopy*.ts) must never change these words or labels: the
// unit tests check it for every language.

import { IAT_MATERIAL_VERSION, IAT_MATERIAL_VERSIONS } from "./taskMetadata"
import { defineMaterialSpec, resolveMaterial, variantOf } from "./material/resolve"
import type { TaskMaterialSpec } from "./material/types"

export type IatCategory = "flowers" | "insects" | "pleasant" | "unpleasant"
export const IAT_CATEGORIES: readonly IatCategory[] = ["flowers", "insects", "pleasant", "unpleasant"]
// the two target categories and the two evaluation categories
export const IAT_TARGETS: readonly IatCategory[] = ["flowers", "insects"]
export const IAT_ATTRIBUTES: readonly IatCategory[] = ["pleasant", "unpleasant"]

// the material languages (pt: the Brazilian set, the material of a pt-BR page)
export type IatLanguage = keyof typeof IAT_MATERIAL_VERSIONS

export interface IatMaterial {
    version: string
    // the language of the words (not of the device)
    language: IatLanguage
    // a category on its own (sections 1, 2 and 5, the overview)
    labels: Readonly<Record<IatCategory, string>>
    // a target with an evaluation on one side (sections 3, 4, 6 and 7):
    // "Blumen oder angenehm"
    combinedLabels: Readonly<Record<string, string>>
    words: Readonly<Record<IatCategory, readonly string[]>>
}

export const IAT_MATERIAL: IatMaterial = {
    version: IAT_MATERIAL_VERSION,
    language: "de",
    labels: {
        flowers: "Blumen",
        insects: "Insekten",
        pleasant: "Angenehm",
        unpleasant: "Unangenehm"
    },
    combinedLabels: {
        "flowers+pleasant": "Blumen oder angenehm",
        "flowers+unpleasant": "Blumen oder unangenehm",
        "insects+pleasant": "Insekten oder angenehm",
        "insects+unpleasant": "Insekten oder unangenehm"
    },
    words: {
        flowers: ["Rose", "Tulpe", "Nelke", "Lilie", "Orchidee"],
        insects: ["Ameise", "Fliege", "Mücke", "Wespe", "Käfer"],
        pleasant: ["Freude", "Liebe", "Frieden", "Glück", "Vergnügen"],
        unpleasant: ["Schmerz", "Hass", "Krieg", "Leid", "Ekel"]
    }
}

// one set per material language: the German one, the English one of Batch 11 and the four of Batch 10, as delivered
export const IAT_MATERIALS: Readonly<Record<IatLanguage, IatMaterial>> = {
    de: IAT_MATERIAL,
    en: {
        version: IAT_MATERIAL_VERSIONS.en,
        language: "en",
        labels: {
            flowers: "Flowers",
            insects: "Insects",
            pleasant: "Pleasant",
            unpleasant: "Unpleasant"
        },
        combinedLabels: {
            "flowers+pleasant": "Flowers or pleasant",
            "flowers+unpleasant": "Flowers or unpleasant",
            "insects+pleasant": "Insects or pleasant",
            "insects+unpleasant": "Insects or unpleasant"
        },
        words: {
            flowers: ["sunflower", "tulip", "carnation", "daffodil", "orchid"],
            insects: ["ant", "cockroach", "mosquito", "wasp", "beetle"],
            pleasant: ["joy", "love", "peace", "happiness", "pleasure"],
            unpleasant: ["pain", "hatred", "war", "suffering", "disgust"]
        }
    },
    fr: {
        version: IAT_MATERIAL_VERSIONS.fr,
        language: "fr",
        labels: {
            flowers: "Fleurs",
            insects: "Insectes",
            pleasant: "Agréable",
            unpleasant: "Désagréable"
        },
        combinedLabels: {
            "flowers+pleasant": "Fleurs ou agréable",
            "flowers+unpleasant": "Fleurs ou désagréable",
            "insects+pleasant": "Insectes ou agréable",
            "insects+unpleasant": "Insectes ou désagréable"
        },
        words: {
            flowers: ["rose", "tulipe", "orchidée", "tournesol", "coquelicot"],
            insects: ["fourmi", "mouche", "moustique", "guêpe", "scarabée"],
            pleasant: ["joie", "amour", "paix", "bonheur", "plaisir"],
            unpleasant: ["douleur", "haine", "guerre", "souffrance", "dégoût"]
        }
    },
    es: {
        version: IAT_MATERIAL_VERSIONS.es,
        language: "es",
        labels: {
            flowers: "Flores",
            insects: "Insectos",
            pleasant: "Agradable",
            unpleasant: "Desagradable"
        },
        combinedLabels: {
            "flowers+pleasant": "Flores o agradable",
            "flowers+unpleasant": "Flores o desagradable",
            "insects+pleasant": "Insectos o agradable",
            "insects+unpleasant": "Insectos o desagradable"
        },
        words: {
            flowers: ["tulipán", "clavel", "orquídea", "girasol", "amapola"],
            insects: ["hormiga", "mosca", "mosquito", "avispa", "escarabajo"],
            pleasant: ["alegría", "amor", "felicidad", "placer", "risa"],
            unpleasant: ["dolor", "odio", "guerra", "sufrimiento", "asco"]
        }
    },
    it: {
        version: IAT_MATERIAL_VERSIONS.it,
        language: "it",
        labels: {
            flowers: "Fiori",
            insects: "Insetti",
            pleasant: "Piacevole",
            unpleasant: "Spiacevole"
        },
        combinedLabels: {
            "flowers+pleasant": "Fiori o piacevole",
            "flowers+unpleasant": "Fiori o spiacevole",
            "insects+pleasant": "Insetti o piacevole",
            "insects+unpleasant": "Insetti o spiacevole"
        },
        words: {
            flowers: ["tulipano", "garofano", "giglio", "orchidea", "girasole"],
            insects: ["formica", "mosca", "zanzara", "scarafaggio", "pidocchio"],
            pleasant: ["gioia", "amore", "pace", "felicità", "piacere"],
            unpleasant: ["dolore", "odio", "guerra", "sofferenza", "disgusto"]
        }
    },
    pt: {
        version: IAT_MATERIAL_VERSIONS.pt,
        language: "pt",
        labels: {
            flowers: "Flores",
            insects: "Insetos",
            pleasant: "Agradável",
            unpleasant: "Desagradável"
        },
        combinedLabels: {
            "flowers+pleasant": "Flores ou agradável",
            "flowers+unpleasant": "Flores ou desagradável",
            "insects+pleasant": "Insetos ou agradável",
            "insects+unpleasant": "Insetos ou desagradável"
        },
        words: {
            flowers: ["girassol", "tulipa", "orquídea", "lírio", "jasmim"],
            insects: ["formiga", "mosca", "mosquito", "vespa", "besouro"],
            pleasant: ["alegria", "amor", "paz", "felicidade", "diversão"],
            unpleasant: ["dor", "ódio", "guerra", "sofrimento", "nojo"]
        }
    }
}

// the material registry's spec (src/lib/tasks/material): one set per
// material language (German, the fallback, first; then English and the four of
// Batch 10); a page in another language runs the German set with the
// "Task language" notice
export const IAT_MATERIAL_SPEC: TaskMaterialSpec<IatMaterial> = defineMaterialSpec<IatMaterial>({
    taskName: "iat_flowers_insects",
    kinds: ["words"],
    variants: (Object.keys(IAT_MATERIALS) as IatLanguage[]).map((language) => ({ language, version: IAT_MATERIALS[language].version, material: IAT_MATERIALS[language] })),
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

// the material a run with this UI locale gets (frozen by the runner at the start)
export function iatMaterialFor(locale: unknown): IatMaterial {
    return resolveMaterial(IAT_MATERIAL_SPEC, locale).material
}

// the material of a recorded material language (anything unknown: the German set)
export function iatMaterialOf(language: unknown): IatMaterial {
    return variantOf(IAT_MATERIAL_SPEC, language).material
}

// the label of one side: a category, or a target with an evaluation
export function iatSideLabel(categories: readonly IatCategory[], material: IatMaterial = IAT_MATERIAL): string {
    if (categories.length === 1) return material.labels[categories[0]]
    const target = categories.find((category) => IAT_TARGETS.includes(category))
    const attribute = categories.find((category) => IAT_ATTRIBUTES.includes(category))
    return material.combinedLabels[`${target}+${attribute}`] ?? categories.map((category) => material.labels[category]).join(" / ")
}

// The notice of section 5 (the target sides swap), with the categories of
// the run's material. One text node: for the German material it is exactly
// the sentence the runtime copy of every locale translates; the other
// materials have their own exact keys in the runtime copy of their language
// (the English material needs none: on an English page the sentence stands
// as it is).
export function iatSwapNotice(material: IatMaterial = IAT_MATERIAL): string {
    const { labels } = material
    return `The sides for ${labels.flowers} and ${labels.insects} are now swapped. ${labels.pleasant} and ${labels.unpleasant} keep their sides.`
}

// every string of the material: the 20 words, the four labels and the four
// combined labels
export function allIatMaterialStrings(material: IatMaterial = IAT_MATERIAL): string[] {
    return [
        ...IAT_CATEGORIES.flatMap((category) => material.words[category]),
        ...IAT_CATEGORIES.map((category) => material.labels[category]),
        ...Object.values(material.combinedLabels)
    ]
}
