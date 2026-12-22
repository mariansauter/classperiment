// Discrimination and generalization (discrimination_generalization,
// v0.18.12): the assignment of the circle with the star, the prepared
// sequence, the run kept in the tab, the records, the per-person summary
// with the encoded trial strings, the helpers of the class view and the
// simulation reconciler. Shared by the runner
// (discrimination_generalization.tsx), the presenter, the rehearsal and the
// unit tests; no React, relative imports only.
//
// The sequence (one seed per run, prepared before the start): the practice
// is two trials with the square, a star first, then none. The learning
// phase is four sections of 8, each with four 40-px and four 130-px
// circles, shuffled with at most three equal sizes in a row, also across
// the sections. The test is four sections of 7, each a new permutation of
// the seven diameters: never the same size twice across a section boundary
// and no strictly rising or falling run of four diameters, also across the
// boundaries (the Gabor precedent; it also catches partly sorted sections).
//
// Scoring. The canonical distance orders the diameters from the person's
// own circle with the star (0) to the other trained circle (6); with the
// large circle as the one with the star the physical order is mirrored, so
// 85 px is always 3. The learning criterion reads the last 8 learning
// trials: at least 3 valid ratings per trained size, the mean after the
// circle with the star at least 70 and after the other one at most 30
// (reached / notReached), else not determinable. The test curve: the mean
// rating per distance from at least 3 of its 4 valid ratings; complete when
// all seven distances have one. The transfer contrast is the mean of the
// distance means 1 and 2 (near new sizes) minus the mean of 4 and 5 (far new
// sizes), in points, for a complete curve; the trained endpoints and the
// middle 3 are not part of it. A missing rating (no choice in the window)
// is missing, never 0.
//
// Runs: a skip before the first learning trial is `skipped`; an end during
// or after the learning phase is `aborted` (abortPhase); a hidden page,
// another window in front or a change of the window, the zoom, the pinch
// zoom, the orientation or the stimulus box during a learning or test trial
// ends the run as `interrupted`. qualityExclude: skipped, repeated, or the
// learning phase not complete (ended or interrupted in it). A run that
// completed the learning phase and was ended or interrupted in the test (or
// before it) keeps qualityExclude false: it counts in the share of reached
// criteria among all completed learning phases, in no curve.

import type { TaskRunContext } from "./runContext"
import { compareStage, describeViewport, STAGE_TOLERANCE, type StageSnapshot } from "./stageGuard"
import { DG_CS_PLUS_SIZES, DG_DIAMETERS, DG_STRUCTURE, DG_THRESHOLDS, DG_TIMING } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, isSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { dgDiameterOf, dgMaterialVersion, isDgMaterialVersion, type DgCsPlusSize } from "./discriminationGeneralizationMaterials"

export type { DgCsPlusSize } from "./discriminationGeneralizationMaterials"

// --- the assignment and the distances -------------------------------------------------------

export function isDgCsPlusSize(value: unknown): value is DgCsPlusSize {
    return value === "small" || value === "large"
}

function pick<T>(items: readonly T[], random: () => number): T {
    return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

// the server's level where it is valid; a runner without an assignment (a
// page from before it) draws it itself
export function dgAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): { csPlusSize: DgCsPlusSize } {
    return { csPlusSize: isDgCsPlusSize(assignment?.csPlusSize) ? assignment.csPlusSize : pick(DG_CS_PLUS_SIZES, random) }
}

const LAST_PHYSICAL = DG_DIAMETERS.length - 1

// the canonical distance of physical index 0 to 6: 0 is the person's own
// circle with the star, 6 the other trained circle (mirrored for a large
// circle with the star; 85 px is always 3)
export function dgDistanceOf(physical: number, csPlusSize: DgCsPlusSize): number {
    return csPlusSize === "small" ? physical : LAST_PHYSICAL - physical
}

// the physical index at a canonical distance
export function dgPhysicalAtDistance(distance: number, csPlusSize: DgCsPlusSize): number {
    return csPlusSize === "small" ? distance : LAST_PHYSICAL - distance
}

export type DgOutcome = "star" | "none"

// the prepared outcome of a learning trial: the star after the person's own
// circle with the star, every time; none after the other one, every time
export function dgTrainingOutcome(physical: number, csPlusSize: DgCsPlusSize): DgOutcome {
    return dgDistanceOf(physical, csPlusSize) === 0 ? "star" : "none"
}

// --- the prepared sequence ------------------------------------------------------------------

// the practice: a star first, then none (the square, never a main circle)
export const DG_PRACTICE_OUTCOMES: readonly DgOutcome[] = ["star", "none"]

// at most three equal sizes in a row (the items are physical indices 0 and 6)
export const DG_TRAINING_CONSTRAINTS: SequenceConstraints<number> = {
    runs: [{ value: (physical) => physical, maxRun: DG_STRUCTURE.MAX_SIZE_RUN }]
}

// a strictly rising or falling run of MONOTONE_RUN diameters would end with the candidate
export function dgEndsMonotoneRun(placed: readonly number[], candidate: number): boolean {
    const window = DG_STRUCTURE.MONOTONE_RUN - 1
    if (placed.length < window) return false
    const run = [...placed.slice(placed.length - window), candidate]
    let rising = true
    let falling = true
    for (let index = 1; index < run.length; index++) {
        if (!(run[index] > run[index - 1])) rising = false
        if (!(run[index] < run[index - 1])) falling = false
    }
    return rising || falling
}

// never the same size twice in a row (within a permutation only across a
// section boundary), no sorted run of four
export const DG_TEST_CONSTRAINTS: SequenceConstraints<number> = {
    noRepeat: [(physical) => physical],
    accept: (placed, candidate) => !dgEndsMonotoneRun(placed, candidate)
}

const TRAINING_SECTION_ITEMS: readonly number[] = [
    ...Array.from({ length: DG_STRUCTURE.PER_SIZE_PER_SECTION }, () => 0),
    ...Array.from({ length: DG_STRUCTURE.PER_SIZE_PER_SECTION }, () => LAST_PHYSICAL)
]
const TEST_SECTION_ITEMS: readonly number[] = DG_DIAMETERS.map((_, index) => index)

function buildSections(items: readonly number[], count: number, constraints: SequenceConstraints<number>, random: () => number): number[][] {
    // forward draws practically always succeed; the whole set is drawn anew
    // in the rare case that a section breaks a rule at a boundary
    let sections: number[][] = []
    for (let attempt = 0; attempt < 50; attempt++) {
        sections = []
        for (let index = 0; index < count; index++) {
            sections.push(arrangeSequence(items, constraints, random, { prefix: sections.flat() }))
        }
        if (satisfiesConstraints(sections.flat(), constraints)) break
    }
    return sections
}

// the four learning sections of 8 (physical indices 0 and 6)
export function buildDgTraining(random: () => number = Math.random): number[][] {
    return buildSections(TRAINING_SECTION_ITEMS, DG_STRUCTURE.TRAINING_SECTIONS, DG_TRAINING_CONSTRAINTS, random)
}

// the four test sections of 7 (each a permutation of 0 to 6)
export function buildDgTest(random: () => number = Math.random): number[][] {
    return buildSections(TEST_SECTION_ITEMS, DG_STRUCTURE.TEST_SECTIONS, DG_TEST_CONSTRAINTS, random)
}

export interface DgPreparedRun {
    practice: DgOutcome[]
    training: number[][]
    test: number[][]
}

// the whole run from one seed: the same seed gives the same run on every device
export function buildDgRun(seed: number): DgPreparedRun {
    const random = seededRandom(seed)
    const training = buildDgTraining(random)
    const test = buildDgTest(random)
    return { practice: [...DG_PRACTICE_OUTCOMES], training, test }
}

// --- the run kept in the tab ------------------------------------------------------------------

// The seed of a run and whether its learning phase began, kept in the tab's
// sessionStorage (the weather task's pattern, copied): a reload keeps the
// prepared sequence, and a new start after the first learning trial is a
// restart (a repeat). In a session the key is the scope of the repeat
// marker (the session, its run and the rehearsal lane); /try keys it by the
// page. In a session the seed stays after the end of the run as well.
export const DG_RUN_STORAGE_PREFIX = "classperiment.dg-run:"

export function dgRunStorageKey(context: TaskRunContext | null | undefined, path: string): string {
    if (context?.kind === "session" && context.sessionCode) {
        return `${DG_RUN_STORAGE_PREFIX}session:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
    }
    return `${DG_RUN_STORAGE_PREFIX}path:${path}`
}

export interface DgStoredRun {
    seed: number
    // the learning phase began: a new start of the runner is a restart
    started: boolean
}

export function parseDgStoredRun(raw: string | null | undefined): DgStoredRun | null {
    if (!raw) return null
    try {
        const parsed = JSON.parse(raw) as Partial<DgStoredRun> | null
        return parsed && isSeed(parsed.seed) ? { seed: parsed.seed, started: parsed.started === true } : null
    } catch {
        return null
    }
}

// the tab's storage as far as the run needs it (sessionStorage; the tests pass their own)
export type DgRunStore = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">

export function dgWriteRun(store: DgRunStore | null, key: string, run: DgStoredRun): void {
    try {
        store?.setItem(key, JSON.stringify(run))
    } catch {
        // blocked or full: the seed lives in memory only (a reload draws again)
    }
}

export function dgClearRun(store: DgRunStore | null, key: string): void {
    try {
        store?.removeItem(key)
    } catch {
        // blocked: nothing stored
    }
}

// the run a runner starts with: the seed stored under this run's key (a
// reload keeps it; a restart when its learning phase had begun), else a new
// seed, stored, while the entries of other runs in the tab go
export function dgLoadRun(store: DgRunStore | null, key: string, draw: () => number = drawSeed): { seed: number; reloadRestart: boolean } {
    let stored: DgStoredRun | null = null
    try {
        stored = parseDgStoredRun(store?.getItem(key))
    } catch {
        stored = null
    }
    if (stored) return { seed: stored.seed, reloadRestart: stored.started }
    const seed = draw()
    try {
        for (let index = (store?.length ?? 0) - 1; index >= 0; index--) {
            const name = store?.key(index)
            if (name && name !== key && name.startsWith(DG_RUN_STORAGE_PREFIX)) store?.removeItem(name)
        }
    } catch {
        // blocked: nothing to tidy
    }
    dgWriteRun(store, key, { seed, started: false })
    return { seed, reloadRestart: false }
}

// a repeat (prior learning experience): the session run's marker on the
// device, or a restart after a reload in a session; /try has no class and no flag
export function dgIsRepeat(context: TaskRunContext | null | undefined, markerSet: boolean, reloadRestart: boolean): boolean {
    if (context?.kind !== "session") return false
    return markerSet || reloadRestart
}

// --- records --------------------------------------------------------------------------------

export type DgPhase = "practice" | "training" | "test"
// a rating, no choice in the window, or the trial on screen when the run
// was interrupted (technically invalid, never shown again)
export type DgResult = "answer" | "missing" | "technical"
// what ended a run: a hidden page, another window in front, a change of the
// window width, the browser zoom, the pinch zoom, the orientation or the
// stimulus box (the stage guard)
export type DgInterruptReason = "hidden" | "blur" | "width" | "zoom" | "pinch" | "orientation" | "stage"
// where a run was ended with "Skip task"
export type DgRunPhase = "start" | "practice" | "learnIntro" | "training" | "transition" | "test"
export type DgCriterionStatus = "reached" | "notReached" | "undeterminable"
export type DgInputMode = "pointer" | "key"

// a switch to another tab or app blurs the window just before the page is
// hidden: a hidden page within this time of an interruption by "blur" makes
// its cause "hidden" (the weather task's rule)
export const DG_BLUR_TO_HIDDEN_MS = 1000
export function dgCauseAfterHidden(reason: DgInterruptReason, msSinceInterruption: number): DgInterruptReason {
    return reason === "blur" && msSinceInterruption >= 0 && msSinceInterruption <= DG_BLUR_TO_HIDDEN_MS ? "hidden" : reason
}

export interface DgTrialRecord {
    kind: "trial"
    phase: DgPhase
    isPractice: boolean
    // 1-based within its phase
    position: number
    // the section (1 to 4); 0 in the practice
    section: number
    // the physical index 0 to 6 (40 to 130 px); null for the practice square
    physical: number | null
    diameterPx: number | null
    distance: number | null
    // the prepared outcome (practice and learning phase); null in the test
    outcome: DgOutcome | null
    result: DgResult
    // 0 to 100, the first choice; null when missing or technical
    rating: number | null
    // from the scale's onset (whole ms)
    rtMs: number | null
    inputMode: DgInputMode | null
    // choices after the first (learning phase): ignored, counted
    laterPresses: number
    // presses before the scale or within 150 ms of its onset: ignored, counted
    earlyPresses: number
    // the measured phase durations (ms) and the planned phases off by more
    // than 50 ms (the device's technical data; the summary keeps the maxima)
    measured: Partial<Record<string, number>> | null
    timingFaults: string[]
    // the largest deviation of a planned phase from its plan (ms)
    deviationMs: number | null
    technicalReason: DgInterruptReason | null
}

export interface DgEndRecord {
    kind: "end"
    materialVersion: string
    uiLanguage: string | null
    csPlusSize: DgCsPlusSize
    seed: number
    // the prepared sequence, so trials never shown are recorded too
    training: number[][]
    test: number[][]
    // ended with "Skip task" before the first learning trial
    skipped: boolean
    // ended with "Skip task" during or after the learning phase
    aborted: boolean
    abortPhase: DgRunPhase | null
    // ended at an interruption during a learning or test trial (or at the
    // test's start when the zoom had changed since the learning phase)
    interrupted: boolean
    interruptPhase: "training" | "test" | null
    interruptReason: DgInterruptReason | null
    // the trial on screen (1-based within its phase); 0 = at the test's start
    interruptTrial: number | null
    repeat: boolean
    reloadRestart: boolean
    // from the first learning trial to the end of the run
    durationSec: number | null
    // the window at the start of the learning phase ("1280x720@1.25")
    viewport: string | null
}

export type DgRecord = DgTrialRecord | DgEndRecord

export function isDgTrial(record: DgRecord): record is DgTrialRecord {
    return record.kind === "trial"
}

export function isDgEnd(record: DgRecord): record is DgEndRecord {
    return record.kind === "end"
}

// the planned phases of a trial, for the deviation of each measured phase
const TRAINING_PLAN: Readonly<Record<string, number>> = {
    fixation: DG_TIMING.FIXATION_MS,
    cue: DG_TIMING.CUE_ALONE_MS,
    rating: DG_TIMING.TRAINING_RATING_MS,
    outcome: DG_TIMING.OUTCOME_MS,
    blank: DG_TIMING.BLANK_MS
}
const TEST_PLAN: Readonly<Record<string, number>> = {
    fixation: DG_TIMING.FIXATION_MS,
    cue: DG_TIMING.CUE_ALONE_MS,
    blank: DG_TIMING.BLANK_MS
}

// The largest deviation of a measured phase from its plan (whole ms): the
// fixed phases against their durations; the test's open rating only when it
// ran past its 4-s limit. Null without measurements.
export function dgTrialDeviationMs(phase: DgPhase, measured: Partial<Record<string, number>> | null | undefined): number | null {
    if (!measured) return null
    const plan = phase === "test" ? TEST_PLAN : TRAINING_PLAN
    let largest: number | null = null
    for (const [name, planned] of Object.entries(plan)) {
        const value = measured[name]
        if (typeof value !== "number" || !Number.isFinite(value)) continue
        largest = Math.max(largest ?? 0, Math.abs(value - planned))
    }
    if (phase === "test" && typeof measured.rating === "number" && Number.isFinite(measured.rating)) {
        largest = Math.max(largest ?? 0, Math.max(0, measured.rating - DG_TIMING.TEST_LIMIT_MS))
    }
    return largest === null ? null : Math.round(largest)
}

// --- the window ------------------------------------------------------------------------------

// the window at the start of the learning phase for the summary
// ("1280x720@1.25": CSS px and the device pixel ratio)
export function dgViewportLabel(snapshot: Pick<StageSnapshot, "width" | "height" | "devicePixelRatio">): string {
    return `${describeViewport(snapshot)}@${Number(snapshot.devicePixelRatio.toFixed(2))}`
}

// The circles' size in CSS px is fixed; on screen it follows the browser
// zoom and the pinch zoom. Between the learning phase and the test only
// these two count (a changed width or orientation does not change a size).
export function dgZoomChange(start: Pick<StageSnapshot, "devicePixelRatio" | "scale">, now: Pick<StageSnapshot, "devicePixelRatio" | "scale">): "zoom" | "pinch" | null {
    if (Math.abs(now.devicePixelRatio - start.devicePixelRatio) > STAGE_TOLERANCE.devicePixelRatio) return "zoom"
    if (Math.abs(now.scale - start.scale) > STAGE_TOLERANCE.scale) return "pinch"
    return null
}

// While the end dialog is open between two trials the stage guard is off:
// before the next trial the window must still be the one of the phase (the
// zoom, the pinch zoom, the orientation and the width; the stage's own
// position is not compared, the dialog may have added a scroll bar)
export function dgWindowChange(start: StageSnapshot, now: StageSnapshot): "zoom" | "pinch" | "orientation" | "width" | null {
    const change = compareStage({ ...start, stage: undefined }, { ...now, stage: undefined })
    return change === "stage" ? null : change
}

// --- the trial strings (CSV) ------------------------------------------------------------------

// A learning trial: the physical index (0 = 40 px … 6 = 130 px), the
// canonical distance (0 = the own circle with the star, 6 the other), the
// prepared outcome (s star, n none), then the rating: one character for 0 to
// 100 % (0 … 9 = 0 … 90 %, A = 100 %) followed by the time from the scale's
// onset in ms and, after a "+", the number of ignored further presses
// (at most 9) ("06n81234+2"); - no choice within the 3 s, x technically
// invalid (the trial on screen at an interruption), . not shown (the run
// ended before it). A test question: the physical index, the distance and
// the rating as above, without an outcome and without further presses
// ("42A1520", "22-"). A practice trial: q (the square), the outcome and
// the rating ("qs81234"). Trials are separated by |; the section and the
// place are the position in the string (8 per section in the learning
// phase, 7 in the test).
const RATING_CHARS = "0123456789A"

export function dgRatingChar(rating: number): string {
    const index = Math.max(0, Math.min(10, Math.round(rating / 10)))
    return RATING_CHARS[index]
}

function ratingPart(trial: Pick<DgTrialRecord, "result" | "rating" | "rtMs"> | null, laterPresses: number | null): string {
    if (!trial) return "."
    if (trial.result === "technical") return "x"
    if (trial.result === "missing" || trial.rating === null) return "-"
    const rt = typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs) ? String(Math.max(0, Math.min(9999, Math.round(trial.rtMs)))) : "0"
    const later = laterPresses !== null && laterPresses > 0 ? `+${Math.min(9, laterPresses)}` : ""
    return `${dgRatingChar(trial.rating)}${rt}${later}`
}

export function encodeDgTrainingTrial(physical: number, csPlusSize: DgCsPlusSize, trial: Pick<DgTrialRecord, "result" | "rating" | "rtMs" | "laterPresses"> | null): string {
    const outcome = dgTrainingOutcome(physical, csPlusSize) === "star" ? "s" : "n"
    return `${physical}${dgDistanceOf(physical, csPlusSize)}${outcome}${ratingPart(trial, trial ? trial.laterPresses : null)}`
}

export function encodeDgTestTrial(physical: number, csPlusSize: DgCsPlusSize, trial: Pick<DgTrialRecord, "result" | "rating" | "rtMs"> | null): string {
    return `${physical}${dgDistanceOf(physical, csPlusSize)}${ratingPart(trial, null)}`
}

export function encodeDgPracticeTrial(trial: Pick<DgTrialRecord, "outcome" | "result" | "rating" | "rtMs" | "laterPresses">): string {
    return `q${trial.outcome === "star" ? "s" : "n"}${ratingPart(trial, trial.laterPresses)}`
}

export type DgDecodedState = "answer" | "missing" | "technical" | "notShown"

export interface DgDecodedTrial {
    // the physical index and the distance; null for the practice square
    physical: number | null
    distance: number | null
    // learning and practice trials only
    outcome: DgOutcome | null
    state: DgDecodedState
    rating: number | null
    rtMs: number | null
    laterPresses: number
}

const TRIAL_PATTERN = /^(?:([0-6])([0-6])|(q))([sn])?(?:([0-9A])(\d{1,4})(?:\+(\d))?|([-x.]))$/

function stateOf(mark: string | undefined): DgDecodedState {
    return mark === "-" ? "missing" : mark === "x" ? "technical" : "notShown"
}

// a trial string of the summary back into its trials (the guide documents
// the format); unreadable entries are left out
export function decodeDgTrials(value: unknown): DgDecodedTrial[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): DgDecodedTrial[] => {
        const match = TRIAL_PATTERN.exec(part)
        if (!match) return []
        const answered = match[5] !== undefined
        return [{
            physical: match[1] !== undefined ? Number(match[1]) : null,
            distance: match[2] !== undefined ? Number(match[2]) : null,
            outcome: match[4] === "s" ? "star" : match[4] === "n" ? "none" : null,
            state: answered ? "answer" : stateOf(match[8]),
            rating: answered ? RATING_CHARS.indexOf(match[5]) * 10 : null,
            rtMs: answered ? Number(match[6]) : null,
            laterPresses: match[7] !== undefined ? Number(match[7]) : 0
        }]
    })
}

// --- the summary -------------------------------------------------------------------------------

export interface DgSummary {
    materialVersion: string
    uiLanguage: string | null
    // the circle the star followed (the assignment; the CSV's
    // assigned_csPlusSize carries the same)
    csPlusSize: DgCsPlusSize | null
    // the seed of the prepared sequence
    seed: number | null
    skipped: boolean
    aborted: boolean
    abortPhase: DgRunPhase | null
    interrupted: boolean
    // the result page's held line for an interrupted run (TASK_HELD_INTERRUPTED_KEYS)
    studyInterrupted: boolean
    interruptPhase: "training" | "test" | null
    interruptReason: DgInterruptReason | null
    interruptTrial: number | null
    repeat: boolean
    reloadRestart: boolean
    // all 32 learning trials shown, none technically invalid
    trainingComplete: boolean
    // and all 28 test questions shown, not ended, not interrupted
    testComplete: boolean
    complete: boolean
    // the learning criterion: the mean expectation after the circle with the
    // star and after the other one in the last 8 learning trials (null below
    // 3 valid ratings), their valid counts ("4|4") and the status
    lateCsPlusMean: number | null
    lateCsMinusMean: number | null
    lateValid: string
    criterionStatus: DgCriterionStatus | null
    // the test curve: the mean rating per canonical distance (null below 3
    // valid ratings of 4, or without a complete test)
    d0: number | null
    d1: number | null
    d2: number | null
    d3: number | null
    d4: number | null
    d5: number | null
    d6: number | null
    // the valid test ratings per distance 0 to 6 ("4|4|3|4|4|4|4")
    validByDistance: string
    curveComplete: boolean
    // the means of the distance means 1, 2 and 4, 5 and their difference (points)
    nearMean: number | null
    farMean: number | null
    transferContrast: number | null
    // no choice within the window (learning phase; test)
    missingTraining: number
    missingTest: number
    // ignored further presses in the learning phase, ignored early presses
    laterPresses: number
    earlyPresses: number
    // the median time of the test ratings (ms; not a class figure)
    medianTestRtMs: number | null
    durationSec: number | null
    viewport: string | null
    // the largest deviation of a timed phase from its plan, and the trials
    // with a phase off by more than 50 ms (recorded, never an exclusion)
    maxTimingDevMs: number | null
    timingFaults: number
    // read by the server (qualityExclusion.ts): skipped, repeated runs and
    // runs without a complete learning phase stay out of every class figure
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
    trialsPractice: string | null
    trialsTraining: string | null
    trialsTest: string | null
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

function meanOf(values: readonly number[]): number | null {
    return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

const byPosition = (a: DgTrialRecord, b: DgTrialRecord) => a.position - b.position

// the learning criterion from the last 8 learning trials
export function dgCriterion(late: ReadonlyArray<Pick<DgTrialRecord, "outcome" | "result" | "rating">>): { plusMean: number | null; minusMean: number | null; plusValid: number; minusValid: number; status: DgCriterionStatus } {
    const valid = (outcome: DgOutcome) => late.filter((trial) => trial.outcome === outcome && trial.result === "answer" && typeof trial.rating === "number").map((trial) => trial.rating as number)
    const plus = valid("star")
    const minus = valid("none")
    const plusMean = plus.length >= DG_THRESHOLDS.MIN_LATE_VALID ? meanOf(plus) : null
    const minusMean = minus.length >= DG_THRESHOLDS.MIN_LATE_VALID ? meanOf(minus) : null
    const status: DgCriterionStatus = plusMean === null || minusMean === null
        ? "undeterminable"
        : plusMean >= DG_THRESHOLDS.CS_PLUS_MIN && minusMean <= DG_THRESHOLDS.CS_MINUS_MAX ? "reached" : "notReached"
    return { plusMean, minusMean, plusValid: plus.length, minusValid: minus.length, status }
}

// the near-minus-far contrast of a curve (distance means 0 to 6): the mean
// of 1 and 2 minus the mean of 4 and 5, equal weight per distance
export function dgTransferContrast(curve: ReadonlyArray<number | null>): { near: number | null; far: number | null; contrast: number | null } {
    const pair = (a: number | null | undefined, b: number | null | undefined) => (typeof a === "number" && typeof b === "number" ? (a + b) / 2 : null)
    const near = pair(curve[1], curve[2])
    const far = pair(curve[4], curve[5])
    return { near, far, contrast: near !== null && far !== null ? near - far : null }
}

export function computeDiscriminationGeneralizationSummary(records: readonly DgRecord[]): DgSummary {
    const end = records.find(isDgEnd) ?? null
    const trials = records.filter(isDgTrial)
    const practice = trials.filter((trial) => trial.phase === "practice").sort(byPosition)
    const training = trials.filter((trial) => trial.phase === "training").sort(byPosition)
    const test = trials.filter((trial) => trial.phase === "test").sort(byPosition)
    const skipped = end?.skipped === true
    const aborted = end?.aborted === true
    const interrupted = end?.interrupted === true
    const repeat = end?.repeat === true
    const csPlusSize = end && isDgCsPlusSize(end.csPlusSize) ? end.csPlusSize : null

    const trainingComplete = !skipped && training.length === DG_STRUCTURE.TRAINING_TRIALS && training.every((trial) => trial.result !== "technical")
    const testComplete = trainingComplete && !aborted && !interrupted && test.length === DG_STRUCTURE.TEST_TRIALS && test.every((trial) => trial.result !== "technical")

    // the learning criterion: only for a complete learning phase
    const criterion = trainingComplete ? dgCriterion(training.slice(-DG_STRUCTURE.LATE_TRIALS)) : null

    // the test curve: only for a complete test
    const byDistance: number[][] = Array.from({ length: DG_STRUCTURE.DISTANCES }, () => [])
    for (const trial of test) {
        if (trial.result === "answer" && typeof trial.rating === "number" && typeof trial.distance === "number" && trial.distance >= 0 && trial.distance < DG_STRUCTURE.DISTANCES) {
            byDistance[trial.distance].push(trial.rating)
        }
    }
    const curve = byDistance.map((values) => (testComplete && values.length >= DG_THRESHOLDS.MIN_VALID_PER_DISTANCE ? meanOf(values) : null))
    const curveComplete = testComplete && curve.every((value) => value !== null)
    const transfer = testComplete ? dgTransferContrast(curve) : { near: null, far: null, contrast: null }

    const timed = [...training, ...test]
    const deviations = timed.map((trial) => trial.deviationMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const testRts = test.filter((trial) => trial.result === "answer" && typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs)).map((trial) => trial.rtMs as number)

    // the strings: every prepared trial, shown or not
    const preparedTraining = end && Array.isArray(end.training) ? end.training.flat() : []
    const preparedTest = end && Array.isArray(end.test) ? end.test.flat() : []
    const trainingString = csPlusSize && preparedTraining.length > 0
        ? preparedTraining.map((physical, index) => encodeDgTrainingTrial(physical, csPlusSize, training.find((trial) => trial.position === index + 1) ?? null)).join("|")
        : null
    const testString = csPlusSize && preparedTest.length > 0
        ? preparedTest.map((physical, index) => encodeDgTestTrial(physical, csPlusSize, test.find((trial) => trial.position === index + 1) ?? null)).join("|")
        : null

    return {
        materialVersion: end && isDgMaterialVersion(end.materialVersion) ? end.materialVersion : dgMaterialVersion(end?.uiLanguage),
        uiLanguage: end?.uiLanguage ?? null,
        csPlusSize,
        seed: end && isSeed(end.seed) ? end.seed : null,
        skipped,
        aborted,
        abortPhase: skipped || aborted ? end?.abortPhase ?? null : null,
        interrupted,
        studyInterrupted: interrupted,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        interruptTrial: interrupted ? end?.interruptTrial ?? null : null,
        repeat,
        reloadRestart: end?.reloadRestart === true,
        trainingComplete,
        testComplete,
        complete: testComplete,
        lateCsPlusMean: round(criterion?.plusMean ?? null, 2),
        lateCsMinusMean: round(criterion?.minusMean ?? null, 2),
        lateValid: criterion ? `${criterion.plusValid}|${criterion.minusValid}` : "",
        criterionStatus: criterion?.status ?? null,
        d0: round(curve[0], 2),
        d1: round(curve[1], 2),
        d2: round(curve[2], 2),
        d3: round(curve[3], 2),
        d4: round(curve[4], 2),
        d5: round(curve[5], 2),
        d6: round(curve[6], 2),
        validByDistance: test.length > 0 ? byDistance.map((values) => values.length).join("|") : "",
        curveComplete,
        nearMean: round(transfer.near, 2),
        farMean: round(transfer.far, 2),
        transferContrast: curveComplete ? round(transfer.contrast, 2) : null,
        missingTraining: training.filter((trial) => trial.result === "missing").length,
        missingTest: test.filter((trial) => trial.result === "missing").length,
        laterPresses: training.reduce((sum, trial) => sum + (trial.laterPresses ?? 0), 0),
        earlyPresses: timed.reduce((sum, trial) => sum + (trial.earlyPresses ?? 0), 0),
        medianTestRtMs: round(medianOrNull(testRts), 0),
        durationSec: typeof end?.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.round(end.durationSec) : null,
        viewport: typeof end?.viewport === "string" && end.viewport.length > 0 ? end.viewport.slice(0, 40) : null,
        maxTimingDevMs: deviations.length > 0 ? Math.max(...deviations) : null,
        timingFaults: timed.filter((trial) => Array.isArray(trial.timingFaults) && trial.timingFaults.length > 0).length,
        qualityExclude: skipped || repeat || !trainingComplete,
        suspectCount: 0,
        timeoutRate: 0,
        trialsPractice: practice.length > 0 ? practice.map(encodeDgPracticeTrial).join("|") : null,
        trialsTraining: trainingString,
        trialsTest: testString
    }
}

// the personal result's contingency sentence: what the run showed ("For
// you ... 16 of 16 times") only after a complete learning phase; a skipped
// run or one ended or interrupted in the learning phase gets the planned
// design instead, since it saw none or only some of those trials
export function dgContingencyWording(summary: { csPlusSize?: unknown; trainingComplete?: unknown }): "shown" | "planned" | null {
    if (summary.csPlusSize !== "small" && summary.csPlusSize !== "large") return null
    return summary.trainingComplete === true ? "shown" : "planned"
}

// --- the class view ---------------------------------------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a completed learning phase in the class results (the denominator of the
// criterion share): all 32 learning trials, not skipped, not repeated
export function dgCompletedLearning(summary: Record<string, unknown>): boolean {
    return summary.trainingComplete === true && summary.qualityExclude !== true
}

// a person of the main curve: the criterion reached and a complete test curve
export function dgLearnerCurve(summary: Record<string, unknown>): boolean {
    return summary.criterionStatus === "reached" && summary.curveComplete === true && summary.qualityExclude !== true
}

// a person of the separate curve: the criterion not reached or not
// determinable, with a complete test curve
export function dgNonLearnerCurve(summary: Record<string, unknown>): boolean {
    return (summary.criterionStatus === "notReached" || summary.criterionStatus === "undeterminable") && summary.curveComplete === true && summary.qualityExclude !== true
}

// a completed learning phase whose criterion was not reached or not determinable
export function dgNonLearner(summary: Record<string, unknown>): boolean {
    return dgCompletedLearning(summary) && (summary.criterionStatus === "notReached" || summary.criterionStatus === "undeterminable")
}

// the person's mean at a canonical distance (0 to 6)
export function dgDistanceValue(summary: Record<string, unknown>, distance: number): number | null {
    const value = summary[`d${distance}`]
    return isFiniteNumber(value) ? value : null
}

// the person's mean at a physical size (0 = 40 px … 6 = 130 px), through
// their own circle with the star
export function dgPhysicalValue(summary: Record<string, unknown>, physical: number): number | null {
    if (!isDgCsPlusSize(summary.csPlusSize)) return null
    return dgDistanceValue(summary, dgDistanceOf(physical, summary.csPlusSize))
}

// the learning course: the mean expectation after the circle with the star
// (plus) and after the other one (minus) per section of 8, from at least 3
// valid ratings of the section's 4 (the criterion's rule), from the
// learning string
export function dgSectionMeans(summary: Record<string, unknown>): { plus: Array<number | null>; minus: Array<number | null> } {
    const trials = decodeDgTrials(summary.trialsTraining)
    const plus: Array<number | null> = []
    const minus: Array<number | null> = []
    for (let section = 0; section < DG_STRUCTURE.TRAINING_SECTIONS; section++) {
        const part = trials.slice(section * DG_STRUCTURE.SECTION_TRIALS, (section + 1) * DG_STRUCTURE.SECTION_TRIALS)
        const meanFor = (outcome: DgOutcome) => {
            const values = part.filter((trial) => trial.outcome === outcome && trial.state === "answer" && trial.rating !== null).map((trial) => trial.rating as number)
            return values.length >= DG_THRESHOLDS.MIN_LATE_VALID ? round(meanOf(values), 2) : null
        }
        plus.push(part.length === DG_STRUCTURE.SECTION_TRIALS ? meanFor("star") : null)
        minus.push(part.length === DG_STRUCTURE.SECTION_TRIALS ? meanFor("none") : null)
    }
    return { plus, minus }
}

// the persons of the main curve per circle with the star (the direction sentence)
export function dgDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { small: number; large: number } {
    let small = 0
    let large = 0
    for (const summary of summaries) {
        if (!dgLearnerCurve(summary)) continue
        if (summary.csPlusSize === "small") small++
        else if (summary.csPlusSize === "large") large++
    }
    return { small, large }
}

// --- rehearsal ------------------------------------------------------------------------------

export type DgGradientShape = "similarity" | "linear" | "step"

export interface DgSimulationProfile {
    // learns the two trained sizes (else ratings stay near the middle)
    learner: boolean
    // the chance of no choice within a window
    missing: number
    // the shape of the test expectations over the distances
    shape: DgGradientShape
    // how sharply the expectation falls with the distance (similarity)
    sharpness: number
    // the noise of a single rating (points)
    noise: number
    // the typical times (ms)
    trainingRtMs: number
    testRtMs: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

function toScale(value: number): number {
    return Math.max(0, Math.min(100, Math.round(value / 10) * 10))
}

// the expectation of a profile at a distance (0 to 6)
export function dgProfileExpectation(profile: Pick<DgSimulationProfile, "learner" | "shape" | "sharpness">, distance: number): number {
    if (!profile.learner) return 50
    const x = distance / LAST_PHYSICAL
    if (profile.shape === "step") return distance < 3 ? 92 : distance === 3 ? 50 : 8
    if (profile.shape === "linear") return 95 - 90 * x
    return 4 + 92 * Math.pow(1 - x, profile.sharpness)
}

function simulatedRt(random: () => number, typical: number, limit: number): number {
    return Math.max(DG_TIMING.RATING_ARM_MS + 40, Math.min(limit - 60, Math.round(typical * Math.exp(0.3 * gaussian(random)))))
}

// a complete simulated run (practice, 32 learning trials, 28 test
// questions) of one person, as the runner records it
export function simulateDgRecords(random: () => number, profile: DgSimulationProfile, options: { csPlusSize: DgCsPlusSize; uiLanguage?: string; seed?: number }): DgRecord[] {
    const seed = options.seed !== undefined && isSeed(options.seed) ? options.seed : drawSeed(random)
    const run = buildDgRun(seed)
    const csPlusSize = options.csPlusSize
    const records: DgRecord[] = []
    const base = { laterPresses: 0, earlyPresses: 0, measured: null, timingFaults: [] as string[], deviationMs: 4, technicalReason: null }
    run.practice.forEach((outcome, index) => {
        records.push({ kind: "trial", phase: "practice", isPractice: true, position: index + 1, section: 0, physical: null, diameterPx: null, distance: null, outcome, result: "answer", rating: 50, rtMs: simulatedRt(random, profile.trainingRtMs, DG_TIMING.TRAINING_RATING_MS), inputMode: "pointer", ...base })
    })
    run.training.flat().forEach((physical, index) => {
        const section = Math.floor(index / DG_STRUCTURE.SECTION_TRIALS)
        const outcome = dgTrainingOutcome(physical, csPlusSize)
        const trial = { kind: "trial" as const, phase: "training" as const, isPractice: false, position: index + 1, section: section + 1, physical, diameterPx: dgDiameterOf(physical), distance: dgDistanceOf(physical, csPlusSize), outcome, inputMode: "pointer" as const, ...base }
        if (random() < profile.missing) {
            records.push({ ...trial, result: "missing", rating: null, rtMs: null, inputMode: null })
            return
        }
        // the first trials of a size are guesses; learners settle within the first section
        const seen = index < 2 ? 0.5 : Math.min(1, 0.35 + section * 0.25 + index * 0.02)
        const target = profile.learner ? (outcome === "star" ? 95 : 3) : 50
        const value = toScale(50 + (target - 50) * seen + profile.noise * gaussian(random))
        records.push({ ...trial, result: "answer", rating: value, rtMs: simulatedRt(random, profile.trainingRtMs, DG_TIMING.TRAINING_RATING_MS) })
    })
    run.test.flat().forEach((physical, index) => {
        const distance = dgDistanceOf(physical, csPlusSize)
        const trial = { kind: "trial" as const, phase: "test" as const, isPractice: false, position: index + 1, section: Math.floor(index / DG_DIAMETERS.length) + 1, physical, diameterPx: dgDiameterOf(physical), distance, outcome: null, inputMode: "pointer" as const, ...base }
        if (random() < profile.missing) {
            records.push({ ...trial, result: "missing", rating: null, rtMs: null, inputMode: null })
            return
        }
        const value = toScale(dgProfileExpectation(profile, distance) + profile.noise * gaussian(random))
        records.push({ ...trial, result: "answer", rating: value, rtMs: simulatedRt(random, profile.testRtMs, DG_TIMING.TEST_LIMIT_MS) })
    })
    const uiLanguage = options.uiLanguage ?? "en"
    records.push({
        kind: "end",
        materialVersion: dgMaterialVersion(uiLanguage),
        uiLanguage,
        csPlusSize,
        seed,
        training: run.training,
        test: run.test,
        skipped: false,
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptPhase: null,
        interruptReason: null,
        interruptTrial: null,
        repeat: false,
        reloadRestart: false,
        durationSec: 250 + Math.round(random() * 60),
        viewport: null
    })
    return records
}

// a plausible person: most learn the two trained sizes (deterministic
// contingencies), now and then one does not or misses many ratings; the
// learners' test expectations fall with the distance in one of three
// shapes (similarity with its own sharpness, a straight line, a rule-like
// step), with noise
export function drawDgSimulationProfile(random: () => number): DgSimulationProfile {
    const roll = random()
    const shapeRoll = random()
    return {
        learner: roll >= 0.08,
        missing: roll < 0.03 ? 0.4 : 0.01 + 0.02 * random(),
        shape: shapeRoll < 0.6 ? "similarity" : shapeRoll < 0.85 ? "linear" : "step",
        sharpness: 0.6 + 1.4 * random(),
        noise: 6 + 10 * random(),
        trainingRtMs: 900 + 600 * random(),
        testRtMs: 1200 + 900 * random()
    }
}

// "Simulate class": every synthetic student is a fresh complete run of the
// circle the session assigned (applyAssignmentToSummary has set the
// summary's csPlusSize), scored by the task's own summary, so the curve,
// the criterion and the trial strings agree. The seed's language is kept.
export function reconcileSimulatedDiscriminationGeneralizationSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    const { csPlusSize } = dgAssignmentFrom({ csPlusSize: variant.csPlusSize }, random)
    const records = simulateDgRecords(random, drawDgSimulationProfile(random), { csPlusSize, uiLanguage, seed: drawSeed(random) })
    return { ...computeDiscriminationGeneralizationSummary(records) }
}
