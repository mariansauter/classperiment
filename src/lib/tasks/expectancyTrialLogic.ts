// One expectancy trial with a prepared outcome (v0.18.0, Batch 4 Lane C),
// shared by the classical expectancy task (entry 35) and the discrimination
// and generalization task (entry 42); ExpectancyTrial.tsx renders it. This
// module holds the pure part, so the tests reach it:
// - the phase plan: fixation, the cue alone, the cue with the rating scale,
//   the prepared outcome and the blank, a 0-ms fixation or cue left out;
//   the rating either has a fixed window ("fixed": it runs to its planned
//   end whatever the answer) or ends at the first choice or its limit
//   ("untilAnswer");
// - the reducer of what happened: the first choice in the rating counts and
//   stays locked, every later one is only counted, a press before the scale
//   is armed is counted as early, a rating without a choice is missing
//   (never 0); the outcome and the order of the phases never depend on it;
// - the record of a finished trial: the frame-stamped onsets, the measured
//   durations, the cue-to-outcome and rating-to-outcome intervals and the
//   timing faults: the planned phases off their plan by more than the
//   tolerance (checkPhaseTiming) and, beyond the brief's definition, an
//   untilAnswer rating that ran past its limit by more than it (a stalled
//   frame loop; checkPhaseTiming skips a phase without a planned duration);
// - the star of the outcome: ten vertices, the first straight up.
// Relative imports only and no JSX, no DOM: tests/expectancyTrial.test.ts
// compiles it in node. Nothing here imports from a .tsx file (not even a
// type), so the input mode is a structural copy of TimedRatingScale's
// RatingInputMode.
//
// The file is not called expectancyTrial.ts on purpose: on a
// case-insensitive file system (Windows) an import of "./ExpectancyTrial"
// would find that file before ExpectancyTrial.tsx.

import { checkPhaseTiming, measurePhaseDurations, type PhaseSpec } from "./trialPhases"

export type ExpectancyPhase = "fixation" | "cue" | "rating" | "outcome" | "blank"
export type ExpectancyRating = { kind: "fixed"; ms: number } | { kind: "untilAnswer"; limitMs: number }
export type ExpectancyOutcome = "star" | "none"
// = TimedRatingScale's RatingInputMode (no import: see the header)
export type ExpectancyInputMode = "pointer" | "key"

// eleven values, 0 to 100 % in steps of ten
export const EXPECTANCY_DEFAULT_VALUES: readonly number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
// presses this soon after the rating's onset only count as early
export const EXPECTANCY_DEFAULT_ARM_MS = 150
export const EXPECTANCY_DEFAULT_OUTCOME_MS = 700
// a planned phase whose measured duration misses its plan by more than this
// is a timing fault (recorded, never an exclusion by itself)
export const EXPECTANCY_TIMING_TOLERANCE_MS = 50

const PHASE_ORDER: ReadonlyArray<ExpectancyPhase | "done"> = ["fixation", "cue", "rating", "outcome", "blank", "done"]

export interface ExpectancyPlanInput {
    fixationMs: number
    cueAloneMs: number
    rating: ExpectancyRating
    outcome: ExpectancyOutcome | null
    outcomeMs?: number
    blankMs: number
}

// One phase of the plan. durationMs null: the untilAnswer rating, which
// ends at the first choice or at limitMs. The outcome phase names the
// prepared outcome, so the plan alone describes the trial (the record reads
// both from it).
export interface ExpectancyPlanStep {
    id: ExpectancyPhase
    durationMs: number | null
    limitMs?: number
    outcome?: ExpectancyOutcome
}

function positiveMs(value: number | undefined): number {
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0
}

// The phases in order: a 0-ms fixation or cue left out; "rating" has
// durationMs null for untilAnswer (it ends at the first choice or the
// limit); no "outcome" phase when outcome is null.
export function expectancyPhasePlan(input: ExpectancyPlanInput): ExpectancyPlanStep[] {
    const plan: ExpectancyPlanStep[] = []
    const fixationMs = positiveMs(input.fixationMs)
    const cueAloneMs = positiveMs(input.cueAloneMs)
    if (fixationMs > 0) plan.push({ id: "fixation", durationMs: fixationMs })
    if (cueAloneMs > 0) plan.push({ id: "cue", durationMs: cueAloneMs })
    if (input.rating.kind === "fixed") {
        plan.push({ id: "rating", durationMs: positiveMs(input.rating.ms) })
    } else {
        plan.push({ id: "rating", durationMs: null, limitMs: positiveMs(input.rating.limitMs) })
    }
    if (input.outcome === "star" || input.outcome === "none") {
        plan.push({ id: "outcome", durationMs: positiveMs(input.outcomeMs ?? EXPECTANCY_DEFAULT_OUTCOME_MS), outcome: input.outcome })
    }
    plan.push({ id: "blank", durationMs: positiveMs(input.blankMs) })
    return plan
}

// the longest the trial can take (an untilAnswer rating at its limit): the
// duration models and the consumers' totals (35 main 4,800 ms, 42 test at
// most 5,100 ms, 35 baseline at most 6,200 ms)
export function expectancyMaxDurationMs(plan: readonly ExpectancyPlanStep[]): number {
    return plan.reduce((sum, step) => sum + (step.durationMs ?? step.limitMs ?? 0), 0)
}

// The runs of useTrialPhases for ExpectancyTrial.tsx, each ending with
// "done" where it stays (durationMs null): the fixed kind runs as one
// (fixation … blank, done); the untilAnswer kind as two, the first ending
// with the open rating, the second from the phase after the rating to done.
export function expectancyPhaseRuns(plan: readonly ExpectancyPlanStep[]): { first: Array<PhaseSpec<ExpectancyPhase | "done">>; second: Array<PhaseSpec<ExpectancyPhase | "done">> } {
    const specs: Array<PhaseSpec<ExpectancyPhase | "done">> = plan.map((step) => ({ id: step.id, durationMs: step.durationMs }))
    const done: PhaseSpec<ExpectancyPhase | "done"> = { id: "done", durationMs: null }
    const open = plan.findIndex((step) => step.id === "rating" && step.durationMs === null)
    if (open < 0) return { first: [...specs, done], second: [] }
    return { first: specs.slice(0, open + 1), second: [...specs.slice(open + 1), done] }
}

// --- what happened ------------------------------------------------------------------

export interface ExpectancyState {
    phase: ExpectancyPhase | "done" | null
    rating: number | null
    ratingAt: number | null
    inputMode: ExpectancyInputMode | null
    locked: boolean
    laterPresses: number
    earlyPresses: number
    timedOut: boolean
    onsets: Partial<Record<ExpectancyPhase | "done", number>>
}

export type ExpectancyEvent =
    // a phase's onset (the frame that painted it); "done" = the blank's end.
    // The same phase again re-stamps its onset (DOM insertion, then frame).
    | { type: "phase"; phase: ExpectancyPhase | "done"; at: number }
    | { type: "choice"; value: number; mode: ExpectancyInputMode; at: number }
    // a press before the scale is armed (fixation, cue, the arm time)
    | { type: "early" }
    // untilAnswer: the limit reached without a choice
    | { type: "limit"; at: number }

export function expectancyInitialState(): ExpectancyState {
    return { phase: null, rating: null, ratingAt: null, inputMode: null, locked: false, laterPresses: 0, earlyPresses: 0, timedOut: false, onsets: {} }
}

function orderOf(phase: ExpectancyPhase | "done" | null): number {
    return phase === null ? -1 : PHASE_ORDER.indexOf(phase)
}

// Pure; returns the same object when nothing changes. A choice counts only
// in the rating: the first sets rating, its time and input mode and locks;
// every later one (also the same value again) adds to laterPresses; a
// choice in any other phase is ignored (the scale is not mounted then).
// Leaving the rating without a choice, or the limit, sets timedOut. Phases
// only go forward; nothing depends on the rating.
export function expectancyReducer(state: ExpectancyState, event: ExpectancyEvent): ExpectancyState {
    switch (event.type) {
        case "phase": {
            if (!Number.isFinite(event.at)) return state
            const current = orderOf(state.phase)
            const next = orderOf(event.phase)
            if (next < 0 || next < current) return state
            if (next === current) {
                if (state.onsets[event.phase] === event.at) return state
                return { ...state, onsets: { ...state.onsets, [event.phase]: event.at } }
            }
            const leftRating = state.phase === "rating" && state.rating === null
            return {
                ...state,
                phase: event.phase,
                timedOut: state.timedOut || leftRating,
                onsets: { ...state.onsets, [event.phase]: event.at }
            }
        }
        case "choice": {
            if (state.phase !== "rating" || !Number.isFinite(event.value)) return state
            if (state.locked) return { ...state, laterPresses: state.laterPresses + 1 }
            return { ...state, rating: event.value, ratingAt: Number.isFinite(event.at) ? event.at : null, inputMode: event.mode, locked: true }
        }
        case "early":
            return { ...state, earlyPresses: state.earlyPresses + 1 }
        case "limit":
            return state.rating === null && !state.timedOut ? { ...state, timedOut: true } : state
        default:
            return state
    }
}

// --- the record ---------------------------------------------------------------------

export interface ExpectancyTrialRecord {
    // the first choice; null = missing (never 0)
    rating: number | null
    // first choice − rating onset, whole ms
    rtMs: number | null
    inputMode: ExpectancyInputMode | null
    // choices after the first (fixed kind): ignored, counted
    laterPresses: number
    // presses during fixation/cue and within armMs of the rating onset
    earlyPresses: number
    // the rating ended without a choice
    timedOut: boolean
    // what was shown: always the prepared outcome
    outcome: ExpectancyOutcome | null
    // frame timestamps (performance.now() base)
    onsets: Partial<Record<ExpectancyPhase, number>>
    // durations from successive onsets, the blank closed by the "done" frame (whole ms)
    measured: Partial<Record<ExpectancyPhase, number>>
    // outcome onset − cue onset (35: planned 3,500)
    cueToOutcomeMs: number | null
    // outcome onset − rating onset (42: planned 3,000)
    ratingToOutcomeMs: number | null
    // first onset to the frame after the blank (35 main: planned 4,800)
    totalMs: number | null
    // planned phases off by more than the tolerance (checkPhaseTiming); an
    // untilAnswer rating that ran past its limit by more than it; never an
    // exclusion by itself
    timingFaults: ExpectancyPhase[]
}

function interval(from: number | undefined, to: number | undefined): number | null {
    return typeof from === "number" && typeof to === "number" && Number.isFinite(from) && Number.isFinite(to) ? Math.round(to - from) : null
}

export function expectancyRecord(state: ExpectancyState, plan: readonly ExpectancyPlanStep[]): ExpectancyTrialRecord {
    const specs: Array<PhaseSpec<ExpectancyPhase | "done">> = [...plan.map((step) => ({ id: step.id, durationMs: step.durationMs })), { id: "done", durationMs: null }]
    const onsets: Partial<Record<ExpectancyPhase, number>> = {}
    for (const step of plan) {
        const at = state.onsets[step.id]
        if (typeof at === "number" && Number.isFinite(at)) onsets[step.id] = at
    }
    const measuredAll = measurePhaseDurations(specs, state.onsets)
    const measured: Partial<Record<ExpectancyPhase, number>> = {}
    for (const step of plan) {
        const value = measuredAll[step.id]
        if (typeof value === "number") measured[step.id] = value
    }
    const planned = plan.filter((step) => step.durationMs !== null).map((step) => step.id)
    const outside = new Set<ExpectancyPhase | "done">(checkPhaseTiming(specs, state.onsets, planned, EXPECTANCY_TIMING_TOLERANCE_MS).outOfTolerance)
    const timingFaults: ExpectancyPhase[] = []
    for (const step of plan) {
        if (outside.has(step.id)) {
            timingFaults.push(step.id)
            continue
        }
        const value = measured[step.id]
        if (step.durationMs === null && typeof step.limitMs === "number" && typeof value === "number" && value - step.limitMs > EXPECTANCY_TIMING_TOLERANCE_MS) timingFaults.push(step.id)
    }
    const ratingOnset = state.onsets.rating
    const rtMs = state.rating !== null && typeof state.ratingAt === "number" && typeof ratingOnset === "number" ? Math.max(0, Math.round(state.ratingAt - ratingOnset)) : null
    const outcomeStep = plan.find((step) => step.id === "outcome")
    const first = plan.length > 0 ? state.onsets[plan[0].id] : undefined
    return {
        rating: state.rating,
        rtMs,
        inputMode: state.rating !== null ? state.inputMode : null,
        laterPresses: state.laterPresses,
        earlyPresses: state.earlyPresses,
        timedOut: state.rating === null && (state.timedOut || orderOf(state.phase) > orderOf("rating")),
        outcome: outcomeStep?.outcome ?? null,
        onsets,
        measured,
        cueToOutcomeMs: interval(state.onsets.cue, state.onsets.outcome),
        ratingToOutcomeMs: interval(state.onsets.rating, state.onsets.outcome),
        totalMs: interval(first, state.onsets.done),
        timingFaults
    }
}

// --- input rules of ExpectancyTrial.tsx -----------------------------------------------

export interface ExpectancyKeyLike {
    key: string
    ctrlKey?: boolean
    metaKey?: boolean
    altKey?: boolean
}

const SCALE_MOVE_KEYS: ReadonlySet<string> = new Set(["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"])

// Whether TimedRatingScale's group handler records this keydown itself
// (keyGuard.keyDown; no digit keys): every key without Ctrl/Cmd/Alt except
// the arrows, Home and End, which only move the focus. The trial's window
// listener records the rest, so every keydown reaches the runner's tracker
// once and the first call for Enter/Space in the group stays the scale's.
export function scaleGroupRecordsKey(event: ExpectancyKeyLike): boolean {
    if (event.ctrlKey || event.metaKey || event.altKey) return false
    return !SCALE_MOVE_KEYS.has(event.key)
}

// the phases in which a press counts as early (the scale is not shown yet)
export function isEarlyPhase(phase: ExpectancyPhase | "done" | null): boolean {
    return phase === "fixation" || phase === "cue"
}

// Enter or Space without Ctrl/Cmd/Alt: the keys that would answer on the scale
export function isScaleAnswerKey(event: ExpectancyKeyLike): boolean {
    if (event.ctrlKey || event.metaKey || event.altKey) return false
    return event.key === "Enter" || event.key === " " || event.key === "Spacebar"
}

// a frame time for the data-expectancy-onset-<phase> hooks (one decimal)
export function formatOnset(at: number): string {
    return Number.isFinite(at) ? at.toFixed(1) : ""
}

// --- the star -----------------------------------------------------------------------

// Ten vertices of a five-pointed star in a square of sizePx, centred, the
// first straight up, then clockwise: outer radius 0.46·size, inner 0.4·outer.
export function starPoints(sizePx: number): Array<[number, number]> {
    const size = Number.isFinite(sizePx) && sizePx > 0 ? sizePx : 0
    const centre = size / 2
    const outer = 0.46 * size
    const inner = 0.4 * outer
    const points: Array<[number, number]> = []
    for (let index = 0; index < 10; index++) {
        const angle = -Math.PI / 2 + (index * Math.PI) / 5
        const radius = index % 2 === 0 ? outer : inner
        points.push([centre + radius * Math.cos(angle), centre + radius * Math.sin(angle)])
    }
    return points
}
