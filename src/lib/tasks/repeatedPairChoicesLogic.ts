// Repeated pair choices (repeated_pair_choices, v0.17.2): the seeded
// schedule, the records, the per-person summary with its encoded trial
// strings, the direction and cycle rules, the helpers of the class view and
// the simulation reconciler. Shared by the runner (repeated_pair_choices.tsx),
// the presenter (repeatedPairChoicesPresenter.ts), the rehearsal and the unit
// tests; no React.
//
// The schedule: the ten unordered pairs of the five lotteries, each four
// times, in four sections of ten (each pair once per section). For every
// pair two of its four sections, drawn in advance, show the lower-numbered
// lottery on the left and the other two on the right (twice in each
// position over the run). The order within each section is drawn
// independently; the first pair of a section is never the last pair of the
// section before it. One seed rebuilds the whole schedule.
//
// The answers: the first confirmed answer of a page counts: a lottery (the
// left or the right card), "both equally attractive" (equal) or "skip this
// decision" (skip); no feedback, no time limit. A run is complete with all
// 40 answers after a passed comprehension question.
//
// Per pair, a direction is supported when at least 3 of its 4 answers
// strictly prefer the same lottery; otherwise it stays undetermined (equal
// and skipped answers count as not strict). This threshold is the task's own
// descriptive rule; four repetitions prove no stable latent preference. Per
// person and each of the ten triads, a directed cycle is checked only when
// all three of its pair directions are determined (A over B, B over C and C
// over A, in either direction round); a triad with an undetermined pair is
// not decidable and gets no 0. Checked triads and observed cycles are always
// reported together. Only complete runs get directions and triads.

import { RPC_STRUCTURE, RPC_THRESHOLDS } from "./taskMetadata"
import { arrangeSequence, drawSeed, isSeed, seededRandom } from "./taskSequence"
import { medianOrNull } from "./taskMath"
import { isRpcLotteryId, rpcMaterialVersion, type RpcLanguage, type RpcLotteryId } from "./repeatedPairChoicesMaterials"

// --- pairs and triads -----------------------------------------------------------

// the pairs by the distance of their lottery numbers (neighbours first), the
// order of every encoded per-pair string, the class figure and the table
export const RPC_PAIRS = ["12", "23", "34", "45", "13", "24", "35", "14", "25", "15"] as const
export type RpcPairId = (typeof RPC_PAIRS)[number]

// the ten triads of the five lotteries, the order of triadResults
export const RPC_TRIADS = ["123", "124", "125", "134", "135", "145", "234", "235", "245", "345"] as const
export type RpcTriadId = (typeof RPC_TRIADS)[number]

export function isRpcPairId(value: unknown): value is RpcPairId {
    return typeof value === "string" && (RPC_PAIRS as readonly string[]).includes(value)
}

// the two lotteries of a pair: the lower number (the higher amount, the
// lower chance) first
export function rpcPairLotteries(pair: RpcPairId): [RpcLotteryId, RpcLotteryId] {
    return [Number(pair[0]) as RpcLotteryId, Number(pair[1]) as RpcLotteryId]
}

// how many steps the two lotteries of a pair lie apart (1 to 4)
export function rpcPairDistance(pair: RpcPairId): number {
    const [lower, higher] = rpcPairLotteries(pair)
    return higher - lower
}

// the pair of two different lotteries
export function rpcPairOf(a: RpcLotteryId, b: RpcLotteryId): RpcPairId {
    const id = a < b ? `${a}${b}` : `${b}${a}`
    if (!isRpcPairId(id)) throw new Error(`no pair ${a} ${b}`)
    return id
}

// --- the schedule ---------------------------------------------------------------

export interface RpcScheduleItem {
    // 1 to 40
    index: number
    // 1 to 4
    section: number
    // 1 to 10 within the section
    position: number
    pair: RpcPairId
    left: RpcLotteryId
    right: RpcLotteryId
}

interface RpcSectionItem {
    pair: RpcPairId
    lowerLeft: boolean
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
    const copy = [...values]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// the whole run from one seed (taskSequence.ts seededRandom)
export function buildRpcSchedule(seed: number): RpcScheduleItem[] {
    const random = seededRandom(seed)
    // per pair: the two sections (of four) with the lower number on the left
    const lowerLeftSections = new Map<RpcPairId, Set<number>>()
    for (const pair of RPC_PAIRS) {
        lowerLeftSections.set(pair, new Set(shuffled([1, 2, 3, 4], random).slice(0, 2)))
    }
    const schedule: RpcScheduleItem[] = []
    let previous: RpcSectionItem[] = []
    for (let section = 1; section <= RPC_STRUCTURE.SECTIONS; section++) {
        const items: RpcSectionItem[] = RPC_PAIRS.map((pair) => ({ pair, lowerLeft: lowerLeftSections.get(pair)?.has(section) ?? false }))
        // no pair directly across the section boundary
        const order = arrangeSequence(items, { noRepeat: [(item) => item.pair] }, random, { prefix: previous.slice(-1) })
        order.forEach((item, position) => {
            const [lower, higher] = rpcPairLotteries(item.pair)
            schedule.push({
                index: schedule.length + 1,
                section,
                position: position + 1,
                pair: item.pair,
                left: item.lowerLeft ? lower : higher,
                right: item.lowerLeft ? higher : lower
            })
        })
        previous = order
    }
    return schedule
}

// --- records ----------------------------------------------------------------------

export type RpcResponse = "left" | "right" | "equal" | "skip"
export type RpcComprehensionAnswer = "20" | "50" | "80" | "skipped"
export type RpcComprehensionOutcome = "passed" | "failed" | "skipped"

// the comprehension question (one retry), recorded apart from the decisions;
// not a trial (isPractice)
export interface RpcComprehensionRecord {
    kind: "comprehension"
    isPractice: true
    firstAnswer: RpcComprehensionAnswer
    secondAnswer: RpcComprehensionAnswer | null
    attempts: 1 | 2
    outcome: RpcComprehensionOutcome
    // from the question's first appearance to the last answer
    ms: number
}

export interface RpcTrialRecord {
    kind: "trial"
    index: number
    section: number
    position: number
    pair: RpcPairId
    left: RpcLotteryId
    right: RpcLotteryId
    response: RpcResponse
    // the lottery chosen (by content, never by position); null for equal and skip
    chosen: RpcLotteryId | null
    // from the page appearing to "Save decision"
    rtMs: number
}

export interface RpcEndRecord {
    kind: "end"
    seed: number
    language: RpcLanguage
    materialVersion: string
    // a later start on this device in the same session run (repeatMarker.ts)
    repeat: boolean
    // from the first decision page to the last saved decision, the voluntary
    // pauses included (pauseSec gives them apart)
    durationSec: number | null
    // the time spent on the voluntary pause screens between the sections
    pauseSec: number
}

export type RpcRecord = RpcComprehensionRecord | RpcTrialRecord | RpcEndRecord

// the lottery a response chooses on its page (by content, never by
// position: the card on that side); null for equal and skip. The runner
// records it as `chosen`.
export function rpcChosenLottery(item: { left: RpcLotteryId; right: RpcLotteryId }, response: RpcResponse): RpcLotteryId | null {
    return response === "left" ? item.left : response === "right" ? item.right : null
}

export type RpcResultReason = "valid" | "repeat" | "comprehension" | "incomplete" | "noDecidable"

export interface RpcSummary {
    language: RpcLanguage | null
    materialVersion: string | null
    seed: number | null
    comprehension: RpcComprehensionOutcome | null
    comprehensionAttempts: number | null
    comprehensionFirst: RpcComprehensionAnswer | null
    comprehensionSecond: RpcComprehensionAnswer | null
    comprehensionMs: number | null
    // decisions saved (a lottery, equal or skip), of 40
    trialsAnswered: number
    complete: boolean
    strictCount: number
    equalCount: number
    skipCount: number
    // answers for the lower-numbered lottery of the pair (the higher amount)
    higherAmountCount: number
    // the decisions in their order, by section ("|"): "21.34…" the left and
    // the right lottery; responses: the lottery chosen (1-5), e (equal) or s
    // (skip); ms: the decision time in ms
    trialOrder: string | null
    trialResponses: string | null
    trialMs: string | null
    // per pair (RPC_PAIRS order, "|"): lower.higher.equal.skip answers
    pairCounts: string | null
    // complete runs only: per pair (RPC_PAIRS order) the lottery of the
    // direction or u (undetermined); per triad (RPC_TRIADS order) c (a
    // directed cycle), t (decidable, no cycle) or u (not decidable)
    pairDirections: string | null
    directionsDetermined: number | null
    triadResults: string | null
    checkedTriads: number | null
    cycleCount: number | null
    hasDecidable: boolean | null
    hasCycle: boolean | null
    // the headline: 100 with at least one cycle, 0 without, among complete
    // runs with a decidable triad; else null
    cyclePct: number | null
    medianDecisionMs: number | null
    durationSec: number | null
    pauseSec: number | null
    repeat: boolean
    qualityExclude: boolean
    resultReason: RpcResultReason
    // the quality fields every summary carries; self-paced decisions have
    // no suspect or timed-out responses (the task's own rules decide)
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

// --- encoding ---------------------------------------------------------------------

const MAX_MS = 999999

function responseCode(record: RpcTrialRecord): string {
    if (record.response === "equal") return "e"
    if (record.response === "skip" || record.chosen === null) return "s"
    return String(record.chosen)
}

function bySection<T>(trials: readonly RpcTrialRecord[], code: (record: RpcTrialRecord) => T, join: string): string {
    const sections: string[] = []
    for (let section = 1; section <= RPC_STRUCTURE.SECTIONS; section++) {
        const items = trials.filter((record) => record.section === section)
        if (items.length > 0) sections.push(items.map(code).join(join))
    }
    return sections.join("|")
}

export interface RpcPairCount {
    lower: number
    higher: number
    equal: number
    skip: number
}

export function rpcCountPairs(trials: readonly RpcTrialRecord[]): RpcPairCount[] {
    return RPC_PAIRS.map((pair) => {
        const [lower, higher] = rpcPairLotteries(pair)
        const count: RpcPairCount = { lower: 0, higher: 0, equal: 0, skip: 0 }
        for (const record of trials) {
            if (record.pair !== pair) continue
            if (record.response === "equal") count.equal++
            else if (record.response === "skip" || record.chosen === null) count.skip++
            else if (record.chosen === lower) count.lower++
            else if (record.chosen === higher) count.higher++
        }
        return count
    })
}

export function formatRpcPairCounts(counts: readonly RpcPairCount[]): string {
    return counts.map((count) => `${count.lower}.${count.higher}.${count.equal}.${count.skip}`).join("|")
}

// the per-pair counts of a summary (RPC_PAIRS order), or null
export function parseRpcPairCounts(value: unknown): RpcPairCount[] | null {
    if (typeof value !== "string") return null
    const parts = value.split("|")
    if (parts.length !== RPC_PAIRS.length) return null
    const counts: RpcPairCount[] = []
    for (const part of parts) {
        const numbers = part.split(".").map(Number)
        if (numbers.length !== 4 || numbers.some((number) => !Number.isInteger(number) || number < 0)) return null
        counts.push({ lower: numbers[0], higher: numbers[1], equal: numbers[2], skip: numbers[3] })
    }
    return counts
}

// --- directions and cycles ----------------------------------------------------------

// the lottery a pair's answers support (at least 3 of 4 strictly for it), or null
export function rpcDirection(pair: RpcPairId, count: RpcPairCount): RpcLotteryId | null {
    const [lower, higher] = rpcPairLotteries(pair)
    if (count.lower >= RPC_THRESHOLDS.DIRECTION_MIN) return lower
    if (count.higher >= RPC_THRESHOLDS.DIRECTION_MIN) return higher
    return null
}

export type RpcTriadResult = "c" | "t" | "u"

// a triad: "u" unless all three directions are determined; then "c" for a
// directed cycle (every lottery preferred once), else "t"
export function rpcTriadResult(triad: RpcTriadId, directions: ReadonlyMap<RpcPairId, RpcLotteryId | null>): RpcTriadResult {
    const members = [Number(triad[0]), Number(triad[1]), Number(triad[2])] as RpcLotteryId[]
    const wins = new Map<RpcLotteryId, number>(members.map((member) => [member, 0]))
    for (const [a, b] of [[members[0], members[1]], [members[1], members[2]], [members[0], members[2]]] as Array<[RpcLotteryId, RpcLotteryId]>) {
        const winner = directions.get(rpcPairOf(a, b)) ?? null
        if (winner === null) return "u"
        wins.set(winner, (wins.get(winner) ?? 0) + 1)
    }
    return members.every((member) => wins.get(member) === 1) ? "c" : "t"
}

// the directions of a summary's pairDirections (RPC_PAIRS order)
export function parseRpcDirections(value: unknown): Map<RpcPairId, RpcLotteryId | null> | null {
    if (typeof value !== "string" || value.length !== RPC_PAIRS.length) return null
    const directions = new Map<RpcPairId, RpcLotteryId | null>()
    for (let index = 0; index < RPC_PAIRS.length; index++) {
        const pair = RPC_PAIRS[index]
        const character = value[index]
        if (character === "u") {
            directions.set(pair, null)
            continue
        }
        const lottery = Number(character)
        if (!isRpcLotteryId(lottery) || !rpcPairLotteries(pair).includes(lottery)) return null
        directions.set(pair, lottery)
    }
    return directions
}

// the observed cycles of a person, each as the three lotteries in the order
// of the preferences: [a, b, c] = a over b, b over c, c over a
export function rpcCycles(pairDirections: unknown, triadResults: unknown): Array<[RpcLotteryId, RpcLotteryId, RpcLotteryId]> {
    const directions = parseRpcDirections(pairDirections)
    if (!directions || typeof triadResults !== "string" || triadResults.length !== RPC_TRIADS.length) return []
    const cycles: Array<[RpcLotteryId, RpcLotteryId, RpcLotteryId]> = []
    RPC_TRIADS.forEach((triad, index) => {
        if (triadResults[index] !== "c") return
        const [x, y, z] = [Number(triad[0]), Number(triad[1]), Number(triad[2])] as RpcLotteryId[]
        // start at the lowest number and follow its preference
        const xBeatsY = directions.get(rpcPairOf(x, y)) === x
        cycles.push(xBeatsY ? [x, y, z] : [x, z, y])
    })
    return cycles
}

// what the personal view can say about cycles: observed cycles, none in
// the checked triads, or no statement at all when no triad could be
// checked (an undecidable triad gets no 0, so 0 checked triads is no
// "no cycle")
export type RpcCycleStatement = "cycles" | "noCycle" | "notChecked"
export function rpcCycleStatement(checkedTriads: unknown, cycleCount: unknown): RpcCycleStatement {
    if (typeof checkedTriads !== "number" || !Number.isFinite(checkedTriads) || checkedTriads <= 0) return "notChecked"
    return typeof cycleCount === "number" && cycleCount > 0 ? "cycles" : "noCycle"
}

// --- the summary ----------------------------------------------------------------------

function isTrialRecord(record: unknown): record is RpcTrialRecord {
    if (!record || typeof record !== "object") return false
    const value = record as Partial<RpcTrialRecord>
    return value.kind === "trial"
        && typeof value.index === "number"
        && isRpcPairId(value.pair)
        && isRpcLotteryId(value.left)
        && isRpcLotteryId(value.right)
        && (value.response === "left" || value.response === "right" || value.response === "equal" || value.response === "skip")
}

export function computeRepeatedPairChoicesSummary(records: readonly RpcRecord[]): RpcSummary {
    const list = Array.isArray(records) ? records : []
    const comprehension = (list.find((record) => record && record.kind === "comprehension") as RpcComprehensionRecord | undefined) ?? null
    const end = (list.find((record) => record && record.kind === "end") as RpcEndRecord | undefined) ?? null
    // the first record of every decision counts
    const seen = new Set<number>()
    const trials = list.filter(isTrialRecord).filter((record) => {
        if (seen.has(record.index)) return false
        seen.add(record.index)
        return true
    }).sort((a, b) => a.index - b.index)
    const passed = comprehension?.outcome === "passed"
    const answered = passed ? trials : []
    const complete = passed && answered.length === RPC_STRUCTURE.TRIALS
    const counts = rpcCountPairs(answered)
    const strictCount = answered.filter((record) => (record.response === "left" || record.response === "right") && record.chosen !== null).length
    const equalCount = answered.filter((record) => record.response === "equal").length
    const skipCount = answered.length - strictCount - equalCount
    const higherAmountCount = counts.reduce((sum, count) => sum + count.lower, 0)

    let pairDirections: string | null = null
    let directionsDetermined: number | null = null
    let triadResults: string | null = null
    let checkedTriads: number | null = null
    let cycleCount: number | null = null
    if (complete) {
        const directions = new Map<RpcPairId, RpcLotteryId | null>(RPC_PAIRS.map((pair, index) => [pair, rpcDirection(pair, counts[index])]))
        pairDirections = RPC_PAIRS.map((pair) => String(directions.get(pair) ?? "u")).join("")
        directionsDetermined = RPC_PAIRS.filter((pair) => directions.get(pair) !== null).length
        const results = RPC_TRIADS.map((triad) => rpcTriadResult(triad, directions))
        triadResults = results.join("")
        checkedTriads = results.filter((result) => result !== "u").length
        cycleCount = results.filter((result) => result === "c").length
    }
    const hasDecidable = complete ? (checkedTriads ?? 0) > 0 : null
    const hasCycle = complete ? (cycleCount ?? 0) > 0 : null
    const repeat = end?.repeat === true
    const resultReason: RpcResultReason = repeat
        ? "repeat"
        : !passed
            ? "comprehension"
            : !complete
                ? "incomplete"
                : hasDecidable
                    ? "valid"
                    : "noDecidable"
    const msValues = answered.map((record) => record.rtMs).filter((value) => Number.isFinite(value))
    const median = medianOrNull(msValues)

    return {
        language: end?.language ?? null,
        materialVersion: end?.materialVersion ?? null,
        seed: end && isSeed(end.seed) ? end.seed : null,
        comprehension: comprehension?.outcome ?? null,
        comprehensionAttempts: comprehension?.attempts ?? null,
        comprehensionFirst: comprehension?.firstAnswer ?? null,
        comprehensionSecond: comprehension?.secondAnswer ?? null,
        comprehensionMs: comprehension ? Math.round(comprehension.ms) : null,
        trialsAnswered: answered.length,
        complete,
        strictCount,
        equalCount,
        skipCount,
        higherAmountCount,
        trialOrder: answered.length > 0 ? bySection(answered, (record) => `${record.left}${record.right}`, ".") : null,
        trialResponses: answered.length > 0 ? bySection(answered, responseCode, "") : null,
        trialMs: answered.length > 0 ? bySection(answered, (record) => String(Math.min(MAX_MS, Math.max(0, Math.round(record.rtMs)))), ",") : null,
        pairCounts: answered.length > 0 ? formatRpcPairCounts(counts) : null,
        pairDirections,
        directionsDetermined,
        triadResults,
        checkedTriads,
        cycleCount,
        hasDecidable,
        hasCycle,
        cyclePct: complete && hasDecidable ? (hasCycle ? 100 : 0) : null,
        medianDecisionMs: median === null ? null : Math.round(median),
        durationSec: end?.durationSec ?? null,
        pauseSec: end ? Math.round(end.pauseSec) : null,
        repeat,
        // a repeated run is kept apart (repeatMarker.ts) and out of every class figure
        qualityExclude: repeat,
        resultReason,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// --- the class view -------------------------------------------------------------------

// a complete run after a passed comprehension question (the per-pair table and figure)
export function rpcIsComplete(summary: Record<string, unknown>): boolean {
    return summary.complete === true && summary.comprehension === "passed" && summary.repeat !== true
}

// a complete run with at least one decidable triad (the headline's persons)
export function rpcHasDecidable(summary: Record<string, unknown>): boolean {
    return rpcIsComplete(summary) && summary.hasDecidable === true
}

export type RpcAnswerKind = keyof RpcPairCount

// a complete run's answers of one kind per pair (RPC_PAIRS order), or none
export function rpcPairValues(summary: Record<string, unknown>, kind: RpcAnswerKind): Array<number | null> {
    if (!rpcIsComplete(summary)) return RPC_PAIRS.map(() => null)
    const counts = parseRpcPairCounts(summary.pairCounts)
    return counts ? counts.map((count) => count[kind]) : RPC_PAIRS.map(() => null)
}

// a complete run's share (0-100) of its four answers to a pair of one kind
export function rpcPairShare(summary: Record<string, unknown>, pair: RpcPairId, kind: RpcAnswerKind): number | null {
    if (!rpcIsComplete(summary)) return null
    const counts = parseRpcPairCounts(summary.pairCounts)
    const count = counts?.[RPC_PAIRS.indexOf(pair)]
    if (!count) return null
    const total = count.lower + count.higher + count.equal + count.skip
    return total > 0 ? (count[kind] / total) * 100 : null
}

// the class totals of the headline's sentences over the counted runs
export function rpcClassCounts(summaries: ReadonlyArray<Record<string, unknown>>): { complete: number; decidable: number; cycle: number; checked: number; cycles: number } {
    const complete = summaries.filter(rpcIsComplete)
    const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0)
    return {
        complete: complete.length,
        decidable: complete.filter((summary) => summary.hasDecidable === true).length,
        cycle: complete.filter((summary) => summary.hasDecidable === true && summary.hasCycle === true).length,
        checked: complete.reduce((sum, summary) => sum + number(summary.checkedTriads), 0),
        cycles: complete.reduce((sum, summary) => sum + number(summary.cycleCount), 0)
    }
}

// --- simulation (rehearsal, the check scripts, the tests) ---------------------------

export interface RpcSimulationProfile {
    comprehension?: RpcComprehensionOutcome
    // "semiorder": the higher amount for lotteries at most `threshold` steps
    // apart, else the higher chance (the pattern Tversky described);
    // "tradeoff": a smooth personal trade-off between amount and chance
    style?: "semiorder" | "tradeoff"
    threshold?: number
    // the chance of a strict answer against the style
    noise?: number
    equalRate?: number
    skipRate?: number
    repeat?: boolean
    language?: RpcLanguage
}

function logistic(value: number): number {
    return 1 / (1 + Math.exp(-value))
}

// records of a fresh run of a synthetic person (the same shape as the runner's)
export function simulateRpcRecords(random: () => number, profile: RpcSimulationProfile = {}): RpcRecord[] {
    const language = profile.language ?? "en"
    const seed = drawSeed(random)
    const outcome = profile.comprehension ?? "passed"
    const comprehension: RpcComprehensionRecord = outcome === "passed"
        ? { kind: "comprehension", isPractice: true, firstAnswer: "20", secondAnswer: null, attempts: 1, outcome, ms: Math.round(6000 + random() * 12000) }
        : outcome === "failed"
            ? { kind: "comprehension", isPractice: true, firstAnswer: "50", secondAnswer: "80", attempts: 2, outcome, ms: Math.round(12000 + random() * 15000) }
            : { kind: "comprehension", isPractice: true, firstAnswer: "skipped", secondAnswer: null, attempts: 1, outcome, ms: Math.round(3000 + random() * 5000) }
    const end = (durationSec: number | null): RpcEndRecord => ({
        kind: "end",
        seed,
        language,
        materialVersion: rpcMaterialVersion(language),
        repeat: profile.repeat === true,
        durationSec,
        pauseSec: Math.round(random() * 20)
    })
    if (outcome !== "passed") return [comprehension, end(null)]
    const style = profile.style ?? (random() < 0.35 ? "semiorder" : "tradeoff")
    const threshold = profile.threshold ?? (random() < 0.6 ? 1 : 2)
    const noise = profile.noise ?? 0.05 + random() * 0.15
    const equalRate = profile.equalRate ?? random() * 0.08
    const skipRate = profile.skipRate ?? (random() < 0.15 ? 0.03 : 0)
    // tradeoff: the chance to take the higher chance grows with the distance
    const bias = -0.8 + random() * 1.6
    const slope = 0.4 + random() * 0.8
    const trials: RpcTrialRecord[] = []
    let totalMs = 0
    for (const item of buildRpcSchedule(seed)) {
        const [lower, higher] = rpcPairLotteries(item.pair)
        const distance = higher - lower
        const draw = random()
        let response: RpcResponse
        let chosen: RpcLotteryId | null = null
        if (draw < skipRate) {
            response = "skip"
        } else if (draw < skipRate + equalRate) {
            response = "equal"
        } else {
            const pHigherChance = style === "semiorder"
                ? (distance <= threshold ? noise : 1 - noise)
                : logistic(bias + slope * (distance - 2))
            chosen = random() < pHigherChance ? higher : lower
            response = chosen === item.left ? "left" : "right"
        }
        const rtMs = Math.round(1500 + random() * 5000 + (response === "equal" ? 1500 : 0))
        totalMs += rtMs
        trials.push({ kind: "trial", index: item.index, section: item.section, position: item.position, pair: item.pair, left: item.left, right: item.right, response, chosen, rtMs })
    }
    return [comprehension, ...trials, end(Math.round(totalMs / 1000))]
}

// Rehearsal: a synthetic student runs the task afresh (a comprehension
// question failed now and then, persons with Tversky's pattern and persons
// with a smooth trade-off, a few equal and skipped answers), scored by the
// task's own summary, so the strings, the directions, the triads and the
// headline agree; the language and the material stay the seed's
export function reconcileSimulatedRepeatedPairChoicesSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const language: RpcLanguage = seed.language === "de" ? "de" : "en"
    const draw = random()
    const comprehension: RpcComprehensionOutcome = draw < 0.04 ? "failed" : draw < 0.06 ? "skipped" : "passed"
    const records = simulateRpcRecords(random, { comprehension, language })
    return { ...variant, ...computeRepeatedPairChoicesSummary(records) }
}
