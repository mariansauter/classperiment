// Digit span, the two-sequence protocol (task version 2.0, v0.13.1): the
// sequences, the order of the directions, the scoring and the rehearsal
// reconciler (pure, unit-tested; the runner is digit_span.tsx). Two different
// sequences at every length; a length counts when at least one of them is
// correct, and a direction ends after two misses at one length (Treviño et
// al., 2021, and the clinical two-trial convention). The span is the longest
// length with a correct sequence. The one-sequence protocol (version 1.0)
// lives unchanged in digit_span_legacy.tsx. Settings, timing and versions:
// taskMetadata.ts (DIGIT_SPAN_*, DS_TIMING).

import { DS_TIMING, type DigitSpanSettings } from "./taskMetadata"

export type { DigitSpanSettings } from "./taskMetadata"

export type DigitSpanDirection = "forward" | "backward"

// the ungraded practice sequence of each direction, and the one for the
// single retry; none of them, nor their reverses, appear in the test
export const DS_PRACTICE_SEQUENCES: Record<DigitSpanDirection, readonly (readonly number[])[]> = {
    forward: [[4, 1, 8], [7, 0, 3]],
    backward: [[6, 2], [5, 9]]
}
export const DS_ALL_PRACTICE_SEQUENCES: readonly (readonly number[])[] = [...DS_PRACTICE_SEQUENCES.forward, ...DS_PRACTICE_SEQUENCES.backward]

export function isTwoSequenceProtocol(settings: Pick<DigitSpanSettings, "sequencesPerLength">): boolean {
    return settings.sequencesPerLength === 2
}

// forward sequences start at 3 digits, backward at 2
export function getStartLength(direction: DigitSpanDirection): number {
    return direction === "backward" ? 2 : 3
}

export function getMaxLength(direction: DigitSpanDirection, settings: Pick<DigitSpanSettings, "forwardMaxLength" | "backwardMaxLength">): number {
    return direction === "forward" ? settings.forwardMaxLength : settings.backwardMaxLength
}

export function runsDirection(direction: DigitSpanDirection, settings: Pick<DigitSpanSettings, "forwardBlock" | "backwardBlock">): boolean {
    return direction === "forward" ? settings.forwardBlock === 1 : settings.backwardBlock === 1
}

// The order of the two directions: fixed for the session (directionOrder 1
// or 2), or per student (0): the one the server assigned (`assignedFirst`,
// "forward_first" or "backward_first", balanced across the class) and
// otherwise drawn. A session with one direction has that one only.
export function buildDirectionOrder(settings: DigitSpanSettings, random: () => number = Math.random, assignedFirst?: string | null): DigitSpanDirection[] {
    const backwardFirst = settings.directionOrder === 2
        || (settings.directionOrder === 0 && (assignedFirst === "backward_first" || (assignedFirst !== "forward_first" && random() < 0.5)))
    const both: DigitSpanDirection[] = backwardFirst ? ["backward", "forward"] : ["forward", "backward"]
    return both.filter((direction) => runsDirection(direction, settings))
}

export function sameSequence(a: readonly number[], b: readonly number[]): boolean {
    return a.length === b.length && a.every((digit, index) => digit === b[index])
}

// Digits 0 to 9 with equal chances, never the same digit twice in a row.
// `avoid` lists sequences the new one must not equal, nor be the reverse of
// (the sequences shown so far, the practice sequences).
export function generateDigitSequence(length: number, random: () => number = Math.random, avoid: readonly (readonly number[])[] = []): number[] {
    for (let attempt = 0; attempt < 200; attempt++) {
        const sequence: number[] = []
        while (sequence.length < length) {
            const digit = Math.floor(random() * 10)
            if (sequence[sequence.length - 1] !== digit) sequence.push(digit)
        }
        const reversed = [...sequence].reverse()
        if (!avoid.some((other) => sameSequence(other, sequence) || sameSequence(other, reversed))) return sequence
    }
    // only reachable with an absurd avoid list at length 2
    return Array.from({ length }, (_, index) => index % 10)
}

export function expectedResponse(direction: DigitSpanDirection, sequence: readonly number[]): number[] {
    return direction === "forward" ? [...sequence] : [...sequence].reverse()
}

export interface DigitSpanTrial {
    trialIndex: number
    mode: DigitSpanDirection
    sequence: number[]
    response: number[]
    correct: boolean
    rtMs: number
    // the time ran out; what was typed is scored
    timeout: boolean
    // the sequence of this length: 1 or 2
    attempt: number
    isPractice: boolean
    // "I do not remember": an empty response on purpose
    gaveUp: boolean
    // the page was hidden while the sequence was shown or answered: the
    // sequence is technically invalid and not scored
    interrupted: boolean
    // this sequence replaces an interrupted one (same length and attempt)
    replaced: boolean
    timestampIso: string
}

export interface DirectionScore {
    // the direction was part of the session
    ran: boolean
    // the stop rule or the longest length decided the span; false when the
    // run ended early or a second interruption ended the direction
    complete: boolean
    // the last length passed on the walk up from the first length: a length
    // is passed with at least one of its two sequences correct; the walk ends
    // at a length with two misses or with fewer than two valid sequences
    // (provisional when incomplete); null when none was passed
    span: number | null
    // complete, and no sequence of the first length was correct
    belowStart: boolean
    // complete, and the longest length of the session was mastered: the span
    // is a lower bound
    atCeiling: boolean
    // the value the class sees: the span, the first length minus one below
    // it; null when the direction did not run or is incomplete
    classSpan: number | null
    correct: number
    presented: number
    timeouts: number
    interruptions: number
    replacements: number
    // % of the valid sequences that were correct (adaptive: longer for
    // better students), null without sequences
    accuracy: number | null
}

const NOT_RUN: DirectionScore = { ran: false, complete: false, span: null, belowStart: false, atCeiling: false, classSpan: null, correct: 0, presented: 0, timeouts: 0, interruptions: 0, replacements: 0, accuracy: null }

export function scoreDirection(trials: ReadonlyArray<DigitSpanTrial>, direction: DigitSpanDirection, settings: DigitSpanSettings): DirectionScore {
    if (!runsDirection(direction, settings)) return NOT_RUN
    const main = trials.filter((trial) => trial.mode === direction && !trial.isPractice)
    const valid = main.filter((trial) => !trial.interrupted)
    const interruptions = main.length - valid.length
    const start = getStartLength(direction)
    const max = getMaxLength(direction, settings)
    const correct = valid.filter((trial) => trial.correct).length

    // walk up the lengths: a length is passed with at least one correct
    // sequence, two misses end the direction
    let span: number | null = null
    let decided = false
    for (let length = start; length <= max; length++) {
        const atLength = valid.filter((trial) => trial.sequence.length === length)
        if (atLength.length < 2) break
        if (atLength.some((trial) => trial.correct)) {
            span = length
            if (length === max) decided = true
        } else {
            decided = true
            break
        }
    }
    // a second interruption ends the direction before the rule decides
    const complete = decided && interruptions < 2
    const belowStart = complete && span === null
    const atCeiling = complete && span === max

    return {
        ran: true,
        complete,
        span,
        belowStart,
        atCeiling,
        classSpan: !complete ? null : belowStart ? start - 1 : span,
        correct,
        presented: valid.length,
        timeouts: valid.filter((trial) => trial.timeout).length,
        interruptions,
        replacements: valid.filter((trial) => trial.replaced).length,
        accuracy: valid.length > 0 ? Math.round((correct / valid.length) * 100) : null
    }
}

export interface DigitSpanSummary {
    protocol: 2
    directionOrder: "forward_first" | "backward_first" | null
    // the longest lengths of the session (results of other limits are kept apart)
    forwardMax: number | null
    backwardMax: number | null
    // the longest correct length per direction (provisional when the
    // direction is incomplete); null when none was correct or it did not run
    forwardSpan: number | null
    backwardSpan: number | null
    // what the class sees: the span, "below the first length" as the first
    // length minus one; null when the direction did not run or is incomplete
    forwardSpanClass: number | null
    backwardSpanClass: number | null
    // the session's headline: the forward span, or the backward span when
    // only that direction runs
    // (no combined span in this protocol: the directions stay separate
    // results; the key itself left the summary with v0.33.1)
    headlineSpan: number | null
    accForward: number | null
    accBackward: number | null
    forwardCorrect: number | null
    backwardCorrect: number | null
    forwardPresented: number | null
    backwardPresented: number | null
    // 0 or 100: the longest length was mastered (null when not run or incomplete)
    forwardCeilingPct: number | null
    backwardCeilingPct: number | null
    // 0 or 100: no sequence of the first length was correct
    forwardBelowStartPct: number | null
    backwardBelowStartPct: number | null
    forwardBelowStart: boolean
    backwardBelowStart: boolean
    forwardComplete: boolean
    backwardComplete: boolean
    forwardTimeouts: number | null
    backwardTimeouts: number | null
    forwardReplacements: number | null
    backwardReplacements: number | null
    // correct of presented per length, "3:2/2|4:1/2|5:0/2" (byLength); null
    // when the direction was not run
    forwardByLength: string | null
    backwardByLength: string | null
    timeoutWarning: boolean
    suspectWarning: boolean
}

// correct of presented sequences per length of one direction, ascending
// (interrupted sequences and the practice are left out)
export function byLength(trials: ReadonlyArray<DigitSpanTrial>, direction: DigitSpanDirection): Array<{ length: number; correct: number; presented: number }> {
    const counts = new Map<number, { correct: number; presented: number }>()
    for (const trial of trials) {
        if (trial.isPractice || trial.interrupted || trial.mode !== direction) continue
        const entry = counts.get(trial.sequence.length) ?? { correct: 0, presented: 0 }
        entry.presented += 1
        if (trial.correct) entry.correct += 1
        counts.set(trial.sequence.length, entry)
    }
    return [...counts.entries()].sort(([a], [b]) => a - b).map(([length, entry]) => ({ length, ...entry }))
}

export function formatByLength(rows: ReadonlyArray<{ length: number; correct: number; presented: number }>): string {
    return rows.map((row) => `${row.length}:${row.correct}/${row.presented}`).join("|")
}

export function parseByLength(value: unknown): Array<{ length: number; correct: number; presented: number }> {
    if (typeof value !== "string" || value.length === 0) return []
    return value.split("|").map((entry) => {
        const match = /^(\d+):(\d+)\/(\d+)$/.exec(entry)
        return match ? { length: Number(match[1]), correct: Number(match[2]), presented: Number(match[3]) } : null
    }).filter((row): row is { length: number; correct: number; presented: number } => row !== null)
}

export function computeDigitSpanSummary(trials: ReadonlyArray<DigitSpanTrial>, settings: DigitSpanSettings): DigitSpanSummary {
    const forward = scoreDirection(trials, "forward", settings)
    const backward = scoreDirection(trials, "backward", settings)
    const main = trials.filter((trial) => !trial.isPractice && !trial.interrupted)
    const firstMain = trials.find((trial) => !trial.isPractice)
    const share = (score: DirectionScore, flag: boolean) => (score.ran && score.complete ? (flag ? 100 : 0) : null)
    const count = (score: DirectionScore, value: number) => (score.ran ? value : null)

    return {
        protocol: 2,
        directionOrder: forward.ran && backward.ran && firstMain ? (firstMain.mode === "forward" ? "forward_first" : "backward_first") : null,
        forwardMax: forward.ran ? settings.forwardMaxLength : null,
        backwardMax: backward.ran ? settings.backwardMaxLength : null,
        forwardSpan: forward.span,
        backwardSpan: backward.span,
        forwardSpanClass: forward.classSpan,
        backwardSpanClass: backward.classSpan,
        headlineSpan: forward.ran ? forward.classSpan : backward.classSpan,
        accForward: forward.accuracy,
        accBackward: backward.accuracy,
        forwardCorrect: count(forward, forward.correct),
        backwardCorrect: count(backward, backward.correct),
        forwardPresented: count(forward, forward.presented),
        backwardPresented: count(backward, backward.presented),
        forwardCeilingPct: share(forward, forward.atCeiling),
        backwardCeilingPct: share(backward, backward.atCeiling),
        forwardBelowStartPct: share(forward, forward.belowStart),
        backwardBelowStartPct: share(backward, backward.belowStart),
        forwardBelowStart: forward.belowStart,
        backwardBelowStart: backward.belowStart,
        forwardComplete: forward.complete,
        backwardComplete: backward.complete,
        forwardTimeouts: count(forward, forward.timeouts),
        backwardTimeouts: count(backward, backward.timeouts),
        forwardReplacements: count(forward, forward.replacements),
        backwardReplacements: count(backward, backward.replacements),
        forwardByLength: forward.ran ? formatByLength(byLength(trials, "forward")) : null,
        backwardByLength: backward.ran ? formatByLength(byLength(trials, "backward")) : null,
        timeoutWarning: main.length > 0 && main.filter((trial) => trial.timeout).length / main.length > 0.1,
        suspectWarning: false
    }
}

// The most sequences a direction can hold ("up to N" in the instructions)
export function maxSequencesOfDirection(direction: DigitSpanDirection, settings: DigitSpanSettings): number {
    if (!runsDirection(direction, settings)) return 0
    return (getMaxLength(direction, settings) - getStartLength(direction) + 1) * 2
}

export const DS_PRESENTATION = {
    fixationMs: DS_TIMING.FIXATION_MS,
    digitMs: DS_TIMING.DIGIT_MS,
    blankMs: DS_TIMING.BLANK_MS
} as const

// "Simulate class": jittered values must stay possible. Two-sequence
// summaries keep their spans inside the session's limits, counts inside the
// lengths administered, and the class values, shares and headline consistent
// with the spans; one-sequence (1.0) summaries keep spans of 0 to 9 and the
// combined span as their mean.
export function reconcileSimulatedDigitSpanSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null)
    if (seed.protocol !== 2) {
        const forward = num(out.forwardSpan)
        const backward = num(out.backwardSpan)
        if (forward !== null) out.forwardSpan = Math.min(9, Math.max(0, Math.round(forward)))
        if (backward !== null) out.backwardSpan = Math.min(9, Math.max(0, Math.round(backward)))
        if (num(out.forwardSpan) !== null && num(out.backwardSpan) !== null) {
            out.combinedSpan = Number((((out.forwardSpan as number) + (out.backwardSpan as number)) / 2).toFixed(1))
        }
        return out
    }
    for (const direction of ["forward", "backward"] as const) {
        const max = num(seed[`${direction}Max`])
        if (max === null) continue
        const start = getStartLength(direction)
        const seedSpan = num(seed[`${direction}SpanClass`])
        // the class value moves by at most one length, inside the scale
        const jittered = num(out[`${direction}SpanClass`])
        const classSpan = seedSpan === null && jittered === null
            ? null
            : Math.min(max, Math.max(start - 1, Math.round(jittered ?? seedSpan ?? start)))
        out[`${direction}SpanClass`] = classSpan
        const below = classSpan !== null && classSpan < start
        out[`${direction}Span`] = classSpan === null || below ? null : classSpan
        out[`${direction}BelowStart`] = below
        out[`${direction}BelowStartPct`] = classSpan === null ? null : below ? 100 : 0
        out[`${direction}CeilingPct`] = classSpan === null ? null : classSpan === max ? 100 : 0
        // two sequences per length up to the length after the span (or the last one)
        const lastLength = classSpan === null ? start : Math.min(max, Math.max(start, classSpan + 1))
        const presented = (lastLength - start + 1) * 2
        const correctSeed = num(out[`${direction}Correct`]) ?? 0
        const correct = Math.min(presented, Math.max(0, Math.round(correctSeed)))
        out[`${direction}Presented`] = presented
        out[`${direction}Correct`] = correct
        out[direction === "forward" ? "accForward" : "accBackward"] = Math.round((correct / presented) * 100)
        for (const key of [`${direction}Timeouts`, `${direction}Replacements`]) {
            const value = num(out[key])
            if (value !== null) out[key] = Math.min(presented, Math.max(0, Math.round(value)))
        }
    }
    out.headlineSpan = num(seed.forwardMax) !== null ? out.forwardSpanClass ?? null : out.backwardSpanClass ?? null
    // a seed sent by a page loaded before v0.33.1 still carries the empty key
    delete out.combinedSpan
    // the per-length strings of the seed belong to its run only
    out.forwardByLength = null
    out.backwardByLength = null
    return out
}
