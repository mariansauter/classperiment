import { localiseDecimal, numberTag } from "./format"
import { toHalfWidth } from "./halfWidth"
import { isBaseLocale, isKnownLocale } from "./info"

// Money in the six money tasks (v0.22.0, Batch 7, module B2). The amounts are
// hypothetical euros and stay euros, with the same amounts, in every language
// (DECISIONS-B7 defaults); only the notation follows the language.
//
// en and de keep the exact strings of v0.21, style by style: the three German
// euro styles of the app are pinned here, not unified (Allais groups with a
// no-break space, delay discounting with a point, endowment not at all).
// Further registry languages (fr, es, it, pt-BR: live since v0.23; pl, ja: since v1.1.0; tr: since v1.2.0; hu: since v1.3.0) get the notation of
// Intl.NumberFormat for their number tag with the euro sign: French
// "1 000 000 €" (U+202F between the groups). The tasks pass their MATERIAL's
// language, so this notation appears once a task has material in that
// language; until then their pages show the English material with its
// English amounts (one notation per screen; module B2 report). A tag that is no
// registry code (a regional tag such as "de-AT", a test-only "zz") gets the
// pinned style of `tag === "de" ? German : English`, as every money formatter
// of v0.21 did.

export type MoneyCurrency = "EUR"

// one style per way a task writes an amount today
export type MoneyStyle =
    // allais_choices: whole euros, grouped; de "1 000 000 €" (U+00A0), en "€1,000,000"; hyphen-minus
    | "allais"
    // risky_lotteries: whole euros of the absolute value, ungrouped; de "−80 €", en "−€80" (U+2212)
    | "riskyLotteries"
    // repeated_pair_choices: two decimals, 0 without; de "5,00 €", "0 €"; en "€5.00", "€0"
    | "pairChoices"
    // endowment_hypothetical: two decimals, ungrouped, the euro sign after the number in both: "12,50 €" / "12.50 €"
    | "endowment"
    // delay_discounting (the German rewrite of its English literals): whole euros, grouped; de "1.000 €" (plain space), en "€1,000"
    | "delayDiscounting"
    // mouselab_search's rent: whole euros, ungrouped; de "430 €", en "€430"
    | "mouselabRent"
    // mouselab_search's practice prices: two decimals; de "2,80 €", en "€2.80"
    | "mouselabPrice"

export interface MoneyFormatOptions {
    // a UI locale or a material language ("de", "en", "fr", ...)
    locale: string
    currency?: MoneyCurrency
    style: MoneyStyle
}

const NBSP = "\u00a0"
const MINUS = "\u2212"

const groupWith = (digits: string, separator: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator)

type PinnedFormat = (amount: number) => string

// The strings of v0.21, per style and live language (pinned by tests/moneyGolden.test.ts)
export const PINNED_MONEY_STYLES: Readonly<Record<MoneyStyle, Readonly<Record<"de" | "en", PinnedFormat>>>> = {
    allais: {
        de: (amount) => {
            const whole = Math.round(amount)
            return `${whole < 0 ? "-" : ""}${groupWith(String(Math.abs(whole)), NBSP)}${NBSP}€`
        },
        en: (amount) => {
            const whole = Math.round(amount)
            return `${whole < 0 ? "-" : ""}€${groupWith(String(Math.abs(whole)), ",")}`
        }
    },
    riskyLotteries: {
        de: (amount) => `${amount < 0 ? MINUS : ""}${Math.round(Math.abs(amount))}${NBSP}€`,
        en: (amount) => `${amount < 0 ? MINUS : ""}€${Math.round(Math.abs(amount))}`
    },
    pairChoices: {
        de: (amount) => (amount === 0 ? `0${NBSP}€` : `${localiseDecimal(amount.toFixed(2), "de")}${NBSP}€`),
        en: (amount) => (amount === 0 ? "€0" : `€${amount.toFixed(2)}`)
    },
    endowment: {
        de: (amount) => `${new Intl.NumberFormat(numberTag("de"), { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }).format(amount)}${NBSP}€`,
        en: (amount) => `${new Intl.NumberFormat(numberTag("en"), { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }).format(amount)}${NBSP}€`
    },
    delayDiscounting: {
        de: (amount) => `${groupWith(String(Math.round(amount)), ".")} €`,
        en: (amount) => `€${groupWith(String(Math.round(amount)), ",")}`
    },
    mouselabRent: {
        de: (amount) => `${amount}${NBSP}€`,
        en: (amount) => `€${amount}`
    },
    mouselabPrice: {
        de: (amount) => `${localiseDecimal(amount.toFixed(2), "de")}${NBSP}€`,
        en: (amount) => `€${amount.toFixed(2)}`
    }
}

// The Intl options a further language gets per style: the same digits and
// grouping as the pinned styles
const INTL_STYLE: Readonly<Record<MoneyStyle, { digits: number; grouping: boolean; zeroWhole?: boolean; absolute?: boolean }>> = {
    allais: { digits: 0, grouping: true },
    riskyLotteries: { digits: 0, grouping: false },
    pairChoices: { digits: 2, grouping: true, zeroWhole: true },
    endowment: { digits: 2, grouping: false },
    delayDiscounting: { digits: 0, grouping: true },
    mouselabRent: { digits: 0, grouping: false },
    mouselabPrice: { digits: 2, grouping: false }
}

// whether a tag gets the Intl notation (a registry language other than en and de) or a pinned style
export function usesIntlMoney(locale: unknown): boolean {
    return isKnownLocale(locale) && !isBaseLocale(locale)
}

const intlCache = new Map<string, Intl.NumberFormat>()

function intlFormatter(locale: string, style: MoneyStyle, currency: MoneyCurrency, digits: number): Intl.NumberFormat {
    const key = `${locale}|${style}|${currency}|${digits}`
    const cached = intlCache.get(key)
    if (cached) return cached
    const formatter = new Intl.NumberFormat(numberTag(locale), {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        useGrouping: INTL_STYLE[style].grouping
    })
    intlCache.set(key, formatter)
    return formatter
}

// An amount in euros (a number of euros, not cents) as the task's style
// writes it in this language
export function formatMoney(amount: number, options: MoneyFormatOptions): string {
    const { locale, style } = options
    const currency = options.currency ?? "EUR"
    if (usesIntlMoney(locale)) {
        const intl = INTL_STYLE[style]
        const digits = intl.zeroWhole && amount === 0 ? 0 : intl.digits
        return intlFormatter(locale, style, currency, digits).format(amount)
    }
    return PINNED_MONEY_STYLES[style][locale === "de" ? "de" : "en"](amount)
}

// --- reading a typed amount -------------------------------------------------------

export type MoneyParseResult =
    | { kind: "ok"; cents: number }
    | { kind: "empty" }
    | { kind: "outOfRange" }
    | { kind: "format" }

export interface MoneyParseOptions {
    // the largest amount accepted, in cents (inclusive)
    maxCents: number
}

// What a price field accepts (endowment_hypothetical's rule of v0.21, for
// every language): a whole number of euros or one with one or two decimals
// after a comma or a point, with an optional euro sign or "EUR"/"euro" before
// or after it and spaces around it; a trailing ",-" (German "5,-") means whole
// euros; a comma or a point without whole euros before it (",50", ".5")
// means 0 euros and the cents. A negative number or one above the maximum is
// out of range. Anything else cannot be read: thousands separators ("1.000",
// "1 000"), more than two decimals, letters, several separators, a separator
// without a digit after it. Nothing is rounded, capped or guessed; the amount
// comes back in whole cents.
//
// A further registry language (not en or de) also accepts its own spelling:
// the plural "euros", and a space, no-break space or narrow no-break space
// between groups of three digits ("1 000,50" in French). en and de read
// exactly as in v0.21 (tests/moneyGolden.test.ts pins every case).
export function parseMoneyAmount(raw: string, locale: string, currency: MoneyCurrency, options: MoneyParseOptions): MoneyParseResult {
    void currency
    const further = usesIntlMoney(locale)
    // every kind of space (no-break spaces from some keyboards) counts as a space
    let text = toHalfWidth(raw).replace(/[\s\u00a0\u202f]+/g, " ").trim()
    if (text === "") return { kind: "empty" }
    // the currency before or after the number
    const symbol = further ? /^(€|euros|euro|eur)\s*/i : /^(€|euro|eur)\s*/i
    const trailing = further ? /\s*(€|euros|euro|eur)$/i : /\s*(€|euro|eur)$/i
    text = text.replace(symbol, "").replace(trailing, "").trim()
    if (text === "") return { kind: "format" }
    // a further language's group separator between groups of three digits
    if (further) text = text.replace(/^(\d{1,3})((?: \d{3})+)(?=$|[.,])/, (_, head: string, groups: string) => `${head}${groups.replace(/ /g, "")}`)
    // whole euros written as "5,-" or "5.–"
    text = text.replace(/^(\d+)[.,][-\u2013]$/, "$1")
    const negative = /^[-\u2212\u2013]\s*(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)
    if (negative) return { kind: "outOfRange" }
    const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text) ?? /^()[.,](\d{1,2})$/.exec(text)
    if (!match) return { kind: "format" }
    const whole = match[1] === "" ? "0" : match[1].replace(/^0+(?=\d)/, "")
    // more than seven digits of whole euros are out of range in any case
    if (whole.length > 7) return { kind: "outOfRange" }
    const fraction = (match[2] ?? "").padEnd(2, "0")
    const cents = Number(whole) * 100 + Number(fraction)
    if (!Number.isFinite(cents) || cents < 0 || cents > options.maxCents) return { kind: "outOfRange" }
    return { kind: "ok", cents }
}
