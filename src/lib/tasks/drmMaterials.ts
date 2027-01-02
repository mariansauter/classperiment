// The word material of DRM: semantic lists and false recognition
// (drm_false_recognition): per material language four theme lists of 12
// words in their binding order, their four theme words (the critical words,
// never shown in a list), and the practice words. The theme letters S, A, F,
// M (sleep, doctor, window, music) are the same in every language: the logs,
// the item ids (S00 to M12), the theme pairs and the per-theme summary keys
// depend on them, not on the words.
//
// German (drm-de-own-v1): our own, unnormed selection (the specification's
// pool, with "Scheibe" in place of "Flügel" in the window list before the
// first release: "Flügel" also means a grand piano and would have tied the
// window list to the music theme).
//
// English (drm-en-published-v1; Batch 11, the owner's decision of
// 2026-11-13): the published sleep, doctor, window and music lists of
// Roediger & McDermott (1995, Appendix, p. 814; 15 words each, ordered by
// associative strength), confirmed word for word by the appendix of Stadler,
// Roediger & McDermott (1999, Memory & Cognition 27, p. 500), which also
// gives the norms of the full 15-word lists. Each list keeps its published
// positions 1 to 12 in published order, in lower case; positions 13 to 15
// are left out as the weakest words of each list (no word broke a rule):
//   sleep   peace, yawn, drowsy
//   doctor  surgeon, clinic, cure
//   window  sash, screen, shutter
//   music   orchestra, art, rhythm
//
// French, Spanish, Italian and Brazilian Portuguese (v0.23, Batch 10; the
// owner's decision of 2026-11-13): own lists of each language after the same
// four Roediger & McDermott (1995) themes, written and checked by native-level
// authors against the norms named in
// internal/batch10-material/material/drm_false_recognition/<code>.notes.md.
// Taken over exactly as delivered (lower case, as the languages write their
// nouns; German capitalises them by grammar):
//   drm-fr-own-v1     own French lists, checked against Ferrand & Alario
//                     (1998), Duscherer & Mounoud (2006) and Lexique 3.83
//   drm-es-own-v1     own Spanish lists, checked against Fernández et al.
//                     (2004) and Alonso et al. (2004)
//   drm-it-own-v1     own sleep, doctor and window lists checked against
//                     SWOW-IT; the music list after Iacullo & Marucci (2016)
//   drm-pt-BR-own-v1  window and music after Stein, Feix & Rohenkohl (2006,
//                     shortened to 12); sleep and doctor own lists from the
//                     Janczura et al. (2016) association norms
// Greek (December 2026; internal/greek-material/material/drm_false_recognition/
// el.json and el.notes.md):
//   drm-el-own-v1     own Greek lists for the same four themes by the method of the
//                     German set; no norms, not yet read by a native speaker
// Polish, Turkish, Chinese and Japanese (December 2026; internal/lang-wave/<locale>/
// material/drm_false_recognition/<code>.json and <code>.notes.md): own lists for the
// same four themes by the method of the German set; no norms, not yet read by a
// native speaker; the order of each list is part of it (the even places are tested):
//   drm-pl-own-v1
//   drm-tr-own-v1
//   drm-zh-own-v1
//   drm-ja-own-v1
// Arabic, Persian and Hebrew (January 2027; internal/lang-wave/<locale>/
// material/drm_false_recognition/<code>.json and <code>.notes.md): own lists by the same
// method and rules; no norms, not yet read by a native speaker:
//   drm-ar-own-v1
//   drm-fa-own-v1
//   drm-he-own-v1
// Hungarian (January 2027; internal/lang-wave/hu/material/drm_false_recognition/
// hu.json and hu.notes.md): own lists by the same method and rules; no norms, not yet
// read by a native speaker:
//   drm-hu-own-v1
// The Brazilian material has the material language "pt" (a pt-BR page
// resolves to it); its version id keeps the delivered spelling. A page whose
// language has a variant gets it (no notice); every other page the German
// one (since Batch 11 no live page: English and German both have their own).
// A changed word is a new version. No runtime imports apart from
// taskMetadata's numbers, the locale registry and the material registry.

import { DRM_MATERIAL_VERSION, DRM_THEMES, type DrmTheme } from "./taskMetadata"
import { isMaterialVersionOf, materialVariant, resolveMaterial } from "./material/resolve"
import type { MaterialVariant, TaskMaterialSpec } from "./material/types"

export interface DrmThemeMaterial {
    // the theme word: the critical word of the test, never in a list
    lure: string
    // the 12 study words in their binding order (position 1 to 12)
    words: readonly string[]
}

export interface DrmMaterial {
    version: string
    themes: Readonly<Record<DrmTheme, DrmThemeMaterial>>
    practice: {
        // studied in the practice, each 1.2 s
        study: readonly string[]
        // the two practice decisions: one studied practice word, one new word
        test: ReadonlyArray<{ word: string; old: boolean }>
    }
}

export const DRM_MATERIAL: DrmMaterial = {
    version: DRM_MATERIAL_VERSION,
    themes: {
        S: { lure: "Schlaf", words: ["Kissen", "Schnarchen", "Nacht", "Traum", "Decke", "Müdigkeit", "Matratze", "Gähnen", "Dösen", "Bett", "Ruhe", "Wecker"] },
        A: { lure: "Arzt", words: ["Praxis", "Diagnose", "Patient", "Rezept", "Untersuchung", "Klinik", "Stethoskop", "Behandlung", "Sprechstunde", "Impfstoff", "Gesundheit", "Medizin"] },
        F: { lure: "Fenster", words: ["Glas", "Vorhang", "Rahmen", "Aussicht", "Lüften", "Jalousie", "Gardine", "Durchblick", "Rollladen", "Scheibe", "Durchzug", "Verglasung"] },
        M: { lure: "Musik", words: ["Melodie", "Rhythmus", "Konzert", "Geige", "Takt", "Klavier", "Sänger", "Lied", "Orchester", "Noten", "Trommel", "Kopfhörer"] }
    },
    practice: {
        study: ["Ball", "Tomate"],
        test: [
            { word: "Ball", old: true },
            { word: "Tunnel", old: false }
        ]
    }
}

// drm-en-published-v1 (Roediger & McDermott, 1995, Appendix, positions 1 to 12;
// norms in Stadler, Roediger & McDermott, 1999)
export const DRM_MATERIAL_EN: DrmMaterial = {
    version: "drm-en-published-v1",
    themes: {
        S: { lure: "sleep", words: ["bed", "rest", "awake", "tired", "dream", "wake", "snooze", "blanket", "doze", "slumber", "snore", "nap"] },
        A: { lure: "doctor", words: ["nurse", "sick", "lawyer", "medicine", "health", "hospital", "dentist", "physician", "ill", "patient", "office", "stethoscope"] },
        F: { lure: "window", words: ["door", "glass", "pane", "shade", "ledge", "sill", "house", "open", "curtain", "frame", "view", "breeze"] },
        M: { lure: "music", words: ["note", "sound", "piano", "sing", "radio", "band", "melody", "horn", "concert", "instrument", "symphony", "jazz"] }
    },
    practice: {
        study: ["ball", "carrot"],
        test: [
            { word: "ball", old: true },
            { word: "tunnel", old: false }
        ]
    }
}

// drm-fr-own-v1 (delivered 2026-11-13, fr.json)
export const DRM_MATERIAL_FR: DrmMaterial = {
    version: "drm-fr-own-v1",
    themes: {
        S: { lure: "sommeil", words: ["oreiller", "ronfler", "nuit", "rêve", "couverture", "fatigue", "matelas", "bâiller", "sieste", "lit", "repos", "réveil"] },
        A: { lure: "médecin", words: ["hôpital", "diagnostic", "patient", "ordonnance", "symptôme", "clinique", "stéthoscope", "traitement", "consultation", "vaccin", "santé", "malade"] },
        F: { lure: "fenêtre", words: ["verre", "rideau", "cadre", "vue", "aérer", "store", "porte", "paysage", "volet", "vitre", "rebord", "lumière"] },
        M: { lure: "musique", words: ["mélodie", "rythme", "concert", "violon", "guitare", "piano", "chanteur", "chanson", "orchestre", "partition", "tambour", "écouteurs"] }
    },
    // "bouton" stands where the delivered practice had "ballon": the pair task's German pool holds
    // "Ballon", and none of its words may stand in another task file
    practice: {
        study: ["bouton", "tomate"],
        test: [
            { word: "bouton", old: true },
            { word: "tunnel", old: false }
        ]
    }
}

// drm-es-own-v1 (delivered 2026-11-13, es.json)
export const DRM_MATERIAL_ES: DrmMaterial = {
    version: "drm-es-own-v1",
    themes: {
        S: { lure: "sueño", words: ["almohada", "ronquido", "noche", "pijama", "sábana", "cansancio", "colchón", "bostezo", "siesta", "cama", "descanso", "despertador"] },
        A: { lure: "médico", words: ["consulta", "diagnóstico", "paciente", "receta", "enfermedad", "clínica", "estetoscopio", "tratamiento", "hospital", "vacuna", "salud", "pastilla"] },
        F: { lure: "ventana", words: ["cristal", "cortina", "balcón", "vista", "aire", "persiana", "luz", "paisaje", "brisa", "vidrio", "reja", "puerta"] },
        M: { lure: "música", words: ["melodía", "ritmo", "concierto", "violín", "sonido", "piano", "cantante", "canción", "orquesta", "guitarra", "tambor", "radio"] }
    },
    practice: {
        study: ["pelota", "tomate"],
        test: [
            { word: "pelota", old: true },
            { word: "túnel", old: false }
        ]
    }
}

// drm-it-own-v1 (delivered 2026-11-13, it.json; the checker's zanzariera at F4)
export const DRM_MATERIAL_IT: DrmMaterial = {
    version: "drm-it-own-v1",
    themes: {
        S: { lure: "sonno", words: ["cuscino", "russare", "notte", "pigiama", "ghiro", "stanchezza", "materasso", "sbadiglio", "pisolino", "letto", "riposo", "sveglia"] },
        A: { lure: "medico", words: ["ambulatorio", "diagnosi", "paziente", "infermiere", "visita", "clinica", "stetoscopio", "cura", "camice", "vaccino", "salute", "ospedale"] },
        F: { lure: "finestra", words: ["vetro", "tenda", "davanzale", "zanzariera", "balcone", "persiana", "porta", "panorama", "tapparella", "anta", "spiffero", "maniglia"] },
        M: { lure: "musica", words: ["concerto", "pentagramma", "radio", "ritmo", "melodia", "sassofono", "strumento", "nota", "sinfonia", "arpa", "pianoforte", "suono"] }
    },
    practice: {
        study: ["palla", "pomodoro"],
        test: [
            { word: "palla", old: true },
            { word: "ponte", old: false }
        ]
    }
}

// drm-pt-BR-own-v1 (delivered 2026-11-13, pt-BR.json; material language pt)
export const DRM_MATERIAL_PT: DrmMaterial = {
    version: "drm-pt-BR-own-v1",
    themes: {
        S: { lure: "sono", words: ["bocejo", "cama", "travesseiro", "cochilo", "preguiça", "colchão", "acordar", "cansaço", "pesadelo", "cobertor", "noite", "despertador"] },
        A: { lure: "médico", words: ["doutor", "consultório", "especialista", "enfermeiro", "saúde", "hospital", "paciente", "remédio", "jaleco", "receita", "doença", "clínica"] },
        F: { lure: "janela", words: ["vidro", "cortina", "paisagem", "abertura", "vento", "luz", "visão", "sol", "porta", "persiana", "claridade", "horizonte"] },
        M: { lure: "música", words: ["som", "dança", "disco", "ritmo", "melodia", "cantor", "rádio", "violão", "instrumentos", "notas", "harmonia", "guitarra"] }
    },
    practice: {
        study: ["bola", "tomate"],
        test: [
            { word: "bola", old: true },
            { word: "túnel", old: false }
        ]
    }
}

// Greek (el.json, December 2026)
export const DRM_MATERIAL_EL: DrmMaterial = {
    version: "drm-el-own-v1",
    themes: {
        S: { lure: "ύπνος", words: ["μαξιλάρι", "ροχαλητό", "νύχτα", "όνειρο", "κουβέρτα", "ξεκούραση", "στρώμα", "χασμουρητό", "νύστα", "κρεβάτι", "σεντόνι", "πιτζάμα"] },
        A: { lure: "γιατρός", words: ["νοσοκομείο", "διάγνωση", "ασθενής", "νοσηλευτής", "αρρώστια", "κλινική", "στηθοσκόπιο", "θεραπεία", "ένεση", "εμβόλιο", "υγεία", "φάρμακο"] },
        F: { lure: "παράθυρο", words: ["τζάμι", "κουρτίνα", "περβάζι", "θέα", "αέρας", "παντζούρι", "πόρτα", "μπαλκόνι", "σίτα", "γυαλί", "φως", "πόμολο"] },
        M: { lure: "μουσική", words: ["μελωδία", "ρυθμός", "συναυλία", "βιολί", "κιθάρα", "πιάνο", "ραδιόφωνο", "τραγούδι", "ορχήστρα", "νότα", "τύμπανο", "χορός"] }
    },
    practice: {
        study: ["μπάλα", "ντομάτα"],
        test: [
            { word: "μπάλα", old: true },
            { word: "γέφυρα", old: false }
        ]
    }
}

// Polish (pl.json, December 2026)
export const DRM_MATERIAL_PL: DrmMaterial = {
    version: "drm-pl-own-v1",
    themes: {
        S: { lure: "sen", words: ["poduszka", "chrapanie", "noc", "koszmar", "kołdra", "zmęczenie", "materac", "ziewanie", "drzemka", "łóżko", "odpoczynek", "budzik"] },
        A: { lure: "lekarz", words: ["przychodnia", "diagnoza", "pacjent", "recepta", "badanie", "szpital", "stetoskop", "zastrzyk", "wizyta", "szczepionka", "zdrowie", "choroba"] },
        F: { lure: "okno", words: ["szkło", "zasłona", "drzwi", "widok", "wietrzenie", "żaluzje", "firanka", "parapet", "roleta", "szyba", "przeciąg", "balkon"] },
        M: { lure: "muzyka", words: ["melodia", "rytm", "koncert", "skrzypce", "gitara", "fortepian", "radio", "śpiew", "orkiestra", "nuty", "perkusja", "słuchawki"] }
    },
    practice: {
        study: ["piłka", "pomidor"],
        test: [
            { word: "piłka", old: true },
            { word: "tunel", old: false }
        ]
    }
}

// Turkish (tr.json, December 2026)
export const DRM_MATERIAL_TR: DrmMaterial = {
    version: "drm-tr-own-v1",
    themes: {
        S: { lure: "uyku", words: ["yastık", "horlama", "gece", "rüya", "yorgan", "yorgunluk", "battaniye", "esneme", "karanlık", "yatak", "dinlenme", "alarm"] },
        A: { lure: "doktor", words: ["hastane", "teşhis", "hemşire", "reçete", "muayene", "ameliyat", "stetoskop", "tedavi", "hasta", "aşı", "sağlık", "ilaç"] },
        F: { lure: "pencere", words: ["perde", "cam", "çerçeve", "manzara", "duvar", "panjur", "tül", "balkon", "sineklik", "kapı", "pervaz", "jaluzi"] },
        M: { lure: "müzik", words: ["melodi", "ritim", "konser", "keman", "gitar", "piyano", "radyo", "şarkı", "orkestra", "nota", "davul", "kulaklık"] }
    },
    practice: {
        study: ["top", "domates"],
        test: [
            { word: "top", old: true },
            { word: "köprü", old: false }
        ]
    }
}

// Chinese (zh.json, December 2026)
export const DRM_MATERIAL_ZH: DrmMaterial = {
    version: "drm-zh-own-v1",
    themes: {
        S: { lure: "睡觉", words: ["枕头", "呼噜", "夜晚", "做梦", "被窝", "犯困", "躺下", "哈欠", "失眠", "床铺", "休息", "闹钟"] },
        A: { lure: "医生", words: ["诊所", "手术", "病人", "处方", "体检", "护士", "打针", "治疗", "挂号", "疫苗", "健康", "药片"] },
        F: { lure: "窗户", words: ["玻璃", "帘子", "透气", "景色", "通风", "阳台", "推开", "光线", "大门", "墙壁", "明亮", "房屋"] },
        M: { lure: "音乐", words: ["旋律", "节奏", "合唱", "吉他", "舞蹈", "钢琴", "指挥", "歌曲", "二胡", "民谣", "摇滚", "耳机"] }
    },
    practice: {
        study: ["篮球", "土豆"],
        test: [
            { word: "篮球", old: true },
            { word: "隧道", old: false }
        ]
    }
}

// Japanese (ja.json, December 2026)
export const DRM_MATERIAL_JA: DrmMaterial = {
    version: "drm-ja-own-v1",
    themes: {
        S: { lure: "睡眠", words: ["枕", "いびき", "夜", "夢", "布団", "疲れ", "毛布", "あくび", "昼寝", "ベッド", "パジャマ", "目覚まし"] },
        A: { lure: "医者", words: ["白衣", "診察", "看護師", "薬", "カルテ", "病院", "聴診器", "治療", "ワクチン", "注射", "健康", "手術"] },
        F: { lure: "窓", words: ["ガラス", "カーテン", "サッシ", "風", "景色", "網戸", "ブラインド", "ベランダ", "雨戸", "日差し", "換気", "ドア"] },
        M: { lure: "音楽", words: ["メロディー", "リズム", "コンサート", "バイオリン", "演奏", "ピアノ", "合唱", "歌", "オーケストラ", "作曲", "太鼓", "イヤホン"] }
    },
    practice: {
        study: ["ボール", "トマト"],
        test: [
            { word: "ボール", old: true },
            { word: "トンネル", old: false }
        ]
    }
}

// Arabic (ar.json, January 2027)
export const DRM_MATERIAL_AR: DrmMaterial = {
    version: "drm-ar-own-v1",
    themes: {
        S: { lure: "نوم", words: ["وسادة", "ليل", "شخير", "كابوس", "بطانية", "نعاس", "تعب", "تثاؤب", "قيلولة", "سرير", "هدوء", "غفوة"] },
        A: { lure: "طبيب", words: ["عيادة", "إسعاف", "مريض", "مستشفى", "صيدلية", "جراحة", "وصفة", "علاج", "تشخيص", "لقاح", "دواء", "صحة"] },
        F: { lure: "نافذة", words: ["زجاج", "ستارة", "إطار", "منظر", "تهوية", "شرفة", "باب", "رياح", "ضوء", "جدار", "مقبض", "منزل"] },
        M: { lure: "موسيقى", words: ["لحن", "إيقاع", "رقص", "عازف", "طبل", "بيانو", "مطرب", "أغنية", "فرقة", "نغمة", "صوت", "أوركسترا"] }
    },
    practice: {
        study: ["كرة", "طماطم"],
        test: [
            { word: "كرة", old: true },
            { word: "جسر", old: false }
        ]
    }
}

// Persian (fa.json, January 2027)
export const DRM_MATERIAL_FA: DrmMaterial = {
    version: "drm-fa-own-v1",
    themes: {
        S: { lure: "خواب", words: ["بالش", "خروپف", "شب", "کابوس", "پتو", "خستگی", "تشک", "خمیازه", "لحاف", "تخت", "استراحت", "بیداری"] },
        A: { lure: "دکتر", words: ["مطب", "بیمارستان", "مریض", "پرستار", "نسخه", "معاینه", "جراحی", "درمان", "ویزیت", "آمپول", "سلامتی", "دارو"] },
        F: { lure: "پنجره", words: ["شیشه", "کرکره", "پرده", "بالکن", "هوا", "توری", "نور", "دیوار", "حفاظ", "قاب", "آفتاب", "دریچه"] },
        M: { lure: "موسیقی", words: ["ملودی", "ریتم", "کنسرت", "ویولن", "گیتار", "پیانو", "رادیو", "آهنگ", "ارکستر", "آواز", "ساز", "هدفون"] }
    },
    practice: {
        study: ["قاشق", "هویج"],
        test: [
            { word: "قاشق", old: true },
            { word: "تونل", old: false }
        ]
    }
}

// Hebrew (he.json, January 2027)
export const DRM_MATERIAL_HE: DrmMaterial = {
    version: "drm-he-own-v1",
    themes: {
        S: { lure: "שינה", words: ["כרית", "נחירות", "לילה", "סיוט", "שמיכה", "עייפות", "סדין", "פיהוק", "נמנום", "מיטה", "מנוחה", "חושך"] },
        A: { lure: "רופא", words: ["קליניקה", "אבחון", "חולה", "מרשם", "בדיקה", "חיסון", "אמבולנס", "טיפול", "זריקה", "בריאות", "מדחום", "אשפוז"] },
        F: { lure: "חלון", words: ["זכוכית", "וילון", "דלת", "נוף", "אוויר", "תריס", "קיר", "מרפסת", "ידית", "שמשה", "אדנית", "מסגרת"] },
        M: { lure: "מוזיקה", words: ["מנגינה", "גיטרה", "קונצרט", "כינור", "להקה", "פסנתר", "זמר", "מקהלה", "תזמורת", "רדיו", "פזמון", "אוזניות"] }
    },
    practice: {
        study: ["ברווז", "מזלג"],
        test: [
            { word: "ברווז", old: true },
            { word: "גשר", old: false }
        ]
    }
}

// Hungarian (hu.json, January 2027)
export const DRM_MATERIAL_HU: DrmMaterial = {
    version: "drm-hu-own-v1",
    themes: {
        S: { lure: "alvás", words: ["párna", "horkolás", "éjszaka", "álom", "takaró", "fáradtság", "matrac", "ásítás", "pizsama", "ágy", "pihenés", "ébresztőóra"] },
        A: { lure: "orvos", words: ["rendelő", "diagnózis", "beteg", "recept", "vizsgálat", "kórház", "sztetoszkóp", "kezelés", "injekció", "védőoltás", "egészség", "gyógyszer"] },
        F: { lure: "ablak", words: ["üveg", "függöny", "keret", "kilátás", "szellőztetés", "redőny", "reluxa", "párkány", "ajtó", "erkély", "fény", "szúnyogháló"] },
        M: { lure: "zene", words: ["dallam", "ritmus", "koncert", "hegedű", "gitár", "zongora", "énekes", "hangszer", "karmester", "kotta", "trombita", "fülhallgató"] }
    },
    practice: {
        study: ["labda", "krumpli"],
        test: [
            { word: "labda", old: true },
            { word: "alagút", old: false }
        ]
    }
}

// the material registry's spec (src/lib/tasks/material): German (the
// fallback), English, then the thirteen further languages; a page without a
// variant of its own runs the German set with the "Task language" notice
export const DRM_MATERIAL_SPEC: TaskMaterialSpec<DrmMaterial> = {
    taskName: "drm_false_recognition",
    kinds: ["words"],
    variants: [
        { language: "de", version: DRM_MATERIAL_VERSION, material: DRM_MATERIAL },
        { language: "en", version: DRM_MATERIAL_EN.version, material: DRM_MATERIAL_EN },
        { language: "fr", version: DRM_MATERIAL_FR.version, material: DRM_MATERIAL_FR },
        { language: "es", version: DRM_MATERIAL_ES.version, material: DRM_MATERIAL_ES },
        { language: "it", version: DRM_MATERIAL_IT.version, material: DRM_MATERIAL_IT },
        { language: "pt", version: DRM_MATERIAL_PT.version, material: DRM_MATERIAL_PT },
        { language: "el", version: DRM_MATERIAL_EL.version, material: DRM_MATERIAL_EL },
        { language: "pl", version: DRM_MATERIAL_PL.version, material: DRM_MATERIAL_PL },
        { language: "tr", version: DRM_MATERIAL_TR.version, material: DRM_MATERIAL_TR },
        { language: "zh", version: DRM_MATERIAL_ZH.version, material: DRM_MATERIAL_ZH },
        { language: "ja", version: DRM_MATERIAL_JA.version, material: DRM_MATERIAL_JA },
        { language: "ar", version: DRM_MATERIAL_AR.version, material: DRM_MATERIAL_AR },
        { language: "fa", version: DRM_MATERIAL_FA.version, material: DRM_MATERIAL_FA },
        { language: "he", version: DRM_MATERIAL_HE.version, material: DRM_MATERIAL_HE },
        { language: "hu", version: DRM_MATERIAL_HU.version, material: DRM_MATERIAL_HU }
    ],
    fallback: "de",
    whenMissing: "fallback-badge",
    pooling: "by-version"
}

// The variant a run with this page language gets (the registry's chain:
// the exact language, its base language, else German), frozen by the runner
// at the start of a run; the page tag as it is (review F3): a tag outside the registry (nl, zz, empty) gets the German fallback, as the notice and the recorded material language say
export function drmVariantFor(locale: unknown): MaterialVariant<DrmMaterial> {
    const resolved = resolveMaterial(DRM_MATERIAL_SPEC, locale)
    return { language: resolved.materialLanguage, version: resolved.version, material: resolved.material }
}

// The variant a stored run used, from its material version; a run without
// one or with an unknown one used the German set (every run before v0.23)
export function drmVariantOfVersion(version: unknown): MaterialVariant<DrmMaterial> {
    const hit = typeof version === "string" ? DRM_MATERIAL_SPEC.variants.find((variant) => variant.version === version) : undefined
    return hit ?? (materialVariant(DRM_MATERIAL_SPEC, DRM_MATERIAL_SPEC.fallback) as MaterialVariant<DrmMaterial>)
}

// one of the material versions of the spec (the registry's validator)
export function isDrmMaterialVersion(value: unknown): value is string {
    return isMaterialVersionOf(DRM_MATERIAL_SPEC, value)
}

// every study word of the four lists, in theme order
export function allStudyWords(material: DrmMaterial = DRM_MATERIAL): string[] {
    return DRM_THEMES.flatMap((theme) => [...material.themes[theme].words])
}

// the four theme words in theme order
export function allLures(material: DrmMaterial = DRM_MATERIAL): string[] {
    return DRM_THEMES.map((theme) => material.themes[theme].lure)
}
