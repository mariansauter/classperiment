// Cued recall typed one word at a time (v0.19.0, Batch 5 Lane C5): the pure
// part of the shared cued-recall field (CuedRecallField.tsx), used by the
// word pairs of entry 43 (paired_associate_interference) and the categories
// of entry 44 (retrieval_induced_forgetting). A question shows a cue (43:
// the first word of a pair; 44: a category and the first one or two letters
// of the word) and takes ONE typed word within a time limit. This module
// holds:
// - the field's state as a pure step function (cuedFieldStep) with its
//   helpers: a question opens at its frame-stamped onset; Enter, "Next" and
//   "Don't know" count from armMs after the onset (isCuedArmed); one word
//   ends the question; several words or more than maxChars keep it running
//   with a status line (checkCuedEntry, i.e. checkEntry of
//   freeRecallLogic.ts without the duplicate rule); an empty submit ends it
//   as no answer (emptySubmit "end", 44) or asks for a word ("prompt", 43);
//   at the limit (isCuedLimitReached) the field's text is taken when it is
//   one word, anything else in the field is a remainder (cuedLimitRemainder);
//   between two questions the field is closed: its value stays empty and
//   every input event is discarded and counted for the next record (the
//   gap). Every question reports once: { text, rtMs, how, remainder,
//   discarded }.
// - the scorer (scoreCuedAnswer): one code per question for both tasks,
//   from two readings of the typed word (the whole input, and the shown stem
//   followed by the input), normalised with normalizeEntry and compared with
//   withinOneEdit of freeRecallLogic.ts. The codes:
//     c  the target or one of its variants, exactly
//     f  a typo of the target: the input is one edit away from the target
//        (or a variant) of at least fuzzyMinLength letters, and from no
//        other word of the question (F3 of the Batch 5 decisions)
//     o  the named competitor (43: the other list's word), exactly or as
//        such a unique typo
//     w  another word shown in this run, exactly or as such a unique typo
//     u  any other single word, or a typo near more than one word
//     n  no answer: "Don't know", or an empty submit (emptySubmit "end")
//     t  the limit without a scorable word: an empty field or a remainder
//     h  technical (the page was hidden): the runner's, never the scorer's
//   The exact-only reading of a task (its methods block) counts c alone;
//   the headline counts c and f (isCuedCorrect).
// No typed text leaves the device: a task keeps only the codes. No imports
// but freeRecallLogic.ts (itself without imports): tests/cuedRecall.test.ts
// loads this module directly.
//
// The file is not called cuedRecall.ts on purpose: never a .ts next to a
// same-named .tsx (the Windows import clash; see choiceCardsLogic.ts).

import { checkEntry, FREE_RECALL_LIMITS, normalizeEntry, withinOneEdit } from "./freeRecallLogic"

// --- codes and defaults ---

export type CuedAnswerCode = "c" | "f" | "o" | "w" | "u" | "n" | "t"
// a question's code in a task's records: the scorer's codes and the
// runner's technical "h"
export type CuedQuestionCode = CuedAnswerCode | "h"

export const CUED_ANSWER_CODES: readonly CuedAnswerCode[] = Object.freeze(["c", "f", "o", "w", "u", "n", "t"] as CuedAnswerCode[])
export const CUED_QUESTION_CODES: readonly CuedQuestionCode[] = Object.freeze([...CUED_ANSWER_CODES, "h"] as CuedQuestionCode[])
// the codes of a typed word, best first: the better of the two readings counts
export const CUED_CODE_PRECEDENCE: readonly ("c" | "f" | "o" | "w" | "u")[] = Object.freeze(["c", "f", "o", "w", "u"] as ("c" | "f" | "o" | "w" | "u")[])

// Enter, "Next" and "Don't know" count from this long after the onset
export const CUED_DEFAULT_ARM_MS = 250
// characters of one word (the field holds one more, so a longer word shows
// its status line instead of being cut)
export const CUED_DEFAULT_MAX_CHARS = FREE_RECALL_LIMITS.maxEntryChars
// a typo counts only for a word of at least this many letters (F3)
export const CUED_DEFAULT_FUZZY_MIN_LENGTH = 5

// the headline counts c and f; the exact-only reading c alone
export function isCuedCorrect(code: CuedQuestionCode, exactOnly = false): boolean {
    return code === "c" || (!exactOnly && code === "f")
}

// --- the record of one question ---

// how a question ended: a fresh Enter in the field, the "Next" button (a
// click or its own Enter/Space), the "Don't know" button, or the limit
export type CuedRecallHow = "enter" | "button" | "dontKnow" | "limit"
export type CuedSubmitHow = Exclude<CuedRecallHow, "limit">
// an empty submit: "end" ends the question as no answer (44), "prompt"
// shows the empty status line and the question goes on (43)
export type CuedEmptySubmit = "end" | "prompt"

export interface CuedRecallRecord {
    // the field's text at the end, as typed (device only; a task keeps the code)
    text: string
    // onset → submit (the event's own time); limitMs at the limit
    rtMs: number
    how: CuedRecallHow
    // at the limit: the field held text that was not one word of at most
    // maxChars (several words, or too long); false otherwise
    remainder: boolean
    // input events discarded since the previous record of this phase (in the
    // gap before this question; the first question: since the field was mounted)
    discarded: number
}

// --- the one-word rule, the arm time and the limit ---

export type CuedEntryProblem = "empty" | "severalWords" | "tooLong"

// One typed word: checkEntry of freeRecallLogic.ts (trimmed, no inner
// whitespace, at most maxChars, not empty after normalizeEntry) without its
// duplicate and count rules, which have no meaning for one answer.
export function checkCuedEntry(text: string, maxChars: number = CUED_DEFAULT_MAX_CHARS): { ok: true; normalized: string } | { ok: false; problem: CuedEntryProblem } {
    const verdict = checkEntry(text, [], { maxEntryChars: maxChars, maxEntries: 1 })
    if (verdict.ok) return verdict
    return { ok: false, problem: verdict.problem === "severalWords" || verdict.problem === "tooLong" ? verdict.problem : "empty" }
}

// a submit stamped this long after the onset counts (before: early, nothing happens)
export function isCuedArmed(onsetTs: number, stamp: number, armMs: number): boolean {
    return stamp - onsetTs >= Math.max(0, armMs)
}

// the question's time is over (an invalid or missing limit never is)
export function isCuedLimitReached(onsetTs: number, stamp: number, limitMs: number): boolean {
    return Number.isFinite(limitMs) && limitMs > 0 && stamp - onsetTs >= limitMs
}

// at the limit: text that is not one word of at most maxChars is a
// remainder; an empty field is none
export function cuedLimitRemainder(text: string, maxChars: number = CUED_DEFAULT_MAX_CHARS): boolean {
    const verdict = checkCuedEntry(text, maxChars)
    return !verdict.ok && verdict.problem !== "empty"
}

// --- the field's state ---

export interface CuedFieldSettings {
    armMs: number
    emptySubmit: CuedEmptySubmit
    maxChars: number
}

export interface CuedFieldState {
    // a question is running (from open() to its end)
    open: boolean
    // the running question's onset (the frame that painted the cue) and limit
    onsetTs: number | null
    limitMs: number
    // the controlled value: always "" while closed
    value: string
    // the status line (null: none); typing clears it
    problem: CuedEntryProblem | null
    // input events discarded since the last record
    discarded: number
}

export const CUED_FIELD_INITIAL: CuedFieldState = Object.freeze({ open: false, onsetTs: null, limitMs: 0, value: "", problem: null, discarded: 0 })

export type CuedFieldEvent =
    | { type: "open"; onsetTs: number; limitMs: number }
    | { type: "close" }
    // the field left the page (its phase ended): closed, and the discarded
    // count starts again with the next phase
    | { type: "detach" }
    | { type: "input"; value: string }
    | { type: "submit"; how: CuedSubmitHow; stamp: number }
    | { type: "limit" }

// what an event did: a question began (opened) or was closed without a
// record (closed); a keystroke was taken (typed) or thrown away (discarded,
// counted); the question ended (ended, with the record); a submit showed a
// status line (problem), came before the arm time (early) or found the field
// closed (ignored)
export type CuedFieldOutcome = "opened" | "closed" | "typed" | "discarded" | "ended" | "problem" | "early" | "ignored"

export interface CuedFieldStep {
    state: CuedFieldState
    outcome: CuedFieldOutcome
    // only with "ended": the question's one record
    record: CuedRecallRecord | null
}

function closedState(state: CuedFieldState, discarded: number): CuedFieldState {
    return { open: false, onsetTs: null, limitMs: state.limitMs, value: "", problem: null, discarded }
}

function endQuestion(state: CuedFieldState, how: CuedRecallHow, rtMs: number, remainder: boolean): CuedFieldStep {
    return {
        state: closedState(state, 0),
        outcome: "ended",
        record: { text: state.value, rtMs, how, remainder, discarded: state.discarded }
    }
}

function endAtLimit(state: CuedFieldState, settings: CuedFieldSettings): CuedFieldStep {
    return endQuestion(state, "limit", state.limitMs, cuedLimitRemainder(state.value, settings.maxChars))
}

// Pure; one record per question. open(): a new question with an empty
// field (a running one is replaced without a record; the discarded count
// carries on); close(): the field closes at once, a running question
// without a record (the runner's technical "h"); detach: the same when the
// field leaves the page, and the count starts again. A submit stamped at or
// after the limit is the limit (its text is taken when it is one word).
export function cuedFieldStep(state: CuedFieldState, event: CuedFieldEvent, settings: CuedFieldSettings): CuedFieldStep {
    switch (event.type) {
        case "open":
            return {
                state: { open: true, onsetTs: event.onsetTs, limitMs: event.limitMs, value: "", problem: null, discarded: state.discarded },
                outcome: "opened",
                record: null
            }
        case "close":
            return { state: closedState(state, state.discarded), outcome: "closed", record: null }
        case "detach":
            return { state: closedState(state, 0), outcome: "closed", record: null }
        case "input":
            if (!state.open) return { state: { ...state, value: "", problem: null, discarded: state.discarded + 1 }, outcome: "discarded", record: null }
            return { state: { ...state, value: event.value, problem: null }, outcome: "typed", record: null }
        case "submit": {
            if (!state.open || state.onsetTs === null) return { state, outcome: "ignored", record: null }
            if (isCuedLimitReached(state.onsetTs, event.stamp, state.limitMs)) return endAtLimit(state, settings)
            if (!isCuedArmed(state.onsetTs, event.stamp, settings.armMs)) return { state, outcome: "early", record: null }
            const rtMs = event.stamp - state.onsetTs
            if (event.how === "dontKnow") return endQuestion(state, "dontKnow", rtMs, false)
            const verdict = checkCuedEntry(state.value, settings.maxChars)
            if (verdict.ok || (verdict.problem === "empty" && settings.emptySubmit === "end")) return endQuestion(state, event.how, rtMs, false)
            return { state: { ...state, problem: verdict.problem }, outcome: "problem", record: null }
        }
        case "limit":
            if (!state.open) return { state, outcome: "ignored", record: null }
            return endAtLimit(state, settings)
        default:
            return { state, outcome: "ignored", record: null }
    }
}

// --- the scorer ---

export interface CuedAnswerKey {
    // the word asked for, as written
    target: string
    // further accepted forms of the target (44: plurals and common side forms)
    variants?: readonly string[]
    // the letters shown before the field (44: one or two); gives the second
    // reading, stem + input
    stem?: string
    // the named competitor (43: the other list's word of an overlap cue)
    competitor?: string
    // the other words shown in this run (cues, answers, practice words); an
    // entry may be a word with its own variants (["word", "words"])
    shown?: ReadonlyArray<string | readonly string[]>
    // the letters a typo's word needs (default 5)
    fuzzyMinLength?: number
}

// what the scorer reads of a record (a CuedRecallRecord fits)
export interface CuedAnswerInput {
    text: string
    how: CuedRecallHow
    remainder?: boolean
}

type ReadingCode = "c" | "f" | "o" | "w" | "u"

interface CandidateWord {
    // c: the target with its variants; o: the competitor; w: one shown word
    code: "c" | "o" | "w"
    forms: Array<{ normalized: string; letters: number }>
}

// letters as written (the font-size task's rule: an umlaut is one letter,
// not the two of its normalised form)
function letterCount(word: string): number {
    return Array.from(word.normalize("NFC").trim()).length
}

// The words of a question in the order target, competitor, shown words. A
// form that is already some earlier word's is left out (a shown word equal to
// the target never competes with it; a word listed twice counts once); a word
// without forms is dropped.
function candidateWords(key: CuedAnswerKey): CandidateWord[] {
    const taken = new Set<string>()
    const words: CandidateWord[] = []
    const add = (code: CandidateWord["code"], written: readonly string[]) => {
        const forms: CandidateWord["forms"] = []
        for (const word of written) {
            if (typeof word !== "string") continue
            const normalized = normalizeEntry(word)
            if (normalized === "" || taken.has(normalized)) continue
            taken.add(normalized)
            forms.push({ normalized, letters: letterCount(word) })
        }
        if (forms.length > 0) words.push({ code, forms })
    }
    add("c", [key.target, ...(key.variants ?? [])])
    if (typeof key.competitor === "string") add("o", [key.competitor])
    for (const entry of key.shown ?? []) add("w", typeof entry === "string" ? [entry] : entry)
    return words
}

// One reading: an exact match first; then the typo pass, which needs
// exactly one word with a form within one edit (a short word that is that
// near makes the typo ambiguous too: F3, "only when no other shown word
// fits") and, of that word, a form of at least fuzzyMinLength letters
// within one edit; else u.
function scoreReading(reading: string, words: readonly CandidateWord[], fuzzyMinLength: number): ReadingCode {
    for (const word of words) {
        if (word.forms.some((form) => form.normalized === reading)) return word.code
    }
    const near = words.filter((word) => word.forms.some((form) => withinOneEdit(reading, form.normalized)))
    if (near.length !== 1) return "u"
    const [only] = near
    if (!only.forms.some((form) => form.letters >= fuzzyMinLength && withinOneEdit(reading, form.normalized))) return "u"
    return only.code === "c" ? "f" : only.code
}

// The code of one question's answer. "Don't know" is n; a remainder (or a
// text of several words) at the limit is t, elsewhere u (the field never
// submits several words); an empty text is t at the limit and n at a submit
// (emptySubmit "end"). Otherwise the better code of the two readings (the
// whole input; the stem followed by the input) in the order c > f > o > w > u.
export function scoreCuedAnswer(answer: CuedAnswerInput, key: CuedAnswerKey): CuedAnswerCode {
    if (answer.how === "dontKnow") return "n"
    const atLimit = answer.how === "limit"
    const trimmed = answer.text.trim()
    if (answer.remainder === true || /\s/.test(trimmed)) return atLimit ? "t" : "u"
    const typed = normalizeEntry(trimmed)
    if (typed === "") return atLimit ? "t" : "n"
    const words = candidateWords(key)
    // Infinity switches the typo pass off
    const fuzzyMinLength = typeof key.fuzzyMinLength === "number" && !Number.isNaN(key.fuzzyMinLength) ? key.fuzzyMinLength : CUED_DEFAULT_FUZZY_MIN_LENGTH
    const stem = typeof key.stem === "string" ? normalizeEntry(key.stem) : ""
    const readings = stem === "" ? [typed] : [typed, stem + typed]
    let best: ReadingCode = "u"
    for (const reading of readings) {
        const code = scoreReading(reading, words, fuzzyMinLength)
        if (CUED_CODE_PRECEDENCE.indexOf(code) < CUED_CODE_PRECEDENCE.indexOf(best)) best = code
    }
    return best
}
