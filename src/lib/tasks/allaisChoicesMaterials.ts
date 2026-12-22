// Allais choices (allais_choices, v0.17.2): the offers, their outcomes and
// every text of the runner, the student's result view and the projector's
// resolution panel, in both languages. The German texts are the
// specification's (with the app's lower-case "du"); the English texts are
// their translation (native check pending). The amounts and probabilities
// are the classic structure of Allais (1953) with hypothetical euro amounts
// and are identical in both languages, so the class pools them; every run
// records its language and material version.
//
// The four offers carry fixed content letters A to D that stay with their
// content wherever the card stands (pair 1: A or B; pair 2: C or D).

import { ALLAIS_MATERIAL_VERSIONS } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { formatMoney } from "../locale/money"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/allais_choices"
import { germanCopy, germanOfValue } from "./runtimeCopy/german"

export type AllaisOffer = "A" | "B" | "C" | "D"
export type AllaisLanguage = "de" | "en"
// the comprehension question's options, in their fixed order
export type AllaisComprehensionValue = "20" | "50" | "80"
export const ALLAIS_COMPREHENSION_VALUES: readonly AllaisComprehensionValue[] = ["20", "50", "80"]
export const ALLAIS_COMPREHENSION_CORRECT: AllaisComprehensionValue = "20"

// the outcomes of every offer: an amount in euros in so many of 100 equally
// likely cases, in the order the offer's text names them
export interface AllaisOutcome {
    amount: number
    cases: number
}

export const ALLAIS_OFFERS: Readonly<Record<AllaisOffer, readonly AllaisOutcome[]>> = {
    A: [{ amount: 1_000_000, cases: 100 }],
    B: [{ amount: 1_000_000, cases: 89 }, { amount: 5_000_000, cases: 10 }, { amount: 0, cases: 1 }],
    C: [{ amount: 1_000_000, cases: 11 }, { amount: 0, cases: 89 }],
    D: [{ amount: 5_000_000, cases: 10 }, { amount: 0, cases: 90 }]
}

// the resolution (section 5 of the specification): both pairs on the same
// 100 equally likely cases; cases 1-89 are the common consequence that
// changes from pair 1 (1 000 000 euros in both offers) to pair 2 (0 euros
// in both offers)
export interface AllaisCaseBlock {
    id: "common" | "middle" | "last"
    from: number
    to: number
    payoff: Readonly<Record<AllaisOffer, number>>
}

export const ALLAIS_CASE_BLOCKS: readonly AllaisCaseBlock[] = [
    { id: "common", from: 1, to: 89, payoff: { A: 1_000_000, B: 1_000_000, C: 0, D: 0 } },
    { id: "middle", from: 90, to: 99, payoff: { A: 1_000_000, B: 5_000_000, C: 1_000_000, D: 5_000_000 } },
    { id: "last", from: 100, to: 100, payoff: { A: 1_000_000, B: 0, C: 1_000_000, D: 0 } }
]

// the expected money value of an offer: the amounts weighted by their
// chances (1 000 000 / 1 390 000 / 110 000 / 500 000 euros)
export function allaisExpectedValue(offer: AllaisOffer): number {
    return ALLAIS_OFFERS[offer].reduce((sum, outcome) => sum + (outcome.amount * outcome.cases), 0) / 100
}

// The 100 fields of an offer's strip, in reading order: the amount of each
// field, the outcomes in the order of the offer's text. The strip only adds
// to the numbers in the text; it never replaces them.
// 20 x 5 fields of 8 CSS px with 1 px gaps: 179 x 44 px, so a card still fits
// a 320 px phone
export const ALLAIS_STRIP = { COLUMNS: 20, ROWS: 5, CELL_PX: 8, GAP_PX: 1 } as const

export function allaisStripCells(offer: AllaisOffer): number[] {
    return ALLAIS_OFFERS[offer].flatMap((outcome) => Array.from({ length: outcome.cases }, () => outcome.amount))
}

// the strip's three neutral tones by amount (no tone marks a better offer;
// the legend and the text name every amount)
export const ALLAIS_STRIP_TONES: Readonly<Record<number, { fill: string; stroke: string }>> = {
    1_000_000: { fill: "#64748b", stroke: "#64748b" },
    5_000_000: { fill: "#1e293b", stroke: "#1e293b" },
    0: { fill: "#ffffff", stroke: "#94a3b8" }
}

// "1 000 000 €" in German (no-break spaces), "€1,000,000" in English
// (money.ts style "allais"; material in a further language would get its own notation)
export function formatAllaisEuros(amount: number, language: AllaisLanguage | string): string {
    return formatMoney(amount, { locale: language, style: "allais" })
}

// the pairs' choices as the summary keeps them
export type AllaisPair1Choice = "A" | "B" | "equal" | "skipped"
export type AllaisPair2Choice = "C" | "D" | "equal" | "skipped"

export interface AllaisMaterial {
    language: AllaisLanguage
    materialVersion: string
    euros: (amount: number) => string
    comprehension: {
        // the small line above the question (not part of the progress)
        status: string
        question: string
        options: Readonly<Record<AllaisComprehensionValue, string>>
        correction: string
        confirm: string
        skip: string
    }
    // after a second wrong answer or a skip of the comprehension question
    ended: string
    progress: (position: 1 | 2) => string
    question: string
    offerLabel: (offer: AllaisOffer) => string
    // the full text of every offer, one sentence per outcome
    offers: Readonly<Record<AllaisOffer, readonly string[]>>
    singleDraw: string
    equal: string
    skip: string
    save: string
    saved: string
    // the student's result view
    result: {
        title: string
        endedNote: string
        choicesTitle: string
        pairLabel: (pair: 1 | 2) => string
        equalAnswer: string
        skippedAnswer: string
        combinationLabel: string
        combination: (pair1: AllaisPair1Choice, pair2: AllaisPair2Choice) => string
        noScore: string
    }
    resolution: {
        title: string
        intro: string
        caseLabel: (block: AllaisCaseBlock) => string
        pairHeader: (pair: 1 | 2) => string
        sentences: readonly string[]
    }
    expected: {
        show: string
        hide: string
        title: string
        intro: string
        formula: string
        sentences: readonly string[]
    }
}

const EN: AllaisMaterial = {
    language: "en",
    materialVersion: ALLAIS_MATERIAL_VERSIONS.en,
    euros: (amount) => formatAllaisEuros(amount, "en"),
    comprehension: {
        status: "Before the decisions: one question",
        question: "An offer pays €50 in 20 of 100 equally likely cases and €0 in 80 cases. What is the chance of winning?",
        options: { "20": "20%", "50": "50%", "80": "80%" },
        correction: "20 of 100 equals 20%. The amount and the chance of winning are different pieces of information.",
        confirm: "Confirm answer",
        skip: "Skip the question"
    },
    ended: "Thank you. This run ends here; no decisions will be evaluated.",
    progress: (position) => `Decision ${position} of 2`,
    question: "Which of these two offers would you rather have?",
    offerLabel: (offer) => `Offer ${offer}`,
    offers: {
        A: ["You receive €1,000,000 for sure: in 100 of 100 cases (100%)."],
        B: [
            "In 89 of 100 cases (89%), you receive €1,000,000.",
            "In 10 cases (10%), you receive €5,000,000.",
            "In 1 case (1%), you receive €0."
        ],
        C: [
            "In 11 of 100 cases (11%), you receive €1,000,000.",
            "In 89 cases (89%), you receive €0."
        ],
        D: [
            "In 10 of 100 cases (10%), you receive €5,000,000.",
            "In 90 cases (90%), you receive €0."
        ]
    },
    singleDraw: "All figures refer to a single draw.",
    equal: "Both equally attractive",
    skip: "Skip this decision",
    save: "Save decision",
    saved: "Your decisions are saved.",
    result: {
        title: "Allais paradox: two lottery choices",
        endedNote: "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.",
        choicesTitle: "Your two choices",
        pairLabel: (pair) => (pair === 1 ? "Decision between A and B" : "Decision between C and D"),
        equalAnswer: "Both equally attractive",
        skippedAnswer: "You skipped this decision",
        combinationLabel: "Your combination",
        combination: (pair1, pair2) => `${pair1 === "equal" ? "both equally attractive (A or B)" : pair1 === "skipped" ? "skipped (A or B)" : pair1} and ${pair2 === "equal" ? "both equally attractive (C or D)" : pair2 === "skipped" ? "skipped (C or D)" : pair2}`,
        noScore: "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is."
    },
    resolution: {
        title: "Resolution: the same 100 cases",
        intro: "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.",
        caseLabel: (block) => (block.from === block.to ? `Case ${block.from}` : `Cases ${block.from}–${block.to}`),
        pairHeader: (pair) => (pair === 1 ? "Choice between A and B" : "Choice between C and D"),
        sentences: [
            "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.",
            "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.",
            "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.",
            "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.",
            "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out."
        ]
    },
    expected: {
        show: "Show the expected money values",
        hide: "Hide the expected money values",
        title: "Expected money values",
        intro: "The expected money value weights every amount by its chance and adds the results.",
        formula: "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.",
        sentences: [
            "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it."
        ]
    }
}

// The German variant: the stimuli (the comprehension question with its
// options and correction, the decision question, the offers and the answer
// "Beide gleich attraktiv") are written here; every
// interface text is the English variant's text through the German runtime
// copy (runtimeCopy/de/allais_choices.ts), so a further language translates
// the same keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")
const deSummary = germanCopy(GERMAN_COPY, "summary")
const deOfferLabel = germanCopy(GERMAN_COPY, "runner", "summary")

const DE: AllaisMaterial = {
    language: "de",
    materialVersion: ALLAIS_MATERIAL_VERSIONS.de,
    euros: (amount) => formatAllaisEuros(amount, "de"),
    comprehension: {
        status: deRunner(EN.comprehension.status),
        question: "Ein Angebot zahlt in 20 von 100 gleich wahrscheinlichen Fällen 50 € und in 80 Fällen 0 €. Wie groß ist die Gewinnchance?",
        options: { "20": "20 %", "50": "50 %", "80": "80 %" },
        correction: "20 von 100 entspricht 20 %. Der Betrag und die Gewinnchance sind unterschiedliche Angaben.",
        confirm: deRunner(EN.comprehension.confirm),
        skip: deRunner(EN.comprehension.skip)
    },
    ended: deRunner(EN.ended),
    progress: germanOfValue(EN.progress, deRunner),
    question: "Welches dieser beiden Angebote möchtest du lieber?",
    offerLabel: germanOfValue(EN.offerLabel, deOfferLabel),
    offers: {
        A: ["Du erhältst sicher 1 000 000 €: in 100 von 100 Fällen (100 %)."],
        B: [
            "In 89 von 100 Fällen (89 %) erhältst du 1 000 000 €.",
            "In 10 Fällen (10 %) erhältst du 5 000 000 €.",
            "In 1 Fall (1 %) erhältst du 0 €."
        ],
        C: [
            "In 11 von 100 Fällen (11 %) erhältst du 1 000 000 €.",
            "In 89 Fällen (89 %) erhältst du 0 €."
        ],
        D: [
            "In 10 von 100 Fällen (10 %) erhältst du 5 000 000 €.",
            "In 90 Fällen (90 %) erhältst du 0 €."
        ]
    },
    singleDraw: deRunner(EN.singleDraw),
    equal: "Beide gleich attraktiv",
    skip: deRunner(EN.skip),
    save: deRunner(EN.save),
    saved: deRunner(EN.saved),
    result: germanOfValue(EN.result, deSummary),
    resolution: germanOfValue(EN.resolution, deSummary),
    expected: germanOfValue(EN.expected, deSummary)
}

// The material registry's spec (src/lib/tasks/material). The amounts and
// probabilities are the same in both languages; pooling "by-version" is the
// registry's rule for word material: a session fixes one material language
// (material/sessionLanguage.ts reads the field), and a session in each
// device's own language pools the DE and EN runs in its class result
export const ALLAIS_MATERIAL_SPEC = defineMaterialSpec<AllaisMaterial>({
    taskName: "allais_choices",
    kinds: ["words", "money"],
    variants: [
        { language: "de", version: ALLAIS_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: ALLAIS_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const ALLAIS_LANGUAGES = ALLAIS_MATERIAL_SPEC.variants.map((variant) => variant.language)

// A further language (not en or de) gets the English material and its
// amounts in that material's notation: the offer, resolution and expected-value sentences carry their
// amounts as text, so one notation stays on every screen (the Intl styles
// of money.ts are for a material version of that language; Batch 8)
export function getAllaisMaterial(locale: string): AllaisMaterial {
    return variantOf(ALLAIS_MATERIAL_SPEC, materialLanguage(locale, ALLAIS_LANGUAGES)).material
}

// the language of the material: German for the German interface, English otherwise
export function allaisLanguage(locale: string): AllaisLanguage {
    return variantOf(ALLAIS_MATERIAL_SPEC, materialLanguage(locale, ALLAIS_LANGUAGES)).language as AllaisLanguage
}

// both materials, for the tests
export const ALLAIS_MATERIALS: Readonly<Record<AllaisLanguage, AllaisMaterial>> = { de: DE, en: EN }
