// Colour-word contingency learning (contingency_learning): the stimulus
// lists, the response rules and the scoring, shared by the runner
// (contingency_learning.tsx), the rehearsal reconciler and the unit tests.
// Lecture version of Schmidt, Crump, Cheesman & Besner (2007), Experiment 1:
// four neutral words, four colours, each word in one colour in 75 % of its
// trials; 16 practice trials with #### and 3 × 48 test trials.

import { inputToken, type KeyLike } from "../keys"
import { CL_STRUCTURE, CL_THRESHOLDS } from "./taskMetadata"
import { meanOrNull, roundOrNull, shuffle } from "./taskMath"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type ClColourId = "blue" | "green" | "orange" | "violet"

export interface ClColour {
    id: ClColourId
    // Okabe-Ito palette, chosen for colour-vision deficiencies and dark backgrounds
    hex: string
    // response key, left to right: left hand S D, right hand J K (1.1; the
    // index and middle finger of each hand, with the gap between the hands;
    // 1.0 had the four neighbouring keys F G H J)
    key: string
    // English name; the German runtime copy translates the rendered text
    name: string
}

export const CL_COLOURS: readonly ClColour[] = [
    { id: "blue", hex: "#56B4E9", key: "S", name: "Blue" },
    { id: "green", hex: "#009E73", key: "D", name: "Green" },
    { id: "orange", hex: "#E69F00", key: "J", name: "Orange" },
    { id: "violet", hex: "#CC79A7", key: "K", name: "Violet" }
]

export function getColour(id: ClColourId): ClColour {
    return CL_COLOURS.find((colour) => colour.id === id) ?? CL_COLOURS[0]
}

// the runner passes the keydown (keys.ts decides the key on any layout); a
// string is a token or a key value
export function colourForKey(key: string | KeyLike): ClColourId | null {
    const token = inputToken(key)
    return token === null ? null : CL_COLOURS.find((colour) => colour.key.toLowerCase() === token)?.id ?? null
}

// the stimulus words follow the page language: four letters each, no colour
// word, no letter shared at the same position (the German set is a lecture
// choice, not a normed set)
export const CL_WORD_SETS: Record<"en" | "de", readonly string[]> = {
    en: ["MOVE", "FALL", "GRIP", "SENT"],
    de: ["HEFT", "PLAN", "KORB", "SITZ"]
}

// the material registry's spec (src/lib/tasks/material): no version string of its own
export const CONTINGENCY_LEARNING_MATERIAL_SPEC = defineMaterialSpec<readonly string[]>({
    taskName: "contingency_learning",
    kinds: ["words"],
    variants: [
        { language: "de", version: "", material: CL_WORD_SETS.de },
        { language: "en", version: "", material: CL_WORD_SETS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const CL_LANGUAGES = CONTINGENCY_LEARNING_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function getWordSet(locale: string): readonly string[] {
    return variantOf(CONTINGENCY_LEARNING_MATERIAL_SPEC, materialLanguage(locale, CL_LANGUAGES)).material
}

export const CL_PRACTICE_STRING = "####"

// which colour is a word's dominant one; one colour per word and one word
// per colour, drawn afresh for every student
export type ClAssignment = Record<string, ClColourId>

export interface ClStimulus {
    word: string
    colour: ClColourId
    // null in the practice (#### has no dominant colour)
    dominant: boolean | null
}

export interface ClTrial {
    trialIndex: number
    // 0 = practice, 1 to 3 = test blocks
    block: number
    isPractice: boolean
    practiceRound: number | null
    word: string
    colour: ClColourId
    dominant: boolean | null
    response: ClColourId | null
    correct: boolean
    rtMs: number | null
    timeout: boolean
    // a response faster than CL_THRESHOLDS.RT_MIN_MS counts as an error
    premature: boolean
    // the tab was hidden while the stimulus was due or on: out of every count
    invalid: boolean
    timestampIso: string
}

export type ClNoticed = "yes" | "no" | "unsure"

export interface ClAwarenessAnswer {
    word: string
    chosen: ClColourId
    correct: boolean
    // 0 guessed, 1 rather unsure, 2 rather sure, 3 very sure
    confidence: number
}

// closes the run: the practice outcome, the assignment and the awareness answers
export interface ClEndRecord {
    kind: "end"
    // the student skipped at the colour check or after two failed practices
    skipped: boolean
    practiceRounds: number
    practiceCorrect: number[]
    assignment: ClAssignment
    noticed: ClNoticed | null
    answers: ClAwarenessAnswer[]
}

export type ClRecord = ClTrial | ClEndRecord

export function isClEndRecord(record: ClRecord): record is ClEndRecord {
    return (record as ClEndRecord).kind === "end"
}

export function buildAssignment(words: readonly string[], random: () => number = Math.random): ClAssignment {
    const colours = shuffle(CL_COLOURS.map((colour) => colour.id), random)
    return Object.fromEntries(words.map((word, index) => [word, colours[index % colours.length]])) as ClAssignment
}

// The pairing the server assigned (taskMetadata CL_PAIRING_BASES and
// CL_PAIRING_ROTATIONS): a base order of the four colours,
// "blue-green-orange-violet", rotated by 0 to 3, in the order of the four
// words. Null for anything else, so the runner draws as before.
export function buildAssignmentFromPairing(words: readonly string[], base: unknown, rotation: unknown): ClAssignment | null {
    if (typeof base !== "string") return null
    const ids = CL_COLOURS.map((colour) => colour.id)
    const colours = base.split("-")
    if (colours.length !== ids.length || new Set(colours).size !== ids.length || !colours.every((colour) => (ids as string[]).includes(colour))) return null
    const turn = Number(rotation)
    if (!Number.isInteger(turn) || turn < 0 || turn >= ids.length) return null
    return Object.fromEntries(words.map((word, index) => [word, colours[(index + turn) % colours.length] as ClColourId])) as ClAssignment
}

// The words and the assignment of one run. The runner keeps them for the
// browser tab (sessionStorage) until the run ends, so a remount (rotation,
// reload, language switch) goes on with the pairings already learned instead
// of drawing new ones that would work against them.
export interface ClRun {
    words: string[]
    assignment: ClAssignment
}

// a stored run is used only if it is one of the word sets with a one-to-one
// assignment to the four colours
export function isValidClRun(value: unknown): value is ClRun {
    if (value === null || typeof value !== "object") return false
    const { words, assignment } = value as { words?: unknown; assignment?: unknown }
    if (!Array.isArray(words) || assignment === null || typeof assignment !== "object") return false
    const set = Object.values(CL_WORD_SETS).find((candidate) => candidate.length === words.length && candidate.every((word, index) => word === words[index]))
    if (!set) return false
    const colours = set.map((word) => (assignment as Record<string, unknown>)[word])
    return colours.every((colour) => CL_COLOURS.some((item) => item.id === colour)) && new Set(colours).size === colours.length
}

// the summary carries the assignment as "WORD=colour;..." in the order of the
// word set: the student sees it after the reveal, the CSV keeps it
export function formatAssignment(assignment: ClAssignment): string {
    return Object.entries(assignment).map(([word, colour]) => `${word}=${colour}`).join(";")
}

export function parseAssignment(value: unknown): Array<{ word: string; colour: ClColourId }> | null {
    if (typeof value !== "string" || value.length === 0) return null
    const pairs = value.split(";").map((entry) => {
        const [word, colour] = entry.split("=")
        return { word, colour: colour as ClColourId }
    })
    return pairs.every((pair) => pair.word && CL_COLOURS.some((colour) => colour.id === pair.colour)) ? pairs : null
}

// A random order in which no colour follows itself, not even across the
// block boundary (previousColour: the colour of the last trial before). Each
// position takes an item drawn uniformly from those whose colour differs from
// the last one; a draw that gets stuck starts over. (Taking the first fitting
// item of a shuffled pool instead, as up to v0.13.4, put a skipped item right
// at the next position: colour t equalled colour t-2 in 47 % instead of about
// 31 % of the trials, and frequent pairings repeated at lag 2 more often.)
// With 12 of each colour it practically never fails; the plain shuffle is the
// last resort.
export function arrangeWithoutColourRepeats<Item extends { colour: ClColourId }>(
    items: readonly Item[],
    previousColour: ClColourId | null,
    random: () => number = Math.random,
    attempts = 500
): Item[] {
    for (let attempt = 0; attempt < attempts; attempt++) {
        const pool = [...items]
        const ordered: Item[] = []
        let last = previousColour
        while (pool.length > 0) {
            const allowed: number[] = []
            pool.forEach((item, index) => {
                if (item.colour !== last) allowed.push(index)
            })
            if (allowed.length === 0) break
            const [item] = pool.splice(allowed[Math.floor(random() * allowed.length)], 1)
            ordered.push(item)
            last = item.colour
        }
        if (pool.length === 0) return ordered
    }
    return shuffle(items, random)
}

// one test block: every word 12 times, 9 of them in its dominant colour and
// once in each other colour; every colour 12 times
export function buildTestBlock(
    words: readonly string[],
    assignment: ClAssignment,
    previousColour: ClColourId | null,
    random: () => number = Math.random
): ClStimulus[] {
    const items: ClStimulus[] = []
    for (const word of words) {
        const dominant = assignment[word]
        for (let index = 0; index < CL_STRUCTURE.DOMINANT_PER_WORD; index++) {
            items.push({ word, colour: dominant, dominant: true })
        }
        for (const colour of CL_COLOURS) {
            if (colour.id !== dominant) items.push({ word, colour: colour.id, dominant: false })
        }
    }
    return arrangeWithoutColourRepeats(items, previousColour, random)
}

// the practice: #### four times in every colour
export function buildPracticeBlock(previousColour: ClColourId | null, random: () => number = Math.random): ClStimulus[] {
    const perColour = CL_STRUCTURE.PRACTICE_TRIALS / CL_COLOURS.length
    const items: ClStimulus[] = CL_COLOURS.flatMap((colour) =>
        Array.from({ length: perColour }, () => ({ word: CL_PRACTICE_STRING, colour: colour.id, dominant: null }))
    )
    return arrangeWithoutColourRepeats(items, previousColour, random)
}

// skipped: by the student at the colour check; practiceFailed: two practice
// rounds below the pass mark
export type ClEffectReason = "skipped" | "practiceFailed" | "tooFewTrials" | "lowAccuracy"

export interface ClSummary {
    // mean correct RT (ms) of the frequent and the rare pairings
    frequentRt: number | null
    rareRt: number | null
    // rare minus frequent; null with the reason when the run does not qualify
    contingencyEffect: number | null
    effectReason: ClEffectReason | null
    // errors (wrong, premature or missing) in percent of the valid trials of the condition
    errFrequent: number | null
    errRare: number | null
    // correct and not premature, percent of all valid test trials
    accuracy: number | null
    validFrequentRts: number
    validRareRts: number
    // the three blocks, shown from 18 frequent and 6 rare usable RTs
    block1Frequent: number | null
    block1Rare: number | null
    block1Effect: number | null
    block2Frequent: number | null
    block2Rare: number | null
    block2Effect: number | null
    block3Frequent: number | null
    block3Rare: number | null
    block3Effect: number | null
    // the awareness questions; each share is 100 or 0 per student
    noticed: ClNoticed | null
    noticedYesPct: number | null
    noticedNoPct: number | null
    noticedUnsurePct: number | null
    awarenessCorrect: number | null
    awarenessConfidence: number | null
    // 1.1: the effect split by the questions: the words whose dominant colour
    // the student named (awarenessCorrect of the four) and the other words,
    // from the same usable RTs; each group needs 18 frequent and 6 rare of
    // them. Null without a personal effect, without all four answers, and
    // for an empty group.
    namedFrequentRt: number | null
    namedRareRt: number | null
    namedEffect: number | null
    notNamedFrequentRt: number | null
    notNamedRareRt: number | null
    notNamedEffect: number | null
    // the own pairings, "WORD=colour;..." (formatAssignment)
    assignment: string | null
    practiceRounds: number
    practicePassed: boolean
    testTrials: number
    wrongCount: number
    timeoutCount: number
    prematureCount: number
    invalidCount: number
    // the result page's quality block reads these two
    suspectCount: number
    timeoutRate: number
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

function isError(trial: ClTrial): boolean {
    return !trial.correct || trial.timeout || trial.premature
}

export function computeContingencyLearningSummary(records: readonly ClRecord[]): ClSummary {
    const trials = records.filter((record): record is ClTrial => !isClEndRecord(record))
    const end = records.find(isClEndRecord) ?? null
    const test = trials.filter((trial) => !trial.isPractice)
    const valid = test.filter((trial) => !trial.invalid)

    // RTs: correct, in range, and not right after an error, a timeout or a
    // premature response of the same block (an invalid trial changes nothing)
    const usable: ClTrial[] = []
    let previousError = false
    let previousBlock = -1
    for (const trial of test) {
        if (trial.block !== previousBlock) {
            previousBlock = trial.block
            previousError = false
        }
        if (trial.invalid) continue
        const error = isError(trial)
        if (!error && !previousError && trial.rtMs !== null && trial.rtMs >= CL_THRESHOLDS.RT_MIN_MS && trial.rtMs <= CL_THRESHOLDS.RT_MAX_MS) {
            usable.push(trial)
        }
        previousError = error
    }

    const frequentRts = usable.filter((trial) => trial.dominant === true).map((trial) => trial.rtMs as number)
    const rareRts = usable.filter((trial) => trial.dominant === false).map((trial) => trial.rtMs as number)
    const frequentAll = valid.filter((trial) => trial.dominant === true)
    const rareAll = valid.filter((trial) => trial.dominant === false)
    const errors = valid.filter(isError).length
    const accuracy = percentOrNull(valid.length - errors, valid.length)

    const frequentRt = roundOrNull(meanOrNull(frequentRts))
    const rareRt = roundOrNull(meanOrNull(rareRts))

    const practiceFailed = end !== null && end.skipped && end.practiceCorrect.length >= CL_STRUCTURE.PRACTICE_ATTEMPTS
        && end.practiceCorrect.every((count) => count < CL_STRUCTURE.PRACTICE_PASS)
    let effectReason: ClEffectReason | null = null
    if (practiceFailed) effectReason = "practiceFailed"
    else if (end?.skipped || test.length === 0) effectReason = "skipped"
    else if (frequentRts.length < CL_THRESHOLDS.MIN_FREQUENT_RTS || rareRts.length < CL_THRESHOLDS.MIN_RARE_RTS) effectReason = "tooFewTrials"
    else if (accuracy === null || accuracy < CL_THRESHOLDS.MIN_ACCURACY_PCT) effectReason = "lowAccuracy"
    const contingencyEffect = effectReason === null && frequentRt !== null && rareRt !== null ? rareRt - frequentRt : null

    // the split by the awareness answers (1.1): the same usable RTs, grouped
    // by whether the word's dominant colour was named
    const answers = end !== null && end.answers.length === CL_STRUCTURE.WORDS ? end.answers : null
    const groupMeans = (words: ReadonlySet<string>): { frequent: number | null; rare: number | null; effect: number | null } => {
        if (effectReason !== null || answers === null || words.size === 0) return { frequent: null, rare: null, effect: null }
        const frequent = usable.filter((trial) => trial.dominant === true && words.has(trial.word)).map((trial) => trial.rtMs as number)
        const rare = usable.filter((trial) => trial.dominant === false && words.has(trial.word)).map((trial) => trial.rtMs as number)
        const frequentMean = frequent.length >= CL_THRESHOLDS.BLOCK_MIN_FREQUENT_RTS ? roundOrNull(meanOrNull(frequent)) : null
        const rareMean = rare.length >= CL_THRESHOLDS.BLOCK_MIN_RARE_RTS ? roundOrNull(meanOrNull(rare)) : null
        return { frequent: frequentMean, rare: rareMean, effect: frequentMean !== null && rareMean !== null ? rareMean - frequentMean : null }
    }
    const named = groupMeans(new Set((answers ?? []).filter((answer) => answer.correct).map((answer) => answer.word)))
    const notNamed = groupMeans(new Set((answers ?? []).filter((answer) => !answer.correct).map((answer) => answer.word)))

    const summary: ClSummary = {
        frequentRt,
        rareRt,
        contingencyEffect,
        effectReason,
        errFrequent: percentOrNull(frequentAll.filter(isError).length, frequentAll.length),
        errRare: percentOrNull(rareAll.filter(isError).length, rareAll.length),
        accuracy,
        validFrequentRts: frequentRts.length,
        validRareRts: rareRts.length,
        block1Frequent: null,
        block1Rare: null,
        block1Effect: null,
        block2Frequent: null,
        block2Rare: null,
        block2Effect: null,
        block3Frequent: null,
        block3Rare: null,
        block3Effect: null,
        noticed: end?.noticed ?? null,
        noticedYesPct: end?.noticed ? (end.noticed === "yes" ? 100 : 0) : null,
        noticedNoPct: end?.noticed ? (end.noticed === "no" ? 100 : 0) : null,
        noticedUnsurePct: end?.noticed ? (end.noticed === "unsure" ? 100 : 0) : null,
        awarenessCorrect: end && end.answers.length === CL_STRUCTURE.WORDS ? end.answers.filter((answer) => answer.correct).length : null,
        awarenessConfidence: end && end.answers.length === CL_STRUCTURE.WORDS ? roundOrNull(meanOrNull(end.answers.map((answer) => answer.confidence)), 2) : null,
        namedFrequentRt: named.frequent,
        namedRareRt: named.rare,
        namedEffect: named.effect,
        notNamedFrequentRt: notNamed.frequent,
        notNamedRareRt: notNamed.rare,
        notNamedEffect: notNamed.effect,
        assignment: end ? formatAssignment(end.assignment) : null,
        practiceRounds: end?.practiceRounds ?? new Set(trials.filter((trial) => trial.isPractice).map((trial) => trial.practiceRound)).size,
        practicePassed: end ? !end.skipped && end.practiceCorrect.some((count) => count >= CL_STRUCTURE.PRACTICE_PASS) : test.length > 0,
        testTrials: test.length,
        wrongCount: valid.filter((trial) => !trial.correct && !trial.timeout && !trial.premature).length,
        timeoutCount: valid.filter((trial) => trial.timeout).length,
        prematureCount: valid.filter((trial) => trial.premature).length,
        invalidCount: test.length - valid.length,
        suspectCount: valid.filter((trial) => trial.premature).length,
        timeoutRate: valid.length > 0 ? Math.round((valid.filter((trial) => trial.timeout).length / valid.length) * 100) : 0
    }

    const blockValues: Record<string, number | null> = {}
    for (let block = 1; block <= CL_STRUCTURE.BLOCKS; block++) {
        const frequent = usable.filter((trial) => trial.block === block && trial.dominant === true).map((trial) => trial.rtMs as number)
        const rare = usable.filter((trial) => trial.block === block && trial.dominant === false).map((trial) => trial.rtMs as number)
        const frequentMean = frequent.length >= CL_THRESHOLDS.BLOCK_MIN_FREQUENT_RTS ? roundOrNull(meanOrNull(frequent)) : null
        const rareMean = rare.length >= CL_THRESHOLDS.BLOCK_MIN_RARE_RTS ? roundOrNull(meanOrNull(rare)) : null
        blockValues[`block${block}Frequent`] = frequentMean
        blockValues[`block${block}Rare`] = rareMean
        blockValues[`block${block}Effect`] = frequentMean !== null && rareMean !== null ? rareMean - frequentMean : null
    }

    return Object.assign(summary, blockValues)
}

// "Simulate class": the jittered means must keep their differences, the
// awareness answers their range
export function reconcileSimulatedContingencySummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    const number = (key: string) => (typeof out[key] === "number" && Number.isFinite(out[key] as number) ? (out[key] as number) : null)
    const difference = (first: string, second: string) => {
        const a = number(first)
        const b = number(second)
        return a !== null && b !== null ? Math.round(b - a) : null
    }

    out.contingencyEffect = out.effectReason ? null : difference("frequentRt", "rareRt")
    for (let block = 1; block <= CL_STRUCTURE.BLOCKS; block++) {
        out[`block${block}Effect`] = difference(`block${block}Frequent`, `block${block}Rare`)
    }
    if (number("awarenessCorrect") !== null) out.awarenessCorrect = Math.min(CL_STRUCTURE.WORDS, Math.max(0, Math.round(number("awarenessCorrect") as number)))
    // the split (1.1) keeps its differences and follows the number of named words
    out.namedEffect = out.effectReason ? null : difference("namedFrequentRt", "namedRareRt")
    out.notNamedEffect = out.effectReason ? null : difference("notNamedFrequentRt", "notNamedRareRt")
    if (number("awarenessCorrect") === 0) for (const key of ["namedFrequentRt", "namedRareRt", "namedEffect"]) out[key] = null
    if (number("awarenessCorrect") === CL_STRUCTURE.WORDS) for (const key of ["notNamedFrequentRt", "notNamedRareRt", "notNamedEffect"]) out[key] = null
    if (number("awarenessConfidence") !== null) out.awarenessConfidence = Number(Math.min(3, Math.max(0, number("awarenessConfidence") as number)).toFixed(2))
    if (typeof seed.noticedYesPct === "number") {
        const noticed: ClNoticed = random() < 0.5 ? "yes" : random() < 0.5 ? "no" : "unsure"
        out.noticed = noticed
        out.noticedYesPct = noticed === "yes" ? 100 : 0
        out.noticedNoPct = noticed === "no" ? 100 : 0
        out.noticedUnsurePct = noticed === "unsure" ? 100 : 0
    }
    // every simulated student draws an assignment of their own
    const pairs = parseAssignment(seed.assignment)
    if (pairs) out.assignment = formatAssignment(buildAssignment(pairs.map((pair) => pair.word), random))
    return out
}
