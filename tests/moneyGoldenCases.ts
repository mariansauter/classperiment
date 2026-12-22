import { formatAllaisEuros, getAllaisMaterial } from "../src/lib/tasks/allaisChoicesMaterials"
import { parseEuroAmount } from "../src/lib/tasks/endowmentHypotheticalLogic"
import { formatEndowmentEuros } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { getMlsMaterial, MLS_ATTRS, MLS_PRACTICE_ATTRS } from "../src/lib/tasks/mouselabSearchMaterials"
import { mlsIndexText } from "../src/lib/tasks/mouselabSearchPresenter"
import { formatRpcAmount, getRpcMaterial, RPC_LOTTERIES } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { formatRlEuros, getRlMaterial, RL_ITEMS } from "../src/lib/tasks/riskyLotteriesMaterials"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"

// v0.22.0 (Batch 7, module B2): the characterisation grid behind
// tests/moneyGolden.test.ts. Every string a money task shows for an amount,
// in en and de, over the values the six money tasks use (and a few edge
// values): the four exported formatters, the material functions that put an
// amount into a sentence, mouselab's rent and index, endowment's price field
// parser, and delay discounting's English literals with their German
// rewrites. The fixture tests/fixtures/moneyGolden.json was captured from the
// unchanged W2 seed (b5474ce) before src/lib/locale/money.ts existed; every
// later step keeps it byte-identical. The file writes every character outside
// printable ASCII as \uXXXX, so U+00A0 (no-break space) and U+2212 (minus)
// stand in it as explicit code points; en-GB and de-DE never give U+202F.

export const MONEY_LOCALES = ["en", "de"] as const

const ALLAIS_AMOUNTS = [0, 1, 5, 50, 999, 1000, 1000000, 2500000, 5000000, 1234.5, -1000, -1000000]
const RL_AMOUNTS = [0, 0.4, 1, 5, 20, 40, 50, 80, 100, 200, 1000, 1234.5, 1000000, -0.4, -5, -20, -40, -50, -80, -100, -200]
const CENTS = [0, 1, 5, 50, 99, 100, 280, 500, 1250, 12345, 100000, 123456, -350]
const MLS_VALUES = [0, 1, 4, 5, 12, 280, 430, 520, 1000, 1234]
const MLS_INDEX = [-1, -0.5, -0.14, -0.004, 0, 0.004, 0.125, 0.5, 1]
const PARSE_INPUTS = [
    "", " ", "0", "5", "12", "12,5", "12.5", "12,50", "12.50", "1000", "1000,00", "1000,01", "1001", "999,99",
    "12 €", "€12", "€ 12", "12€", "12 EUR", "EUR 12", "12 euro", "Euro 12", "12 Eur", "€", "eur",
    "5,-", "5.-", "5,–", "5.–", ",50", ".5", ",", "12,", "12.", "1.000", "1 000", "1,000", "12,345", "12.345",
    "-5", "−5", "–5", "- 5", "-,5", "abc", "12a", "1,2,3", "00012", "0,05", "12 345", "12 000", "12345678", "1e3",
    " 12 ", " 12 ", "12 €", "12 €", "1 000", "1 000"
]

// the delay discounting literals of delay_discounting.tsx (English JSX) whose
// German comes from the runtime copy (B1's de/delay_discounting.ts)
const DD_LITERALS: ReadonlyArray<[RuntimeSection, string]> = [
    ["instructions", "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out."],
    ["instructions", "€500 now"],
    ["instructions", "€1,000 in"],
    ["instructions", "€500 now or €1,000 later?"],
    ["runner", "€500 now"],
    ["runner", "€1,000 in"],
    ["summary", "€1,000 later is worth about as much as €500 now"],
    ["summary", "decisions for €1,000 later"]
]

export function computeMoneyGolden(): Record<string, string> {
    const out: Record<string, string> = {}
    const put = (key: string, value: unknown) => {
        if (Object.prototype.hasOwnProperty.call(out, key)) throw new Error(`duplicate golden key ${key}`)
        out[key] = typeof value === "string" ? value : JSON.stringify(value)
    }
    for (const locale of MONEY_LOCALES) {
        // the four exported formatters (a material language or a locale as today)
        put(`formatAllaisEuros|${locale}`, ALLAIS_AMOUNTS.map((amount) => formatAllaisEuros(amount, locale)))
        put(`formatRlEuros|${locale}`, RL_AMOUNTS.map((amount) => formatRlEuros(amount, locale)))
        put(`formatRpcAmount|${locale}`, CENTS.map((cents) => formatRpcAmount(cents, locale)))
        put(`formatEndowmentEuros|${locale}`, CENTS.map((cents) => formatEndowmentEuros(cents, locale)))
        // the material functions that set an amount into a text
        const allais = getAllaisMaterial(locale)
        put(`allais.euros|${locale}`, ALLAIS_AMOUNTS.map((amount) => allais.euros(amount)))
        const rpc = getRpcMaterial(locale)
        put(`rpc.card|${locale}`, RPC_LOTTERIES.map((lottery) => rpc.card(lottery)))
        put(`rpc.legend|${locale}`, RPC_LOTTERIES.map((lottery) => rpc.legend(lottery)))
        const rl = getRlMaterial(locale)
        put(`rl.euros|${locale}`, RL_AMOUNTS.map((amount) => rl.euros(amount)))
        put(`rl.card|${locale}`, RL_ITEMS.flatMap((item) => [rl.card(item, "lottery"), rl.card(item, "sure")]))
        put(`rl.result|${locale}`, [1, 2, 3, 4, 5, 6].map((pair) => rl.result.pairLabel(pair)))
        put(`rl.panel|${locale}`, [1, 2, 3, 4, 5, 6].flatMap((pair) => [rl.panel.lotteryText(pair), rl.panel.formula(pair)]))
        const mls = getMlsMaterial(locale)
        put(`mls.spokenValue|${locale}`, MLS_ATTRS.flatMap((attr) => MLS_VALUES.map((value) => mls.spokenValue(attr, value))))
        put(`mls.practiceValue|${locale}`, MLS_PRACTICE_ATTRS.flatMap((attr) => MLS_VALUES.map((value) => mls.practiceValue(attr, value))))
        put(`mls.practiceSpoken|${locale}`, MLS_PRACTICE_ATTRS.flatMap((attr) => MLS_VALUES.map((value) => mls.practiceSpoken(attr, value))))
        put(`mls.searchItem|${locale}`, MLS_VALUES.map((value) => mls.result.searchItem(1, mls.roomPlace("C"), mls.details.R.spoken, mls.spokenValue("R", value))))
        put(`mlsIndexText|${locale}`, MLS_INDEX.map((value) => mlsIndexText(value, locale)))
    }
    // delay discounting: the English literals and their German rewrites
    put("delayDiscounting|en", DD_LITERALS.map(([, text]) => text))
    put("delayDiscounting|de", DD_LITERALS.map(([section, text]) => applyRuntimeReplacements(text, getRuntimeReplacementTable("de", "delay_discounting", section))))
    // endowment's price field: what it reads from every input
    put("parseEuroAmount", PARSE_INPUTS.map((raw) => `${JSON.stringify(raw)}=${JSON.stringify(parseEuroAmount(raw))}`))
    return out
}

export function serialiseMoneyGolden(golden: Record<string, string>): string {
    const keys = Object.keys(golden).sort()
    const lines = keys.map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(golden[key])}`)
    const text = `{\n${lines.join(",\n")}\n}\n`
    return text.replace(/[^\x20-\x7e\n]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)
}
