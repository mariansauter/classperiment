// Valence contingency learning (valence_contingency, v0.18.4; students see
// "Assigning words quickly"): the assignment (which two letter strings
// announce mostly pleasant words, the side of "Pleasant"), the prepared run
// (12 practice trials and 3 blocks of 48), the records, the per-person
// summary with the encoded trial strings, the helpers of the class view and
// the simulation reconciler. Shared by the runner (valence_contingency.tsx),
// the presenter, the rehearsal and the unit tests; no React.
//
// A block: every letter string 12 times, 9 times before a word of the
// category it announces (each of its three words exactly three times) and 3
// times before a word of the other category (each word once): 36 frequent
// and 12 rare pairings, 24 pleasant and 24 unpleasant words, each word 8
// times. The order of a block is random under the specification's two
// rules, which also hold across the pauses: never the same letter string
// twice in a row, at most three words of the same category in a row; rare
// pairings are not spaced out artificially. The practice: XXXX before each
// of the six words twice (at most three of a category in a row).
//
// Per person, blocks 2 and 3 only (block 1 is the fixed learning lead-in):
// per letter string the median of the valid correct reaction times (200 to
// 1,800 ms inclusive, technically valid) in rare pairings minus that in
// frequent pairings, given at least 12 frequent and 4 rare such times; the
// main value (rtContrast) is the unweighted mean of the four differences,
// frequentRt and rareRt the means of the four medians (rareRt − frequentRt
// = rtContrast exactly). One letter string below the minimum: no value
// (never 0 ms). The error measure over the timely answers (200 to 1,800 ms,
// right or wrong category): per letter string the error rate rare minus
// frequent, given at least 15 frequent and 5 rare answers, the unweighted
// mean of the four differences in points. Timeouts and answers under
// 200 ms (logged, out of the RT and the error measure) are counted apart.
// The block curve (descriptive): per block and pairing the median of all
// valid correct times of the four strings together, given at least 18
// frequent and 6 rare. The four questions are coded against the valence
// each letter string actually announced for this person (the 2019 erratum
// of Schmidt & De Houwer). More than seven technically disturbed main
// trials, a skip, a repeat or an incomplete run: qualityExclude.

import { VCL_KEY_MAPPINGS, VCL_SPLITS, VCL_STRUCTURE, VCL_THRESHOLDS, VCL_TIMING, type VclKeyMapping, type VclSplit } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, isSeed, seededRandom, type SequenceConstraints } from "./taskSequence"
import {
    VCL_NONWORD_CODES,
    VCL_NONWORD_IDS,
    VCL_TARGET_IDS,
    vclMaterialVersion,
    vclTargetsOf,
    vclValenceOfTarget,
    type VclLanguage,
    type VclNonwordId,
    type VclTargetId,
    type VclValence
} from "./valenceContingencyMaterials"

export type VclSide = "left" | "right"

// --- the assignment ----------------------------------------------------------------------

export interface VclAssignment {
    // which two letter strings announce mostly pleasant words (T, B, L, R)
    predictorSplit: VclSplit
    // the side of "Pleasant": F / left or J / right
    keyMapping: VclKeyMapping
}

export function isVclSplit(value: unknown): value is VclSplit {
    return typeof value === "string" && (VCL_SPLITS as readonly string[]).includes(value)
}

export function isVclKeyMapping(value: unknown): value is VclKeyMapping {
    return typeof value === "string" && (VCL_KEY_MAPPINGS as readonly string[]).includes(value)
}

function pick<T>(items: readonly T[], random: () => number): T {
    return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

// the server's levels where they are valid; a runner without an assignment
// (a page from before it) draws them itself
export function vclAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): VclAssignment {
    return {
        predictorSplit: isVclSplit(assignment?.predictorSplit) ? assignment.predictorSplit : pick(VCL_SPLITS, random),
        keyMapping: isVclKeyMapping(assignment?.keyMapping) ? assignment.keyMapping : pick(VCL_KEY_MAPPINGS, random)
    }
}

// the category a letter string announces (in 9 of its 12 trials per block)
export function vclTrainedValence(split: VclSplit, nonword: VclNonwordId): VclValence {
    return split.includes(VCL_NONWORD_CODES[nonword]) ? "P" : "U"
}

// the side of an answer category, and the category of a side
export function vclSideOfValence(valence: VclValence, mapping: VclKeyMapping): VclSide {
    const pleasantLeft = mapping === "positiveLeft"
    return (valence === "P") === pleasantLeft ? "left" : "right"
}

export function vclValenceOfSide(side: VclSide, mapping: VclKeyMapping): VclValence {
    const pleasantLeft = mapping === "positiveLeft"
    return (side === "left") === pleasantLeft ? "P" : "U"
}

// --- the prepared run ----------------------------------------------------------------------

export interface VclItem {
    // the letter string before the word; null in the practice (XXXX)
    nonword: VclNonwordId | null
    target: VclTargetId
    // the pairing of the letter string's announced category (the practice: true)
    frequent: boolean
}

// one block in list order: per letter string its three announced words
// three times each (frequent) and the other three once each (rare)
export function vclBlockItems(split: VclSplit): VclItem[] {
    const items: VclItem[] = []
    for (const nonword of VCL_NONWORD_IDS) {
        const trained = vclTrainedValence(split, nonword)
        for (const target of vclTargetsOf(trained)) {
            for (let repeat = 0; repeat < VCL_STRUCTURE.FREQUENT_REPEATS; repeat++) items.push({ nonword, target, frequent: true })
        }
        for (const target of vclTargetsOf(trained === "P" ? "U" : "P")) items.push({ nonword, target, frequent: false })
    }
    return items
}

// the practice in list order: XXXX before each word twice
export function vclPracticeItems(): VclItem[] {
    return VCL_TARGET_IDS.flatMap((target) => Array.from({ length: VCL_STRUCTURE.PRACTICE_REPEATS }, (): VclItem => ({ nonword: null, target, frequent: true })))
}

const valenceRun = { value: (item: VclItem) => vclValenceOfTarget(item.target), maxRun: VCL_STRUCTURE.MAX_VALENCE_RUN }

// the specification's two rules for a block, across the pauses too
export const VCL_SEQUENCE_CONSTRAINTS: SequenceConstraints<VclItem> = {
    runs: [valenceRun],
    noRepeat: [(item) => item.nonword ?? "x"]
}
// the practice: only the category rule (its sign is always XXXX)
export const VCL_PRACTICE_CONSTRAINTS: SequenceConstraints<VclItem> = { runs: [valenceRun] }

function shuffled<T>(items: readonly T[], random: () => number): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

export interface VclRunPlan {
    practice: VclItem[]
    blocks: VclItem[][]
    // the letter strings in the order of the four questions
    questionOrder: VclNonwordId[]
}

// the whole run from one seed: the same seed and split give the same run on every device
export function buildVclRunPlan(seed: number, split: VclSplit): VclRunPlan {
    const random = seededRandom(seed)
    const practice = arrangeSequence(vclPracticeItems(), VCL_PRACTICE_CONSTRAINTS, random)
    const blocks: VclItem[][] = []
    for (let block = 0; block < VCL_STRUCTURE.BLOCKS; block++) {
        const prefix = blocks.length > 0 ? blocks[blocks.length - 1].slice(-VCL_STRUCTURE.MAX_VALENCE_RUN) : []
        blocks.push(arrangeSequence(vclBlockItems(split), VCL_SEQUENCE_CONSTRAINTS, random, { prefix }))
    }
    const questionOrder = shuffled(VCL_NONWORD_IDS, random)
    return { practice, blocks, questionOrder }
}

// --- records ---------------------------------------------------------------------------------

export type VclStage = "practice" | "main"
// what made a trial technically invalid: a hidden page, another window in
// front, a change of the window width, zoom or pinch zoom, or the measured
// letter string alone more than 50 ms off its 250 ms
export type VclTechnical = "hidden" | "blur" | "window" | "timing"
export type VclInputMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
// an answer to a question: pleasant, unpleasant, don't know
export type VclAnswer = "P" | "U" | "D"
// where the task was skipped
export type VclSkipPhase = "start" | "practice" | "practiceEnd" | "block1" | "block2" | "block3" | "pause" | "questions"

export interface VclTrialRecord {
    kind: "trial"
    stage: VclStage
    // stage "practice": the platform's trial count (countCompletedTrials) leaves it out
    isPractice: boolean
    // 1 to 3; 0 in the practice
    block: number
    // 1-based within the block or the practice
    position: number
    nonword: VclNonwordId | null
    target: VclTargetId
    frequent: boolean
    // the category answered (null: no answer within 1,800 ms, or the trial was disturbed before the answer)
    response: VclValence | null
    // from the target's measured onset (whole ms)
    rtMs: number | null
    method: VclInputMethod | null
    technical: VclTechnical | null
    // presses before the target's onset (discarded)
    earlyPresses: number
    // the measured duration of the letter string alone (planned 250 ms)
    nonwordMs: number | null
    // ms since the part began (the first practice or the first main fixation): fixation, target onset, answer
    fixationAt: number | null
    targetAt: number | null
    answerAt: number | null
}

export interface VclQuestionRecord {
    kind: "question"
    nonword: VclNonwordId
    // 1 to 4: the place in the question order
    position: number
    answer: VclAnswer | null
    rtMs: number | null
    // shown again after an interruption (hidden page, another window)
    resets: number
}

export interface VclEndRecord {
    kind: "end"
    language: VclLanguage
    materialVersion: string
    predictorSplit: VclSplit
    keyMapping: VclKeyMapping
    seed: number
    // the prepared run, so trials never shown are recorded too
    practice: VclItem[]
    blocks: VclItem[][]
    questionOrder: VclNonwordId[]
    skipped: boolean
    skipPhase: VclSkipPhase | null
    // a later start on this device in the same session run (repeatMarker.ts)
    repeat: boolean
    // from "Start main task" to the end of the run
    durationSec: number | null
    // the start of each block in seconds after "Start main task" (a moment
    // before the first main trial)
    blockStarts: Array<number | null>
}

export type VclRecord = VclTrialRecord | VclQuestionRecord | VclEndRecord

export function isVclTrial(record: VclRecord): record is VclTrialRecord {
    return record.kind === "trial"
}

export function isVclQuestion(record: VclRecord): record is VclQuestionRecord {
    return record.kind === "question"
}

export function isVclEnd(record: VclRecord): record is VclEndRecord {
    return record.kind === "end"
}

// --- the trial states and strings (CSV) --------------------------------------------------------

// c correct and valid (200-1,800 ms), w wrong category (200-1,800 ms), t no
// answer within 1,800 ms, e / f an answer under 200 ms with the right / the
// wrong category (logged, out of both measures), technically invalid: h
// hidden page, b another window in front, g window size or zoom, m letter
// string alone more than 50 ms off; n not shown (the run ended before it)
export type VclTrialState = "c" | "w" | "t" | "e" | "f" | "h" | "b" | "g" | "m" | "n"

const TECHNICAL_STATES: Readonly<Record<VclTechnical, VclTrialState>> = { hidden: "h", blur: "b", window: "g", timing: "m" }

export function vclIsCorrect(trial: Pick<VclTrialRecord, "response" | "target">): boolean {
    return trial.response !== null && trial.response === vclValenceOfTarget(trial.target)
}

export function vclTrialState(trial: Pick<VclTrialRecord, "technical" | "response" | "rtMs" | "target">): VclTrialState {
    if (trial.technical) return TECHNICAL_STATES[trial.technical]
    if (trial.response === null || typeof trial.rtMs !== "number" || !Number.isFinite(trial.rtMs) || trial.rtMs > VCL_THRESHOLDS.RT_MAX_MS) return "t"
    const correct = vclIsCorrect(trial)
    if (trial.rtMs < VCL_THRESHOLDS.RT_MIN_MS) return correct ? "e" : "f"
    return correct ? "c" : "w"
}

export function vclIsTechnicalState(state: VclTrialState): boolean {
    return state === "h" || state === "b" || state === "g" || state === "m"
}

// One trial in 7 fixed characters: the letter string (a-d, x in the
// practice), the word (1-6: 1-3 pleasant, 4-6 unpleasant), the state
// (above; upper case = a rare pairing), the time from the word's onset in
// 4 digits (an answer; also the answer of an m trial) or "----"
// ("b5W0712": BONIVA before Ekel, a rare pairing, wrong category in 712 ms).
// A block string is the 48 codes of its prepared trials in their order
// (336 characters); the practice string the 12 practice codes.
export function encodeVclTrial(item: VclItem, trial: Pick<VclTrialRecord, "technical" | "response" | "rtMs" | "target"> | null): string {
    const state = trial ? vclTrialState(trial) : "n"
    const cased = item.nonword !== null && !item.frequent ? state.toUpperCase() : state
    const hasTime = trial !== null && trial.response !== null && typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs)
    const rt = hasTime ? String(Math.min(9999, Math.max(0, Math.round(trial.rtMs as number)))).padStart(4, "0") : "----"
    return `${item.nonword ?? "x"}${item.target}${cased}${rt}`
}

export interface VclDecodedTrial {
    nonword: VclNonwordId | null
    target: VclTargetId
    rare: boolean
    state: VclTrialState
    rtMs: number | null
}

const CODE_PATTERN = /^([a-dx])([1-6])([cwtefhbgmnCWTEFHBGMN])(\d{4}|-{4})$/

// a trial string back into its trials (the guide documents the format);
// unreadable codes are left out
export function decodeVclTrials(value: unknown): VclDecodedTrial[] {
    if (typeof value !== "string" || value === "") return []
    const out: VclDecodedTrial[] = []
    for (let start = 0; start + 7 <= value.length; start += 7) {
        const match = CODE_PATTERN.exec(value.slice(start, start + 7))
        if (!match) continue
        out.push({
            nonword: match[1] === "x" ? null : match[1] as VclNonwordId,
            target: Number(match[2]) as VclTargetId,
            rare: match[3] !== match[3].toLowerCase(),
            state: match[3].toLowerCase() as VclTrialState,
            rtMs: match[4] === "----" ? null : Number(match[4])
        })
    }
    return out
}

// --- the practice screen -----------------------------------------------------------------------

export interface VclPracticeFeedback {
    // practice trials correct and in time (200-1,800 ms), of 12
    correct: number
    // the words with a wrong category (also under 200 ms) or no answer within 1,800 ms
    missed: VclTargetId[]
    // a right answer came under 200 ms (named apart: the category fitted)
    early: boolean
    // a trial was technically disturbed (named apart: not a matter of the words)
    disturbed: boolean
}

export function vclPracticeFeedback(trials: readonly VclTrialRecord[]): VclPracticeFeedback {
    const states = trials.filter((trial) => trial.stage === "practice").map((trial) => ({ trial, state: vclTrialState(trial) }))
    return {
        correct: states.filter(({ state }) => state === "c").length,
        missed: [...new Set(states.filter(({ state }) => state === "w" || state === "f" || state === "t").map(({ trial }) => trial.target))].sort((a, b) => a - b),
        early: states.some(({ state }) => state === "e"),
        disturbed: states.some(({ state }) => vclIsTechnicalState(state))
    }
}

// --- the summary -----------------------------------------------------------------------------

export interface VclSummary {
    materialVersion: string
    // the material language of the run (de, en): the session's material
    // language, else the page language of the device, at the start
    language: VclLanguage | null
    predictorSplit: VclSplit | null
    keyMapping: VclKeyMapping | null
    // the seed of the prepared run
    seed: number | null
    // practice trials correct and in time (200-1,800 ms), of 12; null without a practice
    practiceCorrect: number | null
    // main trials shown (answered, timed out or technically invalid)
    mainShown: number
    // all 144 main trials shown and not skipped
    complete: boolean
    // technically invalid main trials, and by cause: hidden|blur|window|timing
    technicalCount: number
    technicalCauses: string
    // the RT contrast: every letter string with at least 12 frequent and 4 rare valid correct times
    rtEvaluable: boolean
    rtReason: "ok" | "tooFew" | "skipped"
    // means of the four medians (ms) and their difference rare minus frequent
    frequentRt: number | null
    rareRt: number | null
    rtContrast: number | null
    // per letter string a-d: "frequent median|rare median" ("-" for none), and the valid correct times behind them
    rtByNonword: string
    rtCountsByNonword: string
    // the error contrast: every letter string with at least 15 frequent and 5 rare timely answers
    errEvaluable: boolean
    // means of the four error rates (percent) and their difference rare minus frequent (points)
    errFrequent: number | null
    errRare: number | null
    errDelta: number | null
    // per letter string a-d: "frequent rate|rare rate", and the timely answers behind them
    errByNonword: string
    errCountsByNonword: string
    // blocks 2 and 3, "frequent|rare": no answer within 1,800 ms, answers under 200 ms, technically valid trials
    timeoutsFR: string
    earlyFR: string
    validFR: string
    // presses before a word's onset in the main part (discarded)
    preTargetPresses: number
    // the block curve: "b1 frequent|b1 rare|b2 frequent|b2 rare|b3 frequent|b3 rare" pooled medians ("-" below 18 / 6)
    blockRts: string
    // the four questions, coded against the trained category (null when they were not all asked)
    awarenessCorrect: number | null
    awarenessDontKnow: number | null
    awarenessNoAnswer: number | null
    // in question order, per question: letter string, trained category (P/U), answer (p, u, d, - none), time in 4 digits or ----
    awarenessAnswers: string | null
    // v0.18.17: the RT contrast split by the questions, for the persons in
    // the RT comparison: the mean of the differences of the letter strings
    // whose trained category the person named, and of those answered with
    // the other category or "don't know" (no answer counts for neither);
    // the counts say how many of the four strings each rests on (null when
    // the questions were not all asked)
    rtContrastNamed: number | null
    rtContrastNotNamed: number | null
    namedStrings: number | null
    notNamedStrings: number | null
    skipped: boolean
    skipPhase: VclSkipPhase | null
    repeat: boolean
    durationSec: number | null
    // block starts in seconds after "Start main task" ("0|96|191")
    blockStarts: string | null
    // the measured letter string alone, median over the main trials (ms)
    nonwordMsMedian: number | null
    // read by the server (qualityExclusion.ts): skipped, repeated,
    // incomplete runs and runs with more than seven technically disturbed
    // main trials stay out of every class figure and are counted apart
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
    trialsPractice: string | null
    trialsB1: string | null
    trialsB2: string | null
    trialsB3: string | null
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

function meanOf(values: readonly number[]): number | null {
    return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

const byPlace = (a: VclTrialRecord, b: VclTrialRecord) => (a.block - b.block) || (a.position - b.position)

function cell(value: number | null, digits = 1): string {
    return value === null || !Number.isFinite(value) ? "-" : String(round(value, digits))
}

export interface VclNonwordScore {
    nonword: VclNonwordId
    frequentRts: number[]
    rareRts: number[]
    frequentMedian: number | null
    rareMedian: number | null
    // timely answers (200-1,800 ms) and the wrong ones among them
    frequentAnswers: number
    frequentErrors: number
    rareAnswers: number
    rareErrors: number
}

// the measurement phase of one letter string: its valid correct times and
// timely answers in blocks 2 and 3
export function scoreVclNonword(nonword: VclNonwordId, trials: readonly VclTrialRecord[]): VclNonwordScore {
    const own = trials.filter((trial) => trial.stage === "main" && trial.nonword === nonword && (VCL_STRUCTURE.MEASURE_BLOCKS as readonly number[]).includes(trial.block))
    const states = own.map((trial) => ({ trial, state: vclTrialState(trial) }))
    const times = (frequent: boolean) => states.filter(({ trial, state }) => trial.frequent === frequent && state === "c").map(({ trial }) => trial.rtMs as number)
    const answers = (frequent: boolean) => states.filter(({ trial, state }) => trial.frequent === frequent && (state === "c" || state === "w"))
    const frequentRts = times(true)
    const rareRts = times(false)
    const frequentTimely = answers(true)
    const rareTimely = answers(false)
    return {
        nonword,
        frequentRts,
        rareRts,
        frequentMedian: medianOrNull(frequentRts),
        rareMedian: medianOrNull(rareRts),
        frequentAnswers: frequentTimely.length,
        frequentErrors: frequentTimely.filter(({ state }) => state === "w").length,
        rareAnswers: rareTimely.length,
        rareErrors: rareTimely.filter(({ state }) => state === "w").length
    }
}

export function vclRtMinimaMet(score: VclNonwordScore): boolean {
    return score.frequentRts.length >= VCL_THRESHOLDS.MIN_FREQUENT_RTS && score.rareRts.length >= VCL_THRESHOLDS.MIN_RARE_RTS
}

export function vclErrorMinimaMet(score: VclNonwordScore): boolean {
    return score.frequentAnswers >= VCL_THRESHOLDS.MIN_FREQUENT_ANSWERS && score.rareAnswers >= VCL_THRESHOLDS.MIN_RARE_ANSWERS
}

// The main value from four per-string differences: their unweighted mean
// (the specification's control case: 20, 40, 0, -20 ms give +10 ms)
export function vclMeanOfDifferences(differences: readonly number[]): number | null {
    return differences.length === VCL_STRUCTURE.NONWORDS ? meanOf(differences) : null
}

// per block and pairing: the median of the valid correct times of all four strings
export function vclBlockMedians(trials: readonly VclTrialRecord[]): Array<number | null> {
    const values: Array<number | null> = []
    for (let block = 1; block <= VCL_STRUCTURE.BLOCKS; block++) {
        for (const frequent of [true, false]) {
            const times = trials.filter((trial) => trial.stage === "main" && trial.block === block && trial.frequent === frequent && vclTrialState(trial) === "c").map((trial) => trial.rtMs as number)
            const minimum = frequent ? VCL_THRESHOLDS.BLOCK_MIN_FREQUENT : VCL_THRESHOLDS.BLOCK_MIN_RARE
            values.push(times.length >= minimum ? medianOrNull(times) : null)
        }
    }
    return values
}

function answerCode(answer: VclAnswer | null): string {
    return answer === "P" ? "p" : answer === "U" ? "u" : answer === "D" ? "d" : "-"
}

function time4(value: number | null): string {
    return typeof value === "number" && Number.isFinite(value) ? String(Math.min(9999, Math.max(0, Math.round(value)))).padStart(4, "0") : "----"
}

export function computeValenceContingencySummary(records: readonly VclRecord[]): VclSummary {
    const end = records.find(isVclEnd) ?? null
    const trials = records.filter(isVclTrial)
    const practice = trials.filter((trial) => trial.stage === "practice").sort(byPlace)
    const main = trials.filter((trial) => trial.stage === "main").sort(byPlace)
    const questions = records.filter(isVclQuestion).sort((a, b) => a.position - b.position)
    const split = end && isVclSplit(end.predictorSplit) ? end.predictorSplit : null
    const language: VclLanguage | null = end?.language === "de" || end?.language === "en" ? end.language : null
    const skipped = end?.skipped === true
    const repeat = end?.repeat === true

    const technical = main.filter((trial) => trial.technical !== null)
    const technicalCount = technical.length
    const byCause = (cause: VclTechnical) => technical.filter((trial) => trial.technical === cause).length
    const mainShown = main.length
    const complete = !skipped && mainShown === VCL_STRUCTURE.MAIN_TRIALS

    // the measurement phase per letter string
    const scores = VCL_NONWORD_IDS.map((nonword) => scoreVclNonword(nonword, main))
    const rtMinima = scores.every(vclRtMinimaMet)
    const rtEvaluable = !skipped && rtMinima
    const frequentRt = rtEvaluable ? meanOf(scores.map((score) => score.frequentMedian as number)) : null
    const rareRt = rtEvaluable ? meanOf(scores.map((score) => score.rareMedian as number)) : null
    // the means of medians are multiples of 1/8 ms: their difference is exact
    const rtContrast = frequentRt !== null && rareRt !== null ? rareRt - frequentRt : null

    const errMinima = scores.every(vclErrorMinimaMet)
    const errEvaluable = !skipped && errMinima
    const rate = (errors: number, answers: number) => (answers > 0 ? (errors / answers) * 100 : null)
    const frequentRates = scores.map((score) => rate(score.frequentErrors, score.frequentAnswers))
    const rareRates = scores.map((score) => rate(score.rareErrors, score.rareAnswers))
    const errFrequent = errEvaluable ? round(meanOf(frequentRates as number[]), 2) : null
    const errRare = errEvaluable ? round(meanOf(rareRates as number[]), 2) : null
    const errDelta = errFrequent !== null && errRare !== null ? round(errRare - errFrequent, 2) : null

    // timeouts and early answers in blocks 2 and 3, per pairing
    const measured = main.filter((trial) => (VCL_STRUCTURE.MEASURE_BLOCKS as readonly number[]).includes(trial.block))
    const countFR = (matches: (state: VclTrialState) => boolean) => [true, false].map((frequent) => measured.filter((trial) => trial.frequent === frequent && matches(vclTrialState(trial))).length).join("|")

    // the four questions, coded by the trained category
    const asked = questions.length === VCL_STRUCTURE.QUESTIONS
    const trainedOf = (nonword: VclNonwordId): VclValence | null => (split ? vclTrainedValence(split, nonword) : null)
    const awarenessCorrect = asked && split ? questions.filter((question) => question.answer !== null && question.answer === trainedOf(question.nonword)).length : null
    const awarenessDontKnow = asked ? questions.filter((question) => question.answer === "D").length : null
    const awarenessNoAnswer = asked ? questions.filter((question) => question.answer === null).length : null
    const awarenessAnswers = questions.length > 0
        ? questions.map((question) => `${question.nonword}${trainedOf(question.nonword) ?? "?"}${answerCode(question.answer)}${time4(question.rtMs)}`).join("|")
        : null

    // the contrast split by the questions (v0.18.17): per letter string its
    // difference rare minus frequent, the mean over the strings of a group
    const differenceOf = (nonword: VclNonwordId): number | null => {
        const score = scores.find((entry) => entry.nonword === nonword)
        return score && score.frequentMedian !== null && score.rareMedian !== null ? score.rareMedian - score.frequentMedian : null
    }
    const groupOf = (matches: (question: VclQuestionRecord) => boolean): { contrast: number | null; count: number | null } => {
        if (!asked || !split) return { contrast: null, count: null }
        const strings = questions.filter(matches).map((question) => question.nonword)
        const differences = rtEvaluable ? strings.map(differenceOf).filter((value): value is number => value !== null) : []
        return { contrast: differences.length > 0 && differences.length === strings.length ? round(meanOf(differences), 2) : null, count: strings.length }
    }
    const named = groupOf((question) => question.answer !== null && question.answer !== "D" && question.answer === trainedOf(question.nonword))
    const notNamed = groupOf((question) => question.answer !== null && (question.answer === "D" || question.answer !== trainedOf(question.nonword)))

    // the strings: every prepared trial of a block, shown or not
    const prepared = end && Array.isArray(end.blocks) && end.blocks.length === VCL_STRUCTURE.BLOCKS ? end.blocks : null
    const blockString = (block: number): string | null => {
        const items = prepared?.[block - 1]
        const shown = main.filter((trial) => trial.block === block)
        if (items && items.length > 0) return items.map((item, index) => encodeVclTrial(item, shown.find((trial) => trial.position === index + 1) ?? null)).join("")
        return shown.length > 0 ? shown.map((trial) => encodeVclTrial(trial, trial)).join("") : null
    }
    const practiceItems = end && Array.isArray(end.practice) && end.practice.length > 0 ? end.practice : null
    const trialsPractice = practice.length > 0
        ? (practiceItems ?? practice).map((item, index) => encodeVclTrial(item, practice.find((trial) => trial.position === index + 1) ?? null)).join("")
        : null

    const nonwordTimes = main.map((trial) => trial.nonwordMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const starts = Array.isArray(end?.blockStarts) ? end.blockStarts : []

    return {
        materialVersion: end?.materialVersion ?? vclMaterialVersion(language ?? "en"),
        language,
        predictorSplit: split,
        keyMapping: end && isVclKeyMapping(end.keyMapping) ? end.keyMapping : null,
        seed: end && isSeed(end.seed) ? end.seed : null,
        practiceCorrect: practice.length > 0 ? practice.filter((trial) => vclTrialState(trial) === "c").length : null,
        mainShown,
        complete,
        technicalCount,
        technicalCauses: [byCause("hidden"), byCause("blur"), byCause("window"), byCause("timing")].join("|"),
        rtEvaluable,
        rtReason: skipped ? "skipped" : rtMinima ? "ok" : "tooFew",
        frequentRt,
        rareRt,
        rtContrast,
        rtByNonword: scores.map((score) => `${cell(score.frequentMedian)}|${cell(score.rareMedian)}`).join(";"),
        rtCountsByNonword: scores.map((score) => `${score.frequentRts.length}|${score.rareRts.length}`).join(";"),
        errEvaluable,
        errFrequent,
        errRare,
        errDelta,
        errByNonword: scores.map((_, index) => `${cell(frequentRates[index])}|${cell(rareRates[index])}`).join(";"),
        errCountsByNonword: scores.map((score) => `${score.frequentAnswers}|${score.rareAnswers}`).join(";"),
        timeoutsFR: countFR((state) => state === "t"),
        earlyFR: countFR((state) => state === "e" || state === "f"),
        validFR: countFR((state) => !vclIsTechnicalState(state)),
        preTargetPresses: main.reduce((sum, trial) => sum + (trial.earlyPresses ?? 0), 0),
        blockRts: vclBlockMedians(main).map((value) => cell(value)).join("|"),
        awarenessCorrect,
        awarenessDontKnow,
        awarenessNoAnswer,
        awarenessAnswers,
        rtContrastNamed: named.contrast,
        rtContrastNotNamed: notNamed.contrast,
        namedStrings: named.count,
        notNamedStrings: notNamed.count,
        skipped,
        skipPhase: skipped ? end?.skipPhase ?? null : null,
        repeat,
        durationSec: typeof end?.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.round(end.durationSec) : null,
        blockStarts: starts.length > 0 ? starts.map((value) => (typeof value === "number" && Number.isFinite(value) ? String(Math.round(value)) : "-")).join("|") : null,
        nonwordMsMedian: round(medianOrNull(nonwordTimes), 1),
        qualityExclude: skipped || repeat || !complete || technicalCount > VCL_THRESHOLDS.MAX_TECHNICAL,
        suspectCount: 0,
        timeoutRate: 0,
        trialsPractice,
        trialsB1: blockString(1),
        trialsB2: blockString(2),
        trialsB3: blockString(3)
    }
}

// --- the class view --------------------------------------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person of the main figure and the headline: the RT contrast, not left out
export function vclRtQualifies(summary: Record<string, unknown>): boolean {
    return summary.rtEvaluable === true && summary.qualityExclude !== true && isFiniteNumber(summary.rtContrast) && isFiniteNumber(summary.frequentRt) && isFiniteNumber(summary.rareRt)
}

// a person of the error figure
export function vclErrQualifies(summary: Record<string, unknown>): boolean {
    return summary.errEvaluable === true && summary.qualityExclude !== true && isFiniteNumber(summary.errFrequent) && isFiniteNumber(summary.errRare)
}

// the combined view: the persons valid for both measures
export function vclBothQualify(summary: Record<string, unknown>): boolean {
    return vclRtQualifies(summary) && vclErrQualifies(summary)
}

// "a|b" into two numbers (null where unreadable or "-")
export function vclParsePair(value: unknown): [number | null, number | null] {
    const parts = typeof value === "string" ? value.split("|") : []
    const read = (part: string | undefined) => {
        if (part === undefined || part === "" || part === "-") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    }
    return [read(parts[0]), read(parts[1])]
}

// the six block values of a person (b1 frequent, b1 rare, ..., b3 rare)
export function vclParseBlockRts(value: unknown): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length: VCL_STRUCTURE.BLOCKS * 2 }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "-") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// a person of the block curve: all six block values
export function vclBlocksQualify(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true && vclParseBlockRts(summary.blockRts).every((value) => value !== null)
}

// the share (percent) of timeouts or early answers among the technically
// valid trials of blocks 2 and 3, per pairing (index 0 frequent, 1 rare)
export function vclShareOf(summary: Record<string, unknown>, key: "timeoutsFR" | "earlyFR", index: 0 | 1): number | null {
    const counts = vclParsePair(summary[key])
    const valid = vclParsePair(summary.validFR)
    const count = counts[index]
    const of = valid[index]
    return count !== null && of !== null && of > 0 ? (count / of) * 100 : null
}

// the persons of the omissions figure: a run with technically valid trials in blocks 2 and 3
export function vclOmissionsQualify(summary: Record<string, unknown>): boolean {
    if (summary.qualityExclude === true) return false
    const valid = vclParsePair(summary.validFR)
    return valid[0] !== null && valid[0] > 0 && valid[1] !== null && valid[1] > 0
}

export interface VclAwarenessEntry {
    nonword: VclNonwordId
    trained: VclValence | null
    answer: VclAnswer | null
    rtMs: number | null
    // the answer names the trained category (the erratum's coding)
    fits: boolean | null
}

const AWARENESS_PATTERN = /^([a-d])([PU?])([pud-])(\d{4}|-{4})$/

// the four questions of a person back from the summary, in question order
export function vclAwarenessEntries(value: unknown): VclAwarenessEntry[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): VclAwarenessEntry[] => {
        const match = AWARENESS_PATTERN.exec(part)
        if (!match) return []
        const trained = match[2] === "?" ? null : match[2] as VclValence
        const answer: VclAnswer | null = match[3] === "p" ? "P" : match[3] === "u" ? "U" : match[3] === "d" ? "D" : null
        return [{
            nonword: match[1] as VclNonwordId,
            trained,
            answer,
            rtMs: match[4] === "----" ? null : Number(match[4]),
            fits: trained === null || answer === null || answer === "D" ? null : answer === trained
        }]
    })
}

// the class totals of the questions: answers that name the trained
// category, the other category, "don't know" and no answer
export function vclAwarenessTotals(summaries: ReadonlyArray<Record<string, unknown>>): { fits: number; other: number; dontKnow: number; none: number } {
    const totals = { fits: 0, other: 0, dontKnow: 0, none: 0 }
    for (const summary of summaries) {
        for (const entry of vclAwarenessEntries(summary.awarenessAnswers)) {
            if (entry.answer === null) totals.none += 1
            else if (entry.answer === "D") totals.dontKnow += 1
            else if (entry.fits === true) totals.fits += 1
            else totals.other += 1
        }
    }
    return totals
}

// --- rehearsal -----------------------------------------------------------------------------

export interface VclSimulationProfile {
    // the typical time of a correct answer in a frequent pairing (ms)
    baseRt: number
    // the extra time in a rare pairing (ms; can be 0 or negative)
    effect: number
    // the chance of the wrong category in a frequent pairing, and its extra in a rare one
    errFrequent: number
    errRareExtra: number
    // the chance of no answer within 1.8 s, and of an answer under 200 ms
    timeout: number
    early: number
    // the chance that a question names the trained category
    aware: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

// a plausible person: answers around 550-750 ms, a few tens of ms slower in
// rare pairings for most (some none or the other way round), a few errors,
// now and then a person with many timeouts (too few times for a contrast)
export function drawVclSimulationProfile(random: () => number): VclSimulationProfile {
    const slow = random() < 0.06
    return {
        baseRt: 560 + 180 * random(),
        effect: 18 + 22 * gaussian(random),
        errFrequent: 0.02 + 0.04 * random(),
        errRareExtra: 0.01 + 0.04 * random(),
        timeout: slow ? 0.35 : 0.004 + 0.012 * random(),
        early: random() < 0.15 ? 0.02 : 0.002,
        aware: 0.35 + 0.5 * random()
    }
}

// a complete simulated run (12 practice trials, 144 main trials and the four questions), as the runner records it
export function simulateVclRecords(random: () => number, profile: VclSimulationProfile, options: { assignment: VclAssignment; language?: VclLanguage; seed?: number }): VclRecord[] {
    const seed = options.seed !== undefined && isSeed(options.seed) ? options.seed : drawSeed(random)
    const plan = buildVclRunPlan(seed, options.assignment.predictorSplit)
    const language: VclLanguage = options.language === "de" ? "de" : "en"
    const records: VclRecord[] = []
    let clock = 0
    const trial = (item: VclItem, stage: VclStage, block: number, position: number) => {
        const valence = vclValenceOfTarget(item.target)
        const rare = stage === "main" && !item.frequent
        const learning = stage === "main" && block === 1 ? 0.5 : 1
        let response: VclValence | null = valence
        let rtMs: number | null = null
        const roll = random()
        if (roll < profile.timeout) {
            response = null
        } else if (roll < profile.timeout + profile.early) {
            rtMs = 120 + Math.round(random() * 75)
        } else {
            const extra = rare ? profile.effect * learning : 0
            rtMs = Math.round(Math.max(VCL_THRESHOLDS.RT_MIN_MS + 30, Math.min(VCL_THRESHOLDS.RT_MAX_MS - 40, profile.baseRt * Math.exp(0.16 * gaussian(random)) + extra + (stage === "practice" ? 80 : 0))))
        }
        if (response !== null && random() < profile.errFrequent + (rare ? profile.errRareExtra * learning : 0)) response = valence === "P" ? "U" : "P"
        const fixationAt = clock
        const targetAt = fixationAt + VCL_TIMING.FIXATION_MS + VCL_TIMING.NONWORD_MS
        clock = targetAt + (rtMs ?? VCL_TIMING.TARGET_LIMIT_MS) + VCL_TIMING.FEEDBACK_MS + VCL_TIMING.BLANK_MS
        records.push({
            kind: "trial", stage, isPractice: stage === "practice", block, position, nonword: item.nonword, target: item.target, frequent: item.frequent,
            response: rtMs === null ? null : response, rtMs, method: rtMs === null ? null : "key", technical: null,
            earlyPresses: random() < 0.03 ? 1 : 0, nonwordMs: Math.round(250 + 6 * gaussian(random)),
            fixationAt, targetAt, answerAt: rtMs === null ? null : targetAt + rtMs
        })
    }
    plan.practice.forEach((item, index) => trial(item, "practice", 0, index + 1))
    clock = 0
    const blockStarts: number[] = []
    plan.blocks.forEach((items, blockIndex) => {
        blockStarts.push(Math.round(clock / 1000))
        items.forEach((item, index) => trial(item, "main", blockIndex + 1, index + 1))
        clock += 8000
    })
    plan.questionOrder.forEach((nonword, index) => {
        const trained = vclTrainedValence(options.assignment.predictorSplit, nonword)
        const roll = random()
        const answer: VclAnswer | null = roll < profile.aware ? trained : roll < profile.aware + 0.2 ? "D" : roll < 0.97 ? (trained === "P" ? "U" : "P") : null
        records.push({ kind: "question", nonword, position: index + 1, answer, rtMs: answer === null ? null : 1400 + Math.round(random() * 2600), resets: 0 })
    })
    records.push({
        kind: "end",
        language,
        materialVersion: vclMaterialVersion(language),
        predictorSplit: options.assignment.predictorSplit,
        keyMapping: options.assignment.keyMapping,
        seed,
        practice: plan.practice,
        blocks: plan.blocks,
        questionOrder: plan.questionOrder,
        skipped: false,
        skipPhase: null,
        repeat: false,
        durationSec: Math.round(clock / 1000) + 25,
        blockStarts
    })
    return records
}

// "Simulate class": every synthetic student is a fresh complete run of the
// split and key side the session assigned (applyAssignmentToSummary has set
// the summary's predictorSplit and keyMapping), scored by the task's own
// summary, so the medians, the contrasts, the trial strings and the coded
// questions agree. The seed's material language is kept.
export function reconcileSimulatedValenceContingencySummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const language: VclLanguage = seed.language === "de" ? "de" : "en"
    const assignment = vclAssignmentFrom({ predictorSplit: variant.predictorSplit, keyMapping: variant.keyMapping }, random)
    const records = simulateVclRecords(random, drawVclSimulationProfile(random), { assignment, language, seed: drawSeed(random) })
    return { ...computeValenceContingencySummary(records) }
}
