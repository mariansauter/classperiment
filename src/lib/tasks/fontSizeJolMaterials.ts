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
// Greek (December 2026; internal/greek-material/material/font_size_jol/el.json
// and el.notes.md):
//   font-el-own-v1     an own, unnormed pool by the German method, chosen for a
//                      spelling without doubt; not yet read by a native speaker
// Polish, Turkish, Chinese and Japanese (December 2026; internal/lang-wave/<locale>/material/
// font_size_jol/<code>.json and <code>.notes.md): own, unnormed pools by the German
// method, chosen for one obvious way of typing each word; not yet read by a native speaker:
//   font-pl-own-v1     letters a to z only (foldPolish)
//   font-tr-own-v1     letters a to z only (foldTurkish)
//   font-zh-own-v1     two simplified characters each, nothing folded
//   font-ja-own-v1     kanji or katakana; every accepted written form counts (foldJapanese)
// Arabic, Persian and Hebrew (January 2027; internal/lang-wave/<locale>/material/
// font_size_jol/<code>.json and <code>.notes.md): own, unnormed pools by the German
// method, each word with one obvious spelling; not yet read by a native speaker:
//   font-ar-own-v1     no word with hamza or ta marbuta; the forms of alef count as one (foldArabic)
//   font-fa-own-v1     an Arabic keyboard and a half-space cost nothing (foldPersian)
//   font-he-own-v1     written without vowel points; final letters count as the ordinary ones (foldHebrew)
// Hungarian (January 2027; internal/lang-wave/hu/material/font_size_jol/hu.json and
// hu.notes.md): an own, unnormed pool by the same method; not yet read by a native speaker:
//   font-hu-own-v1     letters a to z only (foldHungarian)
// Every pool keeps the rules the recall depends on (tests/fontSizeJol.test.ts):
// 24 + 2 distinct words after the recall's normalisation, no two within one
// edit, the example word outside both lists and not within one edit, at most
// 7 letters. The English pool and the four pools of Batch 10 use only the letters a to z, so a typed
// word never hinges on an accent (the scoring folds accents for them anyway,
// fontSizeJolLogic.ts); the Greek words carry their tonos, and the scoring folds it
// with the final sigma and capitals (foldGreek). The Brazilian pool has the material language "pt" (a
// pt-BR page resolves to it; the delivered file says "pt-BR"); its version id
// keeps the delivered spelling. A changed word is a new version. No runtime
// imports apart from taskMetadata's constants, the locale registry and the
// material registry.

import { FSJ_MATERIAL_VERSION } from "./taskMetadata"
import { isMaterialVersionOf, materialVariant, resolveMaterial } from "./material/resolve"
import type { MaterialVariant, TaskMaterialSpec } from "./material/types"

export type FsjSize = "small" | "large"

// the material languages (the Brazilian pool: "pt")
export type FsjLanguage = "de" | "en" | "fr" | "es" | "it" | "pt" | "el" | "pl" | "tr" | "zh" | "ja" | "ar" | "fa" | "he" | "hu"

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
    // a language with several scripts (Japanese): per word every written form that
    // counts as the word when it is typed, the shown one included
    accepted?: Readonly<Record<string, readonly string[]>>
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

// Greek (el.json, December 2026)
export const FSJ_MATERIAL_EL: FsjMaterial = {
    version: "font-el-own-v1",
    language: "el",
    words: [
        "αστέρι", "καρφί", "σούπα", "ποτάμι", "αχλάδι", "χαρτί", "βουνό", "πιάτο",
        "κουνέλι", "βελόνα", "κάστρο", "σκάλα", "βάρκα", "λεμόνι", "πέτρα", "παλτό",
        "σαπούνι", "ρολόι", "καλάθι", "φανάρι", "κάλτσα", "κερί", "φτερό", "κουμπί"
    ],
    practice: [
        { word: "καρέκλα", size: "small" },
        { word: "τσάντα", size: "large" }
    ],
    previewWord: "λάμπα"
}

// Polish (pl.json, December 2026)
export const FSJ_MATERIAL_PL: FsjMaterial = {
    version: "font-pl-own-v1",
    language: "pl",
    words: [
        "wyspa", "drabina", "zupa", "motyl", "gruszka", "kreda", "namiot", "miska",
        "papier", "zegar", "szyszka", "mapa", "rower", "wiadro", "moneta", "szalik",
        "wazon", "parasol", "balon", "flaga", "koszyk", "dywan", "statek", "guzik"
    ],
    practice: [
        { word: "kwiat", size: "small" },
        { word: "torba", size: "large" }
    ],
    previewWord: "lampa"
}

// Turkish (tr.json, December 2026)
export const FSJ_MATERIAL_TR: FsjMaterial = {
    version: "font-tr-own-v1",
    language: "tr",
    words: [
        "gemi", "makas", "peynir", "orman", "bardak", "kirpi", "defter", "halat",
        "limon", "ceket", "kule", "sabun", "tarla", "horoz", "mektup", "sepet",
        "eldiven", "mantar", "testere", "vazo", "havuz", "heykel", "anahtar", "kova"
    ],
    practice: [
        { word: "elma", size: "small" },
        { word: "bavul", size: "large" }
    ],
    previewWord: "lamba"
}

// Chinese (zh.json, December 2026)
export const FSJ_MATERIAL_ZH: FsjMaterial = {
    version: "font-zh-own-v1",
    language: "zh",
    words: [
        "瀑布", "斧头", "豆腐", "轮船", "葡萄", "粉笔", "森林", "茶壶",
        "骆驼", "邮票", "楼梯", "领带", "卡车", "蛋糕", "沙发", "火山",
        "牙刷", "羽毛", "水桶", "灯笼", "抽屉", "雨伞", "冰箱", "蜡烛"
    ],
    practice: [
        { word: "西瓜", size: "small" },
        { word: "书包", size: "large" }
    ],
    previewWord: "风筝"
}

// Japanese (ja.json, December 2026)
export const FSJ_MATERIAL_JA: FsjMaterial = {
    version: "font-ja-own-v1",
    language: "ja",
    words: [
        "鉛筆", "バナナ", "火山", "タオル", "カメラ", "金魚", "テント", "手紙",
        "時計", "リボン", "神社", "ヨット", "ペンギン", "財布", "バケツ", "大根",
        "ベンチ", "風船", "靴下", "磁石", "指輪", "電車", "ハンカチ", "看板"
    ],
    practice: [
        { word: "絵本", size: "small" },
        { word: "ロボット", size: "large" }
    ],
    previewWord: "水筒",
    // kanji, hiragana and katakana (ja.accept.json, as delivered)
    accepted: {
        "鉛筆": ["鉛筆", "えんぴつ", "エンピツ"],
        "バナナ": ["バナナ", "ばなな"],
        "火山": ["火山", "かざん", "カザン"],
        "タオル": ["タオル", "たおる"],
        "カメラ": ["カメラ", "かめら"],
        "金魚": ["金魚", "きんぎょ", "キンギョ"],
        "テント": ["テント", "てんと"],
        "手紙": ["手紙", "てがみ", "テガミ"],
        "時計": ["時計", "とけい", "トケイ"],
        "リボン": ["リボン", "りぼん"],
        "神社": ["神社", "じんじゃ", "ジンジャ"],
        "ヨット": ["ヨット", "よっと"],
        "ペンギン": ["ペンギン", "ぺんぎん"],
        "財布": ["財布", "さいふ", "サイフ"],
        "バケツ": ["バケツ", "ばけつ"],
        "大根": ["大根", "だいこん", "ダイコン"],
        "ベンチ": ["ベンチ", "べんち"],
        "風船": ["風船", "ふうせん", "フウセン"],
        "靴下": ["靴下", "くつした", "クツシタ", "くつ下"],
        "磁石": ["磁石", "じしゃく", "ジシャク"],
        "指輪": ["指輪", "ゆびわ", "ユビワ", "指環"],
        "電車": ["電車", "でんしゃ", "デンシャ"],
        "ハンカチ": ["ハンカチ", "はんかち"],
        "看板": ["看板", "かんばん", "カンバン"],
        "絵本": ["絵本", "えほん", "エホン"],
        "ロボット": ["ロボット", "ろぼっと"],
        "水筒": ["水筒", "すいとう", "スイトウ"]
    }
}

// Arabic (ar.json, January 2027)
export const FSJ_MATERIAL_AR: FsjMaterial = {
    version: "font-ar-own-v1",
    language: "ar",
    words: [
        "قارب", "مفتاح", "برتقال", "بركان", "دفتر", "تمساح", "قميص", "فنجان",
        "عصفور", "مصعد", "صابون", "قطار", "سنجاب", "فلفل", "منديل", "حصان",
        "برميل", "خاتم", "ميزان", "هاتف", "مسمار", "شلال", "فستان", "صندوق"
    ],
    practice: [
        { word: "قناع", size: "small" },
        { word: "حزام", size: "large" }
    ],
    previewWord: "مصباح"
}

// Persian (fa.json, January 2027)
export const FSJ_MATERIAL_FA: FsjMaterial = {
    version: "font-fa-own-v1",
    language: "fa",
    words: [
        "دوربین", "جنگل", "پنیر", "کبریت", "خرگوش", "لیوان", "کامیون", "جوراب",
        "فانوس", "گردو", "نیمکت", "جزیره", "مسواک", "بادکنک", "انگشتر", "سوزن",
        "هواپیما", "یخچال", "کبوتر", "کلاه", "کاکتوس", "گیلاس", "جارو", "مجسمه"
    ],
    practice: [
        { word: "درخت", size: "small" },
        { word: "چمدان", size: "large" }
    ],
    previewWord: "لامپ"
}

// Hebrew (he.json, January 2027)
export const FSJ_MATERIAL_HE: FsjMaterial = {
    version: "font-he-own-v1",
    language: "he",
    words: [
        "עפיפון", "גבינה", "סולם", "צפרדע", "כפתור", "ארמון", "לימון", "רכבת",
        "מברשת", "ינשוף", "קומקום", "צעיף", "נדנדה", "בקבוק", "מסמר", "רמזור",
        "שרשרת", "סירה", "אגרטל", "מצלמה", "מלפפון", "מגבת", "נוצה", "שטיח"
    ],
    practice: [
        { word: "ארנב", size: "small" },
        { word: "שמלה", size: "large" }
    ],
    previewWord: "צלחת"
}

// Hungarian (hu.json, January 2027)
export const FSJ_MATERIAL_HU: FsjMaterial = {
    version: "font-hu-own-v1",
    language: "hu",
    words: [
        "kavics", "sapka", "vonat", "gomba", "csomag", "medve", "torony", "csizma",
        "doboz", "eper", "kulcs", "patak", "harang", "szobor", "kamion", "kefe",
        "palota", "torta", "csavar", "hinta", "gyertya", "kakas", "szoknya", "vitorla"
    ],
    practice: [
        { word: "sziget", size: "small" },
        { word: "csont", size: "large" }
    ],
    previewWord: "tigris"
}

// the material registry's spec (src/lib/tasks/material): German (the
// fallback), English, then the thirteen further languages; a page without a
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
        { language: "pt", version: FSJ_MATERIAL_PT.version, material: FSJ_MATERIAL_PT },
        { language: "el", version: FSJ_MATERIAL_EL.version, material: FSJ_MATERIAL_EL },
        { language: "pl", version: FSJ_MATERIAL_PL.version, material: FSJ_MATERIAL_PL },
        { language: "tr", version: FSJ_MATERIAL_TR.version, material: FSJ_MATERIAL_TR },
        { language: "zh", version: FSJ_MATERIAL_ZH.version, material: FSJ_MATERIAL_ZH },
        { language: "ja", version: FSJ_MATERIAL_JA.version, material: FSJ_MATERIAL_JA },
        { language: "ar", version: FSJ_MATERIAL_AR.version, material: FSJ_MATERIAL_AR },
        { language: "fa", version: FSJ_MATERIAL_FA.version, material: FSJ_MATERIAL_FA },
        { language: "he", version: FSJ_MATERIAL_HE.version, material: FSJ_MATERIAL_HE },
        { language: "hu", version: FSJ_MATERIAL_HU.version, material: FSJ_MATERIAL_HU }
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
