// The material of the schema-guided scene memory task (schema_scene_memory,
// v0.17.9), material version scm-de-own-v1: the specification's pool of 16
// test objects (eight office-typical, eight unusual), the two material forms
// (A shows the first four objects of both kinds, B the last four, so across
// the forms every object is present once and missing once), the eight fixed
// object places of the picture and the two neutral size-example objects.
// The drawings are our own (schemaSceneArt.ts); no third-party picture
// elements. The object names are the task's only verbal stimuli. The
// enDraft fields were the draft of the English names; since Batch 11 the
// English material (SCM_MATERIAL_EN below) shows exactly these names, and the
// drafts themselves are not read by the runner. A changed drawing or name is
// a new material version.
// No runtime imports apart from the numbers in taskMetadata.ts and the
// material registry's resolver.
//
// v0.23 (Batch 10): four further material versions with the same drawings,
// the same 16 objects (ids, kinds, forms and places unchanged) and names of
// their own: scm-fr-own-v1, scm-es-own-v1, scm-it-own-v1 and
// scm-pt-BR-own-v1 (material language pt; a pt-BR page resolves to it). The
// names are own namings of our own drawings, checked against word
// frequencies of each language (internal/batch10-material).
//
// Batch 11 (the owner's decision of 2026-11-13): scm-en-own-v1, the English
// names as delivered (internal/batch11-english/material/schema_scene_memory/
// en.json; own naming of our own drawings, lower case, no norms), equal to
// the former drafts.
//
// December 2026: scm-el-own-v1, the Greek names as delivered (internal/
// greek-material/material/schema_scene_memory/el.json and el.notes.md; own
// naming of our own drawings, no norms); not yet read by a native speaker.
//
// December 2026: Polish, Turkish, Chinese and Japanese names as delivered (internal/
// lang-wave/<locale>/material/schema_scene_memory/<code>.json and <code>.notes.md;
// own naming of our own drawings, no norms); not yet read by a native speaker:
// scm-pl-own-v1, scm-tr-own-v1, scm-zh-own-v1, scm-ja-own-v1.
//
// January 2027: Arabic, Persian and Hebrew names as delivered (internal/
// lang-wave/<locale>/material/schema_scene_memory/<code>.json and <code>.notes.md;
// own naming of our own drawings, no norms); not yet read by a native speaker:
// scm-ar-own-v1, scm-fa-own-v1, scm-he-own-v1.
//
// January 2027: Hungarian names as delivered (internal/lang-wave/hu/material/
// schema_scene_memory/hu.json and hu.notes.md; own naming of our own drawings, no
// norms); not yet read by a native speaker: scm-hu-own-v1.
//
// A page in one of these languages runs its own names; every other page
// keeps the German names with the "Task language: German." notice. A run
// records its material version; the class result keeps the versions apart
// where objects are named (the table per object).

import { SCM_FORMS, SCM_MATERIAL_VERSION, type ScmForm } from "./taskMetadata"
import { defineMaterialSpec, materialVariant, variantOf } from "./material/resolve"
import type { TaskMaterialSpec } from "./material/types"

export type ScmCategory = "typical" | "unusual"
export type ScmObjectId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6" | "T7" | "T8" | "U1" | "U2" | "U3" | "U4" | "U5" | "U6" | "U7" | "U8"
export type ScmExampleId = "apple" | "key"
export type { ScmForm } from "./taskMetadata"

export interface ScmObject {
    // T1-T8 office-typical, U1-U8 unusual; 1-4 present in form A, 5-8 in form B
    id: ScmObjectId
    // the name shown in the test (the stimulus), in the material's language:
    // German in scm-de-own-v1, French in scm-fr-own-v1 and so on (the field
    // keeps its v0.17.9 name, so the German material stays as it was; read
    // it through scmNameOf)
    de: string
    // the draft of the English names (the German material only; since Batch
    // 11 the English material scm-en-own-v1 shows these names under "de")
    enDraft?: string
    category: ScmCategory
    // the form whose picture contains the object
    form: ScmForm
    // its place in that picture (1-8)
    slot: number
}

// The specification's pool in its order: per kind the four objects of form
// A, then the four of form B. Places: shelf 1-4 (1 and 2 on the upper
// board, 3 and 4 on the lower one), desk 5, 6 and 8, floor 7; typical
// objects at 1, 3, 6 and 8 and unusual ones at 2, 4, 5 and 7 in both forms
export const SCM_OBJECTS: readonly ScmObject[] = [
    { id: "T1", de: "Buch", enDraft: "book", category: "typical", form: "A", slot: 1 },
    { id: "T2", de: "Ordner", enDraft: "binder", category: "typical", form: "A", slot: 3 },
    { id: "T3", de: "Tastatur", enDraft: "keyboard", category: "typical", form: "A", slot: 6 },
    { id: "T4", de: "Telefon", enDraft: "telephone", category: "typical", form: "A", slot: 8 },
    { id: "T5", de: "Tischlampe", enDraft: "desk lamp", category: "typical", form: "B", slot: 6 },
    { id: "T6", de: "Kalender", enDraft: "calendar", category: "typical", form: "B", slot: 1 },
    { id: "T7", de: "Briefumschlag", enDraft: "envelope", category: "typical", form: "B", slot: 3 },
    { id: "T8", de: "Stifthalter", enDraft: "pen holder", category: "typical", form: "B", slot: 8 },
    { id: "U1", de: "Taucherflosse", enDraft: "diving fin", category: "unusual", form: "A", slot: 7 },
    { id: "U2", de: "Kochtopf", enDraft: "cooking pot", category: "unusual", form: "A", slot: 2 },
    { id: "U3", de: "Boxhandschuh", enDraft: "boxing glove", category: "unusual", form: "A", slot: 5 },
    { id: "U4", de: "Spielzeugrakete", enDraft: "toy rocket", category: "unusual", form: "A", slot: 4 },
    { id: "U5", de: "Geige", enDraft: "violin", category: "unusual", form: "B", slot: 5 },
    { id: "U6", de: "Schwimmring", enDraft: "swim ring", category: "unusual", form: "B", slot: 7 },
    { id: "U7", de: "Gartenschaufel", enDraft: "garden trowel", category: "unusual", form: "B", slot: 2 },
    { id: "U8", de: "Teddybär", enDraft: "teddy bear", category: "unusual", form: "B", slot: 4 }
]

export const SCM_OBJECT_IDS: readonly ScmObjectId[] = SCM_OBJECTS.map((object) => object.id)

// the size check's two neutral objects (never tested, never in a picture;
// drawn, their names are not shown); de: the name in the material's language
export interface ScmExample {
    id: ScmExampleId
    de: string
    enDraft?: string
}

export const SCM_EXAMPLES: ReadonlyArray<ScmExample> = [
    { id: "apple", de: "Apfel", enDraft: "apple" },
    { id: "key", de: "Schlüssel", enDraft: "key" }
]

// The eight object places in the drawing's coordinates (800 x 500): the
// top-left corner of a 100 x 100 box whose bottom edge rests on its surface
export interface ScmSlot {
    slot: number
    x: number
    y: number
    surface: "shelf" | "desk" | "floor"
}

export const SCM_SLOTS: readonly ScmSlot[] = [
    { slot: 1, x: 42, y: 64, surface: "shelf" },
    { slot: 2, x: 146, y: 64, surface: "shelf" },
    { slot: 3, x: 42, y: 190, surface: "shelf" },
    { slot: 4, x: 146, y: 190, surface: "shelf" },
    { slot: 5, x: 392, y: 200, surface: "desk" },
    { slot: 6, x: 528, y: 200, surface: "desk" },
    { slot: 7, x: 270, y: 384, surface: "floor" },
    { slot: 8, x: 664, y: 200, surface: "desk" }
]

export interface ScmMaterial {
    version: string
    objects: readonly ScmObject[]
    slots: readonly ScmSlot[]
    // the size examples named in the material's language (v0.23; the German
    // material keeps them in SCM_EXAMPLES, as in v0.17.9: scmExamplesOf)
    examples?: readonly ScmExample[]
}

export const SCM_MATERIAL: ScmMaterial = {
    version: SCM_MATERIAL_VERSION,
    objects: SCM_OBJECTS,
    slots: SCM_SLOTS
}

// the material versions of the further languages (Batch 10 and, for English, Batch 11; as delivered)
export const SCM_MATERIAL_VERSIONS = {
    de: SCM_MATERIAL_VERSION,
    en: "scm-en-own-v1",
    fr: "scm-fr-own-v1",
    es: "scm-es-own-v1",
    it: "scm-it-own-v1",
    pt: "scm-pt-BR-own-v1",
    el: "scm-el-own-v1",
    pl: "scm-pl-own-v1",
    tr: "scm-tr-own-v1",
    zh: "scm-zh-own-v1",
    ja: "scm-ja-own-v1",
    ar: "scm-ar-own-v1",
    fa: "scm-fa-own-v1",
    he: "scm-he-own-v1",
    hu: "scm-hu-own-v1"
} as const

// a further language's objects: the German pool's ids, kinds, forms and
// places (the drawings stay) with the names of that language
const objectsNamed = (names: Readonly<Record<ScmObjectId, string>>): ScmObject[] =>
    SCM_OBJECTS.map((object) => ({ id: object.id, de: names[object.id], category: object.category, form: object.form, slot: object.slot }))

// English (own naming of our own drawings; no norms)
export const SCM_MATERIAL_EN: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.en,
    objects: objectsNamed({ T1: "book", T2: "binder", T3: "keyboard", T4: "telephone", T5: "desk lamp", T6: "calendar", T7: "envelope", T8: "pen holder", U1: "diving fin", U2: "cooking pot", U3: "boxing glove", U4: "toy rocket", U5: "violin", U6: "swim ring", U7: "garden trowel", U8: "teddy bear" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "apple" }, { id: "key", de: "key" }]
}

// French (own naming; Lexique 3.83 and SemantiQc used as checks)
export const SCM_MATERIAL_FR: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.fr,
    objects: objectsNamed({ T1: "livre", T2: "classeur", T3: "clavier", T4: "téléphone", T5: "lampe de bureau", T6: "calendrier", T7: "enveloppe", T8: "pot à crayons", U1: "palme de plongée", U2: "marmite", U3: "gant de boxe", U4: "fusée jouet", U5: "violon", U6: "bouée", U7: "pelle de jardin", U8: "ours en peluche" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "pomme" }, { id: "key", de: "clé" }]
}

// Spanish (own naming; OpenSubtitles 2018 frequencies used as a check)
export const SCM_MATERIAL_ES: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.es,
    objects: objectsNamed({ T1: "libro", T2: "carpeta", T3: "teclado", T4: "teléfono", T5: "lámpara", T6: "calendario", T7: "sobre de carta", T8: "portalápices", U1: "aleta de buceo", U2: "olla", U3: "guante de boxeo", U4: "cohete", U5: "violín", U6: "flotador", U7: "pala de jardín", U8: "oso de peluche" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "manzana" }, { id: "key", de: "llave" }]
}

// Italian (own naming; SUBTLEX-IT used as a check)
export const SCM_MATERIAL_IT: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.it,
    objects: objectsNamed({ T1: "libro", T2: "raccoglitore", T3: "tastiera", T4: "telefono", T5: "lampada da tavolo", T6: "calendario", T7: "busta da lettere", T8: "portapenne", U1: "pinna da sub", U2: "pentola", U3: "guantone da boxe", U4: "razzo giocattolo", U5: "violino", U6: "salvagente", U7: "paletta da giardino", U8: "orsacchiotto" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "mela" }, { id: "key", de: "chiave" }]
}

// Brazilian Portuguese (own naming; SUBTLEX-PT-BR used as a check)
export const SCM_MATERIAL_PT: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.pt,
    objects: objectsNamed({ T1: "livro", T2: "pasta", T3: "teclado", T4: "telefone", T5: "luminária", T6: "calendário", T7: "envelope", T8: "porta-lápis", U1: "pé de pato", U2: "panela", U3: "luva de boxe", U4: "foguete", U5: "violino", U6: "boia", U7: "pá de jardim", U8: "urso de pelúcia" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "maçã" }, { id: "key", de: "chave" }]
}

// Greek (own naming; no norms)
export const SCM_MATERIAL_EL: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.el,
    objects: objectsNamed({ T1: "βιβλίο", T2: "κλασέρ", T3: "πληκτρολόγιο", T4: "τηλέφωνο", T5: "πορτατίφ", T6: "ημερολόγιο", T7: "φάκελος επιστολής", T8: "μολυβοθήκη", U1: "βατραχοπέδιλο", U2: "κατσαρόλα", U3: "γάντι του μποξ", U4: "πύραυλος-παιχνίδι", U5: "βιολί", U6: "σωσίβιο", U7: "φτυαράκι κήπου", U8: "αρκουδάκι" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "μήλο" }, { id: "key", de: "κλειδί" }]
}

// Polish (own naming; no norms)
export const SCM_MATERIAL_PL: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.pl,
    objects: objectsNamed({ T1: "książka", T2: "segregator", T3: "klawiatura", T4: "telefon", T5: "lampka biurkowa", T6: "kalendarz", T7: "koperta", T8: "kubek na długopisy", U1: "płetwa nurkowa", U2: "garnek", U3: "rękawica bokserska", U4: "zabawkowa rakieta", U5: "skrzypce", U6: "koło do pływania", U7: "łopatka ogrodowa", U8: "pluszowy miś" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "jabłko" }, { id: "key", de: "klucz" }]
}

// Turkish (own naming; no norms)
export const SCM_MATERIAL_TR: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.tr,
    objects: objectsNamed({ T1: "kitap", T2: "klasör", T3: "klavye", T4: "telefon", T5: "masa lambası", T6: "takvim", T7: "zarf", T8: "kalemlik", U1: "dalgıç paleti", U2: "tencere", U3: "boks eldiveni", U4: "oyuncak roket", U5: "keman", U6: "deniz simidi", U7: "bahçe küreği", U8: "ayıcık" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "elma" }, { id: "key", de: "anahtar" }]
}

// Chinese (own naming; no norms)
export const SCM_MATERIAL_ZH: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.zh,
    objects: objectsNamed({ T1: "书", T2: "文件夹", T3: "键盘", T4: "电话机", T5: "台灯", T6: "日历", T7: "信封", T8: "笔筒", U1: "潜水脚蹼", U2: "汤锅", U3: "拳击手套", U4: "火箭", U5: "小提琴", U6: "游泳圈", U7: "园艺铲", U8: "泰迪熊" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "苹果" }, { id: "key", de: "钥匙" }]
}

// Japanese (own naming; no norms)
export const SCM_MATERIAL_JA: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.ja,
    objects: objectsNamed({ T1: "本", T2: "ファイル", T3: "キーボード", T4: "電話機", T5: "デスクライト", T6: "カレンダー", T7: "封筒", T8: "ペン立て", U1: "足ひれ", U2: "鍋", U3: "ボクシンググローブ", U4: "おもちゃのロケット", U5: "バイオリン", U6: "浮き輪", U7: "園芸用スコップ", U8: "テディベア" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "りんご" }, { id: "key", de: "鍵" }]
}

// Arabic (own naming; no norms)
export const SCM_MATERIAL_AR: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.ar,
    objects: objectsNamed({ T1: "كتاب", T2: "ملف أوراق", T3: "لوحة مفاتيح", T4: "هاتف", T5: "مصباح طاولة", T6: "تقويم", T7: "ظرف رسالة", T8: "حامل أقلام", U1: "زعنفة غوص", U2: "قدر طبخ", U3: "قفاز ملاكمة", U4: "صاروخ فضائي", U5: "آلة كمان", U6: "عوامة سباحة", U7: "مجرفة حديقة", U8: "دمية دب" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "تفاحة" }, { id: "key", de: "مفتاح" }]
}

// Persian (own naming; no norms)
export const SCM_MATERIAL_FA: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.fa,
    objects: objectsNamed({ T1: "کتاب", T2: "زونکن", T3: "کیبورد", T4: "تلفن", T5: "چراغ مطالعه", T6: "تقویم", T7: "پاکت نامه", T8: "جاقلمی", U1: "فین غواصی", U2: "قابلمه", U3: "دستکش بوکس", U4: "موشک فضایی", U5: "ویولن", U6: "حلقه شنا", U7: "بیلچه", U8: "خرس عروسکی" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "سیب" }, { id: "key", de: "کلید" }]
}

// Hebrew (own naming; no norms)
export const SCM_MATERIAL_HE: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.he,
    objects: objectsNamed({ T1: "ספר", T2: "קלסר", T3: "מקלדת", T4: "טלפון", T5: "מנורת שולחן", T6: "לוח שנה", T7: "מעטפה", T8: "מעמד לעטים", U1: "סנפיר צלילה", U2: "סיר בישול", U3: "כפפת אגרוף", U4: "חללית צעצוע", U5: "כינור", U6: "גלגל ים", U7: "כף שתילה", U8: "בובת דובי" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "תפוח" }, { id: "key", de: "מפתח" }]
}

// Hungarian (own naming; no norms)
export const SCM_MATERIAL_HU: ScmMaterial = {
    version: SCM_MATERIAL_VERSIONS.hu,
    objects: objectsNamed({ T1: "könyv", T2: "iratrendező", T3: "billentyűzet", T4: "telefon", T5: "asztali lámpa", T6: "naptár", T7: "boríték", T8: "ceruzatartó", U1: "békauszony", U2: "fazék", U3: "bokszkesztyű", U4: "játékrakéta", U5: "hegedű", U6: "úszógumi", U7: "kerti lapát", U8: "plüssmaci" }),
    slots: SCM_SLOTS,
    examples: [{ id: "apple", de: "alma" }, { id: "key", de: "kulcs" }]
}

// the material registry's spec (src/lib/tasks/material): the German names on
// every page without names of its own (with the "Task language" notice), the
// English and the thirteen further sets on their own pages
export const SCM_MATERIAL_SPEC: TaskMaterialSpec<ScmMaterial> = defineMaterialSpec<ScmMaterial>({
    taskName: "schema_scene_memory",
    kinds: ["words", "pictures"],
    variants: [
        { language: "de", version: SCM_MATERIAL_VERSION, material: SCM_MATERIAL },
        { language: "en", version: SCM_MATERIAL_VERSIONS.en, material: SCM_MATERIAL_EN },
        { language: "fr", version: SCM_MATERIAL_VERSIONS.fr, material: SCM_MATERIAL_FR },
        { language: "es", version: SCM_MATERIAL_VERSIONS.es, material: SCM_MATERIAL_ES },
        { language: "it", version: SCM_MATERIAL_VERSIONS.it, material: SCM_MATERIAL_IT },
        { language: "pt", version: SCM_MATERIAL_VERSIONS.pt, material: SCM_MATERIAL_PT },
        { language: "el", version: SCM_MATERIAL_VERSIONS.el, material: SCM_MATERIAL_EL },
        { language: "pl", version: SCM_MATERIAL_VERSIONS.pl, material: SCM_MATERIAL_PL },
        { language: "tr", version: SCM_MATERIAL_VERSIONS.tr, material: SCM_MATERIAL_TR },
        { language: "zh", version: SCM_MATERIAL_VERSIONS.zh, material: SCM_MATERIAL_ZH },
        { language: "ja", version: SCM_MATERIAL_VERSIONS.ja, material: SCM_MATERIAL_JA },
        { language: "ar", version: SCM_MATERIAL_VERSIONS.ar, material: SCM_MATERIAL_AR },
        { language: "fa", version: SCM_MATERIAL_VERSIONS.fa, material: SCM_MATERIAL_FA },
        { language: "he", version: SCM_MATERIAL_VERSIONS.he, material: SCM_MATERIAL_HE },
        { language: "hu", version: SCM_MATERIAL_VERSIONS.hu, material: SCM_MATERIAL_HU }
    ],
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

// the variant a stored material version names; the German one for anything
// else (a summary from before v0.23 carries scm-de-own-v1)
function variantOfVersion(version: unknown) {
    return SCM_MATERIAL_SPEC.variants.find((variant) => variant.version === version) ?? variantOf(SCM_MATERIAL_SPEC, SCM_MATERIAL_SPEC.fallback)
}

// the material of a stored material version (German for an unknown one)
export function scmMaterialOfVersion(version: unknown): ScmMaterial {
    return variantOfVersion(version).material
}

// the material language of a stored material version ("de" for an unknown one)
export function scmMaterialLanguageOfVersion(version: unknown): string {
    return variantOfVersion(version).language
}

// the material language of a stored run for the class's item values and the
// runs per material version: German for a run without a version, null for a
// version the task does not know (such a run stands in no row of a language),
// as DRM (drmRunLanguage) and the truth effect (teMaterialOfSummary)
export function scmRunMaterialLanguage(summary: Record<string, unknown>): string | null {
    const version = summary.materialVersion
    if (version === undefined || version === null) return SCM_MATERIAL_SPEC.fallback
    return SCM_MATERIAL_SPEC.variants.find((variant) => variant.version === version)?.language ?? null
}

// the material of a material language (German for one without a set)
export function scmMaterialOfLanguage(language: unknown): ScmMaterial {
    return variantOf(SCM_MATERIAL_SPEC, language).material
}

// what stands between two names in a list: 、 in Chinese and Japanese, the Arabic
// comma and a space in Arabic and Persian
export function scmNameSeparator(language: string): string {
    if (language === "zh" || language === "ja") return "、"
    return language === "ar" || language === "fa" ? "\u060c " : ", "
}

// one of the task's material versions (the German one or a further language's)
export function isScmMaterialVersion(value: unknown): value is string {
    return typeof value === "string" && SCM_MATERIAL_SPEC.variants.some((variant) => variant.version === value)
}

// the shown name of an object (in its material's language)
export function scmNameOf(object: Pick<ScmObject, "de">): string {
    return object.de
}

// the size examples of a material, named in its language
export function scmExamplesOf(material: ScmMaterial = SCM_MATERIAL): readonly ScmExample[] {
    return material.examples ?? SCM_EXAMPLES
}

// every name a material shows or names: the 16 objects and the two size examples
export function allScmStimulusStrings(material: ScmMaterial = SCM_MATERIAL): string[] {
    return [...material.objects.map(scmNameOf), ...scmExamplesOf(material).map((example) => example.de)]
}

// the item id of an object in the class's per-object overview: the German
// names keep their ids (T1 ... U8), the names of a further language carry
// the language ("fr:T1"), so a run is never counted under another
// language's name
export function scmObjectItemId(language: string, id: ScmObjectId): string {
    return language === SCM_MATERIAL_SPEC.fallback || !materialVariant(SCM_MATERIAL_SPEC, language) ? id : `${language}:${id}`
}

export function isScmObjectId(value: unknown): value is ScmObjectId {
    return typeof value === "string" && (SCM_OBJECT_IDS as readonly string[]).includes(value)
}

export function isScmForm(value: unknown): value is ScmForm {
    return typeof value === "string" && (SCM_FORMS as readonly string[]).includes(value)
}

export function objectById(id: ScmObjectId, material: ScmMaterial = SCM_MATERIAL): ScmObject {
    const found = material.objects.find((object) => object.id === id)
    if (!found) throw new Error(`unknown object ${id}`)
    return found
}

// the eight objects of a form's picture, by place (1 to 8)
export function objectsOfForm(form: ScmForm, material: ScmMaterial = SCM_MATERIAL): ScmObject[] {
    return material.objects.filter((object) => object.form === form).sort((a, b) => a.slot - b.slot)
}

// present in the picture of this form
export function isPresentIn(object: Pick<ScmObject, "form">, form: ScmForm): boolean {
    return object.form === form
}

export function slotOf(slot: number, material: ScmMaterial = SCM_MATERIAL): ScmSlot {
    const found = material.slots.find((entry) => entry.slot === slot)
    if (!found) throw new Error(`unknown slot ${slot}`)
    return found
}
