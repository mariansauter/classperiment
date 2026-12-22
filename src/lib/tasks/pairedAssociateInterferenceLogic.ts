// Proactive and retroactive interference with A–B, A–C word pairs
// (paired_associate_interference, v0.19.1), shown to students as
// "Remembering word pairs": the cells and the rotation of the sets over the
// roles, the seeded plan (two lists of five triplets, two test blocks of
// five pairs of questions), the study schedule that never skips or
// shortens a pair, the words a run shows and the options of the shared
// scorer, the answer codes and the records, the summary with its compact
// strings, the comparison rule, the class values for the presenter and the
// simulation reconciler, shared by the runner
// (paired_associate_interference.tsx), the presenter
// (pairedAssociateInterferencePresenter.ts), "Simulate class" and the unit
// tests.
//
// The design (2 x 2 within): the list asked (first / second) x the cue word
// (in one list only = control / in both lists = overlap), five cue units
// per cell, each cue asked exactly once:
//   A  L1K  cue–w1 only in list 1; asked about the first list, target w1
//   B  L1Ü  cue–w1 in list 1, cue–w2 in list 2; asked about the first list,
//           target w1, the other list's word w2
//   C  L2K  cue–w2 only in list 2; asked about the second list, target w2
//   D  L2Ü  cue–w1 in list 1, cue–w2 in list 2; asked about the second
//           list, target w2, the other list's word w1
// List 1 = B + D + A (15 pairs), list 2 = B + D + C (15 pairs); block 1 =
// 5 B + 5 A, block 2 = 5 D + 5 C, always in this order. Retroactive
// interference = A share minus B share, proactive = C minus D (points).
//
// The answer codes are the shared cued-recall code set (Batch 5 Lane C5,
// scoreCuedAnswer, as fixed in brief 44's shared piece): c the target
// exactly, f the target with one typo, o the other list's word of the same
// cue, w another word shown in this run, u any other single word or an
// ambiguous typo, n "Don't know", t the time-out without a scorable single
// word (empty or several words), and h a question interrupted by a hidden
// page (set by the runner). The specification's own n (empty at the
// time-out) is t of that set, its t (hidden page) is h; "Don't know" stays n.
// Correct = c + f; exact-only values use c alone; h is in no denominator.
//
// No typed text leaves the runner: the records and the summary keep the
// code, the time and the kind of ending of every question.

import { normalizeEntry } from "./freeRecallLogic"
import { isPaiLanguage, PAI_MATERIALS, paiMaterialOf, paiUnit, type PaiLanguage, type PaiMaterial } from "./pairedAssociateInterferenceMaterials"
import { PAI_MATERIAL_VERSIONS, PAI_ROTATIONS, PAI_STRUCTURE, PAI_TIMING, PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { drawSeed, isSeed, seededRandom } from "./taskSequence"

// --- the cells and the rotation ---------------------------------------------------------------

export type PaiCell = "A" | "B" | "C" | "D"
// the order of every per-cell string: L1K | L1Ü | L2K | L2Ü
export const PAI_CELLS: readonly PaiCell[] = ["A", "B", "C", "D"]
// the specification's ROLES = [L1Ü, L1K, L2Ü, L2K]: at rotation r the set
// Sj (j = 0 ... 3) takes ROLES[(j + r) mod 4]
export const PAI_ROLES: readonly PaiCell[] = ["B", "A", "D", "C"]

export function paiCellOfSet(set: number, rotation: number): PaiCell {
    const index = (((set + rotation) % PAI_ROLES.length) + PAI_ROLES.length) % PAI_ROLES.length
    return PAI_ROLES[index]
}

// the cell of a unit (1-20; S1 = 01-05 ... S4 = 16-20)
export function paiCellOfUnit(unit: number, rotation: number): PaiCell {
    return paiCellOfSet(Math.floor((unit - 1) / PAI_STRUCTURE.UNITS_PER_SET), rotation)
}

export const paiIsOverlap = (cell: PaiCell): boolean => cell === "B" || cell === "D"
// the test block that asks a cell (1: the first list, 2: the second)
export const paiBlockOfCell = (cell: PaiCell): 1 | 2 => (cell === "A" || cell === "B" ? 1 : 2)

// the units of a cell at a rotation, ascending
export function paiUnitsOfCell(cell: PaiCell, rotation: number): number[] {
    return Array.from({ length: PAI_STRUCTURE.UNITS }, (_, index) => index + 1).filter((unit) => paiCellOfUnit(unit, rotation) === cell)
}

export function isPaiRotation(value: unknown): value is string {
    return typeof value === "string" && (PAI_ROTATIONS as readonly string[]).includes(value)
}

// the rotation the server assigned, else a draw (/try, a page without an answer)
export function paiRotationFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): number {
    const level = assignment?.pairRotation
    if (isPaiRotation(level)) return Number(level)
    return Math.min(PAI_ROTATIONS.length - 1, Math.floor(random() * PAI_ROTATIONS.length))
}

// --- the plan ----------------------------------------------------------------------------------

export interface PaiPlan {
    rotation: number
    seed: number
    // the unit numbers in the order of presentation (15 each)
    list1: number[]
    list2: number[]
    // the unit numbers in the order of the questions (10 each)
    block1: number[]
    block2: number[]
    // the draws of list 2 until its first triplet shared no cue with the
    // last triplet of list 1 (at most MAX_PLAN_ATTEMPTS, then the last draw)
    attempts: number
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// five triplets, each holding one unit of every role of the list in a
// random order; which unit of a role goes into which triplet is random
function drawList(cells: readonly [PaiCell, PaiCell, PaiCell], rotation: number, random: () => number): number[] {
    const byCell = cells.map((cell) => shuffled(paiUnitsOfCell(cell, rotation), random))
    const order: number[] = []
    for (let group = 0; group < PAI_STRUCTURE.UNITS_PER_SET; group++) {
        for (const place of shuffled([0, 1, 2], random)) order.push(byCell[place][group])
    }
    return order
}

// five pairs of questions, each one overlap and one control question in a
// random order; the units are assigned to the pairs at random
function drawBlock(overlap: PaiCell, control: PaiCell, rotation: number, random: () => number): number[] {
    const overlapUnits = shuffled(paiUnitsOfCell(overlap, rotation), random)
    const controlUnits = shuffled(paiUnitsOfCell(control, rotation), random)
    const order: number[] = []
    for (let group = 0; group < PAI_STRUCTURE.UNITS_PER_SET; group++) {
        const pair = [overlapUnits[group], controlUnits[group]]
        order.push(...(random() < 0.5 ? pair : [pair[1], pair[0]]))
    }
    return order
}

// the specification's order rule: no overlap cue of the last three pairs of
// list 1 stands among the first three pairs of list 2 (only overlap units
// stand in both lists)
export function paiListsKeepApart(list1: readonly number[], list2: readonly number[]): boolean {
    const last = new Set(list1.slice(-3))
    return list2.slice(0, 3).every((unit) => !last.has(unit))
}

// The whole plan from the rotation and one seed (the same seed gives the
// same plan on every device): list 1 (B, D, A), list 2 (B, D, C) drawn again
// until the order rule holds, then block 1 (B with A) and block 2 (D with C)
export function buildPaiPlan(rotation: number, seed: number): PaiPlan {
    const random = seededRandom(seed)
    const list1 = drawList(["B", "D", "A"], rotation, random)
    let list2 = drawList(["B", "D", "C"], rotation, random)
    let attempts = 1
    while (!paiListsKeepApart(list1, list2) && attempts < PAI_STRUCTURE.MAX_PLAN_ATTEMPTS) {
        list2 = drawList(["B", "D", "C"], rotation, random)
        attempts += 1
    }
    const block1 = drawBlock("B", "A", rotation, random)
    const block2 = drawBlock("D", "C", rotation, random)
    return { rotation, seed, list1, list2, block1, block2, attempts }
}

// --- what a run shows and asks ----------------------------------------------------------------------

export interface PaiStudyItem {
    list: 1 | 2
    // 1-15: the place in the list
    position: number
    unit: number
    cell: PaiCell
    cue: string
    // w1 in the first list, w2 in the second
    word: string
}

export function paiStudyList(plan: PaiPlan, material: PaiMaterial, list: 1 | 2): PaiStudyItem[] {
    const order = list === 1 ? plan.list1 : plan.list2
    return order.map((id, index) => {
        const unit = paiUnit(material, id)
        return { list, position: index + 1, unit: id, cell: paiCellOfUnit(id, plan.rotation), cue: unit.cue, word: list === 1 ? unit.w1 : unit.w2 }
    })
}

export interface PaiQuestion {
    // 0: the practice, 1: the first list, 2: the second list
    block: 0 | 1 | 2
    // 1-10 (the practice 1-2): the place in the block
    position: number
    // 1-20; 0 for a practice question
    unit: number
    cell: PaiCell | null
    cue: string
    target: string
    // the other list's word of the same cue (overlap cells only)
    competitor: string | null
}

export function paiTestBlock(plan: PaiPlan, material: PaiMaterial, block: 1 | 2): PaiQuestion[] {
    const order = block === 1 ? plan.block1 : plan.block2
    return order.map((id, index) => {
        const unit = paiUnit(material, id)
        const cell = paiCellOfUnit(id, plan.rotation)
        const target = block === 1 ? unit.w1 : unit.w2
        const other = block === 1 ? unit.w2 : unit.w1
        return { block, position: index + 1, unit: id, cell, cue: unit.cue, target, competitor: paiIsOverlap(cell) ? other : null }
    })
}

export function paiPracticeQuestions(material: PaiMaterial): PaiQuestion[] {
    return material.practice.map((pair, index) => ({ block: 0, position: index + 1, unit: 0, cell: null, cue: pair.cue, target: pair.response, competitor: null }))
}

// every word this run shows (cue words and second words, the practice
// included): the 20 cues, w1 of the units of list 1, w2 of the units of
// list 2, the four practice words; the w2 of an L1K unit and the w1 of an
// L2K unit are never shown
export function paiShownWords(plan: PaiPlan, material: PaiMaterial): string[] {
    const words = [
        ...paiStudyList(plan, material, 1).flatMap((item) => [item.cue, item.word]),
        ...paiStudyList(plan, material, 2).flatMap((item) => [item.cue, item.word]),
        ...material.practice.flatMap((pair) => [pair.cue, pair.response])
    ]
    return [...new Set(words)]
}

// the words shown before the practice questions: the two practice pairs
export function paiPracticeShownWords(material: PaiMaterial): string[] {
    return material.practice.flatMap((pair) => [pair.cue, pair.response])
}

// --- the scorer's options (Lane C5) -------------------------------------------------------------------

// The options of the shared scorer for one question
// (scoreCuedAnswer({ text, how, remainder }, options), cuedRecallLogic.ts of
// Batch 5 Lane C5): the target, the other list's word as the competitor
// (overlap questions only), every other word shown in this run (the target
// and the competitor left out, so a one-edit match never counts them
// twice), and the typo pass for words of at least five letters.
export interface PaiScorerOptions {
    target: string
    competitor?: string
    shown: string[]
    fuzzyMinLength: number
}

export function paiScorerOptions(question: Pick<PaiQuestion, "target" | "competitor">, shownWords: readonly string[]): PaiScorerOptions {
    const own = new Set([question.target, ...(question.competitor ? [question.competitor] : [])].map(normalizeEntry))
    const seen = new Set<string>()
    const shown: string[] = []
    for (const word of shownWords) {
        const key = normalizeEntry(word)
        if (own.has(key) || seen.has(key)) continue
        seen.add(key)
        shown.push(word)
    }
    return {
        target: question.target,
        ...(question.competitor ? { competitor: question.competitor } : {}),
        shown,
        fuzzyMinLength: PAI_STRUCTURE.FUZZY_MIN_LENGTH
    }
}

// --- the answer codes -------------------------------------------------------------------------------------

export type PaiCode = "c" | "f" | "o" | "w" | "u" | "n" | "t" | "h"
export const PAI_CODES: readonly PaiCode[] = ["c", "f", "o", "w", "u", "n", "t", "h"]

export function isPaiCode(value: unknown): value is PaiCode {
    return typeof value === "string" && (PAI_CODES as readonly string[]).includes(value)
}

// a code of the shared scorer (c f o w u n t) as the task's code; anything
// else is an unknown word (u)
export function paiCodeFromScorer(code: unknown): PaiCode {
    return isPaiCode(code) && code !== "h" ? code : "u"
}

// right: the target, exactly or with one typo
export const paiIsCorrect = (code: PaiCode): boolean => code === "c" || code === "f"
// in every denominator: not interrupted by a hidden page
export const paiIsValid = (code: PaiCode): boolean => code !== "h"
// no answer: "Don't know", or nothing scorable in the field at the time-out
export const paiIsNoAnswer = (code: PaiCode): boolean => code === "n" || code === "t"
// a word was confirmed or left alone in the field at the time-out
export const paiHasEntry = (code: PaiCode): boolean => code === "c" || code === "f" || code === "o" || code === "w" || code === "u"

// --- the study schedule ----------------------------------------------------------------------------------

// One pair of a list: when it was due, its first frame on screen and the
// first frame of the blank after it (performance.now() base, ms)
export interface PaiPairTiming {
    dueAt: number
    onsetAt: number | null
    blankAt: number | null
}

export const PAI_STEP_MS = PAI_TIMING.PAIR_MS + PAI_TIMING.PAIR_BLANK_MS

// the first pair of a list (or the next pair after a pause): due after the lead
export function paiFirstPairDue(startAt: number): number {
    return startAt + PAI_TIMING.LIST_LEAD_MS
}

// The next pair's due time: 4,500 ms after the previous one's on the plan,
// or, when the previous onset came more than REBASE_AFTER_MS late, 4,500 ms
// after that measured onset (the rest of the plan re-based on it). A late
// timer never skips a pair: the due pair appears at once.
export function paiNextPairDue(previous: { dueAt: number; onsetAt: number }): number {
    const late = previous.onsetAt - previous.dueAt
    return (late > PAI_TIMING.REBASE_AFTER_MS ? previous.onsetAt : previous.dueAt) + PAI_STEP_MS
}

// the blank after a pair: always PAIR_MS after the pair's measured onset,
// so no pair is ever shortened
export function paiBlankDue(onsetAt: number): number {
    return onsetAt + PAI_TIMING.PAIR_MS
}

// the measured duration of a pair on screen, ms (null without both frames)
export function paiPairDuration(timing: PaiPairTiming): number | null {
    return timing.onsetAt !== null && timing.blankAt !== null ? timing.blankAt - timing.onsetAt : null
}

// "~": the onset came more than LATE_MARK_MS behind its due time, or the
// pair stayed more than LATE_MARK_MS longer than PAIR_MS (counted, never
// an exclusion)
export function paiTimingMarked(timing: PaiPairTiming): boolean {
    if (timing.onsetAt !== null && timing.onsetAt - timing.dueAt > PAI_TIMING.LATE_MARK_MS) return true
    const duration = paiPairDuration(timing)
    return duration !== null && duration > PAI_TIMING.PAIR_MS + PAI_TIMING.LATE_MARK_MS
}

// The schedule as the runner drives it, for a model of the browser's timers
// (the unit test): every timer fires `late(step, index)` ms after it was
// due, a frame follows `frameMs` later. Returns the timing of every pair;
// no pair is ever left out.
export function simulatePaiStudyClock(options: { startAt?: number; pairs?: number; frameMs?: number; late?: (step: "pair" | "blank", index: number) => number }): PaiPairTiming[] {
    const pairs = options.pairs ?? PAI_STRUCTURE.LIST_PAIRS
    const frameMs = options.frameMs ?? 0
    const late = options.late ?? (() => 0)
    const timings: PaiPairTiming[] = []
    let due = paiFirstPairDue(options.startAt ?? 0)
    // the clock never runs backwards: a timer due before the last frame fires after it
    let now = options.startAt ?? 0
    for (let index = 0; index < pairs; index++) {
        const fire = Math.max(now, due) + late("pair", index)
        const onsetAt = fire + frameMs
        const blankFire = Math.max(onsetAt, paiBlankDue(onsetAt)) + late("blank", index)
        const blankAt = blankFire + frameMs
        timings.push({ dueAt: due, onsetAt, blankAt })
        due = paiNextPairDue({ dueAt: due, onsetAt })
        now = blankAt
    }
    return timings
}

// --- records ------------------------------------------------------------------------------------------------

// how a question ended: Enter or "Next" with one word, "Don't know", the
// time limit, or a hidden page (the runner's technical code h)
export type PaiAnswerHow = "enter" | "button" | "dontKnow" | "limit" | "hidden"
export type PaiPairMark = "" | "!" | "~"
export type PaiInterruptPhase = "list1" | "list2"
// the phase "End task" was confirmed in: the practice (with the screen after
// it), a list, the break between the lists, a test block (with its intro)
export type PaiAbortPhase = "practice" | "list1" | "break" | "list2" | "test1" | "test2"
export const PAI_ABORT_PHASES: readonly PaiAbortPhase[] = ["practice", "list1", "break", "list2", "test1", "test2"]
// the final question's answers
export type PaiNoticed = "yes" | "no" | "unsure"

export interface PaiQuestionRecord {
    kind: "question"
    // the two practice questions are never scored trials (countCompletedTrials)
    isPractice: boolean
    block: 0 | 1 | 2
    position: number
    unit: number
    cell: PaiCell | null
    code: PaiCode
    // from the cue's onset to the end of the question, ms, unrounded as the
    // shared field measures it (null for h)
    rtMs: number | null
    how: PaiAnswerHow
    // the question ended at the time limit (with or without a word)
    timedOut: boolean
    // several words in the field at the time-out (counted as remainders)
    remainder: boolean
}

export interface PaiEndRecord {
    kind: "end"
    language: PaiLanguage
    materialVersion: string
    rotation: number
    seed: number
    // the plan's lists (unit numbers in their order) and one mark per pair
    // position, list 1 then list 2 ("" | "!" hidden page | "~" timing)
    list1: number[]
    list2: number[]
    marks: PaiPairMark[]
    // the measured duration of every pair (list 1 then list 2; null where
    // a pair has no measured end) and the largest onset deviation
    pairMs: Array<number | null>
    onsetDriftMs: number | null
    // both lists ran to their last blank; both test blocks to their last question
    listsComplete: boolean
    testComplete: boolean
    studyInterrupted: boolean
    interruptPhase: PaiInterruptPhase | null
    noticedRepeat: PaiNoticed | null
    // window blurs during the lists and the questions (counted only)
    blurCount: number
    // "End task" opened during a list or a test block and then continued
    endPauses: number
    // the self-paced break between the lists, ms (null when not reached)
    breakMs: number | null
    // the runner's first screen to its end, ms
    durationMs: number
    skipped: boolean
    aborted: boolean
    abortPhase: PaiAbortPhase | null
    repeat: boolean
}

export type PaiRecord = PaiQuestionRecord | PaiEndRecord

// --- the compact strings -----------------------------------------------------------------------------------

const two = (value: number) => String(Math.max(0, Math.min(99, Math.round(value)))).padStart(2, "0")

// One question in testCodes: <cell><unit>.<code>.<time>, the time in whole
// deciseconds from the cue's onset (rounded down, at most 120: an answer
// ends before the 12-s limit, so it reads 0-119), "x" at the time-out, "-"
// for a technical question (h): "B07.o.64", "C12.t.x", "A03.h.-"
export function formatPaiTestEntry(record: Pick<PaiQuestionRecord, "cell" | "unit" | "code" | "rtMs" | "timedOut">): string {
    const time = record.code === "h"
        ? "-"
        : record.timedOut
            ? "x"
            : String(Math.max(0, Math.min(120, Math.floor((record.rtMs ?? 0) / 100))))
    return `${record.cell ?? "?"}${two(record.unit)}.${record.code}.${time}`
}

export function formatPaiTestCodes(records: ReadonlyArray<Pick<PaiQuestionRecord, "cell" | "unit" | "code" | "rtMs" | "timedOut">>): string {
    return records.map(formatPaiTestEntry).join("|")
}

export interface DecodedPaiTestEntry {
    cell: PaiCell
    unit: number
    code: PaiCode
    // deciseconds from the cue's onset; null at a time-out or for h
    deciseconds: number | null
    timedOut: boolean
}

export function decodePaiTestCodes(text: unknown): DecodedPaiTestEntry[] {
    if (typeof text !== "string" || text === "") return []
    return text.split("|").flatMap((part): DecodedPaiTestEntry[] => {
        const match = /^([ABCD])(\d{2})\.([cfowunth])\.(\d{1,3}|x|-)$/.exec(part)
        if (!match) return []
        const time = match[4]
        return [{
            cell: match[1] as PaiCell,
            unit: Number(match[2]),
            code: match[3] as PaiCode,
            deciseconds: time === "x" || time === "-" ? null : Number(time),
            timedOut: time === "x"
        }]
    })
}

// "1:07,03!,…;2:…": the unit numbers of both lists in their order, each at
// most one mark ("!" a hidden page, before "~" a timing deviation)
export function formatPaiStudyCodes(list1: readonly number[], list2: readonly number[], marks: readonly PaiPairMark[]): string {
    const listCodes = (units: readonly number[], offset: number) => units.map((unit, index) => `${two(unit)}${marks[offset + index] ?? ""}`).join(",")
    return `1:${listCodes(list1, 0)};2:${listCodes(list2, list1.length)}`
}

export interface DecodedPaiStudyCodes {
    list1: Array<{ unit: number; mark: PaiPairMark }>
    list2: Array<{ unit: number; mark: PaiPairMark }>
}

export function decodePaiStudyCodes(text: unknown): DecodedPaiStudyCodes | null {
    if (typeof text !== "string") return null
    const match = /^1:([^;]*);2:(.*)$/.exec(text)
    if (!match) return null
    const parse = (part: string) => part.split(",").map((entry) => {
        const item = /^(\d{2})([!~]?)$/.exec(entry)
        return item ? { unit: Number(item[1]), mark: item[2] as PaiPairMark } : null
    })
    const list1 = parse(match[1])
    const list2 = parse(match[2])
    if (list1.some((item) => item === null) || list2.some((item) => item === null)) return null
    return { list1: list1 as DecodedPaiStudyCodes["list1"], list2: list2 as DecodedPaiStudyCodes["list2"] }
}

// --- the summary ------------------------------------------------------------------------------------------------

export interface PaiSummary {
    taskVersion: string
    // the material: the device's language at the start and its pool
    language: PaiLanguage
    materialVersion: string
    // the factor as the server assigned it (same key) and the plan's seed
    pairRotation: string
    seed: number | null
    complete: boolean
    skipped: boolean
    aborted: boolean
    abortPhase: PaiAbortPhase | null
    studyInterrupted: boolean
    interruptPhase: PaiInterruptPhase | null
    repeat: boolean
    // read by the server (qualityExclusion.ts): a repeat, an ended, skipped,
    // interrupted or incomplete run and a run without any entry stay out of
    // every class figure, counted apart
    qualityExclude: boolean
    // not one word confirmed or left in the field in all 20 questions
    noEntries: boolean
    // per cell: c + f over the valid questions in percent (null under 4 valid)
    l1ControlPct: number | null
    l1OverlapPct: number | null
    l2ControlPct: number | null
    l2OverlapPct: number | null
    // retroactive (A − B) and proactive (C − D) interference in points
    riDiff: number | null
    piDiff: number | null
    // the same with exact answers only (c)
    riDiffExact: number | null
    piDiffExact: number | null
    // "v|v|v|v" and "k|k|k|k" in the order L1K|L1Ü|L2K|L2Ü
    validCounts: string | null
    correctCounts: string | null
    // o in L1Ü and in L2Ü
    otherListL1: number | null
    otherListL2: number | null
    // w, n + t, the time-outs, u, f and several words at the time-out
    shownWordEntries: number | null
    omissions: number | null
    timeouts: number | null
    unknownEntries: number | null
    fuzzyHits: number | null
    remainders: number | null
    // the practice questions answered correctly (0-2)
    practiceCorrect: number | null
    noticedRepeat: PaiNoticed | null
    testCodes: string | null
    studyCodes: string | null
    technicalQuestions: number | null
    blurCount: number
    endPauses: number
    breakMs: number | null
    // the median time to a confirmed word (Enter or "Next")
    medianAnswerMs: number | null
    // the measured pair duration (median) and the largest onset deviation
    pairMsMedian: number | null
    onsetDriftMs: number | null
    durationSec: number | null
    // the platform's suspect and timeout rules never apply
    suspectCount: number
    timeoutRate: number
}

const round2 = (value: number) => Number(value.toFixed(2))
const finiteOr = <T>(value: unknown, fallback: T): number | T => (typeof value === "number" && Number.isFinite(value) ? value : fallback)

interface CellTally {
    valid: number
    correct: number
    exact: number
}

function tallyCells(records: readonly PaiQuestionRecord[]): Record<PaiCell, CellTally> {
    const tally = Object.fromEntries(PAI_CELLS.map((cell) => [cell, { valid: 0, correct: 0, exact: 0 }])) as Record<PaiCell, CellTally>
    for (const record of records) {
        if (!record.cell || !paiIsValid(record.code)) continue
        const cell = tally[record.cell]
        cell.valid += 1
        if (paiIsCorrect(record.code)) cell.correct += 1
        if (record.code === "c") cell.exact += 1
    }
    return tally
}

// k of v in percent (two decimals), null under MIN_VALID_PER_CELL valid questions
export function paiCellPercent(correct: number, valid: number): number | null {
    return valid >= PAI_STRUCTURE.MIN_VALID_PER_CELL ? round2((correct / valid) * 100) : null
}

// the difference of two cells in points (two decimals), from the counts
export function paiCellDifference(minuend: { correct: number; valid: number }, subtrahend: { correct: number; valid: number }): number | null {
    if (minuend.valid < PAI_STRUCTURE.MIN_VALID_PER_CELL || subtrahend.valid < PAI_STRUCTURE.MIN_VALID_PER_CELL) return null
    return round2(((minuend.correct / minuend.valid) - (subtrahend.correct / subtrahend.valid)) * 100)
}

// the main questions in test order: block 1, then block 2, by position
function mainQuestions(records: readonly PaiRecord[]): PaiQuestionRecord[] {
    return records
        .filter((record): record is PaiQuestionRecord => record.kind === "question" && !record.isPractice && (record.block === 1 || record.block === 2))
        .sort((a, b) => a.block - b.block || a.position - b.position)
}

export function computePaiSummary(records: readonly PaiRecord[]): PaiSummary {
    const ends = records.filter((record): record is PaiEndRecord => record.kind === "end")
    const end = ends[ends.length - 1] ?? null
    const language: PaiLanguage = isPaiLanguage(end?.language) ? end.language : "de"
    const skipped = end?.skipped === true
    const aborted = !skipped && end?.aborted === true
    // an interruption counts for a run that went on; an ended run is only
    // ended, a skipped one only skipped
    const interrupted = !skipped && !aborted && end?.studyInterrupted === true
    const repeat = end?.repeat === true
    const questions = mainQuestions(records)
    const practice = records.filter((record): record is PaiQuestionRecord => record.kind === "question" && record.isPractice)
    const testComplete = end?.testComplete === true && questions.length === PAI_STRUCTURE.BLOCK_QUESTIONS * 2
    // the values exist for every run that answered both blocks (an
    // interrupted list included: the own result), never for an ended or
    // skipped one
    const evaluated = !skipped && !aborted && testComplete
    const complete = evaluated && end?.listsComplete === true
    const tally = tallyCells(questions)
    const pct = (cell: PaiCell) => (evaluated ? paiCellPercent(tally[cell].correct, tally[cell].valid) : null)
    const exactOf = (cell: PaiCell) => ({ correct: tally[cell].exact, valid: tally[cell].valid })
    const count = (test: (record: PaiQuestionRecord) => boolean) => (evaluated ? questions.filter(test).length : null)
    const noEntries = evaluated && !questions.some((record) => paiHasEntry(record.code))
    const rotation = typeof end?.rotation === "number" && isPaiRotation(String(end.rotation)) ? end.rotation : 0
    const seed = isSeed(end?.seed) ? end.seed : null
    const confirmed = questions.filter((record) => paiIsValid(record.code) && (record.how === "enter" || record.how === "button") && typeof record.rtMs === "number" && Number.isFinite(record.rtMs)).map((record) => record.rtMs as number)
    const pairMs = (end?.pairMs ?? []).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const pairMedian = medianOrNull(pairMs)
    const drift = finiteOr(end?.onsetDriftMs, null)
    const medianAnswer = evaluated ? medianOrNull(confirmed) : null
    const durationMs = finiteOr(end?.durationMs, null)
    const breakMs = finiteOr(end?.breakMs, null)
    const list1 = Array.isArray(end?.list1) ? end.list1 : []
    const list2 = Array.isArray(end?.list2) ? end.list2 : []
    const noticed = end?.noticedRepeat
    const noticedRepeat: PaiNoticed | null = evaluated && (noticed === "yes" || noticed === "no" || noticed === "unsure") ? noticed : null
    const studyCodes = !skipped && end && list1.length === PAI_STRUCTURE.LIST_PAIRS && list2.length === PAI_STRUCTURE.LIST_PAIRS
        ? formatPaiStudyCodes(list1, list2, end.marks ?? [])
        : null

    return {
        taskVersion: PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION,
        language,
        materialVersion: end?.materialVersion ?? PAI_MATERIAL_VERSIONS[language],
        pairRotation: String(rotation),
        seed,
        complete,
        skipped,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        studyInterrupted: interrupted,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        repeat,
        qualityExclude: repeat || skipped || aborted || interrupted || !complete || noEntries,
        noEntries,
        l1ControlPct: pct("A"),
        l1OverlapPct: pct("B"),
        l2ControlPct: pct("C"),
        l2OverlapPct: pct("D"),
        riDiff: evaluated ? paiCellDifference(tally.A, tally.B) : null,
        piDiff: evaluated ? paiCellDifference(tally.C, tally.D) : null,
        riDiffExact: evaluated ? paiCellDifference(exactOf("A"), exactOf("B")) : null,
        piDiffExact: evaluated ? paiCellDifference(exactOf("C"), exactOf("D")) : null,
        validCounts: evaluated ? PAI_CELLS.map((cell) => tally[cell].valid).join("|") : null,
        correctCounts: evaluated ? PAI_CELLS.map((cell) => tally[cell].correct).join("|") : null,
        otherListL1: count((record) => record.cell === "B" && record.code === "o"),
        otherListL2: count((record) => record.cell === "D" && record.code === "o"),
        shownWordEntries: count((record) => record.code === "w"),
        omissions: count((record) => paiIsNoAnswer(record.code)),
        timeouts: count((record) => record.timedOut === true && record.code !== "h"),
        unknownEntries: count((record) => record.code === "u"),
        fuzzyHits: count((record) => record.code === "f"),
        remainders: count((record) => record.remainder === true),
        practiceCorrect: practice.length > 0 ? practice.filter((record) => paiIsCorrect(record.code)).length : null,
        noticedRepeat,
        testCodes: evaluated ? formatPaiTestCodes(questions) : null,
        studyCodes,
        technicalQuestions: count((record) => record.code === "h"),
        blurCount: Math.max(0, Math.round(finiteOr(end?.blurCount, 0))),
        endPauses: Math.max(0, Math.round(finiteOr(end?.endPauses, 0))),
        breakMs: breakMs === null ? null : Math.max(0, Math.round(breakMs)),
        medianAnswerMs: medianAnswer === null ? null : Math.round(medianAnswer),
        pairMsMedian: pairMedian === null ? null : Number(pairMedian.toFixed(1)),
        onsetDriftMs: drift === null ? null : Number(drift.toFixed(1)),
        durationSec: durationMs === null ? null : Math.max(0, Math.round(durationMs / 1000)),
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the comparison rule -------------------------------------------------------------------------------------------

const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// A run in the class comparison (isPaiComparable): complete (both lists and
// both test blocks to their end; the final question is optional), not
// repeated, ended, skipped or interrupted, at least one entry, and at least
// four valid questions in each of the four cells. taskMetadata.ts writes the
// same rule out for the headline (that module stays import-free).
export function isPaiComparable(summary: Record<string, unknown>): boolean {
    return summary.complete === true
        && summary.repeat !== true
        && summary.aborted !== true
        && summary.skipped !== true
        && summary.studyInterrupted !== true
        && summary.noEntries !== true
        && summary.qualityExclude !== true
        && [summary.l1ControlPct, summary.l1OverlapPct, summary.l2ControlPct, summary.l2OverlapPct, summary.riDiff, summary.piDiff].every(finite)
}

// complete and kept, but a cell with fewer than four valid questions (its
// own reason: too few valid questions; never qualityExclude)
export function paiTooFewValid(summary: Record<string, unknown>): boolean {
    return summary.complete === true
        && summary.repeat !== true
        && summary.aborted !== true
        && summary.skipped !== true
        && summary.studyInterrupted !== true
        && summary.noEntries !== true
        && !isPaiComparable(summary)
}

// --- the class values -------------------------------------------------------------------------------------------------

// "v|v|v|v" as four numbers (null when the string is not four counts)
export function parsePaiCounts(text: unknown): number[] | null {
    if (typeof text !== "string") return null
    const parts = text.split("|")
    if (parts.length !== PAI_CELLS.length || !parts.every((part) => /^\d{1,2}$/.test(part))) return null
    return parts.map(Number)
}

// a person's share of right answers over all valid questions, percent
export function paiOverallPercent(summary: Record<string, unknown>): number | null {
    const valid = parsePaiCounts(summary.validCounts)
    const correct = parsePaiCounts(summary.correctCounts)
    if (!valid || !correct) return null
    const total = valid.reduce((sum, value) => sum + value, 0)
    return total > 0 ? round2((correct.reduce((sum, value) => sum + value, 0) / total) * 100) : null
}

// the answers of the valid overlap questions (L1Ü + L2Ü, at most 10): the
// own tile "Answers from the other list" (k of n)
export function paiOtherListOfOverlap(summary: Record<string, unknown>): { others: number; valid: number } | null {
    const valid = parsePaiCounts(summary.validCounts)
    if (!valid || !finite(summary.otherListL1) || !finite(summary.otherListL2)) return null
    return { others: summary.otherListL1 + summary.otherListL2, valid: valid[1] + valid[3] }
}

export type PaiAnswerKind = "correct" | "otherList" | "otherWord" | "none"
export const PAI_ANSWER_KINDS: readonly PaiAnswerKind[] = ["correct", "otherList", "otherWord", "none"]

export function paiAnswerKind(code: PaiCode): PaiAnswerKind | null {
    if (code === "c" || code === "f") return "correct"
    if (code === "o") return "otherList"
    if (code === "w" || code === "u") return "otherWord"
    if (code === "n" || code === "t") return "none"
    return null
}

// a person's valid answers of a cell by kind (right, the other list's word,
// another word, no answer), from testCodes
export function paiKindCounts(summary: Record<string, unknown>, cell: PaiCell): number[] {
    const counts = PAI_ANSWER_KINDS.map(() => 0)
    for (const entry of decodePaiTestCodes(summary.testCodes)) {
        if (entry.cell !== cell) continue
        const kind = paiAnswerKind(entry.code)
        if (kind) counts[PAI_ANSWER_KINDS.indexOf(kind)] += 1
    }
    return counts
}

// the errors on overlap cues (valid L1Ü + L2Ü questions not answered right)
// and how many of them were the other list's word, over comparable runs
export function paiOverlapErrors(summaries: ReadonlyArray<Record<string, unknown>>): { errors: number; others: number } {
    let errors = 0
    let others = 0
    for (const summary of summaries) {
        if (!isPaiComparable(summary)) continue
        for (const entry of decodePaiTestCodes(summary.testCodes)) {
            if ((entry.cell !== "B" && entry.cell !== "D") || entry.code === "h" || paiIsCorrect(entry.code)) continue
            errors += 1
            if (entry.code === "o") others += 1
        }
    }
    return { errors, others }
}

// fewer / equal / more right answers for overlap cues than for controls
// (a positive difference = fewer for overlap cues), over comparable runs
export function paiDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>, key: "riDiff" | "piDiff"): { fewer: number; equal: number; more: number; count: number } {
    const values = summaries.filter(isPaiComparable).map((summary) => summary[key]).filter(finite)
    return {
        fewer: values.filter((value) => value > 0).length,
        equal: values.filter((value) => value === 0).length,
        more: values.filter((value) => value < 0).length,
        count: values.length
    }
}

// the material languages of a set of runs, German first
export function paiLanguagesOf(summaries: ReadonlyArray<Record<string, unknown>>): PaiLanguage[] {
    const present = new Set(summaries.map((summary) => summary.language).filter(isPaiLanguage))
    return (["de", "en"] as const).filter((language) => present.has(language))
}

// the pairs with a timing mark ("~") of a run, from studyCodes
export function paiTimingMarks(summary: Record<string, unknown>): number {
    const decoded = decodePaiStudyCodes(summary.studyCodes)
    return decoded ? [...decoded.list1, ...decoded.list2].filter((item) => item.mark === "~").length : 0
}

// --- the explanation's example ------------------------------------------------------------------------------------------

// the first L1Ü unit (cell B) of the run's first list, for the own result's
// explanation ("for you, for example, first … then …")
export function paiOwnExample(summary: Record<string, unknown>): { language: PaiLanguage; cue: string; w1: string; w2: string } | null {
    const decoded = decodePaiStudyCodes(summary.studyCodes)
    if (!decoded || !isPaiRotation(summary.pairRotation)) return null
    const rotation = Number(summary.pairRotation)
    const first = decoded.list1.find((item) => item.unit >= 1 && item.unit <= PAI_STRUCTURE.UNITS && paiCellOfUnit(item.unit, rotation) === "B")
    if (!first) return null
    const material = paiMaterialOf(summary.language)
    const unit = paiUnit(material, first.unit)
    return { language: material.language, cue: unit.cue, w1: unit.w1, w2: unit.w2 }
}

// --- the duration of a run (the duration model's test) ---------------------------------------------------------------

// the timed parts of a run without the screens and the answers: the
// practice pairs and both lists
export function paiTimedStudyMs(): number {
    const practice = PAI_TIMING.LIST_LEAD_MS + PAI_STRUCTURE.PRACTICE_PAIRS * PAI_STEP_MS
    const list = PAI_TIMING.LIST_LEAD_MS + PAI_STRUCTURE.LIST_PAIRS * PAI_STEP_MS
    return practice + 2 * list
}

// --- the simulated class -------------------------------------------------------------------------------------------------

function pick<T>(random: () => number, items: readonly T[]): T {
    return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

// A fresh simulated run scored with the task's own summary: one recall
// level per person (about 30-60 % for the controls), retroactive
// interference of about 13 points on the overlap cues of the first list
// and a smaller proactive one, part of the overlap errors the other list's
// word, a few typos, unknown words, "Don't know" answers and time-outs,
// rarely a technical question; both lists complete and on time. The
// language follows the seed run, the rotation the session's assignment.
export function simulatePaiRecords(random: () => number, options: { language: PaiLanguage; rotation: number; seed: number }): PaiRecord[] {
    const material = PAI_MATERIALS[options.language]
    const plan = buildPaiPlan(options.rotation, options.seed)
    const level = 0.3 + random() * 0.3
    const retro = 0.05 + random() * 0.16
    const pro = (random() - 0.3) * 0.12
    const chanceOf = (cell: PaiCell) => Math.min(0.95, Math.max(0.03, level - (cell === "B" ? retro : cell === "D" ? pro : 0)))
    const records: PaiRecord[] = []
    for (let index = 0; index < PAI_STRUCTURE.PRACTICE_PAIRS; index++) {
        const right = random() < 0.85
        records.push({ kind: "question", isPractice: true, block: 0, position: index + 1, unit: 0, cell: null, code: right ? "c" : "n", rtMs: Math.round(2500 + random() * 3000), how: right ? "enter" : "dontKnow", timedOut: false, remainder: false })
    }
    for (const block of [1, 2] as const) {
        for (const question of paiTestBlock(plan, material, block)) {
            const cell = question.cell as PaiCell
            let code: PaiCode
            let how: PaiAnswerHow = "enter"
            let timedOut = false
            let remainder = false
            const roll = random()
            if (random() < 0.01) {
                code = "h"
                how = "hidden"
            } else if (roll < chanceOf(cell)) {
                code = random() < 0.08 ? "f" : "c"
            } else if (paiIsOverlap(cell) && random() < 0.35) {
                code = "o"
            } else {
                const other = random()
                if (other < 0.35) {
                    code = "n"
                    how = "dontKnow"
                } else if (other < 0.5) {
                    code = "t"
                    how = "limit"
                    timedOut = true
                    remainder = random() < 0.1
                } else {
                    code = other < 0.7 ? "w" : "u"
                }
            }
            if (!timedOut && code !== "h" && how === "enter" && random() < 0.05) {
                // a word left in the field at the time-out still counts
                how = "limit"
                timedOut = true
            }
            const rtMs = code === "h" ? null : timedOut ? PAI_TIMING.ANSWER_LIMIT_MS : Math.round(Math.min(PAI_TIMING.ANSWER_LIMIT_MS - 50, 2200 + random() * 6500))
            records.push({ kind: "question", isPractice: false, block, position: question.position, unit: question.unit, cell, code, rtMs, how, timedOut, remainder })
        }
    }
    const pairMs = Array.from({ length: PAI_STRUCTURE.LIST_PAIRS * 2 }, () => Number((PAI_TIMING.PAIR_MS + random() * 17).toFixed(1)))
    records.push({
        kind: "end",
        language: options.language,
        materialVersion: material.materialVersion,
        rotation: options.rotation,
        seed: options.seed,
        list1: [...plan.list1],
        list2: [...plan.list2],
        marks: Array.from({ length: PAI_STRUCTURE.LIST_PAIRS * 2 }, (): PaiPairMark => ""),
        pairMs,
        onsetDriftMs: Number((random() * 18).toFixed(1)),
        listsComplete: true,
        testComplete: true,
        studyInterrupted: false,
        interruptPhase: null,
        noticedRepeat: random() < 0.15 ? null : pick(random, ["yes", "yes", "yes", "no", "unsure"] as const),
        blurCount: random() < 0.1 ? 1 : 0,
        endPauses: 0,
        breakMs: Math.round(2500 + random() * 7000),
        durationMs: Math.round(300000 + random() * 120000),
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false
    })
    return records
}

export function reconcileSimulatedPairedAssociateInterferenceSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    const language: PaiLanguage = isPaiLanguage(seed.language) ? seed.language : "de"
    const rotation = paiRotationFrom({ pairRotation: variant.pairRotation }, random)
    const records = simulatePaiRecords(random, { language, rotation, seed: drawSeed(random) })
    return computePaiSummary(records) as unknown as Record<string, unknown>
}
