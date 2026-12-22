// Visual foraging: feature and conjunction targets (visual_foraging,
// v0.31.0): the field generator, the looks of the four kinds of shapes, the
// geometry of a press, the press records, the scoring of a field (the runs,
// the path), the summary with its compact strings, reading a summary back
// for the result views, and the rehearsal reconciler, shared by the runner
// (visual_foraging.tsx), the presenter (visualForagingPresenter.ts) and the
// unit tests. A teaching version of the iPad foraging task of Kristjánsson,
// Jóhannesson and Thornton (2014, PLOS ONE 9(6): e100752).
// Numbers: taskMetadata.ts (VF_*).
//
// The kinds: "A" and "B" are the two kinds of targets, "c" and "d" the two
// kinds of other shapes; what each looks like follows from the part and the
// person's target set (vfLookOf). A field holds as many of each.
//
// The geometry (vf-geom-1): cell c (0 to cols - 1) of row r (0 to rows - 1)
// has the index r * cols + c and its centre at x = 24 + 48c, y = 24 + 48r in
// CSS pixels from the field's top-left corner; the cell's shape has its
// centre dx, dy (whole pixels, -7 to +7) beside it. A press belongs to the
// nearest shape still on the field whose centre is at most 22 px away (a
// tie: the lower cell index); any other press on the field is a press
// beside the shapes, which is counted and changes nothing.
//
// The generator (vf-gen-1): a field's kinds are a shuffled deck with the
// same number of each of the four kinds (fully random, as in the original:
// no balance per row or half), then every cell draws its dx and its dy.
// Every field of a run has its own stream of random numbers from the run's
// seed, its part, its stage and its number (vfFieldSeed), so a field does
// not depend on the fields before it, on the order of the parts or on the
// setting, and the result views can draw any field of a run again.

import { VF_GENERATOR_VERSION, VF_GEOMETRY, VF_GEOMETRY_VERSION, VF_PARTS, VF_STRUCTURE, VF_TARGET_SETS, VF_TIMING, type VfPart, type VfTargetSet } from "./taskMetadata"
import { meanOrNull, shuffle } from "./taskMath"
import { isSeed, seededRandom } from "./taskSequence"

export type VfKind = "A" | "B" | "c" | "d"
export const VF_KINDS: readonly VfKind[] = ["A", "B", "c", "d"]
export type VfStage = "practice" | "main"
export type VfInputMethod = "mouse" | "touch" | "pen"
// why a field ended technically: the page hidden, the window width, the
// zoom, the pinch zoom, the orientation or the field itself changed
export type VfTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage"
// "complete": every target was collected; "error": a press on a shape that
// is not a target; "timeout": the time ran out; "technical": interrupted
export type VfEnd = "complete" | "error" | "timeout" | "technical"
export type VfStageLayout = "portrait" | "landscape"

export function isVfTarget(kind: VfKind): boolean {
    return kind === "A" || kind === "B"
}

export function isVfPart(value: unknown): value is VfPart {
    return typeof value === "string" && (VF_PARTS as readonly string[]).includes(value)
}

export function isVfTargetSet(value: unknown): value is VfTargetSet {
    return typeof value === "string" && (VF_TARGET_SETS as readonly string[]).includes(value)
}

// the part that is not the given one
export function otherVfPart(part: VfPart): VfPart {
    return part === "feature" ? "conjunction" : "feature"
}

// --- the looks ---------------------------------------------------------------------------

export type VfShape = "disk" | "square"
export type VfColour = keyof typeof VF_GEOMETRY.COLOURS
export interface VfLook {
    shape: VfShape
    colour: VfColour
}

// Feature part: disks only; set A collects blue and yellow among cyan and
// orange, set B the reverse. Conjunction part: blue and yellow only; set A
// collects blue squares and yellow disks among blue disks and yellow
// squares, set B the reverse. In both parts a target kind and the kind of
// other shapes that shares its colour or its shape never help alone: each
// colour and each shape of the conjunction part occurs as often among the
// targets as among the others.
const LOOKS: Readonly<Record<VfPart, Readonly<Record<VfTargetSet, Readonly<Record<VfKind, VfLook>>>>>> = {
    feature: {
        A: { A: { shape: "disk", colour: "blue" }, B: { shape: "disk", colour: "yellow" }, c: { shape: "disk", colour: "cyan" }, d: { shape: "disk", colour: "orange" } },
        B: { A: { shape: "disk", colour: "cyan" }, B: { shape: "disk", colour: "orange" }, c: { shape: "disk", colour: "blue" }, d: { shape: "disk", colour: "yellow" } }
    },
    conjunction: {
        A: { A: { shape: "square", colour: "blue" }, B: { shape: "disk", colour: "yellow" }, c: { shape: "disk", colour: "blue" }, d: { shape: "square", colour: "yellow" } },
        B: { A: { shape: "disk", colour: "blue" }, B: { shape: "square", colour: "yellow" }, c: { shape: "square", colour: "blue" }, d: { shape: "disk", colour: "yellow" } }
    }
}

export function vfLookOf(part: VfPart, set: VfTargetSet, kind: VfKind): VfLook {
    return LOOKS[part][set][kind]
}

export function vfColourCode(colour: VfColour): string {
    return VF_GEOMETRY.COLOURS[colour]
}

// --- the fields --------------------------------------------------------------------------

export interface VfGrid {
    cols: number
    rows: number
}

export const VF_MAIN_GRID: VfGrid = { cols: VF_GEOMETRY.COLS, rows: VF_GEOMETRY.ROWS }
export const VF_PRACTICE_GRID: VfGrid = { cols: VF_GEOMETRY.PRACTICE_COLS, rows: VF_GEOMETRY.PRACTICE_ROWS }

export function vfGridOf(stage: VfStage): VfGrid {
    return stage === "practice" ? VF_PRACTICE_GRID : VF_MAIN_GRID
}

export function vfFieldSize(grid: VfGrid): { width: number; height: number } {
    return { width: grid.cols * VF_GEOMETRY.CELL_PX, height: grid.rows * VF_GEOMETRY.CELL_PX }
}

export interface VfField {
    // one kind per cell, row-major
    kinds: VfKind[]
    // the shape's centre beside its cell's centre (whole CSS px)
    dx: number[]
    dy: number[]
}

// A field (vf-gen-1): the shuffled deck of the kinds, then per cell its dx and its dy
export function generateVfField(random: () => number, grid: VfGrid): VfField {
    const perKind = (grid.cols * grid.rows) / VF_KINDS.length
    const deck = VF_KINDS.flatMap((kind) => new Array<VfKind>(perKind).fill(kind))
    const kinds = shuffle(deck, random)
    const span = 2 * VF_GEOMETRY.JITTER_PX + 1
    const offset = () => Math.min(span - 1, Math.floor(random() * span)) - VF_GEOMETRY.JITTER_PX
    const dx: number[] = []
    const dy: number[] = []
    for (let index = 0; index < kinds.length; index++) {
        dx.push(offset())
        dy.push(offset())
    }
    return { kinds, dx, dy }
}

// The seed of one field's stream: the run's seed mixed with the part (0
// feature, 1 conjunction), the stage (0 practice, 1 main) and the field's
// number from 1 (two rounds of a 32-bit mix; never 0)
export function vfFieldSeed(seed: number, part: VfPart, stage: VfStage, fieldIndex: number): number {
    let state = (Math.floor(seed) >>> 0) ^ 0x9e3779b9
    for (const value of [part === "feature" ? 0 : 1, stage === "practice" ? 0 : 1, Math.max(0, Math.floor(fieldIndex))]) {
        state = Math.imul(state ^ (value + 0x7f4a7c15), 0x85ebca6b) >>> 0
        state = Math.imul(state ^ (state >>> 13), 0xc2b2ae35) >>> 0
        state = (state ^ (state >>> 16)) >>> 0
    }
    return state || 0x9e3779b9
}

// the field with this number (from 1) of a part and a stage of a run
export function vfFieldOf(seed: number, part: VfPart, stage: VfStage, fieldIndex: number): VfField {
    return generateVfField(seededRandom(vfFieldSeed(seed, part, stage, fieldIndex)), vfGridOf(stage))
}

// the most fields a part can show: the scored fields and the replacements
export function vfMaxFields(fieldsPerPart: number): number {
    return fieldsPerPart + VF_STRUCTURE.REPLACEMENTS_MAX
}

// --- the geometry ------------------------------------------------------------------------

export function vfCellCentre(index: number, grid: VfGrid): { x: number; y: number } {
    const { CELL_PX } = VF_GEOMETRY
    return { x: CELL_PX / 2 + CELL_PX * (index % grid.cols), y: CELL_PX / 2 + CELL_PX * Math.floor(index / grid.cols) }
}

// the centre of the shape of a cell
export function vfItemCentre(field: Pick<VfField, "dx" | "dy">, index: number, grid: VfGrid): { x: number; y: number } {
    const centre = vfCellCentre(index, grid)
    return { x: centre.x + (field.dx[index] ?? 0), y: centre.y + (field.dy[index] ?? 0) }
}

// A press the field surface received lies on the surface (a browser that
// reports whole-pixel pointer coordinates against a fractional field corner
// can put it a fraction of a pixel past an edge)
export function vfClampToField(x: number, y: number, grid: VfGrid): { x: number; y: number } {
    const { width, height } = vfFieldSize(grid)
    return { x: Math.min(Math.max(x, 0), width), y: Math.min(Math.max(y, 0), height) }
}

// The cell of the shape a press belongs to: the nearest shape still on the
// field whose centre is at most HIT_RADIUS_PX away (a tie: the lower cell
// index); null for a press beside the shapes. gone: the cells whose shape
// was collected.
export function vfLocatePress(x: number, y: number, field: Pick<VfField, "dx" | "dy" | "kinds">, grid: VfGrid, gone: ReadonlySet<number>): number | null {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null
    let best: number | null = null
    let bestDistance = VF_GEOMETRY.HIT_RADIUS_PX * VF_GEOMETRY.HIT_RADIUS_PX
    for (let index = 0; index < field.kinds.length; index++) {
        if (gone.has(index)) continue
        const centre = vfItemCentre(field, index, grid)
        const distance = (x - centre.x) ** 2 + (y - centre.y) ** 2
        if (distance < bestDistance || (distance === bestDistance && best === null)) {
            best = index
            bestDistance = distance
        }
    }
    return best
}

// --- presses and records -----------------------------------------------------------------

export interface VfPress {
    // where on the field, whole CSS px from its top-left corner
    x: number
    y: number
    // the cell of the shape the press belongs to; null: beside the shapes
    cell: number | null
    // that shape's kind (a target: collected; another shape: the field ends)
    kind: VfKind | null
    // from the field's onset (ms)
    tMs: number
    method: VfInputMethod
}

export interface VfFieldRecord {
    kind: "field"
    stage: VfStage
    isPractice: boolean
    part: VfPart
    // the field's number within its part and stage, from 1, in the order
    // shown (a replacement field goes on counting); the generator's number
    fieldIndex: number
    // a scored field that replaces one ended by a wrong press
    replacement: boolean
    end: VfEnd
    technical: VfTechnical | null
    // from the onset to the last target (ms); null unless the field is complete
    durationMs: number | null
    presses: VfPress[]
    // presses on the runner outside the field while the field was on screen
    outsideRunner: number
    // times another window took the focus while the field was on screen (logged only)
    blurCount: number
    stageLayout: VfStageLayout
    devicePixelRatio: number | null
    timestampIso: string
}

export interface VfEndRecord {
    kind: "end"
    // "Skip task" (on the first screen: skipped; later: ended early)
    skipped: boolean
    seed: number
    generatorVersion: string
    geometryVersion: string
    firstPart: VfPart
    targetSet: VfTargetSet
    fieldsPerPart: number
    uiLanguage: string
    // the window when the first scored field began ("390x664")
    viewport: string | null
    // a later run of this device in the same session run (repeatMarker.ts)
    repeat: boolean
    // from the first screen's button to the end (s)
    durationSec: number | null
}

export type VfRecord = VfFieldRecord | VfEndRecord

export function isVfEndRecord(record: VfRecord): record is VfEndRecord {
    return (record as VfEndRecord).kind === "end"
}

// --- the scoring of a field --------------------------------------------------------------

// the number of runs of a sequence of kinds: a run is one or more of the
// same kind in a row ("AABAB" has 4); 0 for an empty sequence
export function vfRunsOf(sequence: string): number {
    let runs = 0
    for (let index = 0; index < sequence.length; index++) {
        if (index === 0 || sequence[index] !== sequence[index - 1]) runs += 1
    }
    return runs
}

// The runs a random order would give for a targets of one kind and b of
// the other: the mean 2ab / (a + b) + 1 and its standard deviation
// (Wald-Wolfowitz); 15 and 15: 16 and about 2.69
export function vfChanceRuns(a: number, b: number): { mean: number; sd: number } {
    const n = a + b
    if (n < 2 || a < 1 || b < 1) return { mean: n > 0 ? 1 : 0, sd: 0 }
    const product = 2 * a * b
    return { mean: product / n + 1, sd: Math.sqrt((product * (product - n)) / (n * n * (n - 1))) }
}

// A complete field counts as "long runs" when its number of runs lies more
// than 1.96 standard deviations below the mean of a random order (15 and
// 15 targets: 10 runs or fewer)
export function vfLongRuns(runs: number, targetsPerKind: number = VF_STRUCTURE.PER_KIND): boolean {
    const chance = vfChanceRuns(targetsPerKind, targetsPerKind)
    return runs < chance.mean - 1.96 * chance.sd
}

export interface VfFieldScore {
    // the kinds of the targets collected, in order ("ABBA")
    sequence: string
    // their cells, in order
    cells: number[]
    // the cell of the wrong press that ended the field, else null
    errorCell: number | null
    // presses beside the shapes
    outside: number
    // the number of runs and the way from target to target (the sum of the
    // distances between the centres of successive targets, CSS px): only
    // for a complete field
    runs: number | null
    pathPx: number | null
}

export function scoreVfField(record: Pick<VfFieldRecord, "end" | "presses" | "part" | "stage" | "fieldIndex">, field: VfField): VfFieldScore {
    const grid = vfGridOf(record.stage)
    const targets = record.presses.filter((press) => press.cell !== null && press.kind !== null && isVfTarget(press.kind))
    const sequence = targets.map((press) => press.kind).join("")
    const cells = targets.map((press) => press.cell as number)
    const wrong = record.presses.find((press) => press.cell !== null && press.kind !== null && !isVfTarget(press.kind))
    const complete = record.end === "complete"
    let path = 0
    for (let index = 1; index < cells.length; index++) {
        const from = vfItemCentre(field, cells[index - 1], grid)
        const to = vfItemCentre(field, cells[index], grid)
        path += Math.hypot(to.x - from.x, to.y - from.y)
    }
    return {
        sequence,
        cells,
        errorCell: wrong && wrong.cell !== null ? wrong.cell : null,
        outside: record.presses.filter((press) => press.cell === null).length,
        runs: complete ? vfRunsOf(sequence) : null,
        pathPx: complete ? Math.round(path) : null
    }
}

// --- the compact strings -----------------------------------------------------------------

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
// between the fields of a part
const FIELD_SEPARATOR = " "
// a field without a value (not complete)
const NO_FIELD_VALUE = "-"
// the wrong press at the end of a field's sequence
const ERROR_MARK = "x"

const END_CODES: Record<VfTechnical, string> = { hidden: "h", width: "g", stage: "g", orientation: "g", zoom: "z", pinch: "z" }

// c: complete; e: ended by a wrong press; t: the time ran out; h: the page
// was hidden; g: the window width, the field or the orientation changed;
// z: the zoom or the pinch zoom
export function vfEndCodeOf(record: Pick<VfFieldRecord, "end" | "technical">): string {
    if (record.end === "complete") return "c"
    if (record.end === "error") return "e"
    if (record.end === "timeout") return "t"
    return record.technical ? END_CODES[record.technical] : "g"
}

// one character per cell (0-9a-zA-X for 0 to 59)
export function vfCellCode(cell: number): string {
    return ALPHABET[Math.max(0, Math.min(ALPHABET.length - 1, Math.floor(cell)))]
}

export function vfCellOfCode(char: string): number | null {
    const value = ALPHABET.indexOf(char)
    return value >= 0 ? value : null
}

function listOf(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? NO_FIELD_VALUE : String(Math.round(value)))).join(FIELD_SEPARATOR)
}

// a list written by listOf, read back (null for "-")
export function vfReadList(text: unknown): Array<number | null> {
    if (typeof text !== "string" || text === "") return []
    return text.split(FIELD_SEPARATOR).map((part) => {
        if (part === NO_FIELD_VALUE || !/^\d+$/.test(part)) return null
        return Number(part)
    })
}

// --- the summary -------------------------------------------------------------------------

type PartPrefix = "feat" | "conj"
type PartKeys = "Ends" | "Runs" | "TimesMs" | "PathPx" | "Seq" | "Cells" | "Complete" | "Errors" | "MeanRuns" | "MeanTimeMs" | "MeanPathPx"

export const VF_PART_PREFIX: Readonly<Record<VfPart, PartPrefix>> = { feature: "feat", conjunction: "conj" }

export interface VisualForagingSummary {
    // which part came first and which shapes were the targets (the server's
    // counterbalance factors; drawn by the device on /try)
    firstPart: VfPart | null
    targetSet: VfTargetSet | null
    // the session's setting
    fieldsPerPart: number
    // Per part (feat: the feature part, conj: the conjunction part), over
    // its scored fields in the order shown, the values of the fields
    // separated by a space (null: no scored field was shown):
    // Ends: one letter per field without spaces (c complete, e ended by a
    //   wrong press, t time ran out, h, g, z technically interrupted);
    // Runs, TimesMs, PathPx: the number of runs, the time from the onset to
    //   the last target and the way from target to target of a complete
    //   field, "-" for any other field;
    // Seq: the kinds of the targets collected, in order ("ABBA…"), with "x"
    //   at the end of a field ended by a wrong press;
    // Cells: the cells of those presses, one character each (0-9a-zA-X for
    //   0 to 59), the wrong press's cell last.
    featEnds: string | null
    featRuns: string | null
    featTimesMs: string | null
    featPathPx: string | null
    featSeq: string | null
    featCells: string | null
    // complete fields and fields ended by a wrong press
    featComplete: number
    featErrors: number
    // the means over the complete fields, from MIN_COMPLETE of them (else null)
    featMeanRuns: number | null
    featMeanTimeMs: number | null
    featMeanPathPx: number | null
    conjEnds: string | null
    conjRuns: string | null
    conjTimesMs: string | null
    conjPathPx: string | null
    conjSeq: string | null
    conjCells: string | null
    conjComplete: number
    conjErrors: number
    conjMeanRuns: number | null
    conjMeanTimeMs: number | null
    conjMeanPathPx: number | null
    // the mean number of runs of the feature part minus that of the
    // conjunction part (both means needed)
    runsDiff: number | null
    // the practice fields: per part the end letters of its attempts, the
    // part that came first first ("f:ec c:c"); null without one
    practice: string | null
    seed: number | null
    generatorVersion: string
    geometryVersion: string
    uiLanguage: string | null
    viewport: string | null
    devicePixelRatio: number | null
    // the layout of the scored fields: "p" upright, "l" landscape, "pl" both
    stageLayout: string | null
    // the presses of the scored fields by input: "m12t0p0"
    inputs: string
    // presses beside the shapes on a scored field, and on the runner beside the field
    outside: number
    outsideRunner: number
    // times another window took the focus during a scored field (logged only)
    blurCount: number
    skipped: boolean
    endedEarly: boolean
    repeat: boolean
    // a repeated run stays out of the class results (no other rule excludes)
    qualityExclude: boolean
    durationSec: number | null
    // the platform's quality fields, both always 0: the task's own rule
    // decides who is evaluable
    suspectCount: number
    timeoutRate: number
}

function partSummary(prefix: PartPrefix, part: VfPart, records: readonly VfFieldRecord[], seed: number | null): Record<`${PartPrefix}${PartKeys}`, unknown> {
    const key = (name: PartKeys) => `${prefix}${name}`
    const fields = records.filter((record) => record.stage === "main" && record.part === part).sort((a, b) => a.fieldIndex - b.fieldIndex)
    const scores = fields.map((record) => scoreVfField(record, seed === null ? { kinds: [], dx: [], dy: [] } : vfFieldOf(seed, part, "main", record.fieldIndex)))
    const complete = fields.map((record, index) => ({ record, score: scores[index] })).filter((entry) => entry.record.end === "complete")
    const enough = complete.length >= VF_STRUCTURE.MIN_COMPLETE
    const meanOf = (values: Array<number | null>, digits: number) => {
        const mean = enough ? meanOrNull(values.filter((value): value is number => value !== null && Number.isFinite(value))) : null
        return mean === null ? null : Number(mean.toFixed(digits))
    }
    const none = fields.length === 0
    const summary = {
        [key("Ends")]: none ? null : fields.map(vfEndCodeOf).join(""),
        [key("Runs")]: none ? null : listOf(scores.map((score) => score.runs)),
        [key("TimesMs")]: none ? null : listOf(fields.map((record) => (record.end === "complete" ? record.durationMs : null))),
        [key("PathPx")]: none ? null : listOf(scores.map((score) => score.pathPx)),
        [key("Seq")]: none ? null : fields.map((record, index) => `${scores[index].sequence}${record.end === "error" ? ERROR_MARK : ""}`).join(FIELD_SEPARATOR),
        [key("Cells")]: none ? null : scores.map((score) => [...score.cells, ...(score.errorCell === null ? [] : [score.errorCell])].map(vfCellCode).join("")).join(FIELD_SEPARATOR),
        [key("Complete")]: complete.length,
        [key("Errors")]: fields.filter((record) => record.end === "error").length,
        [key("MeanRuns")]: meanOf(complete.map((entry) => entry.score.runs), 2),
        [key("MeanTimeMs")]: meanOf(complete.map((entry) => entry.record.durationMs), 0),
        [key("MeanPathPx")]: meanOf(complete.map((entry) => entry.score.pathPx), 0)
    }
    return summary as Record<`${PartPrefix}${PartKeys}`, unknown>
}

export function computeVisualForagingSummary(records: readonly VfRecord[], fallbackFieldsPerPart: number = VF_STRUCTURE.FIELDS_DEFAULT): VisualForagingSummary {
    const end = records.find(isVfEndRecord) ?? null
    const fields = records.filter((record): record is VfFieldRecord => !isVfEndRecord(record))
    const main = fields.filter((record) => record.stage === "main")
    const practice = fields.filter((record) => record.stage === "practice")
    const seed = end && isSeed(end.seed) ? end.seed : null
    const fieldsPerPart = end && Number.isFinite(end.fieldsPerPart) ? end.fieldsPerPart : fallbackFieldsPerPart
    const feature = partSummary("feat", "feature", fields, seed) as Pick<VisualForagingSummary, `feat${PartKeys}`>
    const conjunction = partSummary("conj", "conjunction", fields, seed) as Pick<VisualForagingSummary, `conj${PartKeys}`>
    const presses = main.flatMap((record) => record.presses)
    const methodCount = (method: VfInputMethod) => presses.filter((press) => press.method === method).length
    const layouts = new Set(main.map((record) => record.stageLayout))
    const firstPart = end?.firstPart ?? null
    const partsInOrder: VfPart[] = firstPart === "conjunction" ? ["conjunction", "feature"] : ["feature", "conjunction"]
    const practiceText = partsInOrder
        .map((part) => ({ part, ends: practice.filter((record) => record.part === part).sort((a, b) => a.fieldIndex - b.fieldIndex).map(vfEndCodeOf).join("") }))
        .filter((entry) => entry.ends !== "")
        .map((entry) => `${entry.part === "feature" ? "f" : "c"}:${entry.ends}`)
        .join(" ")
    const repeat = end?.repeat === true
    const ratio = main.find((record) => typeof record.devicePixelRatio === "number")?.devicePixelRatio ?? practice.find((record) => typeof record.devicePixelRatio === "number")?.devicePixelRatio ?? null
    // every scored field of both parts was shown: each part has its number
    // of fields without counting those a wrong press ended and a
    // replacement followed (a part that used both replacements is done
    // after fieldsPerPart + 2 fields)
    const partDone = (part: VfPart) => {
        const shown = main.filter((record) => record.part === part)
        const errors = shown.filter((record) => record.end === "error").length
        return shown.length >= fieldsPerPart + Math.min(errors, VF_STRUCTURE.REPLACEMENTS_MAX)
    }
    const allShown = partDone("feature") && partDone("conjunction")
    const runsDiff = feature.featMeanRuns !== null && conjunction.conjMeanRuns !== null ? Number((feature.featMeanRuns - conjunction.conjMeanRuns).toFixed(2)) : null
    return {
        firstPart,
        targetSet: end?.targetSet ?? null,
        fieldsPerPart,
        ...feature,
        ...conjunction,
        runsDiff,
        practice: practiceText === "" ? null : practiceText,
        seed,
        generatorVersion: end?.generatorVersion ?? VF_GENERATOR_VERSION,
        geometryVersion: end?.geometryVersion ?? VF_GEOMETRY_VERSION,
        uiLanguage: end?.uiLanguage ?? null,
        viewport: end?.viewport ?? null,
        devicePixelRatio: typeof ratio === "number" && Number.isFinite(ratio) ? Number(ratio.toFixed(3)) : null,
        stageLayout: main.length === 0 ? null : `${layouts.has("portrait") ? "p" : ""}${layouts.has("landscape") ? "l" : ""}`,
        inputs: `m${methodCount("mouse")}t${methodCount("touch")}p${methodCount("pen")}`,
        outside: presses.filter((press) => press.cell === null).length,
        outsideRunner: main.reduce((sum, record) => sum + Math.max(0, Math.round(record.outsideRunner)), 0),
        blurCount: main.reduce((sum, record) => sum + Math.max(0, Math.round(record.blurCount)), 0),
        skipped: end?.skipped === true && main.length === 0,
        endedEarly: end?.skipped === true && main.length > 0 && !allShown,
        repeat,
        qualityExclude: repeat,
        durationSec: end?.durationSec ?? null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- reading a summary back --------------------------------------------------------------

export interface VfFieldView {
    // the field's number within its part, from 1 (the generator's number)
    fieldIndex: number
    // c, e, t, h, g or z
    end: string
    complete: boolean
    runs: number | null
    timeMs: number | null
    pathPx: number | null
    // the kinds of the targets collected, in order
    sequence: string
    // their cells in order, and the wrong press's cell (null without one)
    cells: number[]
    errorCell: number | null
}

// the scored fields of a part as the summary's strings tell them, in the order shown
export function vfFieldViews(summary: Record<string, unknown>, part: VfPart): VfFieldView[] {
    const prefix = VF_PART_PREFIX[part]
    const ends = typeof summary[`${prefix}Ends`] === "string" ? (summary[`${prefix}Ends`] as string) : ""
    const runs = vfReadList(summary[`${prefix}Runs`])
    const times = vfReadList(summary[`${prefix}TimesMs`])
    const paths = vfReadList(summary[`${prefix}PathPx`])
    const sequences = typeof summary[`${prefix}Seq`] === "string" ? (summary[`${prefix}Seq`] as string).split(FIELD_SEPARATOR) : []
    const cellTexts = typeof summary[`${prefix}Cells`] === "string" ? (summary[`${prefix}Cells`] as string).split(FIELD_SEPARATOR) : []
    return ends.split("").map((end, index) => {
        const raw = sequences[index] ?? ""
        const hasError = raw.endsWith(ERROR_MARK)
        const sequence = (hasError ? raw.slice(0, -1) : raw).replace(/[^AB]/g, "")
        const allCells = (cellTexts[index] ?? "").split("").map(vfCellOfCode).filter((cell): cell is number => cell !== null)
        const cells = hasError ? allCells.slice(0, -1) : allCells
        return {
            fieldIndex: index + 1,
            end,
            complete: end === "c",
            runs: runs[index] ?? null,
            timeMs: times[index] ?? null,
            pathPx: paths[index] ?? null,
            sequence,
            cells: cells.slice(0, sequence.length),
            errorCell: hasError && allCells.length > 0 ? allCells[allCells.length - 1] : null
        }
    })
}

// the runs of the complete fields of a part (for the distribution of the class)
export function vfCompleteRuns(summary: Record<string, unknown>, part: VfPart): number[] {
    return vfFieldViews(summary, part).filter((view) => view.complete && view.runs !== null).map((view) => view.runs as number)
}

// the mean of a part's complete fields by its summary key, or null
export function vfPartMean(summary: Record<string, unknown>, part: VfPart, name: "MeanRuns" | "MeanTimeMs" | "MeanPathPx"): number | null {
    const value = summary[`${VF_PART_PREFIX[part]}${name}`]
    return typeof value === "number" && Number.isFinite(value) ? value : null
}

// the presses of a summary by input ("m12t0p0")
export function vfInputCountsOf(summary: Record<string, unknown>): { mouse: number; touch: number; pen: number } {
    const match = typeof summary.inputs === "string" ? /^m(\d+)t(\d+)p(\d+)$/.exec(summary.inputs) : null
    return match ? { mouse: Number(match[1]), touch: Number(match[2]), pen: Number(match[3]) } : { mouse: 0, touch: 0, pen: 0 }
}

// the fields of a class by how they ended, over both parts
export function vfEndCounts(summaries: ReadonlyArray<Record<string, unknown>>, codes: readonly string[], part?: VfPart): number {
    const parts: readonly VfPart[] = part ? [part] : VF_PARTS
    return summaries.reduce((sum, summary) => sum + parts.reduce((inner, name) => {
        const ends = summary[`${VF_PART_PREFIX[name]}Ends`]
        return inner + (typeof ends === "string" ? ends.split("").filter((code) => codes.includes(code)).length : 0)
    }, 0), 0)
}

// the share (%) of a class's complete fields of a part with long runs (vfLongRuns), and their number
export function vfLongRunShare(summaries: ReadonlyArray<Record<string, unknown>>, part: VfPart): { amount: number | null; count: number } {
    const runs = summaries.flatMap((summary) => vfCompleteRuns(summary, part))
    if (runs.length === 0) return { amount: null, count: 0 }
    return { amount: Number(((100 * runs.filter((value) => vfLongRuns(value)).length) / runs.length).toFixed(1)), count: runs.length }
}

// --- the rehearsal's simulated runs ------------------------------------------------------

// How a simulated person collects: in the feature part mostly the nearest
// target whatever its kind; in the conjunction part most persons stay with
// one kind until it is used up, a few go on switching (the original's four
// of sixteen). Planning values of the task's own, no literature values.
export interface VfSimulatedProfile {
    // the chance to take the nearest target of the other kind although one of the current kind is left
    switchFeature: number
    switchConjunction: number
    // ms per target
    paceFeature: number
    paceConjunction: number
    // the chance that a scored field ends with a wrong press
    errorFeature: number
    errorConjunction: number
}

// v0.31.1: calibrated on the raw data of the original study (its File S1, the
// 20 test fields of 16 persons, carried over to 15 + 15 targets): the feature
// part at about 80 % of a random order (12 to 13 runs per field, persons from
// 10 to 14), 4 of 16 persons who switch in the conjunction part almost as
// freely as in their own feature part (9 to 14 runs), the others mostly with
// two runs and now and then a few more (3 on average). Class means of about
// 12.6 and 5 runs, a difference of about 7.5. Before: the feature part close
// to a random order (about 15), a difference of about 10.
export function drawSimulatedVfProfile(random: () => number): VfSimulatedProfile {
    const switcher = random() < 0.25
    const switchFeature = 0.65 + 0.25 * random()
    const share = random()
    return {
        switchFeature,
        switchConjunction: switcher ? switchFeature - 0.03 - 0.15 * share : 0.3 * share * share,
        paceFeature: 330 + 120 * random(),
        paceConjunction: 400 + 160 * random(),
        errorFeature: 0.03,
        errorConjunction: 0.1
    }
}

// the presses of one simulated field: the nearest target next, of the
// current kind unless the profile switches; with errorAt the field ends
// with a wrong press after that many targets
function simulateVfPresses(random: () => number, field: VfField, grid: VfGrid, switchChance: number, paceMs: number, method: VfInputMethod, errorAt: number | null): { presses: VfPress[]; complete: boolean; durationMs: number } {
    const left = new Set(field.kinds.map((kind, index) => (isVfTarget(kind) ? index : -1)).filter((index) => index >= 0))
    const presses: VfPress[] = []
    let position = { x: 0, y: 0 }
    let current: VfKind | null = null
    let time = 0
    const nearest = (candidates: number[]) => candidates.reduce((best, index) => {
        const centre = vfItemCentre(field, index, grid)
        const bestCentre = vfItemCentre(field, best, grid)
        return Math.hypot(centre.x - position.x, centre.y - position.y) < Math.hypot(bestCentre.x - position.x, bestCentre.y - position.y) ? index : best
    }, candidates[0])
    while (left.size > 0) {
        if (errorAt !== null && presses.length >= errorAt) {
            const others = field.kinds.map((kind, index) => (isVfTarget(kind) ? -1 : index)).filter((index) => index >= 0)
            const cell = nearest(others)
            const centre = vfItemCentre(field, cell, grid)
            time += paceMs * (0.7 + 0.6 * random())
            presses.push({ x: centre.x, y: centre.y, cell, kind: field.kinds[cell], tMs: Math.round(time), method })
            return { presses, complete: false, durationMs: Math.round(time) }
        }
        const all = [...left]
        const same = current === null ? [] : all.filter((index) => field.kinds[index] === current)
        const pool = same.length > 0 && random() >= switchChance ? same : all
        const cell = nearest(pool)
        const centre = vfItemCentre(field, cell, grid)
        time += paceMs * (0.7 + 0.6 * random())
        presses.push({ x: centre.x, y: centre.y, cell, kind: field.kinds[cell], tMs: Math.round(time), method })
        left.delete(cell)
        position = centre
        current = field.kinds[cell]
    }
    return { presses, complete: true, durationMs: Math.round(time) }
}

export interface VfSimulationOptions {
    seed: number
    firstPart: VfPart
    targetSet: VfTargetSet
    fieldsPerPart: number
    method: VfInputMethod
    devicePixelRatio: number
    uiLanguage: string
    viewport: string | null
    stageLayout: VfStageLayout
}

// a complete simulated run: per part one practice field and its scored
// fields, a field ended by a wrong press replaced as the runner does
export function simulateVisualForagingRecords(random: () => number, profile: VfSimulatedProfile, options: VfSimulationOptions): VfRecord[] {
    const records: VfRecord[] = []
    const base = { outsideRunner: 0, blurCount: 0, stageLayout: options.stageLayout, devicePixelRatio: options.devicePixelRatio, timestampIso: "1970-01-01T00:00:00.000Z" }
    const parts: VfPart[] = options.firstPart === "conjunction" ? ["conjunction", "feature"] : ["feature", "conjunction"]
    for (const part of parts) {
        const switchChance = part === "feature" ? profile.switchFeature : profile.switchConjunction
        const pace = part === "feature" ? profile.paceFeature : profile.paceConjunction
        const errorChance = part === "feature" ? profile.errorFeature : profile.errorConjunction
        const practice = simulateVfPresses(random, vfFieldOf(options.seed, part, "practice", 1), VF_PRACTICE_GRID, switchChance, pace, options.method, null)
        records.push({ kind: "field", stage: "practice", isPractice: true, part, fieldIndex: 1, replacement: false, end: "complete", technical: null, durationMs: practice.durationMs, presses: practice.presses, ...base })
        let scheduled = options.fieldsPerPart
        let replacements = 0
        let replacing = false
        for (let fieldIndex = 1; fieldIndex <= scheduled; fieldIndex++) {
            const field = vfFieldOf(options.seed, part, "main", fieldIndex)
            const errorAt = random() < errorChance ? Math.floor(random() * (VF_STRUCTURE.TARGETS - 1)) : null
            const run = simulateVfPresses(random, field, VF_MAIN_GRID, switchChance, pace, options.method, errorAt)
            records.push({ kind: "field", stage: "main", isPractice: false, part, fieldIndex, replacement: replacing, end: run.complete ? "complete" : "error", technical: null, durationMs: run.complete ? run.durationMs : null, presses: run.presses, ...base })
            replacing = false
            if (!run.complete && replacements < VF_STRUCTURE.REPLACEMENTS_MAX) {
                replacements += 1
                scheduled += 1
                replacing = true
            }
        }
    }
    records.push({
        kind: "end",
        skipped: false,
        seed: options.seed,
        generatorVersion: VF_GENERATOR_VERSION,
        geometryVersion: VF_GEOMETRY_VERSION,
        firstPart: options.firstPart,
        targetSet: options.targetSet,
        fieldsPerPart: options.fieldsPerPart,
        uiLanguage: options.uiLanguage,
        viewport: options.viewport,
        repeat: false,
        durationSec: null
    })
    return records
}

// The rehearsal's simulated run of a seed run: a fresh complete run with
// the seed run's setting, its device and its language, a part order and a
// target set of its own, collected by a drawn profile and scored by the
// task's own summary, so the strings, the runs and the means always agree
export function reconcileSimulatedVisualForagingSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const counts = vfInputCountsOf(seed)
    const method: VfInputMethod = counts.touch > counts.mouse && counts.touch >= counts.pen ? "touch" : counts.pen > counts.mouse ? "pen" : "mouse"
    const ratio = typeof seed.devicePixelRatio === "number" && Number.isFinite(seed.devicePixelRatio) && seed.devicePixelRatio > 0 ? seed.devicePixelRatio : 1
    const fieldsPerPart = typeof seed.fieldsPerPart === "number" && Number.isFinite(seed.fieldsPerPart) ? Math.max(VF_STRUCTURE.FIELDS_MIN, Math.min(VF_STRUCTURE.FIELDS_MAX, Math.round(seed.fieldsPerPart))) : VF_STRUCTURE.FIELDS_DEFAULT
    const runSeed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const records = simulateVisualForagingRecords(random, drawSimulatedVfProfile(random), {
        seed: runSeed,
        firstPart: random() < 0.5 ? "feature" : "conjunction",
        targetSet: random() < 0.5 ? "A" : "B",
        fieldsPerPart,
        method,
        devicePixelRatio: ratio,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en",
        viewport: typeof seed.viewport === "string" ? seed.viewport : null,
        stageLayout: seed.stageLayout === "l" ? "landscape" : "portrait"
    })
    return computeVisualForagingSummary(records, fieldsPerPart) as unknown as Record<string, unknown>
}

// the limit of a field of a stage (ms)
export function vfLimitOf(stage: VfStage): number {
    return stage === "practice" ? VF_TIMING.PRACTICE_LIMIT_MS : VF_TIMING.FIELD_LIMIT_MS
}
