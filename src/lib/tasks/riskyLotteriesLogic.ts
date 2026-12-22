// Decisions about money (risky_lotteries, v0.20.1): the order of the 14
// decisions, the records, the per-person summary, the class readers of the
// presenter and the rehearsal reconciler. Pure (no React, no DOM), so the
// tests and the simulation reach it.
//
// The order: one seed per run (taskSequence.ts seededRandom, arrangeSequence)
// arranges the 14 decisions so that at most 3 of one domain follow each other
// (the controls count to their domain), a pair and its mirror (g3 and l3)
// stand at least 3 positions apart, no control stands on positions 1-3 and
// the two controls never stand side by side. The same seed gives the same
// order on every device; `seed` and `order` are stored.
//
// The scoring reads the content of a choice (the lottery or the sure amount),
// never its place: the runner maps the card to its offer once, by the
// person's sureSide. The headline and every class figure read the shares from
// the counts (taskMetadata.ts rlGainShareFromCounts / rlLossShareFromCounts /
// rlDiffFromCounts), never the one-decimal fields of the summary.

import { RL_MATERIAL_VERSIONS, RL_PRIOR_ANSWERS, RL_STRUCTURE, RL_SURE_SIDES, RL_TIMING, rlDiffFromCounts, rlGainShareFromCounts, rlLossShareFromCounts, rlQualifies } from "./taskMetadata"
import { arrangeSequence, drawSeed, isSeed, seededRandom, type SequenceConstraints } from "./taskSequence"
import {
    RL_GAIN_ITEMS,
    RL_ITEM_IDS,
    RL_ITEMS,
    RL_LOSS_ITEMS,
    RL_COMPREHENSION_VALUES,
    isRlItemId,
    rlItem,
    rlMirrorOf,
    type RlComprehensionValue,
    type RlDomain,
    type RlItem,
    type RlItemId,
    type RlLanguage,
    type RlPriorAnswer,
    type RlProbability,
    type RlTendency
} from "./riskyLotteriesMaterials"

export { rlDiffFromCounts, rlGainShareFromCounts, rlLossShareFromCounts, rlQualifies }

export type RlSureSide = (typeof RL_SURE_SIDES)[number]
// the content of a saved decision
export type RlAnswer = "lottery" | "sure" | "skipped"
// the three answers of a decision page by place: the first (left) card, the
// second (right) card, "Skip this decision"
export type RlChoice = "first" | "second" | "skip"
export type RlComprehensionOutcome = "passed" | "failed" | "skipped"
// one character per decision in the summary's choice strings
export type RlChoiceCode = "R" | "S" | "-" | "."

export function isRlSureSide(value: unknown): value is RlSureSide {
    return typeof value === "string" && (RL_SURE_SIDES as readonly string[]).includes(value)
}

// the server's level, or a draw where there is none (/try draws before the
// runner mounts; this only covers a page from before the design)
export function rlSureSideFrom(assignment: Record<string, string> | null | undefined, random: () => number = Math.random): RlSureSide {
    const level = assignment?.sureSide
    if (isRlSureSide(level)) return level
    return random() < 0.5 ? "left" : "right"
}

// the offer behind a card: the sure card is the first one for "left"
export function rlAnswerOf(choice: RlChoice, sureSide: RlSureSide): RlAnswer {
    if (choice === "skip") return "skipped"
    const sureFirst = sureSide === "left"
    return (choice === "first") === sureFirst ? "sure" : "lottery"
}

// the offers in card order (first = left)
export function rlOffersInCardOrder(sureSide: RlSureSide): readonly ["sure", "lottery"] | readonly ["lottery", "sure"] {
    return sureSide === "left" ? (["sure", "lottery"] as const) : (["lottery", "sure"] as const)
}

// --- the order --------------------------------------------------------------------

const ORDER_CONSTRAINTS: SequenceConstraints<RlItem> = {
    runs: [{ value: (item) => item.domain, maxRun: RL_STRUCTURE.MAX_DOMAIN_RUN }],
    // positions are 0-based here: no control before the 4th decision
    allowedAt: (item, position) => !item.check || position + 1 >= RL_STRUCTURE.FIRST_CONTROL_POSITION,
    accept: (placed, candidate) => {
        const last = placed[placed.length - 1]
        if (candidate.check && last?.check) return false
        const mirror = rlMirrorOf(candidate.id)
        if (mirror === null) return true
        const at = placed.findIndex((item) => item.id === mirror)
        return at < 0 || placed.length - at >= RL_STRUCTURE.MIRROR_DISTANCE
    }
}

export function rlOrderFromSeed(seed: number): RlItemId[] {
    return arrangeSequence(RL_ITEMS, ORDER_CONSTRAINTS, seededRandom(seed)).map((item) => item.id)
}

// does an order keep every rule (the tests and the stored order)?
export function rlOrderProblems(order: readonly RlItemId[]): string[] {
    const problems: string[] = []
    if (order.length !== RL_ITEM_IDS.length || new Set(order).size !== order.length || !order.every(isRlItemId)) {
        return ["not a permutation of the 14 decisions"]
    }
    let run = 0
    order.forEach((id, index) => {
        const item = rlItem(id)
        run = index > 0 && rlItem(order[index - 1]).domain === item.domain ? run + 1 : 1
        if (run > RL_STRUCTURE.MAX_DOMAIN_RUN) problems.push(`more than ${RL_STRUCTURE.MAX_DOMAIN_RUN} of one domain in a row at ${index + 1}`)
        if (item.check && index + 1 < RL_STRUCTURE.FIRST_CONTROL_POSITION) problems.push(`control ${id} at ${index + 1}`)
        if (item.check && index > 0 && rlItem(order[index - 1]).check) problems.push(`controls side by side at ${index}`)
        const mirror = rlMirrorOf(id)
        if (mirror !== null) {
            const distance = Math.abs(order.indexOf(mirror) - index)
            if (distance < RL_STRUCTURE.MIRROR_DISTANCE) problems.push(`${id} and ${mirror} only ${distance} apart`)
        }
    })
    return problems
}

// a stored order ("g3,l1,…"), or null when it is not a permutation of the 14 decisions
export function rlParseOrder(value: unknown): RlItemId[] | null {
    if (typeof value !== "string") return null
    const ids = value.split(",")
    if (ids.length !== RL_ITEM_IDS.length || !ids.every(isRlItemId) || new Set(ids).size !== ids.length) return null
    return ids as RlItemId[]
}

// --- records ------------------------------------------------------------------------

export interface RlComprehensionRecord {
    kind: "comprehension"
    // not a scored trial: the result page's trial count and the per-trial
    // quality rates count the decisions only (trialCount.ts)
    isPractice: true
    firstAnswer: RlComprehensionValue | "skipped"
    secondAnswer: RlComprehensionValue | "skipped" | null
    attempts: 1 | 2
    outcome: RlComprehensionOutcome
    // from the question's first appearance to the last answer
    ms: number
    timestampIso: string
}

export interface RlDecisionRecord {
    kind: "decision"
    // the page: 1-14
    index: number
    item: RlItemId
    domain: RlDomain
    check: boolean
    sureSide: RlSureSide
    answer: RlAnswer
    // from the cards' first painted frame to "Save decision"
    rtMs: number
    timestampIso: string
}

export interface RlPriorRecord {
    kind: "prior"
    // not a scored trial either (the final question)
    isPractice: true
    answer: RlPriorAnswer
    // from the question's first painted frame to "Save answer"
    ms: number
    timestampIso: string
}

export interface RlEndRecord {
    kind: "end"
    seed: number
    // the run's order of the 14 decisions ("g3,l1,…")
    order: string
    language: RlLanguage
    materialVersion: string
    sureSide: RlSureSide
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
    // "End task" confirmed
    aborted: boolean
    abortPhase: "decisions" | null
    // from the first decision page to the last saved decision (or the end), without the final question
    durationSec: number | null
    timestampIso: string
}

export type RlRecord = RlComprehensionRecord | RlDecisionRecord | RlPriorRecord | RlEndRecord

// --- summary ------------------------------------------------------------------------

// exactly the specification's 47 keys
export interface RlSummary {
    language: RlLanguage | null
    materialVersion: string | null
    seed: number | null
    sureSide: RlSureSide | null
    order: string | null
    // g1…g6 / l1…l6: R lottery, S sure, - skipped, . not reached
    gainChoices: string
    lossChoices: string
    checkGain: RlChoiceCode
    checkLoss: RlChoiceCode
    // whole ms per page in the order shown, comma-separated, empty where not
    // reached; null when no decision page was shown
    decisionMs: string | null
    gainValid: number
    lossValid: number
    gainRisky: number
    lossRisky: number
    // one decimal; null below 4 valid decisions in the domain
    gainRiskyPct: number | null
    lossRiskyPct: number | null
    // losses minus gains in points (one decimal); null without both shares
    reflectionDiff: number | null
    gainTendency: RlTendency | null
    lossTendency: RlTendency | null
    // 100: sure more often for gains and the lottery more often for losses
    fullReflection: number | null
    gain50Pct: number | null
    gain75Pct: number | null
    gain90Pct: number | null
    loss50Pct: number | null
    loss75Pct: number | null
    loss90Pct: number | null
    // controls with the better offer (kg lottery, kl sure) and with the other one; a skip counts in neither
    checksPassed: number
    checksFailed: number
    comprehension: RlComprehensionOutcome | null
    comprehensionAttempts: number | null
    skippedDecisions: number
    fastDecisions: number
    complete: boolean
    skipped: boolean
    endedEarly: boolean
    aborted: boolean
    abortPhase: "decisions" | null
    evaluable: boolean
    repeat: boolean
    qualityExclude: boolean
    medianDecisionMs: number | null
    durationSec: number | null
    priorKnowledge: RlPriorAnswer | null
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

// the summary keys in the specification's order (the tests)
export const RL_SUMMARY_KEYS: readonly (keyof RlSummary)[] = [
    "language", "materialVersion", "seed", "sureSide", "order", "gainChoices", "lossChoices", "checkGain", "checkLoss", "decisionMs",
    "gainValid", "lossValid", "gainRisky", "lossRisky", "gainRiskyPct", "lossRiskyPct", "reflectionDiff", "gainTendency", "lossTendency",
    "fullReflection", "gain50Pct", "gain75Pct", "gain90Pct", "loss50Pct", "loss75Pct", "loss90Pct", "checksPassed", "checksFailed",
    "comprehension", "comprehensionAttempts", "skippedDecisions", "fastDecisions", "complete", "skipped", "endedEarly", "aborted",
    "abortPhase", "evaluable", "repeat", "qualityExclude", "medianDecisionMs", "durationSec", "priorKnowledge", "suspectCount",
    "timeoutRate", "timeoutWarning", "suspectWarning"
]

// a decision's time is capped (a page left open for hours stays 7 digits)
const MAX_DECISION_MS = 9_999_999

const round1 = (value: number) => Math.round(value * 10) / 10

function median(values: readonly number[]): number | null {
    if (values.length === 0) return null
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

function codeOf(answer: RlAnswer): RlChoiceCode {
    return answer === "lottery" ? "R" : answer === "sure" ? "S" : "-"
}

// sure more often (< 50 %), equally often (= 50 %), the lottery more often
// (> 50 %); null below 4 valid decisions
export function rlTendencyOf(risky: number, valid: number): RlTendency | null {
    if (valid < RL_STRUCTURE.MIN_VALID_PER_DOMAIN) return null
    if (2 * risky < valid) return "sure"
    if (2 * risky === valid) return "even"
    return "lottery"
}

// the share of lottery choices among the valid decisions of these items (0, 50, 100), null without one
function probabilityShare(codes: readonly RlChoiceCode[]): number | null {
    const valid = codes.filter((code) => code === "R" || code === "S")
    if (valid.length === 0) return null
    return (100 * valid.filter((code) => code === "R").length) / valid.length
}

const isNonNegative = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0

export function computeRiskyLotteriesSummary(records: readonly RlRecord[]): RlSummary {
    const list = (records ?? []).filter((record): record is RlRecord => Boolean(record) && typeof record === "object")
    const comprehension = list.find((record): record is RlComprehensionRecord => record.kind === "comprehension")
    const end = list.find((record): record is RlEndRecord => record.kind === "end")
    const prior = list.find((record): record is RlPriorRecord => record.kind === "prior" && (RL_PRIOR_ANSWERS as readonly string[]).includes(record.answer))
    const passed = comprehension?.outcome === "passed"
    // the first saved answer of each decision counts (there is no going back)
    const byItem = new Map<RlItemId, RlDecisionRecord>()
    if (passed) {
        for (const record of list) {
            if (record.kind !== "decision" || !isRlItemId(record.item) || byItem.has(record.item)) continue
            if (record.answer !== "lottery" && record.answer !== "sure" && record.answer !== "skipped") continue
            byItem.set(record.item, record)
        }
    }
    const code = (id: RlItemId): RlChoiceCode => {
        const record = byItem.get(id)
        return record ? codeOf(record.answer) : "."
    }
    const gainCodes = RL_GAIN_ITEMS.map(code)
    const lossCodes = RL_LOSS_ITEMS.map(code)
    const count = (codes: readonly RlChoiceCode[], target: RlChoiceCode | "valid") => codes.filter((value) => (target === "valid" ? value === "R" || value === "S" : value === target)).length
    const gainValid = count(gainCodes, "valid")
    const lossValid = count(lossCodes, "valid")
    const gainRisky = count(gainCodes, "R")
    const lossRisky = count(lossCodes, "R")
    const enough = (valid: number) => valid >= RL_STRUCTURE.MIN_VALID_PER_DOMAIN
    const gainRiskyPct = enough(gainValid) ? round1((100 * gainRisky) / gainValid) : null
    const lossRiskyPct = enough(lossValid) ? round1((100 * lossRisky) / lossValid) : null
    const counts = { gainRisky, gainValid, lossRisky, lossValid }
    const difference = enough(gainValid) && enough(lossValid) ? rlDiffFromCounts(counts) : null
    const gainTendency = rlTendencyOf(gainRisky, gainValid)
    const lossTendency = rlTendencyOf(lossRisky, lossValid)
    const checkGain = code("kg")
    const checkLoss = code("kl")
    const checksPassed = (checkGain === "R" ? 1 : 0) + (checkLoss === "S" ? 1 : 0)
    const checksFailed = (checkGain === "S" ? 1 : 0) + (checkLoss === "R" ? 1 : 0)
    const saved = [...byItem.values()]
    const allCodes = RL_ITEM_IDS.map(code)
    const repeat = end?.repeat === true
    const aborted = end?.aborted === true
    const seed = end && isSeed(end.seed) ? end.seed : null
    const order = rlParseOrder(end?.order) ?? (seed !== null ? rlOrderFromSeed(seed) : null)
    const times = saved.map((record) => (isNonNegative(record.rtMs) ? Math.min(MAX_DECISION_MS, Math.round(record.rtMs)) : null))
    const msOf = (id: RlItemId) => {
        const record = byItem.get(id)
        return record && isNonNegative(record.rtMs) ? String(Math.min(MAX_DECISION_MS, Math.round(record.rtMs))) : ""
    }
    const validTimes = times.filter((value): value is number => value !== null)
    const medianMs = median(validTimes)
    const comprehensionOutcome = comprehension && ["passed", "failed", "skipped"].includes(comprehension.outcome) ? comprehension.outcome : null
    const evaluable = passed && !repeat && !aborted && checksFailed < 2 && enough(gainValid) && enough(lossValid)
    const perProbability = (items: readonly RlItemId[], probability: RlProbability) => probabilityShare(items.filter((id) => rlItem(id).cases === probability).map(code))
    return {
        language: end?.language === "de" || end?.language === "en" ? end.language : null,
        materialVersion: typeof end?.materialVersion === "string" ? end.materialVersion : null,
        seed,
        sureSide: isRlSureSide(end?.sureSide) ? end.sureSide : null,
        order: order ? order.join(",") : null,
        gainChoices: gainCodes.join(""),
        lossChoices: lossCodes.join(""),
        checkGain,
        checkLoss,
        decisionMs: passed && order ? order.map(msOf).join(",") : null,
        gainValid,
        lossValid,
        gainRisky,
        lossRisky,
        gainRiskyPct,
        lossRiskyPct,
        reflectionDiff: difference === null ? null : round1(difference),
        gainTendency,
        lossTendency,
        fullReflection: gainTendency === null || lossTendency === null ? null : gainTendency === "sure" && lossTendency === "lottery" ? 100 : 0,
        gain50Pct: perProbability(RL_GAIN_ITEMS, 50),
        gain75Pct: perProbability(RL_GAIN_ITEMS, 75),
        gain90Pct: perProbability(RL_GAIN_ITEMS, 90),
        loss50Pct: perProbability(RL_LOSS_ITEMS, 50),
        loss75Pct: perProbability(RL_LOSS_ITEMS, 75),
        loss90Pct: perProbability(RL_LOSS_ITEMS, 90),
        checksPassed,
        checksFailed,
        comprehension: comprehensionOutcome,
        comprehensionAttempts: comprehension && (comprehension.attempts === 1 || comprehension.attempts === 2) ? comprehension.attempts : null,
        skippedDecisions: allCodes.filter((value) => value === "-").length,
        fastDecisions: validTimes.filter((value) => value < RL_TIMING.FAST_MS).length,
        complete: saved.length === RL_STRUCTURE.DECISIONS && !aborted,
        skipped: saved.length === 0,
        endedEarly: aborted && saved.length > 0,
        aborted,
        abortPhase: aborted ? "decisions" : null,
        evaluable,
        repeat,
        qualityExclude: repeat || checksFailed === 2,
        medianDecisionMs: medianMs === null ? null : Math.round(medianMs),
        durationSec: end && isNonNegative(end.durationSec) ? Math.round(end.durationSec) : null,
        priorKnowledge: passed && prior ? prior.answer : null,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// --- the class's readers (presenter, simulation, tests) --------------------------

// the headline value of a run, as distribution.getValue computes it
export function rlHeadlineValue(summary: Record<string, unknown>): number | null {
    return rlQualifies(summary) ? rlDiffFromCounts(summary) : null
}

// the levels of the 3 x 3 table: per domain the person's tendency
export const RL_TENDENCIES: readonly RlTendency[] = ["sure", "even", "lottery"]

// a row of the cross table (the gain tendency) for a person of the headline:
// 1 in the column of the loss tendency; zeros for everyone else
export function rlCrossRow(rowIndex: number, summary: Record<string, unknown>): number[] {
    const row = RL_TENDENCIES.indexOf(summary.gainTendency as RlTendency)
    const column = RL_TENDENCIES.indexOf(summary.lossTendency as RlTendency)
    const counts = rlHeadlineValue(summary) !== null && row === rowIndex && column >= 0
    return RL_TENDENCIES.map((_, index) => (counts && index === column ? 1 : 0))
}

// the persons of the headline with a positive, zero and negative difference
export function rlDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { pos: number; zero: number; neg: number } {
    let pos = 0
    let zero = 0
    let neg = 0
    for (const summary of summaries) {
        const value = rlHeadlineValue(summary)
        if (value === null) continue
        if (Math.abs(value) < 1e-9) zero += 1
        else if (value > 0) pos += 1
        else neg += 1
    }
    return { pos, zero, neg }
}

// the four control rows of the methods block divide the complete runs
// without repeats: both with the better offer, at least one skipped and none
// with the other, one with the other, both with the other
export type RlControlRow = "both" | "skipped" | "one" | "two"
export function rlControlRow(summary: Record<string, unknown>): RlControlRow | null {
    if (summary.complete !== true || summary.repeat === true) return null
    const failed = summary.checksFailed
    const passed = summary.checksPassed
    if (failed === 2) return "two"
    if (failed === 1) return "one"
    if (failed === 0) return passed === 2 ? "both" : "skipped"
    return null
}

// a person's values for the six pairs one by one: 100 lottery, 0 sure, per
// pair (p1-p6) and domain (the columns "losses" and "gains")
export function rlPairValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: string; value: number }> {
    const values: Array<{ itemId: string; columnId: string; value: number }> = []
    const read = (choices: unknown, columnId: string) => {
        if (typeof choices !== "string" || choices.length !== RL_STRUCTURE.PAIRS) return
        for (let index = 0; index < RL_STRUCTURE.PAIRS; index++) {
            const value = choices[index] === "R" ? 100 : choices[index] === "S" ? 0 : null
            if (value !== null) values.push({ itemId: `p${index + 1}`, columnId, value })
        }
    }
    read(summary.lossChoices, "losses")
    read(summary.gainChoices, "gains")
    return values
}

// the language of the runs pooled in one class (the methods warning)
export function rlLanguages(summaries: ReadonlyArray<Record<string, unknown>>): { de: number; en: number } {
    return {
        de: summaries.filter((summary) => summary.language === "de").length,
        en: summaries.filter((summary) => summary.language === "en").length
    }
}

// --- rehearsal --------------------------------------------------------------------

// the specification's simulation table (assumptions, not an expected class pattern)
export const RL_SIMULATION = {
    comprehension: { first: 0.92, second: 0.05, failed: 0.02, skipped: 0.01 },
    // per person a type with its chance of the lottery per decision (gains / losses)
    types: [
        { id: "mirror", weight: 0.45, gain: 0.2, loss: 0.75 },
        { id: "bothSure", weight: 0.25, gain: 0.2, loss: 0.3 },
        { id: "bothLottery", weight: 0.15, gain: 0.65, loss: 0.75 },
        { id: "balanced", weight: 0.15, gain: 0.5, loss: 0.5 }
    ],
    // each control: the other offer (independent)
    controlOther: 0.06,
    // each decision: "Skip this decision"
    skip: 0.01,
    // per person: "End task" after 1-13 saved decisions (uniform)
    abort: 0.01,
    // the final question of everyone who saved all 14 decisions
    prior: { yes: 0.3, no: 0.55, unsure: 0.12, skipped: 0.03 },
    decisionMs: [2500, 15000],
    questionMs: [8000, 30000],
    priorMs: [2000, 10000]
} as const

const uniform = (random: () => number, [low, high]: readonly [number, number]) => Math.round(low + (random() * (high - low)))

function pickWeighted<T>(random: () => number, entries: ReadonlyArray<readonly [T, number]>): T {
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0)
    let draw = random() * total
    for (const [value, weight] of entries) {
        draw -= weight
        if (draw < 0) return value
    }
    return entries[entries.length - 1][0]
}

// one synthetic run at the specification's rates, with its own seed and order
export function simulateRiskyLotteriesRecords(random: () => number, options: { sureSide: RlSureSide; language: RlLanguage }): RlRecord[] {
    const simulation = RL_SIMULATION
    const timestampIso = new Date().toISOString()
    const seed = drawSeed(random)
    const order = rlOrderFromSeed(seed)
    const wrong = (): RlComprehensionValue => (random() < 0.5 ? "50" : "80")
    const outcome = pickWeighted(random, [["first", simulation.comprehension.first], ["second", simulation.comprehension.second], ["failed", simulation.comprehension.failed], ["skipped", simulation.comprehension.skipped]] as const)
    const ms = uniform(random, simulation.questionMs)
    const comprehension: RlComprehensionRecord = outcome === "first"
        ? { kind: "comprehension", isPractice: true, firstAnswer: "20", secondAnswer: null, attempts: 1, outcome: "passed", ms, timestampIso }
        : outcome === "second"
            ? { kind: "comprehension", isPractice: true, firstAnswer: wrong(), secondAnswer: "20", attempts: 2, outcome: "passed", ms, timestampIso }
            : outcome === "failed"
                ? { kind: "comprehension", isPractice: true, firstAnswer: wrong(), secondAnswer: wrong(), attempts: 2, outcome: "failed", ms, timestampIso }
                : { kind: "comprehension", isPractice: true, firstAnswer: "skipped", secondAnswer: null, attempts: 1, outcome: "skipped", ms, timestampIso }
    const records: RlRecord[] = [comprehension]
    let aborted = false
    let durationMs: number | null = null
    if (comprehension.outcome === "passed") {
        const type = pickWeighted(random, simulation.types.map((entry) => [entry, entry.weight] as const))
        const stopAfter = random() < simulation.abort ? 1 + Math.min(12, Math.floor(random() * 13)) : RL_STRUCTURE.DECISIONS
        durationMs = 0
        for (let index = 0; index < stopAfter; index++) {
            const item = rlItem(order[index])
            let answer: RlAnswer
            if (random() < simulation.skip) answer = "skipped"
            else if (item.check) {
                const better: RlAnswer = item.domain === "gain" ? "lottery" : "sure"
                answer = random() < simulation.controlOther ? (better === "lottery" ? "sure" : "lottery") : better
            } else {
                answer = random() < (item.domain === "gain" ? type.gain : type.loss) ? "lottery" : "sure"
            }
            const rtMs = uniform(random, simulation.decisionMs)
            durationMs += rtMs + (index > 0 ? RL_TIMING.BETWEEN_MS : 0)
            records.push({ kind: "decision", index: index + 1, item: item.id, domain: item.domain, check: item.check, sureSide: options.sureSide, answer, rtMs, timestampIso })
        }
        aborted = stopAfter < RL_STRUCTURE.DECISIONS
        if (!aborted) {
            const answer = pickWeighted(random, [["yes", simulation.prior.yes], ["no", simulation.prior.no], ["unsure", simulation.prior.unsure], ["skipped", simulation.prior.skipped]] as const)
            records.push({ kind: "prior", isPractice: true, answer, ms: uniform(random, simulation.priorMs), timestampIso })
        }
    }
    records.push({
        kind: "end",
        seed,
        order: order.join(","),
        language: options.language,
        materialVersion: RL_MATERIAL_VERSIONS[options.language],
        sureSide: options.sureSide,
        repeat: false,
        aborted,
        abortPhase: aborted ? "decisions" : null,
        durationSec: durationMs === null ? null : Math.round(durationMs / 1000),
        timestampIso
    })
    return records
}

// Rehearsal: a synthetic student decides afresh at the specification's rates
// with the side the session assigned them (applied to the variant before this
// runs) and in the seed's material language, scored by the task's own
// summary, so the choices, the counts, the shares and the headline agree
export function reconcileSimulatedRiskyLotteriesSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const side = isRlSureSide(variant.sureSide) ? variant.sureSide : isRlSureSide(seed.sureSide) ? seed.sureSide : random() < 0.5 ? "left" : "right"
    const language: RlLanguage = seed.language === "de" ? "de" : "en"
    return { ...variant, ...computeRiskyLotteriesSummary(simulateRiskyLotteriesRecords(random, { sureSide: side, language })) }
}

// the comprehension answers a record may carry
export function isRlComprehensionAnswer(value: unknown): boolean {
    return value === "skipped" || (typeof value === "string" && (RL_COMPREHENSION_VALUES as readonly string[]).includes(value))
}
