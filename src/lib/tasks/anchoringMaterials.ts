import { materialLanguage, numberTag } from "../locale"
import { toHalfWidth } from "../locale/halfWidth"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/anchoring"
import { germanCopy } from "./runtimeCopy/german"

// Anchoring (anchoring): the four estimation questions in both languages,
// their low and high anchors, units and reference values with official
// sources (Tversky & Kahneman, 1974; the items are Classperiment's own
// teaching adaptation of the specification). Version 1 of the material.
// The presenter and the tests read the anchors and references from here;
// imports only the locale helpers and the material registry.

export type AnchoringItemId = "A" | "B" | "C" | "D"
export type AnchorGroup = "low" | "high"
// 1.1 (v0.18.19): the comparison is binary as in Tversky & Kahneman (1974);
// "equal" exists only in records of 1.0 runs
export type AnchoringComparison = "less" | "more"
// the four orders of the items, one per student within each anchor group
export type AnchoringItemOrder = "ABDC" | "BCAD" | "CDBA" | "DACB"

export const ANCHORING_MATERIAL_VERSION = "1"
export const ANCHORING_ITEM_IDS: readonly AnchoringItemId[] = ["A", "B", "C", "D"]
export const ANCHORING_ITEM_ORDERS: readonly AnchoringItemOrder[] = ["ABDC", "BCAD", "CDBA", "DACB"]
// positive whole numbers of at most nine digits; spaces as thousands separators are allowed
export const ANCHORING_MAX_ESTIMATE = 999_999_999

// the numbers of an item, the same in both languages
export interface AnchoringItemFacts {
    id: AnchoringItemId
    anchors: Record<AnchorGroup, number>
    reference: { value: number; url: string }
}

export const ANCHORING_FACTS: Record<AnchoringItemId, AnchoringItemFacts> = {
    A: { id: "A", anchors: { low: 200_000, high: 600_000 }, reference: { value: 384_400, url: "https://ssd.jpl.nasa.gov/glossary/LD.html" } },
    B: { id: "B", anchors: { low: 100, high: 400 }, reference: { value: 243, url: "https://starchild.gsfc.nasa.gov/docs/StarChild/solar_system_level2/venus_facts.html" } },
    C: { id: "C", anchors: { low: 600, high: 2_000 }, reference: { value: 1_280, url: "https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/" } },
    D: { id: "D", anchors: { low: 800, high: 2_500 }, reference: { value: 1_665, url: "https://www.toureiffel.paris/en/faq/spot/how-can-you-walk-eiffel-tower-foot" } }
}

// the texts of an item in one language
export interface AnchoringItemText {
    id: AnchoringItemId
    // short name of the item ("Moon")
    name: string
    // the comparison sentence; [N] is replaced by the anchor
    comparison: string
    // the two answers of the comparison, in this order: less, more
    answers: [less: string, more: string]
    // the estimation question
    question: string
    unit: string
    // where the reference value comes from
    referenceSource: string
    // the reference value in words ("about 384,400 km")
    referenceNote: string
}

export interface AnchoringMaterial {
    items: Record<AnchoringItemId, AnchoringItemText>
    // the one-line explanation under the estimate field
    estimateHint: string
    // the message for an input that is not a positive whole number of at most nine digits
    invalidEstimate: string
}

const EN: AnchoringMaterial = {
    items: {
        A: {
            id: "A",
            name: "Moon",
            comparison: "Is the mean distance between the Earth and the Moon, measured from centre to centre, smaller or larger than [N] kilometres?",
            answers: ["Smaller", "Larger"],
            question: "How many kilometres is the mean distance between the centres of the Earth and the Moon? Your estimate in kilometres:",
            unit: "km",
            referenceSource: "NASA/JPL",
            referenceNote: "about 384,400 km"
        },
        B: {
            id: "B",
            name: "Venus",
            comparison: "Does Venus need fewer or more than [N] Earth days for one full rotation about its own axis? Meant is the rotation relative to the stars.",
            answers: ["Fewer", "More"],
            question: "About how many Earth days does Venus need for one full rotation about its own axis, relative to the stars? Your estimate in Earth days:",
            unit: "Earth days",
            referenceSource: "NASA",
            referenceNote: "about 243 Earth days"
        },
        C: {
            id: "C",
            name: "Golden Gate Bridge",
            comparison: "Is the main span of the Golden Gate Bridge, the distance between the two main towers, shorter or longer than [N] metres?",
            answers: ["Shorter", "Longer"],
            question: "How long is the main span of the Golden Gate Bridge between the two main towers? Your estimate in metres:",
            unit: "m",
            referenceSource: "the bridge's operator",
            referenceNote: "1,280 m"
        },
        D: {
            id: "D",
            name: "Eiffel Tower",
            comparison: "From the forecourt to the top of the Eiffel Tower, are there fewer or more than [N] steps in total? This includes the sections closed to regular visits.",
            answers: ["Fewer", "More"],
            question: "How many steps lead in total from the forecourt to the top of the Eiffel Tower, including the sections closed to regular visits? Your estimate in steps:",
            unit: "steps",
            referenceSource: "the tower's operator",
            referenceNote: "1,665 steps"
        }
    },
    estimateHint: "Whole numbers only; you may skip the estimate.",
    invalidEstimate: "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate."
}

// The interface texts of the German variant (estimateHint, invalidEstimate) are the
// English variant's texts through the German runtime copy
// (runtimeCopy/de/anchoring.ts), so a further language translates the same
// keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")

const DE: AnchoringMaterial = {
    items: {
        A: {
            id: "A",
            name: "Mond",
            comparison: "Ist die mittlere Entfernung zwischen Erde und Mond – jeweils vom Mittelpunkt aus gemessen – kleiner oder größer als [N] Kilometer?",
            answers: ["Kleiner", "Größer"],
            question: "Wie viele Kilometer beträgt die mittlere Entfernung zwischen den Mittelpunkten von Erde und Mond? Deine Schätzung in Kilometern:",
            unit: "km",
            referenceSource: "NASA/JPL",
            referenceNote: "ca. 384.400 km"
        },
        B: {
            id: "B",
            name: "Venus",
            comparison: "Braucht die Venus für eine vollständige Drehung um ihre eigene Achse weniger oder mehr als [N] Erdtage? Gemeint ist die Drehung relativ zu den Sternen.",
            answers: ["Weniger", "Mehr"],
            question: "Wie viele Erdtage braucht die Venus ungefähr für eine vollständige Drehung um ihre eigene Achse relativ zu den Sternen? Deine Schätzung in Erdtagen:",
            unit: "Erdtage",
            referenceSource: "NASA",
            referenceNote: "ca. 243 Erdtage"
        },
        C: {
            id: "C",
            name: "Golden Gate Bridge",
            comparison: "Ist die Hauptspannweite der Golden Gate Bridge – der Abstand zwischen den beiden Haupttürmen – kürzer oder länger als [N] Meter?",
            answers: ["Kürzer", "Länger"],
            question: "Wie lang ist die Hauptspannweite der Golden Gate Bridge zwischen den beiden Haupttürmen? Deine Schätzung in Metern:",
            unit: "m",
            referenceSource: "Betreiberangabe",
            referenceNote: "1.280 m"
        },
        D: {
            id: "D",
            name: "Eiffelturm",
            comparison: "Sind es vom Vorplatz bis zur Spitze des Eiffelturms insgesamt weniger oder mehr als [N] Treppenstufen? Gemeint sind auch die für reguläre Besuche gesperrten Treppenabschnitte.",
            answers: ["Weniger", "Mehr"],
            question: "Wie viele Treppenstufen führen insgesamt vom Vorplatz bis zur Spitze des Eiffelturms, einschließlich der für reguläre Besuche gesperrten Abschnitte? Deine Schätzung in Stufen:",
            unit: "Stufen",
            referenceSource: "Betreiberangabe",
            referenceNote: "1.665 Stufen"
        }
    },
    estimateHint: deRunner(EN.estimateHint),
    invalidEstimate: deRunner(EN.invalidEstimate)
}

// the material registry's spec (src/lib/tasks/material); both languages carry version 1
export const ANCHORING_MATERIAL_SPEC = defineMaterialSpec<AnchoringMaterial>({
    taskName: "anchoring",
    kinds: ["words"],
    variants: [
        { language: "de", version: ANCHORING_MATERIAL_VERSION, material: DE },
        { language: "en", version: ANCHORING_MATERIAL_VERSION, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const ANCHORING_LANGUAGES = ANCHORING_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function getAnchoringMaterial(locale: string): AnchoringMaterial {
    return variantOf(ANCHORING_MATERIAL_SPEC, materialLanguage(locale, ANCHORING_LANGUAGES)).material
}

export function anchoringMaterialLanguage(locale: string): "en" | "de" {
    return variantOf(ANCHORING_MATERIAL_SPEC, materialLanguage(locale, ANCHORING_LANGUAGES)).language as "en" | "de"
}

// an anchor or reference number as the language writes it (200,000 / 200.000)
export function formatAnchoringNumber(value: number, locale: string): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 0 }).format(value)
}

// the comparison sentence of an item with the group's anchor in it
export function comparisonSentence(item: AnchoringItemText, anchor: number, locale: string): string {
    return item.comparison.replace("[N]", formatAnchoringNumber(anchor, locale))
}

export function isAnchorGroup(value: unknown): value is AnchorGroup {
    return value === "low" || value === "high"
}

export function isAnchoringItemOrder(value: unknown): value is AnchoringItemOrder {
    return typeof value === "string" && (ANCHORING_ITEM_ORDERS as readonly string[]).includes(value)
}

export function itemsInOrder(order: AnchoringItemOrder): AnchoringItemId[] {
    return order.split("") as AnchoringItemId[]
}

// A typed estimate: a positive whole number of at most nine digits. Spaces
// (thousands separators) are removed; a decimal separator, a sign, zero,
// letters or more than nine digits are refused, with no plausibility check.
export function parseEstimate(raw: string): number | null {
    const compact = toHalfWidth(raw).replace(/[\s  ]/g, "")
    if (!/^\d{1,9}$/.test(compact)) return null
    const value = Number(compact)
    return value >= 1 && value <= ANCHORING_MAX_ESTIMATE ? value : null
}
