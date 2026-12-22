// Choosing a room (mouselab_search, v0.20.5): the plan of a run, the records,
// the measures of the information search, the tokens, the per-person summary,
// the class readers of the presenter and the panel, and the rehearsal
// reconciler. Pure (no React, no DOM), so the tests and the simulation reach it.
//
// The plan: one seed per run (taskSequence.ts seededRandom) mixes the order of
// the four details (one of 24, the same on all four boards) and, per board,
// the rooms over the places A, B (A-E); the letters belong to the places, not
// to the rooms. The server's `order` puts the boards into the decisions
// (SLLS: S1, L1, L2, S2; LSSL: L1, S1, S2, L2), its `layout` shows the rooms as
// rows or as columns. The practice board is fixed (café A on top or on the
// left, price before travel).
//
// The measures follow the specification (and Payne, 1976): per decision the
// openings in their order; a step between two consecutive openings is a room
// step (same room, other detail), a detail step (same detail, other room), a
// change (both differ) or a repeat (the same field). The search index of a
// size pools the two decisions: (room steps - detail steps) / (sum of both),
// null below 3 such steps; its value for a random order of the same openings
// is the ratio of the expected room and detail steps of a random permutation
// (E = sum over ordered pairs of different fields of c(x) c(y) / n), null
// whenever the index is null.

import {
    MLS_DEVICE_MATERIAL,
    MLS_LAYOUTS,
    MLS_MATERIAL_VERSIONS,
    MLS_ORDERS,
    MLS_STRUCTURE,
    MLS_TIMING,
    mlsHeadlineValue,
    mlsLargeShare,
    mlsQualifies,
    mlsSmallShare
} from "./taskMetadata"
import { drawSeed, isSeed, seededRandom } from "./taskSequence"
import {
    MLS_ATTRS,
    MLS_BOARD_IDS,
    MLS_BOARDS,
    MLS_LETTERS,
    isMlsAttr,
    isMlsBoardId,
    mlsBoardSize,
    mlsRoomCount,
    mlsScaledSums,
    roundHalfAway,
    type MlsAttr,
    type MlsBoardId,
    type MlsLanguage,
    type MlsSize
} from "./mouselabSearchMaterials"

export { mlsHeadlineValue, mlsLargeShare, mlsQualifies, mlsSmallShare }
export { MLS_DEVICE_MATERIAL }

export type MlsLayout = (typeof MLS_LAYOUTS)[number]
export type MlsOrder = (typeof MLS_ORDERS)[number]
// how a field was opened: the pointerType of the last pointerdown on it, else
// a key or assistive technology
export type MlsMethod = "mouse" | "touch" | "pen" | "key"
export const MLS_METHODS: readonly MlsMethod[] = ["mouse", "touch", "pen", "key"]
// why an open field closed: another field opened, the same field again, Save
// choice, the End task dialog, the page was hidden
export type MlsCloseReason = "next" | "same" | "save" | "end" | "hidden"
export type MlsAbortPhase = "practice" | "transition" | "decision1" | "decision2" | "decision3" | "decision4"
// the search extent of a decision: e every field, r every room but not every
// field, m at least one room without an opened field, n no field
export type MlsSearchType = "e" | "r" | "m" | "n"
export const MLS_SEARCH_TYPES: readonly MlsSearchType[] = ["e", "r", "m", "n"]

export function isMlsLayout(value: unknown): value is MlsLayout {
    return typeof value === "string" && (MLS_LAYOUTS as readonly string[]).includes(value)
}

export function isMlsOrder(value: unknown): value is MlsOrder {
    return typeof value === "string" && (MLS_ORDERS as readonly string[]).includes(value)
}

// the server's levels, or a draw where there is none (/try draws before the
// runner mounts; this only covers a page from before the design)
export function mlsAssignmentFrom(assignment: Record<string, string> | null | undefined, random: () => number = Math.random): { layout: MlsLayout; order: MlsOrder } {
    const layout = isMlsLayout(assignment?.layout) ? assignment.layout : random() < 0.5 ? "rows" : "cols"
    const order = isMlsOrder(assignment?.order) ? assignment.order : random() < 0.5 ? "SLLS" : "LSSL"
    return { layout, order }
}

// the boards of the four decisions
export const MLS_SLOT_BOARDS: Readonly<Record<MlsOrder, readonly MlsBoardId[]>> = {
    SLLS: ["S1", "L1", "L2", "S2"],
    LSSL: ["L1", "S1", "S2", "L2"]
}

// --- the plan ---------------------------------------------------------------------

export interface MlsPlan {
    seed: number
    // the detail codes in screen order (rows: the columns left to right; cols: the rows top to bottom)
    attributeOrder: MlsAttr[]
    // per board the room ids in the order of the places A, B, ...
    roomOrders: Record<MlsBoardId, number[]>
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const other = Math.floor(random() * (index + 1))
        const kept = copy[index]
        copy[index] = copy[other]
        copy[other] = kept
    }
    return copy
}

export function mlsPlan(seed: number): MlsPlan {
    const random = seededRandom(seed)
    const attributeOrder = shuffled(MLS_ATTRS, random)
    const roomOrders = {} as Record<MlsBoardId, number[]>
    for (const id of MLS_BOARD_IDS) {
        roomOrders[id] = shuffled(Array.from({ length: mlsRoomCount(id) }, (_, index) => index + 1), random)
    }
    return { seed, attributeOrder, roomOrders }
}

// "S1:21|S2:12|L1:31524|L2:45213"
export function mlsRoomOrderText(roomOrders: Readonly<Record<MlsBoardId, readonly number[]>>): string {
    return MLS_BOARD_IDS.map((id) => `${id}:${roomOrders[id].join("")}`).join("|")
}

// back from the summary's text; null unless every board has a permutation of its rooms
export function mlsParseRoomOrder(value: unknown): Record<MlsBoardId, number[]> | null {
    if (typeof value !== "string") return null
    const result = {} as Record<MlsBoardId, number[]>
    for (const part of value.split("|")) {
        const [id, rooms] = part.split(":")
        if (!isMlsBoardId(id) || typeof rooms !== "string") return null
        const ids = rooms.split("").map(Number)
        const count = mlsRoomCount(id)
        if (ids.length !== count || new Set(ids).size !== count || !ids.every((roomId) => roomId >= 1 && roomId <= count)) return null
        result[id] = ids
    }
    return MLS_BOARD_IDS.every((id) => result[id]) ? result : null
}

// "TRLS" back to codes; null unless a permutation of the four details
export function mlsParseAttributeOrder(value: unknown): MlsAttr[] | null {
    if (typeof value !== "string" || value.length !== MLS_ATTRS.length) return null
    const codes = value.split("")
    return codes.every(isMlsAttr) && new Set(codes).size === MLS_ATTRS.length ? (codes as MlsAttr[]) : null
}

// the letter of a room on a board (its place), or null
export function mlsLetterOf(roomOrder: readonly number[], roomId: number): string | null {
    const place = roomOrder.indexOf(roomId)
    return place >= 0 ? MLS_LETTERS[place] : null
}

// --- records ------------------------------------------------------------------------

export interface MlsOpening {
    // the room's id on the board (1-5) and the detail
    room: number
    attr: MlsAttr
    // performance.now() of the press that opened and of the moment it closed
    openAt: number
    closeAt: number
    closeBy: MlsCloseReason
    method: MlsMethod
}

export interface MlsPracticeRecord {
    kind: "practice"
    // the practice is not a scored decision (trialCount.ts leaves it out)
    isPractice: true
    openings: number
    // from the board's first painted frame to Save choice
    ms: number
}

export interface MlsBoardRecord {
    kind: "board"
    slot: number
    board: MlsBoardId
    rooms: number
    layout: MlsLayout
    roomOrder: number[]
    attributeOrder: string
    // the board's first painted frame
    onset: number
    openings: MlsOpening[]
    // the chosen room's id
    choice: number
    choiceChanges: number
    savedAt: number
    // the time the page was hidden during this decision
    hiddenMs: number
}

export interface MlsEndRecord {
    kind: "end"
    language: MlsLanguage
    materialVersion: string
    seed: number
    layout: MlsLayout
    order: MlsOrder
    attributeOrder: string
    repeat: boolean
    deviceSeenBefore: boolean
    skipped: boolean
    aborted: boolean
    abortPhase: MlsAbortPhase | null
}

export type MlsRecord = MlsPracticeRecord | MlsBoardRecord | MlsEndRecord

// --- the measures of one decision --------------------------------------------------------

export type MlsStep = "room" | "detail" | "change" | "repeat"

const fieldKey = (room: number, attr: string) => `${room}${attr}`

export function mlsStepOf(a: { room: number; attr: string }, b: { room: number; attr: string }): MlsStep {
    if (a.room === b.room && a.attr === b.attr) return "repeat"
    if (a.room === b.room) return "room"
    if (a.attr === b.attr) return "detail"
    return "change"
}

export interface MlsBoardMeasures {
    opens: number
    // distinct fields with at least one opening
    opened: number
    roomSteps: number
    detailSteps: number
    // the expected room and detail steps of a random order of the same openings
    expectedRoom: number
    expectedDetail: number
    // per room (by id, 1-based order) the share of its four fields opened (0-100)
    roomShares: number[]
    fullRooms: number
    // population SD of roomShares (points)
    spread: number
    type: MlsSearchType
}

export function mlsBoardMeasures(rooms: number, openings: ReadonlyArray<{ room: number; attr: string }>): MlsBoardMeasures {
    const counts = new Map<string, { room: number; attr: string; count: number }>()
    for (const opening of openings) {
        const key = fieldKey(opening.room, opening.attr)
        const entry = counts.get(key)
        if (entry) entry.count += 1
        else counts.set(key, { room: opening.room, attr: opening.attr, count: 1 })
    }
    let roomSteps = 0
    let detailSteps = 0
    for (let index = 1; index < openings.length; index++) {
        const step = mlsStepOf(openings[index - 1], openings[index])
        if (step === "room") roomSteps += 1
        else if (step === "detail") detailSteps += 1
    }
    const n = openings.length
    let expectedRoom = 0
    let expectedDetail = 0
    if (n >= 2) {
        const fields = [...counts.values()]
        for (const x of fields) {
            for (const y of fields) {
                if (x === y) continue
                const step = mlsStepOf(x, y)
                if (step === "room") expectedRoom += (x.count * y.count) / n
                else if (step === "detail") expectedDetail += (x.count * y.count) / n
            }
        }
    }
    const roomShares = Array.from({ length: rooms }, (_, index) => {
        const opened = MLS_ATTRS.filter((attr) => counts.has(fieldKey(index + 1, attr))).length
        return (100 * opened) / MLS_STRUCTURE.DETAILS
    })
    const mean = roomShares.reduce((sum, value) => sum + value, 0) / rooms
    const spread = Math.sqrt(roomShares.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / rooms)
    const fullRooms = roomShares.filter((share) => share === 100).length
    const opened = counts.size
    const type: MlsSearchType = n === 0 ? "n" : opened === rooms * MLS_STRUCTURE.DETAILS ? "e" : roomShares.every((share) => share > 0) ? "r" : "m"
    return { opens: n, opened, roomSteps, detailSteps, expectedRoom, expectedDetail, roomShares, fullRooms, spread, type }
}

// --- tokens ------------------------------------------------------------------------------

// an opening's time in steps of 100 ms (0-35, the last one 3.5 s or more)
export function mlsDurationStep(ms: number): number {
    if (!Number.isFinite(ms) || ms <= 0) return 0
    return Math.min(35, Math.floor(ms / 100))
}

// three characters per opening: the room id, the detail, the time step in
// base 36; at most TOKEN_CAP openings, then "+"
export function mlsEncodeToken(openings: ReadonlyArray<{ room: number; attr: string; openAt: number; closeAt: number }>): string {
    const kept = openings.slice(0, MLS_STRUCTURE.TOKEN_CAP)
    const text = kept.map((opening) => `${opening.room}${opening.attr}${mlsDurationStep(opening.closeAt - opening.openAt).toString(36)}`).join("")
    return openings.length > MLS_STRUCTURE.TOKEN_CAP ? `${text}+` : text
}

export interface MlsTokenOpening {
    room: number
    attr: MlsAttr
    step: number
}

// a token back into its openings; null for anything that is not one
export function mlsDecodeToken(value: unknown): { openings: MlsTokenOpening[]; truncated: boolean } | null {
    if (typeof value !== "string") return null
    const truncated = value.endsWith("+")
    const body = truncated ? value.slice(0, -1) : value
    if (body.length % 3 !== 0) return null
    const openings: MlsTokenOpening[] = []
    for (let index = 0; index < body.length; index += 3) {
        const room = Number(body[index])
        const attr = body[index + 1]
        const step = parseInt(body[index + 2], 36)
        if (!Number.isInteger(room) || room < 1 || room > 5 || !isMlsAttr(attr) || !Number.isFinite(step)) return null
        openings.push({ room, attr, step })
    }
    return { openings, truncated }
}

// --- the summary ------------------------------------------------------------------------------

export interface MouselabSearchSummary {
    language: MlsLanguage | null
    materialVersion: string | null
    seed: number | null
    layout: MlsLayout | null
    order: MlsOrder | null
    attributeOrder: string | null
    roomOrder: string | null
    seqS1: string | null
    seqS2: string | null
    seqL1: string | null
    seqL2: string | null
    choices: string
    boardMs: string
    searchTypes: string
    depthSmall: number | null
    depthLarge: number | null
    depthDiff: number | null
    opensSmall: number | null
    opensLarge: number | null
    reopenShare: number | null
    fullRoomsSmall: number | null
    fullRoomsLarge: number | null
    sdRoomsSmall: number | null
    sdRoomsLarge: number | null
    siSmall: number | null
    siLarge: number | null
    chanceSiSmall: number | null
    chanceSiLarge: number | null
    msSmall: number | null
    msLarge: number | null
    openMsMedian: number | null
    boardsDone: number
    complete: boolean
    skipped: boolean
    aborted: boolean
    abortPhase: MlsAbortPhase | null
    noSearchBoards: number
    headlineValid: boolean
    repeat: boolean
    deviceSeenBefore: boolean
    inputMethod: MlsMethod | "mixed" | null
    hiddenMs: number | null
    practiceOpenings: number | null
    qualityExclude: boolean
    suspectCount: number
    timeoutRate: number
}

export const MLS_SUMMARY_KEYS: readonly (keyof MouselabSearchSummary)[] = [
    "language", "materialVersion", "seed", "layout", "order", "attributeOrder", "roomOrder",
    "seqS1", "seqS2", "seqL1", "seqL2", "choices", "boardMs", "searchTypes",
    "depthSmall", "depthLarge", "depthDiff", "opensSmall", "opensLarge", "reopenShare",
    "fullRoomsSmall", "fullRoomsLarge", "sdRoomsSmall", "sdRoomsLarge", "siSmall", "siLarge", "chanceSiSmall", "chanceSiLarge",
    "msSmall", "msLarge", "openMsMedian", "boardsDone", "complete", "skipped", "aborted", "abortPhase",
    "noSearchBoards", "headlineValid", "repeat", "deviceSeenBefore", "inputMethod", "hiddenMs", "practiceOpenings",
    "qualityExclude", "suspectCount", "timeoutRate"
]

const round1 = (value: number) => roundHalfAway(value, 1)
const round2 = (value: number) => roundHalfAway(value, 2)

function median(values: readonly number[]): number | null {
    if (values.length === 0) return null
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

const SIZE_BOARDS: Readonly<Record<MlsSize, readonly MlsBoardId[]>> = { small: ["S1", "S2"], large: ["L1", "L2"] }
const SIZE_FIELDS: Readonly<Record<MlsSize, number>> = { small: MLS_STRUCTURE.SMALL_FIELDS, large: MLS_STRUCTURE.LARGE_FIELDS }

// the index of pooled steps, null below the minimum
export function mlsSearchIndex(roomSteps: number, detailSteps: number): number | null {
    const total = roomSteps + detailSteps
    return total >= MLS_STRUCTURE.SI_MIN_STEPS ? (roomSteps - detailSteps) / total : null
}

export function computeMouselabSearchSummary(records: readonly MlsRecord[]): MouselabSearchSummary {
    const end = records.find((record): record is MlsEndRecord => record.kind === "end") ?? null
    const practice = records.find((record): record is MlsPracticeRecord => record.kind === "practice") ?? null
    const boards = new Map<MlsBoardId, MlsBoardRecord>()
    for (const record of records) {
        if (record.kind === "board" && isMlsBoardId(record.board) && !boards.has(record.board)) boards.set(record.board, record)
    }
    const measures = new Map<MlsBoardId, MlsBoardMeasures>()
    for (const [id, record] of boards) measures.set(id, mlsBoardMeasures(mlsRoomCount(id), record.openings))

    const seed = end && isSeed(end.seed) ? end.seed : null
    const plan = seed === null ? null : mlsPlan(seed)
    const repeat = end?.repeat === true
    const skipped = end?.skipped === true
    const aborted = end?.aborted === true
    const boardsDone = boards.size
    const complete = !skipped && !aborted && boardsDone === MLS_STRUCTURE.DECISIONS
    const perBoard = (text: (id: MlsBoardId) => string | null) => MLS_BOARD_IDS.map((id) => `${id}:${text(id) ?? "-"}`).join("|")
    const both = (size: MlsSize) => SIZE_BOARDS[size].every((id) => boards.has(id))
    const sizeMeasures = (size: MlsSize) => SIZE_BOARDS[size].map((id) => measures.get(id) as MlsBoardMeasures)

    const depth = (size: MlsSize) => (both(size) ? (100 * sizeMeasures(size).reduce((sum, entry) => sum + entry.opened, 0)) / SIZE_FIELDS[size] : null)
    const opens = (size: MlsSize) => (both(size) ? round1(sizeMeasures(size).reduce((sum, entry) => sum + entry.opens, 0) / 2) : null)
    const fullRooms = (size: MlsSize) => (both(size) ? round1((100 * sizeMeasures(size).reduce((sum, entry) => sum + entry.fullRooms, 0)) / (2 * (size === "small" ? MLS_STRUCTURE.SMALL_ROOMS : MLS_STRUCTURE.LARGE_ROOMS))) : null)
    const spread = (size: MlsSize) => (both(size) ? round1(sizeMeasures(size).reduce((sum, entry) => sum + entry.spread, 0) / 2) : null)
    const indices = (size: MlsSize): { si: number | null; chance: number | null } => {
        if (!both(size)) return { si: null, chance: null }
        const entries = sizeMeasures(size)
        const si = mlsSearchIndex(entries.reduce((sum, entry) => sum + entry.roomSteps, 0), entries.reduce((sum, entry) => sum + entry.detailSteps, 0))
        if (si === null) return { si: null, chance: null }
        const expectedRoom = entries.reduce((sum, entry) => sum + entry.expectedRoom, 0)
        const expectedDetail = entries.reduce((sum, entry) => sum + entry.expectedDetail, 0)
        const total = expectedRoom + expectedDetail
        return { si: round2(si), chance: total > 0 ? round2((expectedRoom - expectedDetail) / total) : null }
    }
    const ms = (size: MlsSize) => (both(size) ? Math.round(SIZE_BOARDS[size].reduce((sum, id) => sum + ((boards.get(id) as MlsBoardRecord).savedAt - (boards.get(id) as MlsBoardRecord).onset), 0) / 2) : null)

    const depthSmall = depth("small")
    const depthLarge = depth("large")
    const allOpenings = [...boards.values()].flatMap((record) => record.openings)
    const totalOpens = allOpenings.length
    const totalOpened = [...measures.values()].reduce((sum, entry) => sum + entry.opened, 0)
    const durations = allOpenings.map((opening) => opening.closeAt - opening.openAt).filter((value) => Number.isFinite(value) && value >= 0)
    const openMedian = median(durations)
    const methodCounts = MLS_METHODS.map((method) => allOpenings.filter((opening) => opening.method === method).length)
    const topMethod = methodCounts.indexOf(Math.max(...methodCounts))
    const inputMethod = totalOpens === 0 ? null : methodCounts[topMethod] >= MLS_STRUCTURE.INPUT_SHARE * totalOpens ? MLS_METHODS[topMethod] : "mixed"
    const noSearchBoards = [...measures.values()].filter((entry) => entry.opens === 0).length
    const small = indices("small")
    const large = indices("large")
    const token = (id: MlsBoardId) => (boards.has(id) ? mlsEncodeToken((boards.get(id) as MlsBoardRecord).openings) : null)
    const headlineValid = complete && noSearchBoards === 0 && !repeat && !aborted

    return {
        language: end ? end.language : null,
        materialVersion: end ? end.materialVersion : null,
        seed,
        layout: end && isMlsLayout(end.layout) ? end.layout : null,
        order: end && isMlsOrder(end.order) ? end.order : null,
        attributeOrder: end && typeof end.attributeOrder === "string" ? end.attributeOrder : plan ? plan.attributeOrder.join("") : null,
        roomOrder: plan ? mlsRoomOrderText(plan.roomOrders) : null,
        seqS1: token("S1"),
        seqS2: token("S2"),
        seqL1: token("L1"),
        seqL2: token("L2"),
        choices: perBoard((id) => (boards.has(id) ? String((boards.get(id) as MlsBoardRecord).choice) : null)),
        boardMs: perBoard((id) => (boards.has(id) ? String(Math.round((boards.get(id) as MlsBoardRecord).savedAt - (boards.get(id) as MlsBoardRecord).onset)) : null)),
        searchTypes: perBoard((id) => measures.get(id)?.type ?? null),
        // exact: the shares are multiples of 6.25 (of 16) and 2.5 (of 40),
        // their difference a multiple of 1.25, so two decimals lose nothing
        // and the mean of the CSV's depthDiff is the dashboard's main value
        depthSmall: depthSmall === null ? null : round2(depthSmall),
        depthLarge: depthLarge === null ? null : round2(depthLarge),
        depthDiff: complete && depthSmall !== null && depthLarge !== null ? round2(depthLarge - depthSmall) : null,
        opensSmall: opens("small"),
        opensLarge: opens("large"),
        reopenShare: totalOpens > 0 ? round1((100 * (totalOpens - totalOpened)) / totalOpens) : null,
        fullRoomsSmall: fullRooms("small"),
        fullRoomsLarge: fullRooms("large"),
        sdRoomsSmall: spread("small"),
        sdRoomsLarge: spread("large"),
        siSmall: small.si,
        siLarge: large.si,
        chanceSiSmall: small.chance,
        chanceSiLarge: large.chance,
        msSmall: ms("small"),
        msLarge: ms("large"),
        openMsMedian: openMedian === null ? null : Math.round(openMedian),
        boardsDone,
        complete,
        skipped,
        aborted,
        abortPhase: aborted ? (end?.abortPhase ?? null) : null,
        noSearchBoards,
        headlineValid,
        repeat,
        deviceSeenBefore: end?.deviceSeenBefore === true,
        inputMethod,
        hiddenMs: boardsDone > 0 ? Math.round([...boards.values()].reduce((sum, record) => sum + (Number.isFinite(record.hiddenMs) ? record.hiddenMs : 0), 0)) : null,
        practiceOpenings: practice ? practice.openings : null,
        qualityExclude: repeat || skipped || aborted || !complete,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the own result -----------------------------------------------------------------------------

// The three share tiles of the own result in whole numbers: both shares
// rounded (half away from zero), the difference as the difference of the two
// rounded tiles, so the shown numbers always add up (13 of 16 and 27 of 40:
// 81 %, 68 %, -13 points, not the -14 of the exact -13.75). The CSV and the
// class figures keep the exact depthDiff.
export function mlsResultTiles(summary: Record<string, unknown>): { small: number | null; large: number | null; difference: number | null } {
    const whole = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? roundHalfAway(value, 0) : null)
    const small = whole(summary.depthSmall)
    const large = whole(summary.depthLarge)
    const exact = whole(summary.depthDiff)
    return { small, large, difference: exact === null || small === null || large === null ? null : large - small }
}

// The note "chose without opening a field" names the table of search
// extent, which holds the counted runs only: so it shows for a counted run
// (not repeated, not ended early, not skipped, complete) with such a choice;
// an excluded run already has its own note.
export function mlsShowsNoSearchNote(summary: Record<string, unknown>): boolean {
    if (summary.qualityExclude === true || summary.aborted === true || summary.repeat === true || summary.skipped === true) return false
    return typeof summary.noSearchBoards === "number" && summary.noSearchBoards > 0
}

// --- class readers ------------------------------------------------------------------------------

// "S1:e|S2:r|L1:m|L2:-" -> per board its letter or null
export function mlsPerBoard(value: unknown): Partial<Record<MlsBoardId, string>> {
    const result: Partial<Record<MlsBoardId, string>> = {}
    if (typeof value !== "string") return result
    for (const part of value.split("|")) {
        const [id, entry] = part.split(":")
        if (isMlsBoardId(id) && typeof entry === "string" && entry !== "-" && entry !== "") result[id] = entry
    }
    return result
}

// a person's decisions of a size per search extent (0-2 each)
export function mlsSearchTypeCounts(summary: Record<string, unknown>, size: MlsSize): Record<MlsSearchType, number> {
    const types = mlsPerBoard(summary.searchTypes)
    const counts: Record<MlsSearchType, number> = { e: 0, r: 0, m: 0, n: 0 }
    for (const id of SIZE_BOARDS[size]) {
        const type = types[id]
        if (type === "e" || type === "r" || type === "m" || type === "n") counts[type] += 1
    }
    return counts
}

const TOKEN_KEYS: Readonly<Record<MlsBoardId, string>> = { S1: "seqS1", S2: "seqS2", L1: "seqL1", L2: "seqL2" }

export function mlsTokenOf(summary: Record<string, unknown>, board: MlsBoardId): { openings: MlsTokenOpening[]; truncated: boolean } | null {
    return mlsDecodeToken(summary[TOKEN_KEYS[board]])
}

// the share (0, 50, 100) of a person's two decisions of a size whose first
// opening was this detail; null without a first opening in both
export function mlsFirstDetailShare(summary: Record<string, unknown>, size: MlsSize, attr: MlsAttr): number | null {
    const firsts = SIZE_BOARDS[size].map((id) => mlsTokenOf(summary, id)?.openings[0]?.attr ?? null)
    if (firsts.some((first) => first === null)) return null
    return (100 * firsts.filter((first) => first === attr).length) / firsts.length
}

// the decisions of a person whose first opening was the top-left field
// (place A with the first detail of the screen, in both layouts)
export function mlsTopLeftCounts(summary: Record<string, unknown>): { hits: number; decisions: number } {
    const rooms = mlsParseRoomOrder(summary.roomOrder)
    const details = mlsParseAttributeOrder(summary.attributeOrder)
    let hits = 0
    let decisions = 0
    if (!rooms || !details) return { hits, decisions }
    for (const id of MLS_BOARD_IDS) {
        const first = mlsTokenOf(summary, id)?.openings[0]
        if (!first) continue
        decisions += 1
        if (first.room === rooms[id][0] && first.attr === details[0]) hits += 1
    }
    return { hits, decisions }
}

// tokens that end with "+" (more than TOKEN_CAP openings)
export function mlsTruncatedCount(summary: Record<string, unknown>): number {
    return MLS_BOARD_IDS.filter((id) => mlsTokenOf(summary, id)?.truncated === true).length
}

// the persons of the headline per layout
export function mlsLayoutCounts(summaries: ReadonlyArray<Record<string, unknown>>): { rows: number; cols: number } {
    const persons = summaries.filter((summary) => mlsHeadlineValue(summary) !== null)
    return { rows: persons.filter((summary) => summary.layout === "rows").length, cols: persons.filter((summary) => summary.layout === "cols").length }
}

// a person in the figure "Search direction": in the headline, with an index for both sizes
export function mlsDirectionQualifies(summary: Record<string, unknown>): boolean {
    const finite = (value: unknown) => typeof value === "number" && Number.isFinite(value)
    return mlsQualifies(summary) && finite(summary.siSmall) && finite(summary.siLarge)
}

// --- the panel "Class search map" ------------------------------------------------------------------

export interface MlsPanelBoard {
    // opened[z][m]: persons who opened room z + 1 with detail m (R, T, S, L) at least once
    opened: number[][]
    // chosen[z]: persons who chose room z + 1
    chosen: number[]
}

export interface MlsPanelData {
    n: number
    boards: { L1: MlsPanelBoard; L2: MlsPanelBoard }
    languages: { de: number; en: number }
}

const emptyPanelBoard = (): MlsPanelBoard => ({
    opened: Array.from({ length: MLS_STRUCTURE.LARGE_ROOMS }, () => MLS_ATTRS.map(() => 0)),
    chosen: Array.from({ length: MLS_STRUCTURE.LARGE_ROOMS }, () => 0)
})

// over the counted persons of the headline only (panelData also receives the
// excluded runs and filters itself); no name, no device, no time
export function mlsPanelData(runs: { counted: ReadonlyArray<Record<string, unknown>>; excluded?: ReadonlyArray<Record<string, unknown>> }): MlsPanelData {
    const persons = runs.counted.filter((summary) => mlsHeadlineValue(summary) !== null)
    const data: MlsPanelData = { n: persons.length, boards: { L1: emptyPanelBoard(), L2: emptyPanelBoard() }, languages: { de: 0, en: 0 } }
    for (const summary of persons) {
        if (summary.language === "de") data.languages.de += 1
        else data.languages.en += 1
        const choices = mlsPerBoard(summary.choices)
        for (const id of ["L1", "L2"] as const) {
            const board = data.boards[id]
            const token = mlsTokenOf(summary, id)
            const seen = new Set<string>()
            for (const opening of token?.openings ?? []) {
                const key = fieldKey(opening.room, opening.attr)
                if (seen.has(key)) continue
                seen.add(key)
                board.opened[opening.room - 1][MLS_ATTRS.indexOf(opening.attr)] += 1
            }
            const chosen = Number(choices[id])
            if (Number.isInteger(chosen) && chosen >= 1 && chosen <= MLS_STRUCTURE.LARGE_ROOMS) board.chosen[chosen - 1] += 1
        }
    }
    return data
}

// the panel's data back from a snapshot; null unless it has the shape above
export function readMlsPanelData(data: unknown): MlsPanelData | null {
    if (!data || typeof data !== "object") return null
    const value = data as Partial<MlsPanelData>
    const boardOf = (board: unknown): MlsPanelBoard | null => {
        if (!board || typeof board !== "object") return null
        const entry = board as Partial<MlsPanelBoard>
        if (!Array.isArray(entry.opened) || !Array.isArray(entry.chosen) || entry.opened.length !== MLS_STRUCTURE.LARGE_ROOMS || entry.chosen.length !== MLS_STRUCTURE.LARGE_ROOMS) return null
        const opened = entry.opened.map((row) => (Array.isArray(row) && row.length === MLS_ATTRS.length ? row.map((count) => Number(count) || 0) : null))
        if (opened.some((row) => row === null)) return null
        return { opened: opened as number[][], chosen: entry.chosen.map((count) => Number(count) || 0) }
    }
    const L1 = boardOf(value.boards?.L1)
    const L2 = boardOf(value.boards?.L2)
    if (!L1 || !L2) return null
    return { n: Number(value.n) || 0, boards: { L1, L2 }, languages: { de: Number(value.languages?.de) || 0, en: Number(value.languages?.en) || 0 } }
}

// --- rehearsal ------------------------------------------------------------------------------------

// the specification's simulation assumptions (not an expected class pattern;
// the same as the planning script work49/sim49_plan.py)
export const MLS_SIMULATION = {
    styles: ["room", "detail", "screen", "reading"] as const,
    // per person: stops early on every board, keeping 45-90 % of the openings
    early: 0.25,
    earlyKeep: [0.45, 0.9] as const,
    // room-wise with 5 rooms: from the fourth room on, only 1-2 details
    roomShort: 0.35,
    // after every opening from the third on: a field opened before, again
    reopen: 0.1,
    // two neighbouring openings swapped
    swap: 0.08,
    // reading order with 5 rooms: stops after 60-100 %
    readingKeep: [0.6, 1] as const,
    openMs: [300, 1500] as const,
    // the time of a decision: per opening plus a base
    perOpeningMs: 1200,
    baseMs: [4000, 7000] as const,
    // with this chance the room with the highest scaled sum among the rooms
    // with all four details opened, else a random opened room
    bestChoice: 0.6,
    noOpening: 0.01,
    hidden: 0.02,
    hiddenMs: [2000, 20000] as const,
    touch: 0.6,
    practiceOpenings: [1, 4] as const
} as const

const between = (random: () => number, [low, high]: readonly [number, number]) => low + (random() * (high - low))
const pick = <T>(random: () => number, items: readonly T[]): T => items[Math.min(items.length - 1, Math.floor(random() * items.length))]

type Cell = [number, number] // [place index, detail index of MLS_ATTRS]

// one board's openings as [place, detail] cells, the planning model's rules
function simulatedCells(random: () => number, rooms: number, layout: MlsLayout, style: (typeof MLS_SIMULATION.styles)[number], early: boolean, screenDetails: readonly number[], importance: readonly number[]): Cell[] {
    const sim = MLS_SIMULATION
    let cells: Cell[] = []
    const roomWise = () => {
        for (let place = 0; place < rooms; place++) for (const detail of screenDetails) cells.push([place, detail])
    }
    const detailWise = (details: readonly number[]) => {
        for (const detail of details) for (let place = 0; place < rooms; place++) cells.push([place, detail])
    }
    if (style === "room") {
        for (let place = 0; place < rooms; place++) {
            const count = rooms === 5 && place >= 3 && random() < sim.roomShort ? pick(random, [1, 2]) : MLS_STRUCTURE.DETAILS
            for (const detail of screenDetails.slice(0, count)) cells.push([place, detail])
        }
    } else if (style === "detail") {
        detailWise(importance.slice(0, rooms === 2 ? MLS_STRUCTURE.DETAILS : pick(random, [2, 3, 4])))
    } else if (style === "screen") {
        if (rooms === 2) {
            if (random() < 0.5) detailWise(importance)
            else roomWise()
        } else {
            for (let place = 0; place < rooms; place++) cells.push([place, importance[0]])
            const places = Array.from({ length: rooms }, (_, index) => index)
            const survivors = shuffled(places, random).slice(0, pick(random, [2, 3]))
            for (const place of survivors) for (const detail of importance.slice(1)) cells.push([place, detail])
        }
    } else {
        if (layout === "rows") roomWise()
        else detailWise(screenDetails)
        if (rooms === 5) cells = cells.slice(0, Math.max(1, Math.round(cells.length * between(random, sim.readingKeep))))
    }
    if (early) cells = cells.slice(0, Math.max(1, Math.round(cells.length * between(random, sim.earlyKeep))))
    const out: Cell[] = []
    for (const cell of cells) {
        out.push(cell)
        if (out.length > 2 && random() < sim.reopen) out.push(pick(random, out.slice(0, -1)))
    }
    for (let index = 0; index < out.length - 1; index++) {
        if (random() < sim.swap) {
            const kept = out[index]
            out[index] = out[index + 1]
            out[index + 1] = kept
        }
    }
    return out
}

// one synthetic run at the specification's assumptions, with its own seed and plan
export function simulateMouselabSearchRecords(random: () => number, options: { layout: MlsLayout; order: MlsOrder; language: MlsLanguage }): MlsRecord[] {
    const sim = MLS_SIMULATION
    const seed = drawSeed(random)
    const plan = mlsPlan(seed)
    const style = pick(random, sim.styles)
    const early = random() < sim.early
    const method: MlsMethod = random() < sim.touch ? "touch" : "mouse"
    const importance = shuffled([0, 1, 2, 3], random)
    const screenDetails = plan.attributeOrder.map((attr) => MLS_ATTRS.indexOf(attr))
    const hiddenSlot = random() < sim.hidden ? 1 + Math.floor(random() * MLS_STRUCTURE.DECISIONS) : 0
    const records: MlsRecord[] = [{ kind: "practice", isPractice: true, openings: Math.round(between(random, sim.practiceOpenings)), ms: Math.round(between(random, [8000, 25000])) }]
    let clock = 30000
    MLS_SLOT_BOARDS[options.order].forEach((board, index) => {
        const rooms = mlsRoomCount(board)
        const roomOrder = plan.roomOrders[board]
        const cells = random() < sim.noOpening ? [] : simulatedCells(random, rooms, options.layout, style, early, screenDetails, importance)
        const onset = clock
        const savedAt = onset + (cells.length * sim.perOpeningMs) + between(random, sim.baseMs)
        let at = onset + 800
        const openings: MlsOpening[] = cells.map(([place, detail], position) => {
            const openAt = at
            const last = position === cells.length - 1
            const closeAt = last ? Math.max(openAt + 300, savedAt) : openAt + between(random, sim.openMs)
            at = closeAt
            return { room: roomOrder[place], attr: MLS_ATTRS[detail], openAt: Math.round(openAt), closeAt: Math.round(closeAt), closeBy: last ? "save" : "next", method }
        })
        const opened = new Set(openings.map((opening) => opening.room))
        const full = [...opened].filter((roomId) => MLS_ATTRS.every((attr) => openings.some((opening) => opening.room === roomId && opening.attr === attr)))
        const sums = mlsScaledSums(board)
        let choice: number
        if (full.length > 0 && random() < sim.bestChoice) choice = full.reduce((best, roomId) => (sums[roomId - 1] > sums[best - 1] ? roomId : best), full[0])
        else if (opened.size > 0) choice = pick(random, [...opened])
        else choice = 1 + Math.floor(random() * rooms)
        const end = Math.max(savedAt, openings.length > 0 ? openings[openings.length - 1].closeAt : savedAt)
        records.push({
            kind: "board", slot: index + 1, board, rooms, layout: options.layout, roomOrder: [...roomOrder], attributeOrder: plan.attributeOrder.join(""),
            onset: Math.round(onset), openings, choice, choiceChanges: random() < 0.15 ? 1 : 0, savedAt: Math.round(end),
            hiddenMs: hiddenSlot === index + 1 ? Math.round(between(random, sim.hiddenMs)) : 0
        })
        clock = end + MLS_TIMING.BLANK_MS
    })
    records.push({
        kind: "end", language: options.language, materialVersion: MLS_MATERIAL_VERSIONS[options.language], seed, layout: options.layout, order: options.order,
        attributeOrder: plan.attributeOrder.join(""), repeat: false, deviceSeenBefore: false, skipped: false, aborted: false, abortPhase: null
    })
    return records
}

// a skipped run (the start screen's Skip task)
export function mlsSkippedRecords(options: { seed: number; layout: MlsLayout; order: MlsOrder; language: MlsLanguage; repeat?: boolean; deviceSeenBefore?: boolean }): MlsRecord[] {
    return [{
        kind: "end", language: options.language, materialVersion: MLS_MATERIAL_VERSIONS[options.language], seed: options.seed, layout: options.layout, order: options.order,
        attributeOrder: mlsPlan(options.seed).attributeOrder.join(""), repeat: options.repeat === true, deviceSeenBefore: options.deviceSeenBefore === true, skipped: true, aborted: false, abortPhase: null
    }]
}

// Rehearsal: a synthetic student searches afresh at the specification's
// assumptions with the layout and the order the session assigned them
// (applied to the variant before this runs; the seed's values only where the
// variant has none) and in the seed's material language, scored by the
// task's own summary, so every value of the summary agrees with its tokens;
// a skipped seed stays skipped
export function reconcileSimulatedMouselabSearchSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const layout: MlsLayout = isMlsLayout(variant.layout) ? variant.layout : isMlsLayout(seed.layout) ? seed.layout : random() < 0.5 ? "rows" : "cols"
    const order: MlsOrder = isMlsOrder(variant.order) ? variant.order : isMlsOrder(seed.order) ? seed.order : random() < 0.5 ? "SLLS" : "LSSL"
    const language: MlsLanguage = seed.language === "de" ? "de" : "en"
    const records = seed.skipped === true
        ? mlsSkippedRecords({ seed: drawSeed(random), layout, order, language })
        : simulateMouselabSearchRecords(random, { layout, order, language })
    return { ...variant, ...computeMouselabSearchSummary(records) }
}

// the languages of a class's runs
export function mlsLanguages(summaries: ReadonlyArray<Record<string, unknown>>): { de: number; en: number } {
    return {
        de: summaries.filter((summary) => summary.language === "de").length,
        en: summaries.filter((summary) => summary.language === "en").length
    }
}

// the room ids per board size, for the material check
export function mlsBoardsOfSize(size: MlsSize): readonly MlsBoardId[] {
    return SIZE_BOARDS[size]
}

export { MLS_BOARDS, mlsBoardSize }
