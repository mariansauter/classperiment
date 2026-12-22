// Retrieval-induced forgetting (retrieval_induced_forgetting, v0.19.2),
// shown to students as "Categories and examples": the list versions and the
// roles of the words, the seeded plan (study cycles, interim rounds, the two
// parts of the final quiz), the options of the shared cued-recall scorer,
// the outcome codes and their compact strings, the records, the per-person
// summary, the comparability rule with its reasons, the version balance, the
// class values per word, the schedules, the duration and the simulation
// reconciler, shared by the runner (retrieval_induced_forgetting.tsx), the
// presenter (retrievalInducedForgettingPresenter.ts), "Simulate class" and
// the unit tests.
//
// A classroom version of the retrieval-practice paradigm after Anderson,
// Bjork & Bjork (1994). Within each person 2 x 2: the category practised
// or not x the half of its words asked in the interim quiz or the other
// half, so four conditions of six words: Rp+ (practised), Rp- (unpractised
// words of the practised categories), Nrp- (the comparison words for Rp-:
// unpractised categories, the set with the same number as Rp-, asked in the
// same part of the final quiz) and Nrp+ (the comparison words for Rp+). Per
// condition: the share recalled (codes c and f) over its valid questions
// (every code but h). The headline: Nrp- minus Rp- in percentage points;
// beside it the practice benefit Rp+ minus Nrp+ (never called a testing
// effect: there is no restudy condition). Nobody is excluded for the result
// or its direction; the seven reasons of rifExclusionReason take a run out of
// the comparison (it stays in the CSV).
//
// The outcome codes are the shared set of the Batch 5 cued-recall scorer
// (scoreCuedAnswer, src/lib/tasks/cuedRecallLogic.ts, Lane C5; the same set
// as entry 43): c correct (exact after the normalisation, base form or an
// accepted variant, in either reading: the whole input, or the stem plus the
// input), f correct only by the typo rule, o the named competitor (never in
// this task), w another word shown in this run, u any other single word or
// an ambiguous typo, n an empty submit, t the time ran out without a
// scorable single word; h (a hidden page) is set by the runner only. No
// typed text is kept in a record or the summary: only the codes.

import {
    isRifLanguage,
    RIF_ITEM_IDS,
    RIF_MATERIALS,
    isRifReplacedItem,
    isRifRetiredVersion,
    RIF_RETIRED_TASK_VERSION,
    rifItems,
    rifShownWords,
    rifVariantsOf,
    type RifItem,
    type RifLanguage,
    type RifMaterial
} from "./retrievalInducedForgettingMaterials"
import {
    RETRIEVAL_INDUCED_FORGETTING_TASK_VERSION,
    RIF_LIST_VERSIONS,
    RIF_MATERIAL_VERSIONS,
    RIF_STRUCTURE,
    RIF_THRESHOLDS,
    RIF_TIMING
} from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, isSeed, seededRandom } from "./taskSequence"

// --- list versions and roles -------------------------------------------------------------------

export type RifListVersion = (typeof RIF_LIST_VERSIONS)[number]
export type RifRole = "rpPlus" | "rpMinus" | "nrpPlus" | "nrpMinus"
export const RIF_ROLES: readonly RifRole[] = ["rpPlus", "rpMinus", "nrpPlus", "nrpMinus"]

export function isRifListVersion(value: unknown): value is RifListVersion {
    return typeof value === "string" && (RIF_LIST_VERSIONS as readonly string[]).includes(value)
}

// the version the server assigned, else a draw (/try draws with
// drawAssignment before the run; a page without an answer draws here)
export function rifListVersionFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): RifListVersion {
    const level = assignment?.listVersion
    if (isRifListVersion(level)) return level
    return RIF_LIST_VERSIONS[Math.min(RIF_LIST_VERSIONS.length - 1, Math.floor(random() * RIF_LIST_VERSIONS.length))]
}

// the half of a category: A = 1, 3, 5; B = 2, 4, 6 (both pools)
export function rifHalfOf(categoryIndex: number): "A" | "B" {
    return categoryIndex % 2 === 1 ? "A" : "B"
}

// The role of a word in a list version. The letter of the version names the
// practised half of the categories, the digit the practised set of words
// (1 = words a, b; 2 = words c, d). Over the four versions every word cell
// (half x set) takes every role once.
export function rifRoleOf(itemId: string, listVersion: RifListVersion): RifRole | null {
    const match = /^([1-6])([a-d])$/.exec(itemId)
    if (!match) return null
    const half = rifHalfOf(Number(match[1]))
    const set = match[2] === "a" || match[2] === "b" ? 1 : 2
    const practisedHalf = listVersion[0]
    const practisedSet = Number(listVersion[1])
    if (half === practisedHalf) return set === practisedSet ? "rpPlus" : "rpMinus"
    return set === practisedSet ? "nrpPlus" : "nrpMinus"
}

// --- the plan ----------------------------------------------------------------------------------

export interface RifInterimQuestion {
    item: RifItem
    // 1 ... 3
    round: number
}

export interface RifTestQuestion {
    item: RifItem
    // 1: questions 1-12 (Rp- and Nrp-); 2: questions 13-24 (Rp+ and Nrp+)
    part: number
    role: RifRole
}

export interface RifPlan {
    listVersion: RifListVersion
    // the 24 pairs in their order: four cycles of six, one word of every
    // category in each cycle, never the same category twice in a row
    study: RifItem[]
    // three rounds of the six practised words, never the same category twice in a row
    interim: RifInterimQuestion[]
    // part 1 then part 2, never the same category twice in a row (also at 12/13)
    test: RifTestQuestion[]
}

const categoryOf = (item: RifItem) => item.category.index

// The whole plan of a run from its seed (the same seed, version and pool
// give the same plan on every device). In every category the four words go
// to the four cycles at random; within a cycle the categories come in a
// random order, never the same category directly after the last one of the
// cycle before. Every interim round and every part of the final quiz is a
// random order of its words with the same rule across the boundaries.
export function buildRifPlan(material: RifMaterial, listVersion: RifListVersion, seed: number): RifPlan {
    const random = seededRandom(seed)
    const items = rifItems(material)
    const cycleOf = new Map<string, number>()
    for (const category of material.categories) {
        const members = items.filter((item) => item.category.index === category.index)
        const cycles = arrangeSequence([0, 1, 2, 3], {}, random)
        members.forEach((item, index) => cycleOf.set(item.id, cycles[index]))
    }
    const study: RifItem[] = []
    for (let cycle = 0; cycle < RIF_STRUCTURE.CYCLES; cycle++) {
        const members = items.filter((item) => cycleOf.get(item.id) === cycle)
        study.push(...arrangeSequence(members, { noRepeat: [categoryOf] }, random, { prefix: study }))
    }
    const roleOf = (item: RifItem) => rifRoleOf(item.id, listVersion)
    const practised = items.filter((item) => roleOf(item) === "rpPlus")
    const interim: RifInterimQuestion[] = []
    const asked: RifItem[] = []
    for (let round = 1; round <= RIF_STRUCTURE.INTERIM_ROUNDS; round++) {
        const order = arrangeSequence(practised, { noRepeat: [categoryOf] }, random, { prefix: asked })
        asked.push(...order)
        interim.push(...order.map((item) => ({ item, round })))
    }
    const partOne = arrangeSequence(items.filter((item) => roleOf(item) === "rpMinus" || roleOf(item) === "nrpMinus"), { noRepeat: [categoryOf] }, random)
    const partTwo = arrangeSequence(items.filter((item) => roleOf(item) === "rpPlus" || roleOf(item) === "nrpPlus"), { noRepeat: [categoryOf] }, random, { prefix: partOne })
    const test: RifTestQuestion[] = [
        ...partOne.map((item) => ({ item, part: 1, role: roleOf(item) as RifRole })),
        ...partTwo.map((item) => ({ item, part: 2, role: roleOf(item) as RifRole }))
    ]
    return { listVersion, study, interim, test }
}

// the 24 item ids in the order of the pairs (48 characters)
export function formatRifStudyOrder(study: readonly RifItem[]): string {
    return study.map((item) => item.id).join("")
}

export function parseRifStudyOrder(text: unknown): string[] | null {
    if (typeof text !== "string" || text.length !== RIF_STRUCTURE.STUDY_PAIRS * 2) return null
    const ids = text.match(/.{2}/g) ?? []
    return ids.length === RIF_STRUCTURE.STUDY_PAIRS && ids.every((id) => RIF_ITEM_IDS.includes(id)) && new Set(ids).size === ids.length ? ids : null
}

// --- the scorer's options (the shared cued-recall field, Lane C5) -----------------------------

// a typo counts only for a target of at least this many letters (F3)
export const RIF_FUZZY_MIN_LENGTH = 5

// The key of one question for the shared scorer (scoreCuedAnswer(record,
// key), Lane C5; the shape of its CuedAnswerKey; this task never names a
// competitor): the target with its accepted variants, the stem shown before
// the field (two letters in the interim quiz and the first sample question,
// one in the final quiz and the second sample question) and every other
// word shown in this run with its own variants (the 24 pool words and the
// two practice words, the target left out), so a plural of another studied
// word is w and not u (the Lane C report's advice for this task).
export interface RifScoreOptions {
    target: string
    variants: readonly string[]
    stem: string
    shown: ReadonlyArray<readonly string[]>
    fuzzyMinLength: number
}

export function rifScoreOptions(material: RifMaterial, word: string, stem: string): RifScoreOptions {
    return {
        target: word,
        variants: [...rifVariantsOf(material, word)],
        stem,
        shown: rifShownWords(material).filter((other) => other !== word).map((other) => [other, ...rifVariantsOf(material, other)]),
        fuzzyMinLength: RIF_FUZZY_MIN_LENGTH
    }
}

// --- outcome codes and the compact strings ---------------------------------------------------

export type RifCode = "c" | "f" | "o" | "w" | "u" | "n" | "t" | "h"
export const RIF_CODES: readonly RifCode[] = ["c", "f", "o", "w", "u", "n", "t", "h"]

export function isRifCode(value: unknown): value is RifCode {
    return typeof value === "string" && (RIF_CODES as readonly string[]).includes(value)
}

// recalled: correct, exactly or by the typo rule
export const isRecalledCode = (code: RifCode) => code === "c" || code === "f"
// a question with a scored single word (o never occurs in this task)
export const isAnsweredCode = (code: RifCode) => code === "c" || code === "f" || code === "o" || code === "w" || code === "u"
// valid: every question the page did not hide (n and t count as not recalled)
export const isValidCode = (code: RifCode) => code !== "h"

// the answer time in tenths of a second from the cue onset (floored, two
// digits, at most the limit: 70 in the interim quiz, 80 in the final quiz);
// "--" without a time (a hidden page)
export function rifTenths(rtMs: number | null | undefined, limitMs: number): string {
    if (typeof rtMs !== "number" || !Number.isFinite(rtMs)) return "--"
    const max = Math.floor(limitMs / 100)
    return String(Math.max(0, Math.min(max, Math.floor(rtMs / 100)))).padStart(2, "0")
}

// one question in five characters: the item id, the code, the tenths
export function encodeRifTrial(itemId: string, code: RifCode, rtMs: number | null | undefined, limitMs: number): string {
    return `${itemId}${code}${code === "h" ? "--" : rifTenths(rtMs, limitMs)}`
}

export interface DecodedRifTrial {
    itemId: string
    code: RifCode
    // tenths of a second, null for "--"
    tenths: number | null
}

export function decodeRifTrials(text: unknown): DecodedRifTrial[] {
    if (typeof text !== "string" || text === "" || text.length % 5 !== 0) return []
    const parts = text.match(/.{5}/g) ?? []
    const decoded: DecodedRifTrial[] = []
    for (const part of parts) {
        const match = /^([1-6][a-d])([cfowunth])(\d\d|--)$/.exec(part)
        if (!match) return []
        decoded.push({ itemId: match[1], code: match[2] as RifCode, tenths: match[3] === "--" ? null : Number(match[3]) })
    }
    return decoded
}

// --- records -----------------------------------------------------------------------------------

export type RifQuizPhase = "interim" | "test"
export type RifAbortPhase = "practice" | "study" | "interim" | "distractor" | "test"
export type RifInterruptPhase = "study" | "interim"
export type RifParity = "even" | "odd"
// how a question ended (the shared field's record, CuedRecallHow; h has
// none; "dontKnow" never occurs here: this task has no „Weiß ich nicht“ button)
export type RifHow = "enter" | "button" | "dontKnow" | "limit"

export interface RifQuestionRecord {
    kind: RifQuizPhase
    // 1-based place in its quiz
    index: number
    itemId: string
    // the interim round (1-3) or the part of the final quiz (1-2)
    block: number
    code: RifCode
    // ms from the frame-stamped cue onset to the submit (the limit at the limit); null for h
    rtMs: number | null
    how: RifHow | null
    // several words or more than 40 characters at the limit
    remainder: boolean
    // input discarded in the gap before the cue
    discarded: number
}

export interface RifDigitRecord {
    digit: number
    response: RifParity | null
    rtMs: number | null
}

export interface RifEndRecord {
    kind: "end"
    language: RifLanguage
    materialVersion: string
    listVersion: RifListVersion
    seed: number
    // the first study fixation came (the repeat marker is set there)
    studyStarted: boolean
    // the pairs' item ids in their order, when the study began
    studyOrder: string | null
    // the two sample questions' codes (never scored)
    practiceCodes: RifCode[]
    digits: RifDigitRecord[]
    skipped: boolean
    aborted: boolean
    abortPhase: RifAbortPhase | null
    repeat: boolean
    // a hidden page or a skipped pair during the study, or a hidden page in
    // the interim quiz (from its first gap to its last answer)
    studyInterrupted: boolean
    interruptPhase: RifInterruptPhase | null
    hiddenCount: number
    blurCount: number
    // "End task" opened and then continued
    endPauses: number
    // the measured (frame-stamped) pair durations and the largest onset deviation
    studyPairMs: number[]
    onsetDriftMs: number | null
    // from "Try the procedure" to the end
    durationMs: number | null
}

export type RifRecord = RifQuestionRecord | RifEndRecord

// The answer time a question keeps: the shared field's time runs unrounded
// from the cue's frame to the submit (exactly the limit at the limit); it is
// floored to whole ms (so the tenths of the trial strings are floored as
// the specification says) and never above the question's limit.
export function rifAnswerMs(rtMs: number, limitMs: number): number {
    return Math.min(limitMs, Math.max(0, Math.floor(rtMs)))
}

// the input discarded in a gap, as a record keeps it (a whole count, never negative)
function rifDiscardedCount(value: number): number {
    return Math.max(0, Math.round(Number.isFinite(value) ? value : 0))
}

// The record of an answered question: the shared field's record (Lane C5:
// text, rtMs, how, remainder, discarded) and the scorer's code. Only the
// code, the time, how the question ended, a remainder and the input
// discarded in the gap are kept; the typed text never is.
export function rifAnsweredRecord(
    question: { kind: RifQuizPhase; index: number; itemId: string; block: number },
    code: RifCode,
    answer: { rtMs: number; how: RifHow; remainder: boolean; discarded: number },
    limitMs: number
): RifQuestionRecord {
    return {
        kind: question.kind,
        index: question.index,
        itemId: question.itemId,
        block: question.block,
        code,
        rtMs: rifAnswerMs(answer.rtMs, limitMs),
        how: answer.how,
        remainder: answer.remainder === true,
        discarded: rifDiscardedCount(answer.discarded)
    }
}

// The record of a technical question (code h: the page was hidden during
// the question or the gap before it): no time, no ending, no remainder. It
// keeps the input discarded in that gap when it has it: an answer the field
// sent while the page was hidden (its limit can run out before the page's
// hidden event) carries that count, and the field's own count has started
// again by then, so without it the summary's discardedKeys would lose it.
// After the page's hidden event the field keeps its count for the next
// question instead (discarded 0 here).
export function rifTechnicalRecord(question: { kind: RifQuizPhase; index: number; itemId: string; block: number }, discarded = 0): RifQuestionRecord {
    return {
        kind: question.kind,
        index: question.index,
        itemId: question.itemId,
        block: question.block,
        code: "h",
        rtMs: null,
        how: null,
        remainder: false,
        discarded: rifDiscardedCount(discarded)
    }
}

// --- the summary -------------------------------------------------------------------------------

export interface RifSummary {
    taskVersion: string
    materialVersion: string
    language: RifLanguage
    listVersion: RifListVersion
    seed: number | null
    // the final quiz reached question 24
    complete: boolean
    skipped: boolean
    aborted: boolean
    abortPhase: RifAbortPhase | null
    repeat: boolean
    studyInterrupted: boolean
    interruptPhase: RifInterruptPhase | null
    // read by the server (qualityExclusion.ts): every run with a reason of
    // rifExclusionReason stays out of the class figures (kept in the CSV)
    qualityExclude: boolean
    // per condition: % recalled (c + f) over its valid questions, one decimal; null without a valid one
    rpPlusPct: number | null
    nrpPlusPct: number | null
    rpMinusPct: number | null
    nrpMinusPct: number | null
    // Nrp- minus Rp- (the headline) and Rp+ minus Nrp+ (the practice
    // benefit), from the unrounded shares, one decimal; null when a side is missing
    rifPoints: number | null
    facilitationPoints: number | null
    validRpPlus: number
    validNrpPlus: number
    validRpMinus: number
    validNrpMinus: number
    interimCorrectPct: number | null
    interimRound1Pct: number | null
    interimRound2Pct: number | null
    interimRound3Pct: number | null
    // questions with a scored single word (c, f, w, u) of 18
    interimAnswered: number
    testAnswered: number
    testTimeouts: number
    fuzzyHits: number
    otherStudiedWords: number
    medianTestRtMs: number | null
    remainders: number
    discardedKeys: number
    hiddenCount: number
    blurCount: number
    endPauses: number
    distractorAnswered: number
    distractorCorrect: number
    studyPairMsMedian: number | null
    studyOnsetDriftMs: number | null
    durationSec: number | null
    practiceCorrect: number
    studyOrder: string | null
    trialsInterim: string | null
    trialsTest: string | null
    // the platform's suspect and timeout rules never apply
    suspectCount: number
    timeoutRate: number
}

const round1 = (value: number) => Number(value.toFixed(1))
const finiteOr = <T>(value: unknown, fallback: T): number | T => (typeof value === "number" && Number.isFinite(value) ? value : fallback)
const countOf = (value: unknown) => Math.max(0, Math.round(finiteOr(value, 0)))

// k of n in percent (unrounded; null for n = 0)
export function rifShare(recalled: number, valid: number): number | null {
    return valid > 0 ? (recalled / valid) * 100 : null
}

// a difference of two unrounded shares in points, one decimal
export function rifDifference(minuend: number | null, subtrahend: number | null): number | null {
    return minuend === null || subtrahend === null ? null : round1(minuend - subtrahend)
}

export function parityOfDigit(digit: number): RifParity {
    return digit % 2 === 0 ? "even" : "odd"
}

export function computeRifSummary(records: readonly RifRecord[]): RifSummary {
    const end = records.find((record): record is RifEndRecord => record.kind === "end") ?? null
    const interim = records.filter((record): record is RifQuestionRecord => record.kind === "interim")
    const test = records.filter((record): record is RifQuestionRecord => record.kind === "test")
    const language: RifLanguage = isRifLanguage(end?.language) ? end.language : "de"
    const listVersion: RifListVersion = isRifListVersion(end?.listVersion) ? end.listVersion : RIF_LIST_VERSIONS[0]
    const skipped = end?.skipped === true
    const aborted = !skipped && end?.aborted === true
    // an interruption counts for a run that went on; an ended run is only
    // ended, a skipped one only skipped
    const interrupted = !skipped && !aborted && end?.studyInterrupted === true
    const complete = !skipped && !aborted && test.length >= RIF_STRUCTURE.TEST_QUESTIONS
    const withValues = !skipped && !aborted

    const roleRecords = (role: RifRole) => test.filter((record) => rifRoleOf(record.itemId, listVersion) === role)
    const validOf = (role: RifRole) => roleRecords(role).filter((record) => isValidCode(record.code)).length
    const shareOf = (role: RifRole) => {
        const valid = roleRecords(role).filter((record) => isValidCode(record.code))
        return rifShare(valid.filter((record) => isRecalledCode(record.code)).length, valid.length)
    }
    const shares = { rpPlus: shareOf("rpPlus"), nrpPlus: shareOf("nrpPlus"), rpMinus: shareOf("rpMinus"), nrpMinus: shareOf("nrpMinus") }
    const valueOf = (share: number | null) => (withValues && share !== null ? round1(share) : null)
    const interimShare = (rows: readonly RifQuestionRecord[]) => {
        const valid = rows.filter((record) => isValidCode(record.code))
        const share = rifShare(valid.filter((record) => isRecalledCode(record.code)).length, valid.length)
        return share === null ? null : round1(share)
    }
    const both = [...interim, ...test]
    const testRts = test
        .filter((record) => (record.how === "enter" || record.how === "button") && isAnsweredCode(record.code) && typeof record.rtMs === "number" && Number.isFinite(record.rtMs))
        .map((record) => record.rtMs as number)
    const medianRt = medianOrNull(testRts)
    const pairMs = (end?.studyPairMs ?? []).filter((value) => typeof value === "number" && Number.isFinite(value))
    const pairMedian = medianOrNull(pairMs)
    const drift = finiteOr(end?.onsetDriftMs, null)
    const duration = finiteOr(end?.durationMs, null)
    const digits = end?.digits ?? []

    const summary: RifSummary = {
        taskVersion: RETRIEVAL_INDUCED_FORGETTING_TASK_VERSION,
        materialVersion: end?.materialVersion ?? RIF_MATERIAL_VERSIONS[language],
        language,
        listVersion,
        seed: isSeed(end?.seed) ? end.seed : null,
        complete,
        skipped,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        repeat: end?.repeat === true,
        studyInterrupted: interrupted,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        qualityExclude: false,
        rpPlusPct: valueOf(shares.rpPlus),
        nrpPlusPct: valueOf(shares.nrpPlus),
        rpMinusPct: valueOf(shares.rpMinus),
        nrpMinusPct: valueOf(shares.nrpMinus),
        rifPoints: withValues ? rifDifference(shares.nrpMinus, shares.rpMinus) : null,
        facilitationPoints: withValues ? rifDifference(shares.rpPlus, shares.nrpPlus) : null,
        validRpPlus: validOf("rpPlus"),
        validNrpPlus: validOf("nrpPlus"),
        validRpMinus: validOf("rpMinus"),
        validNrpMinus: validOf("nrpMinus"),
        interimCorrectPct: interimShare(interim),
        interimRound1Pct: interimShare(interim.filter((record) => record.block === 1)),
        interimRound2Pct: interimShare(interim.filter((record) => record.block === 2)),
        interimRound3Pct: interimShare(interim.filter((record) => record.block === 3)),
        interimAnswered: interim.filter((record) => isAnsweredCode(record.code)).length,
        testAnswered: test.filter((record) => isAnsweredCode(record.code)).length,
        testTimeouts: test.filter((record) => record.code === "t").length,
        fuzzyHits: both.filter((record) => record.code === "f").length,
        otherStudiedWords: both.filter((record) => record.code === "w").length,
        medianTestRtMs: medianRt === null ? null : Math.round(medianRt),
        remainders: both.filter((record) => record.remainder === true).length,
        discardedKeys: both.reduce((total, record) => total + countOf(record.discarded), 0),
        hiddenCount: countOf(end?.hiddenCount),
        blurCount: countOf(end?.blurCount),
        endPauses: countOf(end?.endPauses),
        distractorAnswered: digits.filter((entry) => entry.response !== null).length,
        distractorCorrect: digits.filter((entry) => entry.response !== null && entry.response === parityOfDigit(entry.digit)).length,
        studyPairMsMedian: pairMedian === null ? null : round1(pairMedian),
        studyOnsetDriftMs: drift === null ? null : round1(drift),
        durationSec: duration === null ? null : round1(duration / 1000),
        practiceCorrect: (end?.practiceCodes ?? []).filter((code) => isRifCode(code) && isRecalledCode(code)).length,
        studyOrder: end?.studyStarted === true && parseRifStudyOrder(end.studyOrder) ? end.studyOrder : null,
        trialsInterim: interim.length > 0 ? interim.map((record) => encodeRifTrial(record.itemId, record.code, record.rtMs, RIF_TIMING.INTERIM_LIMIT_MS)).join("") : null,
        trialsTest: test.length > 0 ? test.map((record) => encodeRifTrial(record.itemId, record.code, record.rtMs, RIF_TIMING.TEST_LIMIT_MS)).join("") : null,
        suspectCount: 0,
        timeoutRate: 0
    }
    summary.qualityExclude = rifExclusionReason(summary as unknown as Record<string, unknown>) !== null
    return summary
}

// --- comparability and the reasons -------------------------------------------------------------

// the reasons a run is not in the comparison, in the order of the
// specification's list (each run counts under its first reason); the eighth,
// "oldMaterial" (v0.20.9): a summary labelled with a later task version
// whose run saw the retired word lists of 1.0. A page opened before the
// update ran the old lists, its summary was refused as outdated and computed
// again after the reload from the stored answers; it never pools with the
// current lists (it stays in the CSV)
export type RifReason = "repeat" | "skipped" | "aborted" | "interrupted" | "interimEmpty" | "testEmpty" | "tooFewValid" | "oldMaterial"
export const RIF_REASONS: readonly RifReason[] = ["repeat", "skipped", "aborted", "interrupted", "interimEmpty", "testEmpty", "tooFewValid", "oldMaterial"]

const atLeast = (value: unknown, minimum: number) => typeof value === "number" && Number.isFinite(value) && value >= minimum

export function rifExclusionReason(summary: Record<string, unknown>): RifReason | null {
    if (summary.repeat === true) return "repeat"
    if (summary.skipped === true) return "skipped"
    // an incomplete run without a skip is an ended one (a run only stops early by "End task")
    if (summary.aborted === true || summary.complete !== true) return "aborted"
    if (summary.studyInterrupted === true) return "interrupted"
    if (!atLeast(summary.interimAnswered, 1)) return "interimEmpty"
    if (!atLeast(summary.testAnswered, 1)) return "testEmpty"
    if (!atLeast(summary.validRpMinus, RIF_THRESHOLDS.MIN_VALID) || !atLeast(summary.validNrpMinus, RIF_THRESHOLDS.MIN_VALID)) return "tooFewValid"
    if (isRifOldMaterialRun(summary)) return "oldMaterial"
    return null
}

// a run of the retired word lists in a summary of a later task version
export function isRifOldMaterialRun(summary: Record<string, unknown>): boolean {
    return isRifRetiredVersion(summary.materialVersion) && summary.taskVersion !== RIF_RETIRED_TASK_VERSION
}

// a person in the main comparison (the headline, the figure, the card)
export function isRifComparable(summary: Record<string, unknown>): boolean {
    return rifExclusionReason(summary) === null && typeof summary.rifPoints === "number" && Number.isFinite(summary.rifPoints)
}

// the practice benefit needs at least five valid questions in Rp+ and Nrp+ as well
export function isRifFacilitationComparable(summary: Record<string, unknown>): boolean {
    return isRifComparable(summary)
        && atLeast(summary.validRpPlus, RIF_THRESHOLDS.MIN_VALID)
        && atLeast(summary.validNrpPlus, RIF_THRESHOLDS.MIN_VALID)
        && typeof summary.facilitationPoints === "number" && Number.isFinite(summary.facilitationPoints)
}

// the run saw pairs of its pool (skipped runs and ends before the study did not)
export function rifReachedStudy(summary: Record<string, unknown>): boolean {
    return typeof summary.studyOrder === "string" && summary.studyOrder.length > 0
}

// --- the class: versions, languages, signs, words ----------------------------------------------

export function rifVersionCounts(summaries: ReadonlyArray<Record<string, unknown>>): Record<RifListVersion, number> {
    const counts = Object.fromEntries(RIF_LIST_VERSIONS.map((version) => [version, 0])) as Record<RifListVersion, number>
    for (const summary of summaries) {
        if (isRifListVersion(summary.listVersion)) counts[summary.listVersion] += 1
    }
    return counts
}

// the versions are uneven when the largest and the smallest count differ by
// more than max(2, 25 % of the mean count per version); nobody: never
export function rifVersionsUnbalanced(counts: Readonly<Record<RifListVersion, number>>): boolean {
    const values = RIF_LIST_VERSIONS.map((version) => counts[version] ?? 0)
    const total = values.reduce((sum, value) => sum + value, 0)
    if (total === 0) return false
    const mean = total / values.length
    return Math.max(...values) - Math.min(...values) > Math.max(RIF_THRESHOLDS.IMBALANCE_MIN, RIF_THRESHOLDS.IMBALANCE_SHARE * mean)
}

// the material languages of a set of runs, German first
export function rifLanguagesOf(summaries: ReadonlyArray<Record<string, unknown>>): RifLanguage[] {
    const present = new Set(summaries.map((summary) => summary.language).filter(isRifLanguage))
    return (["de", "en"] as const).filter((language) => present.has(language))
}

// the comparable persons whose comparison words were recalled more often
// than the unpractised words of the practised categories, equally often, less often
export function rifSignCounts(summaries: ReadonlyArray<Record<string, unknown>>): { more: number; same: number; less: number } {
    const values = summaries.filter(isRifComparable).map((summary) => summary.rifPoints as number)
    return { more: values.filter((value) => value > 0).length, same: values.filter((value) => value === 0).length, less: values.filter((value) => value < 0).length }
}

// the mean of a value over the comparable persons (null without one)
export function rifClassMean(summaries: ReadonlyArray<Record<string, unknown>>, key: string): number | null {
    const values = summaries.filter(isRifComparable).map((summary) => summary[key]).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

// the item ids of the dashboard's word table: the language, then 1a ... 6d
export function rifTableItemId(language: RifLanguage, itemId: string): string {
    return `${language}-${itemId}`
}

// v0.21.0: the row of a word the norm check replaced, for the runs of the
// retired list that showed it: the list's version, then the item
// (rif-de-1-2b); a silent row of the table, so later sessions never count it
export function rifRetiredTableItemId(materialVersion: string, itemId: string): string {
    return `${materialVersion}-${itemId}`
}

export type RifItemColumn = "rpPlus" | "rpMinus" | "nrp"

// a comparable person's value per word of the own pool and its role in the
// own list version: 100 recalled, 0 not (the valid questions of the final
// quiz). A run of the retired lists of 1.0 gives the values of the ten words
// the norm check replaced to rows of their own (rifRetiredTableItemId), never
// to the rows of the current words; v0.21.0: those rows are silent
// (silentWhenEmpty), so a later session neither shows nor counts them
export function rifItemValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: RifItemColumn; value: number }> {
    if (!isRifComparable(summary) || !isRifLanguage(summary.language) || !isRifListVersion(summary.listVersion)) return []
    const language = summary.language
    const listVersion = summary.listVersion
    return decodeRifTrials(summary.trialsTest).filter((trial) => isValidCode(trial.code)).flatMap((trial) => {
        const role = rifRoleOf(trial.itemId, listVersion)
        if (!role) return []
        const columnId: RifItemColumn = role === "rpPlus" ? "rpPlus" : role === "rpMinus" ? "rpMinus" : "nrp"
        const itemId = isRifReplacedItem(language, trial.itemId, summary.materialVersion)
            ? rifRetiredTableItemId(summary.materialVersion as string, trial.itemId)
            : rifTableItemId(language, trial.itemId)
        return [{ itemId, columnId, value: isRecalledCode(trial.code) ? 100 : 0 }]
    })
}

// --- the schedules -----------------------------------------------------------------------------

export type RifStudyStep = "fixation" | "pair" | "blank" | "end"

export interface RifStudyEvent {
    // ms from the schedule's start
    at: number
    step: RifStudyStep
    // the pair's index (0-based); -1 for the fixation and the end
    index: number
}

// The pairs from index `from` to the last one, each PAIR_MS with BLANK_MS
// after it, on one fixed schedule from the start, after a fixation when
// fixationMs > 0 (the study, and every restart after a pause or after "End
// task" -> "Continue task"; the practice pairs start without one)
export function rifScheduleFrom(total: number, from: number, fixationMs: number): RifStudyEvent[] {
    const events: RifStudyEvent[] = []
    let at = 0
    if (fixationMs > 0 && from < total) {
        events.push({ at, step: "fixation", index: -1 })
        at += fixationMs
    }
    for (let index = Math.max(0, from); index < total; index++) {
        events.push({ at, step: "pair", index })
        at += RIF_TIMING.PAIR_MS
        events.push({ at, step: "blank", index })
        at += RIF_TIMING.BLANK_MS
    }
    events.push({ at, step: "end", index: -1 })
    return events
}

export function rifStudySchedule(pairs: number, fixationMs: number): RifStudyEvent[] {
    return rifScheduleFrom(pairs, 0, fixationMs)
}

// the pairs whose time passed between two processed events without being
// rendered (a timer that came more than a pair late while the page stayed visible)
export function rifPairsSkippedBetween(events: readonly RifStudyEvent[], from: number, to: number): number {
    return events.slice(from + 1, to).filter((event) => event.step === "pair").length
}

// The practice pair a hidden page repeats (the affected element comes
// again): the pair on screen, or in its blank the pair before it; during
// the 1-s fixation after "Continue task" the pair the fixation leads to
// (the first pair from the current place on); `total` when none is left
export function rifPracticePauseIndex(events: readonly RifStudyEvent[], position: number, total: number): number {
    const event = events[position]
    if (event && event.index >= 0) return event.index
    const next = events.slice(Math.max(0, position)).find((candidate) => candidate.step === "pair")
    return next ? next.index : total
}

// --- the duration --------------------------------------------------------------------------------

// The run without the instructions page (taskDuration.ts writes these
// numbers out; the unit test checks them against RIF_TIMING): the screens
// (start 6 s, before the sample questions 5 s, before the study 6 s, before
// the interim quiz 9 s, before the digits 6 s, before the final quiz 6.5 s,
// the closing line 1.5 s: about 40 s), the two practice pairs, two sample
// questions (gap, answer, feedback), the 1-s fixation and 24 pairs, 18
// interim questions (gap + answer), ten digits and 24 final questions (gap
// + answer). Typical answers take 4.5 s (sample and final questions) and
// 4.0 s (interim), "limit" every answer window to the full.
export const RIF_SCREEN_MS = { START: 6000, PRACTICE_INTRO: 5000, STUDY_INTRO: 6000, INTERIM_INTRO: 9000, DIGITS_INTRO: 6000, TEST_INTRO: 6500 } as const
export const RIF_TYPICAL_ANSWER_MS = { PRACTICE: 4500, INTERIM: 4000, TEST: 4500 } as const

export function rifRunMs(mode: "typical" | "limit"): number {
    const answer = (typical: number, limit: number) => (mode === "limit" ? limit : Math.min(typical, limit))
    const screens = Object.values(RIF_SCREEN_MS).reduce((sum, value) => sum + value, 0) + RIF_TIMING.DONE_MS
    const pair = RIF_TIMING.PAIR_MS + RIF_TIMING.BLANK_MS
    const practice = RIF_STRUCTURE.PRACTICE_PAIRS * pair
        + RIF_STRUCTURE.PRACTICE_QUESTIONS * (RIF_TIMING.GAP_MS + answer(RIF_TYPICAL_ANSWER_MS.PRACTICE, RIF_TIMING.PRACTICE_LIMIT_MS) + RIF_TIMING.PRACTICE_FEEDBACK_MS)
    const study = RIF_TIMING.FIXATION_MS + RIF_STRUCTURE.STUDY_PAIRS * pair
    const interim = RIF_STRUCTURE.INTERIM_QUESTIONS * (RIF_TIMING.GAP_MS + answer(RIF_TYPICAL_ANSWER_MS.INTERIM, RIF_TIMING.INTERIM_LIMIT_MS))
    const digits = RIF_STRUCTURE.DIGITS.length * RIF_TIMING.DIGIT_MS
    const test = RIF_STRUCTURE.TEST_QUESTIONS * (RIF_TIMING.GAP_MS + answer(RIF_TYPICAL_ANSWER_MS.TEST, RIF_TIMING.TEST_LIMIT_MS))
    return screens + practice + study + interim + digits + test
}

// --- the simulated class -------------------------------------------------------------------------

const clamp01 = (value: number) => Math.min(0.97, Math.max(0.03, value))

// a code and a time for a question that was not recalled: mostly an empty
// submit or a time-out, sometimes another word or a word of the list
function missCode(random: () => number): RifCode {
    const draw = random()
    return draw < 0.4 ? "n" : draw < 0.65 ? "t" : draw < 0.9 ? "u" : "w"
}

function simulatedQuestion(kind: RifQuizPhase, index: number, item: RifItem, block: number, recalled: boolean, random: () => number): RifQuestionRecord {
    const limit = kind === "interim" ? RIF_TIMING.INTERIM_LIMIT_MS : RIF_TIMING.TEST_LIMIT_MS
    const code: RifCode = recalled ? (random() < 0.05 ? "f" : "c") : missCode(random)
    const rtMs = code === "t" ? limit : Math.round(Math.min(limit - 50, 1600 + random() * (code === "n" ? 3000 : 4200)))
    return { kind, index, itemId: item.id, block, code, rtMs, how: code === "t" ? "limit" : random() < 0.8 ? "enter" : "button", remainder: false, discarded: random() < 0.05 ? 1 : 0 }
}

// A fresh simulated run scored with the task's own summary: one recall level
// per person for the comparison words (about 35-75 %), the unpractised words
// of the practised categories a little lower (a small forgetting effect
// that varies between persons), the practised words clearly higher (the
// practice benefit), an interim success that rises over the three rounds;
// the study and the digits complete. The language follows the seed run, the
// list version the session's assignment.
export function simulateRifRecords(random: () => number, options: { language: RifLanguage; listVersion: RifListVersion; seed: number }): RifRecord[] {
    const material = RIF_MATERIALS[options.language]
    const plan = buildRifPlan(material, options.listVersion, options.seed)
    const base = 0.35 + random() * 0.4
    const forgetting = 0.07 + (random() - 0.5) * 0.24
    const benefit = 0.25 + (random() - 0.5) * 0.2
    const chance: Record<RifRole, number> = { nrpMinus: clamp01(base), nrpPlus: clamp01(base), rpMinus: clamp01(base - forgetting), rpPlus: clamp01(base + benefit) }
    const interimLevel = 0.55 + random() * 0.3
    const interim = plan.interim.map((question, index) => simulatedQuestion("interim", index + 1, question.item, question.round, random() < clamp01(interimLevel + (question.round - 1) * 0.08), random))
    const test = plan.test.map((question, index) => simulatedQuestion("test", index + 1, question.item, question.part, random() < chance[question.role], random))
    const end: RifEndRecord = {
        kind: "end",
        language: options.language,
        materialVersion: material.materialVersion,
        listVersion: options.listVersion,
        seed: options.seed,
        studyStarted: true,
        studyOrder: formatRifStudyOrder(plan.study),
        practiceCodes: [random() < 0.85 ? "c" : "n", random() < 0.85 ? "c" : "t"],
        digits: RIF_STRUCTURE.DIGITS.map((digit) => {
            const answered = random() < 0.95
            const truth = parityOfDigit(digit)
            return { digit, response: answered ? (random() < 0.93 ? truth : truth === "even" ? "odd" : "even") : null, rtMs: answered ? Math.round(600 + random() * 900) : null }
        }),
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        studyInterrupted: false,
        interruptPhase: null,
        hiddenCount: 0,
        blurCount: random() < 0.1 ? 1 : 0,
        endPauses: 0,
        studyPairMs: Array.from({ length: RIF_STRUCTURE.STUDY_PAIRS }, () => round1(RIF_TIMING.PAIR_MS + (random() - 0.5) * 16)),
        onsetDriftMs: round1(random() * 12),
        durationMs: Math.round(rifRunMs("typical") + (random() - 0.5) * 60000)
    }
    return [...interim, ...test, end]
}

export function reconcileSimulatedRetrievalInducedForgettingSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    const language: RifLanguage = isRifLanguage(seed.language) ? seed.language : "de"
    const listVersion = rifListVersionFrom({ listVersion: variant.listVersion }, random)
    return computeRifSummary(simulateRifRecords(random, { language, listVersion, seed: drawSeed(random) })) as unknown as Record<string, unknown>
}
