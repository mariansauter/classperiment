// Four cards, one rule (wason_selection, v0.19.3): the two problems, their
// cards and every text of the runner, the student's result view and the
// projector's "Resolution" panel, in both languages. The German texts are the
// specification's (with the app's lower-case "du"); the English texts are its
// English column (native check pending before `wason-en-1` is final). Both
// versions have the same structure, the same roles and the same numbers, so
// the class pools them; every run records its language and material version.
//
// Every card has a logical role that stays with its face wherever the card
// stands: P (the rule's "if" part), NP (not P), Q (the "then" part), NQ (not
// Q). Letter rule: E, K, 4, 7; drinks rule: drinking beer, drinking cola,
// 25 years old, 15 years old. The scoring reads the role, never the place.
// A number and its unit ("25 Jahre", "18 years") are joined by a no-break
// space (v0.17.11 rule).
//
// Pure TypeScript with relative imports only (taskMetadata, the locale
// helpers, the material registry), so the unit tests can load it directly.

import { WASON_MATERIAL_VERSIONS } from "./taskMetadata"
import { listJoin, localeInfo, materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/wason_selection"
import { germanCopy, germanOfValue } from "./runtimeCopy/german"

export type WasonLanguage = "de" | "en"
export type WasonRole = "P" | "NP" | "Q" | "NQ"
export type WasonProblem = "letter" | "drink"
export type WasonFamiliarityAnswer = "yes" | "no" | "unsure"

// the canonical order of the roles (the result page, the panel, the summary)
export const WASON_CANONICAL_ROLES: readonly WasonRole[] = ["P", "NP", "Q", "NQ"]
// the two cards a rule "if p, then q" needs: p and not-q
export const WASON_NEEDED_ROLES: readonly WasonRole[] = ["P", "NQ"]
export const WASON_PROBLEMS: readonly WasonProblem[] = ["letter", "drink"]
export const WASON_FAMILIARITY_ANSWERS: readonly WasonFamiliarityAnswer[] = ["yes", "no", "unsure"]

const NBSP = " "

// the reason of a card on the result page and in the panel: the bold lead
// ("Must be turned over" / "Not needed", without its colon) and the rest
export interface WasonReason {
    lead: string
    rest: string
}

export interface WasonProblemMaterial {
    // the progress heading (h2): "Problem 1 of 2"
    progress: string
    intro: string
    // the boxed rule, with its "Rule:" prefix
    rule: string
    question: string
    // the visible face of every role
    faces: Readonly<Record<WasonRole, string>>
    // letters and digits are drawn large, the drink texts in two lines
    faceKind: "symbol" | "text"
    // the rule's short name (the panel's column heading)
    name: string
    // the result block's heading: "Problem 1: letter rule"
    resultHeading: string
    reasons: Readonly<Record<WasonRole, WasonReason>>
}

export interface WasonMaterial {
    language: WasonLanguage
    materialVersion: string
    problems: Readonly<Record<WasonProblem, WasonProblemMaterial>>
    // under the cards
    hint: string
    noneSelected: string
    selectedLine: (cards: string) => string
    // the word on a selected card
    selectedWord: string
    // the accessible name of a card: "Card E", "Card: drinking beer"
    cardName: (problem: WasonProblem, face: string) => string
    save: string
    skip: string
    familiarity: {
        heading: string
        question: string
        options: Readonly<Record<WasonFamiliarityAnswer, string>>
        save: string
        skip: string
    }
    // the closing line
    saved: string
    // the student's result view
    result: {
        title: string
        chose: string
        notChose: string
        selection: (cards: string, needed: string) => string
        matches: (yes: boolean) => string
        skipped: string
        pageLeft: string
        carryOver: string
        familiarity: (answer: string) => string
        familiarityAnswers: Readonly<Record<WasonFamiliarityAnswer | "skipped", string>>
    }
    // the projector's panel "Resolution"
    panel: {
        question: string
        show: string
        hide: string
        closing: string
    }
}

// "E"; "E and 7"; "E, 4 and 7" (a comma between the first ones, "and" before
// the last without a comma before it); German "und". The faces stand as
// they are, without quotation marks
export function joinCardFaces(faces: readonly string[], language: WasonLanguage): string {
    return listJoin(faces, language)
}

const EN_REASONS = {
    letter: {
        P: { lead: "Must be turned over", rest: "if there is an odd number on the back, the rule is broken." },
        NP: { lead: "Not needed", rest: "the rule says nothing about cards with a consonant." },
        Q: { lead: "Not needed", rest: "even a consonant behind the 4 does not break the rule." },
        NQ: { lead: "Must be turned over", rest: "if there is a vowel on the back, the rule is broken." }
    },
    drink: {
        P: { lead: "Must be turned over", rest: "if the person is under 18, the rule is broken." },
        NP: { lead: "Not needed", rest: "someone who is not drinking beer cannot break this rule." },
        Q: { lead: "Not needed", rest: "at 25 the person never breaks the rule, whatever they drink." },
        NQ: { lead: "Must be turned over", rest: "if the person is drinking beer, the rule is broken." }
    }
} as const

const EN: WasonMaterial = {
    language: "en",
    materialVersion: WASON_MATERIAL_VERSIONS.en,
    problems: {
        letter: {
            progress: "Problem 1 of 2",
            intro: "Each of these four cards has a letter on one side and a number on the other side. You can see only one side of each card.",
            rule: "Rule: If a card has a vowel on one side, then it has an even number on its other side.",
            question: "Which card or cards must you turn over to find out whether the rule is true or false for these four cards? Select only the cards you really need to turn over.",
            faces: { P: "E", NP: "K", Q: "4", NQ: "7" },
            faceKind: "symbol",
            name: "Letter rule",
            resultHeading: "Problem 1: letter rule",
            reasons: EN_REASONS.letter
        },
        drink: {
            progress: "Problem 2 of 2",
            intro: "Imagine you are making sure that a rule is kept at a party. Each card stands for one person: one side shows what the person is drinking, the other side shows how old the person is. You can see only one side of each card.",
            rule: `Rule: If a person is drinking beer, then they must be at least 18${NBSP}years old.`,
            question: "Which card or cards must you turn over to find out whether anyone is breaking the rule? Select only the cards you really need to turn over.",
            faces: { P: "drinking beer", NP: "drinking cola", Q: `25${NBSP}years old`, NQ: `15${NBSP}years old` },
            faceKind: "text",
            name: "Drinks rule",
            resultHeading: "Problem 2: drinks rule",
            reasons: EN_REASONS.drink
        }
    },
    hint: "Tap or click a card to select it. Tap or click it again to deselect it.",
    noneSelected: "No card selected yet.",
    selectedLine: (cards) => `Selected: ${cards}`,
    selectedWord: "selected",
    cardName: (problem, face) => (problem === "letter" ? `Card ${face}` : `Card: ${face}`),
    save: "Save selection",
    skip: "Skip this question",
    familiarity: {
        heading: "One last question",
        question: "Before today, had you already come across a task with four cards and an if-then rule like these, for example in a course, a book or a video?",
        options: { yes: "Yes", no: "No", unsure: "Not sure" },
        save: "Save answer",
        skip: "Skip this question"
    },
    saved: "Your answers have been saved.",
    result: {
        title: "Wason selection task",
        chose: "You chose it.",
        notChose: "You did not choose it.",
        selection: (cards, needed) => `Your selection: ${cards} · Needed: ${needed}`,
        matches: (yes) => `Matches the solution: ${yes ? "yes" : "no"}`,
        skipped: "You skipped this question.",
        pageLeft: "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.",
        carryOver: "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.",
        familiarity: (answer) => `Your answer on prior knowledge: ${answer}`,
        familiarityAnswers: { yes: "Yes", no: "No", unsure: "Not sure", skipped: "skipped" }
    },
    panel: {
        question: "Which cards can break the rule?",
        show: "Show solution",
        hide: "Hide solution",
        closing: "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers."
    }
}

// The German variant: the problems' introductions, rules, questions and card
// faces and the last question with its answers are written here; every
// interface text is the English variant's text through the German runtime
// copy (runtimeCopy/de/wason_selection.ts), so a further language translates
// the same keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")
const deSummary = germanCopy(GERMAN_COPY, "summary")
const deCardName = germanCopy(GERMAN_COPY, "runner", "summary")

const DE: WasonMaterial = {
    language: "de",
    materialVersion: WASON_MATERIAL_VERSIONS.de,
    problems: {
        letter: {
            progress: deRunner(EN.problems.letter.progress),
            intro: "Jede dieser vier Karten hat auf einer Seite einen Buchstaben und auf der anderen Seite eine Zahl. Du siehst von jeder Karte nur eine Seite.",
            rule: "Regel: Wenn auf einer Seite einer Karte ein Vokal steht, dann steht auf ihrer anderen Seite eine gerade Zahl.",
            question: "Welche Karte oder welche Karten musst du umdrehen, um herauszufinden, ob die Regel für diese vier Karten stimmt oder nicht? Wähle nur die Karten, die du dafür unbedingt umdrehen musst.",
            faces: { P: "E", NP: "K", Q: "4", NQ: "7" },
            faceKind: "symbol",
            name: deSummary(EN.problems.letter.name),
            resultHeading: deSummary(EN.problems.letter.resultHeading),
            reasons: germanOfValue(EN.problems.letter.reasons, deSummary)
        },
        drink: {
            progress: deRunner(EN.problems.drink.progress),
            intro: "Stell dir vor, du achtest bei einer Feier darauf, dass eine Regel eingehalten wird. Jede Karte steht für eine Person: Auf einer Seite steht, was die Person trinkt, auf der anderen Seite, wie alt sie ist. Du siehst von jeder Karte nur eine Seite.",
            rule: `Regel: Wenn eine Person Bier trinkt, dann muss sie mindestens 18${NBSP}Jahre alt sein.`,
            question: "Welche Karte oder welche Karten musst du umdrehen, um herauszufinden, ob jemand die Regel verletzt? Wähle nur die Karten, die du dafür unbedingt umdrehen musst.",
            faces: { P: "trinkt Bier", NP: "trinkt Cola", Q: `25${NBSP}Jahre alt`, NQ: `15${NBSP}Jahre alt` },
            faceKind: "text",
            name: deSummary(EN.problems.drink.name),
            resultHeading: deSummary(EN.problems.drink.resultHeading),
            reasons: germanOfValue(EN.problems.drink.reasons, deSummary)
        }
    },
    hint: deRunner(EN.hint),
    noneSelected: deRunner(EN.noneSelected),
    selectedLine: germanOfValue(EN.selectedLine, deRunner),
    selectedWord: deRunner(EN.selectedWord),
    // the runner and the result view name the cards alike
    cardName: germanOfValue(EN.cardName, deCardName),
    save: deRunner(EN.save),
    skip: deRunner(EN.skip),
    familiarity: {
        heading: deRunner(EN.familiarity.heading),
        question: "Kanntest du schon vor heute eine Aufgabe mit vier Karten und einer Wenn-dann-Regel wie diese, zum Beispiel aus einer Lehrveranstaltung, einem Buch oder einem Video?",
        options: { yes: "Ja", no: "Nein", unsure: "Nicht sicher" },
        save: deRunner(EN.familiarity.save),
        skip: deRunner(EN.familiarity.skip)
    },
    saved: deRunner(EN.saved),
    result: {
        ...germanOfValue(EN.result, deSummary),
        // the label before the answer word, which the page renders as a text of its own
        familiarity: (answer) => deSummary(EN.result.familiarity("")) + answer
    },
    panel: germanOfValue(EN.panel, deSummary)
}

// both versions, for the runner, the result view, the panel and the tests
export const WASON_MATERIALS: Readonly<Record<WasonLanguage, WasonMaterial>> = { de: DE, en: EN }

// the material registry's spec (src/lib/tasks/material); the class pools both
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const WASON_MATERIAL_SPEC = defineMaterialSpec<WasonMaterial>({
    taskName: "wason_selection",
    kinds: ["words"],
    variants: [
        { language: "de", version: WASON_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: WASON_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const WASON_LANGUAGES = WASON_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the language of the material: German for a German device (the interface
// language at the start of the run), English for every other one
export function wasonLanguage(locale: string | null | undefined): WasonLanguage {
    return variantOf(WASON_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, WASON_LANGUAGES)).language as WasonLanguage
}

export function getWasonMaterial(locale: string | null | undefined): WasonMaterial {
    return variantOf(WASON_MATERIAL_SPEC, wasonLanguage(locale)).material
}

// a card's reason as one sentence: "Must be turned over: if there is …"
export function wasonReasonSentence(reason: WasonReason): string {
    return `${reason.lead}: ${reason.rest}`
}

// every text a stimulus page shows of a problem (the faces, the rule, the
// intro and the question), for the tests' runtime-copy check
export function wasonStimulusTexts(material: WasonMaterial): string[] {
    return WASON_PROBLEMS.flatMap((problem) => {
        const entry = material.problems[problem]
        return [entry.intro, entry.rule, entry.question, ...WASON_CANONICAL_ROLES.map((role) => entry.faces[role])]
    })
}
