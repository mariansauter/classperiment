import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/ease_of_retrieval"
import { germanCopy } from "./runtimeCopy/german"

// Ease of retrieval (ease_of_retrieval, v0.17.4): the texts of the task in
// both languages. The German texts are the specification's (with the
// platform's lower-case "du"); the English ones are their meaning-for-meaning
// translation, a material version of its own (eor-en-1, the German eor-de-1).
// The two group instructions come from ONE template per language: only the
// number word differs ("drei" / "acht", "three" / "eight"), nothing else, so
// the versions differ in the requested number and the number of fields
// alone. No examples, no expectation of how hard either number is. All texts
// are Classperiment's own (after Schwarz et al., 1991, who asked for six or
// twelve examples; this short version asks for three or eight).
//
// Relative imports only (the locale helpers, the material registry), so the
// unit tests and the presenter can read it.

export type EorGroup = "three" | "eight"
export type EorLanguage = "de" | "en"

export const EOR_GROUPS: readonly EorGroup[] = ["three", "eight"]

// the number of situations (and of fields) each version asks for
export const EOR_REQUESTED: Readonly<Record<EorGroup, number>> = { three: 3, eight: 8 }

export const EOR_MATERIAL_VERSIONS: Readonly<Record<EorLanguage, string>> = { de: "eor-de-1", en: "eor-en-1" }

export interface EorMaterial {
    // the number word of each version, the only part of the instruction that differs
    numberWords: Readonly<Record<EorGroup, string>>
    // the recall instruction with the number word put in
    recallInstruction: (group: EorGroup) => string
    // the specification's exact sentence before the start
    privacy: string
    // the primary question (Y): the question, the statement, the anchors at 1, 4 and 7
    self: { question: string; statement: string; anchors: { low: string; middle: string; high: string } }
    // the ease question (L), asked after Y on its own page: anchors at 1 and 7, 2 to 6 numbered
    ease: { question: string; anchors: { low: string; high: string } }
}

const DE_TEMPLATE = "Erinnere dich an {count} unterschiedliche Situationen, in denen du deinen eigenen Wunsch deutlich vertreten hast. Gemeint sind gewöhnliche Alltagssituationen. Notiere pro Situation ein kurzes Stichwort. Du hast dafür höchstens zwei Minuten."
const EN_TEMPLATE = "Recall {count} different situations in which you clearly stood up for what you wanted. These should be ordinary everyday situations. Write down one short keyword for each situation. You have at most two minutes for this."

function fill(template: string, word: string): string {
    return template.replace("{count}", word)
}

const EN: EorMaterial = {
    numberWords: { three: "three", eight: "eight" },
    recallInstruction: (group) => fill(EN_TEMPLATE, EN.numberWords[group]),
    privacy: "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.",
    self: {
        question: "How well does this statement apply to you at the moment?",
        statement: "I clearly stand up for what I want.",
        anchors: { low: "does not apply at all", middle: "partly", high: "applies completely" }
    },
    ease: {
        question: "How easy or difficult was it for you to recall the requested number of situations?",
        anchors: { low: "very difficult", high: "very easy" }
    }
}

// The interface texts of the German variant (privacy) are the
// English variant's texts through the German runtime copy
// (runtimeCopy/de/ease_of_retrieval.ts), so a further language translates the same
// keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")

const DE: EorMaterial = {
    numberWords: { three: "drei", eight: "acht" },
    recallInstruction: (group) => fill(DE_TEMPLATE, DE.numberWords[group]),
    privacy: deRunner(EN.privacy),
    self: {
        question: "Wie gut trifft diese Aussage im Moment auf dich zu?",
        statement: "Ich vertrete meine eigenen Wünsche deutlich.",
        anchors: { low: "trifft überhaupt nicht zu", middle: "teils/teils", high: "trifft völlig zu" }
    },
    ease: {
        question: "Wie leicht oder schwer war es für dich, die geforderte Anzahl an Situationen zu erinnern?",
        anchors: { low: "sehr schwer", high: "sehr leicht" }
    }
}

// the material registry's spec (src/lib/tasks/material)
export const EOR_MATERIAL_SPEC = defineMaterialSpec<EorMaterial>({
    taskName: "ease_of_retrieval",
    kinds: ["words"],
    variants: [
        { language: "de", version: EOR_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: EOR_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const EOR_LANGUAGES = EOR_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the language the material is shown in: German for the German interface,
// English otherwise
export function eorMaterialLanguage(locale: string): EorLanguage {
    return variantOf(EOR_MATERIAL_SPEC, materialLanguage(locale, EOR_LANGUAGES)).language as EorLanguage
}

export function getEorMaterial(locale: string): EorMaterial {
    return variantOf(EOR_MATERIAL_SPEC, eorMaterialLanguage(locale)).material
}

export function isEorGroup(value: unknown): value is EorGroup {
    return value === "three" || value === "eight"
}
