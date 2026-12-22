// Habituation and sensitisation: distraction by a repeated shape
// (habituation_sensitisation, v0.19.5): the pure part shared by the runner
// (habituation_sensitisation.tsx), the presenter
// (habituationSensitisationPresenter.ts), the rehearsal reconciler and the
// unit tests.
//
// A teaching adaptation of the habituation of attentional capture by
// abrupt onsets: a central arrow judgement (left/right) is slowed by a
// task-irrelevant dark shape that appears at the edge 100 ms before the
// arrow; the slowing ("cost") is the mean RT with the shape minus the mean
// RT without one in the same section. Part 1 (96 trials) repeats the same
// shape A in 4 sections of 24 (8 with A, 16 without); the headline is the
// decrease in slowing, cost(section 1) − cost(section 4), which also
// contains a possible timing benefit (the shape announces the arrow). Part
// 2 (36 trials, 6 sixths of 6: 1 B, 2 A, 3 without) adds a new shape B at
// new places (stimulus specificity: cost(B) − cost(A)). Part 3 (48 trials)
// shows A in 8 windows of 6 (2 A, 4 without) after a large dark or a small
// pale square in the middle in ABBA order (exploratory: cost after large −
// cost after small). The disc always stands at the four corners, the cross
// at the four sides; the server balances which one is A.
//
// Scoring (the specification): a valid RT is a correct, technically intact
// answer of 150 to 1500 ms (in part 3 not in an interrupted window). Per
// person and part the RTs beyond the mean ± 2.5 sample SD of the part's
// valid RTs (with and without a shape together) are removed in one pass
// (status r; nothing below 10 valid RTs); the cells are the means of the
// rest (one decimal), missing (never 0) below their minimum counts; a
// section of part 1 counts only when all its 24 trials were shown (a run
// ended inside section 4 has no headline). Costs from the rounded cell
// means, the decrease from the rounded costs, so the shown numbers agree.
// Numbers: taskMetadata.ts (HS_*).

import { FRAME_MS_RANGE, FRAME_STALL_FACTOR, framesForDuration } from "./frameTiming"
import {
    HS_EVENT_ORDERS,
    HS_GENERATOR_VERSION,
    HS_MATERIAL_VERSION,
    HS_STANDARD_SHAPES,
    HS_STRUCTURE,
    HS_THRESHOLDS,
    HS_TIMING,
    HABITUATION_SENSITISATION_TASK_VERSION,
    hsInMain
} from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, longestRun, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

export { hsInMain } from "./taskMetadata"

// --- design ------------------------------------------------------------------------

export type HsStandardShape = (typeof HS_STANDARD_SHAPES)[number]
export type HsEventOrder = (typeof HS_EVENT_ORDERS)[number]
export type HsDirection = "L" | "R"
// a trial without a shape, with the repeated shape A or with the new shape B (part 2)
export type HsKind = "none" | "A" | "B"
export type HsPart = "practice" | "p1" | "p2" | "p3"
export type HsMainPart = Exclude<HsPart, "practice">
export const HS_MAIN_PARTS: readonly HsMainPart[] = ["p1", "p2", "p3"]
export const HS_SEGMENTS: readonly HsPart[] = ["practice", "p1", "p2", "p3"]
// the square in the middle before a window of part 3
export type HsEventType = "small" | "large"
export type HsShapeName = "disc" | "cross"

const FIXATIONS: readonly number[] = HS_STRUCTURE.FIXATIONS_MS
const DIRECTIONS: readonly HsDirection[] = ["L", "R"]

export function isStandardShape(value: unknown): value is HsStandardShape {
    return typeof value === "string" && (HS_STANDARD_SHAPES as readonly string[]).includes(value)
}

export function isEventOrder(value: unknown): value is HsEventOrder {
    return typeof value === "string" && (HS_EVENT_ORDERS as readonly string[]).includes(value)
}

// the shape that is not A (B in part 2)
export function otherShape(shape: HsShapeName): HsShapeName {
    return shape === "disc" ? "cross" : "disc"
}

// the drawn shape of a trial: A is the standard shape, B the other one
export function shapeOfKind(kind: HsKind, standardShape: HsStandardShape): HsShapeName | null {
    if (kind === "A") return standardShape
    if (kind === "B") return otherShape(standardShape)
    return null
}

// the order of the eight squares in part 3: k-g-g-k-k-g-g-k or g-k-k-g-g-k-k-g (ABBA)
export function hsEventSequence(order: HsEventOrder): HsEventType[] {
    const first: HsEventType = order === "smallFirst" ? "small" : "large"
    const second: HsEventType = first === "small" ? "large" : "small"
    return [first, second, second, first, first, second, second, first]
}

export interface HsPlanTrial {
    part: HsPart
    // 0-based within its part
    index: number
    // practice round 1-2, section 1-4 (part 1), sixth 1-6 (part 2), unit 1-8 (part 3)
    block: number
    kind: HsKind
    // 0 without a shape, else 1-4: the place in the shape's own set
    position: number
    direction: HsDirection
    fixationMs: number
    // part 3: the square before the trial's window
    event: HsEventType | null
    // part 3: 1-6 within the window
    windowPos: number | null
}

export interface HsPlan {
    seed: number
    generatorVersion: string
    standardShape: HsStandardShape
    eventOrder: HsEventOrder
    // two practice rounds (the second only when the practice is repeated)
    practice: [HsPlanTrial[], HsPlanTrial[]]
    part1: HsPlanTrial[]
    part2: HsPlanTrial[]
    part3: HsPlanTrial[]
    events: HsEventType[]
}

// an item while the order is drawn; half: part 3's A in window slots 1-3 (1) or 4-6 (2)
interface HsItem {
    kind: HsKind
    position: number
    direction: HsDirection
    fixationMs: number
    half?: 1 | 2
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

function repeatEach<T>(values: readonly T[], times: number): T[] {
    return values.flatMap((value) => Array.from({ length: times }, () => value))
}

function trailingRun<T>(placed: readonly T[], test: (item: T) => boolean): number {
    let run = 0
    for (let index = placed.length - 1; index >= 0 && test(placed[index]); index--) run++
    return run
}

function lastWhere<T>(placed: readonly T[], test: (item: T) => boolean): T | undefined {
    for (let index = placed.length - 1; index >= 0; index--) {
        if (test(placed[index])) return placed[index]
    }
    return undefined
}

const directionRun = { value: (item: HsItem) => item.direction, maxRun: HS_STRUCTURE.MAX_DIRECTION_RUN }

// Part 1: trial 1 without a shape; at most 2 trials with A and at most 5
// without a shape in a row, also across the sections; never the same place
// in two consecutive A trials; at most 3 equal directions in a row
export function hsPart1Constraints(firstSection: boolean): SequenceConstraints<HsItem> {
    return {
        runs: [directionRun],
        ...(firstSection ? { allowedAt: (item: HsItem, position: number) => position !== 0 || item.kind === "none" } : {}),
        accept: (placed, candidate) => {
            if (candidate.kind === "A") {
                if (trailingRun(placed, (item) => item.kind === "A") >= HS_STRUCTURE.MAX_A_RUN) return false
                const lastA = lastWhere(placed, (item) => item.kind === "A")
                return !lastA || lastA.position !== candidate.position
            }
            return trailingRun(placed, (item) => item.kind === "none") < HS_STRUCTURE.MAX_NONE_RUN
        }
    }
}

// Part 2: trial 1 without a shape; never two B in a row, also across the
// sixths; never the same place in two consecutive trials with a shape (A
// and B stand on different places, so only A-A and B-B can clash), also
// after the last A of part 1; at most 3 equal directions in a row, also
// across the boundary with part 1
export function hsPart2Constraints(firstSixth: boolean): SequenceConstraints<HsItem> {
    return {
        runs: [directionRun],
        ...(firstSixth ? { allowedAt: (item: HsItem, position: number) => position !== 0 || item.kind === "none" } : {}),
        accept: (placed, candidate) => {
            if (candidate.kind === "none") return true
            if (candidate.kind === "B" && placed[placed.length - 1]?.kind === "B") return false
            const lastShape = lastWhere(placed, (item) => item.kind !== "none")
            return !lastShape || lastShape.kind !== candidate.kind || lastShape.position !== candidate.position
        }
    }
}

// Part 3, one window after its prefix: the first A in slots 1-3, the
// second in 4-6 (its place in time is fixed beforehand); at most 3 equal
// directions in a row across the windows and the boundary with part 2
function hsWindowConstraints(prefixLength: number): SequenceConstraints<HsItem> {
    const isA = (item: HsItem) => item.kind === "A"
    return {
        runs: [directionRun],
        allowedAt: (item, position) => item.kind !== "A" || (item.half === 1 ? position <= 2 : position >= 3),
        accept: (placed, candidate) => {
            if (candidate.kind !== "none") return true
            const slot = placed.length - prefixLength
            const window = placed.slice(prefixLength)
            if (slot === 2 && !window.slice(0, 2).some(isA)) return false
            if (slot === 5 && !window.slice(3, 5).some(isA)) return false
            return true
        }
    }
}

// every combination of fixation and direction once (8 items)
function fixationDirectionGrid(kind: HsKind): HsItem[] {
    return FIXATIONS.flatMap((fixationMs) => DIRECTIONS.map((direction) => ({ kind, position: 0, direction, fixationMs })))
}

function toTrial(item: HsItem, part: HsPart, index: number, block: number, event: HsEventType | null = null, windowPos: number | null = null): HsPlanTrial {
    return { part, index, block, kind: item.kind, position: item.position, direction: item.direction, fixationMs: item.fixationMs, event, windowPos }
}

// a finished part's trials as the prefix of the next part's order
function itemsOf(trials: readonly HsPlanTrial[]): HsItem[] {
    return trials.map((trial) => ({ kind: trial.kind, position: trial.position, direction: trial.direction, fixationMs: trial.fixationMs }))
}

// up to 60 draws from the part's seed; the first that keeps every rule (practically the first)
function firstValid<T>(seed: number, build: (random: () => number) => T | null, fallback: (random: () => number) => T): T {
    const random = seededRandom(seed)
    for (let attempt = 0; attempt < 60; attempt++) {
        const result = build(seededRandom(drawSeed(random)))
        if (result !== null) return result
    }
    return fallback(seededRandom(drawSeed(random)))
}

function buildPractice(random: () => number, round: number): HsPlanTrial[] {
    const order = arrangeSequence(fixationDirectionGrid("none"), { runs: [directionRun] }, random)
    return order.map((item, index) => toTrial(item, "practice", index, round))
}

// the 24 items of a section of part 1: A at each place twice (one left, one
// right per place), each fixation twice with A; without a shape each
// fixation x direction twice
function part1SectionItems(random: () => number): HsItem[] {
    const fixations = shuffled(repeatEach(FIXATIONS, 2), random)
    const aItems: HsItem[] = []
    for (let position = 1; position <= HS_STRUCTURE.POSITIONS; position++) {
        const first: HsDirection = random() < 0.5 ? "L" : "R"
        for (const direction of [first, first === "L" ? "R" : "L"] as const) {
            aItems.push({ kind: "A", position, direction, fixationMs: fixations[aItems.length] })
        }
    }
    return [...aItems, ...fixationDirectionGrid("none"), ...fixationDirectionGrid("none")]
}

function buildPart1(random: () => number, check: boolean): HsPlanTrial[] | null {
    const placed: HsItem[] = []
    for (let section = 0; section < HS_STRUCTURE.SECTIONS; section++) {
        placed.push(...arrangeSequence(part1SectionItems(random), hsPart1Constraints(section === 0), random, { prefix: placed }))
    }
    if (check && !satisfiesConstraints(placed, hsPart1Constraints(true))) return null
    return placed.map((item, index) => toTrial(item, "p1", index, Math.floor(index / HS_STRUCTURE.SECTION_TRIALS) + 1))
}

// prefix: part 1's trials (the direction runs and the place rule hold across the boundary)
function buildPart2(random: () => number, check: boolean, prefix: readonly HsItem[] = []): HsPlanTrial[] | null {
    // B: places 2-2-1-1 (which two twice: the seed), 3 left / 3 right,
    // fixations as even as possible (two of them twice)
    const places = shuffled([1, 2, 3, 4], random)
    const bFix = shuffled(FIXATIONS, random)
    const bFixations = shuffled([bFix[0], bFix[0], bFix[1], bFix[1], bFix[2], bFix[3]], random)
    const bDirections = shuffled(repeatEach(DIRECTIONS, 3), random)
    const bItems = shuffled([places[0], places[0], places[1], places[1], places[2], places[3]].map((position, index): HsItem => ({ kind: "B", position, direction: bDirections[index], fixationMs: bFixations[index] })), random)
    // A: every place three times, 6 left / 6 right, every fixation three times
    const aDirections = shuffled(repeatEach(DIRECTIONS, 6), random)
    const aFixations = shuffled(repeatEach(FIXATIONS, 3), random)
    const aItems = repeatEach([1, 2, 3, 4], 3).map((position, index): HsItem => ({ kind: "A", position, direction: aDirections[index], fixationMs: aFixations[index] }))
    // two A of different places per sixth
    let pairs: HsItem[][] | null = null
    for (let attempt = 0; attempt < 60 && pairs === null; attempt++) {
        const mixed = shuffled(aItems, random)
        const candidate = Array.from({ length: HS_STRUCTURE.SIXTHS }, (_, sixth) => mixed.slice(sixth * 2, sixth * 2 + 2))
        if (candidate.every(([first, second]) => first.position !== second.position)) pairs = candidate
    }
    if (pairs === null) return null
    // without a shape: 9 left / 9 right, fixations 5-5-4-4 (which two five times: the seed)
    const noneFix = shuffled(FIXATIONS, random)
    const noneFixations = shuffled([...repeatEach([noneFix[0], noneFix[1]], 5), ...repeatEach([noneFix[2], noneFix[3]], 4)], random)
    const noneDirections = shuffled(repeatEach(DIRECTIONS, 9), random)
    const noneItems = noneFixations.map((fixationMs, index): HsItem => ({ kind: "none", position: 0, direction: noneDirections[index], fixationMs }))
    const placed: HsItem[] = []
    for (let sixth = 0; sixth < HS_STRUCTURE.SIXTHS; sixth++) {
        const items = [bItems[sixth], ...pairs[sixth], ...noneItems.slice(sixth * 3, sixth * 3 + 3)]
        placed.push(...arrangeSequence(items, hsPart2Constraints(sixth === 0), random, { prefix: [...prefix, ...placed] }))
    }
    if (check && !satisfiesConstraints(placed, hsPart2Constraints(true), prefix)) return null
    return placed.map((item, index) => toTrial(item, "p2", index, Math.floor(index / HS_STRUCTURE.SIXTH_TRIALS) + 1))
}

// prefix: part 2's trials (the direction runs and the place of its last A hold across the boundary)
function buildPart3(random: () => number, events: readonly HsEventType[], check: boolean, prefix: readonly HsItem[] = []): HsPlanTrial[] | null {
    // the 16 A places in time: each place twice per square type, never the
    // same place in two consecutive A trials, the first not at the place of
    // part 2's last A
    const placeItems = (["small", "large"] as const).flatMap((type) => repeatEach([1, 2, 3, 4], 2).map((position) => ({ type, position })))
    const placeConstraints: SequenceConstraints<{ type: HsEventType; position: number }> = {
        noRepeat: [(item) => item.position],
        allowedAt: (item, slot) => item.type === events[Math.floor(slot / 2)]
    }
    const lastA = lastWhere(prefix, (item) => item.kind === "A")
    const placePrefix = lastA ? [{ type: events[0], position: lastA.position }] : []
    const places = arrangeSequence(placeItems, placeConstraints, random, { prefix: placePrefix })
    if (check && !satisfiesConstraints(places, placeConstraints, placePrefix)) return null
    // directions and fixations of the A trials per square type: 4 left / 4
    // right, every fixation twice; without a shape every fixation x
    // direction twice per type, four to a window
    const aStyle: Record<HsEventType, Array<{ direction: HsDirection; fixationMs: number }>> = { small: [], large: [] }
    const noneOf: Record<HsEventType, HsItem[]> = { small: [], large: [] }
    for (const type of ["small", "large"] as const) {
        const directions = shuffled(repeatEach(DIRECTIONS, 4), random)
        const fixations = shuffled(repeatEach(FIXATIONS, 2), random)
        aStyle[type] = directions.map((direction, index) => ({ direction, fixationMs: fixations[index] }))
        noneOf[type] = shuffled([...fixationDirectionGrid("none"), ...fixationDirectionGrid("none")], random)
    }
    const used: Record<HsEventType, { a: number; none: number }> = { small: { a: 0, none: 0 }, large: { a: 0, none: 0 } }
    const placed: HsItem[] = []
    const trials: HsPlanTrial[] = []
    for (let unit = 0; unit < HS_STRUCTURE.UNITS; unit++) {
        const type = events[unit]
        const window: HsItem[] = []
        for (const half of [1, 2] as const) {
            const style = aStyle[type][used[type].a++]
            window.push({ kind: "A", position: places[unit * 2 + half - 1].position, direction: style.direction, fixationMs: style.fixationMs, half })
        }
        window.push(...noneOf[type].slice(used[type].none, used[type].none + HS_STRUCTURE.WINDOW_NONE))
        used[type].none += HS_STRUCTURE.WINDOW_NONE
        const before = [...prefix, ...placed]
        const constraints = hsWindowConstraints(before.length)
        const ordered = arrangeSequence(window, constraints, random, { prefix: before })
        if (check && !satisfiesConstraints(ordered, constraints, before)) return null
        ordered.forEach((item, slot) => trials.push(toTrial(item, "p3", unit * HS_STRUCTURE.WINDOW_TRIALS + slot, unit + 1, type, slot + 1)))
        placed.push(...ordered)
    }
    if (check && longestRun([...prefix, ...placed], (item) => item.direction) > HS_STRUCTURE.MAX_DIRECTION_RUN) return null
    return trials
}

// The whole plan of one run from one seed, drawn by the generator of
// HS_GENERATOR_VERSION in this order: five sub-seeds (practice 1, practice
// 2, part 1, part 2, part 3), then each part from its own sub-seed (a draw
// that breaks a rule takes the part's next draw), part 2 after part 1 and
// part 3 after part 2 as their prefix (taskSequence), so the direction
// runs and the place rules also hold across the part boundaries. The same
// seed with the same assignment always gives the same plan.
export function buildHabituationPlan(seed: number, standardShape: HsStandardShape, eventOrder: HsEventOrder): HsPlan {
    const random = seededRandom(seed)
    const practiceSeeds = [drawSeed(random), drawSeed(random)]
    const part1Seed = drawSeed(random)
    const part2Seed = drawSeed(random)
    const part3Seed = drawSeed(random)
    const events = hsEventSequence(eventOrder)
    const part1 = firstValid(part1Seed, (rnd) => buildPart1(rnd, true), (rnd) => buildPart1(rnd, false) as HsPlanTrial[])
    const after1 = itemsOf(part1)
    const part2 = firstValid(part2Seed, (rnd) => buildPart2(rnd, true, after1), (rnd) => buildPart2(rnd, false, after1) ?? buildPart2Unpaired(rnd))
    const after2 = itemsOf(part2)
    const part3 = firstValid(part3Seed, (rnd) => buildPart3(rnd, events, true, after2), (rnd) => buildPart3(rnd, events, false, after2) as HsPlanTrial[])
    return {
        seed,
        generatorVersion: HS_GENERATOR_VERSION,
        standardShape,
        eventOrder,
        practice: [buildPractice(seededRandom(practiceSeeds[0]), 1), buildPractice(seededRandom(practiceSeeds[1]), 2)],
        part1,
        part2,
        part3,
        events
    }
}

// the last resort of part 2 (never reached in practice): the sixths without the pair rule
function buildPart2Unpaired(random: () => number): HsPlanTrial[] {
    const items: HsItem[] = [
        ...repeatEach([1, 2, 3, 4], 3).map((position, index): HsItem => ({ kind: "A", position, direction: DIRECTIONS[index % 2], fixationMs: FIXATIONS[index % 4] })),
        ...[1, 1, 2, 2, 3, 4].map((position, index): HsItem => ({ kind: "B", position, direction: DIRECTIONS[index % 2], fixationMs: FIXATIONS[index % 4] })),
        ...Array.from({ length: 18 }, (_, index): HsItem => ({ kind: "none", position: 0, direction: DIRECTIONS[index % 2], fixationMs: FIXATIONS[index % 4] }))
    ]
    return shuffled(items, random).map((item, index) => toTrial(item, "p2", index, Math.floor(index / HS_STRUCTURE.SIXTH_TRIALS) + 1))
}

// the plan's trials of a main part
export function hsPartTrials(plan: HsPlan, part: HsMainPart): HsPlanTrial[] {
    return part === "p1" ? plan.part1 : part === "p2" ? plan.part2 : plan.part3
}

export const HS_PART_LENGTH: Record<HsMainPart, number> = {
    p1: HS_STRUCTURE.PART1_TRIALS,
    p2: HS_STRUCTURE.PART2_TRIALS,
    p3: HS_STRUCTURE.PART3_TRIALS
}

// --- frames ------------------------------------------------------------------------

// the planned whole frames of one measurement: the fixation per duration,
// the shape's 100 ms, the arrow's 200 ms and part 3's square
export interface HsFramePlan {
    fixation: Record<string, number>
    pre: number
    arrow: number
    event: number
}

export function hsFramePlanFor(frameMs: number): HsFramePlan {
    return {
        fixation: Object.fromEntries(FIXATIONS.map((value) => [String(value), framesForDuration(value, frameMs)])),
        pre: framesForDuration(HS_TIMING.PRE_TARGET_MS, frameMs),
        arrow: framesForDuration(HS_TIMING.ARROW_MS, frameMs),
        event: framesForDuration(HS_TIMING.EVENT_MS, frameMs)
    }
}

// the intervals of a measurement longer than 1.5 median frames
export function hsCountLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !Number.isFinite(frameMs)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// the steps of a trial's frame sequence; the first trial of a window in
// part 3 begins with the square (300 ms empty, the square, 1000 ms empty)
export type HsSequenceStep = "evLead" | "event" | "evAfter" | "fixation" | "pre" | "arrow" | "blank"

export interface HsFrameLog {
    onsets: Partial<Record<HsSequenceStep, number>>
    intervals: Partial<Record<HsSequenceStep, number[]>>
}

export interface HsPresentationCheck {
    // measured: the fixation, the shape period before the arrow, the arrow
    fixationMs: number | null
    preMs: number | null
    arrowMs: number | null
    // the longest frame interval from the first frame before the arrow to the arrow's last frame
    longestIntervalMs: number | null
    // a frame over 1.5 median frames there, or the period before the arrow or the arrow off its plan by more than a median frame
    fault: boolean
    // part 3's square: its measured time and its own fault (a long frame or off its plan)
    eventMs: number | null
    eventFault: boolean
}

export function checkHabituationPresentation(input: { frameMs: number; frames: HsFramePlan; log: HsFrameLog }): HsPresentationCheck {
    const { frameMs, frames, log } = input
    const onset = (step: HsSequenceStep) => {
        const value = log.onsets[step]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const finite = (values: number[] | undefined) => (values ?? []).filter((value) => Number.isFinite(value))
    const fixation = onset("fixation")
    const pre = onset("pre")
    const arrow = onset("arrow")
    const blank = onset("blank")
    const intervals = [...finite(log.intervals.pre), ...finite(log.intervals.arrow)]
    const longestIntervalMs = intervals.length > 0 ? Math.max(...intervals) : null
    const preMs = pre !== null && arrow !== null ? arrow - pre : null
    const arrowMs = arrow !== null && blank !== null ? blank - arrow : null
    let fault = false
    if (pre !== null && arrow !== null) {
        if (intervals.some((value) => value > FRAME_STALL_FACTOR * frameMs)) fault = true
        else if (preMs !== null && Math.abs(preMs - frames.pre * frameMs) > frameMs) fault = true
        else if (arrowMs !== null && Math.abs(arrowMs - frames.arrow * frameMs) > frameMs) fault = true
    }
    const eventOnset = onset("event")
    const eventEnd = onset("evAfter")
    const eventMs = eventOnset !== null && eventEnd !== null ? eventEnd - eventOnset : null
    const eventFault = eventOnset !== null && (
        finite(log.intervals.event).some((value) => value > FRAME_STALL_FACTOR * frameMs)
        || (eventMs !== null && Math.abs(eventMs - frames.event * frameMs) > frameMs)
    )
    return { fixationMs: fixation !== null && pre !== null ? pre - fixation : null, preMs, arrowMs, longestIntervalMs, fault, eventMs, eventFault }
}

// --- records -----------------------------------------------------------------------

// c correct, e wrong side, t no answer within 1.5 s, p too early (under 150
// ms), x technically disturbed; r (correct, removed by the 2.5-SD rule)
// exists only in the summary's scoring
export type HsStatus = "c" | "e" | "t" | "p" | "x"
// h page hidden, g window width, zoom, pinch zoom, orientation or stage
// changed, f a frame fault before or during the arrow
export type HsTechnical = "h" | "g" | "f"
export type HsInputMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
export const HS_INPUT_METHODS: readonly HsInputMethod[] = ["key", "mouse", "touch", "pen", "assistive"]

export interface HsTrialRecord {
    kind: "trial"
    part: HsPart
    index: number
    block: number
    // 1 or 2 in the practice, null in the main parts
    practiceRound: number | null
    // the practice's trials: the platform's count of completed trials
    // (trialCount.ts: "Trials" on the result page, quality.completedTrials
    // and the rates based on it) is the main trials the student was told
    // about (180 for a complete run); the scoring keys on part, never on this
    isPractice: boolean
    shape: HsKind
    position: number
    direction: HsDirection
    fixationMs: number
    event: HsEventType | null
    windowPos: number | null
    // part 3: the window was interrupted before this trial (or its square had a frame fault)
    windowVoided: boolean
    status: HsStatus
    technical: HsTechnical | null
    response: HsDirection | null
    // from the arrow's first frame to the press (0.1 ms)
    rtMs: number | null
    inputMethod: HsInputMethod | null
    // presses during the square, the fixation and the shape period (ignored)
    earlyPresses: number
    frameMs: number | null
    fixationMeasuredMs: number | null
    preMeasuredMs: number | null
    arrowMeasuredMs: number | null
    longestIntervalMs: number | null
    eventMeasuredMs: number | null
    eventFault: boolean
    timestampIso: string
}

export type HsAbortPhase = "practice" | "part1" | "pause1" | "part2" | "pause2" | "part3" | "question"
export const HS_ABORT_PHASES: readonly HsAbortPhase[] = ["practice", "part1", "pause1", "part2", "pause2", "part3", "question"]
export type HsSeenBefore = "yes" | "no" | "unsure"

export interface HsMeasurement {
    segment: HsPart
    frameMs: number | null
    refreshHz: number | null
    longIntervals: number
}

export interface HsEndRecord {
    kind: "end"
    // "Skip task" on the start screen
    skipped: boolean
    // "End task" confirmed later
    aborted: boolean
    abortPhase: HsAbortPhase | null
    // a second run on this device in the session run (repeatMarker.ts)
    repeat: boolean
    // the material marker was set on this device before (an earlier session or /try)
    seenOnDevice: boolean
    // the final question
    seenBefore: HsSeenBefore | null
    seed: number
    generatorVersion: string
    materialVersion: string
    uiLanguage: "de" | "en"
    standardShape: HsStandardShape
    eventOrder: HsEventOrder
    measurements: HsMeasurement[]
    // the window at the start of part 1 ("390x844")
    viewport: string | null
    devicePixelRatio: number | null
    // window blur events during the parts (counted only)
    windowBlurs: number
    // from "Start practice" to the end
    durationSec: number | null
    // correct answers per practice round
    practiceCorrect: number[]
}

export type HsRecord = HsTrialRecord | HsEndRecord

export function isHsEndRecord(record: HsRecord): record is HsEndRecord {
    return (record as HsEndRecord).kind === "end"
}

// how a trial ended: an answer (the first fresh press after the arrow's
// first frame), the 1.5-s limit, or an interruption
export type HsTrialEnd =
    | { kind: "answer"; side: HsDirection; rtMs: number; method: HsInputMethod }
    | { kind: "timeout" }
    | { kind: "technical"; reason: "hidden" | "geometry" }

// the status of an answer on an intact trial: under 150 ms too early (any
// side), over 1500 ms a timeout, else correct or wrong side
export function classifyHabituationAnswer(rtMs: number, side: HsDirection, direction: HsDirection): Exclude<HsStatus, "x"> {
    if (rtMs < HS_THRESHOLDS.MIN_RT_MS) return "p"
    if (rtMs > HS_THRESHOLDS.MAX_RT_MS) return "t"
    return side === direction ? "c" : "e"
}

// one decimal, never -0
export function round1(value: number | null | undefined): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null
    const result = Math.round(value * 10) / 10
    return result === 0 ? 0 : result
}

export interface HsTrialRecordInput {
    trial: HsPlanTrial
    practiceRound: number | null
    windowVoided: boolean
    end: HsTrialEnd
    frameMs: number | null
    frames: HsFramePlan | null
    log: HsFrameLog
    earlyPresses: number
    timestampIso: string
}

// One presentation as a trial record (pure, so the rules are tested): an
// interruption makes the trial technical without an answer; a frame fault
// makes it technical (the answer stays in the record, unscored); otherwise
// the answer's status; never replaced. A frame fault of part 3's square
// voids the window for the comparison of the squares, not the trial.
export function buildHabituationTrialRecord(input: HsTrialRecordInput): HsTrialRecord {
    const { trial, end, frameMs, frames, log } = input
    const check = frameMs !== null && frames !== null && typeof log.onsets.pre === "number"
        ? checkHabituationPresentation({ frameMs, frames, log })
        : null
    const interruption: HsTechnical | null = end.kind === "technical" ? (end.reason === "hidden" ? "h" : "g") : null
    const technical: HsTechnical | null = interruption ?? (check?.fault ? "f" : null)
    const answered = end.kind === "answer" && interruption === null
    const rtMs = answered && end.kind === "answer" ? round1(Math.max(0, end.rtMs)) : null
    let status: HsStatus
    if (technical !== null) status = "x"
    else if (end.kind === "answer" && rtMs !== null) status = classifyHabituationAnswer(rtMs, end.side, trial.direction)
    else status = "t"
    // an answer after the limit is no answer
    const keep = answered && rtMs !== null && rtMs <= HS_THRESHOLDS.MAX_RT_MS
    const eventFault = check?.eventFault === true
    return {
        kind: "trial",
        part: trial.part,
        index: trial.index,
        block: trial.block,
        practiceRound: trial.part === "practice" ? input.practiceRound : null,
        isPractice: trial.part === "practice",
        shape: trial.kind,
        position: trial.position,
        direction: trial.direction,
        fixationMs: trial.fixationMs,
        event: trial.event,
        windowPos: trial.windowPos,
        windowVoided: trial.part === "p3" && (input.windowVoided || eventFault),
        status,
        technical,
        response: keep && end.kind === "answer" ? end.side : null,
        rtMs: keep ? rtMs : null,
        inputMethod: keep && end.kind === "answer" ? end.method : null,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        frameMs: round3(frameMs),
        fixationMeasuredMs: check ? round1(check.fixationMs) : null,
        preMeasuredMs: check ? round1(check.preMs) : null,
        arrowMeasuredMs: check ? round1(check.arrowMs) : null,
        longestIntervalMs: check ? round1(check.longestIntervalMs) : null,
        eventMeasuredMs: check ? round1(check.eventMs) : null,
        eventFault,
        timestampIso: input.timestampIso
    }
}

function round3(value: number | null | undefined): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(3))
    return result === 0 ? 0 : result
}

// --- scoring -----------------------------------------------------------------------

// the 15 cells in the order of rtPart1 | rtPart2 | rtPart3 and validCounts
export const HS_CELLS = ["A1", "O1", "A2", "O2", "A3", "O3", "A4", "O4", "A", "B", "O", "kA", "kO", "gA", "gO"] as const
export type HsCell = (typeof HS_CELLS)[number]
const PART_OF_CELL = (cell: number): HsMainPart => (cell < 8 ? "p1" : cell < 11 ? "p2" : "p3")
const CELL_MINIMUM: Record<HsCell, number> = {
    A1: HS_THRESHOLDS.MIN_SECTION_A, O1: HS_THRESHOLDS.MIN_SECTION_NONE,
    A2: HS_THRESHOLDS.MIN_SECTION_A, O2: HS_THRESHOLDS.MIN_SECTION_NONE,
    A3: HS_THRESHOLDS.MIN_SECTION_A, O3: HS_THRESHOLDS.MIN_SECTION_NONE,
    A4: HS_THRESHOLDS.MIN_SECTION_A, O4: HS_THRESHOLDS.MIN_SECTION_NONE,
    A: HS_THRESHOLDS.MIN_P2_A, B: HS_THRESHOLDS.MIN_P2_B, O: HS_THRESHOLDS.MIN_P2_NONE,
    kA: HS_THRESHOLDS.MIN_P3_A, kO: HS_THRESHOLDS.MIN_P3_NONE,
    gA: HS_THRESHOLDS.MIN_P3_A, gO: HS_THRESHOLDS.MIN_P3_NONE
}

// a trial as the scoring sees it (from a record or decoded from the CSV strings)
export interface HsScoringTrial {
    part: HsMainPart
    // section (part 1), sixth (part 2) or unit (part 3)
    block: number
    kind: HsKind
    event: HsEventType | null
    voided: boolean
    // c e t p x (never r: the rule decides that)
    status: string
    rtMs: number | null
}

export function hsCellOf(trial: Pick<HsScoringTrial, "part" | "block" | "kind" | "event">): HsCell {
    if (trial.part === "p1") return `${trial.kind === "A" ? "A" : "O"}${Math.min(4, Math.max(1, trial.block))}` as HsCell
    if (trial.part === "p2") return trial.kind === "A" ? "A" : trial.kind === "B" ? "B" : "O"
    return `${trial.event === "large" ? "g" : "k"}${trial.kind === "A" ? "A" : "O"}` as HsCell
}

// a valid RT for the cells: correct, intact, 150-1500 ms; in part 3 not in an interrupted window
export function isHsValidForCells(trial: HsScoringTrial): boolean {
    return trial.status === "c" && typeof trial.rtMs === "number" && trial.rtMs >= HS_THRESHOLDS.MIN_RT_MS && trial.rtMs <= HS_THRESHOLDS.MAX_RT_MS
        && !(trial.part === "p3" && trial.voided)
}

// the indices (into trials) the 2.5-SD rule removes in one part: mean and
// sample SD over the part's valid RTs, one pass, nothing below 10 valid RTs
export function hsOutliers(trials: readonly HsScoringTrial[]): Set<number> {
    const removed = new Set<number>()
    for (const part of HS_MAIN_PARTS) {
        const valid = trials.map((trial, index) => ({ trial, index })).filter(({ trial }) => trial.part === part && isHsValidForCells(trial))
        if (valid.length < HS_THRESHOLDS.OUTLIER_MIN_VALID) continue
        const values = valid.map(({ trial }) => trial.rtMs as number)
        const mean = values.reduce((sum, value) => sum + value, 0) / values.length
        const sd = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1))
        if (!(sd > 0)) continue
        for (const { trial, index } of valid) {
            if (Math.abs((trial.rtMs as number) - mean) > HS_THRESHOLDS.OUTLIER_SD * sd) removed.add(index)
        }
    }
    return removed
}

export interface HsCellScore {
    cell: HsCell
    // the mean of the remaining valid RTs (one decimal), null below the minimum or for an incomplete section
    mean: number | null
    // the RTs in the mean (the remaining valid ones) and those the rule removed
    used: number
    removed: number
}

// The 15 cells from the trials whose statuses already carry r for the
// removed RTs (the CSV strings) or, with removedIndices, from raw statuses.
// completeSections: the sections of part 1 with all 24 trials shown (a
// cell of another section is missing).
export function hsCellScores(trials: readonly HsScoringTrial[], options: { removed?: Set<number>; completeSections: ReadonlySet<number> }): HsCellScore[] {
    const usedRts: Record<string, number[]> = {}
    const removedCounts: Record<string, number> = {}
    trials.forEach((trial, index) => {
        const cell = hsCellOf(trial)
        const isRemoved = trial.status === "r" || (options.removed?.has(index) ?? false)
        if (isRemoved) {
            if (!(trial.part === "p3" && trial.voided)) removedCounts[cell] = (removedCounts[cell] ?? 0) + 1
            return
        }
        if (isHsValidForCells(trial)) (usedRts[cell] ??= []).push(trial.rtMs as number)
    })
    return HS_CELLS.map((cell, cellIndex) => {
        const values = usedRts[cell] ?? []
        const removed = removedCounts[cell] ?? 0
        const sectionComplete = PART_OF_CELL(cellIndex) !== "p1" || options.completeSections.has(Number(cell.slice(1)))
        const mean = sectionComplete && values.length >= CELL_MINIMUM[cell] && values.length > 0
            ? round1(values.reduce((sum, value) => sum + value, 0) / values.length)
            : null
        return { cell, mean, used: values.length, removed }
    })
}

// a difference of two rounded values, null as soon as one is missing
function diff(minuend: number | null, subtrahend: number | null): number | null {
    return minuend === null || subtrahend === null ? null : round1(minuend - subtrahend)
}

export interface HsValues {
    costS1: number | null
    costS2: number | null
    costS3: number | null
    costS4: number | null
    habituationDecrement: number | null
    costT2Same: number | null
    costT2New: number | null
    changeEffect: number | null
    costT3Small: number | null
    costT3Large: number | null
    eventEffect: number | null
}

export function hsValuesOf(cells: readonly HsCellScore[]): HsValues {
    const mean = (cell: HsCell) => cells.find((entry) => entry.cell === cell)?.mean ?? null
    const costS = [1, 2, 3, 4].map((section) => diff(mean(`A${section}` as HsCell), mean(`O${section}` as HsCell)))
    const costT2Same = diff(mean("A"), mean("O"))
    const costT2New = diff(mean("B"), mean("O"))
    const costT3Small = diff(mean("kA"), mean("kO"))
    const costT3Large = diff(mean("gA"), mean("gO"))
    return {
        costS1: costS[0],
        costS2: costS[1],
        costS3: costS[2],
        costS4: costS[3],
        habituationDecrement: diff(costS[0], costS[3]),
        costT2Same,
        costT2New,
        changeEffect: diff(costT2New, costT2Same),
        costT3Small,
        costT3Large,
        eventEffect: diff(costT3Large, costT3Small)
    }
}

// --- compact codes -----------------------------------------------------------------
//
// Every main trial in fixed width without separators. The time: the RT in
// 10-ms units as two base-36 digits ("--" without an RT, i.e. for t and x).
// trialsP1a (sections 1-2) and trialsP1b (sections 3-4), 6 characters per
// trial: place (0 without a shape, 1-4 = A's place), direction L/R,
// fixation code 4-7 (400-700 ms), status (c r e t p x), time. trialsP2, 7
// per trial: kind O/A/B, place (1-4 within the kind's places), direction,
// fixation code, status, time. trialsP3, 7 per trial: window role k (after
// the small square) or g (after the large one), upper case K/G when the
// window was interrupted before the trial; then place, direction, fixation
// code, status, time.

export function hsTimeCode(rtMs: number | null): string {
    if (rtMs === null || !Number.isFinite(rtMs)) return "--"
    const units = Math.min(36 * 36 - 1, Math.max(0, Math.round(rtMs / 10)))
    return units.toString(36).padStart(2, "0")
}

export function hsDecodeTime(code: string): number | null {
    if (code === "--" || !/^[0-9a-z]{2}$/.test(code)) return null
    return parseInt(code, 36) * 10
}

function fixationCode(fixationMs: number): string {
    return String(Math.min(7, Math.max(4, Math.round(fixationMs / 100))))
}

interface HsCodedTrial {
    part: HsMainPart
    block: number
    kind: HsKind
    position: number
    direction: HsDirection
    fixationMs: number
    event: HsEventType | null
    voided: boolean
    status: string
    rtMs: number | null
}

export function hsTrialCode(trial: HsCodedTrial): string {
    const time = trial.status === "t" || trial.status === "x" ? "--" : hsTimeCode(trial.rtMs)
    const core = `${trial.position}${trial.direction}${fixationCode(trial.fixationMs)}${trial.status}${time}`
    if (trial.part === "p1") return core
    if (trial.part === "p2") return `${trial.kind === "A" ? "A" : trial.kind === "B" ? "B" : "O"}${core}`
    const role = trial.event === "large" ? "g" : "k"
    return `${trial.voided ? role.toUpperCase() : role}${core}`
}

export interface HsDecodedTrial extends HsScoringTrial {
    index: number
    position: number
    direction: HsDirection
    fixationMs: number
}

// the reverse of the strings (the instructor guide documents them)
export function decodeHabituationTrials(summary: Record<string, unknown>): HsDecodedTrial[] {
    const text = (key: string) => (typeof summary[key] === "string" ? (summary[key] as string) : "")
    const decoded: HsDecodedTrial[] = []
    const p1 = text("trialsP1a") + text("trialsP1b")
    for (let index = 0; index * 6 + 6 <= p1.length; index++) {
        const code = p1.slice(index * 6, index * 6 + 6)
        const match = /^([0-4])([LR])([4-7])([cretpx])(..)$/.exec(code)
        if (!match) continue
        const position = Number(match[1])
        decoded.push({ part: "p1", index, block: Math.floor(index / HS_STRUCTURE.SECTION_TRIALS) + 1, kind: position === 0 ? "none" : "A", event: null, voided: false, position, direction: match[2] as HsDirection, fixationMs: Number(match[3]) * 100, status: match[4], rtMs: hsDecodeTime(match[5]) })
    }
    const p2 = text("trialsP2")
    for (let index = 0; index * 7 + 7 <= p2.length; index++) {
        const match = /^([OAB])([0-4])([LR])([4-7])([cretpx])(..)$/.exec(p2.slice(index * 7, index * 7 + 7))
        if (!match) continue
        decoded.push({ part: "p2", index, block: Math.floor(index / HS_STRUCTURE.SIXTH_TRIALS) + 1, kind: match[1] === "A" ? "A" : match[1] === "B" ? "B" : "none", event: null, voided: false, position: Number(match[2]), direction: match[3] as HsDirection, fixationMs: Number(match[4]) * 100, status: match[5], rtMs: hsDecodeTime(match[6]) })
    }
    const p3 = text("trialsP3")
    for (let index = 0; index * 7 + 7 <= p3.length; index++) {
        const match = /^([kgKG])([0-4])([LR])([4-7])([cretpx])(..)$/.exec(p3.slice(index * 7, index * 7 + 7))
        if (!match) continue
        const position = Number(match[2])
        decoded.push({ part: "p3", index, block: Math.floor(index / HS_STRUCTURE.WINDOW_TRIALS) + 1, kind: position === 0 ? "none" : "A", event: match[1].toLowerCase() === "g" ? "large" : "small", voided: match[1] === "K" || match[1] === "G", position, direction: match[3] as HsDirection, fixationMs: Number(match[4]) * 100, status: match[5], rtMs: hsDecodeTime(match[6]) })
    }
    return decoded
}

function completeSectionsOf(trials: ReadonlyArray<Pick<HsScoringTrial, "part" | "block">>): Set<number> {
    const counts = [0, 0, 0, 0, 0]
    for (const trial of trials) if (trial.part === "p1" && trial.block >= 1 && trial.block <= 4) counts[trial.block] += 1
    return new Set([1, 2, 3, 4].filter((section) => counts[section] >= HS_STRUCTURE.SECTION_TRIALS))
}

function cellPipe(cells: readonly HsCellScore[], from: number, to: number): string {
    return cells.slice(from, to).map((entry) => (entry.mean === null ? "-" : String(entry.mean))).join("|")
}

function validCountsOf(cells: readonly HsCellScore[]): string {
    return cells.map((entry) => `${entry.used}/${entry.removed}`).join("|")
}

// The cells and values rebuilt from the CSV strings alone (the guide's
// decoding; the tests and the browser check compare them with the summary)
export function recomputeHabituationFromCodes(summary: Record<string, unknown>): { cells: HsCellScore[]; values: HsValues; rtPart1: string; rtPart2: string; rtPart3: string; validCounts: string } {
    const decoded = decodeHabituationTrials(summary)
    const cells = hsCellScores(decoded, { completeSections: completeSectionsOf(decoded) })
    return { cells, values: hsValuesOf(cells), rtPart1: cellPipe(cells, 0, 8), rtPart2: cellPipe(cells, 8, 11), rtPart3: cellPipe(cells, 11, 15), validCounts: validCountsOf(cells) }
}

// a pipe string of numbers ("-" missing) back into numbers
export function hsParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "-" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// a person's trials of one main part by result: correct (c + r), wrong
// side (e), no answer (t), too early or technical (p + x); the result
// table's row (null without a trial of the part)
export function hsStatusCounts(summary: Record<string, unknown>, part: HsMainPart): Array<number | null> {
    const trials = decodeHabituationTrials(summary).filter((trial) => trial.part === part)
    if (trials.length === 0) return [null, null, null, null]
    const count = (statuses: string) => trials.filter((trial) => statuses.includes(trial.status)).length
    return [count("cr"), count("e"), count("t"), count("px")]
}

// --- the summary -------------------------------------------------------------------

// the 19 keys every summary carries (a skipped run only these)
export interface HsSummaryCore {
    taskVersion: string
    generatorVersion: string
    materialVersion: string
    uiLanguage: "de" | "en"
    seed: number | null
    standardShape: HsStandardShape
    eventOrder: HsEventOrder
    // refresh rate per measurement (practice|part1|part2|part3), window, pixel ratio: "60|60|60|60;390x844;3"
    display: string | null
    durationSec: number | null
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
    skipped: boolean
    aborted: boolean
    abortPhase: HsAbortPhase | null
    repeat: boolean
    qualityExclude: boolean
    qualityReason: "repeat" | "accuracy" | null
    seenBefore: HsSeenBefore | null
    seenOnDevice: boolean
}

// the 31 further keys of a run that was not skipped (50 in all)
export interface HsSummaryValues extends HsValues {
    mainTrials: number
    correctCount: number
    errorCount: number
    timeoutCount: number
    prematureCount: number
    technicalCount: number
    // h|g|f|w: page hidden, geometry, frame time (technical) and trials in interrupted windows of part 3
    faultsByReason: string
    earlyPresses: number
    windowBlurs: number
    // answers by key|mouse|touch|pen|assistive
    inputMethods: string
    accuracyPct: number | null
    medianRtNone: number | null
    rtPart1: string
    rtPart2: string
    rtPart3: string
    validCounts: string
    trialsP1a: string
    trialsP1b: string
    trialsP2: string
    trialsP3: string
}

export type HsSummary = HsSummaryCore & Partial<HsSummaryValues>

function displayOf(end: HsEndRecord | null): string | null {
    if (!end) return null
    const hz = HS_SEGMENTS.map((segment) => {
        const entries = end.measurements.filter((entry) => entry.segment === segment)
        const last = entries.length > 0 ? entries[entries.length - 1] : null
        return last && typeof last.refreshHz === "number" && Number.isFinite(last.refreshHz) ? String(Math.round(last.refreshHz)) : "x"
    })
    const dpr = typeof end.devicePixelRatio === "number" && Number.isFinite(end.devicePixelRatio) ? String(Number(end.devicePixelRatio.toFixed(3))) : "x"
    return `${hz.join("|")};${end.viewport ?? "x"};${dpr}`
}

function pickStandardShape(value: unknown): HsStandardShape {
    return isStandardShape(value) ? value : HS_STANDARD_SHAPES[0]
}

function pickEventOrder(value: unknown): HsEventOrder {
    return isEventOrder(value) ? value : HS_EVENT_ORDERS[0]
}

export function computeHabituationSummary(records: readonly HsRecord[]): HsSummary {
    const end = records.find(isHsEndRecord) ?? null
    const trials = records.filter((record): record is HsTrialRecord => !isHsEndRecord(record))
    const main = trials
        .filter((trial) => trial.part !== "practice")
        .sort((a, b) => HS_MAIN_PARTS.indexOf(a.part as HsMainPart) - HS_MAIN_PARTS.indexOf(b.part as HsMainPart) || a.index - b.index)
    const skipped = end?.skipped === true && main.length === 0
    const repeat = end?.repeat === true
    const core: HsSummaryCore = {
        taskVersion: HABITUATION_SENSITISATION_TASK_VERSION,
        generatorVersion: end?.generatorVersion ?? HS_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? HS_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage === "de" ? "de" : "en",
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        standardShape: pickStandardShape(end?.standardShape),
        eventOrder: pickEventOrder(end?.eventOrder),
        display: skipped ? null : displayOf(end),
        durationSec: skipped ? null : round1(end?.durationSec ?? null),
        suspectCount: 0,
        timeoutRate: 0,
        skipped,
        aborted: !skipped && end?.aborted === true,
        abortPhase: !skipped && end?.aborted === true ? end.abortPhase ?? null : null,
        repeat,
        qualityExclude: repeat,
        qualityReason: repeat ? "repeat" : null,
        seenBefore: skipped ? null : end?.seenBefore ?? null,
        // a repeat in the session also carries the device's material marker
        seenOnDevice: end?.seenOnDevice === true || repeat
    }
    if (skipped) return core

    // the scoring: the 2.5-SD rule per part, then the cells
    const scoring: HsScoringTrial[] = main.map((trial) => ({ part: trial.part as HsMainPart, block: trial.block, kind: trial.shape, event: trial.event, voided: trial.windowVoided, status: trial.status, rtMs: trial.rtMs }))
    const removed = hsOutliers(scoring)
    const cells = hsCellScores(scoring, { removed, completeSections: completeSectionsOf(scoring) })
    const values = hsValuesOf(cells)
    const finalStatus = (index: number) => (removed.has(index) ? "r" : main[index].status)
    const coded = main.map((trial, index): HsCodedTrial => ({ part: trial.part as HsMainPart, block: trial.block, kind: trial.shape, position: trial.position, direction: trial.direction, fixationMs: trial.fixationMs, event: trial.event, voided: trial.windowVoided, status: finalStatus(index), rtMs: trial.rtMs }))
    const codes = (filter: (trial: HsCodedTrial) => boolean) => coded.filter(filter).map(hsTrialCode).join("")

    const count = (status: HsStatus) => main.filter((trial) => trial.status === status).length
    const correctCount = count("c")
    const errorCount = count("e")
    const timeoutCount = count("t")
    const prematureCount = count("p")
    const technicalCount = count("x")
    const technicalBy = (reason: HsTechnical) => main.filter((trial) => trial.status === "x" && trial.technical === reason).length
    const voidedCount = main.filter((trial) => trial.part === "p3" && trial.windowVoided && trial.status !== "x").length
    const scored = correctCount + errorCount + timeoutCount + prematureCount
    const accuracyPct = scored > 0 ? round1((correctCount / scored) * 100) : null
    const noneRts = main
        .filter((trial) => trial.shape === "none" && trial.status === "c" && typeof trial.rtMs === "number" && trial.rtMs >= HS_THRESHOLDS.MIN_RT_MS && trial.rtMs <= HS_THRESHOLDS.MAX_RT_MS)
        .map((trial) => trial.rtMs as number)
    const answered = main.filter((trial) => trial.inputMethod !== null && trial.status !== "x")
    const accuracyExclude = scored >= HS_THRESHOLDS.ACCURACY_MIN_TRIALS && accuracyPct !== null && accuracyPct < HS_THRESHOLDS.ACCURACY_MIN_PCT
    const qualityReason = repeat ? "repeat" : accuracyExclude ? "accuracy" : null

    const valuesBlock: HsSummaryValues = {
        mainTrials: main.length,
        correctCount,
        errorCount,
        timeoutCount,
        prematureCount,
        technicalCount,
        faultsByReason: [technicalBy("h"), technicalBy("g"), technicalBy("f"), voidedCount].join("|"),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        windowBlurs: Math.max(0, Math.round(end?.windowBlurs ?? 0)),
        inputMethods: HS_INPUT_METHODS.map((method) => answered.filter((trial) => trial.inputMethod === method).length).join("|"),
        accuracyPct,
        ...values,
        medianRtNone: round1(medianOrNull(noneRts)),
        rtPart1: cellPipe(cells, 0, 8),
        rtPart2: cellPipe(cells, 8, 11),
        rtPart3: cellPipe(cells, 11, 15),
        validCounts: validCountsOf(cells),
        trialsP1a: codes((trial) => trial.part === "p1" && trial.block <= 2),
        trialsP1b: codes((trial) => trial.part === "p1" && trial.block >= 3),
        trialsP2: codes((trial) => trial.part === "p2"),
        trialsP3: codes((trial) => trial.part === "p3")
    }
    return {
        ...core,
        qualityExclude: qualityReason !== null,
        qualityReason,
        ...valuesBlock
    }
}

// --- the class view ----------------------------------------------------------------

export const isFiniteValue = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// the persons of the headline: in the main result with the decrease in slowing
export function hsHeroQualifies(summary: Record<string, unknown>): boolean {
    return hsInMain(summary) && isFiniteValue(summary.habituationDecrement)
}

// the persons of the stimulus change (part 2) and of the comparison of the squares (part 3)
export function hsChangeQualifies(summary: Record<string, unknown>): boolean {
    return hsInMain(summary) && isFiniteValue(summary.changeEffect)
}

export function hsEventQualifies(summary: Record<string, unknown>): boolean {
    return hsInMain(summary) && isFiniteValue(summary.eventEffect)
}

// a person in any group of the main figure
export function hsInFigure(summary: Record<string, unknown>): boolean {
    return hsHeroQualifies(summary) || hsChangeQualifies(summary) || hsEventQualifies(summary)
}

// all 96 trials of part 1 shown (parts are run in order)
export function hsPart1Complete(summary: Record<string, unknown>): boolean {
    return summary.skipped !== true && isFiniteValue(summary.mainTrials) && summary.mainTrials >= HS_STRUCTURE.PART1_TRIALS
}

// one entry of faultsByReason (h|g|f|w)
export function hsFault(summary: Record<string, unknown>, reason: "h" | "g" | "f" | "w"): number | null {
    return hsParsePipe(summary.faultsByReason, 4)[["h", "g", "f", "w"].indexOf(reason)]
}

// a person's removed RTs (the sum of the second numbers of validCounts) and their valid RTs (used + removed)
export function hsRemovedCounts(summary: Record<string, unknown>): { removed: number; valid: number } | null {
    if (typeof summary.validCounts !== "string") return null
    let removed = 0
    let valid = 0
    for (const entry of summary.validCounts.split("|")) {
        const match = /^(\d+)\/(\d+)$/.exec(entry)
        if (!match) continue
        valid += Number(match[1]) + Number(match[2])
        removed += Number(match[2])
    }
    return { removed, valid }
}

// a person's refresh rates per measurement (display "60|60|60|60;390x844;3")
export function hsRefreshRates(summary: Record<string, unknown>): Array<number | null> {
    const head = typeof summary.display === "string" ? summary.display.split(";")[0] ?? "" : ""
    return hsParsePipe(head, 4)
}

// --- rehearsal ----------------------------------------------------------------------

// The simulation's assumptions (the specification's, for "Simulate class"
// only): a slowing of 40 ms at the first trial with A that falls
// exponentially to 5 ms, 30 ms for B, 8 ms more after the large square, a
// trial SD of 90 ms, 3 % wrong sides, 2 % lapses between 800 and 1500 ms;
// a few timeouts and technical trials so the counts are not always 0
export interface SimulatedHabituationProfile {
    baseRt: number
    noiseSd: number
    firstCost: number
    floorCost: number
    // the number of A exposures for a decay to 1/e
    decayExposures: number
    newShapeCost: number
    largeEventBoost: number
    errorRate: number
    lapseRate: number
    timeoutRate: number
    prematureRate: number
    technicalRate: number
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawSimulatedHabituationProfile(random: () => number): SimulatedHabituationProfile {
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
    return {
        baseRt: clamp(430 + 60 * gaussian(random), 300, 700),
        noiseSd: 90,
        firstCost: clamp(40 + 12 * gaussian(random), 5, 90),
        floorCost: 5,
        decayExposures: 8,
        newShapeCost: 30,
        largeEventBoost: 8,
        errorRate: 0.03,
        lapseRate: 0.02,
        timeoutRate: random() < 0.2 ? 0.01 : 0.002,
        prematureRate: random() < 0.15 ? 0.01 : 0.002,
        technicalRate: random() < 0.1 ? 0.01 : 0.002
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile, recorded as the runner would (frame logs at an even rate)
export function simulateHabituationRecords(
    random: () => number,
    profile: SimulatedHabituationProfile,
    frameMs = 1000 / 60,
    extras: { standardShape?: HsStandardShape; eventOrder?: HsEventOrder; uiLanguage?: "de" | "en"; devicePixelRatio?: number | null; viewport?: string | null } = {}
): HsRecord[] {
    const standardShape = extras.standardShape ?? HS_STANDARD_SHAPES[random() < 0.5 ? 0 : 1]
    const eventOrder = extras.eventOrder ?? HS_EVENT_ORDERS[random() < 0.5 ? 0 : 1]
    const seed = drawSeed(random)
    const plan = buildHabituationPlan(seed, standardShape, eventOrder)
    const frames = hsFramePlanFor(frameMs)
    const records: HsRecord[] = []
    let exposures = 0
    const simulate = (trial: HsPlanTrial, practiceRound: number | null): HsTrialRecord => {
        const fixation = 1000
        const pre = fixation + (frames.fixation[String(trial.fixationMs)] ?? 30) * frameMs
        const arrow = pre + frames.pre * frameMs
        const blank = arrow + frames.arrow * frameMs
        const withEvent = trial.part === "p3" && trial.windowPos === 1
        const log: HsFrameLog = {
            onsets: { fixation, pre, arrow, blank, ...(withEvent ? { evLead: 0, event: 300, evAfter: 300 + frames.event * frameMs } : {}) },
            intervals: {
                pre: Array.from({ length: frames.pre }, () => frameMs),
                arrow: Array.from({ length: frames.arrow }, () => frameMs),
                ...(withEvent ? { event: Array.from({ length: frames.event }, () => frameMs) } : {})
            }
        }
        let cost = 0
        if (trial.kind === "A") {
            cost = profile.floorCost + (profile.firstCost - profile.floorCost) * Math.exp(-exposures / profile.decayExposures)
            if (trial.part === "p3" && trial.event === "large") cost += profile.largeEventBoost
            exposures += 1
        } else if (trial.kind === "B") {
            cost = profile.newShapeCost
        }
        let end: HsTrialEnd
        if (random() < profile.technicalRate) end = { kind: "technical", reason: random() < 0.5 ? "hidden" : "geometry" }
        else if (random() < profile.prematureRate) end = { kind: "answer", side: random() < 0.5 ? "L" : "R", rtMs: 40 + Math.round(random() * 100), method: "key" }
        else if (random() < profile.timeoutRate) end = { kind: "timeout" }
        else {
            const lapse = random() < profile.lapseRate
            const rt = lapse ? 800 + random() * 700 : Math.max(HS_THRESHOLDS.MIN_RT_MS + 30, profile.baseRt + cost + profile.noiseSd * gaussian(random))
            if (rt > HS_THRESHOLDS.MAX_RT_MS) end = { kind: "timeout" }
            else {
                const wrong = random() < profile.errorRate
                end = { kind: "answer", side: wrong ? (trial.direction === "L" ? "R" : "L") : trial.direction, rtMs: rt, method: random() < 0.55 ? "key" : "touch" }
            }
        }
        if (trial.part === "practice") exposures = 0
        return buildHabituationTrialRecord({ trial, practiceRound, windowVoided: false, end, frameMs, frames, log, earlyPresses: 0, timestampIso: "2026-10-30T00:00:00.000Z" })
    }
    const practice = plan.practice[0].map((trial) => simulate(trial, 1))
    records.push(...practice)
    for (const trial of [...plan.part1, ...plan.part2, ...plan.part3]) records.push(simulate(trial, null))
    const measurement = (segment: HsPart): HsMeasurement => ({ segment, frameMs: Number(frameMs.toFixed(3)), refreshHz: Number((1000 / frameMs).toFixed(1)), longIntervals: 0 })
    records.push({
        kind: "end",
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        seenOnDevice: false,
        seenBefore: "no",
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: HS_MATERIAL_VERSION,
        uiLanguage: extras.uiLanguage ?? "en",
        standardShape,
        eventOrder,
        measurements: HS_SEGMENTS.map(measurement),
        viewport: extras.viewport ?? null,
        devicePixelRatio: extras.devicePixelRatio ?? null,
        windowBlurs: 0,
        durationSec: Number((300 + random() * 90).toFixed(1)),
        practiceCorrect: [practice.filter((trial) => trial.status === "c").length]
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run of the
// assigned shape and square order (the variant's, else the seed's), the
// seed's interface language, frame rate, window and pixel ratio, scored by
// the task's own summary, so the cells, strings and values always agree;
// never seen on the device, never a repeat. A skipped seed stays skipped.
export function reconcileSimulatedHabituationSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const display = typeof seed.display === "string" ? seed.display.split(";") : []
    const hz = hsParsePipe(display[0] ?? "", 4).find((value): value is number => typeof value === "number" && value > 0)
    const frameMs = hz !== undefined && 1000 / hz >= FRAME_MS_RANGE.min && 1000 / hz <= FRAME_MS_RANGE.max ? 1000 / hz : 1000 / 60
    const dpr = Number(display[2])
    const records = simulateHabituationRecords(random, drawSimulatedHabituationProfile(random), frameMs, {
        standardShape: isStandardShape(variant.standardShape) ? variant.standardShape : isStandardShape(seed.standardShape) ? seed.standardShape : undefined,
        eventOrder: isEventOrder(variant.eventOrder) ? variant.eventOrder : isEventOrder(seed.eventOrder) ? seed.eventOrder : undefined,
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: Number.isFinite(dpr) && dpr > 0 ? dpr : null,
        viewport: typeof display[1] === "string" && /^\d+x\d+$/.test(display[1]) ? display[1] : null
    })
    return computeHabituationSummary(records) as unknown as Record<string, unknown>
}
