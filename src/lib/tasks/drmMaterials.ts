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

// the material registry's spec (src/lib/tasks/material): German (the
// fallback), English, then the four further languages; a page without a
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
        { language: "pt", version: DRM_MATERIAL_PT.version, material: DRM_MATERIAL_PT }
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
