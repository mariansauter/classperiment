// Free recall typed one word at a time (v0.16.1): the shared pure part of
// Remembering Words (serial_position) and the font-size task (font_size_jol),
// later also the word lists of the DRM task. What counts as the same word,
// the rule for one typed entry, the one-edit test, the scoring of the entries
// against the target words, and the compact strings a summary keeps instead
// of the typed text. The input panel lives in FreeRecallPanel.tsx. No
// imports: the unit tests load it directly.

// the limits of one recall: characters per entry and entries per recall
export interface FreeRecallLimits {
    maxEntryChars: number
    maxEntries: number
}

export const FREE_RECALL_LIMITS: FreeRecallLimits = { maxEntryChars: 40, maxEntries: 40 }

// What counts as the same word: Unicode normalised, case ignored, outer
// whitespace and every outer run of punctuation marks and symbols removed
// ("Wolke..", "(Hammer),", "„Segel“."), ä/ae, ö/oe, ü/ue and ß/ss alike.
// No stems, synonyms or plurals ("Würfeln" differs from "Würfel").
export function normalizeEntry(text: string): string {
    let value = text.normalize("NFKC").trim().toLowerCase()
    value = value.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, "").trim()
    return value.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
}

export type FreeRecallEntryProblem = "empty" | "severalWords" | "tooLong" | "duplicate" | "limit"

// the rule for one typed entry; previous: the normalised entries so far
export function checkEntry(
    text: string,
    previous: readonly string[],
    limits: FreeRecallLimits = FREE_RECALL_LIMITS
): { ok: true; normalized: string } | { ok: false; problem: FreeRecallEntryProblem } {
    const trimmed = text.trim()
    if (trimmed === "") return { ok: false, problem: "empty" }
    if (/\s/.test(trimmed)) return { ok: false, problem: "severalWords" }
    if (trimmed.length > limits.maxEntryChars) return { ok: false, problem: "tooLong" }
    if (previous.length >= limits.maxEntries) return { ok: false, problem: "limit" }
    const normalized = normalizeEntry(trimmed)
    if (normalized === "") return { ok: false, problem: "empty" }
    if (previous.includes(normalized)) return { ok: false, problem: "duplicate" }
    return { ok: true, normalized }
}

// one insertion, deletion, substitution or transposition of neighbours
export function withinOneEdit(a: string, b: string): boolean {
    if (a === b) return true
    if (Math.abs(a.length - b.length) > 1) return false
    if (a.length === b.length) {
        const differences: number[] = []
        for (let index = 0; index < a.length; index++) {
            if (a[index] !== b[index]) differences.push(index)
            if (differences.length > 2) return false
        }
        if (differences.length === 1) return true
        if (differences.length === 2) {
            const [first, second] = differences
            return second === first + 1 && a[first] === b[second] && a[second] === b[first]
        }
        return false
    }
    const [longer, shorter] = a.length > b.length ? [a, b] : [b, a]
    let offset = 0
    for (let index = 0; index < shorter.length; index++) {
        if (shorter[index] !== longer[index + offset]) {
            if (offset === 1) return false
            offset = 1
            index -= 1
        }
    }
    return true
}

// What an entry turned out to be: a hit of the primary scoring, a hit of the
// typo-tolerant pass only, an intrusion (a word of another list, a practice
// word), or nothing known
export type FreeRecallEntryKind = "hit" | "fuzzy" | "intrusion" | "unknown"

// one scored entry: its kind and, for hits, the 1-based place of the target
// in the target list
export interface FreeRecallEntryCode {
    kind: FreeRecallEntryKind
    position: number | null
}

export interface FreeRecallFuzzyRule {
    // the typo-tolerant pass needs this many characters
    minLength: number
    // whose length counts: the typed entry after normalisation (Remembering
    // Words) or the target as it is written (the font-size task: targets of
    // at least five characters, so "Käse" is never matched by a typo)
    lengthOf: "entry" | "target"
    // the words among which the one-edit match must be unique: the targets
    // and the intrusion words (Remembering Words: both lists) or the targets
    // alone (the font-size task: unique over all 24 targets)
    candidates: "targetsAndIntrusions" | "targets"
}

export interface FreeRecallScoringOptions {
    // words whose exact entry counts as an intrusion
    intrusions?: readonly string[]
    // the separate typo-tolerant pass; null: none
    fuzzy?: FreeRecallFuzzyRule | null
    // v0.23: a further step after normalizeEntry for the entries, the targets
    // and the intrusion words alike (the font-size task's French, Spanish,
    // Italian and Portuguese pools: foldDiacritics); none: the entries as
    // normalised (every German and English list)
    fold?: (value: string) => string
}

// v0.23: a letter with an accent, a cedilla or a tilde counts as the plain
// letter ("nubé" = "nube", "maçã" = "maca"); for word pools of plain a to z
// only, where an accent can only be a slip (never applied to German lists:
// normalizeEntry has already turned ä, ö, ü into ae, oe, ue)
export function foldDiacritics(value: string): string {
    return value.normalize("NFD").replace(/\p{M}+/gu, "").normalize("NFC")
}

export interface FreeRecallScore {
    // per target: the hit of the primary scoring (exact after normalisation)
    hits: boolean[]
    // per target: a hit of the primary scoring or of the typo-tolerant pass
    hitsFuzzy: boolean[]
    // entries that matched an intrusion word
    intrusions: number
    // entries that matched nothing, under both scorings (a repeat of a target
    // already hit is not counted here; its entry code still reads "unknown")
    unknown: number
    // per entry, in the order of input
    kinds: FreeRecallEntryCode[]
}

// Scores normalised entries against the targets (as written): exact matches
// first (each target at most once, the earliest entry wins), then the
// typo-tolerant pass for the remaining entries with exactly one candidate
// within one edit, which must be a target not yet hit and long enough. An
// exact match of an intrusion word is an intrusion.
export function scoreFreeRecall(entries: readonly string[], targets: readonly string[], options: FreeRecallScoringOptions = {}): FreeRecallScore {
    const fold = options.fold ?? ((value: string) => value)
    const normalizedTargets = targets.map((target) => fold(normalizeEntry(target)))
    const intrusionWords = (options.intrusions ?? []).map((word) => fold(normalizeEntry(word)))
    const typed = options.fold ? entries.map(options.fold) : entries
    const hits = normalizedTargets.map(() => false)
    const hitsFuzzy = normalizedTargets.map(() => false)
    let intrusions = 0
    const kinds: FreeRecallEntryCode[] = typed.map(() => ({ kind: "unknown", position: null }))
    const unmatched: number[] = []

    typed.forEach((entry, index) => {
        const position = normalizedTargets.indexOf(entry)
        if (position >= 0) {
            if (!hits[position]) {
                hits[position] = true
                hitsFuzzy[position] = true
                kinds[index] = { kind: "hit", position: position + 1 }
            }
            return
        }
        if (intrusionWords.includes(entry)) {
            intrusions += 1
            kinds[index] = { kind: "intrusion", position: null }
            return
        }
        unmatched.push(index)
    })

    let unknown = 0
    const rule = options.fuzzy ?? null
    for (const index of unmatched) {
        const entry = typed[index]
        if (!rule || (rule.lengthOf === "entry" && entry.length < rule.minLength)) {
            unknown += 1
            continue
        }
        const pool = rule.candidates === "targetsAndIntrusions" ? [...normalizedTargets, ...intrusionWords] : normalizedTargets
        const candidates = pool.filter((word) => withinOneEdit(entry, word))
        const unique = new Set(candidates)
        if (unique.size !== 1) {
            unknown += 1
            continue
        }
        const position = normalizedTargets.indexOf(candidates[0])
        if (position < 0 || hitsFuzzy[position] || (rule.lengthOf === "target" && Array.from(targets[position].normalize("NFC")).length < rule.minLength)) {
            unknown += 1
            continue
        }
        hitsFuzzy[position] = true
        kinds[index] = { kind: "fuzzy", position: position + 1 }
    }

    return { hits, hitsFuzzy, intrusions, unknown, kinds }
}

// one letter per kind in the summary's entry strings
const ENTRY_CODES: Record<FreeRecallEntryKind, string> = { hit: "h", fuzzy: "f", intrusion: "i", unknown: "u" }

// "h3@4.2|u@7.9|i@10.0": kind, the target's place for hits, seconds since
// the recall began; the order of the entries is the order of input. No typed
// text: at most 40 entries of 9 characters stay under the 400 characters a
// summary string may hold.
export function formatEntries(entries: ReadonlyArray<FreeRecallEntryCode & { atMs: number }>): string {
    return entries.map((entry) => `${ENTRY_CODES[entry.kind]}${entry.position ?? ""}@${(entry.atMs / 1000).toFixed(1)}`).join("|")
}

// the hits of a list as "1|0|..." (a digit string would lose its leading
// zeros in spreadsheets)
export function formatHits(hits: readonly boolean[]): string {
    return hits.map((hit) => (hit ? "1" : "0")).join("|")
}

// the hits of a list from the summary ("1|0|..."), position by position
export function parseHits(value: string | null | undefined): boolean[] {
    return typeof value === "string" ? value.split("|").map((item) => item === "1") : []
}
