import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

// Risky-choice framing (framing): the decision situation in both languages.
// The German text is the specification's; the English is its translation.
// The 600-person structure of Tversky & Kahneman (1981) is kept; the
// wording is Classperiment's own teaching adaptation (no text of the
// original article is copied). Version 1 of the material.

export type FramingFrame = "gain" | "loss"
export type FramingOption = "safe" | "risky"
export type FramingOptionOrder = "SR" | "RS"

export const FRAMING_MATERIAL_VERSION = "1"

export interface FramingMaterial {
    // the situation, shown before both programmes in both frames
    situation: string[]
    // the closing question under the two programmes
    question: string
    // the consequences of the safe and the risky programme in each wording
    options: Record<FramingFrame, Record<FramingOption, string>>
    // what the wordings have in common, spelled out for the resolution
    equivalences: Array<[gain: string, loss: string]>
    // the expected values, spelled out
    expectedValue: string
}

const EN: FramingMaterial = {
    situation: [
        "A newly emerged disease threatens 600 people in a city. Without an additional relief programme, all 600 would die.",
        "Exactly two programmes are available. Experts consider the consequences stated below to be accurate. The programmes cost the same and differ only in these consequences."
    ],
    question: "Which programme would you choose?",
    options: {
        gain: {
            safe: "With this programme, 200 of the 600 people will certainly be saved.",
            risky: "With this programme, all 600 people will be saved with a probability of 1/3. With a probability of 2/3, no one will be saved."
        },
        loss: {
            safe: "With this programme, 400 of the 600 people will certainly die.",
            risky: "With this programme, no one will die with a probability of 1/3. With a probability of 2/3, all 600 people will die."
        }
    },
    equivalences: [
        ["200 saved", "400 die"],
        ["all 600 saved", "no one dies"],
        ["no one saved", "all 600 die"]
    ],
    expectedValue: "Both programmes have an expected value of 200 people saved and 400 people dead; their risks differ."
}

const DE: FramingMaterial = {
    situation: [
        "Eine neu aufgetretene Krankheit bedroht in einer Stadt 600 Menschen. Ohne ein zusätzliches Hilfsprogramm würden alle 600 sterben.",
        "Es stehen genau zwei Programme zur Wahl. Fachleute halten die nachfolgend genannten Folgen für zutreffend. Die Programme haben dieselben Kosten und unterscheiden sich nur in diesen Folgen."
    ],
    question: "Welches Programm würdest du wählen?",
    options: {
        gain: {
            safe: "Mit diesem Programm werden von den 600 Menschen sicher 200 gerettet.",
            risky: "Mit diesem Programm werden mit einer Wahrscheinlichkeit von 1/3 alle 600 Menschen gerettet. Mit einer Wahrscheinlichkeit von 2/3 wird niemand gerettet."
        },
        loss: {
            safe: "Mit diesem Programm sterben von den 600 Menschen sicher 400.",
            risky: "Mit diesem Programm stirbt mit einer Wahrscheinlichkeit von 1/3 niemand. Mit einer Wahrscheinlichkeit von 2/3 sterben alle 600 Menschen."
        }
    },
    equivalences: [
        ["200 gerettet", "400 gestorben"],
        ["alle 600 gerettet", "niemand gestorben"],
        ["niemand gerettet", "alle 600 gestorben"]
    ],
    expectedValue: "Beide Programme haben einen Erwartungswert von 200 geretteten und 400 gestorbenen Personen; ihre Risiken unterscheiden sich."
}

// the material registry's spec (src/lib/tasks/material); both languages carry version 1
export const FRAMING_MATERIAL_SPEC = defineMaterialSpec<FramingMaterial>({
    taskName: "framing",
    kinds: ["words"],
    variants: [
        { language: "de", version: FRAMING_MATERIAL_VERSION, material: DE },
        { language: "en", version: FRAMING_MATERIAL_VERSION, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const FRAMING_LANGUAGES = FRAMING_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function getFramingMaterial(locale: string): FramingMaterial {
    return variantOf(FRAMING_MATERIAL_SPEC, materialLanguage(locale, FRAMING_LANGUAGES)).material
}

// the language the material is shown in: German for the German interface,
// English otherwise
export function framingMaterialLanguage(locale: string): "en" | "de" {
    return variantOf(FRAMING_MATERIAL_SPEC, materialLanguage(locale, FRAMING_LANGUAGES)).language as "en" | "de"
}
