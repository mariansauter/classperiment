// Emotional word memory and semantic relatedness (emotional_word_memory,
// v0.18.8), shown to students as "Remembering a word list": the assignment
// (the joint cyclic offset), the study list, the schedules, the even/odd
// helpers, the rule for typed text with separators, the records, the
// scoring and the summary, the class values per word, the per-tab order
// seed and the simulation reconciler, shared by the runner
// (emotional_word_memory.tsx), the presenter
// (emotionalWordMemoryPresenter.ts), "Simulate class" and the unit tests.
//
// A short immediate version after Talmi and Moscovitch (2004): within each
// person three groups of twelve words (negative / threat, neutral words of
// one theme, unrelated neutral words), every word once in one study list,
// a 30-s even/odd task and 90 s of typed free recall. Per group: words
// recalled exactly (after the shared normalisation: case, outer spaces and
// punctuation ignored, ä/ae, ö/oe, ü/ue and ß/ss alike; no meaning or
// similarity match) / 12 x 100. The main contrast: negative minus tool
// words in percentage points; negative minus mixed and tool minus mixed are
// descriptive comparisons. A confirmed recall without any word is 0 % and
// valid; an ended or skipped run has no values (missing). Nobody is excluded
// for the result or its direction; only an interrupted list or digit task
// and a repeated run stay out of the class figures.
//
// No typed text leaves the runner: the records and the summary keep the
// kind of every entry, the base position of a hit and the time of entry,
// and the counts of unknown words, practice words, repetitions and
// remainders.

import { responseIndex, type KeyLike } from "../keys"
import { formatEntries, formatHits, normalizeEntry, parseHits, scoreFreeRecall, type FreeRecallEntryKind } from "./freeRecallLogic"
import { EWM_CATEGORIES, EWM_MATERIALS, ewmItemId, ewmMaterialOf, ewmTargets, isEwmLanguage, type EwmCategory, type EwmLanguage, type EwmMaterial } from "./emotionalWordMemoryMaterials"
import type { TaskRunContext } from "./runContext"
import { EWM_GENERATOR_VERSION, EWM_MATERIAL_VERSIONS, EWM_OFFSETS, EWM_STRUCTURE, EWM_TIMING } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { drawSeed, isSeed, seededRandom } from "./taskSequence"

// --- the assignment: the joint cyclic offset ------------------------------------------------

export function isEwmOffset(value: unknown): value is string {
    return typeof value === "string" && (EWM_OFFSETS as readonly string[]).includes(value)
}

// the offset the server assigned, else a draw (/try, a device without an answer)
export function ewmOffsetFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): number {
    const level = assignment?.offset
    if (isEwmOffset(level)) return Number(level)
    return Math.min(EWM_OFFSETS.length - 1, Math.floor(random() * EWM_OFFSETS.length))
}

// --- the study list -------------------------------------------------------------------------

// the six orders of the three groups within a triplet (index 0 ... 5)
export const EWM_PERMUTATIONS: ReadonlyArray<readonly [EwmCategory, EwmCategory, EwmCategory]> = [
    ["neg", "tool", "mixed"],
    ["neg", "mixed", "tool"],
    ["tool", "neg", "mixed"],
    ["tool", "mixed", "neg"],
    ["mixed", "neg", "tool"],
    ["mixed", "tool", "neg"]
]

const BLOCKS = EWM_STRUCTURE.WORDS_PER_GROUP

// one permutation per triplet, from the run's seed (the same seed gives the
// same list on every device)
export function drawBlockPerms(seed: number): number[] {
    const random = seededRandom(seed)
    return Array.from({ length: BLOCKS }, () => Math.min(EWM_PERMUTATIONS.length - 1, Math.floor(random() * EWM_PERMUTATIONS.length)))
}

// "0|3|5|...": a digit string would lose its leading zero in spreadsheets
export function formatBlockPerms(perms: readonly number[]): string {
    return perms.join("|")
}

export function parseBlockPerms(text: unknown): number[] | null {
    if (typeof text !== "string") return null
    const parts = text.split("|")
    if (parts.length !== BLOCKS || !parts.every((part) => /^[0-5]$/.test(part))) return null
    return parts.map(Number)
}

export interface EwmStudyItem {
    // 1 ... 36: the place in the list
    position: number
    // 0 ... 11: the triplet
    block: number
    category: EwmCategory
    // 0 ... 11: the place in the group's base order
    index: number
    // 1 ... 36: the place in the summary's base order (N1 ... M12)
    basePosition: number
    word: string
}

export function basePositionOf(category: EwmCategory, index: number): number {
    return EWM_CATEGORIES.indexOf(category) * EWM_STRUCTURE.WORDS_PER_GROUP + index + 1
}

// The specification's list: the three pools keep their base order; with
// the joint cyclic offset, triplet b holds word (b + offset) mod 12 of every
// group, in the order of its permutation. Over the twelve offsets every word
// reaches every triplet once.
export function buildEwmList(material: EwmMaterial, offset: number, perms: readonly number[]): EwmStudyItem[] {
    const items: EwmStudyItem[] = []
    for (let block = 0; block < BLOCKS; block++) {
        const index = (((block + offset) % BLOCKS) + BLOCKS) % BLOCKS
        const order = EWM_PERMUTATIONS[perms[block] ?? 0] ?? EWM_PERMUTATIONS[0]
        for (const category of order) {
            items.push({ position: items.length + 1, block, category, index, basePosition: basePositionOf(category, index), word: material.groups[category][index] })
        }
    }
    return items
}

// --- the schedules ---------------------------------------------------------------------------

export type EwmStudyStep = "fixation" | "word" | "blank" | "end"

export interface EwmStudyEvent {
    // ms from the schedule's start
    at: number
    step: EwmStudyStep
    // the word's index (0-based); -1 for the fixation and the end
    index: number
}

// words at WORD_MS with BLANK_MS after each, on one fixed schedule from the
// start, after a fixation when fixationMs > 0 (the main list; the practice
// has none)
export function ewmStudySchedule(words: number, fixationMs: number): EwmStudyEvent[] {
    const events: EwmStudyEvent[] = []
    let at = 0
    if (fixationMs > 0) {
        events.push({ at, step: "fixation", index: -1 })
        at += fixationMs
    }
    for (let index = 0; index < words; index++) {
        events.push({ at, step: "word", index })
        at += EWM_TIMING.WORD_MS
        events.push({ at, step: "blank", index })
        at += EWM_TIMING.BLANK_MS
    }
    events.push({ at, step: "end", index: -1 })
    return events
}

// the words that had appeared by an event (the word on screen included)
export function wordsShownAt(events: readonly EwmStudyEvent[], position: number): number {
    return events.slice(0, position + 1).filter((event) => event.step === "word").length
}

// the words whose time passed between two processed events without being
// rendered (a timer that came more than a word late while the page stayed
// visible): the list is then incomplete
export function wordsSkippedBetween(events: readonly EwmStudyEvent[], from: number, to: number): number {
    return events.slice(from + 1, to).filter((event) => event.step === "word").length
}

// --- the even/odd task -----------------------------------------------------------------------

export type EwmSide = "left" | "right"
export type EwmParity = "even" | "odd"

export function parityOfDigit(digit: number): EwmParity {
    return digit % 2 === 0 ? "even" : "odd"
}

// "even" on the left (F), "odd" on the right (J), the same for everyone
export function parityOfSide(side: EwmSide): EwmParity {
    return side === "left" ? "even" : "odd"
}

// F or the physical F key answers left, J or the physical J key right
// (keys.ts, mode physicalAlso: the union rule since v0.15)
const SIDE_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const PHYSICAL_ALSO = { mode: "physicalAlso" } as const
export function sideForKey(event: KeyLike): EwmSide | null {
    const field = responseIndex(event, SIDE_KEYS, PHYSICAL_ALSO)
    return field === 0 ? "left" : field === 1 ? "right" : null
}

// --- typed text --------------------------------------------------------------------------------

// Several words separated by a comma, a semicolon or a line break are single
// entries (on Enter or "Add", and for the field's text at the end). A part
// with an inner space stays one entry (and is refused as several words):
// nothing is split at spaces.
export const EWM_SEPARATOR = /[,;\r\n]/

export function splitEntryText(text: string): string[] {
    return text.split(EWM_SEPARATOR).map((part) => part.trim()).filter((part) => part !== "")
}

// pasted text with line breaks (a single-line field would drop them and
// glue the words together): the breaks become ", "
export function pastedText(text: string): string {
    return text.replace(/\s*(?:\r\n|\r|\n)+\s*/g, ", ").replace(/^, |, $/g, "")
}

// --- records ---------------------------------------------------------------------------------

export type EwmInterruptPhase = "fixation" | "list" | "digits"
// a hidden page, or a late timer that left a word (or a digit) off the
// screen; "End task" opened and continued only pauses (endPauses)
export type EwmInterruptReason = "hidden" | "timing"
export type EwmAbortPhase = "practice" | "practiceDone" | "list" | "listInterrupted" | "digits" | "digitsInterrupted" | "recall"

export interface EwmPracticeRecord {
    kind: "practice"
    // never a scored trial (countCompletedTrials leaves it out)
    isPractice: true
    // accepted entries and how many were the two practice words
    entries: number
    hits: number
    recallMs: number
    endedEarly: boolean
}

export interface EwmParityRecord {
    kind: "parity"
    // 1-based place of the digit
    index: number
    digit: number
    // the first answer within the digit's 3 s, null without one
    response: EwmParity | null
    rtMs: number | null
}

// one accepted entry: its kind and, for a hit, the base position (1 ... 36)
export interface EwmEntryCode {
    kind: FreeRecallEntryKind
    position: number | null
    // ms since the recall began
    atMs: number
}

export interface EwmRecallRecord {
    kind: "recall"
    entries: EwmEntryCode[]
    // per base position (N1 ... M12): recalled exactly
    hits: boolean[]
    practiceWordEntries: number
    unknownEntries: number
    // refused second entries of a word already in the list
    repetitions: number
    // parts of the field's text at the end that were not one word
    invalidRemainder: number
    // the actual duration of the recall, ms
    recallMs: number
    endedEarly: boolean
    // the page was hidden during the recall (recorded only)
    hiddenCount: number
}

export interface EwmEndRecord {
    kind: "end"
    language: EwmLanguage
    materialVersion: string
    generatorVersion: string
    offset: number
    orderSeed: number
    blockPerms: string
    // all 36 words were shown without an interruption
    studyComplete: boolean
    // the list or the digits were interrupted (a hidden page or a late timer)
    studyInterrupted: boolean
    interruptPhase: EwmInterruptPhase | null
    interruptReason: EwmInterruptReason | null
    wordsShown: number
    // measured (frame-stamped) word durations, ms, and the largest onset deviation
    studyWordMs: number[]
    onsetDriftMs: number | null
    // window blurs from the fixation to the last digit (counted only)
    blurCount: number
    // "End task" opened during the list or the digits and then continued:
    // they waited at a word or digit boundary and went on (no word or digit
    // missed; the run stays valid)
    endPauses: number
    skipped: boolean
    aborted: boolean
    abortPhase: EwmAbortPhase | null
    repeat: boolean
}

export type EwmRecord = EwmPracticeRecord | EwmParityRecord | EwmRecallRecord | EwmEndRecord

// Scores the normalised entries of the main recall against the device's
// pool (base order), the practice words as intrusions, without a typo pass
export function buildEwmRecallRecord(
    material: EwmMaterial,
    typed: ReadonlyArray<{ normalized: string; atMs: number }>,
    outcome: { repetitions: number; invalidRemainder: number; recallMs: number; endedEarly: boolean; hiddenCount: number }
): EwmRecallRecord {
    const score = scoreFreeRecall(typed.map((entry) => entry.normalized), ewmTargets(material), { intrusions: [...material.practice], fuzzy: null })
    return {
        kind: "recall",
        entries: typed.map((entry, index) => ({ kind: score.kinds[index].kind, position: score.kinds[index].position, atMs: Math.max(0, Math.round(entry.atMs)) })),
        hits: score.hits,
        practiceWordEntries: score.intrusions,
        unknownEntries: score.unknown,
        repetitions: Math.max(0, Math.round(outcome.repetitions)),
        invalidRemainder: Math.max(0, Math.round(outcome.invalidRemainder)),
        recallMs: Math.max(0, Math.round(outcome.recallMs)),
        endedEarly: outcome.endedEarly,
        hiddenCount: Math.max(0, Math.round(outcome.hiddenCount))
    }
}

// the practice recall: only how many entries and how many practice words
export function buildEwmPracticeRecord(material: EwmMaterial, typed: ReadonlyArray<{ normalized: string }>, recallMs: number, endedEarly: boolean): EwmPracticeRecord {
    const score = scoreFreeRecall(typed.map((entry) => entry.normalized), [...material.practice], { fuzzy: null })
    return { kind: "practice", isPractice: true, entries: typed.length, hits: score.hits.filter(Boolean).length, recallMs: Math.max(0, Math.round(recallMs)), endedEarly }
}

// --- the summary -------------------------------------------------------------------------------

export interface EwmSummary {
    // the material: the device's language at the start and its pool
    language: EwmLanguage
    materialVersion: string
    generatorVersion: string
    // the factor as the server assigned it (same key), the seed and the
    // permutation per triplet (0 ... 5, EWM_PERMUTATIONS)
    offset: string
    orderSeed: number | null
    blockPerms: string | null
    // per group: words recalled (0 ... 12) and in percent (k / 12 x 100); null without a recall
    negRecalled: number | null
    toolRecalled: number | null
    mixedRecalled: number | null
    negPct: number | null
    toolPct: number | null
    mixedPct: number | null
    // in percentage points: the main contrast and the two descriptive comparisons
    diffNegTool: number | null
    diffNegMixed: number | null
    diffToolMixed: number | null
    // the hits per base position ("1|0|...", N1 ... N12, T1 ... T12, M1 ... M12)
    hitsBase: string | null
    // the accepted entries in their order (formatEntries: kind, base
    // position of a hit, seconds since the recall began); no typed text
    entries: string | null
    entryCount: number | null
    unknownEntries: number | null
    practiceWordEntries: number | null
    repetitions: number | null
    invalidRemainder: number | null
    // the actual duration of the recall (ms) and whether it was finished early
    recallMs: number | null
    recallEndedEarly: boolean
    // the recall ended by the time or a confirmed early finish
    recallConfirmed: boolean
    recallHiddenCount: number
    // the even/odd task: digits answered and answered correctly (of 10; no score)
    parityAnswered: number
    parityCorrect: number
    studyComplete: boolean
    studyInterrupted: boolean
    interruptPhase: EwmInterruptPhase | null
    interruptReason: EwmInterruptReason | null
    wordsShown: number
    // the measured word duration (median, ms) and the largest onset deviation (ms)
    studyWordMsMedian: number | null
    studyOnsetDriftMs: number | null
    blurCount: number
    // "End task" opened during the list or the digits and then continued
    endPauses: number
    // list, digits and a confirmed recall without an interruption (the
    // class comparison's runs, unless repeated)
    complete: boolean
    skipped: boolean
    aborted: boolean
    abortPhase: EwmAbortPhase | null
    repeat: boolean
    // read by the server (qualityExclusion.ts): an interrupted list or digit
    // task and a repeated run stay out of every class figure, counted apart
    qualityExclude: boolean
    // the platform's suspect and timeout rules never apply
    suspectCount: number
    timeoutRate: number
}

const round2 = (value: number) => Number(value.toFixed(2))
const finiteOr = (value: unknown, fallback: number | null): number | null => (typeof value === "number" && Number.isFinite(value) ? value : fallback)

// k of 12 in percent (two decimals) and a difference of two counts in points
export const ewmPercent = (recalled: number) => round2((recalled / EWM_STRUCTURE.WORDS_PER_GROUP) * 100)
export const ewmPoints = (minuend: number, subtrahend: number) => round2(((minuend - subtrahend) / EWM_STRUCTURE.WORDS_PER_GROUP) * 100)

export function computeEwmSummary(records: readonly EwmRecord[]): EwmSummary {
    const end = records.find((record): record is EwmEndRecord => record.kind === "end") ?? null
    const recall = records.find((record): record is EwmRecallRecord => record.kind === "recall") ?? null
    const parity = records.filter((record): record is EwmParityRecord => record.kind === "parity")
    const language: EwmLanguage = isEwmLanguage(end?.language) ? end.language : "de"
    const skipped = end?.skipped === true
    const aborted = !skipped && end?.aborted === true
    const recallDone = recall !== null && !skipped && !aborted
    // an interruption counts for a run that reached the recall; an ended run
    // (the end dialog confirmed) is only ended, a skipped one only skipped
    const interrupted = !skipped && !aborted && end?.studyInterrupted === true
    const repeat = end?.repeat === true
    const studyComplete = end?.studyComplete === true && !interrupted

    const hits = recallDone ? recall.hits.slice(0, EWM_STRUCTURE.STUDY_WORDS) : []
    const recalledIn = (category: EwmCategory) => {
        const from = EWM_CATEGORIES.indexOf(category) * EWM_STRUCTURE.WORDS_PER_GROUP
        return hits.slice(from, from + EWM_STRUCTURE.WORDS_PER_GROUP).filter(Boolean).length
    }
    const neg = recallDone ? recalledIn("neg") : null
    const tool = recallDone ? recalledIn("tool") : null
    const mixed = recallDone ? recalledIn("mixed") : null
    const measured = (end?.studyWordMs ?? []).filter((value) => typeof value === "number" && Number.isFinite(value))
    const wordMs = medianOrNull(measured)
    const drift = finiteOr(end?.onsetDriftMs, null)
    const orderSeed = isSeed(end?.orderSeed) ? end.orderSeed : null

    return {
        language,
        materialVersion: end?.materialVersion ?? EWM_MATERIAL_VERSIONS[language],
        generatorVersion: end?.generatorVersion ?? EWM_GENERATOR_VERSION,
        offset: typeof end?.offset === "number" && isEwmOffset(String(end.offset)) ? String(end.offset) : "0",
        orderSeed,
        blockPerms: parseBlockPerms(end?.blockPerms) ? (end?.blockPerms as string) : null,
        negRecalled: neg,
        toolRecalled: tool,
        mixedRecalled: mixed,
        negPct: neg === null ? null : ewmPercent(neg),
        toolPct: tool === null ? null : ewmPercent(tool),
        mixedPct: mixed === null ? null : ewmPercent(mixed),
        diffNegTool: neg === null || tool === null ? null : ewmPoints(neg, tool),
        diffNegMixed: neg === null || mixed === null ? null : ewmPoints(neg, mixed),
        diffToolMixed: tool === null || mixed === null ? null : ewmPoints(tool, mixed),
        hitsBase: recallDone ? formatHits(hits) : null,
        entries: recallDone ? formatEntries(recall.entries.slice(0, EWM_STRUCTURE.MAX_ENTRIES)) : null,
        entryCount: recallDone ? recall.entries.length : null,
        unknownEntries: recallDone ? recall.unknownEntries : null,
        practiceWordEntries: recallDone ? recall.practiceWordEntries : null,
        repetitions: recallDone ? recall.repetitions : null,
        invalidRemainder: recallDone ? recall.invalidRemainder : null,
        recallMs: recallDone ? recall.recallMs : null,
        recallEndedEarly: recallDone && recall.endedEarly,
        recallConfirmed: recallDone,
        recallHiddenCount: recall?.hiddenCount ?? 0,
        parityAnswered: parity.filter((record) => record.response !== null).length,
        parityCorrect: parity.filter((record) => record.response !== null && record.response === parityOfDigit(record.digit)).length,
        studyComplete,
        studyInterrupted: interrupted,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        wordsShown: Math.max(0, Math.min(EWM_STRUCTURE.STUDY_WORDS, Math.round(finiteOr(end?.wordsShown, 0) ?? 0))),
        studyWordMsMedian: wordMs === null ? null : Number(wordMs.toFixed(1)),
        studyOnsetDriftMs: drift === null ? null : Number(drift.toFixed(1)),
        blurCount: Math.max(0, Math.round(finiteOr(end?.blurCount, 0) ?? 0)),
        endPauses: Math.max(0, Math.round(finiteOr(end?.endPauses, 0) ?? 0)),
        complete: recallDone && studyComplete && !interrupted,
        skipped,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        repeat,
        qualityExclude: interrupted || repeat,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// a run in the class comparison: complete, every group value present
export function isEwmComparable(summary: Record<string, unknown>): boolean {
    return summary.complete === true
        && [summary.negPct, summary.toolPct, summary.mixedPct, summary.diffNegTool].every((value) => typeof value === "number" && Number.isFinite(value))
}

// --- the entry codes ------------------------------------------------------------------------------

export interface DecodedEwmEntry {
    kind: FreeRecallEntryKind
    position: number | null
    atS: number
}

// "h3@4.2|u@7.9|i@10.0" (formatEntries): kind h hit (with the base
// position 1 ... 36), i a practice word, u unknown; seconds since the
// recall began
export function decodeEwmEntries(text: unknown): DecodedEwmEntry[] {
    if (typeof text !== "string" || text === "") return []
    const kinds: Record<string, FreeRecallEntryKind> = { h: "hit", f: "fuzzy", i: "intrusion", u: "unknown" }
    return text.split("|").flatMap((part): DecodedEwmEntry[] => {
        const match = /^([hfiu])(\d{1,2})?@(\d+(?:\.\d)?)$/.exec(part)
        if (!match) return []
        return [{ kind: kinds[match[1]], position: match[2] === undefined ? null : Number(match[2]), atS: Number(match[3]) }]
    })
}

// --- the class values per word ------------------------------------------------------------------

// the item ids of the dashboard's table: the language, then N1 ... M12
export function ewmTableItemId(language: EwmLanguage, basePosition: number): string {
    return `${language}-${ewmItemId(basePosition)}`
}

// a person's value per word of the own pool: 100 recalled, 0 not
export function ewmWordValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: string; value: number }> {
    if (!isEwmComparable(summary) || !isEwmLanguage(summary.language)) return []
    const hits = parseHits(summary.hitsBase as string | null | undefined)
    if (hits.length !== EWM_STRUCTURE.STUDY_WORDS) return []
    const language = summary.language
    return hits.map((hit, index) => ({ itemId: ewmTableItemId(language, index + 1), columnId: "recalled", value: hit ? 100 : 0 }))
}

// the words of a material by group, for the resolution and the panel
export function ewmGroupsOf(material: EwmMaterial): Array<{ category: EwmCategory; words: readonly string[] }> {
    return EWM_CATEGORIES.map((category) => ({ category, words: material.groups[category] }))
}

// the material languages of a set of runs, German first
export function ewmLanguagesOf(summaries: ReadonlyArray<Record<string, unknown>>): EwmLanguage[] {
    const present = new Set(summaries.map((summary) => summary.language).filter(isEwmLanguage))
    return (["de", "en"] as const).filter((language) => present.has(language))
}

// --- the order seed per tab -------------------------------------------------------------------------

// The seed of the permutations is kept in the tab's sessionStorage in a
// session (the key of the repeat marker's scope: the session, its run and
// the rehearsal lane), so a re-entry in the same tab rebuilds the same
// list; it is still a repeat (repeatMarker.ts). /try draws afresh.
export const EWM_RUN_STORAGE_PREFIX = "classperiment.ewm-run:"

export function ewmRunStorageKey(context: TaskRunContext | null | undefined): string | null {
    if (context?.kind !== "session" || !context.sessionCode) return null
    return `${EWM_RUN_STORAGE_PREFIX}session:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
}

export type EwmRunStore = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">

export function parseEwmStoredSeed(raw: string | null | undefined): number | null {
    if (!raw) return null
    try {
        const parsed = JSON.parse(raw) as { seed?: unknown } | null
        return parsed && isSeed(parsed.seed) ? parsed.seed : null
    } catch {
        return null
    }
}

// the seed stored under this run's key, else a new one, stored, while the
// entries of other runs in the tab go; without a key or a store, a draw
export function ewmLoadSeed(store: EwmRunStore | null, key: string | null, draw: () => number = () => drawSeed()): number {
    if (!key) return draw()
    let stored: number | null = null
    try {
        stored = parseEwmStoredSeed(store?.getItem(key))
    } catch {
        stored = null
    }
    if (stored !== null) return stored
    const seed = draw()
    try {
        for (let index = (store?.length ?? 0) - 1; index >= 0; index--) {
            const name = store?.key(index)
            if (name && name !== key && name.startsWith(EWM_RUN_STORAGE_PREFIX)) store?.removeItem(name)
        }
        store?.setItem(key, JSON.stringify({ seed }))
    } catch {
        // blocked or full: the seed lives in memory only (a reload draws again)
    }
    return seed
}

// --- the duration of a run (the duration model's test) ---------------------------------------------

// the timed parts of a run without the screens: the practice words, the
// practice recall, the fixation and the list, the digits, the recall, the
// closing lines
export function ewmTimedMs(): number {
    const practice = EWM_STRUCTURE.PRACTICE_WORDS * (EWM_TIMING.WORD_MS + EWM_TIMING.BLANK_MS)
    const list = EWM_TIMING.FIXATION_MS + EWM_STRUCTURE.STUDY_WORDS * (EWM_TIMING.WORD_MS + EWM_TIMING.BLANK_MS)
    const digits = EWM_STRUCTURE.PARITY_DIGITS.length * EWM_TIMING.DIGIT_MS
    return practice + EWM_TIMING.PRACTICE_RECALL_MS + EWM_TIMING.PRACTICE_RECALL_END_MS + list + digits + EWM_TIMING.RECALL_MS + EWM_TIMING.RECALL_END_MS
}

// --- the simulated class ------------------------------------------------------------------------------

// A fresh simulated run scored with the task's own summary: one recall
// level per person (about 25-65 % of the words), a small advantage of the
// related tool words, a few unknown entries, sometimes a practice word, a
// repetition or an early finish; the list and the digits complete. The
// language follows the seed run, the offset the session's assignment.
export function simulateEwmRecords(random: () => number, options: { language: EwmLanguage; offset: number; seed: number }): EwmRecord[] {
    const material = EWM_MATERIALS[options.language]
    const perms = drawBlockPerms(options.seed)
    const list = buildEwmList(material, options.offset, perms)
    const level = 0.25 + random() * 0.4
    const shift: Record<EwmCategory, number> = { neg: (random() - 0.4) * 0.16, tool: 0.04 + (random() - 0.5) * 0.12, mixed: (random() - 0.5) * 0.1 }
    const endedEarly = random() < 0.15
    const recallMs = endedEarly ? Math.round(35000 + random() * 50000) : EWM_TIMING.RECALL_MS
    const typed: Array<{ normalized: string; atMs: number }> = []
    const targets = ewmTargets(material)
    const recalled = list.filter((item) => random() < Math.min(0.95, Math.max(0.02, level + shift[item.category] + (item.position <= 3 || item.position >= 34 ? 0.1 : 0))))
    for (const item of recalled.slice(0, EWM_STRUCTURE.MAX_ENTRIES - 3)) {
        typed.push({ normalized: normalizeEntry(targets[item.basePosition - 1]), atMs: 0 })
    }
    const unknown = Math.floor(random() * 3)
    for (let index = 0; index < unknown; index++) typed.push({ normalized: `sim-unknown-${index}`, atMs: 0 })
    if (random() < 0.1) typed.push({ normalized: normalizeEntry(material.practice[0]), atMs: 0 })
    // entry times spread over the recall, in the order of input
    typed.forEach((entry, index) => {
        entry.atMs = Math.round(((index + 1) / (typed.length + 1)) * recallMs)
    })
    const parity: EwmParityRecord[] = EWM_STRUCTURE.PARITY_DIGITS.map((digit, index) => {
        const answered = random() < 0.95
        const correct = random() < 0.93
        const truth = parityOfDigit(digit)
        return { kind: "parity", index: index + 1, digit, response: answered ? (correct ? truth : truth === "even" ? "odd" : "even") : null, rtMs: answered ? Math.round(600 + random() * 900) : null }
    })
    const end: EwmEndRecord = {
        kind: "end",
        language: options.language,
        materialVersion: material.materialVersion,
        generatorVersion: EWM_GENERATOR_VERSION,
        offset: options.offset,
        orderSeed: options.seed,
        blockPerms: formatBlockPerms(perms),
        studyComplete: true,
        studyInterrupted: false,
        interruptPhase: null,
        interruptReason: null,
        wordsShown: EWM_STRUCTURE.STUDY_WORDS,
        studyWordMs: Array.from({ length: EWM_STRUCTURE.STUDY_WORDS }, () => Number((EWM_TIMING.WORD_MS + (random() - 0.5) * 16).toFixed(1))),
        onsetDriftMs: Number((random() * 12).toFixed(1)),
        blurCount: random() < 0.1 ? 1 : 0,
        endPauses: 0,
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false
    }
    return [
        { kind: "practice", isPractice: true, entries: 2, hits: 2, recallMs: EWM_TIMING.PRACTICE_RECALL_MS, endedEarly: false },
        ...parity,
        buildEwmRecallRecord(material, typed, { repetitions: random() < 0.2 ? 1 : 0, invalidRemainder: 0, recallMs, endedEarly, hiddenCount: 0 }),
        end
    ]
}

export function reconcileSimulatedEmotionalWordMemorySummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    const language: EwmLanguage = isEwmLanguage(seed.language) ? seed.language : "de"
    const offset = ewmOffsetFrom({ offset: variant.offset }, random)
    const records = simulateEwmRecords(random, { language, offset, seed: drawSeed(random) })
    return computeEwmSummary(records) as unknown as Record<string, unknown>
}

export { ewmMaterialOf }
