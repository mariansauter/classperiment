// Transitive inference: learning a hidden order (transitive_inference,
// v0.16.9): the rank draw, the learning blocks and the test halves under
// their side and pair rules, the learning criterion, the records, the
// per-person summary with the encoded trial strings, the helpers of the
// class view and the simulation reconciler. Shared by the runner
// (transitive_inference.tsx), the presenter, the rehearsal and the unit
// tests; no React.
//
// Learning: blocks of 20 (each neighbouring pair AB, BC, CD, DE, EF four
// times, the higher name twice left and twice right), no pair twice in a
// row and at most three higher names on the same side in a row, across the
// block boundaries too. The criterion is computed from the learning data
// only: learning ends after the first block from block 2 on where both of
// the last two completed blocks have at least 17 of 20 correct and at least
// 3 of 4 for every pair (a timeout or a voided question is not correct);
// after block 4 it ends anyway. The test: two halves of 24 (each inner pair
// BD, BE, CE four times, 2 left / 2 right; each trained neighbour and each
// endpoint pair once, 6 left / 6 right in half 1, every side reversed in
// half 2), no pair twice in a row and at most three equal correct sides in
// a row, across the halfway point too.
//
// Per person: innerPct = the mean of the three inner-pair rates (correct of
// 8, a timeout counts as wrong and stays in the denominator), neighbourPct
// (of 10) and endpointPct (of 14) apart, the first encounter with each inner
// pair (of 3), the distance in accuracy (BE minus the mean of BD and CE) and
// in time (the median of the correct answers per inner pair; distance 2 =
// the mean of the BD and CE medians, distance 3 = the BE median; only with
// at least 4 correct answers in each of the three pairs). More than 9 test
// timeouts make every test value individual only (testValid false); the run
// stays in the learning statistics. Aborted, interrupted and repeated runs
// and runs without all test trials carry qualityExclude: out of every class
// figure, counted apart.

import type { TaskRunContext } from "./runContext"
import { TI_STRUCTURE, TI_THRESHOLDS } from "./taskMetadata"
import { TI_PRACTICE } from "./transitiveInferenceMaterials"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, seededRandom, type SequenceConstraints } from "./taskSequence"
import {
    TI_ENDPOINT_PAIRS,
    TI_INNER_PAIRS,
    TI_NAMES,
    TI_NEIGHBOUR_PAIRS,
    TI_PRACTICE_PAIR_ID,
    TI_RANKS,
    TI_TEST_PAIRS,
    tiMaterialVersion,
    tiPairById,
    type TiName,
    type TiPairType,
    type TiRank
} from "./transitiveInferenceMaterials"

export type TiSide = "L" | "R"

// --- the ranking ----------------------------------------------------------------

// a uniform draw of the six names to the six ranks (Fisher-Yates): the
// first name ranks highest (A), the last lowest (F)
export function drawRankOrder(random: () => number = Math.random): TiName[] {
    const order = [...TI_NAMES]
    for (let index = order.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[order[index], order[swap]] = [order[swap], order[index]]
    }
    return order
}

// six different names of the material in rank order
export function isRankOrder(value: unknown): value is TiName[] {
    return Array.isArray(value)
        && value.length === TI_NAMES.length
        && value.every((name) => (TI_NAMES as readonly string[]).includes(name))
        && new Set(value).size === TI_NAMES.length
}

// "Pali>Naro>Sefi>Tumo>Loda>Veku": the names from rank A to rank F
export function formatRankOrder(order: readonly string[]): string {
    return order.join(">")
}

export function parseRankOrder(value: unknown): TiName[] | null {
    if (typeof value !== "string") return null
    const order = value.split(">")
    return isRankOrder(order) ? order : null
}

export function nameOfRank(order: readonly string[], rank: TiRank): string {
    return order[TI_RANKS.indexOf(rank)] ?? ""
}

// the two names of a pair (the higher first), or the practice pair (Japanese
// pages hand in their own, tiPracticeFor)
export function namesOfPair(
    order: readonly string[],
    pairId: string,
    practice: { higher: string; lower: string } = TI_PRACTICE
): { higher: string; lower: string } {
    if (pairId === TI_PRACTICE_PAIR_ID) return { higher: practice.higher, lower: practice.lower }
    const pair = tiPairById(pairId)
    if (!pair) return { higher: "", lower: "" }
    return { higher: nameOfRank(order, pair.higher), lower: nameOfRank(order, pair.lower) }
}

// the names as they stand on the cards: the higher name on its side
export function cardsOf(names: { higher: string; lower: string }, higherSide: TiSide): { left: string; right: string } {
    return higherSide === "L" ? { left: names.higher, right: names.lower } : { left: names.lower, right: names.higher }
}

// --- the run kept in the tab ----------------------------------------------------

// The drawn ranking of a run and whether its learning phase began, kept in
// the tab's sessionStorage: a reload keeps the ranking, and a new start
// after the learning began is a restart. In a session the key is the scope
// of the repeat marker (repeatMarker.ts): the session, its run and the
// rehearsal lane, so a reset of the session or another session in the same
// tab starts clean (a new draw, no restart). /try keys it by the page.
export const TI_RUN_STORAGE_PREFIX = "classperiment.ti-run:"

export function tiRunStorageKey(context: TaskRunContext | null | undefined, path: string): string {
    if (context?.kind === "session" && context.sessionCode) {
        return `${TI_RUN_STORAGE_PREFIX}session:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
    }
    return `${TI_RUN_STORAGE_PREFIX}path:${path}`
}

export interface TiStoredRun {
    order: TiName[]
    // the learning phase began: a new start of the runner is a restart
    started: boolean
}

export function parseTiStoredRun(raw: string | null | undefined): TiStoredRun | null {
    if (!raw) return null
    try {
        const parsed = JSON.parse(raw) as Partial<TiStoredRun> | null
        return parsed && isRankOrder(parsed.order) ? { order: parsed.order, started: parsed.started === true } : null
    } catch {
        return null
    }
}

// the tab's storage as far as the run needs it (sessionStorage; the tests pass their own)
export type TiRunStore = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">

export function tiWriteRun(store: TiRunStore | null, key: string, run: TiStoredRun): void {
    try {
        store?.setItem(key, JSON.stringify(run))
    } catch {
        // blocked or full: the ranking lives in memory only (a reload draws again)
    }
}

export function tiClearRun(store: TiRunStore | null, key: string): void {
    try {
        store?.removeItem(key)
    } catch {
        // blocked: nothing stored
    }
}

// the run a runner starts with: the ranking stored under this run's key (a
// reload keeps it; a restart when its learning phase had begun), else a new
// uniform draw, stored, while the entries of other runs in the tab go
export function tiLoadRun(store: TiRunStore | null, key: string, draw: () => TiName[] = drawRankOrder): { order: TiName[]; reloadRestart: boolean } {
    let stored: TiStoredRun | null = null
    try {
        stored = parseTiStoredRun(store?.getItem(key))
    } catch {
        stored = null
    }
    if (stored) return { order: stored.order, reloadRestart: stored.started }
    const order = draw()
    try {
        for (let index = (store?.length ?? 0) - 1; index >= 0; index--) {
            const name = store?.key(index)
            if (name && name !== key && name.startsWith(TI_RUN_STORAGE_PREFIX)) store?.removeItem(name)
        }
    } catch {
        // blocked: nothing to tidy
    }
    tiWriteRun(store, key, { order, started: false })
    return { order, reloadRestart: false }
}

// a repeat (prior exposure): the session run's marker on the device, or a
// restart after a reload in a session; /try has no class and no flag
export function tiIsRepeat(context: TaskRunContext | null | undefined, markerSet: boolean, reloadRestart: boolean): boolean {
    if (context?.kind !== "session") return false
    return markerSet || reloadRestart
}

// --- the orders -----------------------------------------------------------------

export interface TiSequenceItem {
    pair: string
    higherSide: TiSide
}

export interface TiTestItem extends TiSequenceItem {
    type: TiPairType
    half: 1 | 2
}

// no pair twice in a row; at most three equal correct sides in a row
export const TI_SEQUENCE_CONSTRAINTS: SequenceConstraints<TiSequenceItem> = {
    noRepeat: [(item) => item.pair],
    runs: [{ value: (item) => item.higherSide, maxRun: TI_STRUCTURE.MAX_SIDE_RUN }]
}

const TWO_EACH: readonly TiSide[] = ["L", "L", "R", "R"]

// the four practice questions: Zavi twice on the left, twice on the right
export function buildPracticeOrder(random: () => number = Math.random): TiSequenceItem[] {
    const sides = [...TWO_EACH]
    for (let index = sides.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[sides[index], sides[swap]] = [sides[swap], sides[index]]
    }
    return sides.map((side) => ({ pair: TI_PRACTICE_PAIR_ID, higherSide: side }))
}

// one learning block of 20; prefix: the questions of the earlier blocks
// (the rules hold across the boundary)
export function buildLearningBlock(random: () => number = Math.random, prefix: readonly TiSequenceItem[] = []): TiSequenceItem[] {
    const items = TI_NEIGHBOUR_PAIRS.flatMap((pair) => TWO_EACH.map((side) => ({ pair: pair.id, higherSide: side })))
    return arrangeSequence(items, TI_SEQUENCE_CONSTRAINTS, random, { prefix: prefix.slice(-TI_STRUCTURE.MAX_SIDE_RUN) })
}

// the 48 test questions in two halves of 24
export function buildTestHalves(random: () => number = Math.random): { half1: TiTestItem[]; half2: TiTestItem[] } {
    const others = [...TI_NEIGHBOUR_PAIRS, ...TI_ENDPOINT_PAIRS]
    // six of the twelve other pairs with the higher name on the left in half 1
    const sides: TiSide[] = others.map((_, index) => (index < others.length / 2 ? "L" : "R"))
    for (let index = sides.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[sides[index], sides[swap]] = [sides[swap], sides[index]]
    }
    const itemsOf = (half: 1 | 2): TiTestItem[] => [
        ...TI_INNER_PAIRS.flatMap((pair) => TWO_EACH.map((side) => ({ pair: pair.id, higherSide: side, type: pair.type, half }))),
        ...others.map((pair, index) => {
            const first = sides[index]
            return { pair: pair.id, higherSide: half === 1 ? first : (first === "L" ? "R" as const : "L" as const), type: pair.type, half }
        })
    ]
    const half1 = arrangeSequence(itemsOf(1), TI_SEQUENCE_CONSTRAINTS, random)
    const half2 = arrangeSequence(itemsOf(2), TI_SEQUENCE_CONSTRAINTS, random, { prefix: half1.slice(-TI_STRUCTURE.MAX_SIDE_RUN) })
    return { half1, half2 }
}

// the first place (1 to 48) of each inner pair in the test order
export function firstPositionsOf(test: readonly TiSequenceItem[]): Record<string, number | null> {
    return Object.fromEntries(TI_INNER_PAIRS.map((pair) => {
        const index = test.findIndex((item) => item.pair === pair.id)
        return [pair.id, index >= 0 ? index + 1 : null]
    }))
}

// --- records ---------------------------------------------------------------------

export type TiPhase = "practice" | "learning" | "test"
export type TiOutcome = "answer" | "timeout" | "voided"
// why a question on screen was voided: a hidden page, a window without
// focus, or the end dialog opened on it
export type TiVoidReason = "hidden" | "blur" | "abort"
export type TiInputMethod = "key" | "touch" | "mouse" | "pen"
// where a run was ended with "End task"
export type TiRunPhase = "start" | "practice" | "learning" | "test"

export interface TiTrialRecord {
    kind: "trial"
    phase: TiPhase
    isPractice: boolean
    // learning: the block (1 to 4); test: the half (1 or 2); practice: 0
    block: number
    // 1-based place within the block, the half or the practice
    position: number
    // the internal ranks ("BD": B over D) or "ZM" in the practice
    pair: string
    higherSide: TiSide
    outcome: TiOutcome
    response: TiSide | null
    // null for a voided question
    correct: boolean | null
    // from the pair's onset; only for an answer
    rtMs: number | null
    inputMethod: TiInputMethod | null
    voidReason: TiVoidReason | null
    // presses before the answers counted (the first 200 ms), ignored
    earlyPresses: number
}

export interface TiEndRecord {
    kind: "end"
    materialVersion: string
    uiLanguage: string | null
    // the names from rank A to rank F
    rankOrder: string[]
    aborted: boolean
    abortPhase: TiRunPhase | null
    // a question of the learning or the test phase was voided (hidden page,
    // window blur, end dialog): the run is out of the class figures
    interrupted: boolean
    interruptReason: TiVoidReason | null
    interruptPhase: "learning" | "test" | null
    interruptions: number
    // a later start on this device: the repeat marker of the session run,
    // or a reload of an unfinished run in this tab (reloadRestart)
    repeat: boolean
    reloadRestart: boolean
    // from "Start learning" to the end of the run
    durationSec: number | null
}

export type TiRecord = TiTrialRecord | TiEndRecord

export function isTiTrial(record: TiRecord): record is TiTrialRecord {
    return record.kind === "trial"
}

export function isTiEnd(record: TiRecord): record is TiEndRecord {
    return record.kind === "end"
}

// --- the learning criterion -------------------------------------------------------

export interface TiBlockScore {
    block: number
    trials: number
    correct: number
    // correct of 4 per neighbouring pair, in the order AB, BC, CD, DE, EF
    pairCorrect: number[]
    complete: boolean
}

export function scoreLearningBlock(block: number, trials: readonly Pick<TiTrialRecord, "pair" | "correct">[]): TiBlockScore {
    const pairCorrect = TI_NEIGHBOUR_PAIRS.map((pair) => trials.filter((trial) => trial.pair === pair.id && trial.correct === true).length)
    return {
        block,
        trials: trials.length,
        correct: trials.filter((trial) => trial.correct === true).length,
        pairCorrect,
        complete: trials.length === TI_STRUCTURE.BLOCK_TRIALS
    }
}

// one complete block: at least 17 of 20 correct and at least 3 of 4 for every pair
export function blockMeetsCriterion(score: Pick<TiBlockScore, "correct" | "pairCorrect" | "complete">): boolean {
    return score.complete
        && score.correct >= TI_THRESHOLDS.CRITERION_BLOCK_CORRECT
        && score.pairCorrect.length === TI_NEIGHBOUR_PAIRS.length
        && score.pairCorrect.every((count) => count >= TI_THRESHOLDS.CRITERION_PAIR_CORRECT)
}

// the criterion after the completed blocks, in their order: reached at the
// first block from block 2 on whose block and the one before both meet it;
// learning ends then or after block 4
export function criterionAfter(scores: readonly Pick<TiBlockScore, "correct" | "pairCorrect" | "complete">[]): { reached: boolean; block: number | null; ended: boolean } {
    for (let index = 1; index < scores.length && index < TI_STRUCTURE.MAX_BLOCKS; index++) {
        if (blockMeetsCriterion(scores[index - 1]) && blockMeetsCriterion(scores[index])) {
            return { reached: true, block: index + 1, ended: true }
        }
    }
    return { reached: false, block: null, ended: scores.length >= TI_STRUCTURE.MAX_BLOCKS }
}

// --- the trial strings (CSV) ----------------------------------------------------------

const TYPE_CODE: Record<TiPairType, string> = { neighbour: "n", inner: "i", endpoint: "e" }

function responseCode(trial: Pick<TiTrialRecord, "outcome" | "response">): string {
    if (trial.outcome === "voided") return "x"
    if (trial.outcome === "timeout" || !trial.response) return "-"
    return trial.response
}

function accuracyCode(trial: Pick<TiTrialRecord, "outcome" | "correct">): string {
    if (trial.outcome === "voided") return "x"
    return trial.correct === true ? "1" : "0"
}

function rtCode(trial: Pick<TiTrialRecord, "rtMs">): string {
    return typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs) ? String(Math.round(trial.rtMs)) : "-"
}

// a practice or learning question: "AB:L:R:0:812" = pair (higher rank
// first; "ZM" in the practice), the side of the higher name, the answer
// (L, R, - no answer within 4 s, x voided), correct (1, 0, x voided), the
// time from the onset in ms (- without an answer)
export function encodeLearningTrial(trial: Pick<TiTrialRecord, "pair" | "higherSide" | "outcome" | "response" | "correct" | "rtMs">): string {
    return `${trial.pair}:${trial.higherSide}:${responseCode(trial)}:${accuracyCode(trial)}:${rtCode(trial)}`
}

// a test question: "BD:i:L:L:1:1034" = pair, its kind (n trained
// neighbour, i inner, e with an endpoint), then as a learning question
export function encodeTestTrial(trial: Pick<TiTrialRecord, "pair" | "higherSide" | "outcome" | "response" | "correct" | "rtMs">): string {
    const type = tiPairById(trial.pair)?.type
    return `${trial.pair}:${type ? TYPE_CODE[type] : "?"}:${trial.higherSide}:${responseCode(trial)}:${accuracyCode(trial)}:${rtCode(trial)}`
}

export interface TiDecodedTrial {
    pair: string
    type: TiPairType | null
    higherSide: TiSide
    outcome: TiOutcome
    response: TiSide | null
    correct: boolean | null
    rtMs: number | null
}

// a trial string of the summary back into its questions (the guide
// documents the format); unreadable entries are left out
export function decodeTiTrials(value: unknown): TiDecodedTrial[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): TiDecodedTrial[] => {
        const match = /^([A-FZM]{2})(?::([nie]))?:([LR]):([LR\-x]):([10x]):(\d+|-)$/.exec(part)
        if (!match) return []
        const type = match[2] === "n" ? "neighbour" : match[2] === "i" ? "inner" : match[2] === "e" ? "endpoint" : null
        const outcome: TiOutcome = match[4] === "x" ? "voided" : match[4] === "-" ? "timeout" : "answer"
        return [{
            pair: match[1],
            type,
            higherSide: match[3] as TiSide,
            outcome,
            response: outcome === "answer" ? match[4] as TiSide : null,
            correct: match[5] === "x" ? null : match[5] === "1",
            rtMs: match[6] === "-" ? null : Number(match[6])
        }]
    })
}

// --- the summary --------------------------------------------------------------------

export interface TiSummary {
    materialVersion: string
    uiLanguage: string | null
    // the names from rank A to rank F, "Pali>Naro>…"
    rankOrder: string | null
    // the four practice questions were done; correct of 4 (not scored)
    practiced: boolean
    practiceCorrect: number | null
    // learning: completed blocks (0 to 4), correct of 20 per block ("15|18"),
    // correct of 4 per pair and block ("3,3,2,4,3|4,4,3,3,4", AB to EF), the
    // accuracy over the completed blocks, the questions without an answer
    blocksCompleted: number
    blockCorrect: string | null
    blockPairCorrect: string | null
    learnAccPct: number | null
    learnTimeouts: number
    // learning questions voided by an interruption (never shown again)
    learnVoided: number
    // from the learning data only; null when learning did not end (an
    // earlier "End task")
    criterionReached: boolean | null
    criterionBlock: number | null
    learningComplete: boolean
    // all 48 test questions were shown (answered, timed out or voided)
    testComplete: boolean
    // complete with at most 9 timeouts: the test values enter the class figures
    testValid: boolean
    testTimeouts: number
    testVoided: number
    // the primary transfer value and its pairs, the controls (percent; null
    // without a complete test)
    innerPct: number | null
    innerBDPct: number | null
    innerBEPct: number | null
    innerCEPct: number | null
    neighbourPct: number | null
    endpointPct: number | null
    // the first question of each inner pair correct (0 to 3), and the places
    firstEncounterCorrect: number | null
    firstPositions: string | null
    // BE minus the mean of BD and CE (points)
    distanceAccDelta: number | null
    // medians of the correct answers per inner pair (ms), the two distances
    // and their difference (distance 2 minus distance 3), the latter three
    // only with at least 4 correct answers in each inner pair (rtEligible)
    rtBDMedian: number | null
    rtBEMedian: number | null
    rtCEMedian: number | null
    rtDist2: number | null
    rtDist3: number | null
    rtDistanceAdvantage: number | null
    rtEligible: boolean
    aborted: boolean
    abortPhase: TiRunPhase | null
    interrupted: boolean
    interruptReason: TiVoidReason | null
    interruptPhase: "learning" | "test" | null
    interruptions: number
    repeat: boolean
    reloadRestart: boolean
    earlyPresses: number
    durationSec: number | null
    // read by the server (qualityExclusion.ts): aborted, interrupted and
    // repeated runs and runs without all test trials stay out of every class
    // figure and are counted apart
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
    // the questions in their order (encodeLearningTrial, encodeTestTrial)
    trialsPractice: string | null
    trialsLearn1: string | null
    trialsLearn2: string | null
    trialsLearn3: string | null
    trialsLearn4: string | null
    trialsTestH1: string | null
    trialsTestH2: string | null
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

function percentOf(correct: number, of: number): number | null {
    return of > 0 ? round((correct / of) * 100, 1) : null
}

const byPlace = (a: TiTrialRecord, b: TiTrialRecord) => (a.block - b.block) || (a.position - b.position)

export function computeTransitiveInferenceSummary(records: readonly TiRecord[]): TiSummary {
    const end = records.find(isTiEnd) ?? null
    const trials = records.filter(isTiTrial)
    const practice = trials.filter((trial) => trial.phase === "practice").sort(byPlace)
    const learning = trials.filter((trial) => trial.phase === "learning").sort(byPlace)
    const test = trials.filter((trial) => trial.phase === "test").sort(byPlace)
    const aborted = end?.aborted === true
    const interrupted = end?.interrupted === true
    const repeat = end?.repeat === true

    // learning: the blocks in their order
    const blockNumbers = [...new Set(learning.map((trial) => trial.block))].sort((a, b) => a - b)
    const scores = blockNumbers.map((block) => scoreLearningBlock(block, learning.filter((trial) => trial.block === block)))
    const completed = scores.filter((score) => score.complete)
    const criterion = criterionAfter(completed)
    const learningComplete = criterion.ended
    const completedTrials = completed.reduce((sum, score) => sum + score.trials, 0)
    const completedCorrect = completed.reduce((sum, score) => sum + score.correct, 0)

    // the test: complete only with all 48 questions and without an end by "End task"
    const testComplete = !aborted && test.length === TI_STRUCTURE.TEST_TRIALS
    const correctOf = (pairIds: readonly string[]) => test.filter((trial) => pairIds.includes(trial.pair) && trial.correct === true).length
    const innerRate = (pairId: string) => (testComplete ? percentOf(correctOf([pairId]), TI_STRUCTURE.INNER_PER_PAIR) : null)
    const innerBDPct = innerRate("BD")
    const innerBEPct = innerRate("BE")
    const innerCEPct = innerRate("CE")
    const innerPct = innerBDPct !== null && innerBEPct !== null && innerCEPct !== null ? round((innerBDPct + innerBEPct + innerCEPct) / 3, 1) : null
    const neighbourIds = TI_NEIGHBOUR_PAIRS.map((pair) => pair.id)
    const endpointIds = TI_ENDPOINT_PAIRS.map((pair) => pair.id)
    const testTimeouts = test.filter((trial) => trial.outcome === "timeout").length
    const testVoided = test.filter((trial) => trial.outcome === "voided").length
    const testOrder = [...test]
    const firstPositions = firstPositionsOf(testOrder)
    const firstEncounterCorrect = testComplete
        ? TI_INNER_PAIRS.filter((pair) => {
            const first = testOrder.find((trial) => trial.pair === pair.id)
            return first?.correct === true
        }).length
        : null
    const correctTimes = (pairId: string) => test
        .filter((trial) => trial.pair === pairId && trial.outcome === "answer" && trial.correct === true && typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs))
        .map((trial) => trial.rtMs as number)
    const timesBD = correctTimes("BD")
    const timesBE = correctTimes("BE")
    const timesCE = correctTimes("CE")
    const rtEligible = testComplete && [timesBD, timesBE, timesCE].every((times) => times.length >= TI_THRESHOLDS.RT_MIN_CORRECT)
    const rtBDMedian = testComplete ? round(medianOrNull(timesBD), 0) : null
    const rtBEMedian = testComplete ? round(medianOrNull(timesBE), 0) : null
    const rtCEMedian = testComplete ? round(medianOrNull(timesCE), 0) : null
    const rtDist2 = rtEligible && rtBDMedian !== null && rtCEMedian !== null ? round((rtBDMedian + rtCEMedian) / 2, 1) : null
    const rtDist3 = rtEligible ? rtBEMedian : null
    const learnString = (block: number) => {
        const items = learning.filter((trial) => trial.block === block)
        return items.length > 0 ? items.map(encodeLearningTrial).join("|") : null
    }
    const testString = (half: number) => {
        const items = test.filter((trial) => trial.block === half)
        return items.length > 0 ? items.map(encodeTestTrial).join("|") : null
    }
    const practiceCorrect = practice.length > 0 ? practice.filter((trial) => trial.correct === true).length : null
    const rankOrder = end && isRankOrder(end.rankOrder) ? formatRankOrder(end.rankOrder) : null

    return {
        materialVersion: end?.materialVersion ?? tiMaterialVersion(end?.uiLanguage),
        uiLanguage: end?.uiLanguage ?? null,
        rankOrder,
        practiced: practice.length === TI_STRUCTURE.PRACTICE_TRIALS,
        practiceCorrect,
        blocksCompleted: completed.length,
        blockCorrect: completed.length > 0 ? completed.map((score) => score.correct).join("|") : null,
        blockPairCorrect: completed.length > 0 ? completed.map((score) => score.pairCorrect.join(",")).join("|") : null,
        learnAccPct: percentOf(completedCorrect, completedTrials),
        learnTimeouts: learning.filter((trial) => trial.outcome === "timeout").length,
        learnVoided: learning.filter((trial) => trial.outcome === "voided").length,
        criterionReached: learningComplete ? criterion.reached : null,
        criterionBlock: criterion.block,
        learningComplete,
        testComplete,
        testValid: testComplete && testTimeouts <= TI_THRESHOLDS.MAX_TEST_TIMEOUTS,
        testTimeouts,
        testVoided,
        innerPct,
        innerBDPct,
        innerBEPct,
        innerCEPct,
        neighbourPct: testComplete ? percentOf(correctOf(neighbourIds), TI_NEIGHBOUR_PAIRS.length * TI_STRUCTURE.OTHER_PER_PAIR) : null,
        endpointPct: testComplete ? percentOf(correctOf(endpointIds), TI_ENDPOINT_PAIRS.length * TI_STRUCTURE.OTHER_PER_PAIR) : null,
        firstEncounterCorrect,
        firstPositions: test.length > 0 ? TI_INNER_PAIRS.map((pair) => `${pair.id}:${firstPositions[pair.id] ?? "-"}`).join("|") : null,
        distanceAccDelta: innerBDPct !== null && innerBEPct !== null && innerCEPct !== null ? round(innerBEPct - (innerBDPct + innerCEPct) / 2, 1) : null,
        rtBDMedian,
        rtBEMedian,
        rtCEMedian,
        rtDist2,
        rtDist3,
        rtDistanceAdvantage: rtDist2 !== null && rtDist3 !== null ? round(rtDist2 - rtDist3, 1) : null,
        rtEligible,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        interrupted,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        interruptions: end?.interruptions ?? 0,
        repeat,
        reloadRestart: end?.reloadRestart === true,
        earlyPresses: [...learning, ...test].reduce((sum, trial) => sum + (trial.earlyPresses ?? 0), 0),
        durationSec: typeof end?.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.round(end.durationSec) : null,
        qualityExclude: aborted || interrupted || repeat || !testComplete,
        suspectCount: 0,
        timeoutRate: 0,
        trialsPractice: practice.length > 0 ? practice.map(encodeLearningTrial).join("|") : null,
        trialsLearn1: learnString(1),
        trialsLearn2: learnString(2),
        trialsLearn3: learnString(3),
        trialsLearn4: learnString(4),
        trialsTestH1: testString(1),
        trialsTestH2: testString(2)
    }
}

// --- the class view ------------------------------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// the descriptive group of a counted run: the learning criterion reached or
// not (a run whose learning did not end has none)
export function tiCriterionLevel(summary: Record<string, unknown>): "reached" | "notReached" | null {
    if (summary.criterionReached === true) return "reached"
    if (summary.criterionReached === false) return "notReached"
    return null
}

// a test value that enters the class figures: a complete test with at most
// 9 timeouts of a run that is not left out
export function tiTestValue(summary: Record<string, unknown>, key: string): number | null {
    if (summary.testValid !== true || summary.qualityExclude === true) return null
    const value = summary[key]
    return isFiniteNumber(value) ? value : null
}

export function tiInGroup(summary: Record<string, unknown>, level: "reached" | "notReached"): boolean {
    return tiCriterionLevel(summary) === level && summary.testValid === true && summary.qualityExclude !== true
}

// a person of the time comparison: at least 4 correct answers in each inner pair
export function hasTiRtComparison(summary: Record<string, unknown>): boolean {
    return summary.testValid === true && summary.rtEligible === true && isFiniteNumber(summary.rtDistanceAdvantage)
}

// --- rehearsal --------------------------------------------------------------------------

export interface TiSimulationProfile {
    // the chance of a correct answer in learning block 1 and its gain per block
    learnStart: number
    learnGain: number
    // the chance of a correct answer in the test by kind; BE above BD and CE
    // by distanceGain
    inner: number
    distanceGain: number
    neighbour: number
    endpoint: number
    // the chance of no answer within 4 s
    timeout: number
    // the typical times of correct answers (ms) at distance 1, 2, 3 and with an endpoint
    rtNeighbour: number
    rtDist2: number
    rtDist3: number
    rtEndpoint: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

function simulatedTime(random: () => number, typical: number): number {
    return Math.max(250, Math.min(3900, Math.round(typical * Math.exp(0.25 * gaussian(random)))))
}

// a complete simulated run (practice, learning until the criterion or block
// 4, the test) of one person, as the runner records it
export function simulateTiRecords(random: () => number, profile: TiSimulationProfile, options: { uiLanguage?: string; rankOrder?: string[] } = {}): TiRecord[] {
    const records: TiRecord[] = []
    const answer = (phase: TiPhase, block: number, position: number, item: TiSequenceItem, chance: number, typical: number) => {
        if (random() < profile.timeout) {
            records.push({ kind: "trial", phase, isPractice: phase === "practice", block, position, pair: item.pair, higherSide: item.higherSide, outcome: "timeout", response: null, correct: false, rtMs: null, inputMethod: null, voidReason: null, earlyPresses: 0 })
            return false
        }
        const correct = random() < chance
        const response: TiSide = correct ? item.higherSide : (item.higherSide === "L" ? "R" : "L")
        records.push({ kind: "trial", phase, isPractice: phase === "practice", block, position, pair: item.pair, higherSide: item.higherSide, outcome: "answer", response, correct, rtMs: simulatedTime(random, correct ? typical : typical * 1.15), inputMethod: "key", voidReason: null, earlyPresses: 0 })
        return correct
    }
    buildPracticeOrder(random).forEach((item, index) => answer("practice", 0, index + 1, item, 0.95, 900))
    const scores: TiBlockScore[] = []
    let previous: TiSequenceItem[] = []
    for (let block = 1; block <= TI_STRUCTURE.MAX_BLOCKS; block++) {
        const order = buildLearningBlock(random, previous)
        const chance = Math.min(0.99, profile.learnStart + profile.learnGain * (block - 1))
        order.forEach((item, index) => answer("learning", block, index + 1, item, chance, profile.rtNeighbour))
        scores.push(scoreLearningBlock(block, records.filter((record): record is TiTrialRecord => isTiTrial(record) && record.phase === "learning" && record.block === block)))
        previous = [...previous, ...order]
        if (criterionAfter(scores).ended) break
    }
    const { half1, half2 } = buildTestHalves(random)
    for (const item of [...half1, ...half2]) {
        const pair = tiPairById(item.pair)
        const chance = item.type === "inner"
            ? Math.min(0.99, profile.inner + (pair?.distance === 3 ? profile.distanceGain : 0))
            : item.type === "neighbour" ? profile.neighbour : profile.endpoint
        const typical = item.type === "inner" ? (pair?.distance === 3 ? profile.rtDist3 : profile.rtDist2) : item.type === "neighbour" ? profile.rtNeighbour : profile.rtEndpoint
        const position = item.half === 1 ? half1.indexOf(item) + 1 : half2.indexOf(item) + 1
        answer("test", item.half, position, item, chance, typical)
    }
    const uiLanguage = options.uiLanguage ?? "en"
    records.push({
        kind: "end",
        materialVersion: tiMaterialVersion(uiLanguage),
        uiLanguage,
        rankOrder: options.rankOrder && isRankOrder(options.rankOrder) ? [...options.rankOrder] : drawRankOrder(random),
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptReason: null,
        interruptPhase: null,
        interruptions: 0,
        repeat: false,
        reloadRestart: false,
        durationSec: 300 + Math.round(random() * 180)
    })
    return records
}

// a plausible person: most learn the neighbours well within two to four
// blocks; those who do transfer well to the inner pairs (BE a little more
// often than BD and CE, and a little faster), the others less so; the
// endpoint pairs are easy; now and then a person with many timeouts
export function drawTiSimulationProfile(random: () => number): TiSimulationProfile {
    const skill = random()
    const slow = random() < 0.06
    return {
        learnStart: 0.55 + 0.35 * skill,
        learnGain: 0.04 + 0.1 * skill,
        inner: 0.48 + 0.45 * skill,
        distanceGain: 0.04 + 0.06 * random(),
        neighbour: 0.7 + 0.28 * skill,
        endpoint: 0.82 + 0.16 * random(),
        timeout: slow ? 0.25 : 0.01,
        rtNeighbour: 900 + 400 * random(),
        rtDist2: 1100 + 500 * random(),
        rtDist3: 1000 + 450 * random(),
        rtEndpoint: 850 + 350 * random()
    }
}

// "Simulate class": every synthetic student is a fresh complete run, scored
// by the task's own summary, so the criterion, the blocks, the test values,
// the times and the trial strings agree. The seed's language is kept.
export function reconcileSimulatedTransitiveInferenceSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    const records = simulateTiRecords(seededRandom(drawSeed(random)), drawTiSimulationProfile(random), { uiLanguage })
    return { ...computeTransitiveInferenceSummary(records) }
}

// --- helpers for the result page ----------------------------------------------------------

// the correct answers of 20 per completed block
export function parseBlockCorrect(value: unknown): number[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").map(Number).filter((count) => Number.isInteger(count) && count >= 0 && count <= TI_STRUCTURE.BLOCK_TRIALS)
}

export const TI_DISTANCE_OF: Readonly<Record<string, number>> = Object.fromEntries(TI_TEST_PAIRS.map((pair) => [pair.id, pair.distance]))

