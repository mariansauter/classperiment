import { materialLanguage } from "../locale"
import { toHalfWidth } from "../locale/halfWidth"
import { defineMaterialSpec, isMaterialLanguageOf, variantOf } from "./material/resolve"

// False consensus (false_consensus), shown to students as "Choosing and
// estimating": the four fixed preference questions P1 to P4 in both
// languages. The German texts are the specification's (with the lower-case
// "du" of the platform); the English ones are their meaning-equivalent
// translation, a language version of its own (materialVersion). In every
// question the letters A and B are fixed names of the two options; only
// their place on the screen changes (the side the server balances). The
// estimate question always names option A with its full text. The
// questions are Classperiment's own teaching adaptation of the paradigm of
// Ross, Greene and House (1977); no external material.

export type FcItemId = "P1" | "P2" | "P3" | "P4"
export type FcOption = "A" | "B"
// which option comes first (top on a phone, left on a wide screen)
export type FcSide = "AB" | "BA"
// the four cyclic orders of the questions
export type FcItemOrder = "P1P2P3P4" | "P2P3P4P1" | "P3P4P1P2" | "P4P1P2P3"
export type FcLanguage = "de" | "en"

export const FC_ITEM_IDS: readonly FcItemId[] = ["P1", "P2", "P3", "P4"]
export const FC_ITEM_ORDERS: readonly FcItemOrder[] = ["P1P2P3P4", "P2P3P4P1", "P3P4P1P2", "P4P1P2P3"]
export const FC_SIDES: readonly FcSide[] = ["AB", "BA"]
// the material version of each language (kept apart in the CSV and the methods block)
export const FC_MATERIAL_VERSIONS: Record<FcLanguage, string> = {
    de: "false-consensus-de-1",
    en: "false-consensus-en-1"
}

export interface FcItemText {
    id: FcItemId
    question: string
    A: string
    B: string
}

export interface FcMaterial {
    language: FcLanguage
    items: Record<FcItemId, FcItemText>
    // the estimate question with the full text of option A in place of [A]
    estimateTemplate: string
}

const DE: FcMaterial = {
    language: "de",
    items: {
        P1: { id: "P1", question: "Wenn du zwischen zwei gleich gut erreichbaren Urlaubszielen wählen könntest: Was würdest du eher wählen?", A: "Urlaub am Meer", B: "Urlaub in den Bergen" },
        P2: { id: "P2", question: "Du hast heute eine freie Stunde für dich und beide Angebote interessieren dich. Was würdest du eher wählen?", A: "Ein Buch lesen", B: "Einen Film ansehen" },
        P3: { id: "P3", question: "Du kannst eine kleine Aufgabe zu einer frei gewählten Tageszeit erledigen. Wann würdest du eher anfangen?", A: "Am Vormittag", B: "Am Abend" },
        P4: { id: "P4", question: "Du kannst eine freie Stunde ganz nach deinem Wunsch gestalten. Was würdest du eher wählen?", A: "Etwas allein unternehmen", B: "Etwas mit anderen unternehmen" }
    },
    estimateTemplate: "Wie viel Prozent der Personen, die diese Aufgabe heute in deinem Kurs bearbeiten, werden Option A – [A] – wählen? Zähle dich mit."
}

const EN: FcMaterial = {
    language: "en",
    items: {
        P1: { id: "P1", question: "If you could choose between two holiday destinations that are equally easy to reach: which would you rather choose?", A: "A holiday by the sea", B: "A holiday in the mountains" },
        P2: { id: "P2", question: "You have a free hour to yourself today and both options interest you. Which would you rather choose?", A: "Read a book", B: "Watch a film" },
        P3: { id: "P3", question: "You can do a small task at a time of day of your own choosing. When would you rather start?", A: "In the morning", B: "In the evening" },
        P4: { id: "P4", question: "You can spend a free hour exactly as you wish. Which would you rather choose?", A: "Do something on your own", B: "Do something with others" }
    },
    estimateTemplate: "What percentage of the people doing this task in your course today will choose option A – [A]? Include yourself."
}

// the material registry's spec (src/lib/tasks/material); the versions are kept apart
export const FC_MATERIAL_SPEC = defineMaterialSpec<FcMaterial>({
    taskName: "false_consensus",
    kinds: ["words"],
    variants: [
        { language: "de", version: FC_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: FC_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const FC_LANGUAGES = FC_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function falseConsensusLanguage(locale: string): FcLanguage {
    return variantOf(FC_MATERIAL_SPEC, materialLanguage(locale, FC_LANGUAGES)).language as FcLanguage
}

// a stored language that has a variant of its own (from the spec's variants)
export function isFalseConsensusLanguage(value: unknown): value is FcLanguage {
    return isMaterialLanguageOf(FC_MATERIAL_SPEC, value)
}

// the material of a stored language: exactly that language's variant, anything
// else the fallback (the English one); a further language's variant is found
// without a code change
export function getFalseConsensusMaterial(language: string): FcMaterial {
    return variantOf(FC_MATERIAL_SPEC, language).material
}

// the estimate question of an item: always about option A, with its full text
export function estimateQuestion(material: FcMaterial, item: FcItemId): string {
    return material.estimateTemplate.replace("[A]", material.items[item].A)
}

// the two options in the order of the assigned side (first = top or left)
export function optionsInSide(side: FcSide): readonly [FcOption, FcOption] {
    return side === "BA" ? ["B", "A"] : ["A", "B"]
}

export function itemsInOrder(order: FcItemOrder): FcItemId[] {
    return order.match(/P[1-4]/g) as FcItemId[]
}

export function isFcItemId(value: unknown): value is FcItemId {
    return typeof value === "string" && (FC_ITEM_IDS as readonly string[]).includes(value)
}

export function isFcItemOrder(value: unknown): value is FcItemOrder {
    return typeof value === "string" && (FC_ITEM_ORDERS as readonly string[]).includes(value)
}

export function isFcSide(value: unknown): value is FcSide {
    return value === "AB" || value === "BA"
}

export function isFcOption(value: unknown): value is FcOption {
    return value === "A" || value === "B"
}

// the summary key of an item's side, as the server's balanced factor names it
export function sideKey(item: FcItemId): `side${FcItemId}` {
    return `side${item}`
}

// a typed estimate: a whole number from 0 to 100 (both ends valid); spaces
// around it and a trailing percent sign are allowed, a decimal separator,
// a sign, an exponent or any other character is refused
export function parsePercent(raw: string): number | null {
    const compact = toHalfWidth(raw).trim().replace(/\s*%$/, "")
    if (!/^\d{1,3}$/.test(compact)) return null
    const value = Number(compact)
    return value >= 0 && value <= 100 ? value : null
}
