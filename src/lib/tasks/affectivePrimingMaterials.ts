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
// Greek (language el; December 2026): an own set of the same shape, pasted as
// delivered (internal/greek-material/material/affective_priming/el.json and
// el.notes.md); editorial valences, no norms; the targets are adjectives in
// the neuter singular; not yet read by a native speaker.
//
// Polish, Turkish, Chinese and Japanese (December 2026): own sets of the same shape, pasted as
// delivered (internal/lang-wave/<locale>/material/affective_priming/
// <code>.json and <code>.notes.md); editorial valences, no norms; not yet read by
// a native speaker. The order of each list is part of the set (which prime meets
// which target).
// Chinese: simplified characters, the material of a zh-CN page.
//
// Arabic, Persian and Hebrew (January 2027): own sets of the same shape, pasted as
// delivered (internal/lang-wave/<locale>/material/affective_priming/
// <code>.json and <code>.notes.md); editorial valences, no norms; not yet read by
// a native speaker. The order of each list is part of the set. No capitals; the
// words hold no vowel signs and no direction marks.
//
// Hungarian (January 2027): an own set of the same shape, pasted as delivered
// (internal/lang-wave/hu/material/affective_priming/hu.json and hu.notes.md);
// editorial valences, no norms; not yet read by a native speaker. The order of each
// list is part of the set.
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

// one set per material language: the German one, the English one of Batch 11, the four of Batch 10, those of December 2026 (el, pl, tr, zh, ja) and those of January 2027 (ar, fa, he, hu), as delivered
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
    },
    el: {
        version: AFP_MATERIAL_VERSIONS.el,
        language: "el",
        primes: {
            positive: ["ταξίδι", "δώρο", "επιτυχία", "φιλία", "μουσική", "ήλιος", "γέλιο", "λουλούδι"],
            negative: ["ατύχημα", "απάτη", "βία", "πόλεμος", "σκουπίδι", "δηλητήριο", "φόβος", "απώλεια"]
        },
        targets: {
            positive: ["ευχάριστο", "ευγενικό", "όμορφο", "υπέροχο", "χαρούμενο", "αξιαγάπητο", "θαυμάσιο", "τέλειο"],
            negative: ["δυσάρεστο", "απάνθρωπο", "άσχημο", "τρομακτικό", "θλιβερό", "αηδιαστικό", "εχθρικό", "μισητό"]
        },
        practice: {
            primes: { positive: ["γιορτή", "αγκαλιά"], negative: ["πόνος", "τσακωμός"] },
            targets: { positive: ["ωραίο", "σπουδαίο"], negative: ["κακό", "άχρηστο"] }
        }
    },
    pl: {
        version: AFP_MATERIAL_VERSIONS.pl,
        language: "pl",
        primes: {
            positive: ["wakacje", "prezent", "sukces", "wolność", "muzyka", "słońce", "śmiech", "kwiat"],
            negative: ["wypadek", "oszustwo", "tortury", "wojna", "choroba", "trucizna", "lęk", "strata"]
        },
        targets: {
            positive: ["przyjemny", "życzliwy", "piękny", "cudowny", "wesoły", "uroczy", "wspaniały", "świetny"],
            negative: ["paskudny", "okrutny", "brzydki", "straszny", "smutny", "wstrętny", "wrogi", "fatalny"]
        },
        practice: {
            primes: { positive: ["radość", "zabawa"], negative: ["ból", "kłótnia"] },
            targets: { positive: ["miły", "dobry"], negative: ["zły", "kiepski"] }
        }
    },
    tr: {
        version: AFP_MATERIAL_VERSIONS.tr,
        language: "tr",
        primes: {
            positive: ["tatil", "ödül", "başarı", "huzur", "müzik", "piknik", "kahkaha", "çiçek"],
            negative: ["kaza", "ihanet", "işkence", "cinayet", "hastalık", "zehir", "öfke", "kayıp"]
        },
        targets: {
            positive: ["keyifli", "nazik", "güzel", "harika", "neşeli", "sevimli", "muhteşem", "mükemmel"],
            negative: ["berbat", "acımasız", "çirkin", "korkunç", "üzgün", "iğrenç", "saldırgan", "kırıcı"]
        },
        practice: {
            primes: { positive: ["şans", "dostluk"], negative: ["yalan", "kavga"] },
            targets: { positive: ["iyi", "hoş"], negative: ["kötü", "kaba"] }
        }
    },
    zh: {
        version: AFP_MATERIAL_VERSIONS.zh,
        language: "zh",
        primes: {
            positive: ["旅行", "礼物", "成功", "和平", "音乐", "阳光", "笑声", "鲜花"],
            negative: ["车祸", "诈骗", "虐待", "战争", "垃圾", "毒药", "恐惧", "损失"]
        },
        targets: {
            positive: ["精彩", "友好", "漂亮", "愉快", "开朗", "可爱", "优秀", "完美"],
            negative: ["讨厌", "残忍", "丑陋", "糟糕", "难过", "恶心", "凶狠", "悲惨"]
        },
        practice: {
            primes: { positive: ["幸运", "拥抱"], negative: ["痛苦", "疾病"] },
            targets: { positive: ["善良", "出色"], negative: ["差劲", "肮脏"] }
        }
    },
    ja: {
        version: AFP_MATERIAL_VERSIONS.ja,
        language: "ja",
        primes: {
            positive: ["旅行", "宝物", "成功", "平和", "親友", "青空", "笑顔", "花束"],
            negative: ["事故", "詐欺", "拷問", "戦争", "病気", "猛毒", "絶望", "失敗"]
        },
        targets: {
            positive: ["面白い", "優しい", "美しい", "楽しい", "明るい", "かわいい", "うれしい", "素晴らしい"],
            negative: ["苦しい", "つらい", "悲しい", "寂しい", "情けない", "腹立たしい", "ひどい", "恐ろしい"]
        },
        practice: {
            primes: { positive: ["幸運", "合格"], negative: ["犯罪", "借金"] },
            targets: { positive: ["おいしい", "温かい"], negative: ["まずい", "汚い"] }
        }
    },
    ar: {
        version: AFP_MATERIAL_VERSIONS.ar,
        language: "ar",
        primes: {
            positive: ["عطلة", "جائزة", "إنجاز", "صداقة", "رحلة", "حديقة", "ابتسامة", "حلوى"],
            negative: ["حادث", "احتيال", "جريمة", "كارثة", "قمامة", "سموم", "كابوس", "خسارة"]
        },
        targets: {
            positive: ["ممتع", "حنون", "أنيق", "رائع", "مبهج", "لذيذ", "ناجح", "ممتاز"],
            negative: ["مزعج", "شرير", "مقزز", "مخيف", "حزين", "قبيح", "أناني", "بائس"]
        },
        practice: {
            primes: { positive: ["راحة", "عناق"], negative: ["صداع", "كذب"] },
            targets: { positive: ["جيد", "محترم"], negative: ["رديء", "ممل"] }
        }
    },
    fa: {
        version: AFP_MATERIAL_VERSIONS.fa,
        language: "fa",
        primes: {
            positive: ["تعطیلات", "جایزه", "موفقیت", "آرامش", "موسیقی", "جشن", "خنده", "دوستی"],
            negative: ["بیماری", "خیانت", "خشونت", "دزدی", "زباله", "اضطراب", "کابوس", "فاجعه"]
        },
        targets: {
            positive: ["دلپذیر", "باشکوه", "خوشحال", "قشنگ", "صمیمی", "مهربان", "جذاب", "عالی"],
            negative: ["خودخواه", "بدجنس", "کثیف", "ترسناک", "ناگوار", "غمگین", "زشت", "سنگدل"]
        },
        practice: {
            primes: { positive: ["مهمانی", "شیرینی"], negative: ["درد", "دعوا"] },
            targets: { positive: ["خوب", "بامزه"], negative: ["خراب", "حسود"] }
        }
    },
    he: {
        version: AFP_MATERIAL_VERSIONS.he,
        language: "he",
        primes: {
            positive: ["חופשה", "מתנה", "הצלחה", "אהבה", "מנגינה", "טיול", "צחוק", "פרח"],
            negative: ["תאונה", "בגידה", "אלימות", "מחלה", "זבל", "רעל", "פחד", "כישלון"]
        },
        targets: {
            positive: ["נעים", "ידידותי", "יפה", "נפלא", "שמח", "חמוד", "מרהיב", "מושלם"],
            negative: ["שנוא", "אכזרי", "מכוער", "נורא", "עצוב", "מגעיל", "עוין", "אומלל"]
        },
        practice: {
            primes: { positive: ["נשיקה", "חיבוק"], negative: ["כאב", "עלבון"] },
            targets: { positive: ["טוב", "נהדר"], negative: ["גרוע", "מרגיז"] }
        }
    },
    hu: {
        version: AFP_MATERIAL_VERSIONS.hu,
        language: "hu",
        primes: {
            positive: ["béke", "ajándék", "siker", "nyaralás", "zene", "napfény", "nevetés", "ölelés"],
            negative: ["baleset", "csalás", "kínzás", "háború", "betegség", "méreg", "félelem", "kudarc"]
        },
        targets: {
            positive: ["kellemes", "kedves", "gyönyörű", "csodálatos", "vidám", "elbűvölő", "remek", "kiváló"],
            negative: ["pocsék", "kegyetlen", "csúnya", "szörnyű", "gonosz", "undorító", "ellenséges", "szomorú"]
        },
        practice: {
            primes: { positive: ["szerencse", "csók"], negative: ["fájdalom", "veszekedés"] },
            targets: { positive: ["szép", "szuper"], negative: ["rossz", "borzalmas"] }
        }
    }
}

// the material registry's spec (src/lib/tasks/material): one set per
// material language (German, the fallback, first; then English, the four of
// Batch 10, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew and Hungarian); a page in another language runs the German set with the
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
