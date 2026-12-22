// Classical conditioning: differential expectancy learning
// (classical_expectancy, v0.18.5): the assignment of the CS+ shape, the
// prepared sequence, the records, the per-person summary with the encoded
// trial strings, the helpers of the class view and the simulation
// reconciler. Shared by the runner (classical_expectancy.tsx), the presenter,
// the rehearsal and the unit tests; no React.
//
// The sequence: per section of 8 trials the specification's entries (in the
// acquisition, sections 1-4: the CS+ four times, three of them with a star,
// the CS- four times, one of them with a star; in sections 5-6 each shape
// four times without a star), shuffled with at most three trials of the same
// shape in a row, also across the section borders. Over the run: per shape
// 16 acquisition trials with exactly 12 (CS+) or 4 (CS-) stars, then 8 each
// with none. The practice is fixed (the grey square, a star, then none); the
// order of the two initial estimates is drawn from the seed. Everything is
// fixed from one seed before the start; a rating never changes an outcome or
// its time.
//
// Per person (main trials only; a missing rating is never 0): a section
// value per shape = the mean of its valid ratings in that section (at least
// 3 of 4); the late acquisition per shape = the mean of its valid ratings in
// trials 17-32 (at least 6 of 8); lateDiff = CS+ minus CS- there, in points;
// the decrease per shape = its late mean minus its section-6 value (positive
// when the expectation falls). A complete run (all 48 shown, not ended, not
// interrupted) with both late means enters the late view (lateEvaluable),
// one with all twelve section values the curve (curveEvaluable). Aborted,
// interrupted and repeated runs carry qualityExclude: out of every class
// figure, counted apart. Nobody is excluded for flat, low or reversed
// ratings.

import { ceMaterialVersion, isCeShape, type CeAnyShape, type CeShape } from "./classicalExpectancyMaterials"
import type { TaskRunContext } from "./runContext"
import { CE_SHAPES, CE_STRUCTURE, CE_THRESHOLDS, CE_TIMING } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, isSeed, seededRandom, type SequenceConstraints } from "./taskSequence"

export type { CeShape } from "./classicalExpectancyMaterials"
// CS+ (the shape that announces the star more often) or CS-
export type CeRole = "plus" | "minus"
export type CeOutcome = "star" | "none"
export type CeStage = "practice" | "baseline" | "main"

// --- the assignment ----------------------------------------------------------------

export interface CeAssignment {
    csPlusShape: CeShape
}

// the server's level where it is valid; a runner without an assignment (/try,
// a page from before it) draws it itself
export function ceAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): CeAssignment {
    const given = assignment?.csPlusShape
    if (isCeShape(given)) return { csPlusShape: given }
    return { csPlusShape: CE_SHAPES[Math.min(CE_SHAPES.length - 1, Math.floor(random() * CE_SHAPES.length))] }
}

export function ceOtherShape(shape: CeShape): CeShape {
    return shape === "circle" ? "triangle" : "circle"
}

export function ceShapeOf(role: CeRole, csPlusShape: CeShape): CeShape {
    return role === "plus" ? csPlusShape : ceOtherShape(csPlusShape)
}

export function ceRoleOf(shape: CeShape, csPlusShape: CeShape): CeRole {
    return shape === csPlusShape ? "plus" : "minus"
}

// --- the prepared sequence -------------------------------------------------------------

export interface CeTrialItem {
    role: CeRole
    outcome: CeOutcome
}

// the practice: the grey square, first with the star, then without
export const CE_PRACTICE_OUTCOMES: readonly CeOutcome[] = ["star", "none"]

// at most three trials of the same shape in a row (across the sections too)
export const CE_SEQUENCE_CONSTRAINTS: SequenceConstraints<CeTrialItem> = {
    runs: [{ value: (item) => item.role, maxRun: CE_STRUCTURE.MAX_SHAPE_RUN }]
}

// the specification's entries of a section (1-based), before the shuffle
export function ceSectionItems(section: number): CeTrialItem[] {
    const acquisition = section <= CE_STRUCTURE.ACQUISITION_SECTIONS
    const plusStars = acquisition ? CE_STRUCTURE.PLUS_STARS_PER_SECTION : 0
    const minusStars = acquisition ? CE_STRUCTURE.MINUS_STARS_PER_SECTION : 0
    const items: CeTrialItem[] = []
    for (let index = 0; index < CE_STRUCTURE.PER_SHAPE_PER_SECTION; index++) {
        items.push({ role: "plus", outcome: index < plusStars ? "star" : "none" })
    }
    for (let index = 0; index < CE_STRUCTURE.PER_SHAPE_PER_SECTION; index++) {
        items.push({ role: "minus", outcome: index < minusStars ? "star" : "none" })
    }
    return items
}

// the six sections of 8, each shuffled under the run rule, the previous
// section's tail as the prefix
export function buildCeSections(random: () => number = Math.random): CeTrialItem[][] {
    const sections: CeTrialItem[][] = []
    for (let section = 1; section <= CE_STRUCTURE.SECTIONS; section++) {
        const prefix = sections.length > 0 ? sections[sections.length - 1].slice(-CE_STRUCTURE.MAX_SHAPE_RUN) : []
        sections.push(arrangeSequence(ceSectionItems(section), CE_SEQUENCE_CONSTRAINTS, random, { prefix }))
    }
    return sections
}

export interface CePreparedRun {
    // the order of the two initial estimates
    baselineOrder: CeShape[]
    sections: CeTrialItem[][]
}

// the whole run from one seed: the same seed gives the same run on every device
export function buildCeRun(seed: number): CePreparedRun {
    const random = seededRandom(seed)
    const baselineOrder: CeShape[] = random() < 0.5 ? ["circle", "triangle"] : ["triangle", "circle"]
    const sections = buildCeSections(random)
    return { baselineOrder, sections }
}

// the 48 prepared trials in their order
export function ceFlatTrials(sections: readonly CeTrialItem[][]): CeTrialItem[] {
    return sections.flatMap((section) => section)
}

// the section (1-6) of a main trial (1-48)
export function ceSectionOfTrial(index: number): number {
    return Math.floor((index - 1) / CE_STRUCTURE.SECTION_TRIALS) + 1
}

export function ceIsLateTrial(index: number): boolean {
    return index >= CE_STRUCTURE.LATE_FIRST && index <= CE_STRUCTURE.LATE_LAST
}

// --- interruptions, repeats -------------------------------------------------------------

// what interrupted a run: a hidden page, another window in front, a change
// of the window width (resizing, rotating a phone), the browser zoom or the
// pinch zoom
export type CeInterruptReason = "hidden" | "blur" | "width" | "zoom" | "pinch"
// a switch to another tab or app blurs the window just before the page is
// hidden: a hidden page within this time of an interruption by "blur" makes
// its cause "hidden" (the weather task's rule)
export function ceCauseAfterHidden(reason: CeInterruptReason, msSinceInterruption: number): CeInterruptReason {
    return reason === "blur" && msSinceInterruption >= 0 && msSinceInterruption <= CE_TIMING.BLUR_TO_HIDDEN_MS ? "hidden" : reason
}

// a repeat (a prior learning experience): the session run's marker on the
// device; /try has no class and no flag. A reload restarts the runner, and
// once the main trials had begun the marker makes the restart a repeat
export function ceIsRepeat(context: TaskRunContext | null | undefined, markerSet: boolean): boolean {
    return context?.kind === "session" && markerSet
}

// --- records -------------------------------------------------------------------------------

export type CeInputMode = "pointer" | "key"
// where a run was ended with "End task"
export type CeRunPhase = "start" | "practice" | "practiceDone" | "baseline" | "mainReady" | "main"

export interface CeTrialRecord {
    kind: "trial"
    stage: CeStage
    // true for the practice and the two initial estimates (ceIsPracticeFlag)
    isPractice: boolean
    // 1-based within the stage (practice 1-2, initial estimates 1-2, main 1-48)
    index: number
    // the section of a main trial (1-6); 0 otherwise
    section: number
    shape: CeAnyShape
    // the role of a main shape; null for the practice square
    role: CeRole | null
    // the prepared outcome (practice and main); null for an initial estimate
    outcome: CeOutcome | null
    // the first choice, 0-100; null = missing (never 0)
    rating: number | null
    // from the scale's onset to the first choice
    rtMs: number | null
    inputMode: CeInputMode | null
    // presses before the scale was armed, and choices after the first (ignored)
    earlyPresses: number
    laterPresses: number
    // the main trial on screen at an interruption: technically invalid
    technical: boolean
    technicalReason: CeInterruptReason | null
    // the cue's onset to the outcome's onset (planned 3,500 ms) and the whole
    // trial (planned 4,800 ms), from frame time stamps
    cueToOutcomeMs: number | null
    totalMs: number | null
    // the cue-to-outcome time or the whole trial off its plan by more than 50 ms
    timingFault: boolean
}

// "End task" opened during the main trials and the student went on: after
// which trial, and for how long the stream paused (ms)
export interface CeDialogGap {
    after: number
    ms: number
}

export interface CeEndRecord {
    kind: "end"
    materialVersion: string
    uiLanguage: string | null
    csPlusShape: CeShape
    seed: number
    baselineOrder: CeShape[]
    // the prepared main sequence (6 x 8), so trials never shown are recorded too
    sections: CeTrialItem[][]
    aborted: boolean
    abortPhase: CeRunPhase | null
    // the run ended at an interruption during the main trials (first fixation to last blank)
    interrupted: boolean
    interruptReason: CeInterruptReason | null
    // the main trial on screen then (1 to 48)
    interruptTrial: number | null
    // a later start on this device in the same session run (the repeat marker)
    repeat: boolean
    // from the first main trial to the end of the run
    durationSec: number | null
    dialogGaps: CeDialogGap[]
}

export type CeRecord = CeTrialRecord | CeEndRecord

// Only the 48 main trials are the run's trials. The practice and the two
// initial estimates carry isPractice, so the platform's count of completed
// trials (trialCount.ts: "Trials" on the result page, quality.completedTrials
// and the rates based on it) is 48 for a complete run, as the student was
// told. The scoring and the trial strings key on stage, never on isPractice.
export function ceIsPracticeFlag(stage: CeStage): boolean {
    return stage !== "main"
}

export function isCeTrial(record: CeRecord): record is CeTrialRecord {
    return record.kind === "trial"
}

export function isCeEnd(record: CeRecord): record is CeEndRecord {
    return record.kind === "end"
}

// a trial whose measured cue-to-outcome time or whole length misses its plan
// by more than the tolerance (never an exclusion by itself)
export function ceTimingFault(cueToOutcomeMs: number | null, totalMs: number | null): boolean {
    if (cueToOutcomeMs === null || !Number.isFinite(cueToOutcomeMs)) return true
    if (Math.abs(cueToOutcomeMs - CE_TIMING.CUE_TO_OUTCOME_MS) > CE_TIMING.TIMING_TOLERANCE_MS) return true
    return totalMs !== null && Number.isFinite(totalMs) && Math.abs(totalMs - CE_TIMING.TRIAL_MS) > CE_TIMING.TIMING_TOLERANCE_MS
}

// --- the trial strings (CSV) ---------------------------------------------------------------

// A main trial: the role (P = CS+, M = CS-), the prepared outcome (1 star,
// 0 none), then the answer: the first choice and its time from the scale's
// onset in ms ("P170:812"), - no choice within the 3 s, x technically invalid
// (the trial on screen at an interruption), . not shown (the run had ended);
// a trailing ! marks a timing fault. A practice trial: p, the outcome, the
// answer ("p150:1200"). An initial estimate: b, the shape (c circle, t
// triangle), its role, the answer ("bcP40:2100"). Trials are separated by |;
// the main trial number is the place in trialsA (1-16), trialsB (17-32) or
// trialsC (33-48).
type AnswerFields = Pick<CeTrialRecord, "rating" | "rtMs" | "technical">

function answerCode(trial: AnswerFields | null): string {
    if (!trial) return "."
    if (trial.technical) return "x"
    if (trial.rating === null || !Number.isFinite(trial.rating)) return "-"
    const rt = typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs) ? String(Math.max(0, Math.round(trial.rtMs))) : "0"
    return `${Math.round(trial.rating)}:${rt}`
}

export function encodeCeMainTrial(item: CeTrialItem, trial: (AnswerFields & Pick<CeTrialRecord, "timingFault">) | null): string {
    const fault = trial && !trial.technical && trial.timingFault ? "!" : ""
    return `${item.role === "plus" ? "P" : "M"}${item.outcome === "star" ? "1" : "0"}${answerCode(trial)}${fault}`
}

export function encodeCePracticeTrial(trial: AnswerFields & Pick<CeTrialRecord, "outcome">): string {
    return `p${trial.outcome === "star" ? "1" : "0"}${answerCode(trial)}`
}

export function encodeCeBaselineTrial(trial: AnswerFields & Pick<CeTrialRecord, "shape" | "role">): string {
    return `b${trial.shape === "triangle" ? "t" : "c"}${trial.role === "minus" ? "M" : "P"}${answerCode(trial)}`
}

export type CeDecodedState = "answer" | "missing" | "technical" | "notShown"

export interface CeDecodedTrial {
    stage: CeStage
    // the main shape's role; null for the practice
    role: CeRole | null
    // the initial estimate's shape; null otherwise
    shape: CeShape | null
    outcome: CeOutcome | null
    state: CeDecodedState
    rating: number | null
    rtMs: number | null
    timingFault: boolean
}

const ANSWER = "(?:(\\d{1,3}):(\\d{1,5})|([-x.]))"
const MAIN_PATTERN = new RegExp(`^([PM])([01])${ANSWER}(!?)$`)
const PRACTICE_PATTERN = new RegExp(`^p([01])${ANSWER}$`)
const BASELINE_PATTERN = new RegExp(`^b([ct])([PM])${ANSWER}$`)

function decodedAnswer(rating: string | undefined, rt: string | undefined, mark: string | undefined): Pick<CeDecodedTrial, "state" | "rating" | "rtMs"> {
    if (rating !== undefined) return { state: "answer", rating: Number(rating), rtMs: Number(rt) }
    return { state: mark === "x" ? "technical" : mark === "." ? "notShown" : "missing", rating: null, rtMs: null }
}

// a trial string of the summary back into its trials (the guide documents
// the format); unreadable entries are left out
export function decodeCeTrials(value: unknown): CeDecodedTrial[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): CeDecodedTrial[] => {
        const main = MAIN_PATTERN.exec(part)
        if (main) {
            return [{ stage: "main", role: main[1] === "P" ? "plus" : "minus", shape: null, outcome: main[2] === "1" ? "star" : "none", ...decodedAnswer(main[3], main[4], main[5]), timingFault: main[6] === "!" }]
        }
        const practice = PRACTICE_PATTERN.exec(part)
        if (practice) {
            return [{ stage: "practice", role: null, shape: null, outcome: practice[1] === "1" ? "star" : "none", ...decodedAnswer(practice[2], practice[3], practice[4]), timingFault: false }]
        }
        const baseline = BASELINE_PATTERN.exec(part)
        if (baseline) {
            return [{ stage: "baseline", role: baseline[2] === "P" ? "plus" : "minus", shape: baseline[1] === "t" ? "triangle" : "circle", outcome: null, ...decodedAnswer(baseline[3], baseline[4], baseline[5]), timingFault: false }]
        }
        return []
    })
}

// the end dialog's pauses during the main trials: "after:ms|…" (at most 400
// characters; "|+" when more did not fit)
export function encodeCeDialogGaps(gaps: readonly CeDialogGap[] | null | undefined): string | null {
    if (!gaps || gaps.length === 0) return null
    let text = ""
    for (const gap of gaps) {
        const entry = `${Math.round(gap.after)}:${Math.max(0, Math.round(gap.ms))}`
        const next = text === "" ? entry : `${text}|${entry}`
        if (next.length > 397) return `${text}|+`
        text = next
    }
    return text
}

// --- the summary -------------------------------------------------------------------------------

export interface CeSummary {
    materialVersion: string
    uiLanguage: string | null
    // which shape announced the star more often (the assignment; the CSV's
    // assigned_csPlusShape carries the same)
    csPlusShape: CeShape | null
    // the seed of the prepared sequence and the order of the initial estimates
    seed: number | null
    // all 48 shown, not ended, not interrupted
    complete: boolean
    // the initial estimate per role (null = none within 6 s)
    basePlus: number | null
    baseMinus: number | null
    // the section values per role (mean of at least 3 valid of 4; null else)
    plusS1: number | null
    plusS2: number | null
    plusS3: number | null
    plusS4: number | null
    plusS5: number | null
    plusS6: number | null
    minusS1: number | null
    minusS2: number | null
    minusS3: number | null
    minusS4: number | null
    minusS5: number | null
    minusS6: number | null
    // trials 17-32: the mean per role (at least 6 valid of 8) and CS+ minus CS- (points)
    latePlus: number | null
    lateMinus: number | null
    lateDiff: number | null
    // complete with both late means: the late view and the headline
    lateEvaluable: boolean
    // complete with all twelve section values: the curve
    curveEvaluable: boolean
    // late mean minus the section-6 value per role (positive = the expectation fell)
    decreasePlus: number | null
    decreaseMinus: number | null
    // main trials shown without a choice within the 3 s, per role
    missingPlus: number
    missingMinus: number
    // the median time from the scale's onset to the first choice (main, ms)
    medianRatingMs: number | null
    earlyPresses: number
    laterPresses: number
    // main trials with a timing fault (counted, never an exclusion)
    timingFaults: number
    // the end dialog's pauses during the main trials (encodeCeDialogGaps)
    dialogGaps: string | null
    aborted: boolean
    abortPhase: CeRunPhase | null
    interrupted: boolean
    // the result page's held line for an interrupted run (TASK_HELD_INTERRUPTED_KEYS)
    studyInterrupted: boolean
    interruptReason: CeInterruptReason | null
    interruptTrial: number | null
    repeat: boolean
    durationSec: number | null
    // read by the server (qualityExclusion.ts): aborted, interrupted,
    // incomplete and repeated runs stay out of every class figure
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
    // the trials in their order (encodeCe*Trial): the practice and the initial
    // estimates, then trials 1-16, 17-32 and 33-48
    trialsPre: string | null
    trialsA: string | null
    trialsB: string | null
    trialsC: string | null
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

function meanOf(values: readonly number[]): number | null {
    return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

function difference(minuend: number | null, subtrahend: number | null): number | null {
    return minuend === null || subtrahend === null ? null : minuend - subtrahend
}

const isValid = (trial: CeTrialRecord) => !trial.technical && trial.rating !== null && Number.isFinite(trial.rating)

// the mean of a role's valid ratings among the given trials, or null below the minimum
export function ceMeanWithMinimum(trials: readonly CeTrialRecord[], role: CeRole, minimum: number): number | null {
    const values = trials.filter((trial) => trial.role === role && isValid(trial)).map((trial) => trial.rating as number)
    return values.length >= minimum ? meanOf(values) : null
}

// the latest record of each place (a practice trial or an initial estimate
// asked again replaces its earlier record)
function latestByIndex(trials: readonly CeTrialRecord[]): CeTrialRecord[] {
    const byIndex = new Map<number, CeTrialRecord>()
    for (const trial of trials) byIndex.set(trial.index, trial)
    return [...byIndex.values()].sort((a, b) => a.index - b.index)
}

export function computeClassicalExpectancySummary(records: readonly CeRecord[]): CeSummary {
    const end = records.find(isCeEnd) ?? null
    const trials = records.filter(isCeTrial)
    const practice = latestByIndex(trials.filter((trial) => trial.stage === "practice"))
    const baseline = latestByIndex(trials.filter((trial) => trial.stage === "baseline"))
    const main = latestByIndex(trials.filter((trial) => trial.stage === "main"))
    const aborted = end?.aborted === true
    const interrupted = end?.interrupted === true
    const repeat = end?.repeat === true
    const technicalCount = main.filter((trial) => trial.technical).length
    const complete = !aborted && !interrupted && main.length === CE_STRUCTURE.MAIN_TRIALS && technicalCount === 0

    const sectionValue = (role: CeRole, section: number) => round(ceMeanWithMinimum(main.filter((trial) => trial.section === section), role, CE_THRESHOLDS.SECTION_MIN), 1)
    const plus = Array.from({ length: CE_STRUCTURE.SECTIONS }, (_, index) => sectionValue("plus", index + 1))
    const minus = Array.from({ length: CE_STRUCTURE.SECTIONS }, (_, index) => sectionValue("minus", index + 1))
    const late = main.filter((trial) => ceIsLateTrial(trial.index))
    const latePlusRaw = ceMeanWithMinimum(late, "plus", CE_THRESHOLDS.LATE_MIN)
    const lateMinusRaw = ceMeanWithMinimum(late, "minus", CE_THRESHOLDS.LATE_MIN)
    // the differences of the shown (rounded) means, so the personal view adds up
    const latePlus = round(latePlusRaw, 1)
    const lateMinus = round(lateMinusRaw, 1)
    const lateDiff = round(difference(latePlus, lateMinus), 1)
    const shown = main.filter((trial) => !trial.technical)
    const missing = (role: CeRole) => shown.filter((trial) => trial.role === role && (trial.rating === null || !Number.isFinite(trial.rating))).length
    const ratingTimes = shown.filter((trial) => isValid(trial) && typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs)).map((trial) => trial.rtMs as number)
    const baseOf = (role: CeRole) => {
        const trial = baseline.find((item) => item.role === role)
        return trial && isValid(trial) ? trial.rating : null
    }

    // the strings: every prepared main trial, shown or not
    const prepared = end && Array.isArray(end.sections) && end.sections.length === CE_STRUCTURE.SECTIONS ? ceFlatTrials(end.sections) : null
    const mainString = (first: number, last: number): string | null => {
        if (prepared && prepared.length === CE_STRUCTURE.MAIN_TRIALS) {
            const parts: string[] = []
            for (let index = first; index <= last; index++) parts.push(encodeCeMainTrial(prepared[index - 1], main.find((trial) => trial.index === index) ?? null))
            return parts.join("|")
        }
        const own = main.filter((trial) => trial.index >= first && trial.index <= last)
        return own.length > 0 ? own.map((trial) => encodeCeMainTrial({ role: trial.role ?? "plus", outcome: trial.outcome ?? "none" }, trial)).join("|") : null
    }
    const pre = [...practice.map(encodeCePracticeTrial), ...baseline.map(encodeCeBaselineTrial)]

    return {
        materialVersion: end?.materialVersion ?? ceMaterialVersion(end?.uiLanguage),
        uiLanguage: end?.uiLanguage ?? null,
        csPlusShape: end && isCeShape(end.csPlusShape) ? end.csPlusShape : null,
        seed: end && isSeed(end.seed) ? end.seed : null,
        complete,
        basePlus: baseOf("plus"),
        baseMinus: baseOf("minus"),
        plusS1: plus[0],
        plusS2: plus[1],
        plusS3: plus[2],
        plusS4: plus[3],
        plusS5: plus[4],
        plusS6: plus[5],
        minusS1: minus[0],
        minusS2: minus[1],
        minusS3: minus[2],
        minusS4: minus[3],
        minusS5: minus[4],
        minusS6: minus[5],
        latePlus,
        lateMinus,
        lateDiff,
        lateEvaluable: complete && lateDiff !== null,
        curveEvaluable: complete && plus.every((value) => value !== null) && minus.every((value) => value !== null),
        decreasePlus: round(difference(latePlus, plus[CE_STRUCTURE.SECTIONS - 1]), 1),
        decreaseMinus: round(difference(lateMinus, minus[CE_STRUCTURE.SECTIONS - 1]), 1),
        missingPlus: missing("plus"),
        missingMinus: missing("minus"),
        medianRatingMs: round(medianOrNull(ratingTimes), 0),
        earlyPresses: main.reduce((sum, trial) => sum + (trial.earlyPresses ?? 0), 0),
        laterPresses: main.reduce((sum, trial) => sum + (trial.laterPresses ?? 0), 0),
        timingFaults: shown.filter((trial) => trial.timingFault).length,
        dialogGaps: encodeCeDialogGaps(end?.dialogGaps),
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        interrupted,
        studyInterrupted: interrupted,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        interruptTrial: interrupted ? end?.interruptTrial ?? null : null,
        repeat,
        durationSec: typeof end?.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.round(end.durationSec) : null,
        qualityExclude: aborted || interrupted || repeat || !complete,
        suspectCount: 0,
        timeoutRate: 0,
        trialsPre: pre.length > 0 ? pre.join("|") : null,
        trialsA: mainString(1, 16),
        trialsB: mainString(17, 32),
        trialsC: mainString(33, 48)
    }
}

// --- the class view -------------------------------------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person of the late view and the headline: a complete run with at least
// 6 valid estimates per shape in trials 17-32, not left out
export function ceLateQualifies(summary: Record<string, unknown>): boolean {
    return summary.lateEvaluable === true && summary.qualityExclude !== true && isFiniteNumber(summary.lateDiff)
}

// a person of the curve: a complete run with a value for both shapes in all six sections
export function ceCurveQualifies(summary: Record<string, unknown>): boolean {
    return summary.curveEvaluable === true && summary.qualityExclude !== true
}

// a person of the initial-expectation figure: a complete run with both initial estimates
export function ceBaselineQualifies(summary: Record<string, unknown>): boolean {
    return summary.complete === true && summary.qualityExclude !== true && isFiniteNumber(summary.basePlus) && isFiniteNumber(summary.baseMinus)
}

export interface CeSectionCounts {
    // index 0: the initial estimate; 1-6: the sections
    validPlus: Array<number | null>
    validMinus: Array<number | null>
    missingPlus: Array<number | null>
    missingMinus: Array<number | null>
}

// a person's valid and missing estimates per role, for the initial estimate
// and every section, from the trial strings (technical and not shown trials
// count in neither)
export function ceSectionCounts(summary: Record<string, unknown>): CeSectionCounts {
    const counts: CeSectionCounts = { validPlus: [], validMinus: [], missingPlus: [], missingMinus: [] }
    const add = (trials: readonly CeDecodedTrial[] | null) => {
        if (!trials) {
            counts.validPlus.push(null)
            counts.validMinus.push(null)
            counts.missingPlus.push(null)
            counts.missingMinus.push(null)
            return
        }
        const count = (role: CeRole, state: CeDecodedState) => trials.filter((trial) => trial.role === role && trial.state === state).length
        counts.validPlus.push(count("plus", "answer"))
        counts.validMinus.push(count("minus", "answer"))
        counts.missingPlus.push(count("plus", "missing"))
        counts.missingMinus.push(count("minus", "missing"))
    }
    const baseline = decodeCeTrials(summary.trialsPre).filter((trial) => trial.stage === "baseline")
    add(baseline.length > 0 ? baseline : null)
    const main = [...decodeCeTrials(summary.trialsA), ...decodeCeTrials(summary.trialsB), ...decodeCeTrials(summary.trialsC)].filter((trial) => trial.stage === "main")
    for (let section = 1; section <= CE_STRUCTURE.SECTIONS; section++) {
        const own = main.slice((section - 1) * CE_STRUCTURE.SECTION_TRIALS, section * CE_STRUCTURE.SECTION_TRIALS)
        add(own.length > 0 ? own : null)
    }
    return counts
}

// the persons of the late view whose CS+ estimate lies above, at or below
// their CS- estimate in trials 17-32 (a description, never a test)
export function ceDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { higher: number; equal: number; lower: number; count: number } {
    let higher = 0
    let equal = 0
    let lower = 0
    for (const summary of summaries) {
        if (!ceLateQualifies(summary)) continue
        const value = summary.lateDiff as number
        if (value > 0) higher++
        else if (value < 0) lower++
        else equal++
    }
    return { higher, equal, lower, count: higher + equal + lower }
}

// --- rehearsal -----------------------------------------------------------------------------

export interface CeSimulationProfile {
    // the initial expectation (0-100) and how fast the estimates follow the outcomes
    base: number
    learnRate: number
    // the rate of change once the star stays away (often slower)
    extinctionRate: number
    // the noise of a single estimate (points)
    noise: number
    // a person who keeps one value whatever happens (or null)
    flat: number | null
    // the chance of no choice within the 3 s
    timeout: number
    // the typical time to the first choice (ms)
    rtMs: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

function stepOfTen(value: number): number {
    return Math.max(0, Math.min(100, Math.round(value / 10) * 10))
}

function simulatedTime(random: () => number, typical: number): number {
    return Math.max(CE_TIMING.RATING_ARM_MS + 40, Math.min(CE_TIMING.RATING_MS - 60, Math.round(typical * Math.exp(0.3 * gaussian(random)))))
}

// a complete simulated run (the practice, the initial estimates and 48 main
// trials) of one person, as the runner records it: the estimates follow a
// simple error-correcting rule on the prepared outcomes
export function simulateCeRecords(random: () => number, profile: CeSimulationProfile, options: { assignment: CeAssignment; uiLanguage?: string; seed?: number }): CeRecord[] {
    const seed = options.seed !== undefined && isSeed(options.seed) ? options.seed : drawSeed(random)
    const run = buildCeRun(seed)
    const csPlusShape = options.assignment.csPlusShape
    const records: CeRecord[] = []
    const timing = () => ({ cueToOutcomeMs: CE_TIMING.CUE_TO_OUTCOME_MS + Math.round(random() * 17), totalMs: CE_TIMING.TRIAL_MS + Math.round(random() * 17) })
    const estimate = (expected: number) => (profile.flat !== null ? stepOfTen(profile.flat + 4 * gaussian(random)) : stepOfTen(expected + profile.noise * gaussian(random)))
    const answer = (expected: number, limitTypical: number) => {
        if (random() < profile.timeout) return { rating: null, rtMs: null, inputMode: null }
        return { rating: estimate(expected), rtMs: simulatedTime(random, limitTypical), inputMode: "pointer" as const }
    }
    const base = { earlyPresses: 0, laterPresses: 0, technical: false, technicalReason: null }
    CE_PRACTICE_OUTCOMES.forEach((outcome, index) => {
        const time = timing()
        records.push({ kind: "trial", stage: "practice", isPractice: ceIsPracticeFlag("practice"), index: index + 1, section: 0, shape: "square", role: null, outcome, ...answer(50, profile.rtMs * 1.2), ...base, ...time, timingFault: ceTimingFault(time.cueToOutcomeMs, time.totalMs) })
    })
    run.baselineOrder.forEach((shape, index) => {
        records.push({ kind: "trial", stage: "baseline", isPractice: ceIsPracticeFlag("baseline"), index: index + 1, section: 0, shape, role: ceRoleOf(shape, csPlusShape), outcome: null, ...answer(profile.base, profile.rtMs * 1.3), ...base, cueToOutcomeMs: null, totalMs: null, timingFault: false })
    })
    const value: Record<CeRole, number> = { plus: profile.base, minus: profile.base }
    ceFlatTrials(run.sections).forEach((item, offset) => {
        const index = offset + 1
        const section = ceSectionOfTrial(index)
        const time = timing()
        records.push({ kind: "trial", stage: "main", isPractice: ceIsPracticeFlag("main"), index, section, shape: ceShapeOf(item.role, csPlusShape), role: item.role, outcome: item.outcome, ...answer(value[item.role], profile.rtMs), ...base, laterPresses: random() < 0.04 ? 1 : 0, ...time, timingFault: ceTimingFault(time.cueToOutcomeMs, time.totalMs) })
        // the expectation moves towards the outcome just seen
        const rate = section <= CE_STRUCTURE.ACQUISITION_SECTIONS ? profile.learnRate : profile.extinctionRate
        value[item.role] += rate * ((item.outcome === "star" ? 100 : 0) - value[item.role])
    })
    const uiLanguage = options.uiLanguage ?? "en"
    records.push({
        kind: "end",
        materialVersion: ceMaterialVersion(uiLanguage),
        uiLanguage,
        csPlusShape,
        seed,
        baselineOrder: run.baselineOrder,
        sections: run.sections,
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptReason: null,
        interruptTrial: null,
        repeat: false,
        durationSec: 232 + Math.round(random() * 4),
        dialogGaps: []
    })
    return records
}

// a plausible person: an initial expectation near 50, estimates that follow
// the outcomes at a personal rate (CS+ rising towards about 75, CS- falling
// towards about 25, both falling once the star stays away, often more
// slowly), now and then a person who keeps one value, a few timeouts, and a
// slow person with many
export function drawCeSimulationProfile(random: () => number): CeSimulationProfile {
    const slow = random() < 0.05
    const flat = random() < 0.07 ? stepOfTen(30 + 40 * random()) : null
    const learnRate = 0.12 + 0.25 * random()
    return {
        base: 50 + 12 * gaussian(random),
        learnRate,
        extinctionRate: learnRate * (0.35 + 0.6 * random()),
        noise: 6 + 8 * random(),
        flat,
        timeout: slow ? 0.25 : 0.01 + 0.04 * random(),
        rtMs: 900 + 700 * random()
    }
}

// "Simulate class": every synthetic student is a fresh complete run of the
// shape the session assigned (applyAssignmentToSummary has set the summary's
// csPlusShape), scored by the task's own summary, so the sections, the late
// values, the decreases and the trial strings agree. The seed's language is kept.
export function reconcileSimulatedClassicalExpectancySummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    const assignment = ceAssignmentFrom({ csPlusShape: variant.csPlusShape }, random)
    const records = simulateCeRecords(random, drawCeSimulationProfile(random), { assignment, uiLanguage, seed: drawSeed(random) })
    return { ...computeClassicalExpectancySummary(records) }
}

// --- helpers for the result page -------------------------------------------------------------

// the person's main trials shown (answered, missing or technical), from the trial strings
export function ceShownCount(summary: Pick<CeSummary, "trialsA" | "trialsB" | "trialsC">): number {
    return [summary.trialsA, summary.trialsB, summary.trialsC].flatMap((value) => decodeCeTrials(value)).filter((trial) => trial.stage === "main" && trial.state !== "notShown").length
}
