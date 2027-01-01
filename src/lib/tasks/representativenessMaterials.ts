import { materialLanguage } from "../locale"
import { toHalfWidth } from "../locale/halfWidth"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/representativeness"
import { germanCopy } from "./runtimeCopy/german"

// Representativeness (representativeness): the two conjunction cases and
// the two base-rate cases in both languages. The German texts are the
// specification's; the English ones are their translation. All persons,
// profiles and files are invented; the base rates 30 and 70 of 100 are
// the condition the server assigns (Tversky & Kahneman, 1983; 1974). The
// texts are Classperiment's own teaching adaptation. Version 1.

export type ConjunctionCaseId = "K1" | "K2"
export type BaseRateCaseId = "B1" | "B2"
export type RepresentativenessCaseId = ConjunctionCaseId | BaseRateCaseId
// "low": 30 target professionals of 100 (B−), "high": 70 (B+)
export type BaseRateGroup = "low" | "high"
// the three answers of a conjunction case: the single event, the conjunction, both equally likely
export type ConjunctionAnswer = "E" | "K" | "equal"
// which of the two statements comes first on the page
export type StatementOrder = "EK" | "KE"
// the four orders of the cases: the conjunction part always first
export type RepresentativenessItemOrder = "K1K2B1B2" | "K1K2B2B1" | "K2K1B1B2" | "K2K1B2B1"

export const REPRESENTATIVENESS_MATERIAL_VERSION = "1"
export const REPRESENTATIVENESS_ITEM_ORDERS: readonly RepresentativenessItemOrder[] = ["K1K2B1B2", "K1K2B2B1", "K2K1B1B2", "K2K1B2B1"]
export const CONJUNCTION_CASES: readonly ConjunctionCaseId[] = ["K1", "K2"]
export const BASE_RATE_CASES: readonly BaseRateCaseId[] = ["B1", "B2"]
// the share of target professionals in the file, by group
export const BASE_RATES: Record<BaseRateGroup, number> = { low: 30, high: 70 }
// what the base-rate difference between the groups would be with full use of the given shares
export const BASE_RATE_FULL_USE_DIFFERENCE = 40

export interface ConjunctionCaseText {
    id: ConjunctionCaseId
    name: string
    // the vignette with the question at its end
    text: string
    single: string
    conjunction: string
    equal: string
    // the nested-set description of the resolution
    nested: string
}

export interface BaseRateCaseText {
    id: BaseRateCaseId
    name: string
    // the case; [Z] is replaced by the share of target professionals, [O] by the other share
    text: string
    // the target profession, for the resolution ("engineers")
    target: string
}

export interface RepresentativenessMaterial {
    conjunction: Record<ConjunctionCaseId, ConjunctionCaseText>
    baseRate: Record<BaseRateCaseId, BaseRateCaseText>
    // the one sentence between the two parts
    transition: string
    invalidPercent: string
    // the resolution of a base-rate case: "[Z] of 100 persons in the file work as [T]"
    resolution: string
}

const EN: RepresentativenessMaterial = {
    conjunction: {
        K1: {
            id: "K1",
            name: "Lea",
            text: "Lea is 31 years old. She studied cultural studies. During her studies she already organised discussion evenings on social inequality. In her free time she supports projects for equal opportunities and often talks about fair working conditions. Which of the following statements is more probable?",
            single: "Lea works as a bank employee.",
            conjunction: "Lea works as a bank employee and volunteers for equal opportunities.",
            equal: "Both statements are equally probable.",
            nested: "Bank employees who volunteer belong to the group of all bank employees."
        },
        K2: {
            id: "K2",
            name: "Milan",
            text: "Milan is 29 years old. He studied music and spends many evenings at concerts. At home he tries out melodies, likes to improvise and talks at length about new bands. Which of the following statements is more probable?",
            single: "Milan works as a primary school teacher.",
            conjunction: "Milan works as a primary school teacher and plays the guitar in a band.",
            equal: "Both statements are equally probable.",
            nested: "Primary school teachers who play the guitar in a band belong to the group of all primary school teachers."
        }
    },
    baseRate: {
        B1: {
            id: "B1",
            name: "Engineers",
            text: "A file holds exactly 100 working people. Of them, [Z] work as engineers and [O] as lawyers. One person is drawn purely at random from this file; every person has the same chance. Separately, a description is drawn at random from another list. This text is shown independently of the drawn person's profession and therefore holds no information about their actual profession. The text shown reads: 'This person likes working with numbers, tinkers with technical problems and approaches tasks carefully.' How probable is it that the drawn person works as an engineer? Give a whole number from 0 to 100 percent.",
            target: "engineers"
        },
        B2: {
            id: "B2",
            name: "Musicians",
            text: "A file holds exactly 100 working people. Of them, [Z] work as musicians and [O] as accountants. One person is drawn purely at random from this file; every person has the same chance. Separately, a description is drawn at random from another list. This text is shown independently of the drawn person's profession and therefore holds no information about their actual profession. The text shown reads: 'This person is spontaneous, likes to improvise and is especially interested in sounds and stage performances.' How probable is it that the drawn person works as a musician? Give a whole number from 0 to 100 percent.",
            target: "musicians"
        }
    },
    transition: "Two probability questions follow now.",
    invalidPercent: "Please enter a whole number from 0 to 100, or skip the case.",
    resolution: "[Z] of the 100 persons in the file work as [T]; every person was equally likely to be drawn."
}

// The interface texts of the German variant (transition, invalidPercent) are the
// English variant's texts through the German runtime copy
// (runtimeCopy/de/representativeness.ts), so a further language translates the same
// keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")

const DE: RepresentativenessMaterial = {
    conjunction: {
        K1: {
            id: "K1",
            name: "Lea",
            text: "Lea ist 31 Jahre alt. Sie hat Kulturwissenschaften studiert. Schon während des Studiums organisierte sie Diskussionsabende über gesellschaftliche Ungleichheit. In ihrer Freizeit unterstützt sie Projekte für gleiche Chancen und spricht häufig über gerechte Arbeitsbedingungen. Welche der folgenden Aussagen ist wahrscheinlicher?",
            single: "Lea arbeitet als Bankangestellte.",
            conjunction: "Lea arbeitet als Bankangestellte und engagiert sich ehrenamtlich für gleiche Chancen.",
            equal: "Beide Aussagen sind gleich wahrscheinlich.",
            nested: "Bankangestellte mit Engagement gehören zur Gruppe aller Bankangestellten."
        },
        K2: {
            id: "K2",
            name: "Milan",
            text: "Milan ist 29 Jahre alt. Er hat Musik studiert und verbringt viele Abende bei Konzerten. Zu Hause probiert er Melodien aus, improvisiert gern und unterhält sich ausführlich über neue Bands. Welche der folgenden Aussagen ist wahrscheinlicher?",
            single: "Milan arbeitet als Grundschullehrer.",
            conjunction: "Milan arbeitet als Grundschullehrer und spielt Gitarre in einer Band.",
            equal: "Beide Aussagen sind gleich wahrscheinlich.",
            nested: "Grundschullehrer, die in einer Band Gitarre spielen, gehören zur Gruppe aller Grundschullehrer."
        }
    },
    baseRate: {
        B1: {
            id: "B1",
            name: "Ingenieurinnen und Ingenieure",
            text: "In einer Datei stehen genau 100 berufstätige Personen. Davon arbeiten [Z] als Ingenieurinnen oder Ingenieure und [O] als Rechtsanwältinnen oder Rechtsanwälte. Eine Person wird rein zufällig aus dieser Datei gezogen; jede Person hat dieselbe Chance. Separat wird aus einer anderen Liste ein Beschreibungstext zufällig ausgewählt. Dieser Text wird unabhängig vom Beruf der gezogenen Person angezeigt und enthält deshalb keine Information über deren tatsächlichen Beruf. Der angezeigte Text lautet: ‚Diese Person arbeitet gern mit Zahlen, tüftelt an technischen Problemen und geht Aufgaben sorgfältig an.‘ Wie groß ist die Wahrscheinlichkeit, dass die gezogene Person als Ingenieurin oder Ingenieur arbeitet? Gib eine ganze Zahl von 0 bis 100 Prozent an.",
            target: "Ingenieurinnen oder Ingenieure"
        },
        B2: {
            id: "B2",
            name: "Musikerinnen und Musiker",
            text: "In einer Datei stehen genau 100 berufstätige Personen. Davon arbeiten [Z] als Musikerinnen oder Musiker und [O] als Buchhalterinnen oder Buchhalter. Eine Person wird rein zufällig aus dieser Datei gezogen; jede Person hat dieselbe Chance. Separat wird aus einer anderen Liste ein Beschreibungstext zufällig ausgewählt. Dieser Text wird unabhängig vom Beruf der gezogenen Person angezeigt und enthält deshalb keine Information über deren tatsächlichen Beruf. Der angezeigte Text lautet: ‚Diese Person ist spontan, improvisiert gern und interessiert sich besonders für Klänge und Bühnenauftritte.‘ Wie groß ist die Wahrscheinlichkeit, dass die gezogene Person als Musikerin oder Musiker arbeitet? Gib eine ganze Zahl von 0 bis 100 Prozent an.",
            target: "Musikerinnen oder Musiker"
        }
    },
    transition: deRunner(EN.transition),
    invalidPercent: deRunner(EN.invalidPercent),
    resolution: "[Z] von 100 Personen in der Datei arbeiten als [T]; alle 100 galten als gleich wahrscheinlich gezogen."
}

// the material registry's spec (src/lib/tasks/material); both languages carry version 1
export const REPRESENTATIVENESS_MATERIAL_SPEC = defineMaterialSpec<RepresentativenessMaterial>({
    taskName: "representativeness",
    kinds: ["words"],
    variants: [
        { language: "de", version: REPRESENTATIVENESS_MATERIAL_VERSION, material: DE },
        { language: "en", version: REPRESENTATIVENESS_MATERIAL_VERSION, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const REPRESENTATIVENESS_LANGUAGES = REPRESENTATIVENESS_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function getRepresentativenessMaterial(locale: string): RepresentativenessMaterial {
    return variantOf(REPRESENTATIVENESS_MATERIAL_SPEC, materialLanguage(locale, REPRESENTATIVENESS_LANGUAGES)).material
}

export function representativenessLanguage(locale: string): "en" | "de" {
    return variantOf(REPRESENTATIVENESS_MATERIAL_SPEC, materialLanguage(locale, REPRESENTATIVENESS_LANGUAGES)).language as "en" | "de"
}

// the base-rate case with the group's shares in it
export function baseRateText(item: BaseRateCaseText, group: BaseRateGroup): string {
    return item.text.replace("[Z]", String(BASE_RATES[group])).replace("[O]", String(100 - BASE_RATES[group]))
}

export function baseRateResolution(material: RepresentativenessMaterial, item: BaseRateCaseText, group: BaseRateGroup): string {
    return material.resolution.replace("[Z]", String(BASE_RATES[group])).replace("[T]", item.target)
}

export function isBaseRateGroup(value: unknown): value is BaseRateGroup {
    return value === "low" || value === "high"
}

export function isStatementOrder(value: unknown): value is StatementOrder {
    return value === "EK" || value === "KE"
}

export function isRepresentativenessItemOrder(value: unknown): value is RepresentativenessItemOrder {
    return typeof value === "string" && (REPRESENTATIVENESS_ITEM_ORDERS as readonly string[]).includes(value)
}

export function casesInOrder(order: RepresentativenessItemOrder): RepresentativenessCaseId[] {
    return order.match(/.{2}/g) as RepresentativenessCaseId[]
}

// a typed probability: a whole number from 0 to 100; spaces around it are
// ignored, a decimal separator or a sign is refused
export function parsePercent(raw: string): number | null {
    const compact = toHalfWidth(raw).trim()
    if (!/^\d{1,3}$/.test(compact)) return null
    const value = Number(compact)
    return value >= 0 && value <= 100 ? value : null
}
