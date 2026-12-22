// Affective / evaluative priming (affective_priming): the trial lists, the
// response rules and the scoring, shared by the runner
// (affective_priming.tsx), the rehearsal reconciler and the unit tests.
// Lecture version of evaluative priming (Fazio, Sanbonmatsu, Powell &
// Kardes, 1986) with words only: a prime for 200 ms, an empty word area for
// 100 ms (SOA 300 ms), then the target to classify as positive or negative.
// Within each person a 2 × 2 of prime valence × target valence: 12 practice
// trials, then 3 sections of 32 main trials, 8 of each cell per section.
// Word material: affectivePrimingMaterials.ts; timings and thresholds:
// taskMetadata.ts (AFP_STRUCTURE, AFP_TIMING, AFP_THRESHOLDS).

import { inputToken, type KeyLike } from "../keys"
import { AFP_KEY_MAPPINGS, AFP_STRUCTURE, AFP_THRESHOLDS, AFP_TIMING, type AfpKeyMapping } from "./taskMetadata"
import { medianOrNull, roundOrNull } from "./taskMath"
import { arrangeSequence, longestRun, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { AFP_MATERIAL, type AfpMaterial } from "./affectivePrimingMaterials"

export type AfpValence = "positive" | "negative"
// prime valence, then target valence: PP and NN match, PN and NP do not
export type AfpCell = "PP" | "NN" | "PN" | "NP"
export const AFP_CELLS: readonly AfpCell[] = ["PP", "NN", "PN", "NP"]
export type AfpSide = "F" | "J"

export interface AfpItem {
    cell: AfpCell
    prime: string
    target: string
    primeValence: AfpValence
    targetValence: AfpValence
    // the words' places in their lists (0 to 7; practice 0 or 1)
    primeIndex: number
    targetIndex: number
    // the two valences agree
    match: boolean
}

export function cellOf(primeValence: AfpValence, targetValence: AfpValence): AfpCell {
    if (primeValence === "positive") return targetValence === "positive" ? "PP" : "PN"
    return targetValence === "positive" ? "NP" : "NN"
}

function item(material: { primes: AfpMaterial["primes"]; targets: AfpMaterial["targets"] }, primeValence: AfpValence, primeIndex: number, targetValence: AfpValence, targetIndex: number): AfpItem {
    return {
        cell: cellOf(primeValence, targetValence),
        prime: material.primes[primeValence][primeIndex],
        target: material.targets[targetValence][targetIndex],
        primeValence,
        targetValence,
        primeIndex,
        targetIndex,
        match: primeValence === targetValence
    }
}

const CELL_VALENCES: Record<AfpCell, [AfpValence, AfpValence]> = {
    PP: ["positive", "positive"],
    NN: ["negative", "negative"],
    PN: ["positive", "negative"],
    NP: ["negative", "positive"]
}

// Section r (0, 1, 2): in every cell, prime i is paired with target
// (i + r) mod 8. So every prime and every target appears six times in all,
// every target three times matching and three times mismatching, and no
// pair of words twice.
export function buildSectionItems(section: number, material: AfpMaterial = AFP_MATERIAL): AfpItem[] {
    const size = material.primes.positive.length
    return AFP_CELLS.flatMap((cell) => {
        const [primeValence, targetValence] = CELL_VALENCES[cell]
        return Array.from({ length: size }, (_, index) => item(material, primeValence, index, targetValence, (index + section) % size))
    })
}

// Per cell the practice pairs (first prime, first target), (second prime,
// second target), (first prime, second target) of the practice set.
export function buildPracticeItems(material: AfpMaterial = AFP_MATERIAL): AfpItem[] {
    const practice = { primes: material.practice.primes, targets: material.practice.targets }
    return AFP_CELLS.flatMap((cell) => {
        const [primeValence, targetValence] = CELL_VALENCES[cell]
        return [[0, 0], [1, 1], [0, 1]].map(([primeIndex, targetIndex]) => item(practice, primeValence, primeIndex, targetValence, targetIndex))
    })
}

// at most three equal target valences or equal match conditions in a row,
// and never the same prime or the same target twice in a row
export const AFP_SEQUENCE_CONSTRAINTS: SequenceConstraints<AfpItem> = {
    runs: [
        { value: (entry) => entry.targetValence, maxRun: AFP_STRUCTURE.MAX_RUN },
        { value: (entry) => entry.match, maxRun: AFP_STRUCTURE.MAX_RUN }
    ],
    noRepeat: [(entry) => entry.prime, (entry) => entry.target]
}

export function satisfiesAfpConstraints(order: readonly AfpItem[]): boolean {
    return satisfiesConstraints(order, AFP_SEQUENCE_CONSTRAINTS)
        && longestRun(order, (entry) => entry.targetValence) <= AFP_STRUCTURE.MAX_RUN
        && longestRun(order, (entry) => entry.match) <= AFP_STRUCTURE.MAX_RUN
}

// The whole order of a run, drawn once from one seed: the two practice
// rounds (the same twelve pairs, each round in its own order) and the three
// sections. Independent of the key mapping.
export interface AfpRunPlan {
    seed: number
    practice: AfpItem[][]
    sections: AfpItem[][]
}

export function buildRunPlan(seed: number, material: AfpMaterial = AFP_MATERIAL): AfpRunPlan {
    const random = seededRandom(seed)
    const practiceItems = buildPracticeItems(material)
    const practice = Array.from({ length: AFP_STRUCTURE.PRACTICE_ATTEMPTS }, () => arrangeSequence(practiceItems, AFP_SEQUENCE_CONSTRAINTS, random))
    const sections = Array.from({ length: AFP_STRUCTURE.SECTIONS }, (_, section) => arrangeSequence(buildSectionItems(section, material), AFP_SEQUENCE_CONSTRAINTS, random))
    return { seed, practice, sections }
}

export function isKeyMapping(value: unknown): value is AfpKeyMapping {
    return typeof value === "string" && (AFP_KEY_MAPPINGS as readonly string[]).includes(value)
}

export function drawKeyMapping(random: () => number = Math.random): AfpKeyMapping {
    return random() < 0.5 ? "positiveLeft" : "positiveRight"
}

// F = left, J = right (the shared pad sends the same keys); the runner
// passes the keydown (keys.ts decides the key on any layout), a string is a
// token or a key value
export function sideForKey(key: string | KeyLike): AfpSide | null {
    const token = inputToken(key)
    if (token === "f") return "F"
    if (token === "j") return "J"
    return null
}

export function valenceForSide(side: AfpSide, mapping: AfpKeyMapping): AfpValence {
    const positiveSide: AfpSide = mapping === "positiveLeft" ? "F" : "J"
    return side === positiveSide ? "positive" : "negative"
}

export function sideForValence(valence: AfpValence, mapping: AfpKeyMapping): AfpSide {
    const positiveSide: AfpSide = mapping === "positiveLeft" ? "F" : "J"
    return valence === "positive" ? positiveSide : positiveSide === "F" ? "J" : "F"
}

// why a trial is technically invalid: the page hidden, the window without
// focus, keys and side buttons both used, or a prime or blank phase more
// than 50 ms off its plan
export type AfpTechnical = "hidden" | "blur" | "inputChange" | "timing"

export interface AfpTrial extends AfpItem {
    trialIndex: number
    // 0 = practice, 1 to 3 = sections
    section: number
    isPractice: boolean
    practiceRound: number | null
    // 1-based place within the practice round or the section
    position: number
    // the side answered (F/left or J/right) and its category under the mapping
    side: AfpSide | null
    response: AfpValence | null
    correct: boolean
    // from the measured target onset
    rtMs: number | null
    timeout: boolean
    technical: AfpTechnical | null
    // physical keys or the side buttons
    inputMode: "key" | "rail" | null
    // presses between fixation onset and target onset: ignored, counted
    earlyPresses: number
    // measured prime and blank phases (ms), null when not reached
    primeMs: number | null
    blankMs: number | null
    timestampIso: string
}

export interface AfpEndRecord {
    kind: "end"
    practiceRounds: number
    // correct first answers in time, per practice round
    practiceCorrect: number[]
    keyMapping: AfpKeyMapping
    orderSeed: number
    materialVersion: string
    uiLanguage: string
}

export type AfpRecord = AfpTrial | AfpEndRecord

export function isAfpEndRecord(record: AfpRecord): record is AfpEndRecord {
    return (record as AfpEndRecord).kind === "end"
}

// one category per main trial, in this order: technical, timeout, fast
// (an answer under 200 ms), error, usable
export type AfpOutcome = "technical" | "timeout" | "fast" | "error" | "usable"

export function classifyTrial(trial: Pick<AfpTrial, "technical" | "timeout" | "rtMs" | "correct">): AfpOutcome {
    if (trial.technical !== null) return "technical"
    // the time limit makes a later answer a timeout (the runner does so too)
    if (trial.timeout || trial.rtMs === null || trial.rtMs > AFP_THRESHOLDS.RT_MAX_MS) return "timeout"
    if (trial.rtMs < AFP_THRESHOLDS.RT_MIN_MS) return "fast"
    if (!trial.correct) return "error"
    return "usable"
}

// a practice answer that counts towards the 8 of 12: correct and in time
export function countsAsPracticeCorrect(trial: Pick<AfpTrial, "correct" | "timeout">): boolean {
    return trial.correct && !trial.timeout
}

// practiceFailed: two practice rounds below 8 of 12; incomplete: fewer than
// the 96 main trials; tooFewTrials: fewer than 12 usable reaction times in a cell
export type AfpEffectReason = "practiceFailed" | "incomplete" | "tooFewTrials"

export interface AfpCellCounts {
    technical: number
    timeout: number
    fast: number
    error: number
    usable: number
    // correct first answers among the technically valid trials (fast ones included)
    correct: number
    // technically valid trials: the accuracy's denominator
    valid: number
}

export interface AfpSummary {
    // mismatching minus matching (I − C), ms; null with the reason when the run does not qualify
    primingEffect: number | null
    effectReason: AfpEffectReason | null
    // C: mean of the PP and NN medians; I: mean of the PN and NP medians
    matchRt: number | null
    mismatchRt: number | null
    ppRt: number | null
    nnRt: number | null
    pnRt: number | null
    npRt: number | null
    // correct first answers / technically valid trials, percent
    accPP: number | null
    accNN: number | null
    accPN: number | null
    accNP: number | null
    accuracy: number | null
    ppTechnical: number
    ppTimeout: number
    ppFast: number
    ppError: number
    ppUsable: number
    ppCorrect: number
    nnTechnical: number
    nnTimeout: number
    nnFast: number
    nnError: number
    nnUsable: number
    nnCorrect: number
    pnTechnical: number
    pnTimeout: number
    pnFast: number
    pnError: number
    pnUsable: number
    pnCorrect: number
    npTechnical: number
    npTimeout: number
    npFast: number
    npError: number
    npUsable: number
    npCorrect: number
    // main trials done (technically invalid ones included)
    mainTrials: number
    technicalCount: number
    timeoutCount: number
    fastCount: number
    errorCount: number
    usableCount: number
    // of the technical ones: the timing rule
    timingInvalidCount: number
    earlyPresses: number
    // medians of the measured prime and blank phases of the main trials
    primeMsMedian: number | null
    blankMsMedian: number | null
    keyMapping: AfpKeyMapping | null
    materialVersion: string
    uiLanguage: string | null
    practiceRounds: number
    practiceCorrect1: number | null
    practiceCorrect2: number | null
    practicePassed: boolean
    orderSeed: number | null
}

const CELL_PREFIX: Record<AfpCell, "pp" | "nn" | "pn" | "np"> = { PP: "pp", NN: "nn", PN: "pn", NP: "np" }

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

function finiteMedian(values: Array<number | null>): number | null {
    const numbers = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return roundOrNull(medianOrNull(numbers))
}

export function emptyCellCounts(): AfpCellCounts {
    return { technical: 0, timeout: 0, fast: 0, error: 0, usable: 0, correct: 0, valid: 0 }
}

// the counts and usable reaction times of one cell's main trials
export function tallyCell(trials: readonly AfpTrial[]): { counts: AfpCellCounts; rts: number[] } {
    const counts = emptyCellCounts()
    const rts: number[] = []
    for (const trial of trials) {
        const outcome = classifyTrial(trial)
        counts[outcome] += 1
        if (outcome === "technical") continue
        counts.valid += 1
        // timeouts are not correct; fast correct answers are
        if (outcome !== "timeout" && trial.correct) counts.correct += 1
        if (outcome === "usable") rts.push(trial.rtMs as number)
    }
    return { counts, rts }
}

export function computeAffectivePrimingSummary(records: readonly AfpRecord[]): AfpSummary {
    const trials = records.filter((record): record is AfpTrial => !isAfpEndRecord(record))
    const end = records.find(isAfpEndRecord) ?? null
    const main = trials.filter((trial) => !trial.isPractice)

    const cells = Object.fromEntries(AFP_CELLS.map((cell) => [cell, tallyCell(main.filter((trial) => trial.cell === cell))])) as Record<AfpCell, ReturnType<typeof tallyCell>>
    // medians to 0.5 ms; C, I and the difference to 0.1 ms
    const cellMedian = (cell: AfpCell) => medianOrNull(cells[cell].rts)
    const pp = cellMedian("PP")
    const nn = cellMedian("NN")
    const pn = cellMedian("PN")
    const np = cellMedian("NP")
    const match = pp !== null && nn !== null ? (pp + nn) / 2 : null
    const mismatch = pn !== null && np !== null ? (pn + np) / 2 : null

    const practiceRounds = end?.practiceRounds ?? new Set(trials.filter((trial) => trial.isPractice).map((trial) => trial.practiceRound)).size
    const practiceCorrect = end?.practiceCorrect
        ?? Array.from({ length: practiceRounds }, (_, round) => trials.filter((trial) => trial.isPractice && trial.practiceRound === round + 1 && countsAsPracticeCorrect(trial)).length)
    const practicePassed = practiceCorrect.some((count) => count >= AFP_STRUCTURE.PRACTICE_PASS)

    let effectReason: AfpEffectReason | null = null
    if (main.length === 0 && !practicePassed) effectReason = "practiceFailed"
    else if (main.length < AFP_STRUCTURE.MAIN_TRIALS) effectReason = "incomplete"
    else if (AFP_CELLS.some((cell) => cells[cell].counts.usable < AFP_THRESHOLDS.MIN_USABLE_PER_CELL)) effectReason = "tooFewTrials"

    const totals = emptyCellCounts()
    for (const cell of AFP_CELLS) {
        for (const key of Object.keys(totals) as (keyof AfpCellCounts)[]) totals[key] += cells[cell].counts[key]
    }

    const cellFields = Object.fromEntries(AFP_CELLS.flatMap((cell) => {
        const prefix = CELL_PREFIX[cell]
        const { counts } = cells[cell]
        return [
            [`${prefix}Technical`, counts.technical],
            [`${prefix}Timeout`, counts.timeout],
            [`${prefix}Fast`, counts.fast],
            [`${prefix}Error`, counts.error],
            [`${prefix}Usable`, counts.usable],
            [`${prefix}Correct`, counts.correct]
        ]
    })) as Pick<AfpSummary, "ppTechnical" | "ppTimeout" | "ppFast" | "ppError" | "ppUsable" | "ppCorrect" | "nnTechnical" | "nnTimeout" | "nnFast" | "nnError" | "nnUsable" | "nnCorrect" | "pnTechnical" | "pnTimeout" | "pnFast" | "pnError" | "pnUsable" | "pnCorrect" | "npTechnical" | "npTimeout" | "npFast" | "npError" | "npUsable" | "npCorrect">

    return {
        primingEffect: effectReason === null && match !== null && mismatch !== null ? roundOrNull(mismatch - match, 1) : null,
        effectReason,
        matchRt: roundOrNull(match, 1),
        mismatchRt: roundOrNull(mismatch, 1),
        ppRt: pp,
        nnRt: nn,
        pnRt: pn,
        npRt: np,
        accPP: percentOrNull(cells.PP.counts.correct, cells.PP.counts.valid),
        accNN: percentOrNull(cells.NN.counts.correct, cells.NN.counts.valid),
        accPN: percentOrNull(cells.PN.counts.correct, cells.PN.counts.valid),
        accNP: percentOrNull(cells.NP.counts.correct, cells.NP.counts.valid),
        accuracy: percentOrNull(totals.correct, totals.valid),
        ...cellFields,
        mainTrials: main.length,
        technicalCount: totals.technical,
        timeoutCount: totals.timeout,
        fastCount: totals.fast,
        errorCount: totals.error,
        usableCount: totals.usable,
        timingInvalidCount: main.filter((trial) => trial.technical === "timing").length,
        earlyPresses: main.reduce((sum, trial) => sum + (Number.isFinite(trial.earlyPresses) ? trial.earlyPresses : 0), 0),
        primeMsMedian: finiteMedian(main.map((trial) => trial.primeMs)),
        blankMsMedian: finiteMedian(main.map((trial) => trial.blankMs)),
        keyMapping: end && isKeyMapping(end.keyMapping) ? end.keyMapping : null,
        materialVersion: end?.materialVersion ?? AFP_MATERIAL.version,
        uiLanguage: end?.uiLanguage ?? null,
        practiceRounds,
        practiceCorrect1: practiceCorrect[0] ?? null,
        practiceCorrect2: practiceCorrect[1] ?? null,
        practicePassed,
        orderSeed: end?.orderSeed ?? null
    }
}

// the seed's keys a synthetic student takes over unchanged: the whole-trial
// counts, the practice result and the measured phase durations (a jittered
// copy could leave 12 practice trials or the 50 ms tolerance)
const SIMULATION_COPIED_KEY = /^((pp|nn|pn|np)(Technical|Timeout|Fast|Error|Usable|Correct)|(technical|timeout|fast|error|usable|timingInvalid)Count|mainTrials|earlyPresses|practiceRounds|practiceCorrect1|practiceCorrect2|practicePassed|primeMsMedian|blankMsMedian|orderSeed)$/

function countOf(summary: Record<string, unknown>, key: string): number {
    const value = summary[key]
    return typeof value === "number" && Number.isFinite(value) ? value : 0
}

// "Simulate class": every synthetic student scales the seed's four cell
// medians by one common factor and adds a little noise per cell, so the
// cells keep their pattern; C, I and the difference follow the cells. The
// counts, the practice result and the phase medians stay the seed's (whole
// trials, 24 per cell), the accuracies follow from the copied counts, and
// the key mapping is the one the session assigned (applyAssignmentToSummary).
export function reconcileSimulatedAffectivePrimingSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    for (const [key, value] of Object.entries(seed)) {
        if (SIMULATION_COPIED_KEY.test(key)) out[key] = value
    }
    // correct first answers over the technically valid trials, as the runner
    // computes them (computeAffectivePrimingSummary)
    let correctTotal = 0
    let validTotal = 0
    for (const cell of AFP_CELLS) {
        const prefix = CELL_PREFIX[cell]
        const correct = countOf(seed, `${prefix}Correct`)
        const valid = (["Timeout", "Fast", "Error", "Usable"] as const).reduce((sum, field) => sum + countOf(seed, `${prefix}${field}`), 0)
        out[`acc${cell}`] = percentOrNull(correct, valid)
        correctTotal += correct
        validTotal += valid
    }
    out.accuracy = percentOrNull(correctTotal, validTotal)
    const factor = 0.8 + random() * 0.4
    const noise = () => (random() + random() + random() - 1.5) * 24
    const cell = (key: string) => {
        const value = seed[key]
        return typeof value === "number" && Number.isFinite(value) ? Math.round((value * factor + noise()) * 2) / 2 : null
    }
    const pp = cell("ppRt")
    const nn = cell("nnRt")
    const pn = cell("pnRt")
    const np = cell("npRt")
    out.ppRt = pp
    out.nnRt = nn
    out.pnRt = pn
    out.npRt = np
    const match = pp !== null && nn !== null ? (pp + nn) / 2 : null
    const mismatch = pn !== null && np !== null ? (pn + np) / 2 : null
    out.matchRt = roundOrNull(match, 1)
    out.mismatchRt = roundOrNull(mismatch, 1)
    out.primingEffect = out.effectReason ? null : match !== null && mismatch !== null ? roundOrNull(mismatch - match, 1) : null
    if (!isKeyMapping(out.keyMapping)) out.keyMapping = drawKeyMapping(random)
    return out
}
