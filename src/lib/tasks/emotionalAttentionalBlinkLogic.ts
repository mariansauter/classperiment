// Emotional attentional blink: second word target (emotional_attentional_blink,
// v0.18.3): the pure part shared by the runner
// (emotional_attentional_blink.tsx), the presenter
// (emotionalAttentionalBlinkPresenter.ts), the rehearsal reconciler and the
// unit tests.
//
// A teaching adaptation after Anderson and Phelps (2001) and Bach et al.
// (2011, German word streams, T2 scored given a correct T1): an 18-word
// stream at a nominal SOA of 100 ms, the first target (T1, a neutral
// household noun) at position 5, 6 or 7, the second (T2, negative-emotional
// or neutral) 3 or 8 positions later. Within each person T2 category (E
// negative-emotional, N neutral) x lag (3, 8): 48 main trials in two blocks
// of 24, 12 per cell, 6 per cell and block; every T2 word appears once per
// block and changes its lag in block 2. Two timed 4-option questions after
// each stream (T1, then T2, each with "Don't know", 3 s). The primary
// measure per cell is T2|T1 = correct T2 in trials with a correct T1 /
// technically valid trials with a correct T1; a person is evaluable with at
// least 8 such trials in every cell. Numbers: taskMetadata.ts (EAB_*).
//
// The plan of one run, from one seed and the run's language (generator
// eab-gen-1), drawn in this order: the base orders of the T1 list and of
// both T2 categories (the categories' near-synonym clusters never options of
// each other), the six words of each category that start at Lag 3, per cell
// the T1 words, the T1 positions per block, the correct places of both
// questions and the order of the cell's T2 words within each block, per
// block the trial order (at most 3 equal lags or categories in a row, the
// block boundary included), then per main trial in order its wrong options'
// places and its 16 distractors, then the practice (8 different T1 words,
// the 8 practice words, 4 trials per lag, T1 at position 6, the correct
// place twice per place for both questions, its order, its options and
// distractors).

import { FRAME_STALL_FACTOR, framesForDuration } from "./frameTiming"
import { EAB_MATERIALS, type EabLanguage, type EabMaterial } from "./emotionalAttentionalBlinkMaterials"
import { STAGE_TOLERANCE } from "./stageGuard"
import { EAB_GENERATOR_VERSION, EAB_STRUCTURE, EAB_THRESHOLDS, EAB_TIMING } from "./taskMetadata"
import { medianOrNull, roundOrNull } from "./taskMath"
import { arrangeSequence, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

// --- cells ----------------------------------------------------------------------

export type EabCategory = "E" | "N"
export type EabLag = 3 | 8
export type EabCell = "E3" | "E8" | "N3" | "N8"
// the order of every pipe string, table and figure
export const EAB_CELLS: readonly EabCell[] = ["E3", "E8", "N3", "N8"]

export function cellOf(category: EabCategory, lag: EabLag): EabCell {
    return `${category}${lag}` as EabCell
}

export function categoryOfCell(cell: EabCell): EabCategory {
    return cell[0] as EabCategory
}

export function lagOfCell(cell: EabCell): EabLag {
    return (cell[1] === "3" ? 3 : 8) as EabLag
}

// --- small helpers ----------------------------------------------------------------

function range(count: number): number[] {
    return Array.from({ length: count }, (_, index) => index)
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
    const copy = [...values]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// --- base orders and options ------------------------------------------------------

// On a circular base order of n words, the word at position p is a wrong
// option of the targets at p - offset for every offset: two words at a
// circular distance d are options of each other when d or n - d is an offset.
export function linkedDistances(size: number, offsets: readonly number[]): Set<number> {
    const linked = new Set<number>()
    for (const offset of offsets) {
        linked.add(((offset % size) + size) % size)
        linked.add(((size - offset) % size + size) % size)
    }
    return linked
}

// no two words of a cluster are options of each other in this base order
// (order: word indices by position)
export function clustersSeparated(order: readonly number[], clusters: ReadonlyArray<readonly number[]>, offsets: readonly number[] = EAB_STRUCTURE.ALTERNATIVE_OFFSETS): boolean {
    const size = order.length
    const linked = linkedDistances(size, offsets)
    const positionOf = new Map(order.map((word, position) => [word, position]))
    for (const cluster of clusters) {
        for (let first = 0; first < cluster.length; first++) {
            for (let second = first + 1; second < cluster.length; second++) {
                const a = positionOf.get(cluster[first])
                const b = positionOf.get(cluster[second])
                if (a === undefined || b === undefined) continue
                if (linked.has((((b - a) % size) + size) % size)) return false
            }
        }
    }
    return true
}

// A random base order (word indices by position) in which the words of every
// cluster sit at positions that are never options of each other: the cluster
// words are placed first, each at a random free position compatible with
// its cluster's words placed so far (with backtracking), then the remaining
// words fill the free positions in a random order. Always ends (a valid
// placement exists for the clusters of both materials).
export function drawBaseOrder(size: number, clusters: ReadonlyArray<readonly number[]>, random: () => number, offsets: readonly number[] = EAB_STRUCTURE.ALTERNATIVE_OFFSETS): number[] {
    const linked = linkedDistances(size, offsets)
    const members = [...clusters].sort((a, b) => b.length - a.length).flatMap((cluster, clusterIndex) => cluster.map((word) => ({ word, clusterIndex })))
    const placed = new Map<number, { position: number; clusterIndex: number }>()
    const taken = new Set<number>()
    const candidates = members.map(() => shuffled(range(size), random))
    const compatible = (memberIndex: number, position: number) => {
        if (taken.has(position)) return false
        const { clusterIndex } = members[memberIndex]
        for (const entry of placed.values()) {
            if (entry.clusterIndex !== clusterIndex) continue
            if (linked.has((((position - entry.position) % size) + size) % size)) return false
        }
        return true
    }
    const place = (memberIndex: number): boolean => {
        if (memberIndex >= members.length) return true
        for (const position of candidates[memberIndex]) {
            if (!compatible(memberIndex, position)) continue
            placed.set(members[memberIndex].word, { position, clusterIndex: members[memberIndex].clusterIndex })
            taken.add(position)
            if (place(memberIndex + 1)) return true
            placed.delete(members[memberIndex].word)
            taken.delete(position)
        }
        return false
    }
    const order = new Array<number>(size).fill(-1)
    if (place(0)) {
        for (const [word, entry] of placed) order[entry.position] = word
    }
    const free = range(size).filter((position) => order[position] === -1)
    const rest = shuffled(range(size).filter((word) => !order.includes(word)), random)
    free.forEach((position, index) => {
        order[position] = rest[index]
    })
    return order
}

// the wrong options of the target at index `target` of the base order
export function alternativesOf(order: readonly number[], target: number, offsets: readonly number[] = EAB_STRUCTURE.ALTERNATIVE_OFFSETS): number[] {
    const position = order.indexOf(target)
    if (position < 0) return []
    return offsets.map((offset) => order[(position + offset) % order.length])
}

// the four options in slot order: the target at its slot, the three wrong
// options in a random order in the other slots
export function placeOptions(target: number, alternatives: readonly number[], slot: number, random: () => number): number[] {
    const wrong = shuffled(alternatives, random)
    const options: number[] = []
    for (let index = 0; index < EAB_STRUCTURE.OPTIONS; index++) {
        options.push(index === slot ? target : (wrong.shift() as number))
    }
    return options
}

// the word indices of a material's cluster words in a list
function clusterIndices(list: readonly string[], clusters: ReadonlyArray<readonly string[]>): number[][] {
    return clusters.map((cluster) => cluster.map((word) => list.indexOf(word)).filter((index) => index >= 0))
}

// --- the plan -----------------------------------------------------------------------

export type EabStage = "practice" | "main"
// the kinds of a stream position: a distractor, the first or the second target
export type EabStreamKind = "D" | "T1" | "T2"

export interface EabTrialPlan {
    stage: EabStage
    // 0-based within its stage
    index: number
    // 1 or 2 for the main trials, 0 for the practice
    block: 0 | 1 | 2
    // the T2 category; "P" for the practice's neutral handling words
    category: EabCategory | "P"
    lag: EabLag
    // the T1 position in the stream, 1-based; T2 stands at t1Position + lag
    t1Position: number
    // indices into the material: t1 into material.t1, t2 into the category's list
    // (emotional, neutral, or practiceT2)
    t1: number
    t2: number
    // the 18 positions; a distractor's index points into material.distractors
    stream: Array<{ kind: EabStreamKind; index: number }>
    // the four options in slot order (1 top left, 2 top right, 3 bottom left, 4 bottom right)
    t1Options: number[]
    t2Options: number[]
    // the correct slot, 0-3
    t1Slot: number
    t2Slot: number
}

export interface EabPlan {
    seed: number
    generatorVersion: string
    language: EabLanguage
    materialVersion: string
    // the base orders (word indices by position)
    t1Order: number[]
    emotionalOrder: number[]
    neutralOrder: number[]
    // the words of each category that stand at Lag 3 in block 1 (Lag 8 in block 2)
    earlyEmotional: number[]
    earlyNeutral: number[]
    practice: EabTrialPlan[]
    main: EabTrialPlan[]
}

export const EAB_SEQUENCE_CONSTRAINTS: SequenceConstraints<Pick<EabTrialPlan, "lag" | "category">> = {
    runs: [
        { value: (item) => item.lag, maxRun: EAB_STRUCTURE.MAX_LAG_RUN },
        { value: (item) => item.category, maxRun: EAB_STRUCTURE.MAX_CATEGORY_RUN }
    ]
}
// the practice has one kind of second word: only the lag runs count
export const EAB_PRACTICE_CONSTRAINTS: SequenceConstraints<Pick<EabTrialPlan, "lag">> = {
    runs: [{ value: (item) => item.lag, maxRun: EAB_STRUCTURE.MAX_LAG_RUN }]
}

// the 18 positions of a stream: T1 and T2 at their places, 16 distinct
// distractors drawn from the 24 in a random order in the others
function buildStream(t1: number, t2: number, t1Position: number, lag: number, random: () => number): Array<{ kind: EabStreamKind; index: number }> {
    const distractors = shuffled(range(EAB_STRUCTURE.DISTRACTOR_POOL), random).slice(0, EAB_STRUCTURE.DISTRACTORS_PER_STREAM)
    const t2Position = t1Position + lag
    return range(EAB_STRUCTURE.POSITIONS).map((offset): { kind: EabStreamKind; index: number } => {
        const position = offset + 1
        if (position === t1Position) return { kind: "T1", index: t1 }
        if (position === t2Position) return { kind: "T2", index: t2 }
        return { kind: "D", index: distractors.shift() as number }
    })
}

// the correct slots of n trials: each of the four slots n/4 times, in a random order
function balancedSlots(count: number, random: () => number): number[] {
    return shuffled(range(count).map((index) => index % EAB_STRUCTURE.OPTIONS), random)
}

interface MainSkeleton {
    category: EabCategory
    lag: EabLag
    block: 1 | 2
    t1: number
    t2: number
    t1Position: number
    t1Slot: number
    t2Slot: number
}

export function buildEmotionalAttentionalBlinkPlan(seed: number, language: EabLanguage): EabPlan {
    const material = EAB_MATERIALS[language]
    const random = seededRandom(seed)
    const t1Order = drawBaseOrder(EAB_STRUCTURE.T1_WORDS, [], random)
    const emotionalOrder = drawBaseOrder(EAB_STRUCTURE.WORDS_PER_CATEGORY, clusterIndices(material.emotional, material.clusters.emotional), random)
    const neutralOrder = drawBaseOrder(EAB_STRUCTURE.WORDS_PER_CATEGORY, clusterIndices(material.neutral, material.clusters.neutral), random)
    const half = EAB_STRUCTURE.WORDS_PER_CATEGORY / 2
    const earlyEmotional = shuffled(range(EAB_STRUCTURE.WORDS_PER_CATEGORY), random).slice(0, half).sort((a, b) => a - b)
    const earlyNeutral = shuffled(range(EAB_STRUCTURE.WORDS_PER_CATEGORY), random).slice(0, half).sort((a, b) => a - b)
    const blocks: MainSkeleton[][] = [[], []]
    for (const category of ["E", "N"] as const) {
        const early = category === "E" ? earlyEmotional : earlyNeutral
        const late = range(EAB_STRUCTURE.WORDS_PER_CATEGORY).filter((word) => !early.includes(word))
        for (const lag of EAB_STRUCTURE.LAGS as readonly EabLag[]) {
            // the cell's T2 words per block: Lag 3 starts with the early words
            const wordsOfBlock = (block: 1 | 2) => ((lag === 3) === (block === 1) ? early : late)
            const t1Words = shuffled(range(EAB_STRUCTURE.T1_WORDS), random)
            // per block every T1 position twice (4 times per cell)
            const positions = [1, 2].map(() => shuffled(EAB_STRUCTURE.T1_POSITIONS.flatMap((position) => [position, position]), random))
            const t1Slots = balancedSlots(EAB_STRUCTURE.PER_CELL, random)
            const t2Slots = balancedSlots(EAB_STRUCTURE.PER_CELL, random)
            const t2Words = ([1, 2] as const).map((block) => shuffled(wordsOfBlock(block), random))
            for (let trial = 0; trial < EAB_STRUCTURE.PER_CELL; trial++) {
                const block = (trial < EAB_STRUCTURE.PER_CELL_PER_BLOCK ? 1 : 2) as 1 | 2
                const within = trial % EAB_STRUCTURE.PER_CELL_PER_BLOCK
                blocks[block - 1].push({
                    category,
                    lag,
                    block,
                    t1: t1Words[trial],
                    t2: t2Words[block - 1][within],
                    t1Position: positions[block - 1][within],
                    t1Slot: t1Slots[trial],
                    t2Slot: t2Slots[trial]
                })
            }
        }
    }
    let ordered: MainSkeleton[] = []
    for (let attempt = 0; attempt < 50; attempt++) {
        const next: MainSkeleton[] = []
        for (const block of blocks) next.push(...arrangeSequence(block, EAB_SEQUENCE_CONSTRAINTS, random, { prefix: next }))
        ordered = next
        if (satisfiesConstraints(next, EAB_SEQUENCE_CONSTRAINTS)) break
    }
    const main: EabTrialPlan[] = ordered.map((skeleton, index): EabTrialPlan => {
        const categoryOrder = skeleton.category === "E" ? emotionalOrder : neutralOrder
        return {
            stage: "main",
            index,
            block: skeleton.block,
            category: skeleton.category,
            lag: skeleton.lag,
            t1Position: skeleton.t1Position,
            t1: skeleton.t1,
            t2: skeleton.t2,
            t1Options: placeOptions(skeleton.t1, alternativesOf(t1Order, skeleton.t1), skeleton.t1Slot, random),
            t2Options: placeOptions(skeleton.t2, alternativesOf(categoryOrder, skeleton.t2), skeleton.t2Slot, random),
            t1Slot: skeleton.t1Slot,
            t2Slot: skeleton.t2Slot,
            stream: buildStream(skeleton.t1, skeleton.t2, skeleton.t1Position, skeleton.lag, random)
        }
    })
    // the practice: 8 different T1 words, every practice word once, 4 trials
    // per lag, the correct place twice per place for both questions; the
    // practice word's wrong options from its listed order (i+1, i+3, i+5)
    const practiceT1 = shuffled(range(EAB_STRUCTURE.T1_WORDS), random).slice(0, EAB_STRUCTURE.PRACTICE_TRIALS)
    const practiceT2 = shuffled(range(EAB_STRUCTURE.PRACTICE_TRIALS), random)
    const practiceLags = shuffled(range(EAB_STRUCTURE.PRACTICE_TRIALS).map((index) => (index < EAB_STRUCTURE.PRACTICE_PER_LAG ? 3 : 8) as EabLag), random)
    const practiceT1Slots = balancedSlots(EAB_STRUCTURE.PRACTICE_TRIALS, random)
    const practiceT2Slots = balancedSlots(EAB_STRUCTURE.PRACTICE_TRIALS, random)
    const practiceSkeleton = range(EAB_STRUCTURE.PRACTICE_TRIALS).map((index) => ({
        category: "P" as const,
        lag: practiceLags[index],
        t1: practiceT1[index],
        t2: practiceT2[index],
        t1Slot: practiceT1Slots[index],
        t2Slot: practiceT2Slots[index]
    }))
    const practiceListed = range(EAB_STRUCTURE.PRACTICE_TRIALS)
    const practice: EabTrialPlan[] = arrangeSequence(practiceSkeleton, EAB_PRACTICE_CONSTRAINTS, random).map((skeleton, index): EabTrialPlan => ({
        stage: "practice",
        index,
        block: 0,
        category: "P",
        lag: skeleton.lag,
        t1Position: EAB_STRUCTURE.PRACTICE_T1_POSITION,
        t1: skeleton.t1,
        t2: skeleton.t2,
        t1Options: placeOptions(skeleton.t1, alternativesOf(t1Order, skeleton.t1), skeleton.t1Slot, random),
        t2Options: placeOptions(skeleton.t2, alternativesOf(practiceListed, skeleton.t2, EAB_STRUCTURE.PRACTICE_ALTERNATIVE_OFFSETS), skeleton.t2Slot, random),
        t1Slot: skeleton.t1Slot,
        t2Slot: skeleton.t2Slot,
        stream: buildStream(skeleton.t1, skeleton.t2, EAB_STRUCTURE.PRACTICE_T1_POSITION, skeleton.lag, random)
    }))
    return {
        seed,
        generatorVersion: EAB_GENERATOR_VERSION,
        language,
        materialVersion: material.materialVersion,
        t1Order,
        emotionalOrder,
        neutralOrder,
        earlyEmotional,
        earlyNeutral,
        practice,
        main
    }
}

// the list a trial's T2 (and its options) come from
export function t2ListOf(material: EabMaterial, category: EabTrialPlan["category"]): readonly string[] {
    return category === "E" ? material.emotional : category === "N" ? material.neutral : material.practiceT2
}

// the words of one trial: the 18 stream words, the two targets and both option sets
export function wordsOfTrial(material: EabMaterial, trial: EabTrialPlan): { stream: Array<{ word: string; kind: EabStreamKind }>; t1: string; t2: string; t1Options: string[]; t2Options: string[] } {
    const list = t2ListOf(material, trial.category)
    return {
        stream: trial.stream.map((entry) => ({
            kind: entry.kind,
            word: entry.kind === "T1" ? material.t1[entry.index] : entry.kind === "T2" ? list[entry.index] : material.distractors[entry.index]
        })),
        t1: material.t1[trial.t1],
        t2: list[trial.t2],
        t1Options: trial.t1Options.map((index) => material.t1[index]),
        t2Options: trial.t2Options.map((index) => list[index])
    }
}

// --- frames ---------------------------------------------------------------------------

// the planned whole frames of one measurement: the SOA, the word's time on
// screen (at least one empty frame within each position) and the rest
export interface EabFramePlan {
    soa: number
    word: number
    blank: number
}

export function framePlanFor(frameMs: number): EabFramePlan {
    const soa = Math.max(2, framesForDuration(EAB_TIMING.SOA_MS, frameMs))
    const word = Math.max(1, Math.min(framesForDuration(EAB_TIMING.WORD_MS, frameMs), soa - 1))
    return { soa, word, blank: soa - word }
}

// the planned times of a frame plan in ms
export function plannedTimesFor(plan: EabFramePlan, frameMs: number): { soaMs: number; wordMs: number; lag3Ms: number; lag8Ms: number; streamMs: number } {
    return {
        soaMs: plan.soa * frameMs,
        wordMs: plan.word * frameMs,
        lag3Ms: 3 * plan.soa * frameMs,
        lag8Ms: 8 * plan.soa * frameMs,
        streamMs: EAB_STRUCTURE.POSITIONS * plan.soa * frameMs
    }
}

// "soa,word,blank": the plan as it is stored per segment
export function framePlanCode(plan: EabFramePlan | null): string {
    return plan ? [plan.soa, plan.word, plan.blank].join(",") : "x"
}

// below 50 observed frames per second (or no plausible measurement) a block
// does not start; refused only below 49.5 (a 50 Hz display always passes)
export function refreshTooSlow(frameMs: number | null): boolean {
    return frameMs === null || !Number.isFinite(frameMs) || frameMs <= 0 || 1000 / frameMs < EAB_TIMING.MIN_REFRESH_HZ - EAB_TIMING.REFRESH_TOLERANCE_HZ
}

// A part (the practice, block 1, block 2) starts only at the page's normal
// size, without pinch zoom (window.visualViewport.scale above 1 plus the
// stage guard's tolerance): the field and its words are fixed CSS px, the
// zoom at a part's start is locked for the part, and only the normal size,
// where pinching out ends, can be found again by hand within the lock's
// tolerance. A pinch-zoomed field can also be wider than the visual
// viewport or stand partly beside it, which the field check before a
// stream (stageReveal) cannot scroll sideways. No scale (no visual
// viewport) counts as the normal size.
export function pinchZoomedIn(scale: unknown): boolean {
    return typeof scale === "number" && Number.isFinite(scale) && scale > 1 + STAGE_TOLERANCE.scale
}

// the frame intervals of a measurement longer than 1.5 median frames
export function countLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !Number.isFinite(frameMs)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// the notice before block 2: many long intervals in its measurement, or many
// technically invalid trials in block 1
export function irregularDisplay(longIntervals: number, previousTrials: number, previousTechnical: number): boolean {
    if (longIntervals >= EAB_THRESHOLDS.IRREGULAR_LONG_INTERVALS) return true
    return previousTrials > 0 && previousTechnical / previousTrials >= EAB_THRESHOLDS.IRREGULAR_TECHNICAL_SHARE
}

// the steps of one trial: the fixation, 18 words with their empty frames, the
// empty field after the stream, the questions (open-ended)
export type EabSequenceStep = "fixation" | `w${number}` | `b${number}` | "post" | "response"

export function wordStep(position: number): `w${number}` {
    return `w${position}`
}

export function blankStep(position: number): `b${number}` {
    return `b${position}`
}

export interface EabFrameLog {
    onsets: Partial<Record<string, number>>
    intervals: Partial<Record<string, number[]>>
}

// the critical window is the stream itself (the first word's onset to the
// empty field after the stream): an interval over 1.5 median frames, a word
// on screen or an SOA more than one median frame off its plan, or the T1-T2
// onset distance more than one median frame off lag x SOA
export type EabTimingFault = "frameStall" | "wordDuration" | "soa" | "lagDistance"

export interface EabPresentationCheck {
    plannedLagMs: number
    // the measured onset distance T1 -> T2
    lagMs: number | null
    // the first word's onset to the empty field after the stream (plan: 18 SOAs)
    streamMs: number | null
    longestIntervalMs: number | null
    // the largest deviations from the plan
    wordDeviationMs: number | null
    soaDeviationMs: number | null
    fault: EabTimingFault | null
}

// The technical judgement of one stream from its frame log, once the
// questions have begun. A stream that never ended (no onset of the empty
// field after it) is not judged here: its interruption already voids it.
export function checkRsvpPresentation(input: { frameMs: number; plan: EabFramePlan; t1Position: number; lag: number; log: EabFrameLog }): EabPresentationCheck {
    const { frameMs, plan, t1Position, lag, log } = input
    const onset = (step: string) => {
        const value = log.onsets[step]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const plannedLagMs = lag * plan.soa * frameMs
    const t1Onset = onset(wordStep(t1Position))
    const t2Onset = onset(wordStep(t1Position + lag))
    const lagMs = t1Onset !== null && t2Onset !== null ? t2Onset - t1Onset : null
    const first = onset(wordStep(1))
    const end = onset("post")
    const streamMs = first !== null && end !== null ? end - first : null
    const intervals: number[] = []
    for (let position = 1; position <= EAB_STRUCTURE.POSITIONS; position++) {
        for (const step of [wordStep(position), blankStep(position)]) {
            for (const value of log.intervals[step] ?? []) {
                if (Number.isFinite(value)) intervals.push(value)
            }
        }
    }
    const longestIntervalMs = intervals.length > 0 ? Math.max(...intervals) : null
    let wordDeviationMs: number | null = null
    let soaDeviationMs: number | null = null
    for (let position = 1; position <= EAB_STRUCTURE.POSITIONS; position++) {
        const shown = onset(wordStep(position))
        const hidden = onset(blankStep(position))
        const next = position < EAB_STRUCTURE.POSITIONS ? onset(wordStep(position + 1)) : end
        if (shown !== null && hidden !== null) {
            const deviation = hidden - shown - plan.word * frameMs
            if (wordDeviationMs === null || Math.abs(deviation) > Math.abs(wordDeviationMs)) wordDeviationMs = deviation
        }
        if (shown !== null && next !== null) {
            const deviation = next - shown - plan.soa * frameMs
            if (soaDeviationMs === null || Math.abs(deviation) > Math.abs(soaDeviationMs)) soaDeviationMs = deviation
        }
    }
    let fault: EabTimingFault | null = null
    if (end !== null) {
        if (longestIntervalMs !== null && longestIntervalMs > FRAME_STALL_FACTOR * frameMs) fault = "frameStall"
        else if (wordDeviationMs !== null && Math.abs(wordDeviationMs) > frameMs) fault = "wordDuration"
        else if (soaDeviationMs !== null && Math.abs(soaDeviationMs) > frameMs) fault = "soa"
        else if (lagMs === null || Math.abs(lagMs - plannedLagMs) > frameMs) fault = "lagDistance"
    }
    return { plannedLagMs, lagMs, streamMs, longestIntervalMs, wordDeviationMs, soaDeviationMs, fault }
}

// --- records ----------------------------------------------------------------------

export type EabSegment = "practice" | "block1" | "block2"
export const EAB_SEGMENTS: readonly EabSegment[] = ["practice", "block1", "block2"]
// why a trial is technically invalid: the page hidden (from the fixation to
// the end of the second question), the stage, the window width, the zoom,
// the pinch zoom or the orientation changed during the stream, or a timing fault
export type EabTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage" | EabTimingFault
export type EabInputMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
// one question's answer: the chosen slot 1-4, "d" for "Don't know", "t" for
// no answer within 3 s, "x" when the question was never asked (an interruption before it)
export type EabAnswerCode = "1" | "2" | "3" | "4" | "d" | "t" | "x"

export interface EabTrial {
    kind: "trial"
    stage: EabStage
    isPractice: boolean
    trialIndex: number
    block: 0 | 1 | 2
    category: EabCategory | "P"
    lag: EabLag
    cell: EabCell | null
    t1Position: number
    t1: number
    t2: number
    // 0-based correct slots
    t1Slot: number
    t2Slot: number
    t1Answer: EabAnswerCode
    t2Answer: EabAnswerCode
    // null for a technically invalid trial (its answers stay in the record, unscored)
    t1Correct: boolean | null
    t2Correct: boolean | null
    // from each question's onset (stored, never interpreted)
    t1RtMs: number | null
    t2RtMs: number | null
    technical: EabTechnical | null
    // presses before a question accepted them (digits or a press on the
    // field from the fixation to the first question, digits or presses on
    // an option within 200 ms of the second question; discarded)
    earlyPresses: number
    inputMethod: EabInputMethod | null
    frameMs: number | null
    soaFrames: number | null
    wordFrames: number | null
    blankFrames: number | null
    plannedLagMs: number | null
    lagMs: number | null
    streamMs: number | null
    longestIntervalMs: number | null
    fixationMs: number | null
    timestampIso: string
}

export interface EabMeasurement {
    segment: EabSegment
    frameMs: number | null
    refreshHz: number | null
    plan: EabFramePlan
    longIntervals: number
    // below 50 frames per second: the block was not started
    refused: boolean
    // the irregular-display notice was shown before this part
    irregular: boolean
}

export interface EabEndRecord {
    kind: "end"
    // the student chose "Skip task" or "Skip today"
    skipped: boolean
    // the run ended at the display check ("Skip today" below 50 frames per second)
    slowDisplay: boolean
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
    seed: number
    generatorVersion: string
    language: EabLanguage
    materialVersion: string
    devicePixelRatio: number | null
    // window blurs while a trial ran (logged only, never counted against a trial)
    blurCount: number
    measurements: EabMeasurement[]
}

export type EabRecord = EabTrial | EabEndRecord

export function isEabEndRecord(record: EabRecord): record is EabEndRecord {
    return (record as EabEndRecord).kind === "end"
}

// how one question ended
export type EabQuestionEnd =
    | { kind: "choice"; slot: number; atMs: number; method: EabInputMethod }
    | { kind: "dontKnow"; atMs: number; method: EabInputMethod }
    | { kind: "timeout" }
    | { kind: "notAsked" }

export interface EabTrialRecordInput {
    plan: EabTrialPlan
    first: EabQuestionEnd
    second: EabQuestionEnd
    // the questions' onsets (performance.now() clock)
    firstOnsetMs: number | null
    secondOnsetMs: number | null
    // an interruption that voids the trial (hidden page, a change of the view during the stream)
    interruption: Exclude<EabTechnical, EabTimingFault> | null
    frameMs: number | null
    framePlan: EabFramePlan | null
    log: EabFrameLog
    earlyPresses: number
    timestampIso: string
}

function rounded(value: number | null | undefined, digits: number): number | null {
    return typeof value === "number" && Number.isFinite(value) ? Number(value.toFixed(digits)) : null
}

// one question's answer code and its time; a choice later than the limit
// (a late timer) is no answer
function answerOf(end: EabQuestionEnd, onset: number | null): { code: EabAnswerCode; rtMs: number | null; method: EabInputMethod | null } {
    if (end.kind === "notAsked") return { code: "x", rtMs: null, method: null }
    if (end.kind === "timeout") return { code: "t", rtMs: null, method: null }
    const rt = onset === null ? null : end.atMs - onset
    if (rt === null || rt < 0 || rt > EAB_TIMING.RESPONSE_LIMIT_MS) return { code: "t", rtMs: null, method: null }
    return { code: end.kind === "dontKnow" ? "d" : (String(end.slot + 1) as EabAnswerCode), rtMs: Math.round(rt), method: end.method }
}

// One trial as a record (kept pure so the rules are tested): an interruption
// voids the trial, a timing fault of the stream voids it too (its answers
// stay in the record, unscored); "Don't know", a wrong choice and no answer
// within 3 s are all not correct.
export function buildEabTrialRecord(input: EabTrialRecordInput): EabTrial {
    const { plan, log, frameMs, framePlan } = input
    const check = frameMs !== null && framePlan !== null && typeof log.onsets.response === "number"
        ? checkRsvpPresentation({ frameMs, plan: framePlan, t1Position: plan.t1Position, lag: plan.lag, log })
        : null
    const technical: EabTechnical | null = input.interruption ?? check?.fault ?? null
    const first = answerOf(input.first, input.firstOnsetMs)
    const second = answerOf(input.second, input.secondOnsetMs)
    const fixation = log.onsets.fixation
    const firstWord = log.onsets[wordStep(1)]
    return {
        kind: "trial",
        stage: plan.stage,
        isPractice: plan.stage === "practice",
        trialIndex: plan.index,
        block: plan.block,
        category: plan.category,
        lag: plan.lag,
        cell: plan.category === "P" ? null : cellOf(plan.category, plan.lag),
        t1Position: plan.t1Position,
        t1: plan.t1,
        t2: plan.t2,
        t1Slot: plan.t1Slot,
        t2Slot: plan.t2Slot,
        t1Answer: first.code,
        t2Answer: second.code,
        t1Correct: technical === null ? first.code === String(plan.t1Slot + 1) : null,
        t2Correct: technical === null ? second.code === String(plan.t2Slot + 1) : null,
        t1RtMs: first.rtMs,
        t2RtMs: second.rtMs,
        technical,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        inputMethod: second.method ?? first.method,
        frameMs: rounded(frameMs, 3),
        soaFrames: framePlan ? framePlan.soa : null,
        wordFrames: framePlan ? framePlan.word : null,
        blankFrames: framePlan ? framePlan.blank : null,
        plannedLagMs: check ? rounded(check.plannedLagMs, 1) : null,
        lagMs: check ? rounded(check.lagMs, 1) : null,
        streamMs: check ? rounded(check.streamMs, 1) : null,
        longestIntervalMs: check ? rounded(check.longestIntervalMs, 1) : null,
        fixationMs: typeof fixation === "number" && typeof firstWord === "number" ? Number((firstWord - fixation).toFixed(1)) : null,
        timestampIso: input.timestampIso
    }
}

// --- scoring ----------------------------------------------------------------------

export interface EabCellScore {
    cell: EabCell
    // technically valid trials
    valid: number
    t1Correct: number
    // correct T2 among the valid trials with a correct T1
    t2GivenT1: number
    // correct T2 among all valid trials
    t2Correct: number
    technical: number
    dontKnowT1: number
    dontKnowT2: number
    timeoutT1: number
    timeoutT2: number
    // unrounded percentages (null without a denominator)
    t1Pct: number | null
    t2GivenT1Pct: number | null
    t2Pct: number | null
}

function percentOf(numerator: number, denominator: number): number | null {
    return denominator > 0 ? (numerator / denominator) * 100 : null
}

export function scoreCells(main: readonly EabTrial[]): EabCellScore[] {
    return EAB_CELLS.map((cell) => {
        const ofCell = main.filter((trial) => trial.cell === cell)
        const valid = ofCell.filter((trial) => trial.technical === null)
        const t1Correct = valid.filter((trial) => trial.t1Correct === true)
        const t2GivenT1 = t1Correct.filter((trial) => trial.t2Correct === true).length
        const t2Correct = valid.filter((trial) => trial.t2Correct === true).length
        return {
            cell,
            valid: valid.length,
            t1Correct: t1Correct.length,
            t2GivenT1,
            t2Correct,
            technical: ofCell.length - valid.length,
            dontKnowT1: valid.filter((trial) => trial.t1Answer === "d").length,
            dontKnowT2: valid.filter((trial) => trial.t2Answer === "d").length,
            timeoutT1: valid.filter((trial) => trial.t1Answer === "t").length,
            timeoutT2: valid.filter((trial) => trial.t2Answer === "t").length,
            t1Pct: percentOf(t1Correct.length, valid.length),
            t2GivenT1Pct: percentOf(t2GivenT1, t1Correct.length),
            t2Pct: percentOf(t2Correct, valid.length)
        }
    })
}

// the evaluability rule of the specification (a product rule of the teaching
// version): at least 8 technically valid trials with a correct T1 in every cell
export function isEvaluable(cells: readonly Pick<EabCellScore, "cell" | "t1Correct">[]): boolean {
    return EAB_CELLS.every((cell) => (cells.find((entry) => entry.cell === cell)?.t1Correct ?? 0) >= EAB_THRESHOLDS.MIN_T1_CORRECT_PER_CELL)
}

// --- compact codes ----------------------------------------------------------------
//
// The class CSV rebuilds every main trial: trialPlan "A5b3|C7a0|…" (the cell
// A Negative Lag 3, B Negative Lag 8, C Neutral Lag 3, D Neutral Lag 8; the
// T1 position 5-7; the T2 word and the T1 word as base-36 digits 0-b, the
// index in the material's list: the emotional, the neutral or the T1 list of
// the summary's materialVersion), answers (two characters per trial, T1
// then T2: the chosen option 1-4 counted in reading order, 1 top left, 2 top
// right, 3 bottom left, 4 bottom right; d "Don't know", t no answer within 3
// s, x not asked), correctSlots (two digits per trial, T1 then T2: the place
// of the correct option), validity (one character per trial: v valid, h
// page hidden, g window size, stage or orientation changed, z zoom or pinch
// zoom changed, f a frame interval over 1.5 median frames in the stream, w a
// word's time on screen, s an SOA, l the T1-T2 distance more than one median
// frame off) and lagMs (the measured T1-T2 onset distance in whole ms, x
// without one). The streams, the wrong options and their places follow from
// the seed, the language and the generator version
// (buildEmotionalAttentionalBlinkPlan). No cell starts with "-" and none of
// a complete run is a plain digit string.

const CELL_CODES: Record<EabCell, string> = { E3: "A", E8: "B", N3: "C", N8: "D" }
const TECHNICAL_CODES: Record<EabTechnical, string> = {
    hidden: "h",
    width: "g",
    stage: "g",
    orientation: "g",
    zoom: "z",
    pinch: "z",
    frameStall: "f",
    wordDuration: "w",
    soa: "s",
    lagDistance: "l"
}

export function planCodeOf(trial: Pick<EabTrial, "cell" | "t1Position" | "t2" | "t1">): string {
    return `${trial.cell ? CELL_CODES[trial.cell] : "P"}${trial.t1Position}${trial.t2.toString(36)}${trial.t1.toString(36)}`
}

export function validityCodeOf(trial: Pick<EabTrial, "technical">): string {
    return trial.technical === null ? "v" : TECHNICAL_CODES[trial.technical] ?? "t"
}

export interface DecodedEabTrial {
    cell: EabCell
    t1Position: number
    t2: number
    t1: number
    t1Answer: EabAnswerCode | null
    t2Answer: EabAnswerCode | null
    t1Slot: number | null
    t2Slot: number | null
    validity: string
    lagMs: number | null
}

// the reverse of the codes (the instructor guide documents them)
export function decodeEmotionalAttentionalBlinkCodes(summary: Record<string, unknown>): DecodedEabTrial[] {
    const parts = (key: string) => (typeof summary[key] === "string" && (summary[key] as string).length > 0 ? (summary[key] as string).split("|") : [])
    const plan = parts("trialPlan")
    const answers = parts("answers")
    const slots = parts("correctSlots")
    const validity = typeof summary.validity === "string" ? summary.validity : ""
    const lags = parts("lagMs")
    const cells = Object.fromEntries(Object.entries(CELL_CODES).map(([cell, code]) => [code, cell as EabCell]))
    const answer = (value: string | undefined): EabAnswerCode | null => (value !== undefined && /^[1-4dtx]$/.test(value) ? (value as EabAnswerCode) : null)
    return plan.flatMap((code, index): DecodedEabTrial[] => {
        const match = /^([ABCD])([5-7])([0-9a-b])([0-9a-b])$/.exec(code)
        if (!match) return []
        const answerPair = answers[index] ?? ""
        const slotPair = slots[index] ?? ""
        const lag = lags[index]
        return [{
            cell: cells[match[1]],
            t1Position: Number(match[2]),
            t2: parseInt(match[3], 36),
            t1: parseInt(match[4], 36),
            t1Answer: answer(answerPair[0]),
            t2Answer: answer(answerPair[1]),
            t1Slot: /^[1-4]$/.test(slotPair[0] ?? "") ? Number(slotPair[0]) - 1 : null,
            t2Slot: /^[1-4]$/.test(slotPair[1] ?? "") ? Number(slotPair[1]) - 1 : null,
            validity: validity[index] ?? "",
            lagMs: lag !== undefined && lag !== "x" && Number.isFinite(Number(lag)) ? Number(lag) : null
        }]
    })
}

// --- summary ----------------------------------------------------------------------

// skipped: skipped before the main part; displayTooSlow: the run ended at
// the display check; endedEarly: skipped at the block pause; tooFewT1Correct:
// fewer than 8 valid trials with a correct T1 in a cell
export type EabEffectReason = "skipped" | "displayTooSlow" | "endedEarly" | "tooFewT1Correct"

export const EAB_T2G_KEYS = ["t2gE3Pct", "t2gE8Pct", "t2gN3Pct", "t2gN8Pct"] as const
export const EAB_T1_KEYS = ["t1E3Pct", "t1E8Pct", "t1N3Pct", "t1N8Pct"] as const

export interface EabSummary {
    // T2 given a correct T1, percent, per cell (null without a trial with a correct T1)
    t2gE3Pct: number | null
    t2gE8Pct: number | null
    t2gN3Pct: number | null
    t2gN8Pct: number | null
    // T1 correct over the valid trials, percent, per cell
    t1E3Pct: number | null
    t1E8Pct: number | null
    t1N3Pct: number | null
    t1N8Pct: number | null
    // only for an evaluable person: negative minus neutral T2|T1 at Lag 3
    // (the preplanned contrast) and at Lag 8, and their difference, in points
    contrastLag3Pp: number | null
    contrastLag8Pp: number | null
    interactionPp: number | null
    evaluable: boolean
    effectReason: EabEffectReason | null
    // per cell (E3|E8|N3|N8): valid trials, correct T1, correct T2 given a
    // correct T1, correct T2 over all valid trials, technically invalid
    // trials, "Don't know" and no answer within 3 s per question (over the valid trials)
    validByCell: string
    t1CorrectByCell: string
    t2GivenT1ByCell: string
    t2CorrectByCell: string
    technicalByCell: string
    dontKnowT1ByCell: string
    dontKnowT2ByCell: string
    timeoutT1ByCell: string
    timeoutT2ByCell: string
    mainTrials: number
    technicalCount: number
    // the technically invalid main trials by cause: hidden|geometry|timing
    technicalByCause: string
    earlyPresses: number
    blurCount: number
    // correct T1 and T2 in the 8 practice trials (the last attempt of each): "t1|t2"
    practiceCorrect: string
    // per segment (practice|block1|block2, the measurement that started it):
    // the median frame, the planned frames "soa,word,blank", the planned
    // Lag 3 and Lag 8 distances "lag3,lag8" in ms
    frameMs: string
    framePlan: string
    lagPlanMs: string
    // the medians of the measured T1-T2 distances over the main trials: lag3|lag8
    lagMsMedians: string
    slowDisplayCount: number
    irregularNotices: number
    seed: number | null
    generatorVersion: string
    language: EabLanguage | null
    materialVersion: string
    devicePixelRatio: number | null
    // the compact codes (see above)
    trialPlan: string
    answers: string
    correctSlots: string
    validity: string
    lagMs: string
    skipped: boolean
    repeat: boolean
    // the task's own rule: a repeated run stays out of the class result
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule
    // decides, an omission never removes a person
    suspectCount: number
    timeoutRate: number
}

function joinPipe(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? "x" : String(value))).join("|")
}

// a pipe string of numbers back into numbers (null for x or garbage)
export function eabParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

function finiteMedian(values: Array<number | null>, digits: number): number | null {
    const numbers = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return roundOrNull(medianOrNull(numbers), digits)
}

export function computeEmotionalAttentionalBlinkSummary(records: readonly EabRecord[]): EabSummary {
    const end = records.find(isEabEndRecord) ?? null
    const trials = records.filter((record): record is EabTrial => !isEabEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    // the practice: the last attempt of every trial (an interrupted one is shown again)
    const practiceByIndex = new Map<number, EabTrial>()
    for (const trial of trials) {
        if (trial.stage === "practice") practiceByIndex.set(trial.trialIndex, trial)
    }
    const practice = [...practiceByIndex.values()]
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.skipped === true && main.length > 0
    const cells = scoreCells(main)
    const evaluable = isEvaluable(cells) && end?.slowDisplay !== true
    const t2g = cells.map((cell) => roundOrNull(cell.t2GivenT1Pct, 1))
    const t1 = cells.map((cell) => roundOrNull(cell.t1Pct, 1))
    let effectReason: EabEffectReason | null = null
    if (!evaluable) {
        if (end?.slowDisplay === true) effectReason = "displayTooSlow"
        else if (skipped) effectReason = "skipped"
        else if (endedEarly) effectReason = "endedEarly"
        else effectReason = "tooFewT1Correct"
    }
    // from the rounded cell values, so the headline (the mean of these
    // differences), the plotted class means and the paired panel agree
    const difference = (minuend: number | null, subtrahend: number | null) => (evaluable && minuend !== null && subtrahend !== null ? roundOrNull(minuend - subtrahend, 1) : null)
    const contrastLag3Pp = difference(t2g[0], t2g[2])
    const contrastLag8Pp = difference(t2g[1], t2g[3])
    const interactionPp = contrastLag3Pp !== null && contrastLag8Pp !== null ? roundOrNull(contrastLag3Pp - contrastLag8Pp, 1) : null
    const technicalOf = (causes: readonly EabTechnical[]) => main.filter((trial) => trial.technical !== null && causes.includes(trial.technical)).length
    // the last accepted measurement of each segment
    const measurement = (segment: EabSegment) => {
        const accepted = (end?.measurements ?? []).filter((entry) => entry.segment === segment && !entry.refused)
        return accepted.length > 0 ? accepted[accepted.length - 1] : null
    }
    const lagPlan = (segment: EabSegment) => {
        const entry = measurement(segment)
        if (!entry || entry.frameMs === null) return "x"
        const times = plannedTimesFor(entry.plan, entry.frameMs)
        return `${roundOrNull(times.lag3Ms, 1)},${roundOrNull(times.lag8Ms, 1)}`
    }
    const repeat = end?.repeat === true
    return {
        t2gE3Pct: t2g[0],
        t2gE8Pct: t2g[1],
        t2gN3Pct: t2g[2],
        t2gN8Pct: t2g[3],
        t1E3Pct: t1[0],
        t1E8Pct: t1[1],
        t1N3Pct: t1[2],
        t1N8Pct: t1[3],
        contrastLag3Pp,
        contrastLag8Pp,
        interactionPp,
        evaluable,
        effectReason,
        validByCell: cells.map((cell) => cell.valid).join("|"),
        t1CorrectByCell: cells.map((cell) => cell.t1Correct).join("|"),
        t2GivenT1ByCell: cells.map((cell) => cell.t2GivenT1).join("|"),
        t2CorrectByCell: cells.map((cell) => cell.t2Correct).join("|"),
        technicalByCell: cells.map((cell) => cell.technical).join("|"),
        dontKnowT1ByCell: cells.map((cell) => cell.dontKnowT1).join("|"),
        dontKnowT2ByCell: cells.map((cell) => cell.dontKnowT2).join("|"),
        timeoutT1ByCell: cells.map((cell) => cell.timeoutT1).join("|"),
        timeoutT2ByCell: cells.map((cell) => cell.timeoutT2).join("|"),
        mainTrials: main.length,
        technicalCount: main.filter((trial) => trial.technical !== null).length,
        technicalByCause: [technicalOf(["hidden"]), technicalOf(["width", "stage", "orientation", "zoom", "pinch"]), technicalOf(["frameStall", "wordDuration", "soa", "lagDistance"])].join("|"),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        blurCount: Math.max(0, Math.round(end?.blurCount ?? 0)),
        practiceCorrect: `${practice.filter((trial) => trial.t1Correct === true).length}|${practice.filter((trial) => trial.t2Correct === true).length}`,
        frameMs: joinPipe(EAB_SEGMENTS.map((segment) => roundOrNull(measurement(segment)?.frameMs ?? null, 2))),
        framePlan: EAB_SEGMENTS.map((segment) => framePlanCode(measurement(segment)?.plan ?? null)).join("|"),
        lagPlanMs: EAB_SEGMENTS.map(lagPlan).join("|"),
        lagMsMedians: joinPipe(([3, 8] as const).map((lag) => finiteMedian(main.filter((trial) => trial.lag === lag).map((trial) => trial.lagMs), 1))),
        slowDisplayCount: (end?.measurements ?? []).filter((entry) => entry.refused).length,
        irregularNotices: (end?.measurements ?? []).filter((entry) => entry.irregular).length,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? EAB_GENERATOR_VERSION,
        language: end?.language ?? null,
        materialVersion: end?.materialVersion ?? "",
        devicePixelRatio: end?.devicePixelRatio ?? null,
        trialPlan: main.map(planCodeOf).join("|"),
        answers: main.map((trial) => `${trial.t1Answer}${trial.t2Answer}`).join("|"),
        correctSlots: main.map((trial) => `${trial.t1Slot + 1}${trial.t2Slot + 1}`).join("|"),
        validity: main.map(validityCodeOf).join(""),
        lagMs: main.map((trial) => (typeof trial.lagMs === "number" && Number.isFinite(trial.lagMs) ? String(Math.max(0, Math.round(trial.lagMs))) : "x")).join("|"),
        skipped,
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- reading summaries (presenter, result view) -----------------------------------------

const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a complete comparison: evaluable, the headline and the four cell values
export function hasEabComparison(summary: Record<string, unknown>): boolean {
    return summary.evaluable === true && finite(summary.contrastLag3Pp) && EAB_T2G_KEYS.every((key) => finite(summary[key]))
}

// a person's unconditional T2 share of one cell (T2 correct over the valid trials)
export function t2OverallPctOf(summary: Record<string, unknown>, cell: EabCell): number | null {
    const index = EAB_CELLS.indexOf(cell)
    const valid = eabParsePipe(summary.validByCell, 4)[index]
    const correct = eabParsePipe(summary.t2CorrectByCell, 4)[index]
    if (valid === null || correct === null || valid <= 0) return null
    return Number(((correct / valid) * 100).toFixed(1))
}

// a share over a person's valid main trials of one of the per-cell count strings (all four cells)
export function shareOverValidOf(summary: Record<string, unknown>, key: string): number | null {
    const valid = eabParsePipe(summary.validByCell, 4)
    const counts = eabParsePipe(summary[key], 4)
    if (valid.some((value) => value === null) || counts.some((value) => value === null)) return null
    const total = (valid as number[]).reduce((sum, value) => sum + value, 0)
    if (total <= 0) return null
    return Number((((counts as number[]).reduce((sum, value) => sum + value, 0) / total) * 100).toFixed(1))
}

// the personal paragraph's "The task was ended early." (not after the
// display check's sentence, which already says so)
export function showsEndedEarlyLine(summary: Pick<EabSummary, "effectReason">): boolean {
    return summary.effectReason === "endedEarly"
}

// --- rehearsal ----------------------------------------------------------------------

export interface SimulatedEabProfile {
    // the chance of a correct T1
    pT1: number
    // the chance of a correct T2 given a correct T1, per cell (E3, E8, N3, N8)
    pT2: [number, number, number, number]
    // after a wrong T1 the T2 is harder
    pT2AfterMiss: number
    dontKnowRate: number
    timeoutRate: number
    technicalRate: number
}

export function drawSimulatedEabProfile(random: () => number): SimulatedEabProfile {
    const gauss = () => (random() + random() + random() + random() - 2) * 0.8
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
    const pT1 = clamp(0.86 + 0.07 * gauss(), 0.6, 0.99)
    const lag8 = clamp(0.82 + 0.08 * gauss(), 0.45, 0.98)
    // a blink at Lag 3 of about 20 points, varying between persons
    const neutral3 = clamp(lag8 - (0.2 + 0.1 * gauss()), 0.25, 0.95)
    // a small and uncertain advantage of the emotional words, larger at Lag 3 for some
    const advantage3 = 0.06 + 0.1 * gauss()
    const advantage8 = 0.02 + 0.06 * gauss()
    return {
        pT1,
        pT2: [clamp(neutral3 + advantage3, 0.2, 0.98), clamp(lag8 + advantage8, 0.3, 0.99), neutral3, lag8],
        pT2AfterMiss: clamp(neutral3 - 0.15, 0.2, 0.8),
        dontKnowRate: random() * 0.06,
        timeoutRate: random() < 0.15 ? 0.04 + random() * 0.08 : random() * 0.02,
        technicalRate: random() * 0.03
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile with a perfect frame log, recorded as the runner would
export function simulateEabRecords(random: () => number, profile: SimulatedEabProfile, language: EabLanguage, frameMs = 1000 / 60, extras: Partial<Pick<EabEndRecord, "devicePixelRatio">> = {}): EabRecord[] {
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const plan = buildEmotionalAttentionalBlinkPlan(seed, language)
    const framePlan = framePlanFor(frameMs)
    const records: EabRecord[] = []
    const answer = (correctSlot: number, pCorrect: number, at: number): EabQuestionEnd => {
        if (random() < profile.timeoutRate) return { kind: "timeout" }
        if (random() < profile.dontKnowRate) return { kind: "dontKnow", atMs: at, method: "key" }
        if (random() < pCorrect) return { kind: "choice", slot: correctSlot, atMs: at, method: random() < 0.5 ? "key" : "touch" }
        const wrong = [0, 1, 2, 3].filter((slot) => slot !== correctSlot)
        return { kind: "choice", slot: wrong[Math.min(2, Math.floor(random() * 3))], atMs: at, method: "key" }
    }
    const simulate = (trial: EabTrialPlan): EabTrial => {
        const log: EabFrameLog = { onsets: {}, intervals: {} }
        let at = 1000
        log.onsets.fixation = at
        at += 24 * frameMs
        for (let position = 1; position <= EAB_STRUCTURE.POSITIONS; position++) {
            log.onsets[wordStep(position)] = at
            log.intervals[wordStep(position)] = Array.from({ length: framePlan.word }, () => frameMs)
            at += framePlan.word * frameMs
            log.onsets[blankStep(position)] = at
            log.intervals[blankStep(position)] = Array.from({ length: framePlan.blank }, () => frameMs)
            at += framePlan.blank * frameMs
        }
        log.onsets.post = at
        at += 12 * frameMs
        log.onsets.response = at
        const technical = random() < profile.technicalRate
        const cellIndex = trial.category === "P" ? 2 + (trial.lag === 3 ? 0 : 1) : EAB_CELLS.indexOf(cellOf(trial.category, trial.lag))
        const first = answer(trial.t1Slot, profile.pT1, at + 700 + Math.round(random() * 900))
        const firstOnset = at
        const secondOnset = first.kind === "timeout" ? at + EAB_TIMING.RESPONSE_LIMIT_MS : (first as { atMs: number }).atMs
        const t1Right = first.kind === "choice" && first.slot === trial.t1Slot
        const second = answer(trial.t2Slot, t1Right ? profile.pT2[cellIndex] : profile.pT2AfterMiss, secondOnset + 600 + Math.round(random() * 900))
        return buildEabTrialRecord({
            plan: trial,
            first,
            second,
            firstOnsetMs: firstOnset,
            secondOnsetMs: secondOnset,
            interruption: technical ? "hidden" : null,
            frameMs,
            framePlan,
            log,
            earlyPresses: 0,
            timestampIso: "2026-10-21T00:00:00.000Z"
        })
    }
    for (const trial of plan.practice) records.push(simulate(trial))
    for (const trial of plan.main) records.push(simulate(trial))
    const measurement = (segment: EabSegment): EabMeasurement => ({ segment, frameMs, refreshHz: Number((1000 / frameMs).toFixed(1)), plan: framePlan, longIntervals: 0, refused: false, irregular: false })
    records.push({
        kind: "end",
        skipped: false,
        slowDisplay: false,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        language,
        materialVersion: plan.materialVersion,
        devicePixelRatio: extras.devicePixelRatio ?? null,
        blurCount: 0,
        measurements: EAB_SEGMENTS.map(measurement)
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (a
// personal chance of a correct T1 around 86 %, a blink of about 20 points
// at Lag 3, a small and uncertain advantage of the emotional words, a few
// "Don't know" answers, timeouts and technical failures; some persons miss
// the 8-trial rule), scored by the task's own summary, so the cell values,
// counts, codes and the headline always agree. The seed's language, frame
// measurements and pixel ratio are kept; a skipped seed stays skipped.
export function reconcileSimulatedEmotionalAttentionalBlinkSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = eabParsePipe(seed.frameMs, EAB_SEGMENTS.length).find((value): value is number => typeof value === "number" && value > 0) ?? 1000 / 60
    const language: EabLanguage = seed.language === "de" ? "de" : "en"
    const records = simulateEabRecords(random, drawSimulatedEabProfile(random), language, frameMs, {
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computeEmotionalAttentionalBlinkSummary(records) as unknown as Record<string, unknown>
}
