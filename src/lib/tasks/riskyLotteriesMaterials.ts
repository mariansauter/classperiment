// Decisions about money (risky_lotteries, v0.20.1): the 14 decisions and
// every text of the runner, the student's result view and the projector's
// "Resolution" panel, in both languages. The German texts are the
// specification's (with the app's lower-case "du"); the English texts are its
// English column (native check pending). The structure follows Kahneman and
// Tversky (1979) with our own euro amounts: six pairs of a sure amount and a
// lottery with exactly the same expected value (the lottery pays in 50, 75 or
// 90 of 100 equally likely cases, otherwise nothing), the same six pairs as
// losses, and two control decisions with a clearly better offer. Amounts and
// cases are identical in both languages (euros in English too), so the class
// pools both versions; every run records its language and material version
// (taskMetadata.ts RL_MATERIAL_VERSIONS). A changed wording is a new material
// version. Relative imports only (taskMetadata, the locale helpers and
// money.ts, the material registry).

import { RL_MATERIAL_VERSIONS, RL_STRUCTURE } from "./taskMetadata"
import { localeInfo, localiseDecimal, materialLanguage } from "../locale"
import { formatMoney } from "../locale/money"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/risky_lotteries"
import { germanCopy, germanOfValue } from "./runtimeCopy/german"

export type RlLanguage = "de" | "en"
export type RlDomain = "gain" | "loss"
export type RlItemId = "g1" | "g2" | "g3" | "g4" | "g5" | "g6" | "l1" | "l2" | "l3" | "l4" | "l5" | "l6" | "kg" | "kl"
// the two offers of a decision
export type RlOffer = "lottery" | "sure"

export interface RlItem {
    id: RlItemId
    domain: RlDomain
    // a control decision: one offer is at least as good as the other in every case
    check: boolean
    // the main pair (1-6; g_i and l_i mirror each other), null for a control
    pair: number | null
    // the lottery: `amount` in `cases` of 100 equally likely cases, `rest` in the others
    amount: number
    cases: number
    rest: number
    // the sure amount, in 100 of 100 cases
    sure: number
}

const main = (id: RlItemId, domain: RlDomain, pair: number, amount: number, cases: number, sure: number): RlItem => ({ id, domain, check: false, pair, amount, cases, rest: 0, sure })

// the specification's table (binding): the sure amount of every main
// decision is exactly the lottery's expected value; g5 is 200 € in 90 of 100
// cases against 180 € (not a bare decimal shift of the textbook 1000 / 900)
export const RL_ITEMS: readonly RlItem[] = [
    main("g1", "gain", 1, 80, 50, 40),
    main("g2", "gain", 2, 600, 50, 300),
    main("g3", "gain", 3, 200, 75, 150),
    main("g4", "gain", 4, 800, 75, 600),
    main("g5", "gain", 5, 200, 90, 180),
    main("g6", "gain", 6, 500, 90, 450),
    main("l1", "loss", 1, 80, 50, 40),
    main("l2", "loss", 2, 600, 50, 300),
    main("l3", "loss", 3, 200, 75, 150),
    main("l4", "loss", 4, 800, 75, 600),
    main("l5", "loss", 5, 200, 90, 180),
    main("l6", "loss", 6, 500, 90, 450),
    // the controls run against the expected tendency: for the gain the
    // lottery (120 € or 60 €) is never worse than 60 € for sure, for the loss
    // the sure loss of 60 € is never larger than the lottery's (120 € or 60 €)
    { id: "kg", domain: "gain", check: true, pair: null, amount: 120, cases: 50, rest: 60, sure: 60 },
    { id: "kl", domain: "loss", check: true, pair: null, amount: 120, cases: 50, rest: 60, sure: 60 }
]

export const RL_ITEM_IDS: readonly RlItemId[] = RL_ITEMS.map((item) => item.id)
export const RL_GAIN_ITEMS: readonly RlItemId[] = ["g1", "g2", "g3", "g4", "g5", "g6"]
export const RL_LOSS_ITEMS: readonly RlItemId[] = ["l1", "l2", "l3", "l4", "l5", "l6"]
// the probabilities of the three pairs of each domain and the main items at each
export const RL_PROBABILITIES = [50, 75, 90] as const
export type RlProbability = (typeof RL_PROBABILITIES)[number]

export function isRlItemId(value: unknown): value is RlItemId {
    return typeof value === "string" && (RL_ITEM_IDS as readonly string[]).includes(value)
}

export function rlItem(id: RlItemId): RlItem {
    return RL_ITEMS.find((item) => item.id === id) as RlItem
}

// the mirror of a main item (g3 <-> l3), null for a control
export function rlMirrorOf(id: RlItemId): RlItemId | null {
    const item = rlItem(id)
    if (item.pair === null) return null
    return `${item.domain === "gain" ? "l" : "g"}${item.pair}` as RlItemId
}

// the lottery's expected value in euros (the amounts weighted by their cases)
export function rlExpectedValue(item: RlItem): number {
    return ((item.amount * item.cases) + (item.rest * (RL_STRUCTURE.CASES - item.cases))) / RL_STRUCTURE.CASES
}

// --- the 10 x 10 field of an offer ---------------------------------------------

// the shade of one case: the named amount dark, "nothing" white with a grey
// border; in the controls the same amount has the same shade on both cards
// (120 € dark, 60 € grey), so the picture never hides the better offer
export type RlCellTone = "dark" | "white" | "grey"
export const RL_CELL_COLOURS: Readonly<Record<RlCellTone, { fill: string; stroke: string }>> = {
    dark: { fill: "#1e293b", stroke: "#1e293b" },
    white: { fill: "#ffffff", stroke: "#94a3b8" },
    grey: { fill: "#94a3b8", stroke: "#94a3b8" }
}

function toneOf(item: RlItem, amount: number): RlCellTone {
    if (amount === 0) return "white"
    return item.check && amount === item.sure ? "grey" : "dark"
}

// the 100 cases of an offer in reading order (row by row from the top left):
// the lottery's named amount first, then its rest; the sure card all alike
export function rlArrayCells(item: RlItem, offer: RlOffer): RlCellTone[] {
    if (offer === "sure") return Array.from({ length: RL_STRUCTURE.CASES }, () => toneOf(item, item.sure))
    return Array.from({ length: RL_STRUCTURE.CASES }, (_, index) => toneOf(item, index < item.cases ? item.amount : item.rest))
}

// --- formats -------------------------------------------------------------------

// a no-break space: an amount never wraps away from its € sign, a number never from its %
export const NBSP = " "
const MINUS = "−"

// "80 €" in German (a no-break space), "€80" in English; a negative amount
// with the minus sign ("−80 €", "−€80") (money.ts style "riskyLotteries";
// material in a further language would get its own notation)
export function formatRlEuros(amount: number, language: RlLanguage | string): string {
    return formatMoney(amount, { locale: language, style: "riskyLotteries" })
}

// the probability as a decimal ("0,75" in German, "0.75" in English)
function decimal(cases: number, language: RlLanguage): string {
    const text = String(cases / RL_STRUCTURE.CASES)
    return localiseDecimal(text, language)
}

// --- texts -----------------------------------------------------------------------

export interface RlCardText {
    // "Du bekommst" / "Du verlierst"
    verb: string
    amount: string
    // "in 50 von 100 Fällen" or "sicher, in 100 von 100 Fällen"
    cases: string
    // the lottery's other cases; empty on the sure card (the line keeps its height)
    rest: string
    // the card's name for screen readers: the whole sentence
    spoken: string
}

export type RlTendency = "sure" | "even" | "lottery"
export type RlComprehensionValue = "20" | "50" | "80"
export const RL_COMPREHENSION_VALUES: readonly RlComprehensionValue[] = ["20", "50", "80"]
export const RL_COMPREHENSION_CORRECT: RlComprehensionValue = "20"
export type RlPriorAnswer = "yes" | "no" | "unsure" | "skipped"
// the cells of the student's table of the six pairs
export type RlTableCell = "lottery" | "sure" | "skipped" | "notReached"

export interface RlMaterial {
    language: RlLanguage
    materialVersion: string
    euros: (amount: number) => string
    card: (item: RlItem, offer: RlOffer) => RlCardText
    comprehension: {
        // the status line above the question
        status: string
        question: string
        options: Readonly<Record<RlComprehensionValue, string>>
        correction: string
        confirm: string
        skip: string
    }
    // after a second wrong answer or a skip of the question, and its button
    ended: string
    continueLabel: string
    progress: (position: number) => string
    question: string
    domainLine: Readonly<Record<RlDomain, string>>
    // the third answer under the two cards
    skip: string
    save: string
    note: string
    end: { label: string; question: string; continueLabel: string; confirm: string }
    prior: {
        status: string
        question: string
        options: Readonly<Record<RlPriorAnswer, string>>
        save: string
    }
    saved: string
    result: {
        title: string
        repeat: string
        gainsTile: string
        lossesTile: string
        // "3 of 6" in pieces (text nodes of their own): "3", " of ", "6"
        ofCount: (count: number, total: number) => readonly string[]
        differenceTile: string
        points: (value: number) => string
        pointsUnit: string
        pattern: (gain: RlTendency, loss: RlTendency) => string
        tableCaption: string
        tableHeader: { pair: string; gain: string; loss: string }
        pairLabel: (pair: number) => string
        cell: Readonly<Record<RlTableCell, string>>
        expectedValue: string
        controls: (better: number, other: number, skipped: number) => string
        checksOut: string
        tooFew: string
        endedEarly: string
        // ended before the first saved decision: nothing stands above
        endedBefore: string
        notSolved: string
    }
    panel: {
        title: string
        columns: { lottery: string; sure: string; expected: string }
        lotteryText: (pair: number) => string
        formula: (pair: number) => string
        stepOne: readonly string[]
        show: string
        hide: string
        axis: { outcome: string; loss: string; gain: string; value: string }
        text: string
    }
}

// the main gain item of a pair (the table rows and the panel's rows)
const pairItem = (pair: number): RlItem => rlItem(`g${pair}` as RlItemId)

function germanCard(item: RlItem, offer: RlOffer, eur: (value: number) => string = (value) => formatRlEuros(value, "de")): RlCardText {
    const verb = item.domain === "gain" ? "Du bekommst" : "Du verlierst"
    if (offer === "sure") {
        return { verb, amount: eur(item.sure), cases: `sicher, in 100 von 100 Fällen`, rest: "", spoken: `${verb} sicher ${eur(item.sure)}.` }
    }
    const others = RL_STRUCTURE.CASES - item.cases
    const rest = item.rest === 0 ? `in den anderen ${others} Fällen nichts` : `in den anderen ${others} Fällen ${eur(item.rest)}`
    return { verb, amount: eur(item.amount), cases: `in ${item.cases} von 100 Fällen`, rest, spoken: `${verb} ${eur(item.amount)} in ${item.cases} von 100 Fällen und ${rest}.` }
}

function englishCard(item: RlItem, offer: RlOffer, eur: (value: number) => string = (value) => formatRlEuros(value, "en")): RlCardText {
    const verb = item.domain === "gain" ? "You receive" : "You lose"
    if (offer === "sure") {
        return { verb, amount: eur(item.sure), cases: "for sure, in 100 of 100 cases", rest: "", spoken: `${verb} ${eur(item.sure)} for sure.` }
    }
    const others = RL_STRUCTURE.CASES - item.cases
    const rest = item.rest === 0 ? `nothing in the other ${others} cases` : `${eur(item.rest)} in the other ${others} cases`
    return { verb, amount: eur(item.amount), cases: `in ${item.cases} of 100 cases`, rest, spoken: `${verb} ${eur(item.amount)} in ${item.cases} of 100 cases and ${rest}.` }
}

const EN: RlMaterial = {
    language: "en",
    materialVersion: RL_MATERIAL_VERSIONS.en,
    euros: (amount) => formatRlEuros(amount, "en"),
    card: (item, offer) => englishCard(item, offer),
    comprehension: {
        status: "Before the decisions: one question",
        question: "In one offer you lose €50 in 20 of 100 equally likely cases; in the other 80 cases you lose nothing. What is the probability that you lose €50?",
        options: { "20": "20%", "50": "50%", "80": "80%" },
        correction: "20 out of 100 corresponds to 20%. The amount and the probability are different pieces of information.",
        confirm: "Save answer",
        skip: "Skip this question"
    },
    ended: "Thank you. This run ends here; no decisions will be evaluated.",
    continueLabel: "Continue",
    progress: (position) => `Decision ${position} of ${RL_STRUCTURE.DECISIONS}`,
    question: "Which offer would you rather have?",
    domainLine: { gain: "In this decision you receive money.", loss: "In this decision you lose money." },
    skip: "Skip this decision",
    save: "Save decision",
    note: "Imagined amounts, drawn once. Nothing is paid out or taken away.",
    end: {
        label: "End task",
        question: "End the task now? Your decisions so far are saved but do not count in the class results.",
        continueLabel: "Continue deciding",
        confirm: "End"
    },
    prior: {
        status: "One last question",
        question: "Before this task, did you already know how people typically decide in choices of this kind, for example from courses or books?",
        options: { yes: "Yes", no: "No", unsure: "Unsure", skipped: "Skip this question" },
        save: "Save answer"
    },
    saved: "Your decisions are saved.",
    result: {
        title: "Risky lotteries: gains and losses",
        repeat: "This run follows an earlier start on this device. It is counted apart and is not part of the class results.",
        gainsTile: "Lottery for gains",
        lossesTile: "Lottery for losses",
        ofCount: (count, total) => [String(count), " of ", String(total)],
        differenceTile: "Difference (losses − gains)",
        points: (value) => signedWhole(value),
        pointsUnit: "points",
        pattern: (gain, loss) => `For gains you chose ${ENGLISH_TENDENCY[gain]}; for losses, ${ENGLISH_TENDENCY[loss]}.`,
        tableCaption: "Your choices in the six pairs of offers",
        tableHeader: { pair: "Pair of offers", gain: "as a gain", loss: "as a loss" },
        pairLabel: (pair) => {
            const item = pairItem(pair)
            return `${formatRlEuros(item.amount, "en")} in ${item.cases} of 100 cases or ${formatRlEuros(item.sure, "en")} for sure`
        },
        cell: { lottery: "lottery", sure: "sure", skipped: "skipped", notReached: "–" },
        expectedValue: "In each of the six pairs above, the sure amount is exactly the lottery’s expected value, for example 0.5 × €80 = €40.",
        // the specification's sentence; "1 time" in the singular
        controls: (better, other, skipped) => `Control decisions (one offer was at least as good as the other in every case): the better offer ${times(better)}, the other ${times(other)}, skipped ${times(skipped)}.`,
        checksOut: "Because both control decisions went to the other offer, your decisions do not count in the class results.",
        tooFew: "The difference needs at least 4 saved decisions for gains and 4 for losses.",
        endedEarly: "You ended the task early; your decisions so far are shown above but do not count in the class results.",
        endedBefore: "You ended the task before the first decision; no decisions were recorded.",
        notSolved: "This run ended after the question on probabilities; no decisions were recorded."
    },
    panel: {
        title: "Equal expected values",
        columns: { lottery: "Lottery", sure: "sure", expected: "Lottery’s expected value" },
        lotteryText: (pair) => {
            const item = pairItem(pair)
            return `${formatRlEuros(item.amount, "en")} in ${item.cases} of 100 cases`
        },
        formula: (pair) => {
            const item = pairItem(pair)
            return `${decimal(item.cases, "en")} × ${formatRlEuros(item.amount, "en")} = ${formatRlEuros(rlExpectedValue(item), "en")}`
        },
        stepOne: [
            "In each of the six pairs the sure amount is exactly the lottery’s expected value: probability times amount. The losses were the same six pairs as losses.",
            "There were also two controls: for the gain, the lottery (€120 or €60) was never worse than €60 for sure; for the loss, the sure loss of €60 was never larger than the lottery’s loss (€120 or €60)."
        ],
        show: "Show value function",
        hide: "Hide value function",
        axis: { outcome: "Outcome", loss: "Loss", gain: "Gain", value: "Felt value" },
        text: "Gains and losses are valued relative to a starting point. Each additional euro counts a little less: for gains the second €40 add less than the first, so the sure amount seems more attractive; for losses the second €40 hurt less than the first, so the lottery seems more attractive. Add to this the certainty effect: a sure outcome weighs more than a merely probable one; this makes the sure gain more attractive and the sure loss more painful, especially at 75 and 90 of 100 cases. The sketch is schematic; the task estimates no curve and does not measure whether losses weigh more than equal gains (loss aversion)."
    }
}

// The German variant: the cards, the comprehension question with its
// options and correction, the decision question and the last question with
// its answers are written here;
// every interface text is the English variant's text through the German
// runtime copy (runtimeCopy/de/risky_lotteries.ts), so a further language
// translates the same keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")
const deSummary = germanCopy(GERMAN_COPY, "summary")

const DE: RlMaterial = {
    language: "de",
    materialVersion: RL_MATERIAL_VERSIONS.de,
    euros: (amount) => formatRlEuros(amount, "de"),
    card: (item, offer) => germanCard(item, offer),
    comprehension: {
        status: deRunner(EN.comprehension.status),
        question: `Bei einem Angebot verlierst du in 20 von 100 gleich wahrscheinlichen Fällen 50${NBSP}€; in den anderen 80 Fällen verlierst du nichts. Wie groß ist die Wahrscheinlichkeit, dass du 50${NBSP}€ verlierst?`,
        options: { "20": `20${NBSP}%`, "50": `50${NBSP}%`, "80": `80${NBSP}%` },
        correction: `20 von 100 entspricht 20${NBSP}%. Der Betrag und die Wahrscheinlichkeit sind unterschiedliche Angaben.`,
        confirm: deRunner(EN.comprehension.confirm),
        skip: deRunner(EN.comprehension.skip)
    },
    ended: deRunner(EN.ended),
    continueLabel: deRunner(EN.continueLabel),
    progress: germanOfValue(EN.progress, deRunner),
    question: "Welches Angebot hättest du lieber?",
    domainLine: germanOfValue(EN.domainLine, deRunner),
    skip: deRunner(EN.skip),
    save: deRunner(EN.save),
    note: deRunner(EN.note),
    end: germanOfValue(EN.end, deRunner),
    prior: {
        status: deRunner(EN.prior.status),
        question: "Wusstest du schon vor dieser Aufgabe, wie Menschen bei Wahlen dieser Art typischerweise entscheiden, etwa aus Lehrveranstaltungen oder Büchern?",
        options: { yes: "Ja", no: "Nein", unsure: "Unsicher", skipped: "Diese Frage auslassen" },
        save: deRunner(EN.prior.save)
    },
    saved: deRunner(EN.saved),
    result: {
        title: deSummary(EN.result.title),
        repeat: deSummary(EN.result.repeat),
        gainsTile: deSummary(EN.result.gainsTile),
        lossesTile: deSummary(EN.result.lossesTile),
        ofCount: (count, total) => {
            const [first, of, second] = EN.result.ofCount(count, total)
            return [first, deSummary(of), second]
        },
        differenceTile: deSummary(EN.result.differenceTile),
        points: (value) => signedWhole(value),
        pointsUnit: deSummary(EN.result.pointsUnit),
        pattern: germanOfValue(EN.result.pattern, deSummary),
        tableCaption: deSummary(EN.result.tableCaption),
        tableHeader: germanOfValue(EN.result.tableHeader, deSummary),
        pairLabel: germanOfValue(EN.result.pairLabel, deSummary),
        cell: { lottery: deSummary(EN.result.cell.lottery), sure: deSummary(EN.result.cell.sure), skipped: deSummary(EN.result.cell.skipped), notReached: EN.result.cell.notReached },
        expectedValue: deSummary(EN.result.expectedValue),
        controls: germanOfValue(EN.result.controls, deSummary),
        checksOut: deSummary(EN.result.checksOut),
        tooFew: deSummary(EN.result.tooFew),
        endedEarly: deSummary(EN.result.endedEarly),
        endedBefore: deSummary(EN.result.endedBefore),
        notSolved: deSummary(EN.result.notSolved)
    },
    panel: {
        title: deSummary(EN.panel.title),
        columns: germanOfValue(EN.panel.columns, deSummary),
        lotteryText: germanOfValue(EN.panel.lotteryText, deSummary),
        formula: (pair) => {
            const item = pairItem(pair)
            return `${decimal(item.cases, "de")} × ${formatRlEuros(item.amount, "de")} = ${formatRlEuros(rlExpectedValue(item), "de")}`
        },
        stepOne: germanOfValue(EN.panel.stepOne, deSummary),
        show: deSummary(EN.panel.show),
        hide: deSummary(EN.panel.hide),
        // "Loss" stays a German literal: three tasks show the word as a stimulus
        // (approach_avoidance_zoom, emotional_stroop, emotional_word_memory), so
        // no runtime-copy table may hold it as a key
        axis: { outcome: deSummary(EN.panel.axis.outcome), loss: "Verlust", gain: deSummary(EN.panel.axis.gain), value: deSummary(EN.panel.axis.value) },
        text: deSummary(EN.panel.text)
    }
}

const GERMAN_TENDENCY: Readonly<Record<RlTendency, string>> = {
    sure: "öfter den sicheren Betrag",
    even: "gleich oft den sicheren Betrag und die Lotterie",
    lottery: "öfter die Lotterie"
}

const ENGLISH_TENDENCY: Readonly<Record<RlTendency, string>> = {
    sure: "the sure amount more often",
    even: "the sure amount and the lottery equally often",
    lottery: "the lottery more often"
}

function times(count: number): string {
    return `${count} ${count === 1 ? "time" : "times"}`
}

// whole points with a sign ("+50", "−17"); a value that rounds to 0 has none
function signedWhole(value: number): string {
    const rounded = Math.round(value)
    if (rounded === 0) return "0"
    return `${rounded > 0 ? "+" : MINUS}${Math.abs(rounded)}`
}

export const RL_MATERIALS: Readonly<Record<RlLanguage, RlMaterial>> = { de: DE, en: EN }

// the material registry's spec (src/lib/tasks/material); the class pools both versions
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const RL_MATERIAL_SPEC = defineMaterialSpec<RlMaterial>({
    taskName: "risky_lotteries",
    kinds: ["words", "money"],
    variants: [
        { language: "de", version: RL_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: RL_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const RL_LANGUAGES = RL_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material's language: German for a German interface, English otherwise
export function rlLanguage(locale: string | null | undefined): RlLanguage {
    return variantOf(RL_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, RL_LANGUAGES)).language as RlLanguage
}

// A further language (not en or de) gets the English material and its
// amounts in that material's notation: the comprehension, result and panel sentences carry their
// amounts as text, so one notation stays on every screen (the Intl styles
// of money.ts are for a material version of that language; Batch 8)
export function getRlMaterial(locale: string | null | undefined): RlMaterial {
    return variantOf(RL_MATERIAL_SPEC, rlLanguage(locale)).material
}

// every text of a card in both offers of every decision (the runtime-copy
// tests: none of them may equal a key of any runtime-copy table)
export function rlCardTexts(material: RlMaterial): string[] {
    return RL_ITEMS.flatMap((item) => (["lottery", "sure"] as const).flatMap((offer) => {
        const card = material.card(item, offer)
        return [card.verb, card.amount, card.cases, card.rest, card.spoken].filter((text) => text.length > 0)
    }))
}
