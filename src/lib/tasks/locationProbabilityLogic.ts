// Pure logic of Letter Search (location_probability.tsx): trial plan, display
// layout, box size, summary and the per-tab run store. No React, no "@/"
// imports and nothing from practice.tsx, so the unit tests (plain strict tsc,
// no JSX, no path aliases) can import it directly.
//
// Design in short: during training one "rich" quadrant holds the target on
// richPer24 of every 24 trials; in the test blocks every quadrant is equally
// likely. All contrasts are "sparse minus rich", so a positive value means the
// student was faster in the rich quadrant. The learning claim rests on the
// test contrast; the training contrast includes repetition priming.

import { LPL_TASK_VERSION, validateLplConfig, type LplConfig } from "./taskMetadata"
import { mean, median } from "./taskMath"
import { stripLocalePrefix } from "../locale"

// the seeded generator moved to taskMath.ts (v0.16.2, shared with the
// colour report); re-exported so the runner and the tests keep their import
export { createRng } from "./taskMath"

export { validateLplConfig, LPL_DEFAULT_CONFIG, LPL_TIMING, LPL_TASK_VERSION, type LplConfig } from "./taskMetadata"

export type LplQuadrant = "TL" | "TR" | "BL" | "BR"
export type LplPhase = "practice" | "train" | "test"

export interface LplTrialRecord {
    kind: "trial"
    // 0-based position in the full stream (practice first)
    trialIndex: number
    // phase === "practice" (filterMainTrials-compatible)
    isPractice: boolean
    phase: LplPhase
    // 0-based within the phase
    block: number
    quadrant: LplQuadrant
    // quadrant === richQuadrant, in every phase
    isRich: boolean
    // 0-5 eccentricity class (see cellCentre)
    cellClass: number
    // design units after jitter, 1 decimal
    targetX: number
    targetY: number
    orientation: "left" | "right"
    // quadrant equals the planned quadrant 1 trial earlier in the stream
    lag1Repeat: boolean
    // ... 2 trials earlier (independent of lag1Repeat)
    lag2Repeat: boolean
    response: "left" | "right" | null
    correct: boolean
    // timeout: timeoutMs
    rtMs: number
    timeout: boolean
    // !timeout && rtMs < 150 (negative RTs included)
    suspectRT: boolean
    // event.isTrusted ? "key" : "rail"; null on timeout
    input: "key" | "rail" | null
    // rendered box width in CSS px at onset
    boxPx: number
    timestampIso: string
}

export interface LplEndRecord {
    kind: "end"
    richQuadrant: LplQuadrant
    awarenessChoice: LplQuadrant | null
    awarenessRtMs: number | null
    confidence: 1 | 2 | 3 | null
    // validated config of this run: the summary is recomputed on every view
    // without the config, so it reads richPer24 and the design string from here
    settings: LplConfig
    // median rAF interval during GET_READY
    frameMs: number | null
    // training trials completed in earlier mounts under this run key (0 = clean)
    priorTrainingTrials: number
    // runs completed (questions answered) earlier under this run key
    priorRuns: number
    // true if the questions were reached after a remount
    questionResumed: boolean
    seed: number
    timestampIso: string
}

export type LplRecord = LplTrialRecord | LplEndRecord

export interface LplItem {
    // centre in design units
    x: number
    y: number
    // rotation of an L about its centre; the target T always has 0 (its
    // orientation is part of its path)
    rotation: 0 | 90 | 180 | 270
    isTarget: boolean
}

// The record fields fixed at plan time, plus the display (target first)
export interface LplPlannedTrial extends Pick<LplTrialRecord,
    "trialIndex" | "isPractice" | "phase" | "block" | "quadrant" | "isRich" | "cellClass"
    | "targetX" | "targetY" | "orientation" | "lag1Repeat" | "lag2Repeat"> {
    items: LplItem[]
}

export interface LplPlan {
    richQuadrant: LplQuadrant
    trials: LplPlannedTrial[]
}

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">

export const LPL_QUADRANTS: readonly LplQuadrant[] = ["TL", "TR", "BL", "BR"]

export const LPL_GEOMETRY = {
    BOX_W: 360,
    BOX_H: 240,
    CELL: 60,
    JITTER: 8,
    ITEM: 24,
    STROKE: 3,
    MAX_SCALE: 2,
    RESERVE_FOCUS_PX: 38,
    RESERVE_NORMAL_PX: 6
} as const

export const LPL_RULES = {
    MIN_CELL: 4,
    MIN_EPOCH_CELL: 3,
    ACCURACY_GATE: 80,
    SUSPECT_MS: 150,
    MAX_RESPONSE_RUN: 4,
    BLOCK_TRIES: 10000,
    ORIENTATION_TRIES: 200
} as const

export const LPL_RUN = {
    STORAGE_PREFIX: "classperiment.lpl.run.v1|",
    TTL_MS: 3 * 3600 * 1000,
    QUESTION_RESUME_MS: 600000
} as const

// Practice and test blocks have no bias, so they keep the short limit on
// quadrant runs
const UNBIASED_MAX_RUN = 3

function isQuadrant(value: unknown): value is LplQuadrant {
    return value === "TL" || value === "TR" || value === "BL" || value === "BR"
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

// Fisher-Yates on a copy. Its own seeded version rather than taskMath's
// shuffle, which draws from Math.random.
function shuffle<T>(values: readonly T[], rng: () => number): T[] {
    const copy = [...values]

    for (let index = copy.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(rng() * (index + 1))
        ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
    }

    return copy
}

// Longest allowed run of one quadrant in a training block. The more targets
// the rich quadrant holds, the longer its runs must be allowed to get, or
// most shuffles of a block are rejected.
export function lplMaxRun(richPer24: number): number {
    if (richPer24 >= 18) return 6
    if (richPer24 >= 15) return 4
    return 3
}

// Value and length of the run at the end of a sequence
function tailRun<T>(values: readonly T[]): { value: T | undefined; length: number } {
    if (values.length === 0) return { value: undefined, length: 0 }
    const value = values[values.length - 1]
    let length = 1
    while (length < values.length && values[values.length - 1 - length] === value) length++
    return { value, length }
}

// True if appending `next` to a sequence ending in `tail` creates a run longer
// than maxRun. Runs that end before `next` were checked when they were added.
function exceedsRun<T>(tail: { value: T | undefined; length: number }, next: readonly T[], maxRun: number): boolean {
    let previous = tail.value
    let length = tail.length
    for (const value of next) {
        length = value === previous ? length + 1 : 1
        if (length > maxRun) return true
        previous = value
    }
    return false
}

// Cell of an eccentricity class within a quadrant. colRank 0/1/2 = inner,
// middle, outer column; rowRank 0/1 = inner, outer row. Distances of the
// classes from the display centre: 42, 95, 95, 127, 153 and 175 u, so classes
// 0-1 form the inner column and 4-5 the outer one.
function cellOf(quadrant: LplQuadrant, cellClass: number): { col: number; row: number } {
    const colRank = Math.floor(cellClass / 2)
    const rowRank = cellClass % 2
    const isLeft = quadrant === "TL" || quadrant === "BL"
    const isTop = quadrant === "TL" || quadrant === "TR"
    return {
        col: isLeft ? 2 - colRank : 3 + colRank,
        row: isTop ? 1 - rowRank : 2 + rowRank
    }
}

function cellCentre(quadrant: LplQuadrant, cellClass: number): { x: number; y: number } {
    const { col, row } = cellOf(quadrant, cellClass)
    const half = LPL_GEOMETRY.CELL / 2
    return { x: half + LPL_GEOMETRY.CELL * col, y: half + LPL_GEOMETRY.CELL * row }
}

function roundTenth(value: number): number {
    return Math.round(value * 10) / 10
}

interface PlannedSlot {
    phase: LplPhase
    block: number
    quadrant: LplQuadrant
    orientation: "left" | "right"
}

export function buildLplPlan(settings: LplConfig, rng: () => number, richQuadrant?: LplQuadrant): LplPlan {
    // idempotent for the runner's already validated settings; keeps a
    // hand-built config (richPer24 13) from producing fractional counts
    const config = validateLplConfig(settings)
    const rich = isQuadrant(richQuadrant) ? richQuadrant : LPL_QUADRANTS[Math.floor(rng() * 4)]

    // Which side gets the extra trial when a quadrant's count in a block is
    // odd. It alternates per (phase, quadrant) from a random start, which
    // keeps every phase's left/right totals within one of each other.
    const extraLeft = new Map<string, boolean>()
    const getExtraLeft = (phase: LplPhase, quadrant: LplQuadrant) => {
        const key = `${phase}|${quadrant}`
        let value = extraLeft.get(key)
        if (value === undefined) {
            value = rng() < 0.5
            extraLeft.set(key, value)
        }
        return value
    }

    const stream: PlannedSlot[] = []

    // Draws one block with exact counts per quadrant. Runs of one quadrant
    // and of one response are counted across block borders (from the
    // practice block on), so the tail of the stream takes part in the checks.
    const makeBlock = (phase: LplPhase, block: number, counts: Record<LplQuadrant, number>, maxRun: number) => {
        const quadrantList: LplQuadrant[] = []
        for (const quadrant of LPL_QUADRANTS) {
            for (let index = 0; index < counts[quadrant]; index++) quadrantList.push(quadrant)
        }
        const quadrantTail = tailRun(stream.map((slot) => slot.quadrant))
        const responseTail = tailRun(stream.map((slot) => slot.orientation))

        for (let attempt = 0; attempt < LPL_RULES.BLOCK_TRIES; attempt++) {
            const order = shuffle(quadrantList, rng)
            if (exceedsRun(quadrantTail, order, maxRun)) continue

            for (let orientationTry = 0; orientationTry < LPL_RULES.ORIENTATION_TRIES; orientationTry++) {
                const orientations: Array<"left" | "right"> = new Array(order.length)
                for (const quadrant of LPL_QUADRANTS) {
                    const count = counts[quadrant]
                    if (count === 0) continue
                    const nLeft = Math.floor(count / 2) + (count % 2 === 1 && getExtraLeft(phase, quadrant) ? 1 : 0)
                    const sides = shuffle([
                        ...new Array<"left">(nLeft).fill("left"),
                        ...new Array<"right">(count - nLeft).fill("right")
                    ], rng)
                    let next = 0
                    order.forEach((slotQuadrant, position) => {
                        if (slotQuadrant === quadrant) orientations[position] = sides[next++]
                    })
                }
                if (exceedsRun(responseTail, orientations, LPL_RULES.MAX_RESPONSE_RUN)) continue

                order.forEach((quadrant, position) => {
                    stream.push({ phase, block, quadrant, orientation: orientations[position] })
                })
                for (const quadrant of LPL_QUADRANTS) {
                    if (counts[quadrant] % 2 === 1) extraLeft.set(`${phase}|${quadrant}`, !getExtraLeft(phase, quadrant))
                }
                return
            }
        }
        throw new Error("LPL plan: block constraints not met")
    }

    const practice = config.practiceTrials
    if (practice > 0) {
        const base = Math.floor(practice / 4)
        const counts: Record<LplQuadrant, number> = { TL: base, TR: base, BL: base, BR: base }
        for (const quadrant of shuffle(LPL_QUADRANTS, rng).slice(0, practice % 4)) counts[quadrant] += 1
        makeBlock("practice", 0, counts, UNBIASED_MAX_RUN)
    }

    const sparsePer24 = (24 - config.richPer24) / 3
    for (let block = 0; block < config.trainingBlocks; block++) {
        const counts: Record<LplQuadrant, number> = { TL: sparsePer24, TR: sparsePer24, BL: sparsePer24, BR: sparsePer24 }
        counts[rich] = config.richPer24
        makeBlock("train", block, counts, lplMaxRun(config.richPer24))
    }

    for (let block = 0; block < config.testBlocks; block++) {
        makeBlock("test", block, { TL: 6, TR: 6, BL: 6, BR: 6 }, UNBIASED_MAX_RUN)
    }

    // Eccentricity classes. Practice targets go anywhere. In training and
    // test, the rich quadrant's trials and all other trials each cycle
    // through a shuffled class order, quadrant by quadrant, so target
    // eccentricity is the same for rich and sparse: exactly at the default
    // (8 per class in each training cell, 2 per class and quadrant in test),
    // within one otherwise.
    const cellClasses = new Array<number>(stream.length).fill(0)
    stream.forEach((slot, index) => {
        if (slot.phase === "practice") cellClasses[index] = Math.floor(rng() * 6)
    })
    for (const phase of ["train", "test"] as const) {
        const indices = stream.map((_, index) => index).filter((index) => stream[index].phase === phase)
        const groups = [
            indices.filter((index) => stream[index].quadrant === rich),
            indices.filter((index) => stream[index].quadrant !== rich)
        ]
        for (const group of groups) {
            const permutation = shuffle([0, 1, 2, 3, 4, 5], rng)
            const ordered: number[] = []
            for (const quadrant of LPL_QUADRANTS) {
                ordered.push(...shuffle(group.filter((index) => stream[index].quadrant === quadrant), rng))
            }
            ordered.forEach((index, position) => {
                cellClasses[index] = permutation[position % 6]
            })
        }
    }

    const jitter = () => (rng() * 2 - 1) * LPL_GEOMETRY.JITTER
    const rotations = [0, 90, 180, 270] as const
    const itemsPerQuadrant = config.itemsPerQuadrant

    const trials = stream.map((slot, index): LplPlannedTrial => {
        const cellClass = cellClasses[index]
        const targetCentre = cellCentre(slot.quadrant, cellClass)
        const target: LplItem = {
            x: roundTenth(targetCentre.x + jitter()),
            y: roundTenth(targetCentre.y + jitter()),
            rotation: 0,
            isTarget: true
        }

        // Every quadrant shows the same number of letters, so the display
        // itself never tells where the target is
        const distractors: LplItem[] = []
        for (const quadrant of LPL_QUADRANTS) {
            const freeClasses = [0, 1, 2, 3, 4, 5].filter((candidate) => quadrant !== slot.quadrant || candidate !== cellClass)
            const count = quadrant === slot.quadrant ? itemsPerQuadrant - 1 : itemsPerQuadrant
            for (const candidate of shuffle(freeClasses, rng).slice(0, count)) {
                const rotation = rotations[Math.floor(rng() * 4)]
                const centre = cellCentre(quadrant, candidate)
                distractors.push({ x: roundTenth(centre.x + jitter()), y: roundTenth(centre.y + jitter()), rotation, isTarget: false })
            }
        }

        const previous1 = index >= 1 ? stream[index - 1].quadrant : null
        const previous2 = index >= 2 ? stream[index - 2].quadrant : null
        return {
            trialIndex: index,
            isPractice: slot.phase === "practice",
            phase: slot.phase,
            block: slot.block,
            quadrant: slot.quadrant,
            isRich: slot.quadrant === rich,
            cellClass,
            targetX: target.x,
            targetY: target.y,
            orientation: slot.orientation,
            lag1Repeat: previous1 === slot.quadrant,
            lag2Repeat: previous2 === slot.quadrant,
            items: [target, ...distractors]
        }
    })

    return { richQuadrant: rich, trials }
}

// SVG path of one item in local coordinates (centre 0,0, half-size 12 u). The
// T lies on its side with its stem pointing left or right; an L's bar starts
// lOffset units above its foot (0 = plain L, 12 would be a T) and is rotated
// by the item's rotation. The orientation is ignored for an L.
export function lplItemPath(kind: "T" | "L", orientation: "left" | "right", lOffset: number): string {
    if (kind === "T") {
        return orientation === "right" ? "M -12 -12 V 12 M -12 0 H 12" : "M 12 -12 V 12 M 12 0 H -12"
    }
    return `M -12 -12 V 12 M -12 ${12 - lOffset} H 12`
}

// Size of the search box inside the runner's content box (w x h CSS px). The
// bottom `reserve` px stay free for the focus-loss pill; the box is centred
// vertically within the rest. 1e-6 keeps 392.99999… from flooring to 392.
export function lplBoxSize(w: number, h: number, reserve: number): { scale: number; width: number; height: number; top: number } {
    const usableHeight = h - reserve
    const scale = Math.max(0, Math.min(w / LPL_GEOMETRY.BOX_W, usableHeight / LPL_GEOMETRY.BOX_H, LPL_GEOMETRY.MAX_SCALE))
    const width = Math.floor(LPL_GEOMETRY.BOX_W * scale + 1e-6)
    const height = Math.floor(LPL_GEOMETRY.BOX_H * scale + 1e-6)
    const top = Math.max(0, Math.floor((usableHeight - height) / 2))
    return { scale, width, height, top }
}

// What a search trial records for a response `elapsedMs` after onset. The
// search ends timeoutMs after onset, but the deadline timer starts inside the
// onset frame's callback and can fire a few ms late, so a press stamped at or
// after the boundary may still arrive first. It counts as a timeout, so no
// valid answer has an RT of timeoutMs or more.
export function lplResponseOutcome(
    response: "left" | "right" | null,
    elapsedMs: number,
    timeoutMs: number
): { response: "left" | "right" | null; rtMs: number; timeout: boolean } {
    const rtMs = Math.round(elapsedMs)
    if (response === null || rtMs >= timeoutMs) return { response: null, rtMs: timeoutMs, timeout: true }
    return { response, rtMs, timeout: false }
}

// All nine settings in one summary string (one key instead of nine). Spaces
// only, so it is safe in the comma CSV and in the German semicolon CSV.
export function lplDesignString(settings: LplConfig): string {
    return `v${LPL_TASK_VERSION} train=${24 * settings.trainingBlocks} test=${24 * settings.testBlocks}`
        + ` rich=${settings.richPer24} items=${settings.itemsPerQuadrant} offset=${settings.lOffset}`
        + ` timeout=${settings.timeoutMs} practice=${settings.practiceTrials}`
        + ` feedback=${settings.errorFeedback} confidence=${settings.confidenceQuestion}`
}

// Planned test trials of a run, read back from its design string; null when
// the summary carries none (the dashboard fallback passes medians only)
export function lplDesignTestTrials(design: unknown): number | null {
    if (typeof design !== "string") return null
    const match = /(?:^| )test=(\d+)(?: |$)/.exec(design)
    return match ? Number(match[1]) : null
}

// 58 flat keys; their order is the CSV column order. Contrasts are "sparse
// minus rich" in ms (positive = faster in the rich quadrant).
export interface LplSummary {
    effectTrain: number | null
    rtRichTrain: number | null
    rtSparseTrain: number | null
    nRichTrain: number
    nSparseTrain: number
    effectTest: number | null
    rtRichTest: number | null
    rtSparseTest: number | null
    nRichTest: number
    nSparseTest: number
    effectTestNoRep: number | null
    effectTrainNoRep: number | null
    nRichTrainNoRep: number
    nSparseTrainNoRep: number
    effectTrainNoRep2: number | null
    nRichTrainNoRep2: number
    nSparseTrainNoRep2: number
    repeatBenefitTest: number | null
    nRepeatTest: number
    effectTrainMean: number | null
    effectTrainNoRepMean: number | null
    effectTestMean: number | null
    rtRichE1: number | null
    rtSparseE1: number | null
    rtRichE2: number | null
    rtSparseE2: number | null
    rtRichE3: number | null
    rtSparseE3: number | null
    rtRichE4: number | null
    rtSparseE4: number | null
    rtRichE5: number | null
    rtSparseE5: number | null
    rtRichE6: number | null
    rtSparseE6: number | null
    accuracy: number | null
    practiceAccuracy: number | null
    errRichTrain: number | null
    errSparseTrain: number | null
    errRichTest: number | null
    errSparseTest: number | null
    medianRt: number | null
    outerMinusInner: number | null
    richQuadrant: LplQuadrant | null
    awarenessChoice: LplQuadrant | null
    awarenessCorrect: 100 | 0 | null
    awarenessConfidence: 1 | 2 | 3 | null
    suspectCount: number
    suspectWarning: boolean
    timeoutRate: number
    timeoutWarning: boolean
    qualityExclude: boolean
    boxWidthPx: number | null
    inputMode: "keys" | "touch" | "mixed" | null
    frameMs: number | null
    priorTrainingTrials: number | null
    priorRuns: number | null
    questionResumed: boolean
    design: string | null
}

// A trial record reduced to what the summary reads, with every field checked
interface SummaryTrial {
    isPractice: boolean
    isScored: boolean
    phase: unknown
    quadrant: LplQuadrant | null
    isRich: boolean
    lag1: boolean
    lag2: boolean
    correct: boolean
    timeout: boolean
    suspect: boolean
    rtMs: number | null
    cellClass: number | null
    boxPx: number | null
    input: "key" | "rail" | null
    epoch: number | null
}

function finiteOrNull(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) ? value : null
}

// Math.round(-0.4) is -0, which fails a strict comparison with the 0 that
// comes back from JSON; summaries carry a plain 0
function whole(value: number): number {
    const rounded = Math.round(value)
    return rounded === 0 ? 0 : rounded
}

function oneDecimal(value: number): number {
    const rounded = roundTenth(value)
    return rounded === 0 ? 0 : rounded
}

function percentOrNull(count: number, total: number): number | null {
    return total > 0 ? oneDecimal((100 * count) / total) : null
}

function differenceOrNull(minuend: number | null, subtrahend: number | null): number | null {
    return minuend === null || subtrahend === null ? null : minuend - subtrahend
}

export function computeLplSummary(records: unknown[]): LplSummary {
    const objects = (Array.isArray(records) ? records : []).filter(isPlainObject)
    const endRecords = objects.filter((record) => record.kind === "end")
    const end = endRecords.length > 0 ? endRecords[endRecords.length - 1] : null

    // Stream order by trialIndex; array order if any record lacks one
    const trialObjects = objects.filter((record) => record.kind === "trial")
    const ordered = trialObjects.every((record) => finiteOrNull(record.trialIndex) !== null)
        ? trialObjects
            .map((record, index) => ({ record, index }))
            .sort((left, right) => (left.record.trialIndex as number) - (right.record.trialIndex as number) || left.index - right.index)
            .map((entry) => entry.record)
        : trialObjects

    const richQuadrant: LplQuadrant | null = end && isQuadrant(end.richQuadrant)
        ? end.richQuadrant
        : ordered.map((record) => (record.isRich === true && isQuadrant(record.quadrant) ? record.quadrant : null)).find((quadrant) => quadrant !== null) ?? null

    // The end record's settings choose the sparse estimator; without them the
    // default share of 12 applies
    const settings = end && isPlainObject(end.settings) ? validateLplConfig(end.settings) : null
    const richPer24 = settings ? settings.richPer24 : 12

    const trials: SummaryTrial[] = ordered.map((record) => {
        const quadrant = isQuadrant(record.quadrant) ? record.quadrant : null
        const cellClass = finiteOrNull(record.cellClass)
        return {
            isPractice: record.isPractice === true,
            isScored: record.isPractice === false,
            phase: record.phase,
            quadrant,
            isRich: typeof record.isRich === "boolean" ? record.isRich : richQuadrant !== null && quadrant === richQuadrant,
            lag1: record.lag1Repeat === true,
            lag2: record.lag2Repeat === true,
            correct: record.correct === true,
            timeout: record.timeout === true,
            suspect: record.suspectRT === true,
            rtMs: finiteOrNull(record.rtMs),
            cellClass,
            boxPx: finiteOrNull(record.boxPx),
            input: record.input === "key" || record.input === "rail" ? record.input : null,
            epoch: null
        }
    })

    const practice = trials.filter((trial) => trial.isPractice)
    const scored = trials.filter((trial) => trial.isScored)

    // Epochs by planned position among the scored trials of the phase:
    // training in quarters (E1-E4), test in halves (E5-E6)
    const scoredTrain = scored.filter((trial) => trial.phase === "train")
    const scoredTest = scored.filter((trial) => trial.phase === "test")
    scoredTrain.forEach((trial, position) => {
        trial.epoch = 1 + Math.floor((4 * position) / scoredTrain.length)
    })
    scoredTest.forEach((trial, position) => {
        trial.epoch = 5 + Math.floor((2 * position) / scoredTest.length)
    })

    const valid = scored.filter((trial) => trial.correct && !trial.timeout && !trial.suspect && trial.rtMs !== null)
    const validTrain = valid.filter((trial) => trial.phase === "train")
    const validTest = valid.filter((trial) => trial.phase === "test")

    const correctCount = scored.filter((trial) => trial.correct).length
    const accuracy = percentOrNull(correctCount, scored.length)
    const gate = (value: number | null) => (accuracy !== null && accuracy >= LPL_RULES.ACCURACY_GATE ? value : null)

    const rts = (set: SummaryTrial[]) => set.map((trial) => trial.rtMs as number)
    const rich = (set: SummaryTrial[]) => set.filter((trial) => trial.isRich)
    const sparse = (set: SummaryTrial[]) => set.filter((trial) => !trial.isRich)
    const noLag1 = (set: SummaryTrial[]) => set.filter((trial) => !trial.lag1)
    const noLag12 = (set: SummaryTrial[]) => set.filter((trial) => !trial.lag1 && !trial.lag2)

    const med = (set: SummaryTrial[], minimum: number = LPL_RULES.MIN_CELL) =>
        set.length >= minimum ? whole(median(rts(set))) : null
    // Mean of the three unrounded per-quadrant medians of the sparse
    // quadrants: keeps cells of equal size behind the rich and the sparse
    // median where the pooled sparse cell would be three times larger
    const quadrantMedian = (set: SummaryTrial[], minimum: number) => {
        if (richQuadrant === null) return null
        const medians: number[] = []
        for (const quadrant of LPL_QUADRANTS) {
            if (quadrant === richQuadrant) continue
            const cell = set.filter((trial) => trial.quadrant === quadrant)
            if (cell.length < minimum) return null
            medians.push(median(rts(cell)))
        }
        return whole(mean(medians))
    }
    const meanOf = (set: SummaryTrial[]) => (set.length >= LPL_RULES.MIN_CELL ? mean(rts(set)) : null)
    const meanDifference = (minuend: SummaryTrial[], subtrahend: SummaryTrial[]) => {
        const difference = differenceOrNull(meanOf(minuend), meanOf(subtrahend))
        return difference === null ? null : whole(difference)
    }
    // Sparse estimators chosen so both medians of a contrast rest on about
    // equal numbers of trials: pooled in training at shares 12-18 (48 rich
    // against 3 x 16 sparse at the default), per quadrant at shares 6 and 9
    // and in every test cell (12 rich against 3 x 12 sparse)
    const sparseTrain = (set: SummaryTrial[], minimum: number = LPL_RULES.MIN_CELL) =>
        richPer24 >= 12 ? med(sparse(set), minimum) : quadrantMedian(sparse(set), minimum)
    const sparseTest = (set: SummaryTrial[], minimum: number = LPL_RULES.MIN_CELL) => quadrantMedian(sparse(set), minimum)

    const rtRichTrain = med(rich(validTrain))
    const rtSparseTrain = sparseTrain(validTrain)
    const rtRichTest = med(rich(validTest))
    const rtSparseTest = sparseTest(validTest)

    const repeatsTest = validTest.filter((trial) => trial.lag1)

    const epochRich: Array<number | null> = []
    const epochSparse: Array<number | null> = []
    for (let epoch = 1; epoch <= 6; epoch++) {
        const cell = valid.filter((trial) => trial.epoch === epoch)
        epochRich[epoch] = med(rich(cell), LPL_RULES.MIN_EPOCH_CELL)
        epochSparse[epoch] = epoch <= 4 ? sparseTrain(cell, LPL_RULES.MIN_EPOCH_CELL) : sparseTest(cell, LPL_RULES.MIN_EPOCH_CELL)
    }

    // errors and timeouts among all scored trials of the cell
    const errorRate = (set: SummaryTrial[]) => percentOrNull(set.filter((trial) => !trial.correct).length, set.length)

    // Eccentricity check over training and test: outer column minus inner
    // column. Larger on touch than on keys hints at thumbs covering the display.
    const eccentricityPool = valid.filter((trial) => (trial.phase === "train" || trial.phase === "test") && trial.cellClass !== null)
    const outer = eccentricityPool.filter((trial) => (trial.cellClass as number) >= 4 && (trial.cellClass as number) <= 5)
    const inner = eccentricityPool.filter((trial) => (trial.cellClass as number) >= 0 && (trial.cellClass as number) <= 1)

    const awarenessChoice = end && isQuadrant(end.awarenessChoice) ? end.awarenessChoice : null
    const confidence = end ? end.confidence : null
    const awarenessConfidence = confidence === 1 || confidence === 2 || confidence === 3 ? confidence : null

    const suspectCount = scored.filter((trial) => trial.suspect).length
    const timeoutCount = scored.filter((trial) => trial.timeout).length

    const boxWidths = scored.map((trial) => trial.boxPx).filter((value): value is number => value !== null)
    const inputs = scored.map((trial) => trial.input).filter((value): value is "key" | "rail" => value !== null)
    const inputMode = inputs.length === 0
        ? null
        : inputs.every((value) => value === "key") ? "keys" : inputs.every((value) => value === "rail") ? "touch" : "mixed"

    const endFrameMs = end ? finiteOrNull(end.frameMs) : null
    const endPriorTraining = end ? finiteOrNull(end.priorTrainingTrials) : null
    const endPriorRuns = end ? finiteOrNull(end.priorRuns) : null

    return {
        effectTrain: gate(differenceOrNull(rtSparseTrain, rtRichTrain)),
        rtRichTrain,
        rtSparseTrain,
        nRichTrain: rich(validTrain).length,
        nSparseTrain: sparse(validTrain).length,
        effectTest: gate(differenceOrNull(rtSparseTest, rtRichTest)),
        rtRichTest,
        rtSparseTest,
        nRichTest: rich(validTest).length,
        nSparseTest: sparse(validTest).length,
        effectTestNoRep: gate(differenceOrNull(sparseTest(noLag1(validTest)), med(rich(noLag1(validTest))))),
        effectTrainNoRep: gate(differenceOrNull(sparseTrain(noLag1(validTrain)), med(rich(noLag1(validTrain))))),
        nRichTrainNoRep: rich(noLag1(validTrain)).length,
        nSparseTrainNoRep: sparse(noLag1(validTrain)).length,
        effectTrainNoRep2: gate(differenceOrNull(sparseTrain(noLag12(validTrain)), med(rich(noLag12(validTrain))))),
        nRichTrainNoRep2: rich(noLag12(validTrain)).length,
        nSparseTrainNoRep2: sparse(noLag12(validTrain)).length,
        // means: the repeat cell is about four times smaller than the other,
        // and medians of unequal cells are biased
        repeatBenefitTest: gate(meanDifference(noLag1(validTest), repeatsTest)),
        nRepeatTest: repeatsTest.length,
        effectTrainMean: gate(meanDifference(sparse(validTrain), rich(validTrain))),
        effectTrainNoRepMean: gate(meanDifference(sparse(noLag1(validTrain)), rich(noLag1(validTrain)))),
        effectTestMean: gate(meanDifference(sparse(validTest), rich(validTest))),
        rtRichE1: epochRich[1],
        rtSparseE1: epochSparse[1],
        rtRichE2: epochRich[2],
        rtSparseE2: epochSparse[2],
        rtRichE3: epochRich[3],
        rtSparseE3: epochSparse[3],
        rtRichE4: epochRich[4],
        rtSparseE4: epochSparse[4],
        rtRichE5: epochRich[5],
        rtSparseE5: epochSparse[5],
        rtRichE6: epochRich[6],
        rtSparseE6: epochSparse[6],
        accuracy,
        practiceAccuracy: percentOrNull(practice.filter((trial) => trial.correct).length, practice.length),
        errRichTrain: errorRate(rich(scoredTrain)),
        errSparseTrain: errorRate(sparse(scoredTrain)),
        errRichTest: errorRate(rich(scoredTest)),
        errSparseTest: errorRate(sparse(scoredTest)),
        medianRt: med(valid, 1),
        outerMinusInner: differenceOrNull(med(outer), med(inner)),
        richQuadrant,
        awarenessChoice,
        awarenessCorrect: awarenessChoice === null || richQuadrant === null ? null : awarenessChoice === richQuadrant ? 100 : 0,
        awarenessConfidence,
        suspectCount,
        suspectWarning: scored.length > 0 && suspectCount / scored.length > 0.1,
        timeoutRate: scored.length > 0 ? whole((100 * timeoutCount) / scored.length) : 0,
        timeoutWarning: scored.length > 0 && timeoutCount / scored.length > 0.1,
        qualityExclude: accuracy === null || accuracy < LPL_RULES.ACCURACY_GATE,
        boxWidthPx: boxWidths.length > 0 ? whole(median(boxWidths)) : null,
        inputMode,
        frameMs: endFrameMs === null ? null : oneDecimal(endFrameMs),
        priorTrainingTrials: endPriorTraining === null ? null : whole(endPriorTraining),
        priorRuns: endPriorRuns === null ? null : whole(endPriorRuns),
        questionResumed: end ? end.questionResumed === true : false,
        design: settings ? lplDesignString(settings) : null
    }
}

// Run store: one sessionStorage entry per run key. It keeps the rich quadrant
// across remounts (turning a phone to portrait unmounts the runner) and
// re-runs in the same session and tab, and it records how much biased
// exposure came before the run that finally gets sent.
export interface LplRunStore {
    runKey: string
    // Date.now() at the last write
    writtenAt: number
    status: "running" | "questions" | "completed"
    richQuadrant: LplQuadrant
    // folded in from earlier mounts
    priorTrainingTrials: number
    // completed runs before the current one
    priorRuns: number
    // training trials completed in the current mount
    trainingDone: number
    // only while status === "questions"
    completedTrials?: LplTrialRecord[]
    frameMs?: number | null
    seed?: number
    // the session run the entry was written in (ServerConfig.runId; none on
    // /try). Reset Session starts a new run under the same run key, and that
    // run must start from the first trial, so only the questions of the same
    // run resume; a reset still keeps the quadrant and counts as a re-run
    runId?: string
}

export interface LplMountDecision {
    resumeQuestions: boolean
    richQuadrant: LplQuadrant | undefined
    priorTrainingTrials: number
    priorRuns: number
}

// Path without its locale segment, the session code and the settings: /try
// and /task never share an entry, and neither do two sessions in one tab
export function lplRunKey(pathname: string, sessionCode: string, settings: LplConfig): string {
    const path = stripLocalePrefix(pathname)
    return `${path}|${sessionCode}|${JSON.stringify(settings)}`
}

export function decideMount(stored: LplRunStore | null, nowMs: number, runId?: string): LplMountDecision {
    if (!stored || !Number.isFinite(stored.writtenAt) || nowMs - stored.writtenAt > LPL_RUN.TTL_MS) {
        return { resumeQuestions: false, richQuadrant: undefined, priorTrainingTrials: 0, priorRuns: 0 }
    }
    // Remount after the last trial (e.g. the phone turned at the question):
    // only the questions resume, never the trials, only for a while and only
    // in the same session run
    if (
        stored.status === "questions"
        && stored.runId === runId
        && Array.isArray(stored.completedTrials)
        && stored.completedTrials.length > 0
        && nowMs - stored.writtenAt <= LPL_RUN.QUESTION_RESUME_MS
    ) {
        return {
            resumeQuestions: true,
            richQuadrant: stored.richQuadrant,
            priorTrainingTrials: stored.priorTrainingTrials,
            priorRuns: stored.priorRuns
        }
    }
    return {
        resumeQuestions: false,
        richQuadrant: stored.richQuadrant,
        priorTrainingTrials: stored.priorTrainingTrials + stored.trainingDone,
        priorRuns: stored.priorRuns + (stored.status === "completed" ? 1 : 0)
    }
}

function wholeCount(value: unknown): number {
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.round(value) : 0
}

// Storage can be missing or throw (private mode, blocked site data, the
// preview pane); every failure reads as an empty store
export function readRunStore(storage: StorageLike | null, runKey: string): LplRunStore | null {
    if (!storage) return null
    try {
        const raw = storage.getItem(LPL_RUN.STORAGE_PREFIX + runKey)
        if (!raw) return null
        const parsed: unknown = JSON.parse(raw)
        if (!isPlainObject(parsed) || parsed.runKey !== runKey) return null
        const writtenAt = finiteOrNull(parsed.writtenAt)
        const status = parsed.status
        if (writtenAt === null || !isQuadrant(parsed.richQuadrant)) return null
        if (status !== "running" && status !== "questions" && status !== "completed") return null

        const store: LplRunStore = {
            runKey,
            writtenAt,
            status,
            richQuadrant: parsed.richQuadrant,
            priorTrainingTrials: wholeCount(parsed.priorTrainingTrials),
            priorRuns: wholeCount(parsed.priorRuns),
            trainingDone: wholeCount(parsed.trainingDone)
        }
        if (Array.isArray(parsed.completedTrials)) {
            store.completedTrials = parsed.completedTrials.filter(
                (record: unknown): record is LplTrialRecord => isPlainObject(record) && record.kind === "trial"
            )
        }
        if (parsed.frameMs !== undefined) store.frameMs = finiteOrNull(parsed.frameMs)
        const seed = finiteOrNull(parsed.seed)
        if (seed !== null) store.seed = seed
        if (typeof parsed.runId === "string") store.runId = parsed.runId
        return store
    } catch {
        return null
    }
}

export function writeRunStore(storage: StorageLike | null, value: LplRunStore): void {
    if (!storage) return
    try {
        storage.setItem(LPL_RUN.STORAGE_PREFIX + value.runKey, JSON.stringify(value))
    } catch {
        // full or blocked storage: the run goes on as if nothing were stored
    }
}
