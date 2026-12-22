// Ease of retrieval (ease_of_retrieval, v0.17.4): the field rule, the
// records, the summary and the rehearsal reconciler. Every student recalls
// three or eight own everyday situations (the condition the server assigns,
// retrievalGroup) as short keywords within at most 120 s from the explicit
// start, then answers the self-rating Y (1-7) and, on its own page, the ease
// of recall L (1-7); both can be skipped and have no time limit.
//
// Privacy: the keywords never reach this module. The runner keeps them in
// its own state while the recall phase is open and drops them when it is
// left; the records carry only the version, the number of filled fields,
// the recall time, why the student moved on, the interruption mark and the
// two answers. No response times of the ratings, no per-field lengths.
//
// Nobody is excluded for few examples, the time running out, a focus loss
// or the direction of an effect. Only a repeated run on the same device in
// the same session run (repeatMarker.ts: "the first participation counts")
// leaves the class figures (qualityExclude), counted apart.
// Material: easeOfRetrievalMaterials.ts; numbers: taskMetadata.ts (EOR_*).

import { EOR_STRUCTURE, EOR_TIMING } from "./taskMetadata"
import { EOR_MATERIAL_VERSIONS, EOR_REQUESTED, isEorGroup, type EorGroup, type EorLanguage } from "./easeOfRetrievalMaterials"

// why the student left the recall phase: every field filled before the
// deadline (whichever button), the alternative button before the deadline
// with a field not yet filled ("I can't think of anything else right
// now"), or the deadline
export type EorContinueReason = "allFilled" | "nothingMore" | "timeUp"

export const EOR_CONTINUE_REASONS: readonly EorContinueReason[] = ["allFilled", "nothingMore", "timeUp"]

// a rating page's value, 1 to 7
export const EOR_SCALE_VALUES: readonly number[] = [1, 2, 3, 4, 5, 6, 7]

// the characters of a keyword after trimming (code points, so an emoji is one)
export function eorNoteLength(text: string): number {
    return Array.from(text.trim()).length
}

// a field counts as filled with 3 to 120 characters after trimming; its
// content is never judged (meaning, truth or difference from the others)
export function isFilledNote(text: string): boolean {
    const length = eorNoteLength(text)
    return length >= EOR_STRUCTURE.FIELD_MIN_CHARS && length <= EOR_STRUCTURE.FIELD_MAX_CHARS
}

export function countFilledNotes(notes: readonly string[]): number {
    return notes.filter(isFilledNote).length
}

// "Continue to judging" is available once every requested field is filled
export function allNotesFilled(notes: readonly string[], requested: number): boolean {
    return notes.length >= requested && notes.slice(0, requested).every(isFilledNote)
}

// what a press at elapsedMs after the start means: past the deadline the
// time ran out, whichever button was pressed; before it every requested
// field filled means "allFilled" whichever button (the alternative button
// stays until the deadline), else the alternative button moved on early
export function classifyContinue(elapsedMs: number, button: "continue" | "nothingMore", allFilled: boolean, recallMs: number = EOR_TIMING.RECALL_MS): EorContinueReason {
    if (elapsedMs >= recallMs) return "timeUp"
    if (allFilled) return "allFilled"
    return button === "nothingMore" ? "nothingMore" : "allFilled"
}

// one reading of both clocks: performance.now() never jumps but can stop
// while the device sleeps (a locked phone), Date.now() keeps running then
// but can be set back
export interface EorClockReading {
    monotonicMs: number
    wallMs: number
}

// the time since the start press: the larger of the two differences, so
// the deadline keeps running through a sleeping device and a clock set back
// never adds recall time (no pause, no extra time)
export function recallElapsedMs(start: EorClockReading, now: EorClockReading): number {
    return Math.max(0, now.monotonicMs - start.monotonicMs, now.wallMs - start.wallMs)
}

// the recall time: from the start press to leaving or the deadline,
// whichever came first (at most 120 s)
export function retrievalDurationMs(elapsedMs: number, recallMs: number = EOR_TIMING.RECALL_MS): number {
    return Math.round(Math.max(0, Math.min(recallMs, elapsedMs)))
}

// whole seconds left on the countdown (120 down to 0)
export function secondsLeft(elapsedMs: number, recallMs: number = EOR_TIMING.RECALL_MS): number {
    return Math.max(0, Math.ceil((recallMs - Math.max(0, elapsedMs)) / 1000))
}

// --- records (counts only) ---------------------------------------------------------------------

export interface EorRetrievalRecord {
    kind: "retrieval"
    retrievalGroup: EorGroup
    requestedCount: number
    // fields with 3 to 120 characters after trimming when the phase was left
    filledCount: number
    retrievalMs: number
    continueReason: EorContinueReason
    // a hidden page or a window without focus during the recall (marked, never excluded)
    interrupted: boolean
    // how often the page was hidden or lost the focus (one count per absence)
    interruptionCount: number
    language: EorLanguage
    materialVersion: string
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
    timestampIso: string
}

export interface EorRatingRecord {
    kind: "self" | "ease"
    // 1 to 7, null when skipped
    rating: number | null
    skipped: boolean
}

export type EaseOfRetrievalRecord = EorRetrievalRecord | EorRatingRecord

export interface EaseOfRetrievalSummary {
    retrievalGroup: EorGroup | null
    requestedCount: number | null
    filledCount: number | null
    // every requested field filled
    quotaReached: boolean | null
    quotaReachedPct: number | null
    retrievalMs: number | null
    continueReason: EorContinueReason | null
    // 100 for the reason that applies, else 0 (each a class share)
    allFilledPct: number | null
    continuedEarlyPct: number | null
    timeUpPct: number | null
    retrievalInterrupted: boolean | null
    interruptedPct: number | null
    interruptionCount: number | null
    // Y: 1 to 7, null when skipped or not reached (never 0)
    selfRating: number | null
    selfSkipped: boolean
    // L: 1 to 7, null when skipped or not reached
    easeRating: number | null
    easeSkipped: boolean
    language: EorLanguage | null
    materialVersion: string | null
    repeat: boolean
    // read by the server (qualityExclusion.ts): a repeated run only
    qualityExclude: boolean
    // the quality fields every summary carries; a self-paced task has no
    // suspect or timed-out responses (the time running out is timeUpPct)
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

function isRating(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 7
}

function isContinueReason(value: unknown): value is EorContinueReason {
    return value === "allFilled" || value === "nothingMore" || value === "timeUp"
}

const pct = (hit: boolean) => (hit ? 100 : 0)

export function computeEaseOfRetrievalSummary(records: readonly EaseOfRetrievalRecord[]): EaseOfRetrievalSummary {
    const retrieval = (records.find((record) => record && record.kind === "retrieval") as EorRetrievalRecord | undefined) ?? null
    const self = (records.find((record) => record && record.kind === "self") as EorRatingRecord | undefined) ?? null
    const ease = (records.find((record) => record && record.kind === "ease") as EorRatingRecord | undefined) ?? null
    const group = retrieval && isEorGroup(retrieval.retrievalGroup) ? retrieval.retrievalGroup : null
    const requested = group ? EOR_REQUESTED[group] : null
    const filled = retrieval && requested !== null ? Math.max(0, Math.min(requested, Math.round(retrieval.filledCount))) : null
    const reason = retrieval && isContinueReason(retrieval.continueReason) ? retrieval.continueReason : null
    const quota = filled !== null && requested !== null ? filled >= requested : null
    const repeat = retrieval?.repeat === true
    return {
        retrievalGroup: group,
        requestedCount: requested,
        filledCount: filled,
        quotaReached: quota,
        quotaReachedPct: quota === null ? null : pct(quota),
        retrievalMs: retrieval ? retrievalDurationMs(retrieval.retrievalMs) : null,
        continueReason: reason,
        allFilledPct: reason === null ? null : pct(reason === "allFilled"),
        continuedEarlyPct: reason === null ? null : pct(reason === "nothingMore"),
        timeUpPct: reason === null ? null : pct(reason === "timeUp"),
        retrievalInterrupted: retrieval ? retrieval.interrupted === true : null,
        interruptedPct: retrieval ? pct(retrieval.interrupted === true) : null,
        interruptionCount: retrieval ? Math.max(0, Math.round(retrieval.interruptionCount)) : null,
        selfRating: self && !self.skipped && isRating(self.rating) ? self.rating : null,
        selfSkipped: self?.skipped === true,
        easeRating: ease && !ease.skipped && isRating(ease.rating) ? ease.rating : null,
        easeSkipped: ease?.skipped === true,
        language: retrieval?.language === "de" || retrieval?.language === "en" ? retrieval.language : null,
        materialVersion: retrieval?.materialVersion ?? null,
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// --- rehearsal ---------------------------------------------------------------------------------

function clampRating(value: number): number {
    return Math.min(7, Math.max(1, Math.round(value)))
}

// a roughly normal draw (the sum of three uniform numbers), mean 0, sd 1
function normal(random: () => number): number {
    return (random() + random() + random() - 1.5) * 2
}

// Rehearsal: a synthetic student recalls afresh in the version the session
// assigned them (applied to the variant before this runs): three situations
// are mostly found in time, eight often not (moved on early or the time ran
// out), the ease of recall is clearly lower with eight and the self-rating
// a little lower, with a few skipped answers and interruptions. The counts,
// the reason, the shares and the answers agree.
export function reconcileSimulatedEaseOfRetrievalSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const group: EorGroup = isEorGroup(variant.retrievalGroup) ? variant.retrievalGroup : isEorGroup(seed.retrievalGroup) ? seed.retrievalGroup : "three"
    const requested = EOR_REQUESTED[group]
    const draw = random()
    const reason: EorContinueReason = group === "three"
        ? (draw < 0.8 ? "allFilled" : draw < 0.95 ? "nothingMore" : "timeUp")
        : (draw < 0.35 ? "allFilled" : draw < 0.7 ? "nothingMore" : "timeUp")
    const filled = reason === "allFilled"
        ? requested
        : Math.max(0, Math.min(requested - 1, Math.round(requested * (group === "three" ? 0.55 : 0.6) + normal(random) * (group === "three" ? 0.6 : 1.4))))
    const retrievalMs = reason === "timeUp"
        ? EOR_TIMING.RECALL_MS
        : Math.round(Math.min(EOR_TIMING.RECALL_MS - 1000, Math.max(8000, (group === "three" ? 50000 : 85000) + normal(random) * 15000)))
    const interrupted = random() < 0.08
    const easeSkipped = random() < 0.05
    const selfSkipped = random() < 0.04
    const easeRating = easeSkipped ? null : clampRating((group === "three" ? 5.2 : 3.6) + normal(random) * 1.2)
    const selfRating = selfSkipped ? null : clampRating((group === "three" ? 4.9 : 4.5) + normal(random) * 1.1)
    const language: EorLanguage = seed.language === "de" ? "de" : "en"
    return {
        ...variant,
        retrievalGroup: group,
        requestedCount: requested,
        filledCount: filled,
        quotaReached: filled >= requested,
        quotaReachedPct: pct(filled >= requested),
        retrievalMs,
        continueReason: reason,
        allFilledPct: pct(reason === "allFilled"),
        continuedEarlyPct: pct(reason === "nothingMore"),
        timeUpPct: pct(reason === "timeUp"),
        retrievalInterrupted: interrupted,
        interruptedPct: pct(interrupted),
        interruptionCount: interrupted ? 1 + Math.floor(random() * 2) : 0,
        selfRating,
        selfSkipped,
        easeRating,
        easeSkipped,
        language,
        materialVersion: EOR_MATERIAL_VERSIONS[language],
        repeat: false,
        qualityExclude: false,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}
