// The material of evaluative conditioning (evaluative_conditioning, v0.17.8;
// students see "Names and Impressions"), material version ec-word-de-v1: the
// specification's own six made-up names, the practice name and twelve own
// German words in three intended groups. Nothing here is normed: the names
// carry no guaranteed affective neutrality (the ratings before the pairings
// record what is there), and the words are an own selection, neither a
// BAWL-R import nor a normed list; the word check after the main measure
// shows how the class actually judged them. A changed name or word is a new
// material version.
//
// v0.23 (Batch 10): four further material versions with the same shape, the
// same word ids and the same name initials: ec-word-fr-v1, ec-word-es-v1,
// ec-word-it-v1 and ec-word-pt-BR-v1 (material language pt; a pt-BR page
// resolves to it). Their words are own selections checked against the
// valence norms of each language (internal/batch10-material); the Spanish
// set replaces two names that mean something in Spanish (Lefa -> Lepa,
// Meko -> Mebo), the others keep the German names.
//
// Batch 11 (the owner's decision of 2026-11-13): ec-word-en-v1, the English
// set as delivered (internal/batch11-english/material/evaluative_conditioning/
// en.json): the six names and Daku unchanged, twelve own, unnormed words.
//
// December 2026: ec-word-el-v1, the Greek set as delivered (internal/greek-material/
// material/evaluative_conditioning/el.json and el.notes.md): the six names and
// Daku unchanged, in Latin letters (the ids are their initials and the summary's
// key names them), twelve own, unnormed words; not yet read by a native speaker.
//
// December 2026: Polish, Turkish, Chinese and Japanese as delivered (internal/lang-wave/
// <locale>/material/evaluative_conditioning/<code>.json and <code>.notes.md): twelve
// own, unnormed words each, the names in Latin letters with the same initials; a name
// that means something in the language is replaced; not yet read by a native speaker:
//   ec-word-pl-v1: R Rilu, M Mebo
//   ec-word-tr-v1: M Mepo, S Suta
//   ec-word-zh-v1: practice Dako
//   ec-word-ja-v1: M Mupe, S Semu, practice Dimo
//
// January 2027: Arabic, Persian and Hebrew as delivered (internal/lang-wave/
// <locale>/material/evaluative_conditioning/<code>.json and <code>.notes.md): twelve
// own, unnormed words each; the names in the letters of the language, six names of its
// own and Daku for the practice, written with their vowels. The ids stay R, T, L, M, S
// and V, the initials of the names as they sound; not yet read by a native speaker:
//   ec-word-ar-v1: Ralu, Tisha, Lughi, Muki, Suta, Vizo, practice Daku
//   ec-word-fa-v1: Rafu, Tisi, Ladu, Muki, Sanu, Vapi, practice Daku
//   ec-word-he-v1: Rigi, Tolu, Luga, Mibo, Suza, Viti, practice Daku
//
// January 2027: Hungarian as delivered (internal/lang-wave/hu/material/
// evaluative_conditioning/hu.json and hu.notes.md): twelve own, unnormed words; the
// German names, but for those that remind of a Hungarian word; not yet read by a
// native speaker:
//   ec-word-hu-v1: T Tovo, M Mebo, S Sigu
//
// A page in one of these languages runs its own set; every other page keeps
// the German set with the "Task language" notice. The class result keeps the
// versions apart where words are counted (the word check per word).

import { EC_MATERIAL_VERSION, EC_NAME_IDS, EC_VALENCES, type EcNameId, type EcValence } from "./taskMetadata"
import { defineMaterialSpec, materialVariant, variantOf } from "./material/resolve"
import type { TaskMaterialSpec } from "./material/types"

export type EcWordId = `${EcValence}${1 | 2 | 3 | 4}`

export interface EcWord {
    id: EcWordId
    // the intended group (P pleasant, U unpleasant, N neutral)
    valence: EcValence
    word: string
}

export interface EcMaterial {
    version: string
    // the six names by their initials, in the specification's order
    names: Readonly<Record<EcNameId, string>>
    // the practice rating's name (never paired, never rated again)
    practiceName: string
    // the twelve words, four per intended group, in the specification's order
    words: readonly EcWord[]
}

type EcWordGroups = Record<EcValence, readonly [string, string, string, string]>

// the twelve words in the specification's order (P1-P4, U1-U4, N1-N4)
const wordsOf = (groups: EcWordGroups): EcWord[] =>
    EC_VALENCES.flatMap((valence) => groups[valence].map((word, index) => ({ id: `${valence}${index + 1}` as EcWordId, valence, word })))

const WORDS: EcWordGroups = {
    P: ["Freude", "Freundschaft", "Geborgenheit", "Fröhlichkeit"],
    U: ["Streit", "Ärger", "Ekel", "Enttäuschung"],
    N: ["Tisch", "Ordner", "Schalter", "Behälter"]
}

export const EC_MATERIAL: EcMaterial = {
    version: EC_MATERIAL_VERSION,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf(WORDS)
}

// the material versions of the further languages (Batch 10 and, for English, Batch 11; as delivered)
export const EC_MATERIAL_VERSIONS = {
    de: EC_MATERIAL_VERSION,
    en: "ec-word-en-v1",
    fr: "ec-word-fr-v1",
    es: "ec-word-es-v1",
    it: "ec-word-it-v1",
    pt: "ec-word-pt-BR-v1",
    el: "ec-word-el-v1",
    pl: "ec-word-pl-v1",
    tr: "ec-word-tr-v1",
    zh: "ec-word-zh-v1",
    ja: "ec-word-ja-v1",
    ar: "ec-word-ar-v1",
    fa: "ec-word-fa-v1",
    he: "ec-word-he-v1",
    hu: "ec-word-hu-v1"
} as const

export type EcMaterialLanguage = keyof typeof EC_MATERIAL_VERSIONS

// English (own words, no norms; the German names kept)
export const EC_MATERIAL_EN: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.en,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["joy", "friendship", "affection", "delight"],
        U: ["quarrel", "anger", "disgust", "frustration"],
        N: ["cupboard", "folder", "switch", "container"]
    })
}

// French (FAN norms; the German names kept, none is a French word form)
export const EC_MATERIAL_FR: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.fr,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["joie", "amitié", "tendresse", "bonheur"],
        U: ["dispute", "colère", "dégoût", "déception"],
        N: ["table", "placard", "interrupteur", "seau"]
    })
}

// Spanish (Stadthagen-Gonzalez et al. 2017; Lefa and Meko replaced by Lepa
// and Mebo, same initials and shape)
export const EC_MATERIAL_ES: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.es,
    names: { R: "Ranu", T: "Tovi", L: "Lepa", M: "Mebo", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["alegría", "amistad", "cariño", "felicidad"],
        U: ["pelea", "odio", "asco", "decepción"],
        N: ["mesa", "carpeta", "interruptor", "recipiente"]
    })
}

// Italian (ANEW-IT; the German names kept)
export const EC_MATERIAL_IT: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.it,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["gioia", "amicizia", "affetto", "allegria"],
        U: ["litigio", "rabbia", "disgusto", "delusione"],
        N: ["tavolo", "matita", "lampada", "sedia"]
    })
}

// Brazilian Portuguese (Janczura et al. 2017; the German names kept)
export const EC_MATERIAL_PT: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.pt,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["alegria", "amizade", "aconchego", "felicidade"],
        U: ["briga", "raiva", "nojo", "decepção"],
        N: ["mesa", "cadeira", "lápis", "copo"]
    })
}

// Greek (own words, no norms; the German names kept, in Latin letters)
export const EC_MATERIAL_EL: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.el,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["γέλιο", "φιλία", "τρυφερότητα", "κέφι"],
        U: ["τσακωμός", "θυμός", "αηδία", "απογοήτευση"],
        N: ["καρέκλα", "φάκελος", "διακόπτης", "ντουλάπι"]
    })
}

// Polish (own words, no norms)
export const EC_MATERIAL_PL: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.pl,
    names: { R: "Rilu", T: "Tovi", L: "Lefa", M: "Mebo", S: "Suna", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["radość", "przyjaźń", "czułość", "szczęście"],
        U: ["kłótnia", "złość", "wstręt", "rozczarowanie"],
        N: ["krzesło", "segregator", "szafka", "pojemnik"]
    })
}

// Turkish (own words, no norms)
export const EC_MATERIAL_TR: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.tr,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Mepo", S: "Suta", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["mutluluk", "dostluk", "şefkat", "keyif"],
        U: ["kavga", "öfke", "tiksinti", "pişmanlık"],
        N: ["sandalye", "klasör", "çekmece", "kablo"]
    })
}

// Chinese (own words, no norms)
export const EC_MATERIAL_ZH: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.zh,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Meko", S: "Suna", V: "Vepi" },
    practiceName: "Dako",
    words: wordsOf({
        P: ["喜悦", "友谊", "温暖", "欢乐"],
        U: ["争吵", "愤怒", "厌恶", "失望"],
        N: ["桌子", "铅笔", "开关", "纸箱"]
    })
}

// Japanese (own words, no norms)
export const EC_MATERIAL_JA: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.ja,
    names: { R: "Ranu", T: "Tovi", L: "Lefa", M: "Mupe", S: "Semu", V: "Vepi" },
    practiceName: "Dimo",
    words: wordsOf({
        P: ["喜び", "友情", "安心", "幸せ"],
        U: ["争い", "怒り", "嫌悪", "失望"],
        N: ["本棚", "封筒", "電球", "容器"]
    })
}

// Arabic (own words, no norms)
export const EC_MATERIAL_AR: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.ar,
    names: { R: "رالو", T: "تيشا", L: "لوغي", M: "موكي", S: "سوتا", V: "فيزو" },
    practiceName: "داكو",
    words: wordsOf({
        P: ["سعادة", "صداقة", "أمان", "ضحك"],
        U: ["شجار", "غضب", "تقزز", "إحباط"],
        N: ["طاولة", "ملف", "مسطرة", "علبة"]
    })
}

// Persian (own words, no norms)
export const EC_MATERIAL_FA: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.fa,
    names: { R: "رافو", T: "تیسی", L: "لادو", M: "موکی", S: "سانو", V: "واپی" },
    practiceName: "داکو",
    words: wordsOf({
        P: ["خوشحالی", "دوستی", "آرامش", "محبت"],
        U: ["دعوا", "عصبانیت", "نفرت", "ناامیدی"],
        N: ["صندلی", "پوشه", "دستگیره", "کابینت"]
    })
}

// Hebrew (own words, no norms)
export const EC_MATERIAL_HE: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.he,
    names: { R: "ריגי", T: "טולו", L: "לוגה", M: "מיבו", S: "סוזה", V: "ויטי" },
    practiceName: "דאקו",
    words: wordsOf({
        P: ["הנאה", "ידידות", "חיבה", "צחוק"],
        U: ["מריבה", "כעס", "גועל", "אכזבה"],
        N: ["שולחן", "קלסר", "מגירה", "מזלג"]
    })
}

// Hungarian (own words, no norms)
export const EC_MATERIAL_HU: EcMaterial = {
    version: EC_MATERIAL_VERSIONS.hu,
    names: { R: "Ranu", T: "Tovo", L: "Lefa", M: "Mebo", S: "Sigu", V: "Vepi" },
    practiceName: "Daku",
    words: wordsOf({
        P: ["öröm", "barátság", "szeretet", "jókedv"],
        U: ["veszekedés", "harag", "undor", "csalódás"],
        N: ["asztal", "mappa", "kapcsoló", "szekrény"]
    })
}

// the material registry's spec (src/lib/tasks/material): the German set on
// every page without a set of its own (with the "Task language" notice), the
// English and the thirteen further sets on their own pages
export const EC_MATERIAL_SPEC: TaskMaterialSpec<EcMaterial> = defineMaterialSpec<EcMaterial>({
    taskName: "evaluative_conditioning",
    kinds: ["words", "pictures"],
    variants: [
        { language: "de", version: EC_MATERIAL_VERSION, material: EC_MATERIAL },
        { language: "en", version: EC_MATERIAL_VERSIONS.en, material: EC_MATERIAL_EN },
        { language: "fr", version: EC_MATERIAL_VERSIONS.fr, material: EC_MATERIAL_FR },
        { language: "es", version: EC_MATERIAL_VERSIONS.es, material: EC_MATERIAL_ES },
        { language: "it", version: EC_MATERIAL_VERSIONS.it, material: EC_MATERIAL_IT },
        { language: "pt", version: EC_MATERIAL_VERSIONS.pt, material: EC_MATERIAL_PT },
        { language: "el", version: EC_MATERIAL_VERSIONS.el, material: EC_MATERIAL_EL },
        { language: "pl", version: EC_MATERIAL_VERSIONS.pl, material: EC_MATERIAL_PL },
        { language: "tr", version: EC_MATERIAL_VERSIONS.tr, material: EC_MATERIAL_TR },
        { language: "zh", version: EC_MATERIAL_VERSIONS.zh, material: EC_MATERIAL_ZH },
        { language: "ja", version: EC_MATERIAL_VERSIONS.ja, material: EC_MATERIAL_JA },
        { language: "ar", version: EC_MATERIAL_VERSIONS.ar, material: EC_MATERIAL_AR },
        { language: "fa", version: EC_MATERIAL_VERSIONS.fa, material: EC_MATERIAL_FA },
        { language: "he", version: EC_MATERIAL_VERSIONS.he, material: EC_MATERIAL_HE },
        { language: "hu", version: EC_MATERIAL_VERSIONS.hu, material: EC_MATERIAL_HU }
    ],
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

// the variant a stored material version names; the German one for anything
// else (a summary from before v0.23 carries ec-word-de-v1)
function variantOfVersion(version: unknown) {
    return EC_MATERIAL_SPEC.variants.find((variant) => variant.version === version) ?? variantOf(EC_MATERIAL_SPEC, EC_MATERIAL_SPEC.fallback)
}

// the material of a stored material version (German for an unknown one)
export function ecMaterialOfVersion(version: unknown): EcMaterial {
    return variantOfVersion(version).material
}

// the material language of a stored material version ("de" for an unknown one)
export function ecMaterialLanguageOfVersion(version: unknown): string {
    return variantOfVersion(version).language
}

// the material language of a stored run for the class's item values and the
// runs per material version: German for a run without a version, null for a
// version the task does not know (such a run stands in no row of a language),
// as DRM (drmRunLanguage) and the truth effect (teMaterialOfSummary)
export function ecRunMaterialLanguage(summary: Record<string, unknown>): string | null {
    const version = summary.materialVersion
    if (version === undefined || version === null) return EC_MATERIAL_SPEC.fallback
    return EC_MATERIAL_SPEC.variants.find((variant) => variant.version === version)?.language ?? null
}

// the material of a material language (German for one without a set)
export function ecMaterialOfLanguage(language: unknown): EcMaterial {
    return variantOf(EC_MATERIAL_SPEC, language).material
}

// one of the task's material versions (the German one or a further language's)
export function isEcMaterialVersion(value: unknown): value is string {
    return typeof value === "string" && EC_MATERIAL_SPEC.variants.some((variant) => variant.version === value)
}

// the item id of a word in the class's per-word overview: the German words
// keep their ids (P1 ... N4), the words of a further language carry the
// language ("fr:P1"), so a run is never counted under another language's word
export function ecWordItemId(language: string, id: EcWordId): string {
    return language === EC_MATERIAL_SPEC.fallback || !materialVariant(EC_MATERIAL_SPEC, language) ? id : `${language}:${id}`
}

export const EC_WORD_IDS: readonly EcWordId[] = EC_MATERIAL.words.map((entry) => entry.id)

export function ecNameOf(id: EcNameId, material: EcMaterial = EC_MATERIAL): string {
    return material.names[id]
}

export function ecWordOf(id: EcWordId, material: EcMaterial = EC_MATERIAL): EcWord | null {
    return material.words.find((entry) => entry.id === id) ?? null
}

// the four word ids of a group
export function ecWordIdsOf(valence: EcValence, material: EcMaterial = EC_MATERIAL): EcWordId[] {
    return material.words.filter((entry) => entry.valence === valence).map((entry) => entry.id)
}

export function isEcWordId(value: unknown): value is EcWordId {
    return typeof value === "string" && (EC_WORD_IDS as readonly string[]).includes(value)
}

export function allEcStimulusStrings(material: EcMaterial = EC_MATERIAL): string[] {
    return [...EC_NAME_IDS.map((id) => material.names[id]), material.practiceName, ...material.words.map((entry) => entry.word)]
}
