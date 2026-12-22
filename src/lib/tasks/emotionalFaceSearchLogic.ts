// Emotional visual search with schematic faces (emotional_face_search,
// v0.18.10): the pure part shared by the runner (emotional_face_search.tsx),
// the presenter (emotionalFaceSearchPresenter.ts), the rehearsal reconciler
// and the unit tests.
//
// A present/absent search after Öhman, Lundqvist & Esteves (2001) as a
// Classperiment teaching adaptation with our own schematic faces
// (emotionalFaceSearchGeometry.ts). Within each person: the searched symbol
// ("friendly-looking" or "angry-looking", working labels) x set size (4 or 8
// faces) x target present or absent, 8 trials per combination, 64 main
// trials in 4 blocks of 16; every block has one target (the server's block
// order FAAF or AFFA) and exactly 4 trials per set size x presence.
// Distractors are always neutral; absent fields hold neutral faces only; the
// other target symbol never appears as a distractor.
//
// Spatial balance (the generator efs-gen-1, one seed per run): eight
// positions on an invisible circle (0 at the top, clockwise). Set size 8
// uses all of them; set size 4 the even or the odd indices. Per target x set
// size the 8 present trials put the target once at every position, and in
// each of the target's two blocks two target positions are even and two odd
// (for set size 4 the target's parity decides the pattern). Absent set size
// 4: per target each pattern four times, 2 + 2 in each block. Within a
// block a random order with at most 3 equal set sizes and 3 equal presence
// states in a row. Practice: 8 trials, every combination once, in two
// halves of 4 (the first block's target first), positions drawn freely.
// The order of the two impression ratings is drawn last.
//
// Scoring (the specification's rules): an answer before 150 ms is premature
// (counted apart, never scored); a technically invalid trial (hidden page,
// a changed view, an incomplete field or a stalled first frame) counts
// neither as right nor as wrong and is never repeated. RT medians from
// correct, technically valid answers of 150 to 3,000 ms; a present cell
// (target x set size) needs at least 5 of its 8, the comparison all four.
// The differences friendly minus angry at 4 and at 8 faces: positive values
// mean the angry-looking symbol was detected faster in this run. Accuracy
// per cell (all 8): correct over the technically valid, non-premature
// trials, a timeout counting as not correct; a cell from 6 such trials,
// the eight-cell comparison needs all eight (its own n). Absent-trial
// medians with their own minimum of 5 (the specification gives none) are
// never mixed with present ones. No selection by an expected direction or
// by the impression ratings. Numbers: taskMetadata.ts (EFS_*).

import { EFS_FIELD, type EfsFaceType } from "./emotionalFaceSearchGeometry"
import { FRAME_STALL_FACTOR } from "./frameTiming"
import { EFS_BLOCK_ORDERS, EFS_GENERATOR_VERSION, EFS_MATERIAL_VERSION, EFS_PRESENT_KEYS, EFS_STRUCTURE, EFS_THRESHOLDS, EFS_TIMING, type EfsBlockOrder, type EfsPresentKey } from "./taskMetadata"
import { medianOrNull, roundOrNull } from "./taskMath"
import { arrangeSequence, seededRandom, type SequenceConstraints } from "./taskSequence"

// --- targets, set sizes, positions ---------------------------------------------

export type EfsTarget = "friendly" | "angry"
export const EFS_TARGETS: readonly EfsTarget[] = ["friendly", "angry"]
export type EfsSetSize = 4 | 8
export const EFS_SET_SIZES: readonly EfsSetSize[] = [4, 8]
export type EfsPattern = "even" | "odd" | "all"
export type EfsResponse = "present" | "absent"
export type EfsSide = "left" | "right"

export function isBlockOrder(value: unknown): value is EfsBlockOrder {
    return typeof value === "string" && (EFS_BLOCK_ORDERS as readonly string[]).includes(value)
}

export function isPresentKey(value: unknown): value is EfsPresentKey {
    return typeof value === "string" && (EFS_PRESENT_KEYS as readonly string[]).includes(value)
}

// the target of a block letter of the block order
export function targetOfLetter(letter: string): EfsTarget {
    return letter === "A" ? "angry" : "friendly"
}

export function letterOfTarget(target: EfsTarget): "F" | "A" {
    return target === "angry" ? "A" : "F"
}

// the four blocks' targets of a block order
export function blockTargetsOf(order: EfsBlockOrder): EfsTarget[] {
    return Array.from(order).map(targetOfLetter)
}

export function positionsOfPattern(pattern: EfsPattern): number[] {
    if (pattern === "even") return [0, 2, 4, 6]
    if (pattern === "odd") return [1, 3, 5, 7]
    return Array.from({ length: EFS_FIELD.POSITIONS }, (_, index) => index)
}

// the side of an answer and the answer of a side, by the key of "Present"
// (F = the left field, J = the right field)
export function sideOfResponse(response: EfsResponse, presentKey: EfsPresentKey): EfsSide {
    const presentSide: EfsSide = presentKey === "F" ? "left" : "right"
    return response === "present" ? presentSide : presentSide === "left" ? "right" : "left"
}

export function responseOfSide(side: EfsSide, presentKey: EfsPresentKey): EfsResponse {
    return sideOfResponse("present", presentKey) === side ? "present" : "absent"
}

// --- the plan -------------------------------------------------------------------

export interface EfsItem {
    target: EfsTarget
    setSize: EfsSetSize
    present: boolean
    pattern: EfsPattern
    // the occupied positions (0-7)
    positions: number[]
    targetPosition: number | null
    // 1-4 for the main blocks, 0 for the practice
    block: number
}

export interface EfsPlan {
    seed: number
    generatorVersion: string
    materialVersion: string
    blockOrder: EfsBlockOrder
    blockTargets: EfsTarget[]
    // 64, block by block
    main: EfsItem[]
    // 8: two halves of 4, the first block's target first
    practice: EfsItem[]
    // the order of the two impression ratings
    ratingOrder: "FA" | "AF"
}

export function presentItem(target: EfsTarget, setSize: EfsSetSize, position: number, block: number): EfsItem {
    const pattern: EfsPattern = setSize === 8 ? "all" : position % 2 === 0 ? "even" : "odd"
    return { target, setSize, present: true, pattern, positions: positionsOfPattern(pattern), targetPosition: position, block }
}

export function absentItem(target: EfsTarget, setSize: EfsSetSize, pattern: EfsPattern, block: number): EfsItem {
    const used: EfsPattern = setSize === 8 ? "all" : pattern === "all" ? "even" : pattern
    return { target, setSize, present: false, pattern: used, positions: positionsOfPattern(used), targetPosition: null, block }
}

// the faces of a trial: the target at its position, neutral everywhere else
export function facesOf(item: Pick<EfsItem, "positions" | "present" | "targetPosition" | "target">): Array<{ position: number; type: EfsFaceType }> {
    return item.positions.map((position) => ({ position, type: item.present && position === item.targetPosition ? item.target : "neutral" }))
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
    const copy = [...values]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// at most 3 equal set sizes and 3 equal presence states in a row (within a block)
export const EFS_SEQUENCE_CONSTRAINTS: SequenceConstraints<EfsItem> = {
    runs: [
        { value: (item) => item.setSize, maxRun: EFS_STRUCTURE.MAX_RUN },
        { value: (item) => item.present, maxRun: EFS_STRUCTURE.MAX_RUN }
    ]
}

// The whole plan of one run from its seed and the assigned block order. The
// draw order is part of the generator version: per target (friendly, then
// angry) and set size (4, then 8) the even and the odd target positions are
// shuffled and split 2 + 2 between the target's two blocks; then each block
// is ordered; then the practice halves; then the rating order.
export function buildEmotionalFaceSearchPlan(seed: number, blockOrder: EfsBlockOrder): EfsPlan {
    const random = seededRandom(seed)
    const blockTargets = blockTargetsOf(blockOrder)
    const blocks: EfsItem[][] = blockTargets.map(() => [])
    for (const target of EFS_TARGETS) {
        const own = blockTargets.flatMap((blockTarget, index) => (blockTarget === target ? [index] : []))
        for (const setSize of EFS_SET_SIZES) {
            const even = shuffled([0, 2, 4, 6], random)
            const odd = shuffled([1, 3, 5, 7], random)
            own.forEach((blockIndex, half) => {
                for (const position of [even[2 * half], even[2 * half + 1], odd[2 * half], odd[2 * half + 1]]) {
                    blocks[blockIndex].push(presentItem(target, setSize, position, blockIndex + 1))
                }
            })
            own.forEach((blockIndex) => {
                const patterns: EfsPattern[] = setSize === 4 ? ["even", "even", "odd", "odd"] : ["all", "all", "all", "all"]
                for (const pattern of patterns) blocks[blockIndex].push(absentItem(target, setSize, pattern, blockIndex + 1))
            })
        }
    }
    const main = blocks.flatMap((items) => arrangeSequence(items, EFS_SEQUENCE_CONSTRAINTS, random))
    const halves: EfsTarget[] = [blockTargets[0], blockTargets[0] === "friendly" ? "angry" : "friendly"]
    const practice = halves.flatMap((target) => {
        const position = () => Math.min(EFS_FIELD.POSITIONS - 1, Math.floor(random() * EFS_FIELD.POSITIONS))
        const items = [
            presentItem(target, 4, position(), 0),
            absentItem(target, 4, random() < 0.5 ? "even" : "odd", 0),
            presentItem(target, 8, position(), 0),
            absentItem(target, 8, "all", 0)
        ]
        return shuffled(items, random)
    })
    const ratingOrder = random() < 0.5 ? "FA" : "AF"
    return { seed, generatorVersion: EFS_GENERATOR_VERSION, materialVersion: EFS_MATERIAL_VERSION, blockOrder, blockTargets, main, practice, ratingOrder }
}

// --- the draw check -----------------------------------------------------------------

// What the runner finds in the trial's (still hidden) layer before it shows
// it: the faces with their types and positions and the field's size. The
// field is complete when it holds exactly the planned faces (the target at
// its position, neutral faces elsewhere) and measures 320 x 320 CSS px.
export function isFieldComplete(
    item: Pick<EfsItem, "positions" | "present" | "targetPosition" | "target">,
    found: ReadonlyArray<{ position: number; type: string }>,
    rect: { width: number; height: number } | null
): boolean {
    if (!rect || Math.abs(rect.width - EFS_FIELD.SIZE) > 0.5 || Math.abs(rect.height - EFS_FIELD.SIZE) > 0.5) return false
    const expected = facesOf(item)
    if (found.length !== expected.length) return false
    return expected.every((face) => found.filter((entry) => entry.position === face.position && entry.type === face.type).length === 1)
}

// --- records ----------------------------------------------------------------------

export type EfsStage = "practice" | "main"
export type EfsSegment = "practice" | "block1" | "block2" | "block3" | "block4"
export const EFS_SEGMENTS: readonly EfsSegment[] = ["practice", "block1", "block2", "block3", "block4"]
// why a trial is technically invalid: the page hidden from the fixation to
// the answer, the view changed from the field's onset to the answer, or the
// field was not drawn completely (the DOM check before the onset, or a
// first frame interval after the onset over 1.5 median frames)
export type EfsTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "draw"
export type EfsInputMethod = "key" | "mouse" | "touch" | "pen" | "assistive"

export interface EfsTrial extends EfsItem {
    kind: "trial"
    stage: EfsStage
    isPractice: boolean
    // 0-based within its stage (the main trials 0 to 63)
    trialIndex: number
    presentKey: EfsPresentKey
    // the answer given (kept for a trial whose field failed the draw check,
    // never scored then; null for an interrupted trial and a timeout)
    response: EfsResponse | null
    side: EfsSide | null
    // null for a technical trial; false for a timeout
    correct: boolean | null
    // from the frame that showed the complete field
    rtMs: number | null
    premature: boolean
    timeout: boolean
    technical: EfsTechnical | null
    // presses before the field's onset (ignored)
    earlyPresses: number
    inputMethod: EfsInputMethod | null
    // the window lost the focus during the trial (recorded only)
    blurred: boolean
    frameMs: number | null
    // the measured fixation and the first frame interval after the field's onset
    fixationMs: number | null
    firstIntervalMs: number | null
    drawCheck: "ok" | "failed" | null
    timestampIso: string
}

export interface EfsMeasurement {
    segment: EfsSegment
    frameMs: number | null
    // intervals over 1.5 median frames in the measurement
    longIntervals: number
}

export interface EfsRatings {
    friendly: number | null
    angry: number | null
    order: "FA" | "AF"
}

export interface EfsEndRecord {
    kind: "end"
    // "Skip task" before or during the run
    skipped: boolean
    // where: the start screen, the practice, or the block the run would
    // continue with (its intro or a pause before or in it); "ratings" when
    // all 64 main trials were done and only the closing ratings were left
    skipPhase: "start" | "practice" | EfsSegment | "ratings" | null
    seed: number
    generatorVersion: string
    materialVersion: string
    blockOrder: EfsBlockOrder
    presentKey: EfsPresentKey
    uiLanguage: string
    devicePixelRatio: number | null
    measurements: EfsMeasurement[]
    ratings: EfsRatings
    // the first main trial was started on this device in this session run
    // before (repeatMarker.ts): kept apart, never in the class figures
    repeat: boolean
}

export type EfsRecord = EfsTrial | EfsEndRecord

export function isEfsEndRecord(record: EfsRecord): record is EfsEndRecord {
    return (record as EfsEndRecord).kind === "end"
}

export type EfsTrialEnd =
    | { kind: "answer"; side: EfsSide; rtMs: number; method: EfsInputMethod }
    | { kind: "timeout" }
    | { kind: "technical"; reason: EfsTechnical }

export interface EfsTrialRecordInput {
    item: EfsItem
    stage: EfsStage
    index: number
    presentKey: EfsPresentKey
    end: EfsTrialEnd
    frameMs: number | null
    fixationMs: number | null
    firstIntervalMs: number | null
    // the DOM check before the onset (null: the field never came)
    drawOk: boolean | null
    earlyPresses: number
    blurred: boolean
    timestampIso: string
}

function rounded(value: number | null | undefined, digits: number): number | null {
    return typeof value === "number" && Number.isFinite(value) ? Number(value.toFixed(digits)) : null
}

// the intervals of a frame measurement longer than 1.5 median frames (recorded only)
export function countLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !(frameMs > 0)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// a first frame interval after the onset longer than 1.5 median frames
export function isStalledOnset(firstIntervalMs: number | null, frameMs: number | null): boolean {
    return typeof firstIntervalMs === "number" && typeof frameMs === "number" && frameMs > 0 && firstIntervalMs > FRAME_STALL_FACTOR * frameMs
}

// One trial as a record (pure, so the rules are tested): an interruption
// makes it technical without an answer; a failed draw check or a stalled
// first frame makes it technical (an answer stays in the record, unscored);
// an answer under 150 ms is premature; no answer within 3,000 ms (or an
// answer stamped at the limit) is a timeout and counts as not correct.
export function buildEmotionalFaceSearchTrialRecord(input: EfsTrialRecordInput): EfsTrial {
    const { item, end } = input
    const interruption = end.kind === "technical" ? end.reason : null
    const drawFault = input.drawOk === false || isStalledOnset(input.firstIntervalMs, input.frameMs)
    const technical: EfsTechnical | null = interruption ?? (drawFault ? "draw" : null)
    let rt = interruption === null && end.kind === "answer" && Number.isFinite(end.rtMs) ? Math.max(0, end.rtMs) : null
    if (rt !== null && rt >= EFS_TIMING.SEARCH_LIMIT_MS) rt = null
    const answered = rt !== null && end.kind === "answer"
    const response = answered && end.kind === "answer" ? responseOfSide(end.side, input.presentKey) : null
    const timeout = technical === null && !answered && interruption === null
    const premature = technical === null && answered && (rt as number) < EFS_THRESHOLDS.PREMATURE_MS
    const correct = technical !== null ? null : response === null ? false : (response === "present") === item.present
    return {
        kind: "trial",
        ...item,
        positions: [...item.positions],
        stage: input.stage,
        isPractice: input.stage === "practice",
        trialIndex: input.index,
        presentKey: input.presentKey,
        response,
        side: response === null ? null : sideOfResponse(response, input.presentKey),
        correct,
        rtMs: answered ? Math.round(rt as number) : null,
        premature,
        timeout,
        technical,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        inputMethod: answered && end.kind === "answer" ? end.method : null,
        blurred: input.blurred === true,
        frameMs: rounded(input.frameMs, 3),
        fixationMs: rounded(input.fixationMs, 1),
        firstIntervalMs: rounded(input.firstIntervalMs, 2),
        drawCheck: input.drawOk === null ? null : input.drawOk ? "ok" : "failed",
        timestampIso: input.timestampIso
    }
}

export type EfsOutcome = "correct" | "error" | "timeout" | "premature" | "technical"

export function outcomeOf(trial: Pick<EfsTrial, "technical" | "premature" | "timeout" | "correct">): EfsOutcome {
    if (trial.technical !== null) return "technical"
    if (trial.premature) return "premature"
    if (trial.timeout) return "timeout"
    return trial.correct === true ? "correct" : "error"
}

// --- compact codes ------------------------------------------------------------------
//
// The class CSV rebuilds every main trial: trialPlan (two characters per
// trial: the pattern E even, O odd or A all eight positions, then the target
// position 0-7 or "-" without a target; the block and its target follow from
// the index and blockOrder: trials 1-16 block 1, ...), responses (one
// character per trial: P "Present", N "Absent", x none), validity (one
// character per trial: v a valid answer, p premature under 150 ms, t no
// answer within 3 s, h page in the background, g window size, zoom,
// orientation or the field changed, d the field not completely drawn or
// its first frame stalled) and responseTimes (ms from the field's onset,
// separated by "|", x without an answer). practiceCodes: the 8 practice
// trials, separated by "|", five characters each (the target F/A, the
// pattern, the position, the response, the validity). No cell starts with
// "-", "=", "+" or "@", and no cell is a plain number.

const TECHNICAL_CODES: Record<EfsTechnical, string> = { hidden: "h", width: "g", zoom: "g", pinch: "g", orientation: "g", stage: "g", draw: "d" }
const PATTERN_CODES: Record<EfsPattern, string> = { even: "E", odd: "O", all: "A" }

export function planCodeOf(item: Pick<EfsItem, "pattern" | "targetPosition">): string {
    return `${PATTERN_CODES[item.pattern]}${item.targetPosition === null ? "-" : String(item.targetPosition)}`
}

export function responseCodeOf(trial: Pick<EfsTrial, "response">): string {
    return trial.response === "present" ? "P" : trial.response === "absent" ? "N" : "x"
}

export function validityCodeOf(trial: Pick<EfsTrial, "technical" | "premature" | "timeout">): string {
    if (trial.technical !== null) return TECHNICAL_CODES[trial.technical] ?? "d"
    if (trial.premature) return "p"
    if (trial.timeout) return "t"
    return "v"
}

export interface DecodedEfsTrial {
    block: number
    target: EfsTarget
    setSize: EfsSetSize
    present: boolean
    pattern: EfsPattern
    targetPosition: number | null
    response: EfsResponse | null
    validity: string
    rtMs: number | null
}

// the reverse of the codes (the instructor guide documents them)
export function decodeEmotionalFaceSearchCodes(summary: Record<string, unknown>): DecodedEfsTrial[] {
    const text = (key: string) => (typeof summary[key] === "string" ? (summary[key] as string) : "")
    const order = isBlockOrder(summary.blockOrder) ? summary.blockOrder : null
    if (!order) return []
    const plan = text("trialPlan")
    const responses = text("responses")
    const validity = text("validity")
    const times = text("responseTimes").length > 0 ? text("responseTimes").split("|") : []
    const targets = blockTargetsOf(order)
    const trials: DecodedEfsTrial[] = []
    for (let index = 0; index * 2 + 2 <= plan.length; index++) {
        const match = /^([EOA])([0-7-])$/.exec(plan.slice(index * 2, index * 2 + 2))
        if (!match) break
        const pattern: EfsPattern = match[1] === "E" ? "even" : match[1] === "O" ? "odd" : "all"
        const block = Math.floor(index / EFS_STRUCTURE.TRIALS_PER_BLOCK) + 1
        const response = responses[index] === "P" ? "present" : responses[index] === "N" ? "absent" : null
        const time = times[index]
        trials.push({
            block,
            target: targets[block - 1] ?? "friendly",
            setSize: pattern === "all" ? 8 : 4,
            present: match[2] !== "-",
            pattern,
            targetPosition: match[2] === "-" ? null : Number(match[2]),
            response,
            validity: validity[index] ?? "",
            rtMs: time !== undefined && time !== "x" && Number.isFinite(Number(time)) ? Number(time) : null
        })
    }
    return trials
}

// --- summary ------------------------------------------------------------------------

// the cells: the four present-target cells (target x set size) of the RT
// comparison, and the eight cells of the accuracy (present cells, then absent)
export const EFS_RT_CELL_IDS = ["F4", "F8", "A4", "A8"] as const
export type EfsRtCellId = (typeof EFS_RT_CELL_IDS)[number]
export const EFS_ACC_CELL_IDS = ["PF4", "PF8", "PA4", "PA8", "AF4", "AF8", "AA4", "AA8"] as const
export type EfsAccCellId = (typeof EFS_ACC_CELL_IDS)[number]

// presence, target and set size of a cell id ("F4", "A8": present cells of
// the RT comparison; "PF4", "AA8": P present or A absent, then the target)
export function cellOf(id: string): { present: boolean; target: EfsTarget; setSize: EfsSetSize } {
    const core = id.length === 3 ? id.slice(1) : id
    const present = id.length === 3 ? id[0] === "P" : true
    return { present, target: core[0] === "A" ? "angry" : "friendly", setSize: core[1] === "8" ? 8 : 4 }
}

export interface EfsSummary {
    // present trials: medians of correct, technically valid answers of
    // 150-3,000 ms per target x set size; null under 5 such answers
    rtF4: number | null
    rtF8: number | null
    rtA4: number | null
    rtA8: number | null
    // friendly minus angry per set size (positive: the angry-looking symbol
    // was found faster), and their mean (only with all four cells)
    diff4: number | null
    diff8: number | null
    searchDiff: number | null
    rtComplete: boolean
    // the correct valid answers behind the medians: present F4|F8|A4|A8, then absent F4|F8|A4|A8
    rtCounts: string
    // absent trials: the medians F4|F8|A4|A8 (x under 5), never mixed with present ones
    rtAbsent: string
    // accuracy, percent: PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8 (x under 6 trials)
    accByCell: string
    accComplete: boolean
    // the denominators (technically valid, not premature) and the correct ones, same order
    eligibleByCell: string
    correctByCell: string
    // present cells F4|F8|A4|A8: "Absent" with a target there
    missesByCell: string
    // absent cells F4|F8|A4|A8: "Present" without a target
    falseAlarmsByCell: string
    // all eight cells, accuracy order
    timeoutsByCell: string
    prematureCount: number
    technicalCount: number
    invalidHidden: number
    invalidGeometry: number
    invalidDraw: number
    earlyPresses: number
    blurCount: number
    mainTrials: number
    ratingFriendly: number | null
    ratingAngry: number | null
    ratingOrder: string
    blockOrder: EfsBlockOrder
    presentKey: EfsPresentKey
    seed: number | null
    generatorVersion: string
    materialVersion: string
    trialPlan: string
    responses: string
    validity: string
    responseTimes: string
    practiceCodes: string
    // the median frame per measured part: practice|block1|block2|block3|block4
    frameMs: string
    skipped: boolean
    skipPhase: string | null
    endedEarly: boolean
    uiLanguage: string | null
    devicePixelRatio: number | null
    // the platform's quality fields, both always 0: the task's own rules decide
    suspectCount: number
    timeoutRate: number
    repeat: boolean
    qualityExclude: boolean
}

function joinPipe(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? "x" : String(value))).join("|")
}

// a pipe string of numbers back into numbers (null for x or garbage)
export function efsParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

function inCell(trial: EfsItem, present: boolean, target: EfsTarget, setSize: EfsSetSize): boolean {
    return trial.present === present && trial.target === target && trial.setSize === setSize
}

// the correct, technically valid answers of 150-3,000 ms of a cell
function correctRts(main: readonly EfsTrial[], present: boolean, target: EfsTarget, setSize: EfsSetSize): number[] {
    return main.filter((trial) => inCell(trial, present, target, setSize) && outcomeOf(trial) === "correct" && typeof trial.rtMs === "number"
        && trial.rtMs >= EFS_THRESHOLDS.PREMATURE_MS && trial.rtMs < EFS_TIMING.SEARCH_LIMIT_MS).map((trial) => trial.rtMs as number)
}

// a signed difference to one decimal, halves away from zero (the same for
// both signs, so no direction is favoured by the rounding)
export function roundSigned1(value: number): number {
    return (Math.sign(value) * Math.round(Math.abs(value) * 10)) / 10 + 0
}

// a personal difference as the student's result shows it: whole ms, halves
// away from zero for both signs (as the presenter rounds), a true minus
// sign (U+2212), "+" for positive values and an unsigned zero
export function signedWholeMsText(value: number): string {
    const whole = Math.round(Math.abs(value))
    return whole === 0 ? "0" : value > 0 ? `+${whole}` : `−${whole}`
}

function medianIfEnough(values: number[], minimum: number): number | null {
    return values.length >= minimum ? roundOrNull(medianOrNull(values), 1) : null
}

export interface EfsAccuracyCell {
    id: EfsAccCellId
    eligible: number
    correct: number
    timeouts: number
    // percent with one decimal, null under 6 eligible trials
    accuracy: number | null
}

export function scoreAccuracyCells(main: readonly EfsTrial[]): EfsAccuracyCell[] {
    return EFS_ACC_CELL_IDS.map((id) => {
        const { present, target, setSize } = cellOf(id)
        const trials = main.filter((trial) => inCell(trial, present, target, setSize))
        const eligible = trials.filter((trial) => trial.technical === null && !trial.premature)
        const correct = eligible.filter((trial) => trial.correct === true).length
        return {
            id,
            eligible: eligible.length,
            correct,
            timeouts: eligible.filter((trial) => trial.timeout).length,
            accuracy: eligible.length >= EFS_THRESHOLDS.MIN_ACCURACY_TRIALS ? Number(((correct / eligible.length) * 100).toFixed(1)) : null
        }
    })
}

export function computeEmotionalFaceSearchSummary(records: readonly EfsRecord[]): EfsSummary {
    const end = records.find(isEfsEndRecord) ?? null
    const trials = records.filter((record): record is EfsTrial => !isEfsEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const practice = trials.filter((trial) => trial.stage === "practice")
    const skipped = end?.skipped === true && main.length === 0
    // ended during the main part: a skip with all 64 main trials done only
    // left out the optional ratings
    const endedEarly = end?.skipped === true && main.length > 0 && main.length < EFS_STRUCTURE.MAIN_TRIALS
    const rt = (target: EfsTarget, setSize: EfsSetSize) => medianIfEnough(correctRts(main, true, target, setSize), EFS_THRESHOLDS.MIN_RT_PER_CELL)
    const rtF4 = rt("friendly", 4)
    const rtF8 = rt("friendly", 8)
    const rtA4 = rt("angry", 4)
    const rtA8 = rt("angry", 8)
    const rtComplete = rtF4 !== null && rtF8 !== null && rtA4 !== null && rtA8 !== null
    const diff4 = rtF4 !== null && rtA4 !== null ? roundSigned1(rtF4 - rtA4) : null
    const diff8 = rtF8 !== null && rtA8 !== null ? roundSigned1(rtF8 - rtA8) : null
    // from the two rounded differences, so the headline, the paired measures
    // and the figure agree
    const searchDiff = rtComplete && diff4 !== null && diff8 !== null ? roundSigned1((diff4 + diff8) / 2) : null
    const counts = [true, false].flatMap((present) => EFS_RT_CELL_IDS.map((id) => {
        const { target, setSize } = cellOf(id)
        return correctRts(main, present, target, setSize).length
    }))
    const absent = EFS_RT_CELL_IDS.map((id) => {
        const { target, setSize } = cellOf(id)
        return medianIfEnough(correctRts(main, false, target, setSize), EFS_THRESHOLDS.MIN_ABSENT_RT_PER_CELL)
    })
    const accuracy = scoreAccuracyCells(main)
    const errorsOf = (present: boolean) => EFS_RT_CELL_IDS.map((id) => {
        const { target, setSize } = cellOf(id)
        return main.filter((trial) => inCell(trial, present, target, setSize) && trial.technical === null && !trial.premature && trial.response === (present ? "absent" : "present")).length
    })
    const technicalOf = (causes: readonly EfsTechnical[]) => main.filter((trial) => trial.technical !== null && causes.includes(trial.technical)).length
    // the last measurement of each part
    const measurement = (segment: EfsSegment) => {
        const entries = (end?.measurements ?? []).filter((entry) => entry.segment === segment)
        return entries.length > 0 ? entries[entries.length - 1] : null
    }
    const practiceCode = (trial: EfsTrial) => `${letterOfTarget(trial.target)}${planCodeOf(trial)}${responseCodeOf(trial)}${validityCodeOf(trial)}`
    const repeat = end?.repeat === true
    return {
        rtF4,
        rtF8,
        rtA4,
        rtA8,
        diff4,
        diff8,
        searchDiff,
        rtComplete,
        rtCounts: counts.join("|"),
        rtAbsent: joinPipe(absent),
        accByCell: joinPipe(accuracy.map((cell) => cell.accuracy)),
        accComplete: accuracy.every((cell) => cell.accuracy !== null),
        eligibleByCell: accuracy.map((cell) => cell.eligible).join("|"),
        correctByCell: accuracy.map((cell) => cell.correct).join("|"),
        missesByCell: errorsOf(true).join("|"),
        falseAlarmsByCell: errorsOf(false).join("|"),
        timeoutsByCell: accuracy.map((cell) => cell.timeouts).join("|"),
        prematureCount: main.filter((trial) => outcomeOf(trial) === "premature").length,
        technicalCount: main.filter((trial) => trial.technical !== null).length,
        invalidHidden: technicalOf(["hidden"]),
        invalidGeometry: technicalOf(["width", "zoom", "pinch", "orientation", "stage"]),
        invalidDraw: technicalOf(["draw"]),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        blurCount: main.filter((trial) => trial.blurred).length,
        mainTrials: main.length,
        ratingFriendly: end?.ratings.friendly ?? null,
        ratingAngry: end?.ratings.angry ?? null,
        ratingOrder: end?.ratings.order ?? "",
        blockOrder: end?.blockOrder ?? EFS_BLOCK_ORDERS[0],
        presentKey: end?.presentKey ?? EFS_PRESENT_KEYS[0],
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? EFS_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? EFS_MATERIAL_VERSION,
        trialPlan: main.map(planCodeOf).join(""),
        responses: main.map(responseCodeOf).join(""),
        validity: main.map(validityCodeOf).join(""),
        responseTimes: main.map((trial) => (trial.technical === null && typeof trial.rtMs === "number" ? String(Math.min(EFS_TIMING.SEARCH_LIMIT_MS, Math.max(0, Math.round(trial.rtMs)))) : "x")).join("|"),
        practiceCodes: practice.map(practiceCode).join("|"),
        frameMs: joinPipe(EFS_SEGMENTS.map((segment) => roundOrNull(measurement(segment)?.frameMs ?? null, 2))),
        skipped,
        skipPhase: end?.skipped === true ? end.skipPhase ?? null : null,
        endedEarly,
        uiLanguage: end?.uiLanguage ?? null,
        devicePixelRatio: end?.devicePixelRatio ?? null,
        suspectCount: 0,
        timeoutRate: 0,
        repeat,
        qualityExclude: repeat
    }
}

// --- the class view -------------------------------------------------------------------

export const efsFinite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person of the RT comparison: all four present cells (the headline's people)
export function hasSearchComparison(summary: Record<string, unknown>): boolean {
    return summary.rtComplete === true && efsFinite(summary.diff4) && efsFinite(summary.diff8) && efsFinite(summary.searchDiff)
}

// a person of the eight-cell accuracy comparison (its own n)
export function hasAccuracyComparison(summary: Record<string, unknown>): boolean {
    return summary.accComplete === true && efsParsePipe(summary.accByCell, 8).every((value) => value !== null)
}

// a person with all four absent-trial medians (the absent figure's people)
export function hasAbsentComparison(summary: Record<string, unknown>): boolean {
    return efsParsePipe(summary.rtAbsent, 4).every((value) => value !== null)
}

export function accuracyOf(summary: Record<string, unknown>, id: EfsAccCellId): number | null {
    return efsParsePipe(summary.accByCell, 8)[EFS_ACC_CELL_IDS.indexOf(id)] ?? null
}

export function absentRtOf(summary: Record<string, unknown>, id: EfsRtCellId): number | null {
    return efsParsePipe(summary.rtAbsent, 4)[EFS_RT_CELL_IDS.indexOf(id)] ?? null
}

// a person's rating of one symbol (1-5), null when skipped or not shown
export function ratingOf(summary: Record<string, unknown>, target: EfsTarget): number | null {
    const value = summary[target === "friendly" ? "ratingFriendly" : "ratingAngry"]
    return efsFinite(value) && value >= EFS_STRUCTURE.RATING_MIN && value <= EFS_STRUCTURE.RATING_MAX ? value : null
}

// the main trials a run showed per accuracy cell (from the plan's codes)
export function trialsByAccuracyCell(summary: Record<string, unknown>): number[] {
    const decoded = decodeEmotionalFaceSearchCodes(summary)
    return EFS_ACC_CELL_IDS.map((id) => {
        const { present, target, setSize } = cellOf(id)
        return decoded.filter((trial) => trial.present === present && trial.target === target && trial.setSize === setSize).length
    })
}

// --- rehearsal ----------------------------------------------------------------------

export interface SimulatedSearchProfile {
    // mean RT with the target present at 4 faces, and the increase at 8
    presentBaseMs: number
    presentSlopeMs: number
    absentBaseMs: number
    absentSlopeMs: number
    // added to every RT with the angry-looking target: either sign (no built-in direction)
    angryShiftMs: number
    sdMs: number
    missRate: number
    falseAlarmRate: number
    timeoutRate: number
    technicalRate: number
    prematureRate: number
    ratingFriendly: number | null
    ratingAngry: number | null
}

export function drawSimulatedSearchProfile(random: () => number): SimulatedSearchProfile {
    const gauss = () => random() + random() + random() + random() - 2
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
    const presentBaseMs = clamp(700 + 220 * gauss(), 420, 1300)
    // one in eight answers slowly and runs into the limit more often
    const slow = random() < 0.125
    const rating = (low: number, high: number) => (random() < 0.15 ? null : Math.round(clamp(low + random() * (high - low), 1, 5)))
    return {
        presentBaseMs: slow ? presentBaseMs + 450 : presentBaseMs,
        presentSlopeMs: clamp(70 + 90 * gauss(), -40, 260),
        absentBaseMs: presentBaseMs + clamp(180 + 160 * gauss(), 0, 500),
        absentSlopeMs: clamp(180 + 160 * gauss(), 0, 520),
        angryShiftMs: 70 * gauss(),
        sdMs: clamp(140 + 60 * random(), 90, 220),
        missRate: 0.02 + 0.06 * random(),
        falseAlarmRate: 0.01 + 0.04 * random(),
        timeoutRate: slow ? 0.05 + 0.08 * random() : 0.01 * random(),
        technicalRate: 0.02 * random(),
        prematureRate: 0.005 * random(),
        ratingFriendly: rating(3.5, 5.4),
        ratingAngry: rating(0.6, 2.6)
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile, recorded as the runner would
export function simulateEmotionalFaceSearchRecords(
    random: () => number,
    profile: SimulatedSearchProfile,
    options: { blockOrder: EfsBlockOrder; presentKey: EfsPresentKey; frameMs?: number; uiLanguage?: string; devicePixelRatio?: number | null }
): EfsRecord[] {
    const frameMs = options.frameMs ?? 1000 / 60
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const plan = buildEmotionalFaceSearchPlan(seed, options.blockOrder)
    const gauss = () => random() + random() + random() + random() - 2
    const simulate = (item: EfsItem, stage: EfsStage, index: number): EfsTrial => {
        const roll = random()
        let end: EfsTrialEnd
        if (roll < profile.technicalRate) {
            end = { kind: "technical", reason: random() < 0.5 ? "hidden" : "width" }
        } else if (roll < profile.technicalRate + profile.prematureRate) {
            end = { kind: "answer", side: random() < 0.5 ? "left" : "right", rtMs: 60 + Math.round(random() * 80), method: "key" }
        } else {
            const mean = (item.present ? profile.presentBaseMs + (item.setSize === 8 ? profile.presentSlopeMs : 0) : profile.absentBaseMs + (item.setSize === 8 ? profile.absentSlopeMs : 0))
                + (item.target === "angry" ? profile.angryShiftMs : 0)
            const rtMs = Math.round(Math.max(260, mean + profile.sdMs * 1.7 * gauss()))
            if (rtMs >= EFS_TIMING.SEARCH_LIMIT_MS || random() < profile.timeoutRate) {
                end = { kind: "timeout" }
            } else {
                const wrong = random() < (item.present ? profile.missRate : profile.falseAlarmRate)
                const response: EfsResponse = item.present !== wrong ? "present" : "absent"
                end = { kind: "answer", side: sideOfResponse(response, options.presentKey), rtMs, method: random() < 0.5 ? "key" : "touch" }
            }
        }
        return buildEmotionalFaceSearchTrialRecord({
            item,
            stage,
            index,
            presentKey: options.presentKey,
            end,
            frameMs,
            fixationMs: 500,
            firstIntervalMs: frameMs,
            drawOk: true,
            earlyPresses: random() < 0.05 ? 1 : 0,
            blurred: false,
            timestampIso: "2026-10-23T00:00:00.000Z"
        })
    }
    const records: EfsRecord[] = []
    plan.practice.forEach((item, index) => records.push(simulate(item, "practice", index)))
    plan.main.forEach((item, index) => records.push(simulate(item, "main", index)))
    records.push({
        kind: "end",
        skipped: false,
        skipPhase: null,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: plan.materialVersion,
        blockOrder: options.blockOrder,
        presentKey: options.presentKey,
        uiLanguage: options.uiLanguage ?? "en",
        devicePixelRatio: options.devicePixelRatio ?? null,
        measurements: EFS_SEGMENTS.map((segment) => ({ segment, frameMs, longIntervals: 0 })),
        ratings: { friendly: profile.ratingFriendly, angry: profile.ratingAngry, order: plan.ratingOrder },
        repeat: false
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run of the
// assigned block order and key (its own speed, an increase from 4 to 8
// faces that is larger without a target, a personal shift for the
// angry-looking target of either sign, a few misses, false alarms,
// timeouts and technical failures; one in eight slow), scored by the task's
// own summary, so medians, differences, cells and codes always agree. The
// seed's frame data, pixel ratio and language are kept; a skipped seed
// stays skipped.
export function reconcileSimulatedEmotionalFaceSearchSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const blockOrder = isBlockOrder(variant.blockOrder) ? variant.blockOrder : isBlockOrder(seed.blockOrder) ? seed.blockOrder : EFS_BLOCK_ORDERS[0]
    const presentKey = isPresentKey(variant.presentKey) ? variant.presentKey : isPresentKey(seed.presentKey) ? seed.presentKey : EFS_PRESENT_KEYS[0]
    if (seed.skipped === true) return { ...seed, blockOrder, presentKey, repeat: false, qualityExclude: false }
    const frameMs = efsParsePipe(seed.frameMs, EFS_SEGMENTS.length).find((value): value is number => typeof value === "number" && value > 0) ?? 1000 / 60
    const records = simulateEmotionalFaceSearchRecords(random, drawSimulatedSearchProfile(random), {
        blockOrder,
        presentKey,
        frameMs,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computeEmotionalFaceSearchSummary(records) as unknown as Record<string, unknown>
}
