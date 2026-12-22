// The pure logic of "What Changes?" (change_blindness, v0.20.8): the plan of
// a run (the scene set from the server, the seeded order of the twelve main
// pictures, the fixed practice), the timed steps of a picture (the switching
// rule of runFrameSequence, re-implemented here for the flicker-limit test),
// the per-picture tokens, the scoring (censored medians, cells, effects,
// counts), the quality rule and its reasons, the summary within the
// platform's limits, the panel's per-scene class values and the simulation
// reconciler. No React, no DOM: the runner, the presenter, the panel and the
// tests share it.
import { CHB_SCENES, chooseSceneWidth, type ChbInterest, type ChbSceneId } from "./changeBlindnessArt"
import { FRAME_MS_RANGE, framesForDuration, isFrameDue } from "./frameTiming"
import {
    CHB_GENERATOR_VERSION,
    CHB_MATERIAL_VERSION,
    CHB_SCENE,
    CHB_SCENE_SETS,
    CHB_STRUCTURE,
    CHB_THRESHOLDS,
    CHB_TIMING
} from "./taskMetadata"
import { arrangeSequence, isSeed, seededRandom } from "./taskSequence"
import { numberTag } from "../locale"

// --- the plan ---------------------------------------------------------------------------------

export type ChbSceneSet = (typeof CHB_SCENE_SETS)[number]
// f = with the blank (flicker), d = without it (direct alternation)
export type ChbCondition = "f" | "d"
export type ChbSegment = "practice" | "main"

export interface ChbPlannedTrial {
    scene: ChbSceneId
    condition: ChbCondition
    interest: ChbInterest
}

export interface ChbPlan {
    seed: number
    generatorVersion: string
    sceneSet: ChbSceneSet
    practice: ChbPlannedTrial[]
    main: ChbPlannedTrial[]
}

export function isChbSceneSet(value: unknown): value is ChbSceneSet {
    return typeof value === "string" && (CHB_SCENE_SETS as readonly string[]).includes(value)
}

// /try (and pages without a server assignment): drawn at random
export function drawChbSceneSet(random: () => number = Math.random): ChbSceneSet {
    return random() < 0.5 ? "A" : "B"
}

// the set of six scenes shown with the blank: A = scenes 1-6 (a-f), B = 7-12 (g-l)
export function chbFlickerSet(sceneSet: ChbSceneSet): 1 | 2 {
    return sceneSet === "A" ? 1 : 2
}

const MAIN_IDS: readonly ChbSceneId[] = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]

// The plan from one seed and the scene set: the twelve main pictures in a
// random order with at most 2 equal conditions and at most 2 equal kinds of
// change in a row; the practice is fixed (p without, q with the blank). The
// same seed and set give the same order.
export function buildChbPlan(seed: number, sceneSet: ChbSceneSet): ChbPlan {
    const flicker = chbFlickerSet(sceneSet)
    const items: ChbPlannedTrial[] = MAIN_IDS.map((scene) => ({
        scene,
        condition: CHB_SCENES[scene].set === flicker ? "f" : "d",
        interest: CHB_SCENES[scene].interest
    }))
    const main = arrangeSequence(items, {
        runs: [
            { value: (item) => item.condition, maxRun: CHB_STRUCTURE.MAX_RUN_CONDITION },
            { value: (item) => item.interest, maxRun: CHB_STRUCTURE.MAX_RUN_INTEREST }
        ]
    }, seededRandom(seed))
    return {
        seed,
        generatorVersion: CHB_GENERATOR_VERSION,
        sceneSet,
        practice: [
            { scene: "p", condition: "d", interest: "central" },
            { scene: "q", condition: "f", interest: "central" }
        ],
        main
    }
}

// --- the steps of a picture -----------------------------------------------------------------------

// A = the whole scene, B = version A' (the change object missing; not the scene set), blank = the grey
export type ChbVersionShown = "A" | "B" | "blank"

export interface ChbStep {
    id: string
    // absent only on the open last step ("end")
    durationMs?: number
    version: ChbVersionShown
    // "pre": before the first picture; "image" / "blank" / "direct": the search; "end": the safety net
    kind: "pre" | "image" | "blank" | "direct" | "end"
}

// The steps of one picture: "pre" (600 ms grey), then with the blank i0 (A,
// 300 ms), g0 (grey, 100 ms), i1 (A', 300 ms), g1 ...; without it i0 (A,
// 400 ms), i1 (A', 400 ms) ...; picture steps are planned while their
// nominal start lies below 34 s after i0, then the open grey step "end".
// Every step has its own id (the sequence log is keyed by id).
// The lecturer panel's demonstration uses the same steps without "pre",
// planned over its 60 s (options).
export function chbPictureSteps(condition: ChbCondition, options: { pre?: boolean; planMs?: number } = {}): ChbStep[] {
    const planMs = options.planMs ?? CHB_TIMING.STEP_PLAN_MS
    const steps: ChbStep[] = options.pre === false ? [] : [{ id: "pre", durationMs: CHB_TIMING.PRE_MS, version: "blank", kind: "pre" }]
    const cycle = condition === "f" ? CHB_TIMING.IMAGE_MS + CHB_TIMING.BLANK_MS : CHB_TIMING.DIRECT_MS
    for (let index = 0; index * cycle < planMs; index++) {
        const version: ChbVersionShown = index % 2 === 0 ? "A" : "B"
        if (condition === "f") {
            steps.push({ id: `i${index}`, durationMs: CHB_TIMING.IMAGE_MS, version, kind: "image" })
            if (index * cycle + CHB_TIMING.IMAGE_MS < planMs) steps.push({ id: `g${index}`, durationMs: CHB_TIMING.BLANK_MS, version: "blank", kind: "blank" })
        } else {
            steps.push({ id: `i${index}`, durationMs: CHB_TIMING.DIRECT_MS, version, kind: "direct" })
        }
    }
    steps.push({ id: "end", version: "blank", kind: "end" })
    return steps
}

// The picture width for a box and the height left for the stage under the
// sticky header: the largest ladder width whose stage (picture + 136 px)
// fits; null below a 320 px box or a 376 px stage (StageFitNotice)
export function chbChooseWidth(boxWidth: number, availableStageHeight: number): number | null {
    return chooseSceneWidth(boxWidth, availableStageHeight - CHB_SCENE.STAGE_EXTRA_PX)
}

// the planned duration of the first version (the first change comes then)
export function chbFirstVersionMs(condition: ChbCondition): number {
    return condition === "f" ? CHB_TIMING.IMAGE_MS : CHB_TIMING.DIRECT_MS
}

// a plausible measured frame (2-100 ms), else null
export function chbUsableFrameMs(frameMs: number | null | undefined): number | null {
    return typeof frameMs === "number" && Number.isFinite(frameMs) && frameMs >= FRAME_MS_RANGE.min && frameMs <= FRAME_MS_RANGE.max ? frameMs : null
}

// The switching tolerance: the measured frame, capped at 1000/24 ms; without
// a usable measurement 1000/60. A step then ends at the earliest after its
// duration minus half the tolerance, so picture + blank last at least
// 400 - 41.67 = 358.3 ms at any real frame rate (at most 2.8 blanks per second).
export function chbTolerance(frameMs: number | null | undefined): number {
    const usable = chbUsableFrameMs(frameMs)
    return Math.min(usable ?? 1000 / 60, CHB_TIMING.MAX_TOLERANCE_FRAME_MS)
}

// the frames each step is planned for at a measured frame (the log only): "image,blank,direct"
export function chbPlannedFrames(frameMs: number | null | undefined): string {
    const frame = chbUsableFrameMs(frameMs) ?? 1000 / 60
    return [CHB_TIMING.IMAGE_MS, CHB_TIMING.BLANK_MS, CHB_TIMING.DIRECT_MS].map((duration) => framesForDuration(duration, frame)).join(",")
}

// A pure replay of runFrameSequence's rule for timed steps (useFrameTiming.ts):
// the first frame enters step 0; at every later frame a step is due when
// isFrameDue(onset, now, tolerance, duration) holds, and then (at most one
// step per frame) the next step is entered in that frame. Returns the onset
// of every step entered, in order. The flicker-limit test feeds it frame
// times of any rate, with changes and stalls.
export function chbReplaySwitching(steps: readonly Pick<ChbStep, "id" | "durationMs">[], frameTimes: readonly number[], tolerance: number): Array<{ id: string; onset: number }> {
    const onsets: Array<{ id: string; onset: number }> = []
    let index = -1
    let onset = 0
    for (const now of frameTimes) {
        if (index < 0) {
            index = 0
            onset = now
            onsets.push({ id: steps[0].id, onset: now })
            continue
        }
        const step = steps[index]
        if (typeof step.durationMs !== "number") break
        if (isFrameDue(onset, now, tolerance, step.durationMs) && index + 1 < steps.length) {
            index += 1
            onset = now
            onsets.push({ id: steps[index].id, onset: now })
        }
    }
    return onsets
}

// the smallest spacing of two consecutive blank onsets (g0, g1, ...), or null with fewer than two
export function chbMinBlankGap(onsets: ReadonlyArray<{ id: string; onset: number }>): number | null {
    const blanks = onsets.filter((entry) => /^g\d+$/.test(entry.id)).map((entry) => entry.onset)
    let smallest: number | null = null
    for (let index = 1; index < blanks.length; index++) {
        const gap = blanks[index] - blanks[index - 1]
        if (smallest === null || gap < smallest) smallest = gap
    }
    return smallest
}

// The measured durations of a search's steps from their onsets (the next
// onset minus this one): pictures with the blank, blanks, pictures without
// the blank; the step on screen at the end of the search is not finished
export function chbStepDurations(onsets: ReadonlyArray<{ id: string; onset: number }>, condition: ChbCondition): { image: number[]; blank: number[]; direct: number[] } {
    const result = { image: [] as number[], blank: [] as number[], direct: [] as number[] }
    for (let index = 0; index + 1 < onsets.length; index++) {
        const { id, onset } = onsets[index]
        const duration = onsets[index + 1].onset - onset
        if (/^g\d+$/.test(id)) result.blank.push(duration)
        else if (/^i\d+$/.test(id)) (condition === "f" ? result.image : result.direct).push(duration)
    }
    return result
}

// the changes shown so far: the onsets of i1, i2, ... (each one is a change)
export function chbChangesShown(onsets: ReadonlyArray<{ id: string; onset: number }>, until: number = Number.POSITIVE_INFINITY): number {
    return onsets.filter((entry) => /^i\d+$/.test(entry.id) && entry.id !== "i0" && entry.onset <= until).length
}

// the stalls (frame intervals above 1.5 x the measured frame) and the longest interval of a search
export function chbFrameStats(intervals: readonly number[], frameMs: number | null | undefined): { stalls: number; longest: number | null } {
    const frame = chbUsableFrameMs(frameMs) ?? 1000 / 60
    let stalls = 0
    let longest: number | null = null
    for (const interval of intervals) {
        if (!Number.isFinite(interval)) continue
        if (interval > CHB_THRESHOLDS.STALL_FACTOR * frame) stalls += 1
        if (longest === null || interval > longest) longest = interval
    }
    return { stalls, longest }
}

// --- the location answer ---------------------------------------------------------------------------

// the grid: field = 4 * row + column; arrow keys move without wrapping
export function chbMoveField(field: number, key: string): number {
    const columns = CHB_STRUCTURE.GRID_COLUMNS
    const rows = CHB_STRUCTURE.GRID_ROWS
    const column = field % columns
    const row = Math.floor(field / columns)
    if (key === "ArrowRight" && column < columns - 1) return field + 1
    if (key === "ArrowLeft" && column > 0) return field - 1
    if (key === "ArrowDown" && row < rows - 1) return field + columns
    if (key === "ArrowUp" && row > 0) return field - columns
    return field
}

// the field's accessible name (English; the German comes from the runtime copy)
export function chbFieldLabel(field: number): string {
    return `Row ${Math.floor(field / CHB_STRUCTURE.GRID_COLUMNS) + 1}, column ${(field % CHB_STRUCTURE.GRID_COLUMNS) + 1}`
}

// --- tokens and records ------------------------------------------------------------------------------

// g found (right box), w wrong box, n not found within 30 s; technical: h page
// hidden, b window blur, z window / zoom / orientation / picture changed, v
// picture scrolled out of view, e "End task" during the search
export type ChbOutcome = "g" | "w" | "n" | "h" | "b" | "z" | "v" | "e"
export type ChbTechnical = "h" | "b" | "z" | "v" | "e"
export type ChbInput = "key" | "touch" | "mouse" | "pen" | "assistive"
export const CHB_TECHNICAL: readonly ChbTechnical[] = ["h", "b", "z", "v", "e"]
export const CHB_INPUTS: readonly ChbInput[] = ["key", "touch", "mouse", "pen", "assistive"]
export const CHB_INPUT_CODES: Readonly<Record<ChbInput, string>> = { key: "k", touch: "t", mouse: "m", pen: "p", assistive: "x" }
const INPUT_OF_CODE: Readonly<Record<string, ChbInput>> = { k: "key", t: "touch", m: "mouse", p: "pen", x: "assistive" }

export function isChbValid(outcome: ChbOutcome): boolean {
    return outcome === "g" || outcome === "w" || outcome === "n"
}

export interface ChbTrialRecord {
    kind: "trial"
    segment: ChbSegment
    // 0-based within the segment (a repeated practice picture keeps its index)
    index: number
    scene: ChbSceneId
    condition: ChbCondition
    outcome: ChbOutcome
    // the input of "Found it", null without a press
    input: ChbInput | null
    // the chosen box (0-11), null without a location answer
    chosen: number | null
    // the search time from the first picture (whole ms; g and w only)
    searchMs: number | null
    // the changes shown up to the press, the time limit or the end of the search
    changes: number
    // the time from the grid to the confirmation without dialog time (whole ms), null without one
    locateMs: number | null
    // presses before the first change and taps on the picture during the search
    earlyPresses: number
    sceneTaps: number
    // the measured step durations of the search
    durations: { image: number[]; blank: number[]; direct: number[] }
    minBlankGapMs: number | null
    stalls: number
    longestFrameMs: number | null
}

export type ChbAbortPhase = "practice" | "practiceEnd" | "main" | "paused"

export interface ChbMeasurement {
    segment: ChbSegment
    frameMs: number | null
}

export interface ChbEndRecord {
    kind: "end"
    skipped: boolean
    endedEarly: boolean
    abortPhase: ChbAbortPhase | null
    repeat: boolean
    seed: number | null
    generatorVersion: string
    materialVersion: string
    sceneSet: ChbSceneSet
    uiLanguage: string
    durationSec: number | null
    sceneWidth: number | null
    devicePixelRatio: number | null
    viewport: string
    reducedMotion: boolean
    measurements: ChbMeasurement[]
}

export type ChbRecord = ChbTrialRecord | ChbEndRecord

export function isChbEndRecord(record: ChbRecord): record is ChbEndRecord {
    return record.kind === "end"
}

const FIELD_CODES = "0123456789ab"

export function chbFieldCode(field: number | null): string {
    return field === null || !Number.isInteger(field) || field < 0 || field > 11 ? "-" : FIELD_CODES[field]
}

// One token per picture: <s><k><o><m><c>.<t>.<w>.<l> (scene, condition,
// outcome, input of "Found it", chosen box; search time, changes shown,
// location time; x for a missing time)
export function encodeChbToken(record: Pick<ChbTrialRecord, "scene" | "condition" | "outcome" | "input" | "chosen" | "searchMs" | "changes" | "locateMs">): string {
    const input = record.input ? CHB_INPUT_CODES[record.input] : "-"
    const search = record.searchMs === null || !(record.outcome === "g" || record.outcome === "w") ? "x" : String(Math.max(0, Math.round(record.searchMs)))
    const changes = Math.max(0, Math.min(99, Math.round(record.changes)))
    const locate = record.locateMs === null ? "x" : String(Math.max(0, Math.min(99999, Math.round(record.locateMs))))
    return `${record.scene}${record.condition}${record.outcome}${input}${chbFieldCode(record.chosen)}.${search}.${changes}.${locate}`
}

export interface ChbToken {
    scene: ChbSceneId
    condition: ChbCondition
    outcome: ChbOutcome
    input: ChbInput | null
    chosen: number | null
    searchMs: number | null
    changes: number
    locateMs: number | null
}

const TOKEN_PATTERN = /^([a-lpq])([fd])([gwnhbzve])([ktmpx-])([0-9ab-])\.(\d+|x)\.(\d{1,2})\.(\d{1,5}|x)$/

export function decodeChbToken(token: string): ChbToken | null {
    const match = TOKEN_PATTERN.exec(token)
    if (!match) return null
    return {
        scene: match[1] as ChbSceneId,
        condition: match[2] as ChbCondition,
        outcome: match[3] as ChbOutcome,
        input: match[4] === "-" ? null : INPUT_OF_CODE[match[4]],
        chosen: match[5] === "-" ? null : FIELD_CODES.indexOf(match[5]),
        searchMs: match[6] === "x" ? null : Number(match[6]),
        changes: Number(match[7]),
        locateMs: match[8] === "x" ? null : Number(match[8])
    }
}

export function decodeChbTokens(value: unknown): ChbToken[] {
    if (typeof value !== "string" || value === "") return []
    return value.split(";").map(decodeChbToken).filter((token): token is ChbToken => token !== null)
}

// --- scoring ------------------------------------------------------------------------------------------

// the search value of a valid picture: g its time, w and n the 30-s limit; technical none
export function chbSearchValue(token: Pick<ChbToken, "outcome" | "searchMs">): number | null {
    if (token.outcome === "g") return token.searchMs
    if (token.outcome === "w" || token.outcome === "n") return CHB_TIMING.LIMIT_MS
    return null
}

// the median of whole ms (the mean of the middle two rounded)
export function chbMedian(values: readonly number[]): number | null {
    const finite = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    return finite.length % 2 === 1 ? finite[middle] : (finite[middle - 1] + finite[middle]) / 2
}

const roundOrNull = (value: number | null, decimals = 0) => (value === null ? null : Number(value.toFixed(decimals)))

export interface ChbCounts {
    g: number
    w: number
    n: number
    t: number
}

export function chbCountsOf(tokens: readonly Pick<ChbToken, "outcome">[]): ChbCounts {
    const counts = { g: 0, w: 0, n: 0, t: 0 }
    for (const token of tokens) {
        if (token.outcome === "g") counts.g += 1
        else if (token.outcome === "w") counts.w += 1
        else if (token.outcome === "n") counts.n += 1
        else counts.t += 1
    }
    return counts
}

export function chbCountsText(counts: ChbCounts): string {
    return `${counts.g}|${counts.w}|${counts.n}|${counts.t}`
}

// "g|w|n|t" back to numbers (null for a missing or malformed field)
export function chbParseCounts(value: unknown): ChbCounts | null {
    if (typeof value !== "string") return null
    const parts = value.split("|").map(Number)
    if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0)) return null
    return { g: parts[0], w: parts[1], n: parts[2], t: parts[3] }
}

export function chbValidOf(counts: ChbCounts | null): number {
    return counts ? counts.g + counts.w + counts.n : 0
}

// "a|b|c|..." numbers (x for none)
export function chbParsePipe(value: unknown, count: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length: count }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "x" || part === "-" || part.trim() === "") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// the reason a run has no headline value (the first that applies), null when it has one
export type ChbReason = "repeat" | "skipped" | "endedEarly" | "tooFewValid" | "fewFoundDirect"

export function chbReasonOf(summary: Record<string, unknown>): ChbReason | null {
    if (summary.repeat === true) return "repeat"
    if (summary.skipped === true) return "skipped"
    if (summary.endedEarly === true) return "endedEarly"
    const flicker = chbParseCounts(summary.countsFlicker)
    const direct = chbParseCounts(summary.countsDirect)
    if (chbValidOf(flicker) < CHB_THRESHOLDS.MIN_VALID_PER_CONDITION || chbValidOf(direct) < CHB_THRESHOLDS.MIN_VALID_PER_CONDITION) return "tooFewValid"
    if ((direct?.g ?? 0) < CHB_THRESHOLDS.MIN_FOUND_DIRECT) return "fewFoundDirect"
    return null
}

export interface ChangeBlindnessSummary {
    // the main values (whole ms; null when not determinable: never 0)
    medianFlickerMs: number | null
    medianDirectMs: number | null
    blankEffectMs: number | null
    blankEffectNoWrongMs: number | null
    medFlickerCentralMs: number | null
    medFlickerMarginalMs: number | null
    medDirectCentralMs: number | null
    medDirectMarginalMs: number | null
    interestEffectMs: number | null
    // "g|w|n|t" per condition (found, wrong box, not found, technical; 6 together)
    countsFlicker: string
    countsDirect: string
    foundPctFlicker: number | null
    foundPctDirect: number | null
    wrongPct: number | null
    // "h|b|z|v|e" over the main pictures
    technicalByCause: string
    earlyPresses: number
    sceneTaps: number
    // the main part's "Found it" presses "key|touch|mouse|pen|assistive"
    inputMethods: string
    medianLocateMs: number | null
    // "practice|main": the median frame of each section's last measurement (2 decimals; x unusable, - not run)
    frameMs: string
    // "image,blank,direct" of the main part's last measurement (the log only; - not run)
    plannedFrames: string
    // "image|blank|direct": the median measured step durations over the main pictures (1 decimal, x none)
    measuredMs: string
    minBlankGapMs: number | null
    stallCount: number
    longestFrameMs: number | null
    sceneWidth: number | null
    devicePixelRatio: number | null
    viewport: string
    trialsMain: string
    trialsPractice: string
    sceneSet: ChbSceneSet
    seed: number | null
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    durationSec: number | null
    complete: boolean
    skipped: boolean
    endedEarly: boolean
    abortPhase: ChbAbortPhase | null
    repeat: boolean
    qualityExclude: boolean
    mainTrials: number
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

// the summary's 46 keys in their order (the CSV, the tests)
export const CHB_SUMMARY_KEYS: ReadonlyArray<keyof ChangeBlindnessSummary> = [
    "medianFlickerMs", "medianDirectMs", "blankEffectMs", "blankEffectNoWrongMs",
    "medFlickerCentralMs", "medFlickerMarginalMs", "medDirectCentralMs", "medDirectMarginalMs", "interestEffectMs",
    "countsFlicker", "countsDirect", "foundPctFlicker", "foundPctDirect", "wrongPct", "technicalByCause",
    "earlyPresses", "sceneTaps", "inputMethods", "medianLocateMs",
    "frameMs", "plannedFrames", "measuredMs", "minBlankGapMs", "stallCount", "longestFrameMs",
    "sceneWidth", "devicePixelRatio", "viewport",
    "trialsMain", "trialsPractice",
    "sceneSet", "seed", "generatorVersion", "materialVersion", "uiLanguage", "durationSec",
    "complete", "skipped", "endedEarly", "abortPhase", "repeat", "qualityExclude", "mainTrials", "suspectCount", "timeoutRate"
]

function tokenOf(record: ChbTrialRecord): ChbToken {
    return { scene: record.scene, condition: record.condition, outcome: record.outcome, input: record.input, chosen: record.chosen, searchMs: record.searchMs, changes: record.changes, locateMs: record.locateMs }
}

// the medians of one condition: all valid pictures, and the cells by kind
function conditionValues(tokens: readonly ChbToken[], condition: ChbCondition) {
    const own = tokens.filter((token) => token.condition === condition && isChbValid(token.outcome))
    const values = (list: readonly ChbToken[]) => list.map(chbSearchValue).filter((value): value is number => value !== null)
    const ofKind = (interest: ChbInterest) => own.filter((token) => CHB_SCENES[token.scene].interest === interest)
    const cell = (interest: ChbInterest) => {
        const list = ofKind(interest)
        return list.length >= CHB_THRESHOLDS.MIN_VALID_PER_CELL ? chbMedian(values(list)) : null
    }
    const noWrong = own.filter((token) => token.outcome !== "w")
    return {
        valid: own.length,
        median: own.length >= CHB_THRESHOLDS.MIN_VALID_PER_CONDITION ? chbMedian(values(own)) : null,
        noWrongMedian: noWrong.length >= CHB_THRESHOLDS.MIN_NO_WRONG_PER_CONDITION ? chbMedian(values(noWrong)) : null,
        central: cell("central"),
        marginal: cell("marginal")
    }
}

const NO_END: ChbEndRecord = {
    kind: "end",
    skipped: false,
    endedEarly: false,
    abortPhase: null,
    repeat: false,
    seed: null,
    generatorVersion: CHB_GENERATOR_VERSION,
    materialVersion: CHB_MATERIAL_VERSION,
    sceneSet: "A",
    uiLanguage: "en",
    durationSec: null,
    sceneWidth: null,
    devicePixelRatio: null,
    viewport: "",
    reducedMotion: false,
    measurements: []
}

function frameText(frameMs: number | null | undefined): string {
    const usable = chbUsableFrameMs(frameMs)
    return usable === null ? "x" : usable.toFixed(2)
}

export function computeChangeBlindnessSummary(records: readonly ChbRecord[]): ChangeBlindnessSummary {
    const end = [...records].reverse().find(isChbEndRecord) ?? NO_END
    const trials = records.filter((record): record is ChbTrialRecord => !isChbEndRecord(record))
    const main = trials.filter((record) => record.segment === "main")
    const practice = trials.filter((record) => record.segment === "practice")
    const tokens = main.map(tokenOf)
    const flicker = conditionValues(tokens, "f")
    const direct = conditionValues(tokens, "d")
    const countsFlicker = chbCountsOf(tokens.filter((token) => token.condition === "f"))
    const countsDirect = chbCountsOf(tokens.filter((token) => token.condition === "d"))
    const valid = tokens.filter((token) => isChbValid(token.outcome))
    // the personal values need the 4 + 4 + 4 rule; a repeat keeps them for its
    // own result ("Your values are shown here") and leaves the class values
    // through qualityExclude (changeBlindnessQualifies, distribution.getValue)
    const evaluable = !end.skipped && !end.endedEarly
        && flicker.valid >= CHB_THRESHOLDS.MIN_VALID_PER_CONDITION
        && direct.valid >= CHB_THRESHOLDS.MIN_VALID_PER_CONDITION
        && countsDirect.g >= CHB_THRESHOLDS.MIN_FOUND_DIRECT
    const difference = (a: number | null, b: number | null) => (evaluable && a !== null && b !== null ? Math.round(a - b) : null)
    const percent = (part: number, whole: number) => (whole > 0 ? Math.round((100 * part) / whole) : null)
    const technical = CHB_TECHNICAL.map((cause) => tokens.filter((token) => token.outcome === cause).length).join("|")
    const inputs = CHB_INPUTS.map((input) => main.filter((record) => record.input === input).length).join("|")
    const locate = main.map((record) => record.locateMs).filter((value): value is number => value !== null)
    const lastOf = (segment: ChbSegment) => [...end.measurements].reverse().find((measurement) => measurement.segment === segment)
    const lastPractice = lastOf("practice")
    const lastMain = lastOf("main")
    const collect = (pick: (record: ChbTrialRecord) => number[]) => main.flatMap(pick)
    const medianText = (values: number[]) => {
        const median = chbMedian(values)
        return median === null ? "x" : median.toFixed(1)
    }
    const gaps = main.filter((record) => record.condition === "f").map((record) => record.minBlankGapMs).filter((value): value is number => value !== null)
    const longest = main.map((record) => record.longestFrameMs).filter((value): value is number => value !== null)
    const complete = !end.skipped && !end.endedEarly && main.length === CHB_STRUCTURE.MAIN_TRIALS
    return {
        medianFlickerMs: roundOrNull(flicker.median),
        medianDirectMs: roundOrNull(direct.median),
        blankEffectMs: difference(flicker.median, direct.median),
        blankEffectNoWrongMs: difference(flicker.noWrongMedian, direct.noWrongMedian),
        medFlickerCentralMs: roundOrNull(flicker.central),
        medFlickerMarginalMs: roundOrNull(flicker.marginal),
        medDirectCentralMs: roundOrNull(direct.central),
        medDirectMarginalMs: roundOrNull(direct.marginal),
        interestEffectMs: difference(flicker.marginal, flicker.central),
        countsFlicker: chbCountsText(countsFlicker),
        countsDirect: chbCountsText(countsDirect),
        foundPctFlicker: percent(countsFlicker.g, chbValidOf(countsFlicker)),
        foundPctDirect: percent(countsDirect.g, chbValidOf(countsDirect)),
        wrongPct: percent(valid.filter((token) => token.outcome === "w").length, valid.length),
        technicalByCause: technical,
        earlyPresses: main.reduce((sum, record) => sum + record.earlyPresses, 0),
        sceneTaps: main.reduce((sum, record) => sum + record.sceneTaps, 0),
        inputMethods: inputs,
        medianLocateMs: roundOrNull(chbMedian(locate)),
        frameMs: `${lastPractice ? frameText(lastPractice.frameMs) : "-"}|${lastMain ? frameText(lastMain.frameMs) : "-"}`,
        plannedFrames: lastMain ? chbPlannedFrames(lastMain.frameMs) : "-",
        measuredMs: [medianText(collect((record) => record.durations.image)), medianText(collect((record) => record.durations.blank)), medianText(collect((record) => record.durations.direct))].join("|"),
        minBlankGapMs: gaps.length > 0 ? Number(Math.min(...gaps).toFixed(1)) : null,
        stallCount: main.reduce((sum, record) => sum + record.stalls, 0),
        longestFrameMs: longest.length > 0 ? Number(Math.max(...longest).toFixed(1)) : null,
        sceneWidth: end.sceneWidth,
        devicePixelRatio: end.devicePixelRatio,
        viewport: end.viewport,
        // the device's reduced-motion setting stays in the run's own record
        // and is not reported (privacy audit 2026-11, the owner's decision)
        trialsMain: tokens.map(encodeChbToken).join(";"),
        trialsPractice: practice.map((record) => encodeChbToken(tokenOf(record))).join(";"),
        sceneSet: end.sceneSet,
        seed: isSeed(end.seed) ? end.seed : null,
        generatorVersion: end.generatorVersion,
        materialVersion: end.materialVersion,
        uiLanguage: end.uiLanguage === "de" ? "de" : "en",
        durationSec: end.durationSec,
        complete,
        skipped: end.skipped,
        endedEarly: end.endedEarly,
        abortPhase: end.endedEarly ? end.abortPhase : null,
        repeat: end.repeat,
        qualityExclude: end.repeat || end.skipped || end.endedEarly,
        mainTrials: main.length,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- numbers in texts ----------------------------------------------------------------------------------

// seconds with one decimal in the page's language (the sign apart; "−" a real minus)
export function chbSecondsParts(ms: number, locale: string): { sign: -1 | 0 | 1; text: string } {
    const seconds = Number((ms / 1000).toFixed(1))
    const sign = seconds > 0 ? 1 : seconds < 0 ? -1 : 0
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(seconds))
    return { sign, text }
}

export function formatChbSeconds(ms: number, locale: string, signed = false): string {
    const { sign, text } = chbSecondsParts(ms, locale)
    if (!signed || sign === 0) return text
    return `${sign > 0 ? "+" : "−"}${text}`
}

// --- the panel's class values per scene ------------------------------------------------------------------

export interface ChbPanelScene {
    id: ChbSceneId
    // with the blank: valid pictures, the median search value (whole ms), found (%)
    fn: number
    fm: number | null
    ff: number | null
    // without the blank: the same
    dn: number
    dm: number | null
    df: number | null
}

export interface ChbPanelData {
    scenes: ChbPanelScene[]
}

// over the counted runs: per scene and condition the valid pictures, their
// median search value (w and n count as 30 s) and the share found
export function chbPanelData(counted: ReadonlyArray<Record<string, unknown>>): ChbPanelData {
    const byScene = new Map<ChbSceneId, { f: ChbToken[]; d: ChbToken[] }>(MAIN_IDS.map((id) => [id, { f: [], d: [] }]))
    for (const summary of counted) {
        for (const token of decodeChbTokens(summary.trialsMain)) {
            const entry = byScene.get(token.scene)
            if (entry && isChbValid(token.outcome)) entry[token.condition].push(token)
        }
    }
    const values = (list: readonly ChbToken[]) => {
        const median = chbMedian(list.map(chbSearchValue).filter((value): value is number => value !== null))
        return { n: list.length, m: median === null ? null : Math.round(median), p: list.length > 0 ? Math.round((100 * list.filter((token) => token.outcome === "g").length) / list.length) : null }
    }
    return {
        scenes: MAIN_IDS.map((id) => {
            const entry = byScene.get(id) ?? { f: [], d: [] }
            const flicker = values(entry.f)
            const direct = values(entry.d)
            return { id, fn: flicker.n, fm: flicker.m, ff: flicker.p, dn: direct.n, dm: direct.m, df: direct.p }
        })
    }
}

// the panel's data read back defensively (absent before the first run)
export function readChbPanelData(data: unknown): ChbPanelData | null {
    if (!data || typeof data !== "object") return null
    const scenes = (data as { scenes?: unknown }).scenes
    if (!Array.isArray(scenes)) return null
    const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null)
    const read = scenes.filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === "object" && typeof (entry as { id?: unknown }).id === "string" && (MAIN_IDS as readonly string[]).includes((entry as { id: string }).id))
    return {
        scenes: read.map((entry) => ({
            id: entry.id as ChbSceneId,
            fn: number(entry.fn) ?? 0,
            fm: number(entry.fm),
            ff: number(entry.ff),
            dn: number(entry.dn) ?? 0,
            dm: number(entry.dm),
            df: number(entry.df)
        }))
    }
}

// --- the presenter's helpers -------------------------------------------------------------------------------

// seconds of a summary's ms field (null without a value)
export function chbSecondsOf(summary: Record<string, unknown>, key: string): number | null {
    const value = summary[key]
    return typeof value === "number" && Number.isFinite(value) ? Number((value / 1000).toFixed(3)) : null
}

// all four cell medians set (the companion figure's people)
export function chbHasAllCells(summary: Record<string, unknown>): boolean {
    return ["medFlickerCentralMs", "medFlickerMarginalMs", "medDirectCentralMs", "medDirectMarginalMs"].every((key) => typeof summary[key] === "number" && Number.isFinite(summary[key] as number))
}

// the technical pictures of a run (the sum of technicalByCause)
export function chbTechnicalCount(summary: Record<string, unknown>): number | null {
    const parts = chbParsePipe(summary.technicalByCause, 5)
    if (parts.every((part) => part === null)) return null
    return parts.reduce<number>((sum, part) => sum + (part ?? 0), 0)
}

// the frame rate of a run's main part (Hz), from its last measurement
export function chbMainHz(summary: Record<string, unknown>): number | null {
    const frame = chbParsePipe(summary.frameMs, 2)[1]
    return frame !== null && frame >= FRAME_MS_RANGE.min && frame <= FRAME_MS_RANGE.max ? 1000 / frame : null
}

// --- the simulation ("Simulate class") ----------------------------------------------------------------------

// Own planning values, no literature values (spec, "Was eine Klasse zeigen
// kann"): per person a median without the blank around 1-2 s and with it
// around 4-12 s, scene and picture noise (log-normal), central changes
// somewhat faster, a wrong box in about 5 % of the flicker searches, a
// rare technical picture; the time limit censors at 30 s
function lognormal(random: () => number, median: number, sigma: number): number {
    const u = Math.max(1e-9, random())
    const v = Math.max(1e-9, random())
    const normal = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
    return median * Math.exp(sigma * normal)
}

export function simulateChangeBlindnessRecords(random: () => number, options: { sceneSet?: ChbSceneSet; uiLanguage?: string; frameMs?: number; devicePixelRatio?: number | null; sceneWidth?: number | null } = {}): ChbRecord[] {
    const sceneSet = options.sceneSet ?? drawChbSceneSet(random)
    const seed = 1 + Math.floor(random() * 2147483646)
    const plan = buildChbPlan(seed, sceneSet)
    const frameMs = options.frameMs ?? 1000 / 60
    const directMedian = 1000 + random() * 1000
    const flickerMedian = 4000 + random() * 8000
    const records: ChbRecord[] = []
    const picture = (planned: ChbPlannedTrial, segment: ChbSegment, index: number) => {
        const technical = random() < 0.01
        const interestFactor = planned.interest === "central" ? 0.8 : 1.25
        const time = planned.condition === "f" ? lognormal(random, flickerMedian * interestFactor, 0.7) : lognormal(random, directMedian, 0.35)
        const wrong = random() < (planned.condition === "f" ? 0.05 : 0.01)
        const found = time < CHB_TIMING.LIMIT_MS
        const outcome: ChbOutcome = technical ? "h" : !found ? "n" : wrong ? "w" : "g"
        const field = CHB_SCENES[planned.scene].changeField
        const searchMs = outcome === "g" || outcome === "w" ? Math.round(Math.max(CHB_TIMING.IMAGE_MS + 150, time)) : null
        const searched = searchMs ?? (outcome === "n" ? CHB_TIMING.LIMIT_MS : 2000)
        const cycle = planned.condition === "f" ? CHB_TIMING.IMAGE_MS + CHB_TIMING.BLANK_MS : CHB_TIMING.DIRECT_MS
        const changes = Math.min(99, Math.floor(searched / cycle))
        records.push({
            kind: "trial",
            segment,
            index,
            scene: planned.scene,
            condition: planned.condition,
            outcome,
            input: outcome === "g" || outcome === "w" ? (random() < 0.6 ? "touch" : "key") : null,
            chosen: outcome === "g" ? field : outcome === "w" ? (field + 1 + Math.floor(random() * 11)) % 12 : null,
            searchMs,
            changes,
            locateMs: outcome === "g" || outcome === "w" ? Math.round(1500 + random() * 2500) : null,
            earlyPresses: 0,
            sceneTaps: random() < 0.05 ? 1 : 0,
            durations: planned.condition === "f"
                ? { image: [CHB_TIMING.IMAGE_MS], blank: [CHB_TIMING.BLANK_MS], direct: [] }
                : { image: [], blank: [], direct: [CHB_TIMING.DIRECT_MS] },
            minBlankGapMs: planned.condition === "f" && changes >= 2 ? Number((CHB_TIMING.IMAGE_MS + CHB_TIMING.BLANK_MS).toFixed(1)) : null,
            stalls: 0,
            longestFrameMs: Number(frameMs.toFixed(1))
        })
    }
    plan.practice.forEach((planned, index) => picture(planned, "practice", index))
    plan.main.forEach((planned, index) => picture(planned, "main", index))
    records.push({
        ...NO_END,
        seed,
        sceneSet,
        uiLanguage: options.uiLanguage === "de" ? "de" : "en",
        durationSec: Math.round(150 + random() * 120),
        sceneWidth: options.sceneWidth ?? 480,
        devicePixelRatio: options.devicePixelRatio ?? null,
        viewport: "1280x800",
        measurements: [{ segment: "practice", frameMs }, { segment: "main", frameMs }]
    })
    return records
}

// "Simulate class": a fresh complete run of the task's own plan, with the
// assigned scene set, answered by the planning model and scored by the
// task's own summary (tokens, medians and effects agree)
export function reconcileSimulatedChangeBlindnessSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const sceneSet = isChbSceneSet(variant.sceneSet) ? variant.sceneSet : isChbSceneSet(seed.sceneSet) ? seed.sceneSet : undefined
    const frame = chbParsePipe(seed.frameMs, 2).find((value): value is number => value !== null && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max)
    const records = simulateChangeBlindnessRecords(random, {
        sceneSet,
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        frameMs: frame ?? 1000 / 60,
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null,
        sceneWidth: typeof seed.sceneWidth === "number" ? seed.sceneWidth : null
    })
    return computeChangeBlindnessSummary(records) as unknown as Record<string, unknown>
}

// --- the texts of the message row (each at most 60 characters; the test checks the German too) ---------------

export const CHB_MESSAGE_ROW_TEXTS: readonly string[] = [
    "Press “Found it” as soon as you see the change.",
    "Where did something change? Choose the box.",
    "Correct – this is where something changed.",
    "Not quite – the change was here.",
    "Time is up – the change was here."
]
