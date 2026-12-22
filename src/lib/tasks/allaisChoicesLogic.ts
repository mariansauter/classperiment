// Allais choices (allais_choices, v0.17.2): the assignment, the records, the
// per-person summary and the rehearsal reconciler. One comprehension question
// with one retry, then two hypothetical decisions: A or B (pair 1) and C or D
// (pair 2), each also "Both equally attractive" or skipped. The server
// assigns the order of the pairs in random blocks of two and, within each
// order, the card shown first for each pair in its own blocks of two
// (taskMetadata.ts ALLAIS_ORDERS, ALLAIS_PAIR1_SIDES, ALLAIS_PAIR2_SIDES).
// The scoring reads the content of a choice (A, B, C, D), never its place:
// the card's position is mapped to its letter here, once. Material and the
// resolution: allaisChoicesMaterials.ts.

import { ALLAIS_MATERIAL_VERSIONS, ALLAIS_ORDERS, ALLAIS_PAIR1_SIDES, ALLAIS_PAIR2_SIDES } from "./taskMetadata"
import { ALLAIS_COMPREHENSION_VALUES, type AllaisComprehensionValue, type AllaisLanguage, type AllaisOffer, type AllaisPair1Choice, type AllaisPair2Choice } from "./allaisChoicesMaterials"

export type AllaisOrder = (typeof ALLAIS_ORDERS)[number]
export type AllaisPair1Side = (typeof ALLAIS_PAIR1_SIDES)[number]
export type AllaisPair2Side = (typeof ALLAIS_PAIR2_SIDES)[number]
export type AllaisPair = 1 | 2
// the card a decision chose, by place: the first-named card (left on a wide
// screen, on top on a phone) or the second
export type AllaisCard = "first" | "second"
export type AllaisAnswer = AllaisCard | "equal" | "skipped"
export type AllaisComprehensionOutcome = "passed" | "failed" | "skipped"
// the four patterns of two strict choices: AD is the classic Allais pattern,
// BC the reverse switch; AC and BD keep the ranking
export type AllaisPattern = "AC" | "AD" | "BC" | "BD"
export const ALLAIS_PATTERNS: readonly AllaisPattern[] = ["AC", "AD", "BC", "BD"]

export interface AllaisAssignment {
    order: AllaisOrder
    pair1Side: AllaisPair1Side
    pair2Side: AllaisPair2Side
}

export function isAllaisOrder(value: unknown): value is AllaisOrder {
    return typeof value === "string" && (ALLAIS_ORDERS as readonly string[]).includes(value)
}

export function isAllaisPair1Side(value: unknown): value is AllaisPair1Side {
    return typeof value === "string" && (ALLAIS_PAIR1_SIDES as readonly string[]).includes(value)
}

export function isAllaisPair2Side(value: unknown): value is AllaisPair2Side {
    return typeof value === "string" && (ALLAIS_PAIR2_SIDES as readonly string[]).includes(value)
}

// the server's assignment, each missing or unknown factor drawn (a run
// without a session draws before the runner mounts; this only covers a
// page from before the design)
export function allaisAssignmentFrom(assignment: Record<string, string> | null | undefined, random: () => number = Math.random): AllaisAssignment {
    const pick = <T extends string>(levels: readonly T[]): T => levels[Math.min(levels.length - 1, Math.floor(random() * levels.length))]
    return {
        order: isAllaisOrder(assignment?.order) ? assignment.order : pick(ALLAIS_ORDERS),
        pair1Side: isAllaisPair1Side(assignment?.pair1Side) ? assignment.pair1Side : pick(ALLAIS_PAIR1_SIDES),
        pair2Side: isAllaisPair2Side(assignment?.pair2Side) ? assignment.pair2Side : pick(ALLAIS_PAIR2_SIDES)
    }
}

// the pairs in the order of the two decision pages
export function allaisPairsInOrder(order: AllaisOrder): readonly [AllaisPair, AllaisPair] {
    return order === "P1P2" ? [1, 2] : [2, 1]
}

// the two offers of a pair in the order of their cards (the side level is
// the letters in card order: "BA" shows B first)
export function allaisOffersShown(pair: AllaisPair, assignment: Pick<AllaisAssignment, "pair1Side" | "pair2Side">): readonly [AllaisOffer, AllaisOffer] {
    const side = pair === 1 ? assignment.pair1Side : assignment.pair2Side
    return [side[0] as AllaisOffer, side[1] as AllaisOffer]
}

// the runner's phases: the comprehension question, a decision page, the
// closing line, the neutral end after the question, the records sent
export type AllaisPhase = "CHECK" | "DECIDE" | "DONE" | "ENDED" | "COMPLETE"

// when the runner marks the device for the session run (repeatMarker.ts):
// at the first decision page (the offers have been seen) and at the end
// after a comprehension question not solved (a later run must not replace
// that run with decisions); never during the question itself, so a reload
// there leaves the only run naive
export function allaisMarksDevice(phase: AllaisPhase, index: number): boolean {
    return (phase === "DECIDE" && index === 0) || phase === "ENDED"
}

// the offer behind a card
export function allaisOfferAtCard(shown: readonly [AllaisOffer, AllaisOffer], card: AllaisCard): AllaisOffer {
    return card === "first" ? shown[0] : shown[1]
}

export function allaisPairOf(offer: AllaisOffer): AllaisPair {
    return offer === "A" || offer === "B" ? 1 : 2
}

// --- records --------------------------------------------------------------------

export interface AllaisComprehensionRecord {
    kind: "comprehension"
    // not a scored trial: the result page's trial count and the per-trial
    // quality rates count the two decisions only (trialCount.ts)
    isPractice: true
    firstAnswer: AllaisComprehensionValue | "skipped"
    secondAnswer: AllaisComprehensionValue | "skipped" | null
    attempts: 1 | 2
    outcome: AllaisComprehensionOutcome
    // from the question's first appearance to the last answer
    ms: number
    timestampIso: string
}

export interface AllaisDecisionRecord {
    kind: "decision"
    pair: AllaisPair
    // the page: decision 1 or 2 of the run
    position: 1 | 2
    // the offers in card order
    shown: readonly [AllaisOffer, AllaisOffer]
    answer: AllaisAnswer
    // from the page appearing to "Save decision"
    rtMs: number
    timestampIso: string
}

export interface AllaisEndRecord {
    kind: "end"
    order: AllaisOrder
    pair1Side: AllaisPair1Side
    pair2Side: AllaisPair2Side
    language: AllaisLanguage
    materialVersion: string
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
    timestampIso: string
}

export type AllaisRecord = AllaisComprehensionRecord | AllaisDecisionRecord | AllaisEndRecord

// --- summary --------------------------------------------------------------------

export interface AllaisSummary {
    order: AllaisOrder | null
    pair1Side: AllaisPair1Side | null
    pair2Side: AllaisPair2Side | null
    // the comprehension question, recorded apart from the decisions
    comprehension: AllaisComprehensionOutcome | null
    comprehensionAttempts: number | null
    comprehensionFirst: string | null
    comprehensionSecond: string | null
    comprehensionMs: number | null
    // the decisions by content (null: not reached, the question not passed)
    pair1Choice: AllaisPair1Choice | null
    pair2Choice: AllaisPair2Choice | null
    // the card chosen by place (null without an offer chosen)
    pair1Card: AllaisCard | null
    pair2Card: AllaisCard | null
    pair1Ms: number | null
    pair2Ms: number | null
    // both pairs answered ("Both equally attractive" is an answer, a skip is not)
    complete: boolean
    // both answers an offer
    strict: boolean
    // at least one "Both equally attractive"
    anyIndifference: boolean
    // decisions answered with "Skip this decision" (0 to 2)
    skippedDecisions: number
    // the combination of a complete record: pair 1 by pair 2, "E" for equally
    // attractive ("AD", "AE", "EC", "EE"); null when a pair is missing
    cell: string | null
    pattern: AllaisPattern | null
    // 100 when the person shows the pattern, 0 for another pattern of two
    // strict choices, null without two strict choices (the class shares,
    // Wilson); AD is the headline, BC is never added to it
    patternACPct: number | null
    patternADPct: number | null
    patternBCPct: number | null
    patternBDPct: number | null
    language: AllaisLanguage | null
    materialVersion: string | null
    repeat: boolean
    // a repeated run stays out of every class figure (counted apart)
    qualityExclude: boolean
    // the quality fields every summary carries; self-paced decisions have no
    // suspect or timed-out responses
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

function choiceOf(record: AllaisDecisionRecord | undefined): AllaisOffer | "equal" | "skipped" | null {
    if (!record) return null
    if (record.answer === "equal" || record.answer === "skipped") return record.answer
    if (record.answer !== "first" && record.answer !== "second") return null
    const offer = allaisOfferAtCard(record.shown, record.answer)
    // a card that does not belong to its pair is no answer at all
    return allaisPairOf(offer) === record.pair ? offer : null
}

// "E" for equally attractive: a code that begins with "=" would be read as
// a formula by a spreadsheet (the CSV export guards it with a quote)
const cellCode = (choice: string) => (choice === "equal" ? "E" : choice)

export function computeAllaisSummary(records: readonly AllaisRecord[]): AllaisSummary {
    const list = (records ?? []).filter((record): record is AllaisRecord => Boolean(record) && typeof record === "object")
    const comprehension = list.find((record): record is AllaisComprehensionRecord => record.kind === "comprehension")
    const end = list.find((record): record is AllaisEndRecord => record.kind === "end")
    // the first saved answer of each pair counts (there is no going back)
    const decision = (pair: AllaisPair) => list.find((record): record is AllaisDecisionRecord => record.kind === "decision" && record.pair === pair)
    const passed = comprehension?.outcome === "passed"
    const first = passed ? decision(1) : undefined
    const second = passed ? decision(2) : undefined
    const pair1 = choiceOf(first) as AllaisPair1Choice | null
    const pair2 = choiceOf(second) as AllaisPair2Choice | null
    const answered = (choice: string | null) => choice !== null && choice !== "skipped"
    const complete = answered(pair1) && answered(pair2)
    const strict = complete && pair1 !== "equal" && pair2 !== "equal"
    const pattern = strict ? (`${pair1}${pair2}` as AllaisPattern) : null
    const share = (target: AllaisPattern) => (pattern === null ? null : pattern === target ? 100 : 0)
    const repeat = end?.repeat === true
    const card = (record: AllaisDecisionRecord | undefined) => (record && (record.answer === "first" || record.answer === "second") && choiceOf(record) !== null ? record.answer : null)
    const ms = (record: AllaisDecisionRecord | undefined) => (record && Number.isFinite(record.rtMs) ? Math.max(0, Math.round(record.rtMs)) : null)
    return {
        order: end?.order ?? null,
        pair1Side: end?.pair1Side ?? null,
        pair2Side: end?.pair2Side ?? null,
        comprehension: comprehension?.outcome ?? null,
        comprehensionAttempts: comprehension ? comprehension.attempts : null,
        comprehensionFirst: comprehension?.firstAnswer ?? null,
        comprehensionSecond: comprehension?.secondAnswer ?? null,
        comprehensionMs: comprehension && Number.isFinite(comprehension.ms) ? Math.max(0, Math.round(comprehension.ms)) : null,
        pair1Choice: pair1,
        pair2Choice: pair2,
        pair1Card: card(first),
        pair2Card: card(second),
        pair1Ms: ms(first),
        pair2Ms: ms(second),
        complete,
        strict,
        anyIndifference: pair1 === "equal" || pair2 === "equal",
        skippedDecisions: (pair1 === "skipped" ? 1 : 0) + (pair2 === "skipped" ? 1 : 0),
        cell: complete ? `${cellCode(pair1 as string)}${cellCode(pair2 as string)}` : null,
        pattern,
        patternACPct: share("AC"),
        patternADPct: share("AD"),
        patternBCPct: share("BC"),
        patternBDPct: share("BD"),
        language: end?.language ?? null,
        materialVersion: end?.materialVersion ?? null,
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// --- the class's readers (presenter, simulation, tests) --------------------------

// the rows and columns of the 3 x 3 table: pair 1 (A, B, equal) by pair 2
// (C, D, equal); each complete record counts once
export const ALLAIS_ROW_LEVELS = ["A", "B", "equal"] as const
export const ALLAIS_COLUMN_LEVELS = ["C", "D", "equal"] as const

// a complete record's place in the 3 x 3 table, null for any other run
export function allaisCellOf(summary: Record<string, unknown>): { row: number; column: number } | null {
    if (summary.complete !== true) return null
    const row = (ALLAIS_ROW_LEVELS as readonly unknown[]).indexOf(summary.pair1Choice)
    const column = (ALLAIS_COLUMN_LEVELS as readonly unknown[]).indexOf(summary.pair2Choice)
    return row >= 0 && column >= 0 ? { row, column } : null
}

// the counts the class line names, over the counted runs
export interface AllaisClassCounts {
    runs: number
    complete: number
    strict: number
    // at least one "Both equally attractive" among every run whose question
    // was passed (a skipped other decision included, so equally attractive +
    // skipped counts here and as missing)
    indifferent: number
    // the comprehension question passed, at least one decision skipped
    missing: number
    pair1Skipped: number
    pair2Skipped: number
    // the comprehension question failed twice or skipped (no decisions)
    comprehensionNotPassed: number
    patterns: Record<AllaisPattern, number>
}

export function countAllaisClass(summaries: ReadonlyArray<Record<string, unknown>>): AllaisClassCounts {
    const patterns: Record<AllaisPattern, number> = { AC: 0, AD: 0, BC: 0, BD: 0 }
    let complete = 0
    let strict = 0
    let indifferent = 0
    let missing = 0
    let pair1Skipped = 0
    let pair2Skipped = 0
    let comprehensionNotPassed = 0
    for (const summary of summaries) {
        if (summary.comprehension !== "passed") {
            comprehensionNotPassed += 1
            continue
        }
        if (summary.pair1Choice === "skipped") pair1Skipped += 1
        if (summary.pair2Choice === "skipped") pair2Skipped += 1
        if (summary.anyIndifference === true) indifferent += 1
        if (summary.complete !== true) {
            missing += 1
            continue
        }
        complete += 1
        if (summary.strict === true && typeof summary.pattern === "string" && summary.pattern in patterns) {
            strict += 1
            patterns[summary.pattern as AllaisPattern] += 1
        }
    }
    return { runs: summaries.length, complete, strict, indifferent, missing, pair1Skipped, pair2Skipped, comprehensionNotPassed, patterns }
}

// --- rehearsal ------------------------------------------------------------------

function pickWeighted<T extends string>(random: () => number, weights: ReadonlyArray<readonly [T, number]>): T {
    const total = weights.reduce((sum, [, weight]) => sum + weight, 0)
    let draw = random() * total
    for (const [value, weight] of weights) {
        draw -= weight
        if (draw < 0) return value
    }
    return weights[weights.length - 1][0]
}

const PAIR2_AFTER: Readonly<Record<AllaisPair1Choice, ReadonlyArray<readonly [AllaisPair2Choice, number]>>> = {
    // after A: D somewhat more often than C (the classic pattern)
    A: [["D", 0.5], ["C", 0.42], ["equal", 0.06], ["skipped", 0.02]],
    B: [["D", 0.85], ["C", 0.1], ["equal", 0.03], ["skipped", 0.02]],
    equal: [["D", 0.5], ["C", 0.3], ["equal", 0.18], ["skipped", 0.02]],
    skipped: [["D", 0.6], ["C", 0.3], ["equal", 0.08], ["skipped", 0.02]]
}

// a fresh synthetic run of the given assignment: most pass the question at
// once, a few at the retry, now and then one fails or skips it; pair 1 A
// about half the time, pair 2 mostly D, a few "equally attractive" and skips
export function simulateAllaisRecords(random: () => number, assignment: AllaisAssignment, language: AllaisLanguage): AllaisRecord[] {
    const timestampIso = new Date().toISOString()
    const draw = random()
    const wrong = (): AllaisComprehensionValue => (random() < 0.5 ? "50" : "80")
    const comprehension: AllaisComprehensionRecord = draw < 0.9
        ? { kind: "comprehension", isPractice: true, firstAnswer: "20", secondAnswer: null, attempts: 1, outcome: "passed", ms: Math.round(6000 + random() * 14000), timestampIso }
        : draw < 0.95
            ? { kind: "comprehension", isPractice: true, firstAnswer: wrong(), secondAnswer: "20", attempts: 2, outcome: "passed", ms: Math.round(12000 + random() * 18000), timestampIso }
            : draw < 0.975
                ? { kind: "comprehension", isPractice: true, firstAnswer: wrong(), secondAnswer: wrong(), attempts: 2, outcome: "failed", ms: Math.round(12000 + random() * 18000), timestampIso }
                : { kind: "comprehension", isPractice: true, firstAnswer: "skipped", secondAnswer: null, attempts: 1, outcome: "skipped", ms: Math.round(3000 + random() * 6000), timestampIso }
    const records: AllaisRecord[] = [comprehension]
    if (comprehension.outcome === "passed") {
        const pair1 = pickWeighted<AllaisPair1Choice>(random, [["A", 0.55], ["B", 0.37], ["equal", 0.06], ["skipped", 0.02]])
        const pair2 = pickWeighted(random, PAIR2_AFTER[pair1])
        const choices: Record<AllaisPair, string> = { 1: pair1, 2: pair2 }
        allaisPairsInOrder(assignment.order).forEach((pair, index) => {
            const shown = allaisOffersShown(pair, assignment)
            const choice = choices[pair]
            const answer: AllaisAnswer = choice === "equal" || choice === "skipped" ? choice : shown[0] === choice ? "first" : "second"
            records.push({ kind: "decision", pair, position: (index + 1) as 1 | 2, shown, answer, rtMs: Math.round(8000 + random() * 32000), timestampIso })
        })
    }
    records.push({ kind: "end", ...assignment, language, materialVersion: ALLAIS_MATERIAL_VERSIONS[language], repeat: false, timestampIso })
    return records
}

// Rehearsal: a synthetic student decides afresh in the order and with the
// cards the session assigned them (applied to the variant before this
// runs), scored by the task's own summary, so the choices, the cell, the
// pattern shares and the counts agree
export function reconcileSimulatedAllaisSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const source = (key: string) => (typeof variant[key] === "string" ? variant[key] : seed[key]) as string | undefined
    const assignment = allaisAssignmentFrom({ order: source("order") ?? "", pair1Side: source("pair1Side") ?? "", pair2Side: source("pair2Side") ?? "" }, random)
    const language: AllaisLanguage = source("language") === "de" ? "de" : "en"
    return { ...variant, ...computeAllaisSummary(simulateAllaisRecords(random, assignment, language)) }
}

// the comprehension answers a summary may carry
export function isAllaisComprehensionAnswer(value: unknown): boolean {
    return value === "skipped" || (typeof value === "string" && (ALLAIS_COMPREHENSION_VALUES as readonly string[]).includes(value))
}
