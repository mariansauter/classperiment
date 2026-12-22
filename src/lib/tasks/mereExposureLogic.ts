// Mere exposure: repetition and liking (mere_exposure, v0.17.3): the run's
// plan, the records, the per-person summary, the presenter helpers and the
// simulation reconciler, shared by the runner (mere_exposure.tsx), the
// presenter (mereExposurePresenter.ts), the rehearsal and the unit tests.
// Classroom adaptation after Zajonc (1968): twelve own polygons
// (mereExposureMaterials.ts) are shown 0, 2 or 8 times before every shape is
// rated once for liking (1 to 7). Numbers: taskMetadata.ts (ME_*).
//
// The plan (seeded, fixed before the start and never changed by answers):
// the rotation (R0/R1/R2, from the server's balanced blocks of three, a draw
// on /try) gives each fixed group of four its frequency; the 40 exposure
// positions (four shapes eight times, four twice) in random order with at
// least two other shapes between two presentations of one shape; the twelve
// rating positions in an independent random order. A shape shown never
// before appears for the first time on its rating page.
//
// Per person: M0, M2 and M8, the means of the four ratings per level, and
// the difference delta = M8 - M0 in scale points (multiples of 0.25 between
// -6 and +6); M2 - M0 describes the middle level. Only a valid run has
// them: all 40 presentations shown without a disturbance (a hidden page, a
// window without the focus, a change of the window size, zoom, pinch zoom,
// orientation or the field's place, or a shape whose measured duration was
// more than 100 ms off 1000 ms), all twelve ratings given, and no repeat of
// an earlier start on the device in the session run. The same ratings for
// every shape are valid data. Nothing is imputed and no shape is selected
// afterwards; an invalid run keeps its individual ratings (the student's
// detail view, the CSV) without the comparison.

import { meanOrNull, medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { ME_GENERATOR_VERSION, ME_MATERIAL_VERSION, ME_RATING_VALUES, ME_ROTATIONS, ME_STRUCTURE, ME_TIMING, type MeRotation } from "./taskMetadata"
import { ME_SHAPES, meLevelOf, meShapeById, type MeLevel } from "./mereExposureMaterials"

export type { MeRotation } from "./taskMetadata"
export type { MeLevel } from "./mereExposureMaterials"

// --- rotations -----------------------------------------------------------------

export function isMeRotation(value: unknown): value is MeRotation {
    return typeof value === "string" && (ME_ROTATIONS as readonly string[]).includes(value)
}

export function drawMeRotation(random: () => number = Math.random): MeRotation {
    return ME_ROTATIONS[Math.min(ME_ROTATIONS.length - 1, Math.floor(random() * ME_ROTATIONS.length))]
}

// the rotation the server assigned (factor "rotation"), else a draw (/try,
// a page that got none)
export function meRotationForAssignment(assignment: Record<string, string> | null | undefined, random: () => number = Math.random): MeRotation {
    return isMeRotation(assignment?.rotation) ? assignment.rotation : drawMeRotation(random)
}

// the planned frequency of every shape under a rotation, in id order
export function meLevelsFor(rotation: MeRotation): Record<string, MeLevel> {
    return Object.fromEntries(ME_SHAPES.map((shape) => [shape.id, meLevelOf(shape, rotation)]))
}

// --- the plan --------------------------------------------------------------------

// one exposure position: the shape and its copy number (the n-th of its presentations)
export interface MeExposureItem {
    shapeId: string
    copy: number
}

// at least MIN_GAP other shapes between two presentations of one shape: the
// candidate's shape is none of the last MIN_GAP placed
export const ME_EXPOSURE_CONSTRAINTS: SequenceConstraints<MeExposureItem> = {
    accept: (placed, candidate) => {
        for (let back = 1; back <= ME_STRUCTURE.MIN_GAP; back++) {
            const earlier = placed[placed.length - back]
            if (earlier && earlier.shapeId === candidate.shapeId) return false
        }
        return true
    }
}

// the exposure order keeps the gap and holds every planned presentation
export function isValidExposureOrder(order: readonly string[], rotation: MeRotation): boolean {
    if (order.length !== ME_STRUCTURE.PRESENTATIONS) return false
    const levels = meLevelsFor(rotation)
    const counts = new Map<string, number>()
    for (let index = 0; index < order.length; index++) {
        const id = order[index]
        if (!(id in levels) || levels[id] === 0) return false
        for (let back = 1; back <= ME_STRUCTURE.MIN_GAP; back++) {
            if (index - back >= 0 && order[index - back] === id) return false
        }
        counts.set(id, (counts.get(id) ?? 0) + 1)
    }
    return ME_SHAPES.every((shape) => (counts.get(shape.id) ?? 0) === levels[shape.id])
}

function exposureItems(rotation: MeRotation): MeExposureItem[] {
    const levels = meLevelsFor(rotation)
    return ME_SHAPES.flatMap((shape) => Array.from({ length: levels[shape.id] }, (_, copy) => ({ shapeId: shape.id, copy: copy + 1 })))
}

// never needed in practice (the seeded draw succeeds): a deterministic order
// that keeps the gap, the shape with the most remaining presentations first
function greedyExposureOrder(rotation: MeRotation): string[] {
    const remaining = new Map<string, number>(Object.entries(meLevelsFor(rotation)).filter(([, level]) => level > 0))
    const order: string[] = []
    while (order.length < ME_STRUCTURE.PRESENTATIONS) {
        const recent = order.slice(-ME_STRUCTURE.MIN_GAP)
        const next = [...remaining.entries()]
            .filter(([id, count]) => count > 0 && !recent.includes(id))
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
        if (!next) break
        order.push(next[0])
        remaining.set(next[0], next[1] - 1)
    }
    return order
}

export interface MePlan {
    rotation: MeRotation
    seed: number
    generatorVersion: string
    // the 40 exposure positions (shape ids) and the 12 rating positions
    exposure: string[]
    rating: string[]
    levels: Record<string, MeLevel>
}

const ORDER_ATTEMPTS = 20
// random swaps that mix a valid exposure order (see mixExposureOrder)
export const ME_MIX_PROPOSALS = 1500

// the shape at index differs from every shape up to MIN_GAP places before and after it
function keepsGap(order: readonly string[], index: number): boolean {
    const id = order[index]
    for (let back = 1; back <= ME_STRUCTURE.MIN_GAP; back++) {
        if (order[index - back] === id || order[index + back] === id) return false
    }
    return true
}

// A forward draw under the gap rule is not uniform over the valid orders:
// the draws that get through put the twice-shown shapes early (their mean
// place about 17.8 instead of 20.5). Random swaps of two places, each kept
// only when both places still keep the gap, are a symmetric proposal, so the
// orders they visit become uniform over every valid order; the 1500 swaps
// of a run mix the 40 places far beyond the start (tests: mean places of the
// 2x and 8x presentations 20.5).
function mixExposureOrder(order: readonly string[], random: () => number): string[] {
    const out = [...order]
    for (let step = 0; step < ME_MIX_PROPOSALS; step++) {
        const a = Math.min(out.length - 1, Math.floor(random() * out.length))
        const b = Math.min(out.length - 1, Math.floor(random() * out.length))
        if (a === b || out[a] === out[b]) continue
        ;[out[a], out[b]] = [out[b], out[a]]
        if (!keepsGap(out, a) || !keepsGap(out, b)) [out[a], out[b]] = [out[b], out[a]]
    }
    return out
}

// both orders of a run from one seed: a valid exposure order (a forward draw
// under the gap rule, checked, since arrangeSequence would fall back to a
// plain shuffle; drawn again from the same stream on failure), mixed by
// random swaps into a uniform draw of the valid orders, then the rating order
// as an independent shuffle of the twelve shapes
export function buildMePlan(rotation: MeRotation, seed: number = drawSeed()): MePlan {
    const random = seededRandom(seed)
    const items = exposureItems(rotation)
    let start: string[] | null = null
    for (let attempt = 0; attempt < ORDER_ATTEMPTS && start === null; attempt++) {
        const order = arrangeSequence(items, ME_EXPOSURE_CONSTRAINTS, random).map((item) => item.shapeId)
        if (isValidExposureOrder(order, rotation)) start = order
    }
    const exposure = mixExposureOrder(start ?? greedyExposureOrder(rotation), random)
    const rating = ME_SHAPES.map((shape) => shape.id)
    for (let index = rating.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[rating[index], rating[swap]] = [rating[swap], rating[index]]
    }
    return { rotation, seed, generatorVersion: ME_GENERATOR_VERSION, exposure, rating, levels: meLevelsFor(rotation) }
}

// the planned onsets of one exposure segment (from its first frame, in ms):
// LEAD_MS empty field, then per position SHAPE_MS shape and BLANK_MS blank.
// A segment begins at the start and again after a continued interruption,
// with the next planned position (nothing is repeated)
export type MeScheduleStep = { at: number; kind: "shape" | "blank"; position: number } | { at: number; kind: "end"; position: number }

export function meSegmentSchedule(firstPosition: number, total: number = ME_STRUCTURE.PRESENTATIONS): MeScheduleStep[] {
    const steps: MeScheduleStep[] = []
    let at = ME_TIMING.LEAD_MS
    for (let position = firstPosition; position <= total; position++) {
        steps.push({ at, kind: "shape", position })
        steps.push({ at: at + ME_TIMING.SHAPE_MS, kind: "blank", position })
        at += ME_TIMING.SHAPE_MS + ME_TIMING.BLANK_MS
    }
    steps.push({ at, kind: "end", position: total })
    return steps
}

// the nominal length of the whole exposure without interruptions (61 s)
export function meNominalExposureMs(): number {
    return ME_TIMING.LEAD_MS + ME_STRUCTURE.PRESENTATIONS * (ME_TIMING.SHAPE_MS + ME_TIMING.BLANK_MS)
}

// a measured shape duration outside 1000 +- 100 ms is a presentation fault
export function isShapeTimingFault(shownMs: number | null): boolean {
    return shownMs === null || !Number.isFinite(shownMs) || Math.abs(shownMs - ME_TIMING.SHAPE_MS) > ME_TIMING.SHAPE_TOLERANCE_MS
}

export function isMeRatingValue(value: unknown): value is number {
    return typeof value === "number" && (ME_RATING_VALUES as readonly number[]).includes(value)
}

// --- records -----------------------------------------------------------------------

// why the viewing phase was disturbed: the stage guard's causes (a hidden
// page, the window's width, the zoom, the pinch zoom, the orientation, the
// field's size or place), a window without the focus, or a shape duration
// off by more than 100 ms
export type MeDisturbanceReason = "hidden" | "blur" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "timing"
export type MeExposureOutcome = "ok" | "timing" | "interrupted"
export type MeInputMode = "pointer" | "key"

export const ME_REASON_CODES: Record<MeDisturbanceReason, string> = { hidden: "h", blur: "b", width: "w", zoom: "z", pinch: "p", orientation: "o", stage: "s", timing: "t" }
const CODE_REASONS: Record<string, MeDisturbanceReason> = Object.fromEntries(Object.entries(ME_REASON_CODES).map(([reason, code]) => [code, reason as MeDisturbanceReason]))

export function isGeometryReason(reason: MeDisturbanceReason): boolean {
    return reason === "width" || reason === "zoom" || reason === "pinch" || reason === "orientation" || reason === "stage"
}

export interface MeExposureRecord {
    kind: "exposure"
    // 1-based place in the 40 presentations
    position: number
    shapeId: string
    // the exposure segment it belongs to (1 = from the start, 2 = after the
    // first continued interruption, ...)
    segment: number
    // the measured time on screen: from the frame that showed it to the
    // frame that removed it (null when an interruption removed it)
    shownMs: number | null
    // ok; timing: shown, but off by more than 100 ms; interrupted: on screen
    // when the viewing phase was disturbed
    outcome: MeExposureOutcome
}

export interface MeDisturbance {
    // the position on screen, or the next planned one in the empty field
    position: number
    // the shape was on screen (else the empty field before or after it)
    duringShape: boolean
    reason: MeDisturbanceReason
}

export interface MeRatingRecord {
    kind: "rating"
    // 1-based place in the rating order
    order: number
    shapeId: string
    // the planned previous presentations
    level: MeLevel
    // 1 to 7, null when skipped
    rating: number | null
    skipped: boolean
    // from the page's appearance to Save or Skip
    rtMs: number | null
    mode: MeInputMode | null
    // the page was hidden or lost the focus while the rating was open (logged only)
    interruptions: number
    timestampIso: string
}

export interface MeEndRecord {
    kind: "end"
    rotation: MeRotation
    seed: number
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    // the planned orders
    exposureOrder: string[]
    ratingOrder: string[]
    disturbances: MeDisturbance[]
    // hidden pages or focus losses after the viewing phase (logged only)
    ratingInterruptions: number
    // this device started the viewing phase before in this session run
    repeat: boolean
    devicePixelRatio: number | null
}

export type MeRecord = MeExposureRecord | MeRatingRecord | MeEndRecord

// --- leaving the page ----------------------------------------------------------------

// One switch to another tab or app fires two events: the window's blur and,
// a moment later, the hidden page (Chrome's Page Lifecycle: active, passive,
// hidden), in some browsers the other way round. The tracker counts one
// "away" episode per leaving (the interruptions after the viewing phase) and
// says whether a hidden page follows a blur closely enough to be the same
// switch (the viewing phase then logs the hidden page as the reason). back()
// ends the episode once the page is visible and has the focus again.
export interface MeAwayTracker {
    leave: (kind: "blur" | "hidden", now: number) => { episode: boolean; hiddenAfterBlur: boolean }
    back: () => void
}

export function createMeAwayTracker(windowMs: number = ME_TIMING.BLUR_HIDDEN_MS): MeAwayTracker {
    let away = false
    let blurAt: number | null = null
    return {
        leave: (kind, now) => {
            const hiddenAfterBlur = kind === "hidden" && blurAt !== null && now - blurAt >= 0 && now - blurAt <= windowMs
            const episode = !away
            away = true
            if (kind === "blur" && episode) blurAt = now
            if (kind === "hidden") blurAt = null
            return { episode, hiddenAfterBlur }
        },
        back: () => {
            away = false
            blurAt = null
        }
    }
}

export function isMeExposure(record: MeRecord): record is MeExposureRecord {
    return record.kind === "exposure"
}

export function isMeRating(record: MeRecord): record is MeRatingRecord {
    return record.kind === "rating"
}

export function isMeEnd(record: MeRecord): record is MeEndRecord {
    return record.kind === "end"
}

// --- the summary ------------------------------------------------------------------

export interface MeSummary {
    rotation: MeRotation | null
    // a valid run: the comparison of the levels exists
    valid: boolean
    // the means of the four ratings per level and the differences, in
    // scale points (null unless valid)
    m0: number | null
    m2: number | null
    m8: number | null
    delta: number | null
    delta2: number | null
    exposureDisturbed: boolean
    ratingsComplete: boolean
    repeat: boolean
    // read by the server (qualityExclusion.ts): a repeat stays out of every
    // class figure; disturbed and incomplete runs stay counted without a value
    qualityExclude: boolean
    // presentations with an onset (of 40)
    exposurePresented: number
    disturbanceCount: number
    hiddenCount: number
    blurCount: number
    geometryCount: number
    // shapes shown more than 100 ms off 1000 ms
    timingFaults: number
    // the measured shape durations (ms)
    shapeMsMedian: number | null
    shapeMsMin: number | null
    shapeMsMax: number | null
    ratingsGiven: number
    ratingsSkipped: number
    ratingInterruptions: number
    ratingRtMedian: number | null
    keyRatings: number
    // every one of twelve ratings the same (valid data, counted)
    constantRater: boolean
    uiLanguage: string | null
    materialVersion: string
    generatorVersion: string | null
    seed: number | null
    // the planned exposure order as shape ids ("F05|F11|…", 159 characters;
    // never all digits, so a spreadsheet keeps it as text)
    exposureOrder: string | null
    // the measured durations per position in ms ("-" without one), comma-separated
    exposureMs: string | null
    // per position: v shown as planned, t off by more than 100 ms, x on
    // screen at a disturbance, . not shown
    exposureCodes: string | null
    // the rating order as shape ids ("F03|F09|…")
    ratingOrder: string | null
    // per shape in id order "id:level:rating:time" (rating 1-7, "-" skipped,
    // "." not reached; time in ms or "-"), e.g. "F01:8:6:2345"
    ratings: string | null
    // the disturbances in order: reason code and position ("h12,b30")
    disturbances: string | null
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

// the packed orders: shape ids joined by "|" (with letters, so a CSV opened
// in a spreadsheet keeps the leading zeros and every place)
function packOrder(ids: readonly string[]): string {
    return ids.join("|")
}

// "F05|F11" -> ["F05", "F11"]; [] for anything else
export function parseMeOrder(value: unknown): string[] {
    if (typeof value !== "string" || !/^F\d\d(\|F\d\d)*$/.test(value)) return []
    const ids = value.split("|")
    return ids.every((id) => meShapeById(id) !== undefined) ? ids : []
}

export interface MeRatingResult {
    id: string
    level: MeLevel
    rating: number | null
    outcome: "rated" | "skipped" | "notReached"
    rtMs: number | null
}

export function formatMeRatings(items: readonly MeRatingResult[]): string {
    return items.map((item) => `${item.id}:${item.level}:${item.outcome === "rated" && item.rating !== null ? item.rating : item.outcome === "skipped" ? "-" : "."}:${item.rtMs ?? "-"}`).join("|")
}

// the ratings string of a summary, shape by shape
export function parseMeRatings(value: unknown): MeRatingResult[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): MeRatingResult[] => {
        const match = /^(F\d\d):([028]):([1-7]|-|\.):(\d+|-)$/.exec(part)
        if (!match || !meShapeById(match[1])) return []
        const rated = /^[1-7]$/.test(match[3])
        return [{
            id: match[1],
            level: Number(match[2]) as MeLevel,
            rating: rated ? Number(match[3]) : null,
            outcome: rated ? "rated" : match[3] === "-" ? "skipped" : "notReached",
            rtMs: match[4] === "-" ? null : Number(match[4])
        }]
    })
}

export function parseMeDisturbances(value: unknown): Array<{ reason: MeDisturbanceReason; position: number }> {
    if (typeof value !== "string" || value === "") return []
    return value.split(",").flatMap((part) => {
        const match = /^([a-z])(\d+)$/.exec(part)
        const reason = match ? CODE_REASONS[match[1]] : undefined
        return match && reason ? [{ reason, position: Number(match[2]) }] : []
    })
}

const MAX_LOGGED_DISTURBANCES = 40

export function computeMereExposureSummary(records: readonly MeRecord[]): MeSummary {
    const end = records.find(isMeEnd) ?? null
    const exposures = records.filter(isMeExposure).sort((a, b) => a.position - b.position)
    const ratingRecords = records.filter(isMeRating)
    const rotation: MeRotation | null = end && isMeRotation(end.rotation) ? end.rotation : null
    const levels = rotation ? meLevelsFor(rotation) : null
    const disturbances = end?.disturbances ?? []
    const repeat = end?.repeat === true

    // one record per position; the planned order says which shape belongs there
    const planned = end?.exposureOrder ?? []
    const byPosition = new Map<number, MeExposureRecord>()
    for (const record of exposures) {
        if (!byPosition.has(record.position)) byPosition.set(record.position, record)
    }
    const actualCounts = new Map<string, number>()
    for (const record of byPosition.values()) actualCounts.set(record.shapeId, (actualCounts.get(record.shapeId) ?? 0) + 1)
    const exposurePresented = byPosition.size
    const orderMatches = planned.length === ME_STRUCTURE.PRESENTATIONS && planned.every((id, index) => byPosition.get(index + 1)?.shapeId === id)
    const countsMatch = levels !== null && ME_SHAPES.every((shape) => (actualCounts.get(shape.id) ?? 0) === levels[shape.id])
    const timingFaults = [...byPosition.values()].filter((record) => record.outcome === "timing").length
    const interruptedShapes = [...byPosition.values()].filter((record) => record.outcome === "interrupted").length
    const exposureDisturbed = disturbances.length > 0 || timingFaults > 0 || interruptedShapes > 0
        || exposurePresented !== ME_STRUCTURE.PRESENTATIONS || !orderMatches || !countsMatch

    // the ratings: one per shape (the first record of a shape counts)
    const ratingOf = new Map<string, MeRatingRecord>()
    for (const record of ratingRecords) {
        if (!ratingOf.has(record.shapeId)) ratingOf.set(record.shapeId, record)
    }
    const items: MeRatingResult[] = ME_SHAPES.map((shape) => {
        const record = ratingOf.get(shape.id)
        const rated = Boolean(record && !record.skipped && isMeRatingValue(record.rating))
        return {
            id: shape.id,
            level: levels ? levels[shape.id] : (record?.level ?? 0),
            rating: rated ? (record!.rating as number) : null,
            outcome: !record ? "notReached" : rated ? "rated" : "skipped",
            rtMs: record && typeof record.rtMs === "number" && Number.isFinite(record.rtMs) ? Math.round(record.rtMs) : null
        }
    })
    const given = items.filter((item) => item.rating !== null)
    const ratingsComplete = given.length === ME_STRUCTURE.SHAPES
    const valid = rotation !== null && !repeat && !exposureDisturbed && ratingsComplete

    const levelMean = (level: MeLevel) => round(meanOrNull(items.filter((item) => item.level === level && item.rating !== null).map((item) => item.rating as number)), 3)
    const m0 = valid ? levelMean(0) : null
    const m2 = valid ? levelMean(2) : null
    const m8 = valid ? levelMean(8) : null
    const shown = [...byPosition.values()].map((record) => record.shownMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const ratingTimes = given.map((item) => item.rtMs).filter((value): value is number => value !== null)

    return {
        rotation,
        valid,
        m0,
        m2,
        m8,
        delta: valid && m0 !== null && m8 !== null ? round(m8 - m0, 3) : null,
        delta2: valid && m0 !== null && m2 !== null ? round(m2 - m0, 3) : null,
        exposureDisturbed,
        ratingsComplete,
        repeat,
        qualityExclude: repeat,
        exposurePresented,
        disturbanceCount: disturbances.length,
        hiddenCount: disturbances.filter((item) => item.reason === "hidden").length,
        blurCount: disturbances.filter((item) => item.reason === "blur").length,
        geometryCount: disturbances.filter((item) => isGeometryReason(item.reason)).length,
        timingFaults,
        shapeMsMedian: round(medianOrNull(shown), 1),
        shapeMsMin: shown.length > 0 ? round(Math.min(...shown), 1) : null,
        shapeMsMax: shown.length > 0 ? round(Math.max(...shown), 1) : null,
        ratingsGiven: given.length,
        ratingsSkipped: items.filter((item) => item.outcome === "skipped").length,
        ratingInterruptions: end?.ratingInterruptions ?? 0,
        ratingRtMedian: round(medianOrNull(ratingTimes), 0),
        keyRatings: ratingRecords.filter((record) => !record.skipped && record.mode === "key").length,
        constantRater: ratingsComplete && given.every((item) => item.rating === given[0].rating),
        uiLanguage: end?.uiLanguage ?? null,
        materialVersion: end?.materialVersion ?? ME_MATERIAL_VERSION,
        generatorVersion: end?.generatorVersion ?? null,
        seed: end?.seed ?? null,
        exposureOrder: planned.length > 0 ? packOrder(planned) : null,
        exposureMs: planned.length > 0
            ? planned.map((_, index) => {
                const value = byPosition.get(index + 1)?.shownMs
                return typeof value === "number" && Number.isFinite(value) ? String(Math.round(value)) : "-"
            }).join(",")
            : null,
        exposureCodes: planned.length > 0
            ? planned.map((_, index) => {
                const record = byPosition.get(index + 1)
                return !record ? "." : record.outcome === "ok" ? "v" : record.outcome === "timing" ? "t" : "x"
            }).join("")
            : null,
        ratingOrder: end && end.ratingOrder.length > 0 ? packOrder(end.ratingOrder) : null,
        ratings: ratingRecords.length > 0 || end ? formatMeRatings(items) : null,
        disturbances: disturbances.length > 0 ? disturbances.slice(0, MAX_LOGGED_DISTURBANCES).map((item) => `${ME_REASON_CODES[item.reason]}${item.position}`).join(",") : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class -----------------------------------------------------------------------

// a valid personal difference (the hero's people; the three plot points rest
// on exactly these persons)
export function meValid(summary: Record<string, unknown>): boolean {
    return summary.valid === true && typeof summary.delta === "number" && Number.isFinite(summary.delta)
}

// the valid persons' ratings by shape and level ("0", "2", "8") for the
// per-shape overview; invalid runs give none
export function meItemValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: string; value: number }> {
    if (!meValid(summary)) return []
    return parseMeRatings(summary.ratings).flatMap((item) => (item.rating !== null ? [{ itemId: item.id, columnId: String(item.level), value: item.rating }] : []))
}

// --- rehearsal ----------------------------------------------------------------------------

// small fixed baseline differences between the shapes (the rehearsal only)
const SIMULATED_SHAPE_BASE: Record<string, number> = {
    F01: 0.2, F02: -0.3, F03: 0.1, F04: -0.1, F05: 0.3, F06: -0.2,
    F07: 0, F08: 0.2, F09: -0.3, F10: 0.1, F11: -0.1, F12: 0.1
}

// "Simulate class": fresh runs of the rotation the session assigned
// (applyAssignmentToSummary has set "rotation"): a personal level of liking,
// the shapes' small baseline differences and a personal gain after 2 and 8
// presentations (a small positive mean, reversed for some), integer ratings
// 1-7; now and then a disturbed viewing phase (a hidden page) or a skipped
// rating. Scored by the task's own summary, so the means, the differences,
// the validity and the strings agree.
export function reconcileSimulatedMereExposureSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const noise = (spread: number) => (random() + random() + random() - 1.5) * spread
    const rotation: MeRotation = isMeRotation(variant.rotation) ? variant.rotation : drawMeRotation(random)
    const plan = buildMePlan(rotation, drawSeed(random))
    const level = 3.9 + noise(1.4)
    const gain8 = 0.45 + noise(1.2)
    const gain2 = gain8 * (0.35 + random() * 0.4)
    const disturbedAt = random() < 0.1 ? 1 + Math.floor(random() * ME_STRUCTURE.PRESENTATIONS) : null
    const skipOrder = random() < 0.08 ? 1 + Math.floor(random() * ME_STRUCTURE.SHAPES) : null
    const records: MeRecord[] = plan.exposure.map((shapeId, index) => ({
        kind: "exposure",
        position: index + 1,
        shapeId,
        segment: disturbedAt !== null && index + 1 > disturbedAt ? 2 : 1,
        shownMs: disturbedAt === index + 1 ? null : Math.round((ME_TIMING.SHAPE_MS + noise(10)) * 10) / 10,
        outcome: disturbedAt === index + 1 ? "interrupted" : "ok"
    }))
    plan.rating.forEach((shapeId, index) => {
        const planned = plan.levels[shapeId]
        const gain = planned === 8 ? gain8 : planned === 2 ? gain2 : 0
        const value = Math.min(7, Math.max(1, Math.round(level + (SIMULATED_SHAPE_BASE[shapeId] ?? 0) + gain + noise(1.6))))
        const skipped = skipOrder === index + 1
        records.push({
            kind: "rating",
            order: index + 1,
            shapeId,
            level: planned,
            rating: skipped ? null : value,
            skipped,
            rtMs: Math.round(1800 + random() * 3500),
            mode: random() < 0.3 ? "key" : "pointer",
            interruptions: 0,
            timestampIso: new Date(0).toISOString()
        })
    })
    records.push({
        kind: "end",
        rotation,
        seed: plan.seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: ME_MATERIAL_VERSION,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "de",
        exposureOrder: plan.exposure,
        ratingOrder: plan.rating,
        disturbances: disturbedAt !== null ? [{ position: disturbedAt, duringShape: true, reason: "hidden" }] : [],
        ratingInterruptions: 0,
        repeat: false,
        devicePixelRatio: null
    })
    return { ...variant, ...computeMereExposureSummary(records) }
}
