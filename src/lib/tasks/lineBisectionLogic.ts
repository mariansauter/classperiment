// Line bisection: midpoint and lateral bias (line_bisection, v0.17.6): the
// trial plan, the geometry of the answer band, the coordinate convention,
// the trial records, the per-person scoring and the compact trial strings,
// shared by the runner (line_bisection.tsx), the presenter
// (lineBisectionPresenter.ts), the rehearsal reconciler and the unit tests.
// A short teaching version of online line bisection (Mitchell, Kandt &
// McIntosh, 2022): a simple relative bisection error on own geometry and
// 24 lines; no diagnostic norms, no endpoint-weighting regressions, no
// published reliability is taken over.
// Numbers: taskMetadata.ts (LB_*).
//
// The coordinate convention (version lb-geom-1): every coordinate is in CSS
// pixels relative to the field's top-left corner, the same reference as
// the drawn line. A mouse or a pen often reports the corner of the device
// pixel the pointer is in, which would put every estimate half a device
// pixel to the left (at a device pixel ratio of 1 that is -0.42 % on a
// 120 px line, the size of the bias itself). Such a coordinate (mouse or
// pen, exactly on a device-pixel edge) is moved to the centre of its device
// pixel (+0.5 / devicePixelRatio CSS px); touch coordinates and coordinates
// between device-pixel edges stay as reported. The record keeps both the
// reported and the corrected coordinate; the scoring uses the corrected one.
//
// The marking (1.1, v0.20.9): with the adjustable marker (marking
// "adjust", the default) the first press in the band within the 10 s
// places a marker; it can be dragged (the pointer moved while pressed, the
// x clamped to the line's ends) or moved by a further press in the band,
// and "Confirm" records its x as the estimate, at the latest 20 s after the
// first press (then the marker counts where it stands, flagged). The
// scoring uses the confirmed x exactly as 1.0 used the first press; the
// record adds the first press's x, the number of adjustments (every
// further press in the band, and a drag of at least 2 px) and the time from
// the first press to the confirmation. With marking "first" (the 1.0
// protocol) the first press is the estimate.

import { LB_GENERATOR_VERSION, LB_GEOMETRY, LB_GEOMETRY_VERSION, LB_MARKER, LB_STRUCTURE, LB_THRESHOLDS, LB_TIMING } from "./taskMetadata"
import { medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { arrangeSequence, seededRandom, type SequenceConstraints } from "./taskSequence"
import { tQuantile975 } from "./statUtils"

export type LbSide = "L" | "R"
export type LbStage = "practice" | "main"
export type LbInputMethod = "mouse" | "touch" | "pen"
// how the Ready button was released: a pointer, or Enter / Space
export type LbReadyInput = LbInputMethod | "keyboard"
// why a trial is technically invalid: the page hidden, the window width,
// the zoom, the pinch zoom, the orientation or the field changed while the
// line was on screen
export type LbTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage"
export type LbOutcome = "valid" | "omission" | "technical"
// "adjust": the adjustable marker, then Confirm (1.1, the default);
// "first": the first press counts (the 1.0 protocol)
export type LbMarking = "adjust" | "first"

// the setting's number (LineBisectionSettings.marking) as the record's word
export function markingOf(config: { marking?: unknown } | null | undefined): LbMarking {
    return config && Number(config.marking) === 0 ? "first" : "adjust"
}

export const LB_SIDES: readonly LbSide[] = ["L", "R"]

// --- the cells ------------------------------------------------------------------

// one character per length and per midpoint in the trial strings and the
// cell means (lb-geom-1): 1 2 3 = 120 180 240 px, a b = midpoint 144 176;
// the practice lines 4 5 = 150 210 px, c d = midpoint 152 168
const LENGTH_CODES: Readonly<Record<number, string>> = { 120: "1", 180: "2", 240: "3", 150: "4", 210: "5" }
const MIDPOINT_CODES: Readonly<Record<number, string>> = { 144: "a", 176: "b", 152: "c", 168: "d" }

export function cellCodeOf(item: { length: number; midpoint: number }): string {
    return `${LENGTH_CODES[item.length] ?? "?"}${MIDPOINT_CODES[item.midpoint] ?? "?"}`
}

export function cellOfCode(code: string): { length: number; midpoint: number } | null {
    const length = Object.entries(LENGTH_CODES).find(([, value]) => value === code[0])
    const midpoint = Object.entries(MIDPOINT_CODES).find(([, value]) => value === code[1])
    return length && midpoint && code.length === 2 ? { length: Number(length[0]), midpoint: Number(midpoint[0]) } : null
}

// the six scored combinations of length and midpoint, in a fixed order
export const LB_CELLS: ReadonlyArray<{ code: string; length: number; midpoint: number }> = LB_GEOMETRY.LENGTHS.flatMap((length) =>
    LB_GEOMETRY.MIDPOINTS.map((midpoint) => ({ code: cellCodeOf({ length, midpoint }), length, midpoint }))
)

// --- the plan ---------------------------------------------------------------------

export interface LbItem {
    stage: LbStage
    length: number
    midpoint: number
    // where the Ready button stands before the line
    side: LbSide
}

export interface LbPlan {
    seed: number
    generatorVersion: string
    practice: LbItem[]
    main: LbItem[]
}

// at most three equal lengths and three equal Ready sides in a row
export const LB_SEQUENCE_CONSTRAINTS: SequenceConstraints<LbItem> = {
    runs: [
        { value: (item) => item.length, maxRun: LB_STRUCTURE.MAX_RUN },
        { value: (item) => item.side, maxRun: LB_STRUCTURE.MAX_RUN }
    ]
}

// The 24 main trials: each length x midpoint x Ready side twice (Ready 12
// times left, 12 times right), in an order of their own per person
export function mainItems(): LbItem[] {
    const items: LbItem[] = []
    for (const length of LB_GEOMETRY.LENGTHS) {
        for (const midpoint of LB_GEOMETRY.MIDPOINTS) {
            for (const side of LB_SIDES) {
                for (let repetition = 0; repetition < LB_STRUCTURE.REPETITIONS; repetition++) items.push({ stage: "main", length, midpoint, side })
            }
        }
    }
    return items
}

// The run's plan from one seed (generator lb-gen-1): the order of the 24
// main trials first, then which of the two Latin squares gives the 4
// practice lines their Ready sides (each practice length and each practice
// midpoint once from the left and once from the right), then their order.
// The correct middle is never shown, in practice or in the main part.
export function buildLineBisectionPlan(seed: number): LbPlan {
    const random = seededRandom(seed)
    const main = arrangeSequence(mainItems(), LB_SEQUENCE_CONSTRAINTS, random)
    const flip = random() < 0.5
    const practice = shuffle(LB_GEOMETRY.PRACTICE_LENGTHS.flatMap((length, lengthIndex) => LB_GEOMETRY.PRACTICE_MIDPOINTS.map((midpoint, midpointIndex): LbItem => ({
        stage: "practice",
        length,
        midpoint,
        side: ((lengthIndex + midpointIndex) % 2 === 0) !== flip ? "L" : "R"
    }))), random)
    return { seed, generatorVersion: LB_GENERATOR_VERSION, practice, main }
}

// --- geometry -----------------------------------------------------------------------

export function lineEndpoints(item: { length: number; midpoint: number }): { left: number; right: number } {
    return { left: item.midpoint - item.length / 2, right: item.midpoint + item.length / 2 }
}

// the answer band's vertical extent: 22 px above and below the stroke's
// edges (y 107 to 153 with the stroke from 129 to 131)
export const LB_BAND = {
    top: LB_GEOMETRY.LINE_Y - LB_GEOMETRY.STROKE_PX / 2 - LB_GEOMETRY.BAND_PX,
    bottom: LB_GEOMETRY.LINE_Y + LB_GEOMETRY.STROKE_PX / 2 + LB_GEOMETRY.BAND_PX
} as const

// a press counts when it lies in the invisible band: from the left to the
// right end of the line (both included) and in the band's height; only its
// x coordinate is scored
export function inAnswerBand(x: number, y: number, item: { length: number; midpoint: number }): boolean {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false
    const { left, right } = lineEndpoints(item)
    return x >= left && x <= right && y >= LB_BAND.top && y <= LB_BAND.bottom
}

// the marker's handle (marking 1): the cap and the stroke above the band,
// LB_MARKER.HANDLE_HALF_WIDTH_PX on either side of the marker's x, from
// LB_MARKER.HANDLE_SLACK_PX above the cap to the band's top edge (y 56 to
// just above 107). A press there grabs the marker without moving it; the
// band itself (y 107 to 153) keeps the rule of inAnswerBand
export function onMarkerHandle(x: number, y: number, markerX: number | null): boolean {
    if (markerX === null || !Number.isFinite(markerX) || !Number.isFinite(x) || !Number.isFinite(y)) return false
    return Math.abs(x - markerX) <= LB_MARKER.HANDLE_HALF_WIDTH_PX && y >= LB_MARKER.CAP_TOP_Y - LB_MARKER.HANDLE_SLACK_PX && y < LB_BAND.top
}

// 100 x (marking - true middle) / line length: left negative, right
// positive, the ends -50 and +50 (a mark 2 px left of the middle of a
// 200 px line: -1)
export function signedDeviation(x: number, midpoint: number, length: number): number {
    return (100 * (x - midpoint)) / length
}

export function readyCentre(side: LbSide): { x: number; y: number } {
    return { x: side === "L" ? LB_GEOMETRY.READY_X_LEFT : LB_GEOMETRY.READY_X_RIGHT, y: LB_GEOMETRY.READY_Y }
}

// a CSS coordinate that falls exactly on an edge between two device pixels
export function onDevicePixelEdge(css: number, devicePixelRatio: number): boolean {
    if (!Number.isFinite(css) || !Number.isFinite(devicePixelRatio) || devicePixelRatio <= 0) return false
    const device = css * devicePixelRatio
    return Math.abs(device - Math.round(device)) < 1e-3
}

// the convention above: half a device pixel for a mouse or pen coordinate
// on a device-pixel edge, else nothing (CSS px)
export function pixelCentreOffset(clientCss: number, devicePixelRatio: number, method: LbInputMethod): number {
    if (method === "touch") return 0
    return onDevicePixelEdge(clientCss, devicePixelRatio) ? 0.5 / devicePixelRatio : 0
}

// The CSS offset that moves an edge at a CSS position back onto a whole
// device pixel (the field's corner, so the line's ends sit where the
// geometry says): the fraction of a device pixel, in CSS px (0 to just
// under 1 / dpr)
export function pixelSnapShift(positionCss: number, devicePixelRatio: number): number {
    if (!Number.isFinite(positionCss) || !Number.isFinite(devicePixelRatio) || devicePixelRatio <= 0) return 0
    const device = positionCss * devicePixelRatio
    const fraction = device - Math.floor(device + 1e-6)
    return fraction > 1e-6 ? fraction / devicePixelRatio : 0
}

export interface LbPressInput {
    // the event's viewport coordinates and the field's corner (getBoundingClientRect)
    clientX: number
    clientY: number
    stageLeft: number
    stageTop: number
    devicePixelRatio: number
    method: LbInputMethod
}

// a press in field coordinates, as reported and corrected
export function locatePress(press: LbPressInput): { xRaw: number; yRaw: number; x: number; y: number; corrected: boolean } {
    const dx = pixelCentreOffset(press.clientX, press.devicePixelRatio, press.method)
    const dy = pixelCentreOffset(press.clientY, press.devicePixelRatio, press.method)
    const xRaw = press.clientX - press.stageLeft
    const yRaw = press.clientY - press.stageTop
    // corrected: the scored x coordinate moved (y only decides the band)
    return { xRaw, yRaw, x: xRaw + dx, y: yRaw + dy, corrected: dx > 0 }
}

// --- records ------------------------------------------------------------------------

export interface LbTrial extends LbItem {
    kind: "trial"
    isPractice: boolean
    // 0-based within its stage
    trialIndex: number
    cell: string
    outcome: LbOutcome
    technical: LbTechnical | null
    // the press in field coordinates (CSS px): as reported, and with the
    // half-pixel convention; null without a marking
    xRaw: number | null
    yRaw: number | null
    x: number | null
    y: number | null
    corrected: boolean
    // signed % of the line length, from x
    deviation: number | null
    inputMethod: LbInputMethod | null
    readyInput: LbReadyInput
    devicePixelRatio: number | null
    // the line's onset since the start of the run, and the marking's time from the onset (ms)
    onsetMs: number | null
    rtMs: number | null
    // presses on the field outside the band while the line was shown, and
    // presses before its onset (the blank), neither of them a marking
    outsidePresses: number
    earlyPresses: number
    // 1.1: the marking of the run, the first press's x (corrected, CSS px;
    // the estimate itself with marking "first"), the adjustments, the time
    // from the first press to the confirmation (ms) and whether the 20 s
    // limit confirmed it; null / 0 / false without a valid marking
    marking: LbMarking
    firstX: number | null
    adjustments: number
    adjustMs: number | null
    adjustLimit: boolean
    timestampIso: string
}

export interface LbEndRecord {
    kind: "end"
    // the student skipped (on the first screen, or later: endedEarly)
    skipped: boolean
    seed: number
    generatorVersion: string
    geometryVersion: string
    uiLanguage: string
    // the window when the main part began ("1366x768")
    viewport: string | null
    // the largest shift that put the field's corner on a whole device pixel (CSS px)
    stageSnapPx: number | null
    // from the first Start to the end (s)
    durationSec: number | null
    // 1.1: the run's marking (absent in a record from before 1.1: "first")
    marking?: LbMarking
}

export type LbRecord = LbTrial | LbEndRecord

export function isLbEndRecord(record: LbRecord): record is LbEndRecord {
    return (record as LbEndRecord).kind === "end"
}

// how a line ended: a press in the band (marking "first"), the marker
// confirmed (marking "adjust": the first press, the marker's last position
// and the moment of Confirm or of the 20 s limit), the time limit, or an
// interruption
export type LbTrialEnd =
    | ({ kind: "press"; atMs: number } & LbPressInput)
    | { kind: "confirm"; atMs: number; first: LbPressInput & { atMs: number }; final: LbPressInput; adjustments: number; limit: boolean }
    | { kind: "timeout" }
    | { kind: "technical"; reason: LbTechnical }

export interface LbTrialRecordInput {
    item: LbItem
    index: number
    end: LbTrialEnd
    // the line's onset and the run's start, in the clock of performance.now()
    onsetMs: number | null
    runStartMs: number
    readyInput: LbReadyInput
    outsidePresses: number
    earlyPresses: number
    devicePixelRatio: number | null
    timestampIso: string
    // the run's marking (default "first", the 1.0 protocol; a "confirm" end is always "adjust")
    marking?: LbMarking
}

const round = (value: number, digits: number) => Number(value.toFixed(digits))
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

// One line as a trial record (the runner's finishTrial, kept pure so the
// rules are tested): a press in the band within the 10 s is the marking (a
// press reported later than the limit, a late timer, is an omission); with
// the adjustable marker the first press must meet the same rule and the
// confirmed x (clamped to the line's ends) is the marking; the time limit
// is an omission; an interruption makes the trial technically invalid,
// never an omission and never a marking at the true middle.
export function buildLbTrialRecord(input: LbTrialRecordInput): LbTrial {
    const { item, end } = input
    const onset = input.onsetMs
    const marking: LbMarking = end.kind === "confirm" ? "adjust" : (input.marking ?? "first")
    const answered = end.kind === "press" || end.kind === "confirm"
    let outcome: LbOutcome = end.kind === "technical" ? "technical" : answered ? "valid" : "omission"
    // the press that has to lie in the band within the 10 s: the marking, or the marker's first press
    const firstPress = end.kind === "press" ? end : end.kind === "confirm" ? end.first : null
    const firstLocated = firstPress ? locatePress(firstPress) : null
    let rtMs = firstPress && onset !== null ? firstPress.atMs - onset : null
    let located: ReturnType<typeof locatePress> | null = null
    if (end.kind === "press") located = firstLocated
    if (end.kind === "confirm") {
        // a drag beyond an end of the line leaves the marker at that end
        const final = locatePress(end.final)
        const { left, right } = lineEndpoints(item)
        located = { ...final, xRaw: clamp(final.xRaw, left, right), x: clamp(final.x, left, right) }
    }
    if (answered && (!firstLocated || rtMs === null || rtMs > LB_TIMING.LINE_LIMIT_MS || rtMs < 0 || !inAnswerBand(firstLocated.x, firstLocated.y, item))) {
        outcome = "omission"
        located = null
        rtMs = null
    }
    const deviation = located ? signedDeviation(located.x, item.midpoint, item.length) : null
    const confirmed = end.kind === "confirm" && located !== null
    return {
        kind: "trial",
        ...item,
        isPractice: item.stage === "practice",
        trialIndex: input.index,
        cell: cellCodeOf(item),
        outcome,
        technical: end.kind === "technical" ? end.reason : null,
        xRaw: located ? round(located.xRaw, 3) : null,
        yRaw: located ? round(located.yRaw, 3) : null,
        x: located ? round(located.x, 3) : null,
        y: located ? round(located.y, 3) : null,
        corrected: located?.corrected ?? false,
        deviation: deviation === null ? null : round(deviation, 4),
        inputMethod: located && end.kind === "press" ? end.method : located && end.kind === "confirm" ? end.final.method : null,
        readyInput: input.readyInput,
        devicePixelRatio: input.devicePixelRatio === null || !Number.isFinite(input.devicePixelRatio) ? null : round(input.devicePixelRatio, 3),
        onsetMs: onset === null ? null : Math.max(0, Math.round(onset - input.runStartMs)),
        rtMs: rtMs === null ? null : Math.round(rtMs),
        outsidePresses: Math.max(0, Math.round(input.outsidePresses)),
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        marking,
        firstX: located && firstLocated ? round(firstLocated.x, 3) : null,
        adjustments: confirmed && end.kind === "confirm" ? Math.max(0, Math.round(end.adjustments)) : 0,
        adjustMs: confirmed && end.kind === "confirm" && firstPress ? Math.max(0, Math.round(end.atMs - firstPress.atMs)) : null,
        adjustLimit: confirmed && end.kind === "confirm" ? end.limit : false,
        timestampIso: input.timestampIso
    }
}

// --- the compact trial strings -------------------------------------------------

const OUTCOME_CODES: Record<LbTechnical, string> = { hidden: "h", width: "g", stage: "g", orientation: "g", zoom: "z", pinch: "z" }
const METHOD_CODES: Record<LbReadyInput, string> = { mouse: "m", touch: "t", pen: "p", keyboard: "k" }

// v valid, o no marking within 10 s, h page hidden, g window size, field or
// orientation changed, z zoom or pinch zoom changed
export function outcomeCodeOf(trial: Pick<LbTrial, "outcome" | "technical">): string {
    if (trial.outcome === "technical") return trial.technical ? OUTCOME_CODES[trial.technical] : "g"
    return trial.outcome === "valid" ? "v" : "o"
}

function compact(value: number | null, digits: number, cap: number): string {
    if (value === null || !Number.isFinite(value)) return "x"
    return Math.min(cap, Math.max(0, value)).toFixed(digits)
}

// One trial: cell, Ready side, outcome, x as reported, x corrected, input
// of the marking and of Ready, onset (s since the start of the run), time
// from the onset (ms), presses outside the band; for example
// "2bL:v:131.00:131.50:mm:41.2:1534:0" (180 px at midpoint 176, Ready on
// the left, valid, marked at 131.50 px, mouse for both, the line at 41.2 s,
// marked after 1534 ms, no press outside the band). Never a leading "-".
export function trialCodeOf(trial: LbTrial): string {
    return [
        `${trial.cell}${trial.side}`,
        outcomeCodeOf(trial),
        compact(trial.xRaw, 2, LB_GEOMETRY.STAGE_PX),
        compact(trial.x, 2, LB_GEOMETRY.STAGE_PX),
        `${trial.inputMethod ? METHOD_CODES[trial.inputMethod] : "-"}${METHOD_CODES[trial.readyInput] ?? "-"}`,
        compact(trial.onsetMs === null ? null : trial.onsetMs / 1000, 1, 9999.9),
        compact(trial.rtMs, 0, LB_TIMING.LINE_LIMIT_MS),
        String(Math.min(99, trial.outsidePresses))
    ].join(":")
}

export interface LbDecodedTrial {
    cell: string
    length: number
    midpoint: number
    side: LbSide
    outcome: "v" | "o" | "h" | "g" | "z"
    xRaw: number | null
    x: number | null
    deviation: number | null
    method: string
    ready: string
    onsetS: number | null
    rtMs: number | null
    outsidePresses: number
}

const toNumber = (part: string | undefined): number | null => {
    if (part === undefined || part === "" || part === "x") return null
    const value = Number(part)
    return Number.isFinite(value) ? value : null
}

// the reverse of trialCodeOf (the instructor guide documents the format)
export function decodeTrialCode(code: string): LbDecodedTrial | null {
    const parts = code.split(":")
    if (parts.length !== 8 || parts[0].length !== 3) return null
    const cell = cellOfCode(parts[0].slice(0, 2))
    const side = parts[0][2]
    const outcome = parts[1]
    if (!cell || (side !== "L" && side !== "R") || !["v", "o", "h", "g", "z"].includes(outcome)) return null
    const x = toNumber(parts[3])
    return {
        cell: parts[0].slice(0, 2),
        length: cell.length,
        midpoint: cell.midpoint,
        side,
        outcome: outcome as LbDecodedTrial["outcome"],
        xRaw: toNumber(parts[2]),
        x,
        deviation: x === null ? null : signedDeviation(x, cell.midpoint, cell.length),
        method: parts[4][0] ?? "-",
        ready: parts[4][1] ?? "-",
        onsetS: toNumber(parts[5]),
        rtMs: toNumber(parts[6]),
        outsidePresses: toNumber(parts[7]) ?? 0
    }
}

export const LB_MAIN_LOG_KEYS = ["trialsMain1", "trialsMain2", "trialsMain3"] as const
const TRIALS_PER_LOG = 8

// the main trials of a summary, in their order (empty for a skipped run)
export function decodeMainTrials(summary: Record<string, unknown>): LbDecodedTrial[] {
    return LB_MAIN_LOG_KEYS.flatMap((key) => {
        const value = summary[key]
        if (typeof value !== "string" || value.length === 0) return []
        return value.split("|").map(decodeTrialCode).filter((trial): trial is LbDecodedTrial => trial !== null)
    })
}

// --- the adjustable marker's log (1.1) ---------------------------------------------

// One main line with the adjustable marker: the first press's x (CSS px
// from the field's corner, two decimals, corrected like the marking), the
// adjustments (at most 99), the time from the first press to the
// confirmation in hundredths of a second (at most 2000, the 20 s limit),
// and "!" when the limit confirmed the marker; for example "131.50:2:153"
// (first press at 131.50 px, moved twice, confirmed 1.53 s later); "x" for
// a line without a valid marking. Never a leading "-".
export function adjustCodeOf(trial: LbTrial): string {
    if (trial.outcome !== "valid" || trial.marking !== "adjust" || trial.firstX === null) return "x"
    const time = compact(trial.adjustMs === null ? null : trial.adjustMs / 10, 0, LB_TIMING.ADJUST_LIMIT_MS / 10)
    return `${compact(trial.firstX, 2, LB_GEOMETRY.STAGE_PX)}:${Math.min(99, trial.adjustments)}:${time}${trial.adjustLimit ? "!" : ""}`
}

export interface LbDecodedAdjust {
    firstX: number | null
    adjustments: number
    adjustMs: number | null
    limit: boolean
}

// the reverse of adjustCodeOf (null for "x" or garbage)
export function decodeAdjustCode(code: string): LbDecodedAdjust | null {
    const limit = code.endsWith("!")
    const parts = (limit ? code.slice(0, -1) : code).split(":")
    if (parts.length !== 3) return null
    const adjustments = toNumber(parts[1])
    const hundredths = toNumber(parts[2])
    if (adjustments === null) return null
    return { firstX: toNumber(parts[0]), adjustments, adjustMs: hundredths === null ? null : hundredths * 10, limit }
}

// the main lines' adjustments of a summary in their order ("x": null); empty with marking "first"
export function decodeAdjustLog(summary: Record<string, unknown>): Array<LbDecodedAdjust | null> {
    const value = summary.adjustLog
    if (typeof value !== "string" || value.length === 0) return []
    return value.split("|").map(decodeAdjustCode)
}

// --- scoring ------------------------------------------------------------------------

export interface LbCellScore {
    code: string
    length: number
    midpoint: number
    trials: number
    valid: number
    validLeft: number
    validRight: number
    // at least 3 of 4 valid markings, at least one from each Ready side
    complete: boolean
    // the two Ready sides weighted equally (null without a valid marking from both)
    signed: number | null
    abs: number | null
    signedLeft: number | null
    signedRight: number | null
}

const meanOf = (values: readonly number[]): number | null => (values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null)

// one combination of length and midpoint: the mean per Ready side first,
// then both sides with equal weight
export function scoreCell(code: string, trials: ReadonlyArray<Pick<LbTrial, "side" | "outcome" | "deviation">>): LbCellScore {
    const cell = cellOfCode(code) ?? { length: 0, midpoint: 0 }
    const valid = trials.filter((trial) => trial.outcome === "valid" && typeof trial.deviation === "number" && Number.isFinite(trial.deviation))
    const ofSide = (side: LbSide) => valid.filter((trial) => trial.side === side).map((trial) => trial.deviation as number)
    const left = ofSide("L")
    const right = ofSide("R")
    const signedLeft = meanOf(left)
    const signedRight = meanOf(right)
    const absLeft = meanOf(left.map(Math.abs))
    const absRight = meanOf(right.map(Math.abs))
    const bothSides = signedLeft !== null && signedRight !== null
    return {
        code,
        length: cell.length,
        midpoint: cell.midpoint,
        trials: trials.length,
        valid: valid.length,
        validLeft: left.length,
        validRight: right.length,
        complete: valid.length >= LB_STRUCTURE.MIN_VALID_PER_CELL && left.length >= 1 && right.length >= 1,
        signed: bothSides ? ((signedLeft as number) + (signedRight as number)) / 2 : null,
        abs: bothSides ? ((absLeft as number) + (absRight as number)) / 2 : null,
        signedLeft,
        signedRight
    }
}

export interface LineBisectionSummary {
    // the person's value: the mean of the six combinations' side-balanced
    // means (signed % of the line length); null unless complete
    signedDev: number | null
    // the same with the absolute deviation (the inaccuracy)
    absDev: number | null
    // every combination with at least 3 of 4 valid markings, both Ready sides among them
    complete: boolean
    // the combinations that miss that rule (null for a skipped run)
    incompleteCells: number | null
    // per length: both midpoints and both Ready sides with equal weight
    signed120: number | null
    signed180: number | null
    signed240: number | null
    abs120: number | null
    abs180: number | null
    abs240: number | null
    // context, no hypothesis: the six combinations' means after Ready on
    // the left and after Ready on the right, equally weighted
    sideLeftStart: number | null
    sideRightStart: number | null
    // the six combinations' side-balanced means: "1a:-0.42|1b:0.10|..."
    cellMeans: string
    validCount: number
    omissionCount: number
    technicalCount: number
    techHidden: number
    techGeometry: number
    techZoom: number
    outsidePresses: number
    earlyPresses: number
    // valid markings by the input of the press; more than one input among them
    inputMouse: number
    inputTouch: number
    inputPen: number
    inputMixed: boolean
    // main trials whose Ready button was released with Enter or Space
    readyKeyboard: number
    // valid markings moved to the centre of their device pixel
    correctedCount: number
    // median time from the line's onset to the valid marking (ms); with the
    // adjustable marker this is the marker's first press, not "Confirm"
    rtMedian: number | null
    mainTrials: number
    skipped: boolean
    endedEarly: boolean
    seed: number | null
    generatorVersion: string
    geometryVersion: string
    devicePixelRatio: number | null
    viewport: string | null
    stageSnapPx: number | null
    uiLanguage: string | null
    durationSec: number | null
    // eight main trials each, then the four practice trials (trialCodeOf), "|" between trials
    trialsMain1: string
    trialsMain2: string
    trialsMain3: string
    trialsPractice: string
    // 1.1: the run's marking ("adjust" or "first"); with the adjustable
    // marker the share of the valid main markings that were adjusted (%),
    // the mean distance between the first press and the confirmed marker
    // (% of the line length, without direction), the valid markings the
    // 20 s limit confirmed, and every main line's adjustCodeOf ("|" between
    // them); null, 0 and "" with marking "first"
    marking: LbMarking
    adjustedShare: number | null
    adjustMean: number | null
    adjustLimit: number
    adjustLog: string
    // the platform's quality fields, both always 0: the task's own rule
    // decides who is evaluable, omissions are counted apart
    suspectCount: number
    timeoutRate: number
}

const rounded = (value: number | null) => roundOrNull(value, 2)

export function computeLineBisectionSummary(records: readonly LbRecord[]): LineBisectionSummary {
    const end = records.find(isLbEndRecord) ?? null
    const trials = records.filter((record): record is LbTrial => !isLbEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const practice = trials.filter((trial) => trial.stage === "practice")
    const skipped = end?.skipped === true && main.length === 0
    // left through "Skip task" on a pause screen before the 24th line; a
    // skip on the pause after the 24th line (voided by a hidden page) ends
    // a run whose lines were all shown, so it is not "ended early"
    const endedEarly = end?.skipped === true && main.length > 0 && main.length < LB_STRUCTURE.MAIN_TRIALS
    const cells = LB_CELLS.map((cell) => scoreCell(cell.code, main.filter((trial) => trial.cell === cell.code)))
    const complete = !skipped && cells.every((cell) => cell.complete)
    const cellMean = (pick: (cell: LbCellScore) => number | null, subset: readonly LbCellScore[] = cells) => {
        const values = subset.map(pick)
        return complete && values.every((value) => value !== null) ? meanOf(values as number[]) : null
    }
    const byLength = (length: number) => cells.filter((cell) => cell.length === length)
    const valid = main.filter((trial) => trial.outcome === "valid")
    const technical = (causes: readonly LbTechnical[]) => main.filter((trial) => trial.outcome === "technical" && trial.technical !== null && causes.includes(trial.technical)).length
    const methods = new Set(valid.map((trial) => trial.inputMethod).filter((method) => method !== null))
    const firstRatio = main.find((trial) => typeof trial.devicePixelRatio === "number")?.devicePixelRatio ?? practice.find((trial) => typeof trial.devicePixelRatio === "number")?.devicePixelRatio ?? null
    const log = (from: number) => main.slice(from, from + TRIALS_PER_LOG).map(trialCodeOf).join("|")
    const marking: LbMarking = end?.marking ?? trials.find((trial) => trial.marking)?.marking ?? "first"
    const adjusted = marking === "adjust" ? valid.filter((trial) => trial.marking === "adjust" && typeof trial.firstX === "number" && typeof trial.x === "number") : []
    const adjustDistances = adjusted.map((trial) => (100 * Math.abs((trial.x as number) - (trial.firstX as number))) / trial.length)
    return {
        signedDev: rounded(cellMean((cell) => cell.signed)),
        absDev: rounded(cellMean((cell) => cell.abs)),
        complete,
        incompleteCells: skipped ? null : cells.filter((cell) => !cell.complete).length,
        signed120: rounded(cellMean((cell) => cell.signed, byLength(120))),
        signed180: rounded(cellMean((cell) => cell.signed, byLength(180))),
        signed240: rounded(cellMean((cell) => cell.signed, byLength(240))),
        abs120: rounded(cellMean((cell) => cell.abs, byLength(120))),
        abs180: rounded(cellMean((cell) => cell.abs, byLength(180))),
        abs240: rounded(cellMean((cell) => cell.abs, byLength(240))),
        sideLeftStart: rounded(cellMean((cell) => cell.signedLeft)),
        sideRightStart: rounded(cellMean((cell) => cell.signedRight)),
        cellMeans: cells.map((cell) => `${cell.code}:${cell.signed === null ? "x" : cell.signed.toFixed(2)}`).join("|"),
        validCount: valid.length,
        omissionCount: main.filter((trial) => trial.outcome === "omission").length,
        technicalCount: main.filter((trial) => trial.outcome === "technical").length,
        techHidden: technical(["hidden"]),
        techGeometry: technical(["width", "stage", "orientation"]),
        techZoom: technical(["zoom", "pinch"]),
        outsidePresses: main.reduce((sum, trial) => sum + trial.outsidePresses, 0),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        inputMouse: valid.filter((trial) => trial.inputMethod === "mouse").length,
        inputTouch: valid.filter((trial) => trial.inputMethod === "touch").length,
        inputPen: valid.filter((trial) => trial.inputMethod === "pen").length,
        inputMixed: methods.size > 1,
        readyKeyboard: main.filter((trial) => trial.readyInput === "keyboard").length,
        correctedCount: valid.filter((trial) => trial.corrected).length,
        rtMedian: roundOrNull(medianOrNull(valid.map((trial) => trial.rtMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value)))),
        mainTrials: main.length,
        skipped,
        endedEarly,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? LB_GENERATOR_VERSION,
        geometryVersion: end?.geometryVersion ?? LB_GEOMETRY_VERSION,
        devicePixelRatio: firstRatio,
        viewport: end?.viewport ?? null,
        stageSnapPx: end?.stageSnapPx ?? null,
        uiLanguage: end?.uiLanguage ?? null,
        durationSec: end?.durationSec ?? null,
        trialsMain1: log(0),
        trialsMain2: log(TRIALS_PER_LOG),
        trialsMain3: log(2 * TRIALS_PER_LOG),
        trialsPractice: practice.map(trialCodeOf).join("|"),
        marking,
        adjustedShare: adjusted.length > 0 ? rounded((100 * adjusted.filter((trial) => trial.adjustments >= 1).length) / adjusted.length) : null,
        adjustMean: adjusted.length > 0 ? rounded(meanOf(adjustDistances)) : null,
        adjustLimit: adjusted.filter((trial) => trial.adjustLimit).length,
        adjustLog: marking === "adjust" ? main.map(adjustCodeOf).join("|") : "",
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class view -----------------------------------------------------------------

// the persons of the class result: complete, with a value
export function lbQualifies(summary: Record<string, unknown>): boolean {
    return summary.complete === true && typeof summary.signedDev === "number" && Number.isFinite(summary.signedDev)
}

// valid markings, omissions and technical failures per length (120, 180,
// 240 px) of one run's main trials, from its trial strings
export function lengthCounts(summary: Record<string, unknown>): { valid: number[]; omission: number[]; technical: number[] } {
    const trials = decodeMainTrials(summary)
    const count = (length: number, test: (trial: LbDecodedTrial) => boolean) => trials.filter((trial) => trial.length === length && test(trial)).length
    const lengths = LB_GEOMETRY.LENGTHS
    return {
        valid: lengths.map((length) => count(length, (trial) => trial.outcome === "v")),
        omission: lengths.map((length) => count(length, (trial) => trial.outcome === "o")),
        technical: lengths.map((length) => count(length, (trial) => trial.outcome === "h" || trial.outcome === "g" || trial.outcome === "z"))
    }
}

// the hero values of the counted runs
export function heroValuesOf(summaries: ReadonlyArray<Record<string, unknown>>): number[] {
    return summaries.filter(lbQualifies).map((summary) => summary.signedDev as number)
}

// every personal value within the limit (+-5 %, a tenth of the possible
// range): the first condition of the magnified-axis note (magnifiedStrip)
export function allWithin(values: readonly number[], limit: number = LB_THRESHOLDS.MAGNIFIED_WITHIN_PERCENT): boolean {
    return values.length > 0 && values.every((value) => Math.abs(value) <= limit)
}

// how far from zero the dot strip must reach: the farthest of the personal
// values, the class mean and its t-interval (none at n = 1; clamped to the
// line's ends, like the headline's). The strip keeps its smallest
// half-range (+-5 %) while this stays within it and widens beyond
// (buildHeroDotsStripAxis over the headline's metric)
export function stripReach(values: readonly number[]): number {
    if (values.length === 0) return 0
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    let margin = 0
    if (values.length >= 2) {
        const variance = values.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / (values.length - 1)
        margin = tQuantile975(values.length - 1) * Math.sqrt(variance / values.length)
    }
    const bound = LB_THRESHOLDS.BOUND_PERCENT
    const low = Math.max(-bound, Math.min(bound, mean - margin))
    const high = Math.max(-bound, Math.min(bound, mean + margin))
    return Math.max(Math.abs(low), Math.abs(high), ...values.map((value) => Math.abs(value)))
}

// the room the strip leaves beyond the farthest value (buildHeroDotsStripAxis)
const STRIP_ROOM = 1.08

// the dot strip's half-range as drawn: its smallest span, or the reach with
// a little room (the rule of buildHeroDotsStripAxis; a unit test compares
// the two)
export function stripHalfRange(values: readonly number[]): number {
    const reach = stripReach(values)
    const floor = LB_THRESHOLDS.MIN_SPAN_PERCENT
    return reach > floor ? reach * STRIP_ROOM : floor
}

// the note on a strongly magnified axis: every personal value within the
// limit and the strip as drawn at most +-10 % (a fifth of the possible
// +-50 %); a wide interval at a small n (two persons at -3 and +3 %: about
// +-38) widens the strip, and then the axis is not magnified and no note
// is shown
export function magnifiedStrip(values: readonly number[]): boolean {
    return allWithin(values) && stripHalfRange(values) <= LB_THRESHOLDS.MAGNIFIED_AXIS_MAX_PERCENT
}

// the class mean at the shown precision (one decimal): left of zero, right
// of zero, or at zero
export function directionOf(mean: number): "left" | "right" | "zero" {
    const shown = Number(mean.toFixed(1))
    if (shown < 0) return "left"
    if (shown > 0) return "right"
    return "zero"
}

// --- rehearsal ------------------------------------------------------------------------

export interface LbSimulatedProfile {
    // the person's bias and the spread of single markings (% of the line length)
    bias: number
    noise: number
    // how much the Ready side shifts the markings (% of the line length)
    sideShift: number
    omissionRate: number
    technicalRate: number
    // the adjustable marker: the chance to move it after the first press
    // (absent: 0.3), the first press then this far off (% of the line length)
    adjustRate?: number
}

function normal(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// a synthetic student: a small bias around -0.5 % (some to the right), a
// spread of 1.5 to 3.5 %, a small Ready-side shift, and now and then many
// omissions (an incomplete run)
export function drawSimulatedLbProfile(random: () => number): LbSimulatedProfile {
    return {
        bias: Number((-0.5 + normal(random) * 1.1).toFixed(3)),
        noise: Number((1.5 + random() * 2).toFixed(3)),
        sideShift: Number((normal(random) * 0.3).toFixed(3)),
        omissionRate: random() < 0.08 ? 0.35 : 0.01,
        technicalRate: 0.005,
        adjustRate: Number((0.1 + random() * 0.5).toFixed(3))
    }
}

// a whole run of synthetic records: the plan of a fresh seed, presses at
// the field's corner (100, 200) on whole device pixels (a mouse at ratio 1:
// the convention moves them to the pixel's centre) or between them (touch)
export function simulateLineBisectionRecords(
    random: () => number,
    profile: LbSimulatedProfile,
    options: { method: LbInputMethod; devicePixelRatio: number; uiLanguage: string; viewport: string | null; marking?: LbMarking }
): LbRecord[] {
    const marking: LbMarking = options.marking ?? "adjust"
    const seed = 1 + Math.floor(random() * 2147483646)
    const plan = buildLineBisectionPlan(seed)
    const records: LbRecord[] = []
    const stage = { left: 100, top: 200 }
    let clock = 5000
    const run = (items: LbItem[]) => items.forEach((item, index) => {
        clock += 900 + LB_TIMING.BLANK_MS
        const onset = clock
        const draw = random()
        let end: LbTrialEnd
        if (draw < profile.technicalRate) {
            end = { kind: "technical", reason: random() < 0.5 ? "hidden" : "width" }
            clock += 2000
        } else if (draw < profile.technicalRate + profile.omissionRate) {
            end = { kind: "timeout" }
            clock += LB_TIMING.LINE_LIMIT_MS + LB_TIMING.OMISSION_NOTE_MS
        } else {
            const deviation = Math.max(-49, Math.min(49, profile.bias + (item.side === "L" ? -profile.sideShift : profile.sideShift) + normal(random) * profile.noise))
            const target = item.midpoint + (deviation * item.length) / 100
            const ratio = options.devicePixelRatio
            const clientX = options.method === "touch" ? stage.left + Number(target.toFixed(2)) : stage.left + Math.floor(target * ratio) / ratio
            const clientY = stage.top + LB_GEOMETRY.LINE_Y + Math.round(normal(random) * 4)
            const rt = Math.round(900 + random() * 1600)
            const press = { clientX, clientY, stageLeft: stage.left, stageTop: stage.top, devicePixelRatio: ratio, method: options.method }
            if (marking === "adjust") {
                // now and then the first press lands a little off and the marker is moved to the estimate
                const moved = random() < (profile.adjustRate ?? 0.3)
                const { left, right } = lineEndpoints(item)
                const offset = moved ? (normal(random) * 2 * item.length) / 100 : 0
                const firstX = Math.min(stage.left + right - 1, Math.max(stage.left + left + 1, clientX + offset))
                const adjustMs = Math.round(500 + random() * (moved ? 2500 : 900))
                end = { kind: "confirm", atMs: onset + rt + adjustMs, first: { ...press, clientX: Number(firstX.toFixed(2)), atMs: onset + rt }, final: press, adjustments: moved ? 1 + Math.floor(random() * 2) : 0, limit: false }
                clock += rt + adjustMs
            } else {
                end = { kind: "press", atMs: onset + rt, ...press }
                clock += rt
            }
        }
        records.push(buildLbTrialRecord({
            item,
            index,
            end,
            onsetMs: onset,
            runStartMs: 0,
            readyInput: options.method,
            outsidePresses: random() < 0.05 ? 1 : 0,
            earlyPresses: 0,
            devicePixelRatio: options.devicePixelRatio,
            timestampIso: new Date(Date.UTC(2026, 9, 20, 10, 0, 0) + clock).toISOString(),
            marking
        }))
        clock += LB_TIMING.ITI_MS
    })
    run(plan.practice)
    clock += 3000
    run(plan.main)
    records.push({
        kind: "end",
        skipped: false,
        seed,
        generatorVersion: plan.generatorVersion,
        geometryVersion: LB_GEOMETRY_VERSION,
        uiLanguage: options.uiLanguage,
        viewport: options.viewport,
        stageSnapPx: 0,
        durationSec: Number((clock / 1000).toFixed(1)),
        marking
    })
    return records
}

// "Simulate class": fresh runs with a profile of their own per synthetic
// student, scored by the task's own summary, so the person values, the
// lengths, the counts and the trial strings agree; the seed run's input
// method, ratio, window, language and marking are kept
export function reconcileSimulatedLineBisectionSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const counts = { mouse: Number(seed.inputMouse) || 0, touch: Number(seed.inputTouch) || 0, pen: Number(seed.inputPen) || 0 }
    const method: LbInputMethod = counts.touch > counts.mouse && counts.touch >= counts.pen ? "touch" : counts.pen > counts.mouse ? "pen" : "mouse"
    const ratio = typeof seed.devicePixelRatio === "number" && Number.isFinite(seed.devicePixelRatio) && seed.devicePixelRatio > 0 ? seed.devicePixelRatio : 1
    const records = simulateLineBisectionRecords(random, drawSimulatedLbProfile(random), {
        method,
        devicePixelRatio: ratio,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en",
        viewport: typeof seed.viewport === "string" ? seed.viewport : null,
        // a summary from before 1.1 has no marking: the 1.0 protocol
        marking: seed.marking === "adjust" ? "adjust" : "first"
    })
    return computeLineBisectionSummary(records) as unknown as Record<string, unknown>
}
