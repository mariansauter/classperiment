// Endowment effect, hypothetical valuations (endowment_hypothetical): the
// parser of the price field, the records, the summary and the rehearsal
// reconciler. Every student imagines one role, assigned by the server in
// random blocks of two (selling: the lowest price to give the notebook up,
// WTA; buying: the highest price to pay for it, WTP), answers one role
// question (two attempts), gives exactly one price answer and an optional
// awareness answer. Material: endowmentHypotheticalMaterials.ts; timing and
// version: taskMetadata.ts (ENDOWMENT_TIMING).

import {
    ENDOWMENT_MAX_CENTS,
    isEndowmentAwareness,
    isEndowmentResponseType,
    isEndowmentRole,
    type EndowmentAwareness,
    type EndowmentLanguage,
    type EndowmentResponseType,
    type EndowmentRole
} from "./endowmentHypotheticalMaterials"
import { parseMoneyAmount } from "../locale/money"

// --- the price field ----------------------------------------------------

export type EuroParseResult =
    | { kind: "ok"; cents: number }
    | { kind: "empty" }
    | { kind: "outOfRange" }
    | { kind: "format" }

// What the price field accepts: a whole number of euros or one with one or
// two decimals after a comma or a point (0 to 1000 inclusive), with an
// optional euro sign or "EUR" before or after it and spaces around it; a
// trailing ",-" (German "5,-") means whole euros; a comma or a point
// without whole euros before it (",50", ".5") means 0 euros and the cents.
// A negative number or one above 1000 is out of range (the specification's
// message). Anything else cannot be read: thousands separators ("1.000",
// "1 000"), more than two decimals ("12,345"), letters, several separators,
// a separator without any digit after it ("12,", ","). Nothing is rounded,
// capped or guessed. The amount is returned in whole cents, so no float
// drift reaches the summary. The rule lives in money.ts (parseMoneyAmount),
// the same for en and de; a further language (fr, es, ...) also reads
// its own spelling there.
export function parseEuroAmount(raw: string, locale = "en"): EuroParseResult {
    return parseMoneyAmount(raw, locale, "EUR", { maxCents: ENDOWMENT_MAX_CENTS })
}

// --- records ------------------------------------------------------------

// the role page (the object and the role text), once per run
export interface EndowmentRoleRecord {
    kind: "role"
    role: EndowmentRole
    // from the role page appearing to "Continue"
    ms: number
    language: EndowmentLanguage
    materialVersion: string
    // the device ran this task in this session run before (repeatMarker.ts)
    repeat: boolean
    timestampIso: string
}

// the role question, once per run: one or two answers
export interface EndowmentCheckRecord {
    kind: "check"
    firstAnswer: EndowmentRole
    secondAnswer: EndowmentRole | null
    attempts: 1 | 2
    passed: boolean
    // from the question's first appearance to the last answer
    ms: number
    timestampIso: string
}

// the one price answer (only after a passed role question)
export interface EndowmentPriceRecord {
    kind: "price"
    responseType: EndowmentResponseType
    // whole cents for a stated amount, 0 for "would not buy it", else null
    priceCents: number | null
    // rejected entries before the answer: out of range / unreadable
    invalidOutOfRange: number
    invalidFormat: number
    // from the price page appearing to the confirmed answer
    ms: number
    timestampIso: string
}

// the optional awareness answer (only after the price)
export interface EndowmentAwareRecord {
    kind: "aware"
    answer: EndowmentAwareness
    ms: number
    timestampIso: string
}

export type EndowmentRecord = EndowmentRoleRecord | EndowmentCheckRecord | EndowmentPriceRecord | EndowmentAwareRecord

// --- the summary ----------------------------------------------------------

export interface EndowmentSummary {
    // the imagined role (the server's assignment; the factor key of the design)
    role: EndowmentRole | null
    // whether the role question was answered matching the role (one of two attempts)
    comprehensionPassed: boolean | null
    comprehensionAttempts: number | null
    comprehensionFirstAnswer: EndowmentRole | null
    comprehensionSecondAnswer: EndowmentRole | null
    // the price answer; null after a failed role question
    responseType: EndowmentResponseType | null
    // the price in euros with two decimals: the stated amount, 0 for "would
    // not buy it", null for every other answer type (never 1000 or 0 in
    // place of a missing number)
    priceEur: number | null
    priceCents: number | null
    // 100 with a price in euros (amount or "would not buy it"), else 0; the
    // headline of one person (never pooled over the roles in a session)
    pricedPct: number
    // rejected entries of the price field
    invalidEntries: number
    invalidOutOfRange: number
    invalidFormat: number
    // the optional awareness answer; null when it was not asked
    hypotheticalAware: EndowmentAwareness | null
    // times in ms
    rolePageMs: number | null
    comprehensionMs: number | null
    priceMs: number | null
    awareMs: number | null
    totalMs: number | null
    language: EndowmentLanguage | null
    materialVersion: string | null
    // a later run of the device in the same session run: kept apart by the
    // server, in no class figure (the first participation counts)
    repeat: boolean
    qualityExclude: boolean
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

function lastOf<K extends EndowmentRecord["kind"]>(records: readonly EndowmentRecord[], kind: K): Extract<EndowmentRecord, { kind: K }> | null {
    for (let index = records.length - 1; index >= 0; index--) {
        const record = records[index]
        if (record && record.kind === kind) return record as Extract<EndowmentRecord, { kind: K }>
    }
    return null
}

const finiteMs = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.round(value) : null)

// the price in euros of an answer: cents / 100 for an amount, 0 for "would
// not buy it" in the buying role, null for everything else
export function endowmentPriceCents(role: EndowmentRole | null, responseType: EndowmentResponseType | null, cents: number | null): number | null {
    if (responseType === "amount") {
        return typeof cents === "number" && Number.isInteger(cents) && cents >= 0 && cents <= ENDOWMENT_MAX_CENTS ? cents : null
    }
    if (responseType === "wouldNotBuy" && role === "buy") return 0
    return null
}

// whether an answer type exists in a role
export function isResponseTypeOfRole(role: EndowmentRole, responseType: EndowmentResponseType): boolean {
    if (responseType === "neverSell") return role === "sell"
    if (responseType === "wouldNotBuy") return role === "buy"
    return true
}

export function computeEndowmentSummary(records: readonly EndowmentRecord[]): EndowmentSummary {
    const roleRecord = lastOf(records, "role")
    const check = lastOf(records, "check")
    const role = roleRecord && isEndowmentRole(roleRecord.role) ? roleRecord.role : null
    const passed = check ? check.passed === true : null
    // a price only after a passed role question
    const price = passed === true ? lastOf(records, "price") : null
    const aware = price ? lastOf(records, "aware") : null
    const responseType = price && isEndowmentResponseType(price.responseType) && (role === null || isResponseTypeOfRole(role, price.responseType)) ? price.responseType : null
    const cents = endowmentPriceCents(role, responseType, price?.priceCents ?? null)
    // an amount without a readable number is no answer
    const type = responseType === "amount" && cents === null ? null : responseType
    const invalidOutOfRange = price ? Math.max(0, Math.round(price.invalidOutOfRange || 0)) : 0
    const invalidFormat = price ? Math.max(0, Math.round(price.invalidFormat || 0)) : 0
    const times = [finiteMs(roleRecord?.ms), finiteMs(check?.ms), finiteMs(price?.ms), finiteMs(aware?.ms)]
    const repeat = roleRecord?.repeat === true
    return {
        role,
        comprehensionPassed: passed,
        comprehensionAttempts: check ? (check.attempts === 2 ? 2 : 1) : null,
        comprehensionFirstAnswer: check && isEndowmentRole(check.firstAnswer) ? check.firstAnswer : null,
        comprehensionSecondAnswer: check && isEndowmentRole(check.secondAnswer) ? check.secondAnswer : null,
        responseType: type,
        priceEur: cents === null ? null : cents / 100,
        priceCents: cents,
        pricedPct: cents === null ? 0 : 100,
        invalidEntries: invalidOutOfRange + invalidFormat,
        invalidOutOfRange,
        invalidFormat,
        hypotheticalAware: aware && isEndowmentAwareness(aware.answer) ? aware.answer : null,
        rolePageMs: times[0],
        comprehensionMs: times[1],
        priceMs: times[2],
        awareMs: times[3],
        totalMs: times.some((value) => value !== null) ? times.reduce<number>((sum, value) => sum + (value ?? 0), 0) : null,
        language: roleRecord?.language === "de" || roleRecord?.language === "en" ? roleRecord.language : null,
        materialVersion: typeof roleRecord?.materialVersion === "string" ? roleRecord.materialVersion : null,
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// --- the class figures -------------------------------------------------------

// the value of the group comparison: the price in euros of a person who
// passed the role question and stated an amount (0 to 1000) or "would not
// buy it" (0 euros); null for every other answer, which is counted in the
// table instead (never replaced by 0, 1000 or an invented price). The
// group is the server's assignment, never the summary's own role field;
// computeEndowmentSummary already keeps an answer type to its role.
export function endowmentComparablePrice(summary: Record<string, unknown>): number | null {
    if (summary.comprehensionPassed !== true) return null
    const type = isEndowmentResponseType(summary.responseType) ? summary.responseType : null
    if (type !== "amount" && type !== "wouldNotBuy") return null
    const price = summary.priceEur
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > ENDOWMENT_MAX_CENTS / 100) return null
    return type === "wouldNotBuy" ? 0 : price
}

// whether a summary has the answer type (the table's rows)
export function hasEndowmentResponse(summary: Record<string, unknown>, responseType: EndowmentResponseType): boolean {
    return summary.comprehensionPassed === true && summary.responseType === responseType
}

// --- rehearsal --------------------------------------------------------------

// A synthetic student in the assigned role (applied to the variant before
// this runs): about 4 % miss the role question twice; the others give a
// price around a few euros, higher in the selling role (WTA around 8 euros,
// WTP around 4, log-normal, some at 0), with the additional answers in
// plausible shares, so that a rehearsal class shows them (selling: about 7 %
// above 1000 and 8 % "not for any amount", buying: about 8 % "would not buy
// it" and 3 % above 1000; about 6 % decline in both); the awareness answer
// mostly yes. The language and the material version follow the seed.
export function reconcileSimulatedEndowmentSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const role: EndowmentRole = isEndowmentRole(variant.role) ? variant.role : isEndowmentRole(seed.role) ? seed.role : (random() < 0.5 ? "sell" : "buy")
    const language: EndowmentLanguage = seed.language === "en" ? "en" : "de"
    const out: Record<string, unknown> = {
        ...variant,
        role,
        language,
        materialVersion: typeof seed.materialVersion === "string" ? seed.materialVersion : `endowment-notebook-${language}-1`,
        invalidOutOfRange: 0,
        invalidFormat: 0,
        invalidEntries: 0,
        repeat: false,
        qualityExclude: false,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
    const rolePageMs = Math.round(12_000 + random() * 20_000)
    const comprehensionMs = Math.round(4_000 + random() * 8_000)
    out.rolePageMs = rolePageMs
    out.comprehensionMs = comprehensionMs
    const draw = random()
    if (draw < 0.04) {
        const wrong: EndowmentRole = role === "sell" ? "buy" : "sell"
        Object.assign(out, {
            comprehensionPassed: false,
            comprehensionAttempts: 2,
            comprehensionFirstAnswer: wrong,
            comprehensionSecondAnswer: wrong,
            responseType: null,
            priceEur: null,
            priceCents: null,
            pricedPct: 0,
            hypotheticalAware: null,
            priceMs: null,
            awareMs: null,
            totalMs: rolePageMs + comprehensionMs
        })
        return out
    }
    const retried = draw < 0.11
    Object.assign(out, {
        comprehensionPassed: true,
        comprehensionAttempts: retried ? 2 : 1,
        comprehensionFirstAnswer: retried ? (role === "sell" ? "buy" : "sell") : role,
        comprehensionSecondAnswer: retried ? role : null
    })
    const answer = random()
    let responseType: EndowmentResponseType = "amount"
    if (role === "sell") {
        if (answer < 0.07) responseType = "above1000"
        else if (answer < 0.15) responseType = "neverSell"
        else if (answer < 0.21) responseType = "declined"
    } else {
        if (answer < 0.08) responseType = "wouldNotBuy"
        else if (answer < 0.11) responseType = "above1000"
        else if (answer < 0.17) responseType = "declined"
    }
    let cents: number | null = null
    if (responseType === "amount") {
        if (random() < 0.05) {
            cents = 0
        } else {
            const centre = role === "sell" ? 8 : 4
            // a log-normal price around the centre, in whole 50-cent steps
            const noise = Math.exp((random() + random() + random() - 1.5) * 0.9)
            cents = Math.min(ENDOWMENT_MAX_CENTS, Math.max(50, Math.round((centre * noise * 100) / 50) * 50))
        }
    } else if (responseType === "wouldNotBuy") {
        cents = 0
    }
    if (random() < 0.08) {
        out.invalidOutOfRange = 1
        out.invalidEntries = 1
    }
    const awareDraw = random()
    const priceMs = Math.round(8_000 + random() * 25_000)
    const awareMs = Math.round(2_000 + random() * 5_000)
    Object.assign(out, {
        responseType,
        priceCents: cents,
        priceEur: cents === null ? null : cents / 100,
        pricedPct: cents === null ? 0 : 100,
        hypotheticalAware: awareDraw < 0.85 ? "yes" : awareDraw < 0.93 ? "no" : "noAnswer",
        priceMs,
        awareMs,
        totalMs: rolePageMs + comprehensionMs + priceMs + awareMs
    })
    return out
}
