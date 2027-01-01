// Serial position, free recall (serial_position): the word pools, the 30
// counterbalanced forms, the normalisation of typed entries and the scoring,
// shared by the runner (serial_position.tsx), the rehearsal reconciler and
// the unit tests. Lecture demonstration after Murdock (1962) and Glanzer &
// Cunitz (1966): two lists of 15 words, 60 s of free recall each.
// v0.20.9: an optional filler task between the last word and the recall
// (30 s of counting backwards in threes, Glanzer & Cunitz, 1966, Exp. 2),
// for every student or for half of the class (a condition factor).

import { SP_FILLER, SP_FILLER_GROUPS, SP_STRUCTURE, validateSerialPositionConfig, type SpFillerGroup } from "./taskMetadata"
import { meanOrNull } from "./taskMath"
import { seededRandom } from "./taskSequence"
import {
    checkEntry as checkFreeRecallEntry,
    formatEntries as formatFreeRecallEntries,
    formatHits,
    scoreFreeRecall,
    type FreeRecallEntryKind,
    type FreeRecallEntryProblem
} from "./freeRecallLogic"
import { materialLanguage } from "../locale"
import { toHalfWidth } from "../locale/halfWidth"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type SpListId = "A" | "B"

export interface SpWordPool {
    // the base order of both lists; a form rotates them
    A: readonly string[]
    B: readonly string[]
    // the practice list, in this order
    practice: readonly string[]
}

// Concrete, frequent nouns in an editorial order; not a normed list. The
// German set is the one of the specification with two words replaced
// (v0.13.6): Glocke for Hose, too close to Dose of the other list, and
// Spiegel for Insel, too close to Pinsel of the same list. The English set is
// its own pool of the same kind (not a translation).
export const SP_WORD_POOLS: Record<"de" | "en", SpWordPool> = {
    de: {
        A: ["Würfel", "Leiter", "Ente", "Mantel", "Anker", "Radio", "Gabel", "Spiegel", "Besen", "Kerze", "Sonne", "Faden", "Glocke", "Pinsel", "Dach"],
        B: ["Nebel", "Zange", "Apfel", "Hotel", "Ring", "Eimer", "Brief", "Palme", "Dose", "Schuh", "Glas", "Koffer", "Fahne", "Teller", "Lupe"],
        practice: ["Teich", "Zelt", "Münze"]
    },
    en: {
        A: ["Candle", "Ladder", "Duck", "Coat", "Anchor", "Radio", "Fork", "Island", "Broom", "Kettle", "Sun", "Thread", "Shirt", "Brush", "Roof"],
        B: ["Fog", "Pliers", "Apple", "Hotel", "Ring", "Bucket", "Letter", "Palm", "Jar", "Shoe", "Glass", "Trunk", "Flag", "Plate", "Mirror"],
        practice: ["Pond", "Tent", "Coin"]
    }
}

// the material registry's spec (src/lib/tasks/material): no version string of its own
export const SERIAL_POSITION_MATERIAL_SPEC = defineMaterialSpec<SpWordPool>({
    taskName: "serial_position",
    kinds: ["words"],
    variants: [
        { language: "de", version: "", material: SP_WORD_POOLS.de },
        { language: "en", version: "", material: SP_WORD_POOLS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const SP_LANGUAGES = SERIAL_POSITION_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function getWordPool(locale: string): SpWordPool {
    return variantOf(SERIAL_POSITION_MATERIAL_SPEC, materialLanguage(locale, SP_LANGUAGES)).material
}

// A form: a cyclic shift and the order of the lists. Form f (0 to 29): shift
// s = f mod 15, order A-B for f < 15 and B-A otherwise. List A is rotated
// left by s positions, list B by (s + 7) mod 15, so that over a full set of
// 30 forms every word stands at every position equally often and both lists
// come first equally often.
export interface SpForm {
    form: number
    shift: number
    order: readonly [SpListId, SpListId]
}

export function getForm(form: number): SpForm {
    const index = ((Math.round(form) % SP_STRUCTURE.FORMS) + SP_STRUCTURE.FORMS) % SP_STRUCTURE.FORMS
    const shift = index % SP_STRUCTURE.LIST_LENGTH
    return { form: index, shift, order: index < SP_STRUCTURE.LIST_LENGTH ? ["A", "B"] : ["B", "A"] }
}

export function drawForm(random: () => number = Math.random): SpForm {
    return getForm(Math.floor(random() * SP_STRUCTURE.FORMS))
}

function rotateLeft<T>(items: readonly T[], by: number): T[] {
    const n = items.length
    const offset = ((by % n) + n) % n
    return items.map((_, index) => items[(index + offset) % n])
}

// the words of one list in the order a form presents them
export function getListWords(pool: SpWordPool, listId: SpListId, form: SpForm): string[] {
    return listId === "A"
        ? rotateLeft(pool.A, form.shift)
        : rotateLeft(pool.B, (form.shift + 7) % SP_STRUCTURE.LIST_LENGTH)
}

// --- the filler task (v0.20.9) ----------------------------------------------
// Counting backwards in threes from a three-digit number: a new start per
// list from the run's seed (the practice list first, then list 1 and 2),
// one number per entry, no feedback. A step is correct when it is the
// number before it minus 3 (the start for the first entry, else the
// previous entry), so one slip does not make every later step wrong.

export const SP_FILLER_START_MIN = 400
export const SP_FILLER_START_MAX = 999
// at most this many digits per entry, and entries per filler (far above 30 s of counting)
export const SP_FILLER_MAX_DIGITS = 4
export const SP_FILLER_MAX_ENTRIES = 60

// the start numbers of the practice list and of the test lists, in this order
export function fillerStarts(seed: number, count: number = SP_STRUCTURE.LISTS + 1): number[] {
    const random = seededRandom(seed)
    const span = SP_FILLER_START_MAX - SP_FILLER_START_MIN + 1
    return Array.from({ length: count }, () => SP_FILLER_START_MIN + Math.min(span - 1, Math.floor(random() * span)))
}

// does this student count backwards before each recall?
export function fillerApplies(fillerTask: number, assignment?: Record<string, string> | null): boolean {
    if (fillerTask === SP_FILLER.ALL) return true
    if (fillerTask === SP_FILLER.HALF) return assignment?.fillerGroup === "filler"
    return false
}

// the student's group in the "half of the class" setting (null otherwise or without a valid assignment)
export function fillerGroupOf(fillerTask: number, assignment?: Record<string, string> | null): SpFillerGroup | null {
    if (fillerTask !== SP_FILLER.HALF) return null
    const level = assignment?.fillerGroup
    return (SP_FILLER_GROUPS as readonly string[]).includes(level ?? "") ? (level as SpFillerGroup) : null
}

// a typed entry as a whole number of at most four digits, or null
export function parseFillerEntry(text: string): number | null {
    const trimmed = toHalfWidth(text).trim()
    if (!/^\d{1,4}$/.test(trimmed)) return null
    return Number(trimmed)
}

export interface SpFillerResult {
    seconds: number
    entries: number
    correct: number
    start: number
    // the page was hidden during the filler (a test list: the list is then
    // interrupted and leaves the curve, as after a hidden presentation)
    hidden?: true
}

export function scoreFiller(start: number, entries: readonly number[], seconds: number, hidden = false): SpFillerResult {
    let previous = start
    let correct = 0
    for (const entry of entries) {
        if (entry === previous - 3) correct += 1
        previous = entry
    }
    return { seconds, entries: entries.length, correct, start, ...(hidden ? { hidden: true as const } : {}) }
}

// --- entries ---------------------------------------------------------------
// The normalisation, the rule for one entry, the one-edit test and the
// strings come from the shared free recall (freeRecallLogic.ts, v0.16.1);
// this task keeps its limits and its scoring rule (both lists as candidates,
// the typo-tolerant pass for entries of at least five letters).

export { normalizeEntry, withinOneEdit, formatHits, parseHits } from "./freeRecallLogic"

export type SpEntryProblem = FreeRecallEntryProblem

// the rule for one typed entry; previous: the normalised entries so far
export function checkEntry(text: string, previous: readonly string[]): { ok: true; normalized: string } | { ok: false; problem: SpEntryProblem } {
    return checkFreeRecallEntry(text, previous, { maxEntryChars: SP_STRUCTURE.MAX_ENTRY_CHARS, maxEntries: SP_STRUCTURE.MAX_ENTRIES })
}

export type SpHitKind = "exact" | "fuzzy"

// What an entry turned out to be: a hit of the primary scoring, a hit of the
// typo-tolerant pass only, a word of the other list, or nothing known
export type SpEntryKind = FreeRecallEntryKind

// One entry as it is kept: no typed text, only the order (the array), the
// time since the recall began, what it was and, for hits, the list position
// (1 to 15). The runner holds the typed words in memory during the recall only.
export interface SpEntry {
    atMs: number
    kind: SpEntryKind
    position: number | null
}

// "h3@4.2|u@7.9|i@10.0": kind, list position for hits, seconds since the
// recall began; the order of the entries is the order of input
export function formatEntries(entries: readonly SpEntry[]): string {
    return formatFreeRecallEntries(entries)
}

export interface SpListResult {
    kind: "list"
    // 1 or 2: the order in the run
    listIndex: number
    listId: SpListId
    form: number
    words: string[]
    entries: SpEntry[]
    // per position: the hit of the primary scoring (exact after normalisation)
    hits: boolean[]
    // per position: hit of the primary scoring or of the typo-tolerant pass
    hitsFuzzy: boolean[]
    // entries that matched a word of the other list
    intrusions: number
    // entries that matched nothing, under both scorings
    unknown: number
    // the text in the field when the time ran out that was not one word
    invalidRemainder: number
    // the presentation was interrupted (tab hidden), or v0.20.9 the filler
    // (filler.hidden): the list leaves the primary curve
    interrupted: boolean
    // v0.20.9: the filler task before this recall (null without one) and
    // the student's group in the "half of the class" setting (null otherwise)
    filler: SpFillerResult | null
    fillerGroup: SpFillerGroup | null
    timestampIso: string
}

export interface SpPracticeResult {
    kind: "practice"
    // the practice list: the result page counts only the two lists
    isPractice: true
    entries: number
    // v0.20.9: the short practice filler (null without the filler task)
    filler?: SpFillerResult | null
    timestampIso: string
}

export type SpRecord = SpListResult | SpPracticeResult

export function isListResult(record: SpRecord): record is SpListResult {
    return record.kind === "list"
}

// Scores the entries of one list: exact matches first (each target at most
// once, the earliest entry wins), then the typo-tolerant pass for entries of
// at least five letters with exactly one candidate in the whole pool that
// belongs to this list. An exact match of the other list is an intrusion.
export function scoreList(
    entries: readonly string[],
    words: readonly string[],
    otherListWords: readonly string[]
): Pick<SpListResult, "hits" | "hitsFuzzy" | "intrusions" | "unknown"> & { kinds: Array<{ kind: SpEntryKind; position: number | null }> } {
    return scoreFreeRecall(entries, words, {
        intrusions: otherListWords,
        fuzzy: { minLength: SP_STRUCTURE.FUZZY_MIN_LETTERS, lengthOf: "entry", candidates: "targetsAndIntrusions" }
    })
}

export interface SpSummary {
    // words recalled (exact scoring), over the lists that count
    recallTotal: number | null
    recallPct: number | null
    recallList1: number | null
    recallList2: number | null
    // the curve: percent recalled per position, averaged over the lists (pos1Pct to pos15Pct)
    pos1Pct: number | null
    pos2Pct: number | null
    pos3Pct: number | null
    pos4Pct: number | null
    pos5Pct: number | null
    pos6Pct: number | null
    pos7Pct: number | null
    pos8Pct: number | null
    pos9Pct: number | null
    pos10Pct: number | null
    pos11Pct: number | null
    pos12Pct: number | null
    pos13Pct: number | null
    pos14Pct: number | null
    pos15Pct: number | null
    // percentage points: positions 1-3 minus 7-9, and 13-15 minus 7-9
    primacyEffect: number | null
    recencyEffect: number | null
    // additional hits of the typo-tolerant scoring (sensitivity check)
    fuzzyExtra: number | null
    // v0.20.9: the setting (0 none, 1 every student, 2 half of the class),
    // the group in the "half" setting (the condition factor's key, so the
    // rehearsal's synthetic students follow their assignment), whether this
    // run counted backwards before the recalls, and per scored list the
    // numbers entered and the correct steps (null without a filler)
    fillerTask: number
    fillerGroup: SpFillerGroup | null
    hadFiller: boolean
    fillerEntries: number | null
    fillerCorrect: number | null
    intrusions: number
    unknownEntries: number
    invalidRemainders: number
    listsPresented: number
    listsScored: number
    // a list was interrupted or missing: the run leaves the primary class curve
    incomplete: boolean
    // read by the server (qualityExclusion.ts): an incomplete run stays out of
    // the class curve, the headline and n, and is counted as excluded
    qualityExclude: boolean
    form: number | null
    firstList: SpListId | null
    // the resolution for the result page and the CSV: the words in their
    // order and the hits as "1|0|..." (a digit string would lose its leading
    // zeros in spreadsheets); the entries as formatEntries writes them
    list1Words: string | null
    list1Hits: string | null
    list1Entries: string | null
    list2Words: string | null
    list2Hits: string | null
    list2Entries: string | null
    suspectCount: number
    timeoutRate: number
}

function percent(values: number[]): number | null {
    const mean = meanOrNull(values)
    return mean === null ? null : Number((mean * 100).toFixed(1))
}

export function computeSerialPositionSummary(records: readonly SpRecord[], meta?: { config?: { lists?: number; fillerTask?: number } }): SpSummary {
    const lists = records.filter(isListResult).sort((a, b) => a.listIndex - b.listIndex)
    const fillerTask = validateSerialPositionConfig(meta?.config ?? {}).fillerTask
    const expected = Math.max(1, Math.min(SP_STRUCTURE.LISTS, Math.round(Number(meta?.config?.lists) || SP_STRUCTURE.LISTS)))
    const scored = lists.filter((list) => !list.interrupted)
    const incomplete = lists.length < expected || scored.length < lists.length

    const positions: (number | null)[] = Array.from({ length: SP_STRUCTURE.LIST_LENGTH }, (_, index) =>
        percent(scored.map((list) => (list.hits[index] ? 1 : 0)))
    )
    const bandMean = (from: number, to: number) => meanOrNull(positions.slice(from - 1, to).filter((value): value is number => value !== null))
    const middle = bandMean(7, 9)
    const early = bandMean(1, 3)
    const late = bandMean(13, 15)
    const recallTotal = scored.length > 0 ? scored.reduce((sum, list) => sum + list.hits.filter(Boolean).length, 0) : null
    const fuzzyTotal = scored.length > 0 ? scored.reduce((sum, list) => sum + list.hitsFuzzy.filter(Boolean).length, 0) : null
    const first = lists[0] ?? null
    const second = lists[1] ?? null
    // the filler of the scored lists (a list without a record of it counts as none)
    const fillers = scored.map((list) => list.filler ?? null).filter((filler): filler is SpFillerResult => filler !== null)
    const perList = (read: (filler: SpFillerResult) => number) => (fillers.length > 0 ? Number((fillers.reduce((sum, filler) => sum + read(filler), 0) / fillers.length).toFixed(1)) : null)

    const summary: SpSummary = {
        recallTotal,
        recallPct: recallTotal !== null ? Number(((recallTotal / (scored.length * SP_STRUCTURE.LIST_LENGTH)) * 100).toFixed(1)) : null,
        recallList1: first && !first.interrupted ? first.hits.filter(Boolean).length : null,
        recallList2: second && !second.interrupted ? second.hits.filter(Boolean).length : null,
        pos1Pct: null, pos2Pct: null, pos3Pct: null, pos4Pct: null, pos5Pct: null, pos6Pct: null, pos7Pct: null, pos8Pct: null,
        pos9Pct: null, pos10Pct: null, pos11Pct: null, pos12Pct: null, pos13Pct: null, pos14Pct: null, pos15Pct: null,
        primacyEffect: early !== null && middle !== null ? Number((early - middle).toFixed(1)) : null,
        recencyEffect: late !== null && middle !== null ? Number((late - middle).toFixed(1)) : null,
        fuzzyExtra: recallTotal !== null && fuzzyTotal !== null ? fuzzyTotal - recallTotal : null,
        fillerTask,
        fillerGroup: fillerTask === SP_FILLER.HALF ? lists.find((list) => list.fillerGroup)?.fillerGroup ?? null : null,
        hadFiller: lists.some((list) => list.filler !== null && list.filler !== undefined),
        fillerEntries: perList((filler) => filler.entries),
        fillerCorrect: perList((filler) => filler.correct),
        intrusions: lists.reduce((sum, list) => sum + list.intrusions, 0),
        unknownEntries: lists.reduce((sum, list) => sum + list.unknown, 0),
        invalidRemainders: lists.reduce((sum, list) => sum + list.invalidRemainder, 0),
        listsPresented: lists.length,
        listsScored: scored.length,
        incomplete,
        qualityExclude: incomplete,
        form: first?.form ?? null,
        firstList: first?.listId ?? null,
        list1Words: first ? first.words.join("|") : null,
        list1Hits: first ? formatHits(first.hits) : null,
        list1Entries: first ? formatEntries(first.entries) : null,
        list2Words: second ? second.words.join("|") : null,
        list2Hits: second ? formatHits(second.hits) : null,
        list2Entries: second ? formatEntries(second.entries) : null,
        suspectCount: 0,
        timeoutRate: 0
    }
    positions.forEach((value, index) => {
        ;(summary as unknown as Record<string, number | null>)[`pos${index + 1}Pct`] = value
    })
    return summary
}

// "Simulate class": the positions are drawn as hits again (0, 50 or 100 with
// two lists), the totals and the two differences follow them
export function reconcileSimulatedSerialPositionSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    const listsScored = typeof seed.listsScored === "number" && seed.listsScored > 0 ? Math.round(seed.listsScored) : SP_STRUCTURE.LISTS
    if (listsScored === 0) return out
    // v0.20.9: the filler follows the setting and, for half of the class,
    // the group the session assigned (applied to the variant before this
    // runs); a filler run loses the recency part of the seed's curve
    const fillerTask = typeof seed.fillerTask === "number" ? seed.fillerTask : SP_FILLER.NONE
    const group = fillerTask === SP_FILLER.HALF && (variant.fillerGroup === "filler" || variant.fillerGroup === "noFiller") ? variant.fillerGroup : null
    const hadFiller = fillerTask === SP_FILLER.ALL || group === "filler"
    out.fillerTask = fillerTask
    out.fillerGroup = group
    out.hadFiller = hadFiller
    out.fillerEntries = hadFiller ? Number((8 + random() * 6).toFixed(1)) : null
    out.fillerCorrect = hadFiller ? Number(Math.max(0, (out.fillerEntries as number) - random() * 3).toFixed(1)) : null
    const middleOfSeed = [7, 8, 9].map((index) => (typeof seed[`pos${index}Pct`] === "number" ? (seed[`pos${index}Pct`] as number) : 50))
    const middleLevel = middleOfSeed.reduce((sum, value) => sum + value, 0) / middleOfSeed.length
    const hits: number[][] = Array.from({ length: listsScored }, () => [])
    const positions: number[] = []
    for (let index = 1; index <= SP_STRUCTURE.LIST_LENGTH; index++) {
        const seedValue = typeof seed[`pos${index}Pct`] === "number" ? (seed[`pos${index}Pct`] as number) : 50
        // with the filler the last five positions fall to the middle's level (no recency)
        const level = hadFiller && index > SP_STRUCTURE.LIST_LENGTH - 5 ? Math.min(seedValue, middleLevel) : seedValue
        const probability = Math.min(0.95, Math.max(0.1, level / 100))
        let count = 0
        for (let list = 0; list < listsScored; list++) {
            const hit = random() < probability ? 1 : 0
            hits[list].push(hit)
            count += hit
        }
        const value = Number(((count / listsScored) * 100).toFixed(1))
        positions.push(value)
        out[`pos${index}Pct`] = value
    }
    const band = (from: number, to: number) => positions.slice(from - 1, to).reduce((sum, value) => sum + value, 0) / (to - from + 1)
    out.primacyEffect = Number((band(1, 3) - band(7, 9)).toFixed(1))
    out.recencyEffect = Number((band(13, 15) - band(7, 9)).toFixed(1))
    const total = hits.reduce((sum, list) => sum + list.reduce((a, b) => a + b, 0), 0)
    out.recallTotal = total
    out.recallPct = Number(((total / (listsScored * SP_STRUCTURE.LIST_LENGTH)) * 100).toFixed(1))
    out.recallList1 = hits[0].reduce((a, b) => a + b, 0)
    out.recallList2 = listsScored > 1 ? hits[1].reduce((a, b) => a + b, 0) : null
    out.list1Hits = formatHits(hits[0].map(Boolean))
    out.list2Hits = listsScored > 1 ? formatHits(hits[1].map(Boolean)) : null
    // simulated students typed nothing that could be listed
    out.list1Entries = null
    out.list2Entries = null
    out.fuzzyExtra = Math.round(random() * 2)
    out.intrusions = Math.round(random() * 2)
    out.unknownEntries = Math.round(random() * 3)
    out.incomplete = false
    out.qualityExclude = false
    return out
}
