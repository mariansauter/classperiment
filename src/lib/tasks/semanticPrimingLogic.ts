// Semantic priming (semantic_priming): the two material versions, the
// blocks, the response rules and the scoring, shared by the runner
// (semantic_priming.tsx), the rehearsal reconciler and the unit tests.
// Lecture version of a paired prime-target lexical decision with one SOA of
// 200 ms (Neely, 1977; Hutchison et al., 2013; Buchanan et al., 2025): 12
// practice trials, then 3 × 32 test trials with 24 related, 24 unrelated and
// 48 nonword targets. Material: semanticPrimingMaterials.ts.

import { inputToken, type KeyLike } from "../keys"
import { SPM_STRUCTURE, SPM_THRESHOLDS } from "./taskMetadata"
import { meanOrNull, roundOrNull, shuffle } from "./taskMath"
import { SEMANTIC_PRIMING_MATERIAL_SPEC, type SpmMaterial, type SpmPair, type SpmRelatedPair } from "./semanticPrimingMaterials"
import { materialLanguage } from "../locale"
import { variantOf } from "./material/resolve"

export type SpmCondition = "related" | "unrelated" | "nonword"
export type SpmResponse = "word" | "nonword"

export interface SpmStimulus {
    prime: string
    target: string
    condition: SpmCondition
    // the correct answer: a word target (related or unrelated) or a nonword
    isWord: boolean
    // which half of the related pairs the target belongs to (A/B), null for nonwords
    half: "A" | "B" | null
}

const SPM_LANGUAGES = SEMANTIC_PRIMING_MATERIAL_SPEC.variants.map((variant) => variant.language)

export function getMaterial(locale: string): SpmMaterial {
    return variantOf(SEMANTIC_PRIMING_MATERIAL_SPEC, materialLanguage(locale, SPM_LANGUAGES)).material
}

// the 48 related pairs in their two halves of 24, as the material defines them
export function buildHalves(material: SpmMaterial): { A: SpmRelatedPair[]; B: SpmRelatedPair[] } {
    return {
        A: material.related.filter((pair) => pair.half === "A"),
        B: material.related.filter((pair) => pair.half === "B")
    }
}

// the unrelated pairs of a half: every target keeps its place and takes the
// prime assigned to it in the material (a prime of the same half, never its
// own), so both halves keep the same 24 targets and 24 primes
export function unrelatedPairs(half: readonly SpmRelatedPair[]): SpmPair[] {
    return half.map((pair) => ({ prime: pair.unrelatedPrime, target: pair.target }))
}

// Version 1: half A related, half B unrelated; version 2 the other way
// round. Both versions show the same 48 word targets, the same 48 word
// primes and the same 48 nonwords.
export function buildVersion(material: SpmMaterial, version: 1 | 2): SpmStimulus[] {
    const { A, B } = buildHalves(material)
    const relatedHalf = version === 1 ? A : B
    const unrelatedHalf = version === 1 ? B : A
    const relatedName: "A" | "B" = version === 1 ? "A" : "B"
    const unrelatedName: "A" | "B" = version === 1 ? "B" : "A"
    return [
        ...relatedHalf.map((pair) => ({ prime: pair.prime, target: pair.target, condition: "related" as const, isWord: true, half: relatedName })),
        ...unrelatedPairs(unrelatedHalf).map((pair) => ({ ...pair, condition: "unrelated" as const, isWord: true, half: unrelatedName })),
        ...material.nonwords.map((pair) => ({ ...pair, condition: "nonword" as const, isWord: false, half: null }))
    ]
}

// A random order in which at most MAX_RUN answers of the same kind (word or
// nonword) follow each other. Each position takes an item drawn uniformly
// from those that keep the run short; a draw that gets stuck starts over.
// (Taking the first fitting item of a shuffled pool, as up to v0.13.4, put
// a skipped item right at the next position.)
export function arrangeWithShortRuns<Item extends { isWord: boolean }>(items: readonly Item[], random: () => number = Math.random, attempts = 500): Item[] {
    for (let attempt = 0; attempt < attempts; attempt++) {
        const pool = [...items]
        const ordered: Item[] = []
        let run = 0
        let last: boolean | null = null
        while (pool.length > 0) {
            const allowed: number[] = []
            pool.forEach((item, index) => {
                if (!(item.isWord === last && run >= SPM_STRUCTURE.MAX_RUN)) allowed.push(index)
            })
            if (allowed.length === 0) break
            const [item] = pool.splice(allowed[Math.floor(random() * allowed.length)], 1)
            run = item.isWord === last ? run + 1 : 1
            last = item.isWord
            ordered.push(item)
        }
        if (pool.length === 0) return ordered
    }
    return shuffle(items, random)
}

// the three test blocks: 8 related, 8 unrelated and 16 nonwords each, every
// target once per run
export function buildBlocks(stimuli: readonly SpmStimulus[], random: () => number = Math.random): SpmStimulus[][] {
    const blocks: SpmStimulus[][] = Array.from({ length: SPM_STRUCTURE.BLOCKS }, () => [])
    for (const condition of ["related", "unrelated", "nonword"] as const) {
        const items = shuffle(stimuli.filter((item) => item.condition === condition), random)
        items.forEach((item, index) => blocks[index % SPM_STRUCTURE.BLOCKS].push(item))
    }
    return blocks.map((block) => arrangeWithShortRuns(block, random))
}

// one practice round: 3 related, 3 unrelated, 6 nonwords of its own material
export function buildPractice(material: SpmMaterial, round: number, random: () => number = Math.random): SpmStimulus[] {
    const set = material.practice[Math.min(material.practice.length - 1, Math.max(0, round - 1))]
    const items: SpmStimulus[] = [
        ...set.related.map((pair) => ({ ...pair, condition: "related" as const, isWord: true, half: null })),
        ...set.unrelated.map((pair) => ({ ...pair, condition: "unrelated" as const, isWord: true, half: null })),
        ...set.nonwords.map((pair) => ({ ...pair, condition: "nonword" as const, isWord: false, half: null }))
    ]
    return arrangeWithShortRuns(items, random)
}

// the material version of a student, drawn at random (the server does not
// assign versions); the runner keeps it for the tab until the run ends
export function drawVersion(random: () => number = Math.random): 1 | 2 {
    return random() < 0.5 ? 1 : 2
}

export function isValidVersion(value: unknown): value is 1 | 2 {
    return value === 1 || value === 2
}

// F = word, J = nonword; the runner passes the keydown (keys.ts), a string
// is a token or a key value
export function responseForKey(key: string | KeyLike): SpmResponse | null {
    const token = inputToken(key)
    if (token === "f") return "word"
    if (token === "j") return "nonword"
    return null
}

export interface SpmTrial {
    trialIndex: number
    // 0 = practice, 1 to 3 = test blocks
    block: number
    isPractice: boolean
    practiceRound: number | null
    prime: string
    target: string
    condition: SpmCondition
    isWord: boolean
    response: SpmResponse | null
    correct: boolean
    rtMs: number | null
    timeout: boolean
    // faster than RT_MIN_MS: counts as an error
    premature: boolean
    // the tab was hidden while the trial was on: out of every count
    invalid: boolean
    // the measured time from the prime's paint to the target's (ms); null
    // when the target was not shown
    primeMs?: number | null
    timestampIso: string
}

export interface SpmEndRecord {
    kind: "end"
    skipped: boolean
    practiceRounds: number
    practiceCorrect: number[]
    version: 1 | 2
}

export type SpmRecord = SpmTrial | SpmEndRecord

export function isSpmEndRecord(record: SpmRecord): record is SpmEndRecord {
    return (record as SpmEndRecord).kind === "end"
}

// skipped: by the student at the start; practiceFailed: two practice rounds
// below the pass mark
export type SpmEffectReason = "skipped" | "practiceFailed" | "tooFewTrials" | "lowAccuracy"

export interface SpmSummary {
    relatedRt: number | null
    unrelatedRt: number | null
    // unrelated minus related; null with the reason when the run does not qualify
    primingEffect: number | null
    effectReason: SpmEffectReason | null
    // correct answers within the window, percent of the valid trials
    accuracy: number | null
    accRelated: number | null
    accUnrelated: number | null
    accNonword: number | null
    validRelatedRts: number
    validUnrelatedRts: number
    testTrials: number
    wrongCount: number
    // null when no test trial was run
    timeoutCount: number | null
    prematureCount: number
    invalidCount: number
    // the median measured prime duration of the test trials (ms): a check of
    // the 200 ms the screen can only approximate in frames
    primeMsMedian: number | null
    version: 1 | 2 | null
    practiceRounds: number
    practicePassed: boolean
    suspectCount: number
    timeoutRate: number
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

function isError(trial: SpmTrial): boolean {
    return !trial.correct || trial.timeout || trial.premature
}

export function computeSemanticPrimingSummary(records: readonly SpmRecord[]): SpmSummary {
    const trials = records.filter((record): record is SpmTrial => !isSpmEndRecord(record))
    const end = records.find(isSpmEndRecord) ?? null
    const test = trials.filter((trial) => !trial.isPractice)
    const valid = test.filter((trial) => !trial.invalid)

    // RTs: correct word answers in the window, not right after an error, a
    // timeout or a premature answer of the same block
    const usable: SpmTrial[] = []
    let previousError = false
    let previousBlock = -1
    for (const trial of test) {
        if (trial.block !== previousBlock) {
            previousBlock = trial.block
            previousError = false
        }
        if (trial.invalid) continue
        const error = isError(trial)
        if (!error && !previousError && trial.isWord && trial.rtMs !== null && trial.rtMs >= SPM_THRESHOLDS.RT_MIN_MS && trial.rtMs <= SPM_THRESHOLDS.RT_MAX_MS) {
            usable.push(trial)
        }
        previousError = error
    }
    const relatedRts = usable.filter((trial) => trial.condition === "related").map((trial) => trial.rtMs as number)
    const unrelatedRts = usable.filter((trial) => trial.condition === "unrelated").map((trial) => trial.rtMs as number)
    const byCondition = (condition: SpmCondition) => {
        const items = valid.filter((trial) => trial.condition === condition)
        return percentOrNull(items.filter((trial) => !isError(trial)).length, items.length)
    }
    const accuracy = percentOrNull(valid.filter((trial) => !isError(trial)).length, valid.length)
    const relatedRt = roundOrNull(meanOrNull(relatedRts))
    const unrelatedRt = roundOrNull(meanOrNull(unrelatedRts))

    const practiceFailed = end !== null && end.skipped && end.practiceCorrect.length >= SPM_STRUCTURE.PRACTICE_ATTEMPTS
        && end.practiceCorrect.every((count) => count < SPM_STRUCTURE.PRACTICE_PASS)
    const primeTimes = test.map((trial) => trial.primeMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value)).sort((a, b) => a - b)
    const primeMsMedian = primeTimes.length === 0
        ? null
        : Math.round(primeTimes.length % 2 === 1 ? primeTimes[(primeTimes.length - 1) / 2] : (primeTimes[primeTimes.length / 2 - 1] + primeTimes[primeTimes.length / 2]) / 2)

    let effectReason: SpmEffectReason | null = null
    if (practiceFailed) effectReason = "practiceFailed"
    else if (end?.skipped || test.length === 0) effectReason = "skipped"
    else if (relatedRts.length < SPM_THRESHOLDS.MIN_RTS_PER_CONDITION || unrelatedRts.length < SPM_THRESHOLDS.MIN_RTS_PER_CONDITION) effectReason = "tooFewTrials"
    else if (accuracy === null || accuracy < SPM_THRESHOLDS.MIN_ACCURACY_PCT) effectReason = "lowAccuracy"

    return {
        relatedRt,
        unrelatedRt,
        primingEffect: effectReason === null && relatedRt !== null && unrelatedRt !== null ? unrelatedRt - relatedRt : null,
        effectReason,
        accuracy,
        accRelated: byCondition("related"),
        accUnrelated: byCondition("unrelated"),
        accNonword: byCondition("nonword"),
        validRelatedRts: relatedRts.length,
        validUnrelatedRts: unrelatedRts.length,
        testTrials: test.length,
        wrongCount: valid.filter((trial) => !trial.correct && !trial.timeout && !trial.premature).length,
        timeoutCount: test.length > 0 ? valid.filter((trial) => trial.timeout).length : null,
        prematureCount: valid.filter((trial) => trial.premature).length,
        invalidCount: test.length - valid.length,
        primeMsMedian,
        version: end?.version ?? null,
        practiceRounds: end?.practiceRounds ?? new Set(trials.filter((trial) => trial.isPractice).map((trial) => trial.practiceRound)).size,
        practicePassed: end ? !end.skipped && end.practiceCorrect.some((count) => count >= SPM_STRUCTURE.PRACTICE_PASS) : test.length > 0,
        suspectCount: valid.filter((trial) => trial.premature).length,
        timeoutRate: valid.length > 0 ? Math.round((valid.filter((trial) => trial.timeout).length / valid.length) * 100) : 0
    }
}

// "Simulate class": the effect follows the two means
export function reconcileSimulatedSemanticPrimingSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    const related = typeof out.relatedRt === "number" ? (out.relatedRt as number) : null
    const unrelated = typeof out.unrelatedRt === "number" ? (out.unrelatedRt as number) : null
    out.primingEffect = out.effectReason ? null : related !== null && unrelated !== null ? Math.round(unrelated - related) : null
    if (typeof seed.version === "number") out.version = random() < 0.5 ? 1 : 2
    return out
}
