// Probabilistic category learning: weather prediction (weather_prediction,
// v0.17.7): the assignment of the symbols and the answer side, the prepared
// sequence of combinations and weather, the run kept in the tab, the
// records, the per-person summary with the encoded trial strings, the
// helpers of the class view and the simulation reconciler. Shared by the
// runner (weather_prediction.tsx), the presenter, the rehearsal and the unit
// tests; no React.
//
// The sequence: for the lower code of each of the seven complementary pairs
// (0001/1110, 0010/1101, 0011/1100, 0100/1011, 0101/1010, 0110/1001,
// 0111/1000) a random order of 8 outcomes with its tabled number of sunny
// ones; the complement takes the opposite weather at every occurrence.
// Occurrences 1-2 of every combination go to block 1, 3-4 to block 2, and so
// on, so every block holds each combination twice and 14 sunny and 14 rainy
// outcomes, and every combination keeps its exact total. Each block is then
// shuffled: never the same combination twice in a row and at most four
// equal outcomes in a row, across the pauses too. Everything is fixed from
// one seed before the start; an answer never changes or repeats an outcome.
//
// Per person (main trials only): the choice of the more frequent category
// per block = answers naming the tabled majority / technically valid, timely
// answered trials of the twelve combinations with a majority (null below 18
// in a block, never 0), whatever the weather of that trial; the weather hits
// per block and overall = answers matching the prepared weather / valid
// timely answers, ties included. A complete run (all 112 shown, not ended,
// not interrupted) with at least 18 such answers in every block has a
// learning curve and the difference block 4 minus block 1 (points); a
// complete run with at least 84 valid answers enters the weather view. The
// two 50/50 combinations get no majority score; their answers are counted.
// Aborted, interrupted and repeated runs carry qualityExclude: out of every
// class figure, counted apart. Nobody is excluded for low accuracy or a
// falling curve.

import type { TaskRunContext } from "./runContext"
import { WP_CUE_MAPPINGS, WP_STRUCTURE, WP_SUN_SIDES, WP_THRESHOLDS, WP_TIMING } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, isSeed, seededRandom, type SequenceConstraints } from "./taskSequence"
import {
    complementOf,
    isTieCode,
    isWpCueMapping,
    WP_COMBINATIONS,
    wpCombinationByCode,
    wpMaterialVersion,
    type WpCueMapping,
    type WpWeather
} from "./weatherPredictionMaterials"

export type WpSide = "left" | "right"

// --- the assignment ----------------------------------------------------------------

export interface WpAssignment {
    cueMapping: WpCueMapping
    sunSide: WpSide
}

export function isWpSunSide(value: unknown): value is WpSide {
    return value === "left" || value === "right"
}

function pick<T>(items: readonly T[], random: () => number): T {
    return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

// the server's levels where they are valid; a runner without an assignment
// (a page from before it) draws them itself
export function wpAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): WpAssignment {
    return {
        cueMapping: isWpCueMapping(assignment?.cueMapping) ? assignment.cueMapping : pick(WP_CUE_MAPPINGS, random),
        sunSide: isWpSunSide(assignment?.sunSide) ? assignment.sunSide : pick(WP_SUN_SIDES, random)
    }
}

// the weather an answer area stands for, and the area of a weather
export function weatherOfSide(side: WpSide, sunSide: WpSide): WpWeather {
    return side === sunSide ? "S" : "R"
}

export function sideOfWeather(weather: WpWeather, sunSide: WpSide): WpSide {
    if (weather === "S") return sunSide
    return sunSide === "left" ? "right" : "left"
}

// --- the prepared sequence -------------------------------------------------------------

export interface WpTrialItem {
    // the combination's code (1 to 14)
    code: number
    // the weather prepared for this trial
    outcome: WpWeather
}

export interface WpPracticeItem {
    // the star's screen place (0 to 3)
    place: number
    outcome: WpWeather
}

// the practice: the star once in each place, two sunny and two rainy outcomes
export const WP_PRACTICE_OUTCOMES: readonly WpWeather[] = ["S", "R", "R", "S"]

function shuffled<T>(items: readonly T[], random: () => number): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// per combination its 8 outcomes in the order of its occurrences
export function buildOutcomeSequences(random: () => number = Math.random): Map<number, WpWeather[]> {
    const sequences = new Map<number, WpWeather[]>()
    for (const combination of WP_COMBINATIONS) {
        const complement = complementOf(combination.code)
        if (combination.code > complement) continue
        const lead: WpWeather[] = shuffled(Array.from({ length: WP_STRUCTURE.PER_COMBINATION }, (_, index): WpWeather => (index < combination.sunCount ? "S" : "R")), random)
        sequences.set(combination.code, lead)
        sequences.set(complement, lead.map((outcome): WpWeather => (outcome === "S" ? "R" : "S")))
    }
    return sequences
}

// never the same combination twice in a row; at most four equal outcomes in a row
export const WP_SEQUENCE_CONSTRAINTS: SequenceConstraints<WpTrialItem> = {
    noRepeat: [(item) => item.code],
    runs: [{ value: (item) => item.outcome, maxRun: WP_STRUCTURE.MAX_OUTCOME_RUN }]
}

// the four blocks of 28: block b holds the occurrences 2b-1 and 2b of every
// combination, shuffled under the rules, across the pause to the block before
export function buildWpBlocks(random: () => number = Math.random): WpTrialItem[][] {
    const sequences = buildOutcomeSequences(random)
    const blocks: WpTrialItem[][] = []
    for (let block = 0; block < WP_STRUCTURE.BLOCKS; block++) {
        const items: WpTrialItem[] = []
        for (const combination of WP_COMBINATIONS) {
            const outcomes = sequences.get(combination.code) ?? []
            for (let occurrence = 0; occurrence < WP_STRUCTURE.PER_COMBINATION_PER_BLOCK; occurrence++) {
                items.push({ code: combination.code, outcome: outcomes[block * WP_STRUCTURE.PER_COMBINATION_PER_BLOCK + occurrence] })
            }
        }
        const prefix = blocks.length > 0 ? blocks[blocks.length - 1].slice(-WP_STRUCTURE.MAX_OUTCOME_RUN) : []
        blocks.push(arrangeSequence(items, WP_SEQUENCE_CONSTRAINTS, random, { prefix }))
    }
    return blocks
}

// the four practice trials: the star in each place once (a random order),
// the outcomes sun, rain, rain, sun
export function buildWpPractice(random: () => number = Math.random): WpPracticeItem[] {
    const places = shuffled([0, 1, 2, 3], random)
    return places.map((place, index) => ({ place, outcome: WP_PRACTICE_OUTCOMES[index] }))
}

export interface WpPreparedRun {
    practice: WpPracticeItem[]
    blocks: WpTrialItem[][]
}

// the whole run from one seed: the same seed gives the same run on every device
export function buildWpRun(seed: number): WpPreparedRun {
    const random = seededRandom(seed)
    const practice = buildWpPractice(random)
    const blocks = buildWpBlocks(random)
    return { practice, blocks }
}

// --- the run kept in the tab -------------------------------------------------------------

// The seed of a run and whether its main part began, kept in the tab's
// sessionStorage: a reload keeps the prepared sequence, and a new start after
// the main part began is a restart (a repeat). In a session the key is the
// scope of the repeat marker (repeatMarker.ts): the session, its run and the
// rehearsal lane, so a reset of the session or another session in the same
// tab starts clean (a new seed, no restart). /try keys it by the page. In a
// session the seed stays after the end of the run as well: a later start in
// the same session run sees the same outcomes (never drawn anew after an end).
export const WP_RUN_STORAGE_PREFIX = "classperiment.wp-run:"

export function wpRunStorageKey(context: TaskRunContext | null | undefined, path: string): string {
    if (context?.kind === "session" && context.sessionCode) {
        return `${WP_RUN_STORAGE_PREFIX}session:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
    }
    return `${WP_RUN_STORAGE_PREFIX}path:${path}`
}

export interface WpStoredRun {
    seed: number
    // the main part began: a new start of the runner is a restart
    started: boolean
}

export function parseWpStoredRun(raw: string | null | undefined): WpStoredRun | null {
    if (!raw) return null
    try {
        const parsed = JSON.parse(raw) as Partial<WpStoredRun> | null
        return parsed && isSeed(parsed.seed) ? { seed: parsed.seed, started: parsed.started === true } : null
    } catch {
        return null
    }
}

// the tab's storage as far as the run needs it (sessionStorage; the tests pass their own)
export type WpRunStore = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">

export function wpWriteRun(store: WpRunStore | null, key: string, run: WpStoredRun): void {
    try {
        store?.setItem(key, JSON.stringify(run))
    } catch {
        // blocked or full: the seed lives in memory only (a reload draws again)
    }
}

export function wpClearRun(store: WpRunStore | null, key: string): void {
    try {
        store?.removeItem(key)
    } catch {
        // blocked: nothing stored
    }
}

// the run a runner starts with: the seed stored under this run's key (a
// reload keeps it; a restart when its main part had begun), else a new
// seed, stored, while the entries of other runs in the tab go
export function wpLoadRun(store: WpRunStore | null, key: string, draw: () => number = drawSeed): { seed: number; reloadRestart: boolean } {
    let stored: WpStoredRun | null = null
    try {
        stored = parseWpStoredRun(store?.getItem(key))
    } catch {
        stored = null
    }
    if (stored) return { seed: stored.seed, reloadRestart: stored.started }
    const seed = draw()
    try {
        for (let index = (store?.length ?? 0) - 1; index >= 0; index--) {
            const name = store?.key(index)
            if (name && name !== key && name.startsWith(WP_RUN_STORAGE_PREFIX)) store?.removeItem(name)
        }
    } catch {
        // blocked: nothing to tidy
    }
    wpWriteRun(store, key, { seed, started: false })
    return { seed, reloadRestart: false }
}

// a repeat (prior learning experience): the session run's marker on the
// device, or a restart after a reload in a session; /try has no class and no flag
export function wpIsRepeat(context: TaskRunContext | null | undefined, markerSet: boolean, reloadRestart: boolean): boolean {
    if (context?.kind !== "session") return false
    return markerSet || reloadRestart
}

// --- records -------------------------------------------------------------------------------

export type WpPhase = "practice" | "main"
// an answer in time, no answer within 2.5 s, or the trial on screen when the
// run was interrupted (technically invalid, never shown again)
export type WpResult = "answer" | "timeout" | "technical"
// what interrupted a run: a hidden page, another window in front, a change
// of the window width (resizing, rotating a phone), the browser zoom or the
// pinch zoom
export type WpInterruptReason = "hidden" | "blur" | "width" | "zoom" | "pinch"
// a switch to another tab or app blurs the window just before the page is
// hidden (Page Lifecycle: active, passive, hidden): a hidden page within
// this time of an interruption by "blur" makes its cause "hidden"; another
// window in front of a page that stays visible keeps "blur"
export const WP_BLUR_TO_HIDDEN_MS = 1000
export function wpCauseAfterHidden(reason: WpInterruptReason, msSinceInterruption: number): WpInterruptReason {
    return reason === "blur" && msSinceInterruption >= 0 && msSinceInterruption <= WP_BLUR_TO_HIDDEN_MS ? "hidden" : reason
}
export type WpInputMethod = "key" | "touch" | "mouse" | "pen"
// where a run was ended with "End task"
export type WpRunPhase = "start" | "practice" | "main" | "pause"

export interface WpTrialRecord {
    kind: "trial"
    phase: WpPhase
    isPractice: boolean
    // the block (1 to 4); 0 in the practice
    block: number
    // 1-based place within the block or the practice
    position: number
    // the combination (1 to 14); 0 in the practice
    code: number
    // the star's place (0 to 3) in the practice, else null
    place: number | null
    // the weather prepared for the trial
    outcome: WpWeather
    result: WpResult
    response: WpWeather | null
    // from the onset of the cards; only for an answer
    rtMs: number | null
    inputMethod: WpInputMethod | null
    // presses within 150 ms of the onset or while the other key was held (ignored)
    earlyPresses: number
    technicalReason: WpInterruptReason | null
}

export interface WpEndRecord {
    kind: "end"
    materialVersion: string
    uiLanguage: string | null
    cueMapping: string
    sunSide: WpSide
    seed: number
    // the prepared main sequence (4 x 28), so trials never shown are recorded too
    blocks: WpTrialItem[][]
    aborted: boolean
    abortPhase: WpRunPhase | null
    // the run ended at an interruption during a main trial (fixation to blank)
    interrupted: boolean
    interruptReason: WpInterruptReason | null
    // the main trial on screen then (1 to 112)
    interruptTrial: number | null
    // a later start on this device: the repeat marker of the session run,
    // or a reload of an unfinished run in this tab (reloadRestart)
    repeat: boolean
    reloadRestart: boolean
    // from "Start 112 predictions" to the end of the run
    durationSec: number | null
}

export type WpRecord = WpTrialRecord | WpEndRecord

export function isWpTrial(record: WpRecord): record is WpTrialRecord {
    return record.kind === "trial"
}

export function isWpEnd(record: WpRecord): record is WpEndRecord {
    return record.kind === "end"
}

// --- the trial strings (CSV) ---------------------------------------------------------------

// A main trial: the combination as one hex digit (8·c1 + 4·c2 + 2·c3 + c4,
// 1 to e), the prepared weather (S sun, R rain), then the answer: S or R
// with the time from the cards' onset in ms ("3SR812"), - no answer within
// 2.5 s, x technically invalid (the trial on screen at an interruption), .
// not shown (the run ended before it). A practice trial: p, the star's place
// (1 to 4), the weather, the answer ("p2RS903"). Trials are separated by |;
// block and place are the string and the position in it.
function answerCode(trial: Pick<WpTrialRecord, "result" | "response" | "rtMs"> | null): string {
    if (!trial) return "."
    if (trial.result === "technical") return "x"
    if (trial.result === "timeout" || !trial.response) return "-"
    const rt = typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs) ? String(Math.max(0, Math.round(trial.rtMs))) : "0"
    return `${trial.response}${rt}`
}

export function encodeMainTrial(item: WpTrialItem, trial: Pick<WpTrialRecord, "result" | "response" | "rtMs"> | null): string {
    return `${item.code.toString(16)}${item.outcome}${answerCode(trial)}`
}

export function encodePracticeTrial(trial: Pick<WpTrialRecord, "place" | "outcome" | "result" | "response" | "rtMs">): string {
    return `p${(trial.place ?? 0) + 1}${trial.outcome}${answerCode(trial)}`
}

export type WpDecodedState = "answer" | "timeout" | "technical" | "notShown"

export interface WpDecodedTrial {
    // the combination (1 to 14), null in the practice
    code: number | null
    // the star's place (0 to 3) in the practice, else null
    place: number | null
    outcome: WpWeather
    state: WpDecodedState
    response: WpWeather | null
    rtMs: number | null
}

const TRIAL_PATTERN = /^(?:([1-9a-e])|p([1-4]))([SR])(?:([SR])(\d{1,5})|([-x.]))$/

// a trial string of the summary back into its trials (the guide documents
// the format); unreadable entries are left out
export function decodeWpTrials(value: unknown): WpDecodedTrial[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): WpDecodedTrial[] => {
        const match = TRIAL_PATTERN.exec(part)
        if (!match) return []
        const state: WpDecodedState = match[4] ? "answer" : match[6] === "-" ? "timeout" : match[6] === "x" ? "technical" : "notShown"
        return [{
            code: match[1] ? parseInt(match[1], 16) : null,
            place: match[2] ? Number(match[2]) - 1 : null,
            outcome: match[3] as WpWeather,
            state,
            response: state === "answer" ? match[4] as WpWeather : null,
            rtMs: state === "answer" ? Number(match[5]) : null
        }]
    })
}

// --- the summary -------------------------------------------------------------------------------

export interface WpSummary {
    materialVersion: string
    uiLanguage: string | null
    // the symbols of the internal cues 1-4 and the side of "Sun" (the
    // assignment; the CSV's assigned_* columns carry the same)
    cueMapping: string | null
    sunSide: WpSide | null
    // the seed of the prepared sequence (generator weather-own-v1)
    seed: number | null
    // the four practice trials were done (not scored)
    practiced: boolean
    // main trials shown (answered, timed out or technically invalid)
    mainShown: number
    // all 112 shown, not ended, not interrupted
    complete: boolean
    // the choice of the more frequent category per block (percent; null
    // below 18 answered non-tie trials or for a block not fully shown)
    majB1: number | null
    majB2: number | null
    majB3: number | null
    majB4: number | null
    // block 4 minus block 1 (points), only with a learning curve
    majDelta: number | null
    curveEvaluable: boolean
    // per block: answered non-tie trials and their majority choices ("23|24|22|24")
    nonTieValidByBlock: string
    majCorrectByBlock: string
    // the weather hits per block and overall (percent of the valid answers, ties included)
    weatherB1: number | null
    weatherB2: number | null
    weatherB3: number | null
    weatherB4: number | null
    weatherPct: number | null
    weatherHits: number
    weatherValid: number
    // complete with at least 84 valid answers
    weatherEvaluable: boolean
    // no answer within 2.5 s per block ("0|1|0|2") and in all
    omissionsByBlock: string
    omissions: number
    // the trial on screen at an interruption (0 or 1)
    technicalCount: number
    // the answers on the two 50/50 combinations: sun|rain|none of 8
    tie0110: string
    tie1001: string
    // the median time of the valid answers (ms; not a class figure)
    medianRtMs: number | null
    earlyPresses: number
    aborted: boolean
    abortPhase: WpRunPhase | null
    interrupted: boolean
    // the result page's held line for an interrupted run (TASK_HELD_INTERRUPTED_KEYS)
    studyInterrupted: boolean
    interruptReason: WpInterruptReason | null
    interruptTrial: number | null
    repeat: boolean
    reloadRestart: boolean
    durationSec: number | null
    // read by the server (qualityExclusion.ts): aborted, interrupted and
    // repeated runs stay out of every class figure and are counted apart
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
    // the trials in their order (encodeMainTrial, encodePracticeTrial)
    trialsPractice: string | null
    trialsB1: string | null
    trialsB2: string | null
    trialsB3: string | null
    trialsB4: string | null
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

function percentOf(count: number, of: number): number | null {
    return of > 0 ? round((count / of) * 100, 1) : null
}

const byPlace = (a: WpTrialRecord, b: WpTrialRecord) => (a.block - b.block) || (a.position - b.position)

export interface WpBlockScore {
    block: number
    shown: number
    // all 28 shown, none technically invalid
    full: boolean
    nonTieValid: number
    majCorrect: number
    valid: number
    hits: number
    omissions: number
    technical: number
}

export function scoreWpBlock(block: number, trials: readonly WpTrialRecord[]): WpBlockScore {
    const answered = trials.filter((trial) => trial.result === "answer" && trial.response !== null)
    const nonTie = answered.filter((trial) => !isTieCode(trial.code))
    const technical = trials.filter((trial) => trial.result === "technical").length
    return {
        block,
        shown: trials.length,
        full: trials.length === WP_STRUCTURE.BLOCK_TRIALS && technical === 0,
        nonTieValid: nonTie.length,
        majCorrect: nonTie.filter((trial) => trial.response === wpCombinationByCode(trial.code)?.majority).length,
        valid: answered.length,
        hits: answered.filter((trial) => trial.response === trial.outcome).length,
        omissions: trials.filter((trial) => trial.result === "timeout").length,
        technical
    }
}

function tieString(trials: readonly WpTrialRecord[], code: number): string {
    const own = trials.filter((trial) => trial.code === code && trial.result !== "technical")
    const sun = own.filter((trial) => trial.result === "answer" && trial.response === "S").length
    const rain = own.filter((trial) => trial.result === "answer" && trial.response === "R").length
    const none = own.filter((trial) => trial.result === "timeout").length
    return `${sun}|${rain}|${none}`
}

export function computeWeatherPredictionSummary(records: readonly WpRecord[]): WpSummary {
    const end = records.find(isWpEnd) ?? null
    const trials = records.filter(isWpTrial)
    const practice = trials.filter((trial) => trial.phase === "practice").sort(byPlace)
    const main = trials.filter((trial) => trial.phase === "main").sort(byPlace)
    const aborted = end?.aborted === true
    const interrupted = end?.interrupted === true
    const repeat = end?.repeat === true

    const scores = Array.from({ length: WP_STRUCTURE.BLOCKS }, (_, index) => scoreWpBlock(index + 1, main.filter((trial) => trial.block === index + 1)))
    const technicalCount = main.filter((trial) => trial.result === "technical").length
    const complete = !aborted && !interrupted && main.length === WP_STRUCTURE.MAIN_TRIALS && technicalCount === 0
    const majorityRate = (score: WpBlockScore) => (score.full && score.nonTieValid >= WP_THRESHOLDS.MIN_NON_TIE_PER_BLOCK ? percentOf(score.majCorrect, score.nonTieValid) : null)
    const majority = scores.map(majorityRate)
    const curveEvaluable = complete && majority.every((value) => value !== null)
    const weather = scores.map((score) => (score.full ? percentOf(score.hits, score.valid) : null))
    const weatherValid = scores.reduce((sum, score) => sum + score.valid, 0)
    const weatherHits = scores.reduce((sum, score) => sum + score.hits, 0)
    const rts = main.filter((trial) => trial.result === "answer" && typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs)).map((trial) => trial.rtMs as number)

    // the strings: every prepared trial of a block, shown or not
    const prepared = end && Array.isArray(end.blocks) && end.blocks.length === WP_STRUCTURE.BLOCKS ? end.blocks : null
    const blockString = (block: number): string | null => {
        const items = prepared?.[block - 1]
        const shown = main.filter((trial) => trial.block === block)
        if (items && items.length > 0) {
            return items.map((item, index) => encodeMainTrial(item, shown.find((trial) => trial.position === index + 1) ?? null)).join("|")
        }
        return shown.length > 0 ? shown.map((trial) => encodeMainTrial({ code: trial.code, outcome: trial.outcome }, trial)).join("|") : null
    }

    return {
        materialVersion: end?.materialVersion ?? wpMaterialVersion(end?.uiLanguage),
        uiLanguage: end?.uiLanguage ?? null,
        cueMapping: end && isWpCueMapping(end.cueMapping) ? end.cueMapping : null,
        sunSide: end && isWpSunSide(end.sunSide) ? end.sunSide : null,
        seed: end && isSeed(end.seed) ? end.seed : null,
        practiced: practice.length === WP_STRUCTURE.PRACTICE_TRIALS,
        mainShown: main.length,
        complete,
        majB1: majority[0],
        majB2: majority[1],
        majB3: majority[2],
        majB4: majority[3],
        majDelta: curveEvaluable && majority[0] !== null && majority[3] !== null ? round(majority[3] - majority[0], 1) : null,
        curveEvaluable,
        nonTieValidByBlock: scores.map((score) => score.nonTieValid).join("|"),
        majCorrectByBlock: scores.map((score) => score.majCorrect).join("|"),
        weatherB1: weather[0],
        weatherB2: weather[1],
        weatherB3: weather[2],
        weatherB4: weather[3],
        weatherPct: percentOf(weatherHits, weatherValid),
        weatherHits,
        weatherValid,
        weatherEvaluable: complete && weatherValid >= WP_THRESHOLDS.MIN_WEATHER_VALID,
        omissionsByBlock: scores.map((score) => score.omissions).join("|"),
        omissions: scores.reduce((sum, score) => sum + score.omissions, 0),
        technicalCount,
        tie0110: tieString(main, 6),
        tie1001: tieString(main, 9),
        medianRtMs: round(medianOrNull(rts), 0),
        earlyPresses: main.reduce((sum, trial) => sum + (trial.earlyPresses ?? 0), 0),
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        interrupted,
        studyInterrupted: interrupted,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        interruptTrial: interrupted ? end?.interruptTrial ?? null : null,
        repeat,
        reloadRestart: end?.reloadRestart === true,
        durationSec: typeof end?.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.round(end.durationSec) : null,
        qualityExclude: aborted || interrupted || repeat || !complete,
        suspectCount: 0,
        timeoutRate: 0,
        trialsPractice: practice.length > 0 ? practice.map(encodePracticeTrial).join("|") : null,
        trialsB1: blockString(1),
        trialsB2: blockString(2),
        trialsB3: blockString(3),
        trialsB4: blockString(4)
    }
}

// --- the class view -------------------------------------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person of the learning curve: a complete run with at least 18 answered
// non-tie trials in every block, not left out
export function wpCurveQualifies(summary: Record<string, unknown>): boolean {
    return summary.curveEvaluable === true && summary.qualityExclude !== true
}

// a person of the weather view: a complete run with at least 84 valid answers
export function wpWeatherQualifies(summary: Record<string, unknown>): boolean {
    return summary.weatherEvaluable === true && summary.qualityExclude !== true
}

// "a|b|c|d" into whole counts (null where unreadable)
export function wpParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const number = Number(parts[index])
        return parts[index] !== undefined && parts[index] !== "" && Number.isInteger(number) && number >= 0 ? number : null
    })
}

export interface WpBlockCounts {
    // answered trials of the twelve combinations with a majority
    answeredNonTie: Array<number | null>
    // no answer within 2.5 s (all combinations)
    omissions: Array<number | null>
    // the answers on the two 50/50 combinations
    tieSun: Array<number | null>
    tieRain: Array<number | null>
    tieNone: Array<number | null>
}

// the class totals of a person per block, from the trial strings
export function wpBlockCounts(summary: Record<string, unknown>): WpBlockCounts {
    const counts: WpBlockCounts = { answeredNonTie: [], omissions: [], tieSun: [], tieRain: [], tieNone: [] }
    for (let block = 1; block <= WP_STRUCTURE.BLOCKS; block++) {
        const trials = decodeWpTrials(summary[`trialsB${block}`])
        if (trials.length === 0) {
            for (const key of Object.keys(counts) as Array<keyof WpBlockCounts>) counts[key].push(null)
            continue
        }
        const ties = trials.filter((trial) => trial.code !== null && isTieCode(trial.code))
        counts.answeredNonTie.push(trials.filter((trial) => trial.state === "answer" && trial.code !== null && !isTieCode(trial.code)).length)
        counts.omissions.push(trials.filter((trial) => trial.state === "timeout").length)
        counts.tieSun.push(ties.filter((trial) => trial.state === "answer" && trial.response === "S").length)
        counts.tieRain.push(ties.filter((trial) => trial.state === "answer" && trial.response === "R").length)
        counts.tieNone.push(ties.filter((trial) => trial.state === "timeout").length)
    }
    return counts
}

// the persons of the learning curve with a higher, the same or a lower
// choice of the more frequent category in block 4 than in block 1
export function wpDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { higher: number; equal: number; lower: number; count: number } {
    let higher = 0
    let equal = 0
    let lower = 0
    for (const summary of summaries) {
        if (!wpCurveQualifies(summary) || !isFiniteNumber(summary.majB1) || !isFiniteNumber(summary.majB4)) continue
        if (summary.majB4 > summary.majB1) higher++
        else if (summary.majB4 < summary.majB1) lower++
        else equal++
    }
    return { higher, equal, lower, count: higher + equal + lower }
}

// --- rehearsal -----------------------------------------------------------------------------

export interface WpSimulationProfile {
    // the chance of choosing the more frequent category in block 1 and its change per block
    start: number
    gain: number
    // the chance of "Sun" on a 50/50 combination
    tieSun: number
    // the chance of no answer within 2.5 s
    timeout: number
    // the typical answer time (ms)
    rtMs: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

function simulatedTime(random: () => number, typical: number): number {
    return Math.max(WP_TIMING.MIN_RT_MS + 30, Math.min(WP_TIMING.RESPONSE_LIMIT_MS - 50, Math.round(typical * Math.exp(0.3 * gaussian(random)))))
}

// a complete simulated run (the practice and 112 main trials) of one person, as the runner records it
export function simulateWpRecords(random: () => number, profile: WpSimulationProfile, options: { assignment: WpAssignment; uiLanguage?: string; seed?: number }): WpRecord[] {
    const seed = options.seed !== undefined && isSeed(options.seed) ? options.seed : drawSeed(random)
    const run = buildWpRun(seed)
    const records: WpRecord[] = []
    run.practice.forEach((item, index) => {
        const response: WpWeather = random() < 0.5 ? "S" : "R"
        records.push({ kind: "trial", phase: "practice", isPractice: true, block: 0, position: index + 1, code: 0, place: item.place, outcome: item.outcome, result: "answer", response, rtMs: simulatedTime(random, profile.rtMs * 1.2), inputMethod: "key", earlyPresses: 0, technicalReason: null })
    })
    run.blocks.forEach((items, blockIndex) => {
        const chance = Math.max(0.3, Math.min(0.97, profile.start + profile.gain * blockIndex))
        items.forEach((item, index) => {
            const base = { kind: "trial" as const, phase: "main" as const, isPractice: false, block: blockIndex + 1, position: index + 1, code: item.code, place: null, outcome: item.outcome, earlyPresses: 0, technicalReason: null }
            if (random() < profile.timeout) {
                records.push({ ...base, result: "timeout", response: null, rtMs: null, inputMethod: null })
                return
            }
            const majority = wpCombinationByCode(item.code)?.majority ?? null
            const response: WpWeather = majority === null
                ? (random() < profile.tieSun ? "S" : "R")
                : (random() < chance ? majority : (majority === "S" ? "R" : "S"))
            records.push({ ...base, result: "answer", response, rtMs: simulatedTime(random, profile.rtMs), inputMethod: "key" })
        })
    })
    const uiLanguage = options.uiLanguage ?? "en"
    records.push({
        kind: "end",
        materialVersion: wpMaterialVersion(uiLanguage),
        uiLanguage,
        cueMapping: options.assignment.cueMapping,
        sunSide: options.assignment.sunSide,
        seed,
        blocks: run.blocks,
        aborted: false,
        abortPhase: null,
        interrupted: false,
        interruptReason: null,
        interruptTrial: null,
        repeat: false,
        reloadRestart: false,
        durationSec: 330 + Math.round(random() * 120)
    })
    return records
}

// a plausible person: block 1 near 52-66 % majority choices, many rising a
// little from block to block, some flat or falling (the curve of 24 non-tie
// trials per block is noisy in any case), a personal
// preference on the 50/50 combinations, now and then a person with many
// omissions (too few answers for a curve in some block)
export function drawWpSimulationProfile(random: () => number): WpSimulationProfile {
    const slow = random() < 0.06
    return {
        start: 0.52 + 0.14 * random(),
        gain: 0.03 + 0.06 * gaussian(random),
        tieSun: 0.3 + 0.4 * random(),
        timeout: slow ? 0.3 : 0.01 + 0.02 * random(),
        rtMs: 800 + 500 * random()
    }
}

// "Simulate class": every synthetic student is a fresh complete run of the
// symbols and the side the session assigned (applyAssignmentToSummary has
// set the summary's cueMapping and sunSide), scored by the task's own
// summary, so the blocks, the weather hits, the 50/50 answers and the trial
// strings agree. The seed's language is kept.
export function reconcileSimulatedWeatherPredictionSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    const assignment = wpAssignmentFrom({ cueMapping: variant.cueMapping, sunSide: variant.sunSide }, random)
    const records = simulateWpRecords(random, drawWpSimulationProfile(random), { assignment, uiLanguage, seed: drawSeed(random) })
    return { ...computeWeatherPredictionSummary(records) }
}

// --- helpers for the result page -------------------------------------------------------------

// the person's own answers per combination (sun, rain, none of 8), from the trial strings
export function wpAnswersByCombination(summary: Pick<WpSummary, "trialsB1" | "trialsB2" | "trialsB3" | "trialsB4">): Map<number, { sun: number; rain: number; none: number }> {
    const answers = new Map<number, { sun: number; rain: number; none: number }>()
    for (const combination of WP_COMBINATIONS) answers.set(combination.code, { sun: 0, rain: 0, none: 0 })
    for (const value of [summary.trialsB1, summary.trialsB2, summary.trialsB3, summary.trialsB4]) {
        for (const trial of decodeWpTrials(value)) {
            if (trial.code === null) continue
            const entry = answers.get(trial.code)
            if (!entry) continue
            if (trial.state === "answer" && trial.response === "S") entry.sun += 1
            else if (trial.state === "answer" && trial.response === "R") entry.rain += 1
            else if (trial.state === "timeout") entry.none += 1
        }
    }
    return answers
}
