import { materialLanguage } from "../locale"
import { formatMoney } from "../locale/money"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/endowment_hypothetical"
import { germanCopy, germanOfValue } from "./runtimeCopy/german"

// Endowment effect, hypothetical valuations (endowment_hypothetical): the
// texts of the task in both languages and the notebook's drawing.
// Classperiment's own teaching adaptation after Kahneman, Knetsch and Thaler
// (1990), in the browser only: both roles are imagined, nobody owns, buys or
// sells anything. The German texts are the specification's, in the
// platform's lower-case du; the English ones are their translation (the
// same roles, the same object, the same euro amounts and rules). Material
// version 1 of each language. Relative imports only (the locale helpers and
// money.ts, the material registry): the logic, the presenter and the tests
// read it too.

export type EndowmentRole = "sell" | "buy"
export type EndowmentLanguage = "de" | "en"
// the answer of the price page: a stated amount (0 to 1000 euros), or one of
// the additional answers; "neverSell" exists only in the selling role,
// "wouldNotBuy" (a maximum buying price of 0 euros) only in the buying role
export type EndowmentResponseType = "amount" | "above1000" | "neverSell" | "declined" | "wouldNotBuy"
// the additional answers of the price page (every type except a typed amount)
export type EndowmentExtraOption = Exclude<EndowmentResponseType, "amount">
export type EndowmentAwareness = "yes" | "no" | "noAnswer"

export const ENDOWMENT_ROLES: readonly EndowmentRole[] = ["sell", "buy"]
export const ENDOWMENT_RESPONSE_TYPES: readonly EndowmentResponseType[] = ["amount", "above1000", "neverSell", "declined", "wouldNotBuy"]
export const ENDOWMENT_AWARENESS: readonly EndowmentAwareness[] = ["yes", "no", "noAnswer"]

// the additional answers per role, in the order of the page
export const ENDOWMENT_EXTRA_OPTIONS: Record<EndowmentRole, readonly EndowmentExtraOption[]> = {
    sell: ["above1000", "neverSell", "declined"],
    buy: ["above1000", "wouldNotBuy", "declined"]
}

// the technical limits of the number field (not a plausible market value):
// 0 to 1000 euros inclusive, at most two decimals, held as whole cents
export const ENDOWMENT_MAX_CENTS = 100_000

// the material version per language ("…-de-1" / "…-en-1")
export function endowmentMaterialVersion(language: EndowmentLanguage): string {
    return `endowment-notebook-${language}-1`
}

export function endowmentMaterialLanguage(locale: string): EndowmentLanguage {
    return variantOf(ENDOWMENT_MATERIAL_SPEC, materialLanguage(locale, endowmentLanguages())).language as EndowmentLanguage
}

export function isEndowmentRole(value: unknown): value is EndowmentRole {
    return value === "sell" || value === "buy"
}

export function isEndowmentResponseType(value: unknown): value is EndowmentResponseType {
    return typeof value === "string" && (ENDOWMENT_RESPONSE_TYPES as readonly string[]).includes(value)
}

export function isEndowmentAwareness(value: unknown): value is EndowmentAwareness {
    return typeof value === "string" && (ENDOWMENT_AWARENESS as readonly string[]).includes(value)
}

// The specification's schematic drawing, in fixed CSS pixels (never scaled
// with the window): an upright dark grey rectangle of 120 x 170, a darker
// spine 8 px wide on the left and a light grey page edge 4 px wide on the
// right. No price, brand, slogan, initials or setting. The same colours in
// both themes, on a plain light panel so the cover stays visible on a dark
// page.
export const ENDOWMENT_NOTEBOOK = {
    width: 120,
    height: 170,
    spineWidth: 8,
    edgeWidth: 4,
    cover: "#4A4D52",
    spine: "#2B2D31",
    edge: "#D6D6D6",
    // the panel around the drawing
    panel: "#F2F2F2",
    panelPadding: 12
} as const

export interface EndowmentRoleText {
    // the role's situation, without its question
    situation: string
    // the role's price question (the last sentence of the role text)
    question: string
    // the role's name in the personal sentence ("Verkaufsrolle")
    name: string
}

export interface EndowmentMaterial {
    language: EndowmentLanguage
    // the neutral title
    title: string
    // the shared introduction (before any role and any price)
    intro: string[]
    // the identical object description of both roles
    object: string
    // the drawing's accessible name
    notebookLabel: string
    roles: Record<EndowmentRole, EndowmentRoleText>
    // the line under the price question, the same in both roles
    pricePrompt: string
    // the number field's label and its unit
    amountLabel: string
    currency: string
    // the additional answers
    extraOptions: Record<EndowmentExtraOption, string>
    extraOptionsLabel: string
    // the specification's message for a number outside 0 to 1000
    outOfRange: string
    // a number that cannot be read (no example amounts)
    formatError: string
    // the line under the price page's button
    finalHint: string
    // the role question with its two options (fixed order: selling first)
    check: {
        question: string
        options: Record<EndowmentRole, string>
        correction: string
        reshowLabel: string
        // the closing line after a second answer that does not match the role
        failedEnd: string
    }
    // the optional, descriptive awareness question
    awareness: {
        question: string
        options: Record<EndowmentAwareness, string>
    }
    // the page headings and the buttons
    rolePageLabel: string
    checkPageLabel: string
    pricePageLabel: string
    awarePageLabel: string
    continueLabel: string
    doneLine: string
    // the personal text after the reveal (on /try at once)
    summary: {
        // the task's real name, held back until the result
        heading: string
        // "Du hast aus der vorgestellten {role} geantwortet: {answer}. Daraus lässt sich …"
        // in pieces: the answer is a text of its own, the text before it names the role
        personal: (role: EndowmentRole, answer: string) => readonly string[]
        // a failed role question: no price (one sentence per role)
        failed: (role: EndowmentRole) => string
        // the answer types in the personal sentence (the amount is formatted)
        answers: Record<EndowmentExtraOption, string>
        roleLabel: string
        roleDescriptions: Record<EndowmentRole, string>
        awarenessLabel: string
        awarenessNotAsked: string
        repeatNote: string
        objectLabel: string
    }
}

const EN: EndowmentMaterial = {
    language: "en",
    title: "An object and its price",
    intro: [
        "You judge an object in an imagined situation. No purchase, sale or gift takes place, and no money is paid. Please answer the questions from your own point of view. The explanation and the class results appear after the shared reveal."
    ],
    object: "A new, unused notebook in A5 format. It has a hard dark grey cover, 160 blank pages and no brand or extra features. You can use it for writing or drawing.",
    notebookLabel: "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right",
    roles: {
        sell: {
            situation: "Imagine that this notebook already belongs to you. You were given it as a present and may keep it. Now someone offers to buy it from you.",
            question: "What is the lowest price at which you would be willing to give up the notebook?",
            name: "selling role"
        },
        buy: {
            situation: "Imagine that this notebook belongs to another person. You do not own it, and you can buy it from this person.",
            question: "What is the highest price you would pay for it out of your own available money?",
            name: "buying role"
        }
    },
    pricePrompt: "Enter an amount in euros. 0\u00a0€ is allowed. Alternatively, you can state that you do not want to give an amount.",
    amountLabel: "Amount in euros",
    currency: "€",
    extraOptions: {
        above1000: "My amount is above 1000\u00a0€",
        neverSell: "I would not give it up for any amount of money",
        declined: "I do not want to give an amount",
        wouldNotBuy: "I would not buy it"
    },
    extraOptionsLabel: "Or choose an alternative answer:",
    outOfRange: "Please enter 0 to 1000\u00a0€ or choose the matching alternative answer.",
    formatError: "Please enter a number with at most two decimal places and without a thousands separator.",
    finalHint: "After you press “Continue”, the answer can no longer be changed.",
    check: {
        question: "Is your answer about the lowest selling price or the highest buying price?",
        options: {
            sell: "The lowest selling price",
            buy: "The highest buying price"
        },
        correction: "That does not match your role. Please read your description once more and then answer the question again.",
        reshowLabel: "Your role",
        failedEnd: "Thank you. This run ends here; no price is recorded."
    },
    awareness: {
        question: "Was it clear to you that the situation was only imagined?",
        options: {
            yes: "Yes",
            no: "No",
            noAnswer: "No answer"
        }
    },
    rolePageLabel: "The object and your role",
    checkPageLabel: "A question about your role",
    pricePageLabel: "Your price",
    awarePageLabel: "One last question",
    continueLabel: "Continue",
    doneLine: "Thank you. Your answers are saved.",
    summary: {
        heading: "Endowment effect: hypothetical valuations",
        personal: (role, answer) => [`You answered in the imagined ${EN.roles[role].name}: `, answer, ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this."],
        failed: (role) => `Your imagined role was the ${EN.roles[role].name}. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.`,
        answers: {
            above1000: "“My amount is above 1000\u00a0€”",
            neverSell: "“I would not give it up for any amount of money”",
            declined: "“I do not want to give an amount”",
            wouldNotBuy: "“I would not buy it” (a highest buying price of 0\u00a0€)"
        },
        roleLabel: "Your imagined role",
        roleDescriptions: {
            sell: "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)",
            buy: "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)"
        },
        awarenessLabel: "Was it clear to you that the situation was only imagined?",
        awarenessNotAsked: "not asked",
        repeatNote: "This run follows an earlier run on this device. It is counted apart and is not part of the class results.",
        objectLabel: "The object"
    }
}

// The German variant: the introduction, the object, the roles, the price
// prompt with its alternative answers, the role question and the awareness
// question are written here; every interface text is the English
// variant's text through the German runtime copy
// (runtimeCopy/de/endowment_hypothetical.ts), so a further language
// translates the same keys there and keeps the English material (v0.23)
const deInstructions = germanCopy(GERMAN_COPY, "instructions")
const deRunner = germanCopy(GERMAN_COPY, "runner", "summary")
const deSummary = germanCopy(GERMAN_COPY, "summary")

const DE: EndowmentMaterial = {
    language: "de",
    title: deInstructions(EN.title),
    intro: [
        "Du beurteilst einen Gegenstand in einer vorgestellten Situation. Es findet kein Kauf, Verkauf oder Geschenk statt und es wird kein Geld bezahlt. Bitte beantworte die Fragen aus deiner eigenen Sicht. Die Erklärung und die Kursergebnisse erscheinen nach gemeinsamer Freigabe."
    ],
    object: "Ein neues, unbenutztes Notizbuch im Format A5. Es hat einen festen dunkelgrauen Einband, 160 leere Seiten und keine Marke oder zusätzliche Ausstattung. Du kannst es zum Schreiben oder Zeichnen verwenden.",
    notebookLabel: deRunner(EN.notebookLabel),
    roles: {
        sell: {
            situation: "Stelle dir vor, dieses Notizbuch gehört dir bereits. Du hast es geschenkt bekommen und darfst es behalten. Nun bietet dir jemand an, es dir abzukaufen.",
            question: "Welcher ist der niedrigste Preis, bei dem du bereit wärst, das Notizbuch abzugeben?",
            name: "Verkaufsrolle"
        },
        buy: {
            situation: "Stelle dir vor, dieses Notizbuch gehört einer anderen Person. Du besitzt es nicht und kannst es dieser Person abkaufen.",
            question: "Welcher ist der höchste Preis, den du aus deinem eigenen verfügbaren Geld dafür zahlen würdest?",
            name: "Kaufrolle"
        }
    },
    pricePrompt: "Gib einen Betrag in Euro ein. 0\u00a0€ ist zulässig. Du kannst stattdessen angeben, dass du keinen Betrag nennen möchtest.",
    amountLabel: deRunner(EN.amountLabel),
    currency: "€",
    extraOptions: {
        above1000: "Mein Betrag liegt über 1000\u00a0€",
        neverSell: "Ich würde es für keinen Geldbetrag abgeben",
        declined: "Ich möchte keinen Betrag angeben",
        wouldNotBuy: "Ich würde es nicht kaufen"
    },
    extraOptionsLabel: deRunner(EN.extraOptionsLabel),
    outOfRange: deRunner(EN.outOfRange),
    formatError: deRunner(EN.formatError),
    finalHint: deRunner(EN.finalHint),
    check: {
        question: "Geht es bei deiner Antwort um den kleinsten Verkaufspreis oder den höchsten Kaufpreis?",
        options: {
            sell: "Um den kleinsten Verkaufspreis",
            buy: "Um den höchsten Kaufpreis"
        },
        correction: "Das passt nicht zu deiner Rolle. Lies deine Beschreibung bitte noch einmal und beantworte die Frage dann erneut.",
        reshowLabel: deRunner(EN.check.reshowLabel),
        failedEnd: deRunner(EN.check.failedEnd)
    },
    awareness: {
        question: "War dir klar, dass die Situation nur vorgestellt ist?",
        options: {
            yes: "Ja",
            no: "Nein",
            noAnswer: "Keine Angabe"
        }
    },
    rolePageLabel: deRunner(EN.rolePageLabel),
    checkPageLabel: deRunner(EN.checkPageLabel),
    pricePageLabel: deRunner(EN.pricePageLabel),
    awarePageLabel: deRunner(EN.awarePageLabel),
    continueLabel: deRunner(EN.continueLabel),
    doneLine: deRunner(EN.doneLine),
    summary: {
        heading: deSummary(EN.summary.heading),
        // the answer as a text of its own; the text before it names the role
        personal: (role, answer) => {
            const [before, , after] = EN.summary.personal(role, answer)
            return [deSummary(before), answer, deSummary(after)]
        },
        failed: (role) => deSummary(EN.summary.failed(role)),
        answers: germanOfValue(EN.summary.answers, deSummary),
        roleLabel: deSummary(EN.summary.roleLabel),
        roleDescriptions: germanOfValue(EN.summary.roleDescriptions, deSummary),
        awarenessLabel: deSummary(EN.summary.awarenessLabel),
        awarenessNotAsked: deSummary(EN.summary.awarenessNotAsked),
        repeatNote: deSummary(EN.summary.repeatNote),
        objectLabel: deSummary(EN.summary.objectLabel)
    }
}

// the material registry's spec (src/lib/tasks/material)
export const ENDOWMENT_MATERIAL_SPEC = defineMaterialSpec<EndowmentMaterial>({
    taskName: "endowment_hypothetical",
    kinds: ["words", "money"],
    variants: [
        { language: "de", version: endowmentMaterialVersion("de"), material: DE },
        { language: "en", version: endowmentMaterialVersion("en"), material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

// (a function: the spec is defined below the texts, the selector above them)
function endowmentLanguages(): string[] {
    return ENDOWMENT_MATERIAL_SPEC.variants.map((variant) => variant.language)
}

export function getEndowmentMaterial(locale: string): EndowmentMaterial {
    return variantOf(ENDOWMENT_MATERIAL_SPEC, endowmentMaterialLanguage(locale)).material
}

// an amount in whole cents in the page's language: "12,50 €" / "12.50 €"
// (the euro sign after the number in both languages, as on the price page;
// a no-break space, so a phone never puts "€" alone on the next line):
// money.ts style "endowment"; a further language (not en or de) gets
// the English material and its notation, like the material's other amounts
export function formatEndowmentEuros(cents: number, locale: string): string {
    return formatMoney(cents / 100, { locale: endowmentMaterialLanguage(locale), style: "endowment" })
}
