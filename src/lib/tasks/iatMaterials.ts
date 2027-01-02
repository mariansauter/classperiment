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
// Greek (language el; December 2026): an own set by the method of the German
// one, pasted as delivered, labels included (internal/greek-material/material/
// iat_flowers_insects/el.json and el.notes.md); no norms, no published list;
// not yet read by a native speaker.
//
// Polish, Turkish, Chinese and Japanese (December 2026): own sets by the method of
// the German one, pasted as delivered, labels included (internal/lang-wave/<locale>/material/
// iat_flowers_insects/<code>.json and <code>.notes.md); no norms, no published list;
// not yet read by a native speaker.
// Chinese joins the combined labels without spaces.
//
// Arabic, Persian and Hebrew (January 2027): own sets by the method of the
// German one, pasted as delivered, labels included (internal/lang-wave/<locale>/material/
// iat_flowers_insects/<code>.json and <code>.notes.md); no norms, no published list;
// not yet read by a native speaker.
// The shadda of the Arabic evaluation labels belongs to them: no fold of vowel signs here.
// The Persian plural labels hold a half-space (\u200c).
//
// Hungarian (January 2027): an own set by the method of the German one, pasted as
// delivered, labels included (internal/lang-wave/hu/material/iat_flowers_insects/
// hu.json and hu.notes.md); no norms, no published list; not yet read by a native
// speaker.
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

// one set per material language: the German one, the English one of Batch 11, the four of Batch 10, those of December 2026 (el, pl, tr, zh, ja) and those of January 2027 (ar, fa, he, hu), as delivered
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
    },
    el: {
        version: IAT_MATERIAL_VERSIONS.el,
        language: "el",
        labels: {
            flowers: "Λουλούδια",
            insects: "Έντομα",
            pleasant: "Ευχάριστο",
            unpleasant: "Δυσάρεστο"
        },
        combinedLabels: {
            "flowers+pleasant": "Λουλούδια ή ευχάριστο",
            "flowers+unpleasant": "Λουλούδια ή δυσάρεστο",
            "insects+pleasant": "Έντομα ή ευχάριστο",
            "insects+unpleasant": "Έντομα ή δυσάρεστο"
        },
        words: {
            flowers: ["τριαντάφυλλο", "τουλίπα", "παπαρούνα", "κρίνος", "ορχιδέα"],
            insects: ["μυρμήγκι", "κατσαρίδα", "κουνούπι", "σφήκα", "σκαθάρι"],
            pleasant: ["γέλιο", "αγάπη", "φιλία", "κέφι", "απόλαυση"],
            unpleasant: ["πόνος", "μίσος", "πόλεμος", "θλίψη", "αηδία"]
        }
    },
    pl: {
        version: IAT_MATERIAL_VERSIONS.pl,
        language: "pl",
        labels: {
            flowers: "Kwiaty",
            insects: "Owady",
            pleasant: "Przyjemne",
            unpleasant: "Nieprzyjemne"
        },
        combinedLabels: {
            "flowers+pleasant": "Kwiaty lub przyjemne",
            "flowers+unpleasant": "Kwiaty lub nieprzyjemne",
            "insects+pleasant": "Owady lub przyjemne",
            "insects+unpleasant": "Owady lub nieprzyjemne"
        },
        words: {
            flowers: ["tulipan", "żonkil", "fiołek", "konwalia", "orchidea"],
            insects: ["mrówka", "mucha", "komar", "szerszeń", "karaluch"],
            pleasant: ["radość", "miłość", "spokój", "szczęście", "śmiech"],
            unpleasant: ["ból", "złość", "wojna", "cierpienie", "wstręt"]
        }
    },
    tr: {
        version: IAT_MATERIAL_VERSIONS.tr,
        language: "tr",
        labels: {
            flowers: "Çiçekler",
            insects: "Böcekler",
            pleasant: "Hoş",
            unpleasant: "Nahoş"
        },
        combinedLabels: {
            "flowers+pleasant": "Çiçekler veya hoş",
            "flowers+unpleasant": "Çiçekler veya nahoş",
            "insects+pleasant": "Böcekler veya hoş",
            "insects+unpleasant": "Böcekler veya nahoş"
        },
        words: {
            flowers: ["papatya", "karanfil", "zambak", "sümbül", "orkide"],
            insects: ["karınca", "sinek", "çekirge", "pire", "termit"],
            pleasant: ["keyif", "aşk", "huzur", "mutluluk", "eğlence"],
            unpleasant: ["korku", "nefret", "kavga", "üzüntü", "tiksinti"]
        }
    },
    zh: {
        version: IAT_MATERIAL_VERSIONS.zh,
        language: "zh",
        labels: {
            flowers: "花卉",
            insects: "昆虫",
            pleasant: "愉快",
            unpleasant: "不愉快"
        },
        combinedLabels: {
            "flowers+pleasant": "花卉或愉快",
            "flowers+unpleasant": "花卉或不愉快",
            "insects+pleasant": "昆虫或愉快",
            "insects+unpleasant": "昆虫或不愉快"
        },
        words: {
            flowers: ["玫瑰", "牡丹", "水仙", "茉莉", "月季"],
            insects: ["蚂蚁", "苍蝇", "蚊子", "黄蜂", "蟑螂"],
            pleasant: ["喜悦", "爱情", "和平", "幸福", "欢乐"],
            unpleasant: ["痛苦", "仇恨", "战争", "悲伤", "厌恶"]
        }
    },
    ja: {
        version: IAT_MATERIAL_VERSIONS.ja,
        language: "ja",
        labels: {
            flowers: "花",
            insects: "昆虫",
            pleasant: "快い",
            unpleasant: "不快な"
        },
        combinedLabels: {
            "flowers+pleasant": "花 または 快い",
            "flowers+unpleasant": "花 または 不快な",
            "insects+pleasant": "昆虫 または 快い",
            "insects+unpleasant": "昆虫 または 不快な"
        },
        words: {
            flowers: ["バラ", "チューリップ", "ヒマワリ", "アサガオ", "タンポポ"],
            insects: ["アリ", "ハエ", "カマキリ", "スズメバチ", "ゴキブリ"],
            pleasant: ["喜び", "愛情", "平和", "幸せ", "笑顔"],
            unpleasant: ["痛み", "憎しみ", "戦争", "恐怖", "嫌悪"]
        }
    },
    ar: {
        version: IAT_MATERIAL_VERSIONS.ar,
        language: "ar",
        labels: {
            flowers: "زهور",
            insects: "حشرات",
            pleasant: "سارّ",
            unpleasant: "غير سارّ"
        },
        combinedLabels: {
            "flowers+pleasant": "زهور أو سارّ",
            "flowers+unpleasant": "زهور أو غير سارّ",
            "insects+pleasant": "حشرات أو سارّ",
            "insects+unpleasant": "حشرات أو غير سارّ"
        },
        words: {
            flowers: ["توليب", "قرنفل", "زنبق", "أوركيد", "بنفسج"],
            insects: ["ذباب", "بعوض", "صرصور", "خنفساء", "جراد"],
            pleasant: ["سعادة", "بهجة", "ضحك", "راحة", "تفاؤل"],
            unpleasant: ["كراهية", "حزن", "خوف", "تقزز", "معاناة"]
        }
    },
    fa: {
        version: IAT_MATERIAL_VERSIONS.fa,
        language: "fa",
        labels: {
            flowers: "گل\u200cها",
            insects: "حشره\u200cها",
            pleasant: "خوشایند",
            unpleasant: "ناخوشایند"
        },
        combinedLabels: {
            "flowers+pleasant": "گل\u200cها یا خوشایند",
            "flowers+unpleasant": "گل\u200cها یا ناخوشایند",
            "insects+pleasant": "حشره\u200cها یا خوشایند",
            "insects+unpleasant": "حشره\u200cها یا ناخوشایند"
        },
        words: {
            flowers: ["شمعدانی", "میخک", "سنبل", "اطلسی", "بابونه"],
            insects: ["مورچه", "سوسک", "پشه", "زنبور", "موریانه"],
            pleasant: ["عشق", "دوستی", "آرامش", "لذت", "خنده"],
            unpleasant: ["درد", "نفرت", "خشونت", "اندوه", "ترس"]
        }
    },
    he: {
        version: IAT_MATERIAL_VERSIONS.he,
        language: "he",
        labels: {
            flowers: "פרחים",
            insects: "חרקים",
            pleasant: "נעים",
            unpleasant: "לא נעים"
        },
        combinedLabels: {
            "flowers+pleasant": "פרחים או נעים",
            "flowers+unpleasant": "פרחים או לא נעים",
            "insects+pleasant": "חרקים או נעים",
            "insects+unpleasant": "חרקים או לא נעים"
        },
        words: {
            flowers: ["חמנית", "טוליפ", "סחלב", "לבנדר", "גרברה"],
            insects: ["נמלה", "זבוב", "יתוש", "צרעה", "חרגול"],
            pleasant: ["אהבה", "מתנה", "צחוק", "תענוג", "חיוך"],
            unpleasant: ["כאב", "שנאה", "פחד", "עצבות", "גועל"]
        }
    },
    hu: {
        version: IAT_MATERIAL_VERSIONS.hu,
        language: "hu",
        labels: {
            flowers: "Virágok",
            insects: "Rovarok",
            pleasant: "Kellemes",
            unpleasant: "Kellemetlen"
        },
        combinedLabels: {
            "flowers+pleasant": "Virágok vagy kellemes",
            "flowers+unpleasant": "Virágok vagy kellemetlen",
            "insects+pleasant": "Rovarok vagy kellemes",
            "insects+unpleasant": "Rovarok vagy kellemetlen"
        },
        words: {
            flowers: ["tulipán", "szegfű", "orchidea", "liliom", "pipacs"],
            insects: ["hangya", "szúnyog", "darázs", "csótány", "poloska"],
            pleasant: ["öröm", "szeretet", "béke", "boldogság", "nevetés"],
            unpleasant: ["fájdalom", "gyűlölet", "háború", "bánat", "undor"]
        }
    }
}

// the material registry's spec (src/lib/tasks/material): one set per
// material language (German, the fallback, first; then English, the four of
// Batch 10, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew and Hungarian); a page in another language runs the German set with the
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
