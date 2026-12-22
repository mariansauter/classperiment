// Representativeness (representativeness): the records, the summary and the
// rehearsal reconciler. Two conjunction cases (the single event, the
// conjunction or "equally probable"; only the conjunction over the single
// event counts as a violation) and two base-rate cases (a probability in
// percent for a profession, with the share in the file as the condition
// the server assigns: 30 or 70 of 100). Material: representativenessMaterials.ts.

import { clamp } from "./taskMath"
import {
    BASE_RATES,
    BASE_RATE_CASES,
    CONJUNCTION_CASES,
    isBaseRateGroup,
    isRepresentativenessItemOrder,
    isStatementOrder,
    type BaseRateCaseId,
    type BaseRateGroup,
    type ConjunctionAnswer,
    type ConjunctionCaseId,
    type RepresentativenessCaseId,
    type RepresentativenessItemOrder,
    type StatementOrder
} from "./representativenessMaterials"

export interface ConjunctionRecord {
    kind: "conjunction"
    item: ConjunctionCaseId
    // 1 to 4, the case's place in the student's order
    position: number
    // which statement came first on the page
    statementOrder: StatementOrder
    // the answer, null when skipped
    answer: ConjunctionAnswer | null
    rtMs: number
    language: "en" | "de"
    materialVersion: string
    timestampIso: string
}

export interface BaseRateRecord {
    kind: "baseRate"
    item: BaseRateCaseId
    position: number
    baseRateGroup: BaseRateGroup
    // the share of target professionals in the file, 30 or 70
    baseRate: number
    // the confirmed probability in percent, null when skipped
    percent: number | null
    rtMs: number
    language: "en" | "de"
    materialVersion: string
    timestampIso: string
}

export type RepresentativenessRecord = ConjunctionRecord | BaseRateRecord

export interface RepresentativenessSummary {
    baseRateGroup: BaseRateGroup | null
    itemOrder: RepresentativenessItemOrder | null
    k1Order: StatementOrder | null
    k2Order: StatementOrder | null
    // "E", "K", "equal", "skipped", or null when not reached
    k1Answer: string | null
    k2Answer: string | null
    // 100 when the conjunction was chosen over the single event, 0 for the
    // other two answers, null when skipped or not reached
    k1ViolationPct: number | null
    k2ViolationPct: number | null
    // 100 when "equally probable" was chosen
    k1EqualPct: number | null
    k2EqualPct: number | null
    // the probabilities in percent, null when skipped or not reached
    b1Percent: number | null
    b2Percent: number | null
    // the shares given (30 or 70), for the class CSV
    b1BaseRate: number | null
    b2BaseRate: number | null
    // the absolute deviation from the given share, in percentage points
    b1DeviationPts: number | null
    b2DeviationPts: number | null
    // cases with a valid answer, 0 to 4, and cases with a record (answered or
    // skipped; the run is sent after the fourth case, so 4 in every sent run)
    validCount: number
    openedCount: number
    totalMs: number | null
    language: "en" | "de" | null
    materialVersion: string | null
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

function conjunctionOf(records: readonly RepresentativenessRecord[], item: ConjunctionCaseId): ConjunctionRecord | null {
    return records.find((record): record is ConjunctionRecord => record && record.kind === "conjunction" && record.item === item) ?? null
}

function baseRateOf(records: readonly RepresentativenessRecord[], item: BaseRateCaseId): BaseRateRecord | null {
    return records.find((record): record is BaseRateRecord => record && record.kind === "baseRate" && record.item === item) ?? null
}

export function computeRepresentativenessSummary(records: readonly RepresentativenessRecord[]): RepresentativenessSummary {
    const opened = records.filter((record) => record && (record.kind === "conjunction" || record.kind === "baseRate"))
    const ordered = [...opened].sort((a, b) => a.position - b.position)
    const order = ordered.length === 4 ? ordered.map((record) => record.item).join("") : null
    const k1 = conjunctionOf(records, "K1")
    const k2 = conjunctionOf(records, "K2")
    const b1 = baseRateOf(records, "B1")
    const b2 = baseRateOf(records, "B2")
    const answer = (record: ConjunctionRecord | null) => (record ? (record.answer ?? "skipped") : null)
    const violation = (record: ConjunctionRecord | null) => (record?.answer ? (record.answer === "K" ? 100 : 0) : null)
    const equal = (record: ConjunctionRecord | null) => (record?.answer ? (record.answer === "equal" ? 100 : 0) : null)
    const percent = (record: BaseRateRecord | null) => (record && typeof record.percent === "number" && Number.isFinite(record.percent) ? record.percent : null)
    const deviation = (record: BaseRateRecord | null) => {
        const value = percent(record)
        return record && value !== null ? Math.abs(value - record.baseRate) : null
    }
    const group = b1?.baseRateGroup ?? b2?.baseRateGroup ?? null
    const first = ordered[0] ?? null
    return {
        baseRateGroup: group,
        itemOrder: isRepresentativenessItemOrder(order) ? order : null,
        k1Order: k1?.statementOrder ?? null,
        k2Order: k2?.statementOrder ?? null,
        k1Answer: answer(k1),
        k2Answer: answer(k2),
        k1ViolationPct: violation(k1),
        k2ViolationPct: violation(k2),
        k1EqualPct: equal(k1),
        k2EqualPct: equal(k2),
        b1Percent: percent(b1),
        b2Percent: percent(b2),
        b1BaseRate: b1?.baseRate ?? null,
        b2BaseRate: b2?.baseRate ?? null,
        b1DeviationPts: deviation(b1),
        b2DeviationPts: deviation(b2),
        validCount: [k1?.answer ?? null, k2?.answer ?? null, percent(b1), percent(b2)].filter((value) => value !== null).length,
        openedCount: opened.length,
        totalMs: opened.length > 0 ? Math.round(opened.reduce((sum, record) => sum + record.rtMs, 0)) : null,
        language: first?.language ?? null,
        materialVersion: first?.materialVersion ?? null,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// Rehearsal: a synthetic student answers afresh in the assigned base-rate
// group (applied to the variant before this runs): a share of conjunction
// choices, probabilities that follow the given share only partly (pulled
// towards the matching description), a few skips.
export function reconcileSimulatedRepresentativenessSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const group: BaseRateGroup = isBaseRateGroup(variant.baseRateGroup) ? variant.baseRateGroup : isBaseRateGroup(seed.baseRateGroup) ? seed.baseRateGroup : "low"
    const itemOrder = isRepresentativenessItemOrder(variant.itemOrder) ? variant.itemOrder : isRepresentativenessItemOrder(seed.itemOrder) ? seed.itemOrder : "K1K2B1B2"
    const out: Record<string, unknown> = { ...variant, baseRateGroup: group, itemOrder }
    let valid = 0
    for (const item of CONJUNCTION_CASES) {
        const orderKey = `${item.toLowerCase()}Order`
        out[orderKey] = isStatementOrder(variant[orderKey]) ? variant[orderKey] : (random() < 0.5 ? "EK" : "KE")
        const draw = random()
        const answer: ConjunctionAnswer | "skipped" = draw < 0.05 ? "skipped" : draw < 0.45 ? "K" : draw < 0.8 ? "E" : "equal"
        out[`${item.toLowerCase()}Answer`] = answer
        out[`${item.toLowerCase()}ViolationPct`] = answer === "skipped" ? null : answer === "K" ? 100 : 0
        out[`${item.toLowerCase()}EqualPct`] = answer === "skipped" ? null : answer === "equal" ? 100 : 0
        if (answer !== "skipped") valid += 1
    }
    for (const item of BASE_RATE_CASES) {
        const key = item.toLowerCase()
        const baseRate = BASE_RATES[group]
        out[`${key}BaseRate`] = baseRate
        if (random() < 0.05) {
            out[`${key}Percent`] = null
            out[`${key}DeviationPts`] = null
            continue
        }
        // halfway between the given share and the description's pull (towards 75)
        const percent = Math.round(clamp(baseRate * 0.55 + 75 * 0.45 + (random() + random() - 1) * 25, 0, 100))
        out[`${key}Percent`] = percent
        out[`${key}DeviationPts`] = Math.abs(percent - baseRate)
        valid += 1
    }
    out.validCount = valid
    out.openedCount = 4
    out.totalMs = Math.round(90_000 + random() * 90_000)
    out.suspectCount = 0
    out.timeoutRate = 0
    out.timeoutWarning = false
    out.suspectWarning = false
    return out
}

export type { RepresentativenessCaseId }
