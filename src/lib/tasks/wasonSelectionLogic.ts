// Four cards, one rule (wason_selection, v0.19.3): the card positions, the
// records, the per-person summary, the class's readers and the rehearsal
// reconciler. Every person solves the letter rule first and then the drinks
// rule, each once without a time limit, and answers one question on prior
// knowledge. The card positions are a permutation of the four logical roles
// per problem, drawn from the run's seed; the scoring reads the role (P, NP,
// Q, NQ), never the place. A saved answer whose page was hidden for 5 s or
// more in total is "pageLeft": kept in the own result and the CSV, not
// counted for the class; 5 s or more during problem 1 also voids the drinks
// answer (carry-over), whatever its own status. Material and texts:
// wasonSelectionMaterials.ts.
//
// Pure TypeScript with relative imports only, so the unit tests can load it.

import { WASON_MATERIAL_VERSIONS, WASON_PATTERNS, WASON_ROLES, WASON_TIMING } from "./taskMetadata"
import { drawSeed, seededRandom } from "./taskSequence"
import { WASON_CANONICAL_ROLES, type WasonFamiliarityAnswer, type WasonLanguage, type WasonProblem, type WasonRole } from "./wasonSelectionMaterials"

export type WasonPattern = (typeof WASON_PATTERNS)[number]
export type WasonFamiliarity = WasonFamiliarityAnswer | "skipped"
// a page's own outcome in the records
export type WasonPageStatus = "answered" | "skipped"
// the summary's status: a saved answer is "pageLeft" after 5 s or more hidden
export type WasonStatus = "answered" | "skipped" | "pageLeft"
// the runner's phases: a problem page, the closing question, the closing
// line, the records sent
export type WasonPhase = "PROBLEM" | "FAMILIARITY" | "DONE" | "COMPLETE"

export function isWasonRole(value: unknown): value is WasonRole {
    return typeof value === "string" && (WASON_ROLES as readonly string[]).includes(value)
}

export function isWasonPattern(value: unknown): value is WasonPattern {
    return typeof value === "string" && (WASON_PATTERNS as readonly string[]).includes(value)
}

// --- the card positions ---------------------------------------------------------

// a permutation of the four roles (Fisher-Yates); every one of the 24 orders
// is possible
export function wasonOrderFrom(random: () => number): WasonRole[] {
    const order: WasonRole[] = [...WASON_CANONICAL_ROLES]
    for (let index = order.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[order[index], order[swap]] = [order[swap], order[index]]
    }
    return order
}

// both problems' orders from the run's seed: two draws of one stream, the
// letter rule first; the same seed gives the same orders on every device
export function wasonOrdersFromSeed(seed: number): Readonly<Record<WasonProblem, WasonRole[]>> {
    const random = seededRandom(seed)
    const letter = wasonOrderFrom(random)
    const drink = wasonOrderFrom(random)
    return { letter, drink }
}

// --- a selection ----------------------------------------------------------------

// the chosen roles in the canonical order P, NP, Q, NQ, each once
export function wasonCanonical(roles: Iterable<unknown>): WasonRole[] {
    const chosen = new Set<WasonRole>()
    for (const role of roles) if (isWasonRole(role)) chosen.add(role)
    return WASON_CANONICAL_ROLES.filter((role) => chosen.has(role))
}

// the pattern of a selection with at least one card (null for none)
export function wasonPatternOf(roles: Iterable<unknown>): WasonPattern | null {
    const key = wasonCanonical(roles).join("+")
    switch (key) {
        case "":
            return null
        case "P+NQ":
            return "pNotQ"
        case "P+Q":
            return "pQ"
        case "P":
            return "pOnly"
        case "P+Q+NQ":
            return "pQNotQ"
        case "P+NP+Q+NQ":
            return "all"
        default:
            return "other"
    }
}

// the 15 non-empty selections, and the 10 that make up "other"
export const WASON_NONEMPTY_SELECTIONS: readonly WasonRole[][] = Array.from({ length: 15 }, (_, index) => WASON_CANONICAL_ROLES.filter((_, bit) => ((index + 1) >> bit) & 1))
export const WASON_OTHER_SELECTIONS: readonly WasonRole[][] = WASON_NONEMPTY_SELECTIONS.filter((roles) => wasonPatternOf(roles) === "other")

// the roles of a pattern (an "other" selection is any of the 10 others)
export function wasonRolesOfPattern(pattern: Exclude<WasonPattern, "other">): WasonRole[] {
    switch (pattern) {
        case "pNotQ":
            return ["P", "NQ"]
        case "pQ":
            return ["P", "Q"]
        case "pOnly":
            return ["P"]
        case "pQNotQ":
            return ["P", "Q", "NQ"]
        case "all":
            return [...WASON_CANONICAL_ROLES]
    }
}

// --- records --------------------------------------------------------------------

export interface WasonProblemRecord {
    kind: "problem"
    problem: WasonProblem
    // the page: problem 1 or 2 of the run
    position: 1 | 2
    // the four roles in screen order (positions 1-4 in reading order)
    order: WasonRole[]
    // the chosen roles in the canonical order; empty when skipped
    selected: WasonRole[]
    status: WasonPageStatus
    // from the cards' first painted frame to "Save selection" or "Skip this question"
    ms: number
    // every toggle of a card
    changes: number
    // the time the page was hidden in total while it was shown, and the window's blurs
    hiddenMs: number
    blurs: number
    timestampIso: string
}

export interface WasonFamiliarityRecord {
    kind: "familiarity"
    answer: WasonFamiliarity
    ms: number
    timestampIso: string
}

export interface WasonEndRecord {
    kind: "end"
    language: WasonLanguage
    materialVersion: string
    // the interface language at the start of the run (the material follows it)
    uiLanguage: string
    seed: number
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
    // the device had shown the cards before (the material marker, a year,
    // across sessions and /try): descriptive only
    deviceSeenBefore: boolean
    // the browser offered the screen wake lock at the start
    wakeLockApi: boolean
    timestampIso: string
}

export type WasonRecord = WasonProblemRecord | WasonFamiliarityRecord | WasonEndRecord

// --- summary --------------------------------------------------------------------

// Exactly these 45 keys: the specification's 43, `skipped` (no answer at all,
// for the result page's held line) and `uiLanguage` (DECISIONS-B5). Where a
// row of keys names a letter key, its drink twin follows.
export interface WasonSummary {
    language: WasonLanguage | null
    materialVersion: string | null
    uiLanguage: string | null
    seed: number | null
    // the roles in screen order, "Q,P,NQ,NP"
    letterOrder: string | null
    drinkOrder: string | null
    // the chosen roles, canonical, "P+NQ"; null when skipped
    letterCards: string | null
    drinkCards: string | null
    letterPattern: WasonPattern | null
    drinkPattern: WasonPattern | null
    // 100 for exactly P and NQ, 0 for any other selection, null when skipped
    letterCorrect: number | null
    drinkCorrect: number | null
    // 100 when the card was chosen, else 0; null when skipped
    letterP: number | null
    letterNotP: number | null
    letterQ: number | null
    letterNotQ: number | null
    drinkP: number | null
    drinkNotP: number | null
    drinkQ: number | null
    drinkNotQ: number | null
    letterStatus: WasonStatus | null
    drinkStatus: WasonStatus | null
    letterValid: boolean
    // answered, and the page was hidden for less than 5 s during problem 1
    drinkValid: boolean
    letterMs: number | null
    drinkMs: number | null
    letterChanges: number | null
    drinkChanges: number | null
    letterHiddenMs: number | null
    drinkHiddenMs: number | null
    letterBlurs: number | null
    drinkBlurs: number | null
    bothValid: boolean
    // drinkCorrect - letterCorrect (-100, 0, 100) when bothValid
    contentDifference: number | null
    familiarity: WasonFamiliarity | null
    deviceSeenBefore: boolean
    wakeLockApi: boolean
    // both problems saved (answered or pageLeft)
    complete: boolean
    // nothing answered: both problems and the closing question skipped
    skipped: boolean
    repeat: boolean
    // a repeated run stays out of every class figure (counted apart)
    qualityExclude: boolean
    // the quality fields every summary carries; a self-paced problem has no
    // suspect or timed-out responses
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

const wholeOrNull = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : null)
const isFamiliarity = (value: unknown): value is WasonFamiliarity => value === "yes" || value === "no" || value === "unsure" || value === "skipped"

interface ProblemPart {
    order: string | null
    cards: string | null
    pattern: WasonPattern | null
    correct: number | null
    roles: Record<WasonRole, number | null>
    status: WasonStatus | null
    ms: number | null
    changes: number | null
    hiddenMs: number | null
    blurs: number | null
}

function problemPart(record: WasonProblemRecord | undefined): ProblemPart {
    const empty: Record<WasonRole, number | null> = { P: null, NP: null, Q: null, NQ: null }
    if (!record) return { order: null, cards: null, pattern: null, correct: null, roles: empty, status: null, ms: null, changes: null, hiddenMs: null, blurs: null }
    const order = Array.isArray(record.order) && record.order.length === 4 && record.order.every(isWasonRole) && new Set(record.order).size === 4 ? record.order.join(",") : null
    const selected = wasonCanonical(Array.isArray(record.selected) ? record.selected : [])
    // a saved page without any card is no answer (the button is locked without one)
    const answered = record.status === "answered" && selected.length > 0
    const hiddenMs = wholeOrNull(record.hiddenMs) ?? 0
    const status: WasonStatus = !answered ? "skipped" : hiddenMs >= WASON_TIMING.HIDDEN_LIMIT_MS ? "pageLeft" : "answered"
    const pattern = answered ? wasonPatternOf(selected) : null
    const chosen = new Set(selected)
    return {
        order,
        cards: answered ? selected.join("+") : null,
        pattern,
        correct: answered ? (pattern === "pNotQ" ? 100 : 0) : null,
        roles: answered ? { P: chosen.has("P") ? 100 : 0, NP: chosen.has("NP") ? 100 : 0, Q: chosen.has("Q") ? 100 : 0, NQ: chosen.has("NQ") ? 100 : 0 } : empty,
        status,
        ms: wholeOrNull(record.ms),
        changes: wholeOrNull(record.changes),
        hiddenMs,
        blurs: wholeOrNull(record.blurs)
    }
}

export function computeWasonSummary(records: readonly WasonRecord[]): WasonSummary {
    const list = (records ?? []).filter((record): record is WasonRecord => Boolean(record) && typeof record === "object")
    // the first saved page of each problem counts (there is no going back)
    const page = (problem: WasonProblem) => list.find((record): record is WasonProblemRecord => record.kind === "problem" && record.problem === problem)
    const familiarityRecord = list.find((record): record is WasonFamiliarityRecord => record.kind === "familiarity")
    const end = list.find((record): record is WasonEndRecord => record.kind === "end")
    const letter = problemPart(page("letter"))
    const drink = problemPart(page("drink"))
    const letterValid = letter.status === "answered"
    // carry-over: 5 s or more hidden during problem 1 (saved or skipped)
    // voids the drinks answer too; its status stays as it was
    const drinkValid = drink.status === "answered" && (letter.hiddenMs ?? 0) < WASON_TIMING.HIDDEN_LIMIT_MS
    const bothValid = letterValid && drinkValid
    const saved = (status: WasonStatus | null) => status === "answered" || status === "pageLeft"
    const familiarity = familiarityRecord && isFamiliarity(familiarityRecord.answer) ? familiarityRecord.answer : null
    const repeat = end?.repeat === true
    const language: WasonLanguage | null = end?.language === "de" || end?.language === "en" ? end.language : null
    return {
        language,
        materialVersion: typeof end?.materialVersion === "string" ? end.materialVersion : null,
        uiLanguage: typeof end?.uiLanguage === "string" ? end.uiLanguage : null,
        seed: typeof end?.seed === "number" && Number.isFinite(end.seed) ? end.seed : null,
        letterOrder: letter.order,
        drinkOrder: drink.order,
        letterCards: letter.cards,
        drinkCards: drink.cards,
        letterPattern: letter.pattern,
        drinkPattern: drink.pattern,
        letterCorrect: letter.correct,
        drinkCorrect: drink.correct,
        letterP: letter.roles.P,
        letterNotP: letter.roles.NP,
        letterQ: letter.roles.Q,
        letterNotQ: letter.roles.NQ,
        drinkP: drink.roles.P,
        drinkNotP: drink.roles.NP,
        drinkQ: drink.roles.Q,
        drinkNotQ: drink.roles.NQ,
        letterStatus: letter.status,
        drinkStatus: drink.status,
        letterValid,
        drinkValid,
        letterMs: letter.ms,
        drinkMs: drink.ms,
        letterChanges: letter.changes,
        drinkChanges: drink.changes,
        letterHiddenMs: letter.hiddenMs,
        drinkHiddenMs: drink.hiddenMs,
        letterBlurs: letter.blurs,
        drinkBlurs: drink.blurs,
        bothValid,
        contentDifference: bothValid && letter.correct !== null && drink.correct !== null ? drink.correct - letter.correct : null,
        familiarity,
        deviceSeenBefore: end?.deviceSeenBefore === true,
        wakeLockApi: end?.wakeLockApi === true,
        complete: saved(letter.status) && saved(drink.status),
        skipped: !saved(letter.status) && !saved(drink.status) && familiarity !== "yes" && familiarity !== "no" && familiarity !== "unsure",
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// --- the class's readers (presenter, simulation, tests) --------------------------

// a valid answer of a counted run (the presenter's runs are the counted ones;
// the check on qualityExclude keeps the readers safe on any list)
export const wasonLetterCounted = (summary: Record<string, unknown>) => summary.letterValid === true && summary.qualityExclude !== true
export const wasonDrinkCounted = (summary: Record<string, unknown>) => summary.drinkValid === true && summary.qualityExclude !== true
export const wasonBothCounted = (summary: Record<string, unknown>) => summary.bothValid === true && summary.qualityExclude !== true

// the numbers of the patterns per rule over the valid answers
export function wasonPatternCounts(summaries: ReadonlyArray<Record<string, unknown>>): Record<WasonPattern, { letter: number; drink: number }> {
    const counts = Object.fromEntries(WASON_PATTERNS.map((pattern) => [pattern, { letter: 0, drink: 0 }])) as Record<WasonPattern, { letter: number; drink: number }>
    for (const summary of summaries) {
        if (wasonLetterCounted(summary) && isWasonPattern(summary.letterPattern)) counts[summary.letterPattern].letter += 1
        if (wasonDrinkCounted(summary) && isWasonPattern(summary.drinkPattern)) counts[summary.drinkPattern].drink += 1
    }
    return counts
}

export interface WasonConcordance {
    letter: number
    drink: number
    // persons with both answers valid, and how they solved them
    both: number
    bothRight: number
    drinkOnly: number
    letterOnly: number
    neither: number
    // at least two persons, all with the same difference: the t-interval of
    // the difference has zero width
    allSame: boolean
}

export function wasonConcordance(summaries: ReadonlyArray<Record<string, unknown>>): WasonConcordance {
    let letter = 0
    let drink = 0
    let both = 0
    let bothRight = 0
    let drinkOnly = 0
    let letterOnly = 0
    let neither = 0
    const differences = new Set<number>()
    for (const summary of summaries) {
        if (wasonLetterCounted(summary)) letter += 1
        if (wasonDrinkCounted(summary)) drink += 1
        if (!wasonBothCounted(summary)) continue
        both += 1
        const letterRight = summary.letterCorrect === 100
        const drinkRight = summary.drinkCorrect === 100
        if (letterRight && drinkRight) bothRight += 1
        else if (drinkRight) drinkOnly += 1
        else if (letterRight) letterOnly += 1
        else neither += 1
        differences.add((drinkRight ? 100 : 0) - (letterRight ? 100 : 0))
    }
    return { letter, drink, both, bothRight, drinkOnly, letterOnly, neither, allSame: both >= 2 && differences.size === 1 }
}

export interface WasonFamiliarityCounts {
    yes: number
    no: number
    unsure: number
    skipped: number
    // yes + no + unsure
    answered: number
}

// over every run of the list (the presenter passes the counted runs)
export function wasonFamiliarityCounts(summaries: ReadonlyArray<Record<string, unknown>>): WasonFamiliarityCounts {
    const counts = { yes: 0, no: 0, unsure: 0, skipped: 0 }
    for (const summary of summaries) {
        if (isFamiliarity(summary.familiarity)) counts[summary.familiarity] += 1
    }
    return { ...counts, answered: counts.yes + counts.no + counts.unsure }
}

// a saved drinks answer not counted only because the page was hidden for 5 s
// or more during problem 1 (the methods block: a drinks answer that is
// itself pageLeft counts under its own row)
export function wasonIsCarryOver(summary: Record<string, unknown>): boolean {
    return summary.drinkStatus === "answered" && typeof summary.letterHiddenMs === "number" && summary.letterHiddenMs >= WASON_TIMING.HIDDEN_LIMIT_MS
}

// the own result's carry-over sentence: every saved drinks answer (answered
// or pageLeft) after 5 s or more hidden during problem 1; a pageLeft answer
// then shows both sentences, a skipped one neither
export function wasonShowsCarryOver(summary: { drinkStatus?: unknown; letterHiddenMs?: unknown }): boolean {
    return (summary.drinkStatus === "answered" || summary.drinkStatus === "pageLeft") && typeof summary.letterHiddenMs === "number" && summary.letterHiddenMs >= WASON_TIMING.HIDDEN_LIMIT_MS
}

// --- the runner's page state (pure, shared with the tests) ------------------------

// a toggle of one card: the selection afterwards (in no particular order)
export function wasonToggle(selected: readonly WasonRole[], role: WasonRole): WasonRole[] {
    return selected.includes(role) ? selected.filter((item) => item !== role) : [...selected, role]
}

// the selected roles in screen order (the live line names them so)
export function wasonInScreenOrder(selected: readonly WasonRole[], order: readonly WasonRole[]): WasonRole[] {
    return order.filter((role) => selected.includes(role))
}

// A moment on the two clocks the hidden time reads: the wall clock
// (Date.now) runs on while a phone sleeps, when the monotonic clock
// (performance.now) can stand still, so a screen lock counts in full; the
// monotonic clock cannot be set back by a clock adjustment
export interface WasonClockReading {
    wall: number
    mono: number
}

// a spell lasts the longer of its two clock spans
const spellMs = (from: WasonClockReading, to: WasonClockReading) => Math.max(0, to.wall - from.wall, to.mono - from.mono)

// The hidden time of a page: hidden spells add up while the page is shown.
// start: when the page appeared (hidden then or not); hide/show: the
// visibility changes; total(now): the sum, including a spell still running
export interface WasonHiddenClock {
    hide(now: WasonClockReading): void
    show(now: WasonClockReading): void
    total(now: WasonClockReading): number
}

export function createWasonHiddenClock(start: WasonClockReading, hiddenAtStart: boolean): WasonHiddenClock {
    let sum = 0
    let since: WasonClockReading | null = hiddenAtStart ? start : null
    return {
        hide(now) {
            if (since === null) since = now
        },
        show(now) {
            if (since !== null) {
                sum += spellMs(since, now)
                since = null
            }
        },
        total(now) {
            return Math.round(sum + (since !== null ? spellMs(since, now) : 0))
        }
    }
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

const uniform = (random: () => number, min: number, max: number) => Math.round(min + random() * (max - min))

// The specification's simulation rates (assumptions of the rehearsal, not an
// expected classroom pattern), drawn per person
export const WASON_SIMULATION = {
    familiarity: [["yes", 0.2], ["no", 0.7], ["unsure", 0.08], ["skipped", 0.02]] as ReadonlyArray<readonly [WasonFamiliarity, number]>,
    // pNotQ, pQ, pOnly, pQNotQ, all, other
    letter: {
        naive: [["pNotQ", 0.08], ["pQ", 0.44], ["pOnly", 0.31], ["pQNotQ", 0.07], ["all", 0.04], ["other", 0.06]] as ReadonlyArray<readonly [WasonPattern, number]>,
        known: [["pNotQ", 0.4], ["pQ", 0.25], ["pOnly", 0.2], ["pQNotQ", 0.07], ["all", 0.04], ["other", 0.04]] as ReadonlyArray<readonly [WasonPattern, number]>
    },
    drink: {
        naive: [["pNotQ", 0.68], ["pQ", 0.12], ["pOnly", 0.09], ["pQNotQ", 0.05], ["all", 0.03], ["other", 0.03]] as ReadonlyArray<readonly [WasonPattern, number]>,
        known: [["pNotQ", 0.8], ["pQ", 0.07], ["pOnly", 0.05], ["pQNotQ", 0.03], ["all", 0.03], ["other", 0.02]] as ReadonlyArray<readonly [WasonPattern, number]>
    },
    skipRate: 0.02,
    hiddenRate: 0.02,
    hiddenMs: { min: 6000, max: 30000 },
    ms: { letter: { min: 20000, max: 90000 }, drink: { min: 10000, max: 60000 }, familiarity: { min: 2000, max: 10000 } }
} as const

// a fresh synthetic run in the given material language
export function simulateWasonRecords(random: () => number, language: WasonLanguage): WasonRecord[] {
    const timestampIso = new Date().toISOString()
    const familiarity = pickWeighted(random, WASON_SIMULATION.familiarity)
    const known = familiarity === "yes"
    const seed = drawSeed(random)
    const orders = wasonOrdersFromSeed(seed)
    const records: WasonRecord[] = []
    ;(["letter", "drink"] as const).forEach((problem, index) => {
        const skip = random() < WASON_SIMULATION.skipRate
        const ms = uniform(random, WASON_SIMULATION.ms[problem].min, WASON_SIMULATION.ms[problem].max)
        if (skip) {
            records.push({ kind: "problem", problem, position: (index + 1) as 1 | 2, order: orders[problem], selected: [], status: "skipped", ms, changes: 0, hiddenMs: 0, blurs: 0, timestampIso })
            return
        }
        const pattern = pickWeighted(random, WASON_SIMULATION[problem][known ? "known" : "naive"])
        const selected = pattern === "other"
            ? [...WASON_OTHER_SELECTIONS[Math.min(WASON_OTHER_SELECTIONS.length - 1, Math.floor(random() * WASON_OTHER_SELECTIONS.length))]]
            : wasonRolesOfPattern(pattern)
        const hidden = random() < WASON_SIMULATION.hiddenRate
        const hiddenMs = hidden ? uniform(random, WASON_SIMULATION.hiddenMs.min, WASON_SIMULATION.hiddenMs.max) : 0
        // every chosen card once, now and then a card chosen and deselected again
        const changes = selected.length + 2 * Math.floor(random() * 2)
        records.push({ kind: "problem", problem, position: (index + 1) as 1 | 2, order: orders[problem], selected, status: "answered", ms, changes, hiddenMs, blurs: hidden ? 1 : 0, timestampIso })
    })
    records.push({ kind: "familiarity", answer: familiarity, ms: uniform(random, WASON_SIMULATION.ms.familiarity.min, WASON_SIMULATION.ms.familiarity.max), timestampIso })
    records.push({ kind: "end", language, materialVersion: WASON_MATERIAL_VERSIONS[language], uiLanguage: language, seed, repeat: false, deviceSeenBefore: false, wakeLockApi: true, timestampIso })
    return records
}

// Rehearsal: a synthetic student solves both problems afresh in the seed
// run's material language, scored by the task's own summary, so patterns,
// cards, statuses, the difference and the counts agree
export function reconcileSimulatedWasonSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const source = typeof variant.language === "string" ? variant.language : seed.language
    const language: WasonLanguage = source === "de" ? "de" : "en"
    return { ...variant, ...computeWasonSummary(simulateWasonRecords(random, language)) }
}
