// Metamemory illusion: font size and judgments of learning (font_size_jol):
// the 48 forms, the records, the scoring of the free recall and the
// per-person summary, shared by the runner (font_size_jol.tsx), the
// rehearsal reconciler and the unit tests. Classroom adaptation after
// Rhodes & Castel (2008): 24 words, 12 printed at 24 and 12 at 64 CSS px,
// each shown for 1.5 s and followed by a judgement of learning (0 to 100 %,
// at most 5 s, no answer = missing, never 0), then one free recall of 60 s
// (or 45 s, a marked variant). Material: fontSizeJolMaterials.ts (one pool per
// material language; the run's pool is a parameter, German by default);
// timings and limits: taskMetadata.ts (FSJ_TIMING, FSJ_STRUCTURE, FSJ_SIZES).

import { FSJ_JOL_VALUES, FSJ_SIZES, FSJ_STRUCTURE, FSJ_TIMING } from "./taskMetadata"
import { FSJ_MATERIAL, type FsjMaterial, type FsjSize } from "./fontSizeJolMaterials"
import { foldArabic, foldDiacritics, foldGreek, foldHebrew, foldHungarian, foldJapanese, foldPersian, foldPolish, foldTurkish, formatEntries, normalizeEntry, scoreFreeRecall, type FreeRecallEntryKind } from "./freeRecallLogic"
import { meanOrNull, medianOrNull } from "./taskMath"

export type { FsjSize } from "./fontSizeJolMaterials"

// --- the 48 forms ------------------------------------------------------------

export type FsjSizeSequence = 1 | 2

// sequence 1 repeats large-small-small-large six times, sequence 2 swaps
// large and small: every block of four holds both sizes twice
export const FSJ_SIZE_PATTERNS: Record<FsjSizeSequence, readonly FsjSize[]> = {
    1: ["large", "small", "small", "large"],
    2: ["small", "large", "large", "small"]
}

export interface FsjItem {
    // 1-based place in the presentation
    position: number
    // 1-based place of the word in the base order
    targetId: number
    word: string
    size: FsjSize
}

export interface FsjForm {
    // 0 to 47: (sequence - 1) * 24 + shift
    formId: number
    sizeSequence: FsjSizeSequence
    shift: number
    items: FsjItem[]
}

// A form: the base order rotated left by the shift (0 to 23), each place
// sized by the sequence. Over the 48 forms every word stands at every
// position twice and in every size 24 times, once in every position-size cell.
export function getForm(sizeSequence: FsjSizeSequence, shift: number, material: FsjMaterial = FSJ_MATERIAL): FsjForm {
    const count = material.words.length
    const offset = ((Math.round(shift) % count) + count) % count
    const pattern = FSJ_SIZE_PATTERNS[sizeSequence]
    return {
        formId: (sizeSequence - 1) * count + offset,
        sizeSequence,
        shift: offset,
        items: material.words.map((_, index) => {
            const targetIndex = (index + offset) % count
            return { position: index + 1, targetId: targetIndex + 1, word: material.words[targetIndex], size: pattern[index % pattern.length] }
        })
    }
}

export function formFromId(formId: number, material: FsjMaterial = FSJ_MATERIAL): FsjForm {
    const count = material.words.length
    const index = ((Math.round(formId) % (2 * count)) + 2 * count) % (2 * count)
    return getForm(index < count ? 1 : 2, index % count, material)
}

export function drawForm(random: () => number = Math.random, material: FsjMaterial = FSJ_MATERIAL): FsjForm {
    return formFromId(Math.floor(random() * FSJ_STRUCTURE.FORMS), material)
}

// a form id "0" to "47" (the server's factor level) or the number, else null
export function parseFormId(value: unknown): number | null {
    if (value === null || value === undefined || value === "") return null
    const number = Number(value)
    return Number.isInteger(number) && number >= 0 && number < FSJ_STRUCTURE.FORMS ? number : null
}

// the form of the assignment (the factor "form", handed out by the server in
// shuffled blocks of all 48 forms), else a draw (/try, a page that got none)
export function formForAssignment(assignment: Record<string, string> | null | undefined, random: () => number = Math.random, material: FsjMaterial = FSJ_MATERIAL): FsjForm {
    const formId = parseFormId(assignment?.form)
    return formId !== null ? formFromId(formId, material) : drawForm(random, material)
}

export function sizePx(size: FsjSize): number {
    return size === "large" ? FSJ_SIZES.LARGE_PX : FSJ_SIZES.SMALL_PX
}

// a judgement of learning: one of the eleven values
export function isJolValue(value: unknown): value is number {
    return typeof value === "number" && (FSJ_JOL_VALUES as readonly number[]).includes(value)
}

// --- records -------------------------------------------------------------------

// where the test was when it was interrupted
export type FsjPhaseName = "fixation" | "word" | "jol" | "blank" | "recall"
export type FsjInterruptReason = "hidden" | "width" | "zoom" | "pinch"

export interface FsjStudyTrial {
    kind: "study"
    isPractice: boolean
    // 1-based place in the list (practice: 1 or 2)
    position: number
    // the word's place in the base order; null in the practice
    targetId: number | null
    size: FsjSize
    // the judgement, null when none was given within the limit (never 0)
    jol: number | null
    // from the onset of the judgement page
    jolRtMs: number | null
    jolMode: "pointer" | "key" | null
    // the measured time the word was on screen
    wordMs: number | null
    timestampIso: string
}

export interface FsjRecallEntry {
    atMs: number
    kind: FreeRecallEntryKind
    // the target's place in the base order for hits
    targetId: number | null
}

export interface FsjRecallRecord {
    kind: "recall"
    isPractice: boolean
    // the planned recall time
    recallMs: number
    // the test: every entry's kind, target and time, in the order of input;
    // no typed text (the words stay in memory during the recall only)
    entries: FsjRecallEntry[]
    // the practice: the number of entries only
    entryCount: number
    // per target, by its place in the base order: exact hit / exact or typo-tolerant
    hits: boolean[]
    hitsFuzzy: boolean[]
    intrusions: number
    unknown: number
    invalidRemainder: number
    timestampIso: string
}

export interface FsjEndRecord {
    kind: "end"
    formId: number
    sizeSequence: FsjSizeSequence
    shift: number
    materialVersion: string
    smallPx: number
    largePx: number
    recallSeconds: number
    uiLanguage: string
    // the view when the test began: device pixel ratio, pinch zoom and the window
    dprStart: number | null
    zoomStart: number | null
    viewportStart: string | null
    // the test reached the end of its recall
    completed: boolean
    interrupted: boolean
    interruptPhase: FsjPhaseName | null
    interruptReason: FsjInterruptReason | null
    // the test words that appeared on the screen: 24 for a complete run; at
    // an interruption on a word or its judgement page that word counts too
    // (its trial is void and has no study record). Absent in hand-made
    // records: then the study records count
    wordsShown?: number
    // a later run of the same device in the same session run (repeatMarker.ts)
    repeat: boolean
}

export type FsjRecord = FsjStudyTrial | FsjRecallRecord | FsjEndRecord

export function isFsjStudyTrial(record: FsjRecord): record is FsjStudyTrial {
    return record.kind === "study"
}

export function isFsjRecallRecord(record: FsjRecord): record is FsjRecallRecord {
    return record.kind === "recall"
}

export function isFsjEndRecord(record: FsjRecord): record is FsjEndRecord {
    return record.kind === "end"
}

// --- the recall ----------------------------------------------------------------

// Exact after normalisation, each target at most once; the practice words
// are intrusions; the typo-tolerant pass separately, for targets of at
// least five characters with exactly one candidate among the 24 targets.
// v0.23: the English (Batch 11), French, Spanish, Italian and Portuguese
// pools (plain a to z) also fold accents, cedillas and tildes in the entries ("nubé" counts as
// "nube"); the German pool keeps the rule of normalizeEntry alone (ä = ae,
// ö = oe, ü = ue, ß = ss), unchanged.
// December 2026: the Greek pool folds the tonos, the dialytika, the final sigma
// and capitals (foldGreek), so a missing tonos never costs a hit.
// The Polish pool folds ł as well (foldPolish).
// The Turkish pool: with or without the Turkish letters, I and İ alike (foldTurkish).
// The Chinese pool: nothing is folded; only the shown characters count.
// The Japanese pool: every accepted written form, hiragana and katakana alike
// (foldJapanese); no accents are folded, が is not か.
// The Arabic pool: without vowel signs and tatweel, the forms of alef and hamza, ta
// marbuta and he, alef maqsura and ye alike (foldArabic).
// The Persian pool: the same towards the Persian letters, with or without a
// half-space, also from an Arabic keyboard (foldPersian).
// The Hebrew pool: without vowel points, final letters as the ordinary ones (foldHebrew).
// The Hungarian pool: with or without the accents, ö and ő as o, ü and ű as u (foldHungarian).
// Chinese and Japanese words are short, and one edit makes another word: these
// pools have no typo-tolerant pass.
export function scoreFsjRecall(normalizedEntries: readonly string[], material: FsjMaterial = FSJ_MATERIAL) {
    const fold = fsjFoldOf(material)
    return scoreFreeRecall(normalizedEntries, material.words, {
        intrusions: material.practice.map((item) => item.word),
        fuzzy: usesInputMethod(material.language) ? null : { minLength: FSJ_STRUCTURE.FUZZY_MIN_CHARS, lengthOf: "target", candidates: "targets" },
        ...(fold ? { fold } : {})
    })
}

// the fold of a pool's typed words, its targets and its practice words; none for the German pool and the Chinese one
function fsjFoldOf(material: FsjMaterial): ((value: string) => string) | undefined {
    switch (material.language) {
        case "de":
        case "zh":
            return undefined
        case "el":
            return foldGreek
        case "pl":
            return foldPolish
        case "tr":
            return foldTurkish
        case "ja":
            return foldJapanese(material.accepted ?? {})
        case "ar":
            return foldArabic
        case "fa":
            return foldPersian
        case "he":
            return foldHebrew
        case "hu":
            return foldHungarian
        default:
            return foldDiacritics
    }
}

// Chinese and Japanese are typed with an input method: 、 ， and ・ part two words
// there, and the Enter that confirms the method's text is no answer (font_size_jol.tsx)
export function usesInputMethod(language: string): boolean {
    return language === "zh" || language === "ja"
}

// Arabic, Persian and Hebrew: the recall field runs from right to left, the Arabic
// comma parts two words, and invisible marks are taken out of an entry
// (font_size_jol.tsx). No input method: Enter adds the word, and typos are tolerated.
export function isRightToLeftPool(language: string): boolean {
    return language === "ar" || language === "fa" || language === "he"
}

// the record of the test recall from the typed entries (normalised, with
// their times); the typed text itself is not kept
export function buildRecallRecord(typed: ReadonlyArray<{ normalized: string; atMs: number }>, recallMs: number, invalidRemainder: number, material: FsjMaterial = FSJ_MATERIAL): FsjRecallRecord {
    const score = scoreFsjRecall(typed.map((entry) => entry.normalized), material)
    return {
        kind: "recall",
        isPractice: false,
        recallMs,
        entries: typed.map((entry, index) => ({ atMs: entry.atMs, kind: score.kinds[index].kind, targetId: score.kinds[index].position })),
        entryCount: typed.length,
        hits: score.hits,
        hitsFuzzy: score.hitsFuzzy,
        intrusions: score.intrusions,
        unknown: score.unknown,
        invalidRemainder,
        timestampIso: new Date().toISOString()
    }
}

export { normalizeEntry }

// --- the summary -----------------------------------------------------------------

export interface FsjSummary {
    // means of the valid judgements per size (0-100)
    jolSmall: number | null
    jolLarge: number | null
    // large minus small, percentage points; only with at least 10 valid
    // judgements in each size in a complete run (jolQualifies)
    jolDiff: number | null
    // exact recall per size: hits / 12 x 100
    recallSmallPct: number | null
    recallLargePct: number | null
    // large minus small, percentage points
    recallDiff: number | null
    // all 24
    recallPct: number | null
    hitsSmall: number | null
    hitsLarge: number | null
    jolValidSmall: number
    jolValidLarge: number
    // judgements not given within the limit (test words shown)
    jolMissing: number
    jolRtMedian: number | null
    // over-/underestimation per size: mean judgement minus the recall share
    // of exactly the words with a valid judgement; and large minus small
    calibSmall: number | null
    calibLarge: number | null
    calibDiff: number | null
    jolQualifies: boolean
    // the study list and the recall ran through without an interruption
    complete: boolean
    interrupted: boolean
    interruptPhase: FsjPhaseName | null
    interruptReason: FsjInterruptReason | null
    repeat: boolean
    // read by the server (qualityExclusion.ts): every run that is not complete
    // (interrupted, ended early, words or the recall missing) and repeats
    // stay out of every class figure and are counted apart; the server also
    // keeps a repeat apart from an earlier run of the device (serverStore)
    qualityExclude: boolean
    // the test words that appeared on the screen, the one on screen at an
    // interruption included
    wordsPresented: number
    entries: number
    intrusions: number
    unknownEntries: number
    // extra hits of the typo-tolerant pass (sensitivity check)
    fuzzyExtra: number | null
    invalidRemainder: number
    // the form 0 to 47: the factor the server assigned (same key); the size
    // sequence and the shift are derived from it
    form: number | null
    sizeSequence: number | null
    shift: number | null
    poolVersion: string
    smallPx: number
    largePx: number
    recallSeconds: number | null
    uiLanguage: string | null
    dprStart: number | null
    zoomStart: number | null
    viewportStart: string | null
    wordMsMedian: number | null
    // per position "id size:judgement:time:hit", e.g. "12L:80:1840:1"
    // (- = none; hit 1 exact, f typo-tolerant only, 0 none, - no recall:
    // an interrupted run)
    items: string | null
    // the entries in the order of input: kind, target id, seconds
    entryLog: string | null
    suspectCount: number
    // the platform's timeout rule (more than half the trials) must never
    // remove a run: missing judgements are reported in jolMissing
    timeoutRate: number
}

function round2(value: number | null): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(2))
}

function percentOf(count: number, total: number): number {
    return Number(((count / total) * 100).toFixed(2))
}

const HIT_CODES = { exact: "1", fuzzy: "f", none: "0", noRecall: "-" } as const

// recall: the test recall's hits, or null for a run without one (an
// interrupted run): every hit code is then "-", never "not recalled"
export function formatItems(trials: readonly FsjStudyTrial[], recall: { hits: readonly boolean[]; hitsFuzzy: readonly boolean[] } | null): string {
    return trials.map((trial) => {
        const index = (trial.targetId ?? 0) - 1
        const hit = !recall ? HIT_CODES.noRecall : recall.hits[index] ? HIT_CODES.exact : recall.hitsFuzzy[index] ? HIT_CODES.fuzzy : HIT_CODES.none
        return `${trial.targetId ?? "-"}${trial.size === "large" ? "L" : "S"}:${trial.jol ?? "-"}:${trial.jolRtMs ?? "-"}:${hit}`
    }).join("|")
}

export interface FsjItemResult {
    targetId: number
    size: FsjSize
    jol: number | null
    // null: the run had no recall (interrupted)
    hit: "exact" | "fuzzy" | "none" | null
}

// the items string of a summary, position by position
export function parseItems(value: unknown): FsjItemResult[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part) => {
        const match = /^(\d+)([SL]):(-|\d+):(-|\d+):([1f0-])$/.exec(part)
        if (!match) return []
        return [{
            targetId: Number(match[1]),
            size: match[2] === "L" ? "large" as const : "small" as const,
            jol: match[3] === "-" ? null : Number(match[3]),
            hit: match[5] === "1" ? "exact" as const : match[5] === "f" ? "fuzzy" as const : match[5] === "0" ? "none" as const : null
        }]
    })
}

export function computeFontSizeJolSummary(records: readonly FsjRecord[]): FsjSummary {
    const end = records.find(isFsjEndRecord) ?? null
    const study = records.filter(isFsjStudyTrial).filter((trial) => !trial.isPractice).sort((a, b) => a.position - b.position)
    const recall = records.filter(isFsjRecallRecord).find((record) => !record.isPractice) ?? null
    const interrupted = end?.interrupted === true
    const repeat = end?.repeat === true
    const complete = !interrupted && end?.completed === true && study.length === FSJ_STRUCTURE.WORDS && recall !== null

    const small = study.filter((trial) => trial.size === "small")
    const large = study.filter((trial) => trial.size === "large")
    const validJols = (trials: FsjStudyTrial[]) => trials.filter((trial) => isJolValue(trial.jol))
    const validSmall = validJols(small)
    const validLarge = validJols(large)
    const jolQualifies = complete && validSmall.length >= FSJ_STRUCTURE.MIN_VALID_JOLS && validLarge.length >= FSJ_STRUCTURE.MIN_VALID_JOLS

    const hits = recall?.hits ?? []
    const hitsFuzzy = recall?.hitsFuzzy ?? []
    const isHit = (trial: FsjStudyTrial) => trial.targetId !== null && hits[trial.targetId - 1] === true
    const hitsSmall = complete ? small.filter(isHit).length : null
    const hitsLarge = complete ? large.filter(isHit).length : null
    const recallSmallPct = hitsSmall !== null ? percentOf(hitsSmall, FSJ_STRUCTURE.PER_SIZE) : null
    const recallLargePct = hitsLarge !== null ? percentOf(hitsLarge, FSJ_STRUCTURE.PER_SIZE) : null

    const meanJol = (trials: FsjStudyTrial[]) => round2(meanOrNull(trials.map((trial) => trial.jol as number)))
    const jolSmall = complete ? meanJol(validSmall) : null
    const jolLarge = complete ? meanJol(validLarge) : null
    // mean judgement minus the recall share of the same (validly judged) words
    const calibration = (trials: FsjStudyTrial[]) => {
        const judged = meanOrNull(trials.map((trial) => trial.jol as number))
        const recalled = meanOrNull(trials.map((trial) => (isHit(trial) ? 100 : 0)))
        return judged === null || recalled === null ? null : round2(judged - recalled)
    }
    const calibSmall = jolQualifies ? calibration(validSmall) : null
    const calibLarge = jolQualifies ? calibration(validLarge) : null
    const fuzzyTotal = hitsFuzzy.filter(Boolean).length
    const exactTotal = hits.filter(Boolean).length

    return {
        jolSmall,
        jolLarge,
        jolDiff: jolQualifies && jolSmall !== null && jolLarge !== null ? round2(jolLarge - jolSmall) : null,
        recallSmallPct,
        recallLargePct,
        recallDiff: recallSmallPct !== null && recallLargePct !== null ? round2(recallLargePct - recallSmallPct) : null,
        recallPct: hitsSmall !== null && hitsLarge !== null ? percentOf(hitsSmall + hitsLarge, FSJ_STRUCTURE.WORDS) : null,
        hitsSmall,
        hitsLarge,
        jolValidSmall: validSmall.length,
        jolValidLarge: validLarge.length,
        jolMissing: study.filter((trial) => !isJolValue(trial.jol)).length,
        jolRtMedian: round2(medianOrNull(study.filter((trial) => isJolValue(trial.jol) && typeof trial.jolRtMs === "number").map((trial) => trial.jolRtMs as number))),
        calibSmall,
        calibLarge,
        calibDiff: calibSmall !== null && calibLarge !== null ? round2(calibLarge - calibSmall) : null,
        jolQualifies,
        complete,
        interrupted,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        repeat,
        qualityExclude: !complete || repeat,
        wordsPresented: typeof end?.wordsShown === "number" && Number.isInteger(end.wordsShown) ? Math.max(study.length, Math.min(FSJ_STRUCTURE.WORDS, end.wordsShown)) : study.length,
        entries: recall?.entryCount ?? 0,
        intrusions: recall?.intrusions ?? 0,
        unknownEntries: recall?.unknown ?? 0,
        fuzzyExtra: recall ? fuzzyTotal - exactTotal : null,
        invalidRemainder: recall?.invalidRemainder ?? 0,
        form: end?.formId ?? null,
        sizeSequence: end?.sizeSequence ?? null,
        shift: end?.shift ?? null,
        poolVersion: end?.materialVersion ?? FSJ_MATERIAL.version,
        smallPx: end?.smallPx ?? FSJ_SIZES.SMALL_PX,
        largePx: end?.largePx ?? FSJ_SIZES.LARGE_PX,
        recallSeconds: end?.recallSeconds ?? null,
        uiLanguage: end?.uiLanguage ?? null,
        dprStart: end?.dprStart ?? null,
        zoomStart: end?.zoomStart ?? null,
        viewportStart: end?.viewportStart ?? null,
        wordMsMedian: round2(medianOrNull(study.map((trial) => trial.wordMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value)))),
        items: study.length > 0 ? formatItems(study, recall) : null,
        entryLog: recall ? formatEntries(recall.entries.map((entry) => ({ atMs: entry.atMs, kind: entry.kind, position: entry.targetId }))) : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- rehearsal ---------------------------------------------------------------------

// "Simulate class": every synthetic student is a complete, valid run of the
// form the session assigned (applyAssignmentToSummary has set the summary's
// "form"; the size sequence and the shift follow from it). Fresh judgements
// around the seed's means (with a little
// person noise, all 24 valid) and fresh hits per size around the seed's
// recall; the differences, the calibration and the counts follow them.
// Simulated students typed nothing that could be listed.
export function reconcileSimulatedFontSizeJolSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    const seedNumber = (key: string, fallback: number) => {
        const value = seed[key]
        return typeof value === "number" && Number.isFinite(value) ? value : fallback
    }
    const noise = (spread: number) => (random() + random() + random() - 1.5) * spread
    const clampPct = (value: number) => Math.min(100, Math.max(0, value))
    // judgements on the 0-100 scale in steps of ten: twelve per size
    const person = noise(14)
    const judgements = (mean: number) => Array.from({ length: FSJ_STRUCTURE.PER_SIZE }, () => Math.round(clampPct(mean + person + noise(22)) / 10) * 10)
    const small = judgements(seedNumber("jolSmall", 48))
    const large = judgements(seedNumber("jolLarge", 62))
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    const jolSmall = round2(mean(small)) as number
    const jolLarge = round2(mean(large)) as number
    // hits per size: twelve draws around the seed's share
    const draw = (pct: number) => Array.from({ length: FSJ_STRUCTURE.PER_SIZE }, () => random() < Math.min(0.9, Math.max(0.08, pct / 100 + person / 300)))
    const hitsSmall = draw(seedNumber("recallSmallPct", 38))
    const hitsLarge = draw(seedNumber("recallLargePct", 44))
    const countSmall = hitsSmall.filter(Boolean).length
    const countLarge = hitsLarge.filter(Boolean).length
    const recallSmallPct = percentOf(countSmall, FSJ_STRUCTURE.PER_SIZE)
    const recallLargePct = percentOf(countLarge, FSJ_STRUCTURE.PER_SIZE)
    const calibSmall = round2(jolSmall - recallSmallPct) as number
    const calibLarge = round2(jolLarge - recallLargePct) as number
    const form = formFromId(parseFormId(out.form) ?? 0)
    Object.assign(out, {
        jolSmall,
        jolLarge,
        jolDiff: round2(jolLarge - jolSmall),
        recallSmallPct,
        recallLargePct,
        recallDiff: round2(recallLargePct - recallSmallPct),
        recallPct: percentOf(countSmall + countLarge, FSJ_STRUCTURE.WORDS),
        hitsSmall: countSmall,
        hitsLarge: countLarge,
        jolValidSmall: FSJ_STRUCTURE.PER_SIZE,
        jolValidLarge: FSJ_STRUCTURE.PER_SIZE,
        jolMissing: 0,
        calibSmall,
        calibLarge,
        calibDiff: round2(calibLarge - calibSmall),
        jolQualifies: true,
        complete: true,
        interrupted: false,
        interruptPhase: null,
        interruptReason: null,
        repeat: false,
        qualityExclude: false,
        wordsPresented: FSJ_STRUCTURE.WORDS,
        entries: countSmall + countLarge + Math.round(random() * 2),
        intrusions: Math.round(random() * 0.6),
        unknownEntries: Math.round(random() * 2),
        fuzzyExtra: Math.round(random() * 0.7),
        invalidRemainder: 0,
        form: form.formId,
        sizeSequence: form.sizeSequence,
        shift: form.shift,
        smallPx: FSJ_SIZES.SMALL_PX,
        largePx: FSJ_SIZES.LARGE_PX,
        // the settings and the measured view stay the seed's (a jittered
        // copy would claim 52 s of recall or a pixel ratio of 2.5)
        recallSeconds: seed.recallSeconds ?? null,
        dprStart: seed.dprStart ?? null,
        zoomStart: seed.zoomStart ?? null,
        wordMsMedian: seed.wordMsMedian ?? null,
        items: null,
        entryLog: null,
        suspectCount: 0,
        timeoutRate: 0
    })
    return out
}

// the planned length of one study trial without the judgement (word and blank)
export const FSJ_STUDY_FIXED_MS = FSJ_TIMING.WORD_MS + FSJ_TIMING.BLANK_MS
