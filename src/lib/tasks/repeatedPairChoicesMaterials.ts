// Repeated pair choices (repeated_pair_choices, v0.17.2), the separate
// intransitivity variant of entry 22: the five lotteries and the texts the
// specification gives, in both languages. The German texts are the
// specification's (with the lower-case "du"); the English ones are their
// translation. The lotteries follow Tversky (1969, Table 1) with the dollar
// amounts adapted to euros: L1 pays 5.00 € in 7 of 24 cases ... L5 4.00 €
// in 11 of 24, otherwise 0 €. The amounts and the chances are the same in
// both languages, so the class pools both versions. Version 1 of the
// material (the version string per language: taskMetadata.ts
// RPC_MATERIAL_VERSIONS). Relative imports only (taskMetadata, the locale
// helpers and money.ts, the material registry).

import { RPC_MATERIAL_VERSIONS, RPC_STRUCTURE } from "./taskMetadata"
import { localeInfo, materialLanguage } from "../locale"
import { formatMoney } from "../locale/money"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import { fillTemplate } from "./material/template"
import GERMAN_COPY from "./runtimeCopy/de/repeated_pair_choices"
import { germanCopy } from "./runtimeCopy/german"

export type RpcLotteryId = 1 | 2 | 3 | 4 | 5
export type RpcLanguage = "de" | "en"

export interface RpcLottery {
    id: RpcLotteryId
    // the amount in euro cents (otherwise 0 €)
    amountCents: number
    // the cases of 24 that pay the amount
    wins: number
}

// the lower the number, the higher the amount and the lower the chance
export const RPC_LOTTERIES: readonly RpcLottery[] = [
    { id: 1, amountCents: 500, wins: 7 },
    { id: 2, amountCents: 475, wins: 8 },
    { id: 3, amountCents: 450, wins: 9 },
    { id: 4, amountCents: 425, wins: 10 },
    { id: 5, amountCents: 400, wins: 11 }
]

export const RPC_LOTTERY_IDS: readonly RpcLotteryId[] = [1, 2, 3, 4, 5]

export function rpcLottery(id: RpcLotteryId): RpcLottery {
    return RPC_LOTTERIES[id - 1]
}

export function isRpcLotteryId(value: unknown): value is RpcLotteryId {
    return value === 1 || value === 2 || value === 3 || value === 4 || value === 5
}

// "5,00 €" (German, with a no-break space) or "€5.00" (English); 0 € without
// decimals (money.ts style "pairChoices"; material in a further language
// would get its own notation)
export function formatRpcAmount(cents: number, language: RpcLanguage | string): string {
    return formatMoney(cents / 100, { locale: language, style: "pairChoices" })
}

export interface RpcCardText {
    amount: string
    // the cases that pay the amount
    win: string
    // the complementary cases with 0 €
    zero: string
    // one line for screen readers (the card's accessible description)
    spoken: string
}

export interface RpcMaterial {
    language: RpcLanguage
    // the specification's introduction of the variant
    intro: string
    // the comprehension question of the Allais task, the same here
    comprehension: {
        question: string
        options: ReadonlyArray<{ value: "20" | "50" | "80"; label: string }>
        correct: "20"
        correction: string
    }
    // the neutral end after a second wrong answer or a skip
    comprehensionEnd: string
    // the question on every decision page
    question: string
    // the specification's teaching sentence of the variant
    teachingSentence: string
    card: (lottery: RpcLottery) => RpcCardText
    // "L1: 5,00 € in 7 von 24 Fällen, sonst 0 €"
    legend: (lottery: RpcLottery) => string
}

// The card and legend sentences as templates: {amount} the lottery's amount,
// {zero} the amount 0, {wins} its cases, {rest} the other cases, {cases} 24,
// {id} the lottery's number
export interface RpcTextTemplates {
    win: string
    zero: string
    spoken: string
    legend: string
}

export const RPC_TEXT_TEMPLATES: Readonly<Record<RpcLanguage, RpcTextTemplates>> = {
    de: {
        win: "in {wins} von {cases} Fällen",
        zero: "{zero} in {rest} von {cases} Fällen",
        spoken: "{amount} in {wins} von {cases} Fällen, {zero} in {rest} von {cases} Fällen",
        legend: "L{id}: {amount} in {wins} von {cases} Fällen, sonst {zero}"
    },
    en: {
        win: "in {wins} of {cases} cases",
        zero: "{zero} in {rest} of {cases} cases",
        spoken: "{amount} in {wins} of {cases} cases, {zero} in {rest} of {cases} cases",
        legend: "L{id}: {amount} in {wins} of {cases} cases, otherwise {zero}"
    }
}

// the card and the legend of a template set, the amounts in a language's notation
function rpcTexts(templates: RpcTextTemplates, moneyLocale: string): Pick<RpcMaterial, "card" | "legend"> {
    const values = (lottery: RpcLottery) => ({
        id: lottery.id,
        amount: formatRpcAmount(lottery.amountCents, moneyLocale),
        zero: formatRpcAmount(0, moneyLocale),
        wins: lottery.wins,
        rest: RPC_STRUCTURE.CASES - lottery.wins,
        cases: RPC_STRUCTURE.CASES
    })
    return {
        card: (lottery) => {
            const slots = values(lottery)
            return { amount: slots.amount, win: fillTemplate(templates.win, slots), zero: fillTemplate(templates.zero, slots), spoken: fillTemplate(templates.spoken, slots) }
        },
        legend: (lottery) => fillTemplate(templates.legend, values(lottery))
    }
}

const EN: RpcMaterial = {
    language: "en",
    intro: "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.",
    comprehension: {
        question: "An offer pays €50 in 20 of 100 equally likely cases and €0 in 80 cases. What is the chance of winning?",
        options: [
            { value: "20", label: "20%" },
            { value: "50", label: "50%" },
            { value: "80", label: "80%" }
        ],
        correct: "20",
        correction: "20 out of 100 corresponds to 20%. The amount and the chance of winning are different pieces of information."
    },
    comprehensionEnd: "Thank you. This run ends here; no decisions will be evaluated.",
    question: "Which of these two offers would you rather have?",
    teachingSentence: "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.",
    ...rpcTexts(RPC_TEXT_TEMPLATES.en, "en")
}

// The German variant: the comprehension question, the decision question and
// the cards are written here; the introduction, the end after the question
// and the teaching sentence are the English variant's texts through the
// German runtime copy (runtimeCopy/de/repeated_pair_choices.ts), so a further
// language translates the same keys there and keeps the English material (v0.23)
const deInstructions = germanCopy(GERMAN_COPY, "instructions")
const deRunner = germanCopy(GERMAN_COPY, "runner")
const deSummary = germanCopy(GERMAN_COPY, "summary")

const DE: RpcMaterial = {
    language: "de",
    intro: deInstructions(EN.intro),
    comprehension: {
        question: "Ein Angebot zahlt in 20 von 100 gleich wahrscheinlichen Fällen 50 € und in 80 Fällen 0 €. Wie groß ist die Gewinnchance?",
        options: [
            { value: "20", label: "20 %" },
            { value: "50", label: "50 %" },
            { value: "80", label: "80 %" }
        ],
        correct: "20",
        correction: "20 von 100 entspricht 20 %. Der Betrag und die Gewinnchance sind unterschiedliche Angaben."
    },
    comprehensionEnd: deRunner(EN.comprehensionEnd),
    question: "Welches dieser beiden Angebote möchtest du lieber?",
    teachingSentence: deSummary(EN.teachingSentence),
    ...rpcTexts(RPC_TEXT_TEMPLATES.de, "de")
}

// the material registry's spec (src/lib/tasks/material); the class pools both versions
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const RPC_MATERIAL_SPEC = defineMaterialSpec<RpcMaterial>({
    taskName: "repeated_pair_choices",
    kinds: ["words", "money"],
    variants: [
        { language: "de", version: RPC_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: RPC_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const RPC_LANGUAGES = RPC_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material's language: the device locale (German or English)
export function rpcLanguage(locale: string | null | undefined): RpcLanguage {
    return variantOf(RPC_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, RPC_LANGUAGES)).language as RpcLanguage
}

export function rpcMaterialVersion(locale: string | null | undefined): string {
    return variantOf(RPC_MATERIAL_SPEC, rpcLanguage(locale)).version
}

// A further language (not en or de) gets the English material and its
// amounts in that material's notation: the intro and result sentences carry their
// amounts as text, so one notation stays on every screen (the Intl styles
// of money.ts are for a material version of that language; Batch 8)
export function getRpcMaterial(locale: string | null | undefined): RpcMaterial {
    return variantOf(RPC_MATERIAL_SPEC, rpcLanguage(locale)).material
}
