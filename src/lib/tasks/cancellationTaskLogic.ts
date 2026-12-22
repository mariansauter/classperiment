// Cancellation task: visualizing search paths (cancellation_task, v0.18.1):
// the field generator, the geometry of the hit areas, the press records,
// the scoring of a field and of a person, the compact layout and press-log
// strings, the class aggregates (the cell map, the anonymous paths) and the
// rehearsal reconciler, shared by the runner (cancellation_task.tsx), the
// presenter (cancellationTaskPresenter.ts) and the unit tests.
// A short teaching version of a computerised cancellation task after
// Dalmaijer, van der Stigchel, Nijboer, Cornelissen and Husain (2015,
// CancellationTools): own Landolt-like circles, two fields of 6 x 10 cells,
// no clinical sheets, no norms or cut-offs, and none of the path measures of
// CancellationTools (intersection rate, best R, standardised angle,
// inter-cancellation distance) in version 1.0.
// Numbers: taskMetadata.ts (CT_*).
//
// The cell grid (geometry ct-geom-1): cell c (0 to cols - 1) of row r (0 to
// rows - 1) has the index r * cols + c and its centre at x = 24 + 48c,
// y = 24 + 48r in CSS pixels from the field's top-left corner; its hit area
// is the centred 44 x 44 square (both edges included), so two hit areas are
// 4 px apart and never overlap. A press inside a hit area is a cell press;
// a press in the gaps or the margins of the field surface is a press beside
// the circles ("outside a cell"), which never changes the order of the cell
// presses. The left half is columns 0 to 2, the right half 3 to 5.
//
// The settings (v0.20.9; the defaults keep 1.0 unchanged): the wide field
// (fieldFormat "wide", geometry ct-geom-1w) holds the same 60 cells as 10
// columns and 6 rows, the left half columns 0 to 4, the right half 5 to 9.
// The closed set (stimulusSet "closed") makes the closed circle the target
// ("t" in the layouts, drawn without a gap) among circles open on the left
// ("l") and open on the right ("r"), the same 60 degree gap and radius;
// the summary then counts the false marks on each of the two separately
// (the object-based pattern: more false marks on circles open on the left).
// The four generators (generatorVersionOf):
// - ct-gen-1 (upright, gap at the top; 1.0, unchanged): below.
// - ct-gen-1c (upright, closed): the targets as ct-gen-1; the two other
//   cells of each half of a row get one circle open on the left and one
//   open on the right in a shuffled order (10 of each per half, 2 per row).
// - ct-gen-1w / ct-gen-1wc (wide): per half (5 columns x 6 rows, 30 cells)
//   10 targets, every column of the half with exactly 2, four rows with 2
//   and two rows with 1 (shuffled); the other cells of a half-row get the
//   two distractor kinds of the set equally (4 cells: 2 + 2; 3 cells: two
//   half-rows with 2 + 1 and two with 1 + 2, shuffled), so each half holds
//   10 targets and 10 of each distractor kind, as the upright field does
//   over its rows.

import { CT_GENERATOR_VERSION, CT_GENERATOR_VERSIONS, CT_GEOMETRY, CT_GEOMETRY_VERSION, CT_GEOMETRY_VERSION_WIDE, CT_STRUCTURE, CT_THRESHOLDS, CT_TIMING } from "./taskMetadata"
import { medianOrNull, shuffle } from "./taskMath"
import { seededRandom } from "./taskSequence"

// t: the target (open at the top; in the closed set the closed circle);
// u: open at the bottom; c: closed; l: open on the left; r: open on the
// right (u and c in the default set, l and r in the closed set)
export type CtCellType = "t" | "u" | "c" | "l" | "r"
// the settings as words (CancellationTaskSettings as numbers)
export type CtFieldFormat = "upright" | "wide"
export type CtStimulusSet = "gapTop" | "closed"
export interface CtVariant {
    fieldFormat: CtFieldFormat
    stimulusSet: CtStimulusSet
}
export const CT_DEFAULT_VARIANT: CtVariant = { fieldFormat: "upright", stimulusSet: "gapTop" }
// where a circle's gap is centred; null: closed
export type CtGap = "top" | "bottom" | "left" | "right"
export type CtStage = "practice" | "main"
export type CtInputMethod = "mouse" | "touch" | "pen"
export type CtSide = "L" | "R"
// why a field ended technically: the page hidden, the window width, the
// zoom, the pinch zoom, the orientation or the field itself changed
export type CtTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage"
// "done": the student chose "Done"; "timeout": the time ran out; both are
// regular ends. "technical": interrupted, not a valid observation
export type CtEnd = "done" | "timeout" | "technical"
export type CtStageLayout = "portrait" | "landscape"

export const CT_CELL_TYPES: readonly CtCellType[] = ["t", "u", "c"]
// the two kinds of circles that are not targets, per set
export const CT_DISTRACTORS: Readonly<Record<CtStimulusSet, readonly [CtCellType, CtCellType]>> = { gapTop: ["u", "c"], closed: ["l", "r"] }

// the settings' numbers as words (the runner gets the raw stored config)
export function variantOf(config: { fieldFormat?: unknown; stimulusSet?: unknown } | null | undefined): CtVariant {
    return {
        fieldFormat: config && Number(config.fieldFormat) === 1 ? "wide" : "upright",
        stimulusSet: config && Number(config.stimulusSet) === 1 ? "closed" : "gapTop"
    }
}

export function generatorVersionOf(variant: CtVariant): string {
    return CT_GENERATOR_VERSIONS[variant.fieldFormat][variant.stimulusSet]
}

export function geometryVersionOf(format: CtFieldFormat): string {
    return format === "wide" ? CT_GEOMETRY_VERSION_WIDE : CT_GEOMETRY_VERSION
}

// a summary's settings (absent in a summary from before v0.20.9: the defaults)
export function fieldFormatOf(summary: Record<string, unknown>): CtFieldFormat {
    return summary.fieldFormat === "wide" ? "wide" : "upright"
}

// the set of a layout: closed when it holds a circle open on the left or on the right
export function stimulusSetOfCells(cells: readonly CtCellType[]): CtStimulusSet {
    return cells.some((type) => type === "l" || type === "r") ? "closed" : "gapTop"
}

// --- the fields -------------------------------------------------------------------

export interface CtGrid {
    cols: number
    rows: number
}

export const CT_MAIN_GRID: CtGrid = { cols: CT_GEOMETRY.COLS, rows: CT_GEOMETRY.ROWS }
export const CT_WIDE_GRID: CtGrid = { cols: CT_GEOMETRY.WIDE_COLS, rows: CT_GEOMETRY.WIDE_ROWS }
export const CT_PRACTICE_GRID: CtGrid = { cols: CT_GEOMETRY.PRACTICE_COLS, rows: CT_GEOMETRY.PRACTICE_ROWS }

export function mainGridOf(format: CtFieldFormat = "upright"): CtGrid {
    return format === "wide" ? CT_WIDE_GRID : CT_MAIN_GRID
}

// the practice field is 3 x 4 in both formats
export function gridOf(stage: CtStage, format: CtFieldFormat = "upright"): CtGrid {
    return stage === "practice" ? CT_PRACTICE_GRID : mainGridOf(format)
}

// the target column of every row in each half of the upright field (the
// first step of ct-gen-1 and ct-gen-1c): in each half the column with four
// targets is drawn first (the other two get three), then the ten rows are
// dealt to the three columns in a shuffled order with those counts
function uprightTargetColumns(random: () => number): number[][] {
    const half = CT_GEOMETRY.COLS / 2
    const targetColumn: number[][] = []
    for (let side = 0; side < 2; side++) {
        const four = Math.floor(random() * half)
        const columns: number[] = []
        for (let column = 0; column < half; column++) {
            for (let count = 0; count < (column === four ? 4 : 3); count++) columns.push(column + side * half)
        }
        targetColumn.push(shuffle(columns, random))
    }
    return targetColumn
}

// A main field (ct-gen-1): the target columns as above; the four other
// cells of every row get two circles open at the bottom and two closed
// ones in a shuffled order. Row-major, 60 cells.
export function generateMainField(random: () => number): CtCellType[] {
    const { COLS, ROWS } = CT_GEOMETRY
    const targetColumn = uprightTargetColumns(random)
    const cells: CtCellType[] = []
    for (let row = 0; row < ROWS; row++) {
        const others = shuffle<CtCellType>(["u", "u", "c", "c"], random)
        let next = 0
        for (let column = 0; column < COLS; column++) {
            if (column === targetColumn[0][row] || column === targetColumn[1][row]) cells.push("t")
            else cells.push(others[next++])
        }
    }
    return cells
}

// An upright field of the closed set (ct-gen-1c): the target columns as in
// ct-gen-1; the two other cells of each half of a row get one circle open
// on the left and one open on the right, in a shuffled order
export function generateUprightClosedField(random: () => number): CtCellType[] {
    const { COLS, ROWS } = CT_GEOMETRY
    const half = COLS / 2
    const targetColumn = uprightTargetColumns(random)
    const cells: CtCellType[] = []
    for (let row = 0; row < ROWS; row++) {
        const halves = [shuffle<CtCellType>(["l", "r"], random), shuffle<CtCellType>(["l", "r"], random)]
        const next = [0, 0]
        for (let column = 0; column < COLS; column++) {
            const side = column < half ? 0 : 1
            if (column === targetColumn[side][row]) cells.push("t")
            else cells.push(halves[side][next[side]++])
        }
    }
    return cells
}

// A wide field (ct-gen-1w, ct-gen-1wc): per half (5 columns x 6 rows) the
// targets per row (four rows 2, two rows 1, shuffled) are dealt row by row
// to the columns with the most targets still to place (ties in a shuffled
// order), so every column of the half ends with exactly 2; then the other
// cells of each half-row get the set's two distractor kinds equally (four
// cells 2 + 2; of the four half-rows with three cells two get 2 + 1 and two
// 1 + 2, shuffled). Row-major, 60 cells, 10 columns.
export function generateWideField(random: () => number, set: CtStimulusSet): CtCellType[] {
    const { WIDE_COLS, WIDE_ROWS } = CT_GEOMETRY
    const half = WIDE_COLS / 2
    const [first, second] = CT_DISTRACTORS[set]
    const cells: CtCellType[] = new Array<CtCellType>(WIDE_COLS * WIDE_ROWS).fill(first)
    for (let side = 0; side < 2; side++) {
        const perRow = shuffle([2, 2, 2, 2, 1, 1], random)
        const left = new Array<number>(half).fill(2)
        const threeCellMix = shuffle<0 | 1>([0, 0, 1, 1], random)
        let threeCellRow = 0
        for (let row = 0; row < WIDE_ROWS; row++) {
            // the columns with the most targets left first, ties shuffled
            const order = shuffle(Array.from({ length: half }, (_, column) => column), random).sort((a, b) => left[b] - left[a])
            const chosen = new Set(order.slice(0, perRow[row]))
            chosen.forEach((column) => { left[column] -= 1 })
            const others = half - perRow[row]
            const mix: CtCellType[] = others === 4
                ? [first, first, second, second]
                : threeCellMix[threeCellRow++] === 0 ? [first, first, second] : [first, second, second]
            const dealt = shuffle(mix, random)
            let next = 0
            for (let column = 0; column < half; column++) {
                cells[row * WIDE_COLS + side * half + column] = chosen.has(column) ? "t" : dealt[next++]
            }
        }
    }
    return cells
}

// The practice field (3 x 4; the specification gives only the size and the
// counts): every row a shuffled order of one target and one circle of each
// distractor kind of the set (open at the bottom and closed; in the closed
// set open on the left and open on the right); drawn again while all four
// targets would stand in one column
export function generatePracticeField(random: () => number, set: CtStimulusSet = "gapTop"): CtCellType[] {
    const { PRACTICE_COLS, PRACTICE_ROWS } = CT_GEOMETRY
    const types: readonly CtCellType[] = ["t", ...CT_DISTRACTORS[set]]
    for (let attempt = 0; attempt < 100; attempt++) {
        const cells: CtCellType[] = []
        for (let row = 0; row < PRACTICE_ROWS; row++) cells.push(...shuffle(types, random))
        const columns = new Set(cells.map((type, index) => (type === "t" ? index % PRACTICE_COLS : -1)).filter((column) => column >= 0))
        if (columns.size >= 2) return cells
    }
    // practically unreachable (a chance of 1 in 27 per draw): a fixed diagonal
    const [u, c] = CT_DISTRACTORS[set]
    return ["t", u, c, c, "t", u, u, c, "t", "t", c, u]
}

export interface CtPlan {
    seed: number
    generatorVersion: string
    practice: CtCellType[]
    // the two main fields, drawn independently and never identical
    fields: [CtCellType[], CtCellType[]]
}

// the main field's generator of a combination of the settings
export function generateFieldFor(random: () => number, variant: CtVariant): CtCellType[] {
    if (variant.fieldFormat === "wide") return generateWideField(random, variant.stimulusSet)
    return variant.stimulusSet === "closed" ? generateUprightClosedField(random) : generateMainField(random)
}

// the default variant draws exactly as 1.0 did (the same seed, the same fields)
export function buildCancellationPlan(seed: number, variant: CtVariant = CT_DEFAULT_VARIANT): CtPlan {
    const random = seededRandom(seed)
    const practice = generatePracticeField(random, variant.stimulusSet)
    const first = generateFieldFor(random, variant)
    let second = generateFieldFor(random, variant)
    while (second.join("") === first.join("")) second = generateFieldFor(random, variant)
    return { seed, generatorVersion: generatorVersionOf(variant), practice, fields: [first, second] }
}

// --- geometry ---------------------------------------------------------------------

export function cellCentre(index: number, grid: CtGrid): { x: number; y: number } {
    const { CELL_PX } = CT_GEOMETRY
    return { x: CELL_PX / 2 + CELL_PX * (index % grid.cols), y: CELL_PX / 2 + CELL_PX * Math.floor(index / grid.cols) }
}

export function fieldSize(grid: CtGrid): { width: number; height: number } {
    return { width: grid.cols * CT_GEOMETRY.CELL_PX, height: grid.rows * CT_GEOMETRY.CELL_PX }
}

// the hit areas, as rectangles in field coordinates
export function hitAreas(grid: CtGrid): Array<{ index: number; left: number; top: number; width: number; height: number }> {
    const half = CT_GEOMETRY.HIT_PX / 2
    return Array.from({ length: grid.cols * grid.rows }, (_, index) => {
        const centre = cellCentre(index, grid)
        return { index, left: centre.x - half, top: centre.y - half, width: CT_GEOMETRY.HIT_PX, height: CT_GEOMETRY.HIT_PX }
    })
}

export interface CtLocated {
    // the cell whose square of 48 x 48 holds the press (its hit area or the gap around it)
    cell: number
    // the offset from that cell's centre, CSS px
    dx: number
    dy: number
    // inside the cell's hit area (both edges included)
    inCell: boolean
}

// a press in field coordinates (CSS px from the field's corner); null outside the field surface
export function locatePress(x: number, y: number, grid: CtGrid): CtLocated | null {
    const { width, height } = fieldSize(grid)
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > width || y > height) return null
    const { CELL_PX, HIT_PX } = CT_GEOMETRY
    const column = Math.min(grid.cols - 1, Math.floor(x / CELL_PX))
    const row = Math.min(grid.rows - 1, Math.floor(y / CELL_PX))
    const cell = row * grid.cols + column
    const centre = cellCentre(cell, grid)
    const dx = x - centre.x
    const dy = y - centre.y
    return { cell, dx, dy, inCell: Math.abs(dx) <= HIT_PX / 2 && Math.abs(dy) <= HIT_PX / 2 }
}

// A press the field surface received lies on the surface: a browser that
// reports whole-pixel pointer coordinates against a fractional field corner
// can put it a fraction of a pixel past an edge. Pulled back onto the
// surface, it counts as a press beside the nearest circle instead of being
// lost (every press is logged, spec section 5).
export function clampToField(x: number, y: number, grid: CtGrid): { x: number; y: number } {
    const { width, height } = fieldSize(grid)
    return { x: Math.min(Math.max(x, 0), width), y: Math.min(Math.max(y, 0), height) }
}

export function sideOf(index: number, grid: CtGrid): CtSide {
    return index % grid.cols < grid.cols / 2 ? "L" : "R"
}

export function rowOf(index: number, grid: CtGrid): number {
    return Math.floor(index / grid.cols)
}

export function columnOf(index: number, grid: CtGrid): number {
    return index % grid.cols
}

// where a cell's circle has its gap: the target of the default set at the
// top, u at the bottom, l on the left, r on the right; c and the target of
// the closed set have none
export function gapOf(type: CtCellType, set: CtStimulusSet = "gapTop"): CtGap | null {
    if (type === "t") return set === "closed" ? null : "top"
    if (type === "u") return "bottom"
    if (type === "l") return "left"
    if (type === "r") return "right"
    return null
}

const GAP_CENTRE_DEG: Readonly<Record<CtGap, number>> = { top: 0, right: 90, bottom: 180, left: 270 }

// the outline of a circle with its 60 degree gap centred at the given
// position: an SVG path (an arc from the gap's one end to the other,
// clockwise, butt caps) or null for a closed circle (drawn as a <circle>);
// angles 0 at the top, clockwise
export function circlePath(gap: CtGap | null, cx: number, cy: number, radius: number = CT_GEOMETRY.RADIUS_PX, gapDeg: number = CT_GEOMETRY.GAP_DEG): string | null {
    if (gap === null) return null
    const gapCentre = GAP_CENTRE_DEG[gap]
    const start = ((gapCentre + gapDeg / 2) * Math.PI) / 180
    const end = ((gapCentre - gapDeg / 2 + 360) * Math.PI) / 180
    const point = (angle: number) => `${(cx + radius * Math.sin(angle)).toFixed(3)} ${(cy - radius * Math.cos(angle)).toFixed(3)}`
    return `M ${point(start)} A ${radius} ${radius} 0 1 1 ${point(end)}`
}

// the mark across a circle: lower left to upper right
export function markLine(cx: number, cy: number): { x1: number; y1: number; x2: number; y2: number } {
    const half = CT_GEOMETRY.MARK_HALF_PX
    return { x1: cx - half, y1: cy + half, x2: cx + half, y2: cy - half }
}

// --- presses and records -------------------------------------------------------------

export interface CtPress {
    cell: number
    dx: number
    dy: number
    inCell: boolean
    // from the field's onset (ms)
    tMs: number
    method: CtInputMethod
}

export type CtStepKind = "hit" | "false" | "revisitImmediate" | "revisitDelayed" | "outside"

// The kind of every press, in order: the first press on a cell is a first
// selection (a hit on a target, a false mark on a circle without the gap at
// the top); a press on the cell of the previous cell press is an immediate
// revisit, on a cell marked earlier with another cell chosen in between a
// delayed revisit; a press beside the circles changes nothing of this
// order. The check sequence target A, A, target B, A gives hit, immediate
// revisit, hit, delayed revisit.
export function classifyPresses(cells: readonly CtCellType[], presses: ReadonlyArray<Pick<CtPress, "cell" | "inCell">>): CtStepKind[] {
    const marked = new Set<number>()
    let previous: number | null = null
    return presses.map((press) => {
        if (!press.inCell) return "outside"
        if (!marked.has(press.cell)) {
            marked.add(press.cell)
            previous = press.cell
            return cells[press.cell] === "t" ? "hit" : "false"
        }
        const kind: CtStepKind = press.cell === previous ? "revisitImmediate" : "revisitDelayed"
        previous = press.cell
        return kind
    })
}

export interface CtFieldScore {
    // different targets marked, and the targets left out
    hits: number
    omissions: number
    // different circles marked that are not targets
    falseMarks: number
    revisitsImmediate: number
    revisitsDelayed: number
    // presses beside the circles (in the field's gaps and margins)
    outside: number
    // omitted targets in the left and in the right half; the side measure
    // is left minus right (positive: more omissions on the left; 0 without any)
    omittedLeft: number
    omittedRight: number
    sideMeasure: number
    // the half of the first selected target, "n" without one (not determinable)
    firstSide: CtSide | "n"
    // the closed set: the false marks on circles open on the left and on the right
    falseLeftGap: number
    falseRightGap: number
    // every cell marked at the end
    marked: boolean[]
}

export function scoreField(cells: readonly CtCellType[], presses: ReadonlyArray<Pick<CtPress, "cell" | "inCell">>, grid: CtGrid): CtFieldScore {
    const kinds = classifyPresses(cells, presses)
    const marked = cells.map(() => false)
    presses.forEach((press, index) => {
        if (kinds[index] === "hit" || kinds[index] === "false") marked[press.cell] = true
    })
    let omittedLeft = 0
    let omittedRight = 0
    cells.forEach((type, index) => {
        if (type !== "t" || marked[index]) return
        if (sideOf(index, grid) === "L") omittedLeft += 1
        else omittedRight += 1
    })
    const firstHit = presses.findIndex((_, index) => kinds[index] === "hit")
    const count = (kind: CtStepKind) => kinds.filter((value) => value === kind).length
    const targets = cells.filter((type) => type === "t").length
    const hits = count("hit")
    return {
        hits,
        omissions: targets - hits,
        falseMarks: count("false"),
        revisitsImmediate: count("revisitImmediate"),
        revisitsDelayed: count("revisitDelayed"),
        outside: count("outside"),
        omittedLeft,
        omittedRight,
        sideMeasure: omittedLeft - omittedRight,
        firstSide: firstHit >= 0 ? sideOf(presses[firstHit].cell, grid) : "n",
        falseLeftGap: cells.filter((type, index) => type === "l" && marked[index]).length,
        falseRightGap: cells.filter((type, index) => type === "r" && marked[index]).length,
        marked
    }
}

export interface CtFieldRecord {
    kind: "field"
    stage: CtStage
    isPractice: boolean
    // 0: the practice field; 1 and 2: the main fields
    fieldIndex: number
    // the field's cells (row-major, t / u / c)
    layout: string
    end: CtEnd
    technical: CtTechnical | null
    // from the onset to "Done" (ms); null for a field whose time ran out or that was interrupted
    durationMs: number | null
    presses: CtPress[]
    // presses on the runner outside the field (except "Done") while the field was on screen
    outsideRunner: number
    // times another window took the focus while the field was on screen (logged only)
    blurCount: number
    stageLayout: CtStageLayout
    devicePixelRatio: number | null
    timestampIso: string
    // v0.20.9: the main field's format (absent before: upright)
    fieldFormat?: CtFieldFormat
}

export interface CtEndRecord {
    kind: "end"
    // "Skip task" (before any main field was recorded, the main intro after
    // the practice included: skipped; later: ended early)
    skipped: boolean
    seed: number
    generatorVersion: string
    geometryVersion: string
    uiLanguage: string
    // the window when the first main field began ("1366x768")
    viewport: string | null
    // a later run of this device in the same session run (repeatMarker.ts)
    repeat: boolean
    // from the first screen's button to the end (s)
    durationSec: number | null
    // v0.20.9: the settings of the run (absent before: the defaults)
    fieldFormat?: CtFieldFormat
    stimulusSet?: CtStimulusSet
}

export type CtRecord = CtFieldRecord | CtEndRecord

export function isCtEndRecord(record: CtRecord): record is CtEndRecord {
    return (record as CtEndRecord).kind === "end"
}

// --- the compact strings ---------------------------------------------------------------

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
// an offset from a cell's centre: -24 to +24 CSS px, one character
const OFFSET_SHIFT = 24
// the time from the onset in hundredths of a second, three characters
const TIME_MAX_CS = 62 * 62 * 62 - 1
// a press beside the circles is written with this prefix
const OUTSIDE_PREFIX = "~"

function charOf(value: number): string {
    return ALPHABET[Math.max(0, Math.min(ALPHABET.length - 1, value))]
}

function valueOf(char: string): number {
    return ALPHABET.indexOf(char)
}

function timeCode(tMs: number): string {
    let value = Math.max(0, Math.min(TIME_MAX_CS, Math.round(tMs / 10)))
    const digits: string[] = []
    for (let index = 0; index < 3; index++) {
        digits.unshift(ALPHABET[value % 62])
        value = Math.floor(value / 62)
    }
    return digits.join("")
}

// The layout of a field as it ended: one character per cell, row-major
// (t the target: open at the top, in the closed set closed; u open at the
// bottom, c closed; l open on the left, r open on the right), in upper
// case where the cell was marked ("tTuc…"); 60 characters for a main field
// (6 per row upright, 10 per row wide)
export function layoutCodeOf(cells: readonly CtCellType[], marked?: readonly boolean[]): string {
    return cells.map((type, index) => (marked?.[index] ? type.toUpperCase() : type)).join("")
}

// a layout of one set only (t, u, c or t, l, r)
export function cellsOfLayout(code: string): CtCellType[] | null {
    const lower = code.toLowerCase()
    if (!/^[tuc]+$/.test(lower) && !/^[tlr]+$/.test(lower)) return null
    return lower.split("") as CtCellType[]
}

export function markedOfLayout(code: string): boolean[] {
    return code.split("").map((char) => char !== char.toLowerCase())
}

// One press: the cell (0-9a-zA-X for 0 to 59), the offset from its centre
// in x and in y (whole CSS px + 24, one character each: "o" = 0), the time
// from the onset in hundredths of a second (three characters, base 62);
// a press beside the circles carries "~" in front (the cell is the nearest
// one). "a6o02Q": cell 10 (row 2, column 5), 18 px left of its centre, at
// its height, after 1.76 s; "~a0o02Q": a press in the gap 24 px left of
// that centre. Never a leading "-".
export function pressCodeOf(press: Pick<CtPress, "cell" | "dx" | "dy" | "inCell" | "tMs">): string {
    const offset = (value: number) => charOf(Math.round(Math.max(-OFFSET_SHIFT, Math.min(OFFSET_SHIFT, value))) + OFFSET_SHIFT)
    return `${press.inCell ? "" : OUTSIDE_PREFIX}${charOf(press.cell)}${offset(press.dx)}${offset(press.dy)}${timeCode(press.tMs)}`
}

export interface CtDecodedPress {
    cell: number
    dx: number
    dy: number
    inCell: boolean
    tMs: number
}

// the reverse of the press codes, read in order; garbage ends the reading
export function decodePressLog(log: string): CtDecodedPress[] {
    const presses: CtDecodedPress[] = []
    let index = 0
    while (index < log.length) {
        const inCell = log[index] !== OUTSIDE_PREFIX
        if (!inCell) index += 1
        const chunk = log.slice(index, index + 6)
        if (chunk.length < 6) break
        const values = chunk.split("").map(valueOf)
        if (values.some((value) => value < 0) || values[0] > 59 || values[1] > 2 * OFFSET_SHIFT || values[2] > 2 * OFFSET_SHIFT) break
        presses.push({
            cell: values[0],
            dx: values[1] - OFFSET_SHIFT,
            dy: values[2] - OFFSET_SHIFT,
            inCell,
            tMs: (values[3] * 62 * 62 + values[4] * 62 + values[5]) * 10
        })
        index += 6
    }
    return presses
}

// a press log without its times (the panel shows the order of the
// selections, never when they were made): every press keeps its cell, its
// offsets and its "~", its time becomes "000"
export function ctTimelessLog(log: string): string {
    return decodePressLog(log).map((press) => pressCodeOf({ ...press, tMs: 0 })).join("")
}

// the presses of a field over two strings of at most 400 characters; the
// rest is counted (the scores always use every press)
export function encodePressLogs(presses: ReadonlyArray<Pick<CtPress, "cell" | "dx" | "dy" | "inCell" | "tMs">>, limit: number = CT_THRESHOLDS.LOG_CHARS): { log: string; log2: string; truncated: number } {
    const logs = ["", ""]
    let slot = 0
    let truncated = 0
    for (const press of presses) {
        const code = pressCodeOf(press)
        while (slot < logs.length && logs[slot].length + code.length > limit) slot += 1
        if (slot >= logs.length) {
            truncated += 1
            continue
        }
        logs[slot] += code
    }
    return { log: logs[0], log2: logs[1], truncated }
}

// --- the summary ------------------------------------------------------------------------

const END_CODES: Record<CtTechnical, string> = { hidden: "h", width: "g", stage: "g", orientation: "g", zoom: "z", pinch: "z" }

// d: "Done"; t: the time ran out; h: the page was hidden; g: the window
// width, the field or the orientation changed; z: the zoom or the pinch zoom
export function endCodeOf(record: Pick<CtFieldRecord, "end" | "technical">): string {
    if (record.end === "done") return "d"
    if (record.end === "timeout") return "t"
    return record.technical ? END_CODES[record.technical] : "g"
}

export function isRegularEnd(code: unknown): boolean {
    return code === "d" || code === "t"
}

export interface CancellationSummary {
    // per main field (f1, f2): how it ended (null: not reached), its scores,
    // the time to "Done" (ms; null for a field whose time ran out or that was
    // interrupted), the layout with the marked cells in upper case, and the
    // press log over two strings
    f1End: string | null
    f1Hits: number | null
    f1False: number | null
    f1RevImm: number | null
    f1RevDel: number | null
    f1Outside: number | null
    f1Ms: number | null
    f1OmitL: number | null
    f1OmitR: number | null
    f1First: string | null
    f1Layout: string | null
    f1Log: string | null
    f1Log2: string | null
    f2End: string | null
    f2Hits: number | null
    f2False: number | null
    f2RevImm: number | null
    f2RevDel: number | null
    f2Outside: number | null
    f2Ms: number | null
    f2OmitL: number | null
    f2OmitR: number | null
    f2First: string | null
    f2Layout: string | null
    f2Log: string | null
    f2Log2: string | null
    // main fields started and regularly ended ("Done" or the time limit)
    validFields: number
    // two valid fields: the mean of the two hit shares (%, equal weight)
    hitShare: number | null
    // exactly one valid field: its hit share (%), a result with its own denominator
    hitShareOne: number | null
    // two valid fields: the mean of the two side measures (omitted left - right)
    sideIndex: number | null
    // the practice field: hits:false marks:revisits:end ("4:0:1:d"), null without one
    practice: string | null
    seed: number | null
    generatorVersion: string
    geometryVersion: string
    uiLanguage: string | null
    viewport: string | null
    devicePixelRatio: number | null
    // the layout of the main fields: "p" upright, "l" landscape, "pl" both
    stageLayout: string | null
    // the presses of the main fields by input: "m12t0p0"
    inputs: string
    // presses on the runner beside the field while a main field was on screen
    outsideRunner: number
    // presses not in the logs (beyond two strings per field)
    logTruncated: number
    // times another window took the focus during a main field (logged only)
    blurCount: number
    skipped: boolean
    endedEarly: boolean
    repeat: boolean
    // a repeated run stays out of the class results (no other rule excludes)
    qualityExclude: boolean
    durationSec: number | null
    // v0.20.9: the settings ("upright" or "wide", "gapTop" or "closed") and,
    // for the closed set, the false marks on circles open on the left and
    // on the right over the regularly ended main fields (null in the default
    // set and without such a field)
    fieldFormat: CtFieldFormat
    stimulusSet: CtStimulusSet
    falseLeftGap: number | null
    falseRightGap: number | null
    // the platform's quality fields, both always 0: the task's own rule
    // decides who is evaluable
    suspectCount: number
    timeoutRate: number
}

type FieldKeys = "End" | "Hits" | "False" | "RevImm" | "RevDel" | "Outside" | "Ms" | "OmitL" | "OmitR" | "First" | "Layout" | "Log" | "Log2"

function fieldPart(prefix: "f1" | "f2", record: CtFieldRecord | null, grid: CtGrid): { part: Record<`${"f1" | "f2"}${FieldKeys}`, unknown>; truncated: number } {
    const key = (name: FieldKeys) => `${prefix}${name}`
    if (!record) {
        const empty = Object.fromEntries((["End", "Hits", "False", "RevImm", "RevDel", "Outside", "Ms", "OmitL", "OmitR", "First", "Layout", "Log", "Log2"] as FieldKeys[]).map((name) => [key(name), null]))
        return { part: empty as Record<`${"f1" | "f2"}${FieldKeys}`, unknown>, truncated: 0 }
    }
    const cells = cellsOfLayout(record.layout) ?? []
    const score = scoreField(cells, record.presses, grid)
    const regular = record.end !== "technical"
    const logs = encodePressLogs(record.presses)
    const part = {
        [key("End")]: endCodeOf(record),
        [key("Hits")]: regular ? score.hits : null,
        [key("False")]: regular ? score.falseMarks : null,
        [key("RevImm")]: regular ? score.revisitsImmediate : null,
        [key("RevDel")]: regular ? score.revisitsDelayed : null,
        [key("Outside")]: regular ? score.outside : null,
        [key("Ms")]: record.end === "done" && typeof record.durationMs === "number" && Number.isFinite(record.durationMs) ? Math.max(0, Math.round(record.durationMs)) : null,
        [key("OmitL")]: regular ? score.omittedLeft : null,
        [key("OmitR")]: regular ? score.omittedRight : null,
        [key("First")]: regular ? score.firstSide : null,
        [key("Layout")]: layoutCodeOf(cells, score.marked),
        [key("Log")]: logs.log,
        [key("Log2")]: logs.log2
    }
    return { part: part as Record<`${"f1" | "f2"}${FieldKeys}`, unknown>, truncated: logs.truncated }
}

const share = (hits: number) => (100 * hits) / CT_STRUCTURE.TARGETS

export function computeCancellationSummary(records: readonly CtRecord[]): CancellationSummary {
    const end = records.find(isCtEndRecord) ?? null
    const fields = records.filter((record): record is CtFieldRecord => !isCtEndRecord(record))
    const practice = fields.find((record) => record.stage === "practice") ?? null
    const main = fields.filter((record) => record.stage === "main")
    const first = main.find((record) => record.fieldIndex === 1) ?? null
    const second = main.find((record) => record.fieldIndex === 2) ?? null
    const fieldFormat: CtFieldFormat = end?.fieldFormat ?? main.find((record) => record.fieldFormat)?.fieldFormat ?? "upright"
    const stimulusSet: CtStimulusSet = end?.stimulusSet ?? stimulusSetOfCells(cellsOfLayout(fields[0]?.layout ?? "") ?? [])
    const grid = mainGridOf(fieldFormat)
    const one = fieldPart("f1", first, grid)
    const two = fieldPart("f2", second, grid)
    const valid = [first, second].filter((record): record is CtFieldRecord => record !== null && record.end !== "technical")
    const scores = valid.map((record) => scoreField(cellsOfLayout(record.layout) ?? [], record.presses, grid))
    const validFields = valid.length
    const practiceScore = practice ? scoreField(cellsOfLayout(practice.layout) ?? [], practice.presses, CT_PRACTICE_GRID) : null
    const presses = main.flatMap((record) => record.presses)
    const methodCount = (method: CtInputMethod) => presses.filter((press) => press.method === method).length
    const layouts = new Set(main.map((record) => record.stageLayout))
    const skipped = end?.skipped === true && main.length === 0
    const repeat = end?.repeat === true
    const ratio = main.find((record) => typeof record.devicePixelRatio === "number")?.devicePixelRatio ?? practice?.devicePixelRatio ?? null
    return {
        ...(one.part as Pick<CancellationSummary, `f1${FieldKeys}`>),
        ...(two.part as Pick<CancellationSummary, `f2${FieldKeys}`>),
        validFields,
        hitShare: validFields === 2 ? (share(scores[0].hits) + share(scores[1].hits)) / 2 : null,
        hitShareOne: validFields === 1 ? share(scores[0].hits) : null,
        sideIndex: validFields === 2 ? (scores[0].sideMeasure + scores[1].sideMeasure) / 2 : null,
        practice: practice && practiceScore
            ? `${practiceScore.hits}:${practiceScore.falseMarks}:${practiceScore.revisitsImmediate + practiceScore.revisitsDelayed}:${endCodeOf(practice)}`
            : null,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? generatorVersionOf({ fieldFormat, stimulusSet }),
        geometryVersion: end?.geometryVersion ?? geometryVersionOf(fieldFormat),
        uiLanguage: end?.uiLanguage ?? null,
        viewport: end?.viewport ?? null,
        devicePixelRatio: typeof ratio === "number" && Number.isFinite(ratio) ? Number(ratio.toFixed(3)) : null,
        stageLayout: main.length === 0 ? null : `${layouts.has("portrait") ? "p" : ""}${layouts.has("landscape") ? "l" : ""}`,
        inputs: `m${methodCount("mouse")}t${methodCount("touch")}p${methodCount("pen")}`,
        outsideRunner: main.reduce((sum, record) => sum + Math.max(0, Math.round(record.outsideRunner)), 0),
        logTruncated: one.truncated + two.truncated,
        blurCount: main.reduce((sum, record) => sum + Math.max(0, Math.round(record.blurCount)), 0),
        skipped,
        endedEarly: end?.skipped === true && main.length > 0 && main.length < CT_STRUCTURE.MAIN_FIELDS,
        repeat,
        qualityExclude: repeat,
        durationSec: end?.durationSec ?? null,
        fieldFormat,
        stimulusSet,
        falseLeftGap: stimulusSet === "closed" && scores.length > 0 ? scores.reduce((sum, score) => sum + score.falseLeftGap, 0) : null,
        falseRightGap: stimulusSet === "closed" && scores.length > 0 ? scores.reduce((sum, score) => sum + score.falseRightGap, 0) : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- reading a summary back ---------------------------------------------------------

export interface CtFieldStep {
    // the press's place among all presses of the field (0-based)
    press: number
    cell: number
    kind: CtStepKind
    tMs: number
    dx: number
    dy: number
}

export interface CtFieldView {
    index: 1 | 2
    // the field's grid (6 x 10 upright, 10 x 6 wide) and its set
    grid: CtGrid
    stimulusSet: CtStimulusSet
    // null: not reached
    end: string | null
    regular: boolean
    cells: CtCellType[] | null
    marked: boolean[]
    // every press of the log in order, classified (the scores' rules)
    steps: CtFieldStep[]
    // presses of the field that are not in the log
    missingSteps: number
    hits: number | null
    falseMarks: number | null
    revisitsImmediate: number | null
    revisitsDelayed: number | null
    outside: number | null
    durationMs: number | null
    omittedLeft: number | null
    omittedRight: number | null
    firstSide: string | null
    // the closed set: the false marks on circles open on the left and on the right (from the layout)
    falseLeftGap: number | null
    falseRightGap: number | null
}

const numberOrNull = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null)

export function fieldViewOf(summary: Record<string, unknown>, index: 1 | 2): CtFieldView {
    const prefix = `f${index}`
    const read = (name: string) => summary[`${prefix}${name}`]
    const end = typeof read("End") === "string" ? (read("End") as string) : null
    const layout = typeof read("Layout") === "string" ? (read("Layout") as string) : null
    const cells = layout ? cellsOfLayout(layout) : null
    const log = `${typeof read("Log") === "string" ? read("Log") : ""}${typeof read("Log2") === "string" ? read("Log2") : ""}`
    const decoded = decodePressLog(log)
    const kinds = cells ? classifyPresses(cells, decoded) : decoded.map((press) => (press.inCell ? "hit" : "outside") as CtStepKind)
    const steps = decoded.map((press, place) => ({ press: place, cell: press.cell, kind: kinds[place], tMs: press.tMs, dx: press.dx, dy: press.dy }))
    const counts = ["Hits", "False", "RevImm", "RevDel", "Outside"].map((name) => numberOrNull(read(name)))
    const total = counts.every((value) => value !== null) ? (counts as number[]).reduce((sum, value) => sum + value, 0) : steps.length
    const stimulusSet = cells ? stimulusSetOfCells(cells) : summary.stimulusSet === "closed" ? "closed" : "gapTop"
    const regular = isRegularEnd(end)
    const gapCount = (letter: string) => (stimulusSet === "closed" && regular && layout ? layout.split("").filter((char) => char === letter).length : null)
    return {
        index,
        grid: mainGridOf(fieldFormatOf(summary)),
        stimulusSet,
        end,
        regular,
        cells,
        marked: layout ? markedOfLayout(layout) : [],
        steps,
        missingSteps: Math.max(0, total - steps.length),
        hits: counts[0],
        falseMarks: counts[1],
        revisitsImmediate: counts[2],
        revisitsDelayed: counts[3],
        outside: counts[4],
        durationMs: numberOrNull(read("Ms")),
        omittedLeft: numberOrNull(read("OmitL")),
        omittedRight: numberOrNull(read("OmitR")),
        firstSide: typeof read("First") === "string" ? (read("First") as string) : null,
        falseLeftGap: gapCount("L"),
        falseRightGap: gapCount("R")
    }
}

// The marks and the targets left out of a drawn path up to step `shown`:
// the marks of the steps shown so far and, once every step is shown, the
// layout's marks as well (the layout holds every press, also those beyond
// the logs). The targets left out always come from the layout's marks, so
// a target found by a press beyond the logs never shows as left out.
export function ctPathMarks(
    cells: readonly CtCellType[],
    steps: ReadonlyArray<Pick<CtFieldStep, "cell" | "kind">>,
    shown: number,
    layoutMarked: readonly boolean[]
): { marked: boolean[]; omitted: boolean[] } {
    const finalMarked = cells.map((_, index) => layoutMarked[index] === true)
    for (const step of steps) if (step.kind === "hit" || step.kind === "false") finalMarked[step.cell] = true
    const marked = cells.map(() => false)
    for (const step of steps.slice(0, Math.max(0, shown))) if (step.kind === "hit" || step.kind === "false") marked[step.cell] = true
    if (shown >= steps.length) finalMarked.forEach((value, index) => { if (value) marked[index] = true })
    return { marked, omitted: cells.map((type, index) => type === "t" && !finalMarked[index]) }
}

export interface CtStepBadge {
    kind: "hit" | "false" | "revisit"
    cell: number
    // the step numbers (1-based over every press, presses beside the circles included)
    numbers: number[]
}

// The numbered badges of a path up to step `shown`: one per first
// selection, and one per revisited cell that carries the numbers of all its
// revisits shown so far, so a circle pressed again and again never hides a
// number under another (A, B, A, C, A: one revisit badge "3 · 5" on A).
// Presses beside the circles get no badge but keep their number.
// A badge's label: its step numbers joined by a middle dot between thin
// spaces ("3 · 5"), never by a comma, which reads as a decimal in German.
export const CT_BADGE_SEPARATOR = "\u2009\u00b7\u2009"

export function ctBadgeLabel(numbers: readonly number[]): string {
    return numbers.join(CT_BADGE_SEPARATOR)
}

export function ctStepBadges(steps: ReadonlyArray<Pick<CtFieldStep, "cell" | "kind">>, shown: number): CtStepBadge[] {
    const badges: CtStepBadge[] = []
    const revisits = new Map<number, CtStepBadge>()
    steps.slice(0, Math.max(0, shown)).forEach((step, place) => {
        if (step.kind === "outside") return
        if (step.kind === "hit" || step.kind === "false") {
            badges.push({ kind: step.kind, cell: step.cell, numbers: [place + 1] })
            return
        }
        const badge = revisits.get(step.cell)
        if (badge) {
            badge.numbers.push(place + 1)
            return
        }
        const fresh: CtStepBadge = { kind: "revisit", cell: step.cell, numbers: [place + 1] }
        revisits.set(step.cell, fresh)
        badges.push(fresh)
    })
    return badges
}

// --- the class view -----------------------------------------------------------------

// the persons of the class overview: two regularly ended fields
export function ctQualifies(summary: Record<string, unknown>): boolean {
    return summary.validFields === 2 && typeof summary.hitShare === "number" && Number.isFinite(summary.hitShare)
}

export function ctOneField(summary: Record<string, unknown>): boolean {
    return summary.validFields === 1 && typeof summary.hitShareOne === "number" && Number.isFinite(summary.hitShareOne)
}

// a field's own value of a person with two valid fields (null otherwise)
export function ctFieldValue(summary: Record<string, unknown>, index: 1 | 2, name: "Hits" | "False" | "RevImm" | "RevDel" | "Outside" | "OmitL" | "OmitR"): number | null {
    if (!ctQualifies(summary)) return null
    return numberOrNull(summary[`f${index}${name}`])
}

// the mean of the two fields of a person with two valid fields
export function ctFieldMean(summary: Record<string, unknown>, pick: (index: 1 | 2) => number | null): number | null {
    if (!ctQualifies(summary)) return null
    const first = pick(1)
    const second = pick(2)
    return first === null || second === null ? null : (first + second) / 2
}

export function ctHitShareOfField(summary: Record<string, unknown>, index: 1 | 2): number | null {
    const hits = ctFieldValue(summary, index, "Hits")
    return hits === null ? null : share(hits)
}

// the first search side of each field of a person with two valid fields,
// as counts (left, right, not determinable)
export function ctFirstSideCounts(summary: Record<string, unknown>, index: 1 | 2): Array<number | null> {
    if (!ctQualifies(summary)) return [null, null, null]
    const side = summary[`f${index}First`]
    return [side === "L" ? 1 : 0, side === "R" ? 1 : 0, side === "n" ? 1 : 0]
}

// The pooled cell map: per grid position the targets that stood there and
// the targets found there, over both fields of every person with two valid
// fields (each field's target counts once; positions without a target
// stay empty, so no different target places are overlaid); only the runs
// of one field format (a session has one; its grid gives the positions)
export function ctCellMap(summaries: ReadonlyArray<Record<string, unknown>>, format: CtFieldFormat = "upright"): { targets: number[]; hits: number[]; fields: number } {
    const size = CT_GEOMETRY.COLS * CT_GEOMETRY.ROWS
    const targets = new Array<number>(size).fill(0)
    const hits = new Array<number>(size).fill(0)
    let fields = 0
    for (const summary of summaries) {
        if (!ctQualifies(summary) || fieldFormatOf(summary) !== format) continue
        for (const index of [1, 2] as const) {
            const layout = summary[`f${index}Layout`]
            if (typeof layout !== "string" || layout.length !== size) continue
            const cells = cellsOfLayout(layout)
            if (!cells) continue
            fields += 1
            const marked = markedOfLayout(layout)
            cells.forEach((type, cell) => {
                if (type !== "t") return
                targets[cell] += 1
                if (marked[cell]) hits[cell] += 1
            })
        }
    }
    return { targets, hits, fields }
}

// The cell map's colours: one hue, light to dark (a sequential scale), a
// step per 20 % and one for 100 %; the numbers stand in every cell, white
// only on the two darkest steps (from 80 %), near-black on the others, so
// both lines keep at least 4.5:1 on every step (white on the 60–79 % step
// would give 2.9:1)
export const CT_MAP_STEPS = ["#EEF2FA", "#D3DDF1", "#A9BCE3", "#7C97D1", "#4F70BC", "#1F3A93"] as const
export const CT_MAP_LIGHT_TEXT_FROM = 4
export const CT_MAP_DARK_TEXT = "#1A1A1A"

export function ctMapStep(share: number): number {
    const last = CT_MAP_STEPS.length - 1
    return Math.max(0, Math.min(last, Math.floor((share / 100) * last + 1e-9)))
}

export function ctMapTextColor(step: number): string {
    return step >= CT_MAP_LIGHT_TEXT_FROM ? "#FFFFFF" : CT_MAP_DARK_TEXT
}

// The cell map's text sizes in the field's units (a cell is 46 units wide;
// a unit is about 0.8 CSS px on a 720p projector): the share 18 (bold),
// "n=…" 15, smaller only when the map's longest label would not fit 42
// units at 0.62 em per character (13 from n = 100 on, 11 from n = 1000
// on), the same size in every cell of a map
export const CT_MAP_SHARE_SIZE = 18
export const CT_MAP_COUNT_SIZE = 15

export function ctMapCountSize(targets: readonly number[]): number {
    const longest = Math.max(1, ...targets.map((count) => `n=${count}`.length))
    return Math.min(CT_MAP_COUNT_SIZE, Math.floor(42 / (0.62 * longest)))
}

// a small stable hash of a string (FNV-1a, 32 bit)
export function stableHash(text: string): number {
    let hash = 0x811c9dc5
    for (let index = 0; index < text.length; index++) {
        hash ^= text.charCodeAt(index)
        hash = Math.imul(hash, 0x01000193) >>> 0
    }
    return hash >>> 0
}

// "A" ... "Z", then "AA", "AB", ...
export function pathLabelOf(index: number): string {
    let value = index
    let label = ""
    do {
        label = String.fromCharCode(65 + (value % 26)) + label
        value = Math.floor(value / 26) - 1
    } while (value >= 0)
    return label
}

export interface CtPanelField {
    end: string | null
    layout: string | null
    log: string
}

export interface CtPanelPath {
    label: string
    fields: [CtPanelField, CtPanelField]
}

export interface CtPanelData {
    version: string
    // the session's field format (v0.20.9; absent before: upright): the grid of the map and the paths
    fieldFormat: CtFieldFormat
    // the pooled cell map of the class overview (persons with two valid fields)
    cellMap: { targets: number[]; hits: number[]; fields: number }
    persons: number
    // the anonymous search paths: persons with at least one regularly ended
    // field in a stable random order (a hash of their layouts), only from
    // PANEL_MIN_PERSONS on, at most PANEL_CAP, without pseudonym, device or
    // time (the logs keep the order of the presses, their times are zeroed)
    paths: CtPanelPath[]
    // persons with a valid field whose path is not offered (cap or size)
    pathsLeftOut: number
}

// The data of the panel "Cell map and search paths" (the projector after
// the reveal and the dashboard): the counted runs only (never repeats or
// other excluded runs), capped in persons and in characters
export function cancellationPanelData(runs: { counted: ReadonlyArray<Record<string, unknown>>; excluded?: ReadonlyArray<Record<string, unknown>> }, maxChars: number = CT_THRESHOLDS.PANEL_MAX_CHARS): CtPanelData {
    // a session has one field format; runs of another (none in practice) stay out of the panel
    const all = runs.counted.filter((summary) => summary.repeat !== true)
    const wide = all.filter((summary) => fieldFormatOf(summary) === "wide").length
    const fieldFormat: CtFieldFormat = wide > all.length - wide ? "wide" : "upright"
    const counted = all.filter((summary) => fieldFormatOf(summary) === fieldFormat)
    const withField = counted.filter((summary) => typeof summary.validFields === "number" && (summary.validFields as number) >= 1)
    const cellMap = ctCellMap(counted, fieldFormat)
    const base: CtPanelData = { version: geometryVersionOf(fieldFormat), fieldFormat, cellMap, persons: withField.length, paths: [], pathsLeftOut: 0 }
    if (withField.length < CT_THRESHOLDS.PANEL_MIN_PERSONS) return { ...base, pathsLeftOut: withField.length }
    const fieldOf = (summary: Record<string, unknown>, index: 1 | 2): CtPanelField => {
        const end = typeof summary[`f${index}End`] === "string" ? (summary[`f${index}End`] as string) : null
        const regular = isRegularEnd(end)
        const layout = regular && typeof summary[`f${index}Layout`] === "string" ? (summary[`f${index}Layout`] as string) : null
        const log = regular ? ctTimelessLog(`${typeof summary[`f${index}Log`] === "string" ? summary[`f${index}Log`] : ""}${typeof summary[`f${index}Log2`] === "string" ? summary[`f${index}Log2`] : ""}`) : ""
        return { end, layout, log }
    }
    const ordered = withField
        .map((summary) => ({ summary, key: stableHash(`${summary.f1Layout ?? ""}|${summary.f2Layout ?? ""}|${summary.seed ?? ""}`) }))
        .sort((a, b) => a.key - b.key)
    const paths: CtPanelPath[] = []
    let size = JSON.stringify(base).length
    for (const { summary } of ordered) {
        if (paths.length >= CT_THRESHOLDS.PANEL_CAP) break
        const path: CtPanelPath = { label: pathLabelOf(paths.length), fields: [fieldOf(summary, 1), fieldOf(summary, 2)] }
        const added = JSON.stringify(path).length + 1
        if (size + added > maxChars) break
        size += added
        paths.push(path)
    }
    return { ...base, paths, pathsLeftOut: withField.length - paths.length }
}

// the panel's data back from a snapshot (or anything else): null unless it has the shape above
export function readCancellationPanelData(data: unknown): CtPanelData | null {
    if (!data || typeof data !== "object") return null
    const value = data as Partial<CtPanelData>
    const map = value.cellMap
    const size = CT_GEOMETRY.COLS * CT_GEOMETRY.ROWS
    if (!map || !Array.isArray(map.targets) || !Array.isArray(map.hits) || map.targets.length !== size || map.hits.length !== size) return null
    if (!Array.isArray(value.paths)) return null
    return {
        version: typeof value.version === "string" ? value.version : CT_GEOMETRY_VERSION,
        fieldFormat: value.fieldFormat === "wide" ? "wide" : "upright",
        cellMap: { targets: map.targets.map((n) => Number(n) || 0), hits: map.hits.map((n) => Number(n) || 0), fields: Number(map.fields) || 0 },
        persons: Number(value.persons) || 0,
        paths: value.paths.filter((path): path is CtPanelPath => Boolean(path) && typeof path.label === "string" && Array.isArray(path.fields) && path.fields.length === 2),
        pathsLeftOut: Number(value.pathsLeftOut) || 0
    }
}

// the median time to "Done" over the fields ended that way (ms), with its n
export function ctDoneTimeMedian(summaries: ReadonlyArray<Record<string, unknown>>): { amount: number | null; count: number } {
    const values: number[] = []
    for (const summary of summaries) {
        for (const index of [1, 2]) {
            if (summary[`f${index}End`] !== "d") continue
            const value = numberOrNull(summary[`f${index}Ms`])
            if (value !== null) values.push(value)
        }
    }
    const median = medianOrNull(values)
    return { amount: median === null ? null : Math.round(median), count: values.length }
}

// the presses of each input in a summary's "m12t0p0"
export function inputCountsOf(summary: Record<string, unknown>): { mouse: number; touch: number; pen: number } {
    const match = typeof summary.inputs === "string" ? /^m(\d+)t(\d+)p(\d+)$/.exec(summary.inputs) : null
    return match ? { mouse: Number(match[1]), touch: Number(match[2]), pen: Number(match[3]) } : { mouse: 0, touch: 0, pen: 0 }
}

// nobody left a target out (the ceiling): every person with two valid
// fields found every target in both, and every person with only one valid
// field (the dashboard shows them beside the headline) in that one
export function ctNobodyOmitted(summaries: ReadonlyArray<Record<string, unknown>>): boolean {
    const people = summaries.filter(ctQualifies)
    return people.length > 0
        && people.every((summary) => summary.hitShare === 100)
        && summaries.filter(ctOneField).every((summary) => summary.hitShareOne === 100)
}

// --- rehearsal ------------------------------------------------------------------------

export interface CtSimulatedProfile {
    // the order of the search: row by row (alternating), column by column, or scattered
    strategy: "rows" | "columns" | "scattered"
    // which side the search begins on
    startSide: CtSide
    // the chance to leave out a target, to mark a circle without the gap at
    // the top, and to press a marked cell again
    omitRate: number
    falseRate: number
    revisitRate: number
    // the mean time between two presses (ms)
    pace: number
    // the chance that a field is interrupted
    technicalRate: number
}

function normal(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// a synthetic student: most find every target (a ceiling), some leave one
// or two out, some mark a circle without the gap now and then, a few press
// a marked circle again; a pace of 0.6 to 1.6 s per press, so some fields
// run into the 60 s limit
export function drawSimulatedCtProfile(random: () => number): CtSimulatedProfile {
    const draw = random()
    return {
        strategy: draw < 0.55 ? "rows" : draw < 0.8 ? "columns" : "scattered",
        startSide: random() < 0.8 ? "L" : "R",
        omitRate: random() < 0.6 ? 0 : 0.02 + random() * 0.08,
        falseRate: random() < 0.7 ? 0 : 0.01 + random() * 0.03,
        revisitRate: random() < 0.6 ? 0 : 0.03 + random() * 0.07,
        pace: 600 + random() * 1000,
        technicalRate: 0.03
    }
}

// the cells in the order a strategy visits them
function searchOrder(grid: CtGrid, profile: CtSimulatedProfile, random: () => number): number[] {
    const order: number[] = []
    const columns = Array.from({ length: grid.cols }, (_, column) => column)
    if (profile.startSide === "R") columns.reverse()
    if (profile.strategy === "rows") {
        for (let row = 0; row < grid.rows; row++) {
            const line = row % 2 === 0 ? columns : [...columns].reverse()
            for (const column of line) order.push(row * grid.cols + column)
        }
    } else if (profile.strategy === "columns") {
        columns.forEach((column, place) => {
            for (let step = 0; step < grid.rows; step++) {
                const row = place % 2 === 0 ? step : grid.rows - 1 - step
                order.push(row * grid.cols + column)
            }
        })
    } else {
        order.push(...shuffle(Array.from({ length: grid.cols * grid.rows }, (_, cell) => cell), random))
    }
    return order
}

// the presses of one synthetic field and how it ended
export function simulateCtField(random: () => number, cells: readonly CtCellType[], grid: CtGrid, profile: CtSimulatedProfile, limitMs: number): { presses: CtPress[]; end: CtEnd; technical: CtTechnical | null; durationMs: number | null } {
    const presses: CtPress[] = []
    let clock = 900 + random() * 600
    const technicalAt = random() < profile.technicalRate ? 3000 + random() * (limitMs - 6000) : null
    const marked: number[] = []
    const press = (cell: number, inCell = true): boolean => {
        clock += Math.max(150, profile.pace + normal(random) * profile.pace * 0.3)
        if (technicalAt !== null && clock >= technicalAt) return false
        if (clock >= limitMs) return false
        const jitter = () => Math.max(-20, Math.min(20, Math.round(normal(random) * 6)))
        presses.push({ cell, dx: inCell ? jitter() : 23, dy: inCell ? jitter() : 0, inCell, tMs: Math.round(clock), method: "mouse" })
        return true
    }
    for (const cell of searchOrder(grid, profile, random)) {
        const type = cells[cell]
        const wanted = type === "t" ? random() >= profile.omitRate : random() < profile.falseRate
        if (!wanted) continue
        if (!press(cell)) break
        marked.push(cell)
        if (random() < profile.revisitRate) {
            const again = random() < 0.5 || marked.length < 2 ? cell : marked[Math.floor(random() * (marked.length - 1))]
            if (!press(again)) break
        }
        if (random() < 0.02 && !press(cell, false)) break
    }
    if (technicalAt !== null && clock >= technicalAt) return { presses, end: "technical", technical: random() < 0.5 ? "hidden" : "width", durationMs: null }
    if (clock >= limitMs) return { presses, end: "timeout", technical: null, durationMs: null }
    const done = clock + 800 + random() * 1500
    return done >= limitMs ? { presses, end: "timeout", technical: null, durationMs: null } : { presses, end: "done", technical: null, durationMs: Math.round(done) }
}

export function simulateCancellationRecords(
    random: () => number,
    profile: CtSimulatedProfile,
    options: { method: CtInputMethod; devicePixelRatio: number | null; uiLanguage: string; viewport: string | null; stageLayout: CtStageLayout; variant?: CtVariant }
): CtRecord[] {
    const seed = 1 + Math.floor(random() * 2147483646)
    const variant = options.variant ?? CT_DEFAULT_VARIANT
    const plan = buildCancellationPlan(seed, variant)
    const records: CtRecord[] = []
    let clock = 8000
    const field = (stage: CtStage, fieldIndex: number, cells: CtCellType[]) => {
        const grid = gridOf(stage, variant.fieldFormat)
        const limit = stage === "practice" ? CT_TIMING.PRACTICE_LIMIT_MS : CT_TIMING.FIELD_LIMIT_MS
        const result = simulateCtField(random, cells, grid, stage === "practice" ? { ...profile, technicalRate: 0 } : profile, limit)
        records.push({
            kind: "field",
            stage,
            isPractice: stage === "practice",
            fieldIndex,
            layout: cells.join(""),
            end: result.end,
            technical: result.technical,
            durationMs: result.durationMs,
            presses: result.presses.map((item) => ({ ...item, method: options.method })),
            outsideRunner: random() < 0.05 ? 1 : 0,
            blurCount: 0,
            stageLayout: options.stageLayout,
            devicePixelRatio: options.devicePixelRatio,
            timestampIso: new Date(Date.UTC(2026, 9, 21, 10, 0, 0) + clock).toISOString(),
            fieldFormat: variant.fieldFormat
        })
        clock += (result.durationMs ?? limit) + 6000
    }
    field("practice", 0, plan.practice)
    field("main", 1, plan.fields[0])
    field("main", 2, plan.fields[1])
    records.push({
        kind: "end",
        skipped: false,
        seed,
        generatorVersion: plan.generatorVersion,
        geometryVersion: geometryVersionOf(variant.fieldFormat),
        uiLanguage: options.uiLanguage,
        viewport: options.viewport,
        repeat: false,
        durationSec: Number((clock / 1000).toFixed(1)),
        fieldFormat: variant.fieldFormat,
        stimulusSet: variant.stimulusSet
    })
    return records
}

// "Simulate class": fresh runs with a profile of their own per synthetic
// student, scored by the task's own summary, so the person values, the
// layouts, the logs and the counts agree; the seed run's input, ratio,
// window, layout, language and settings are kept, a skipped seed stays as
// it is
export function reconcileSimulatedCancellationSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const counts = inputCountsOf(seed)
    const method: CtInputMethod = counts.touch > counts.mouse && counts.touch >= counts.pen ? "touch" : counts.pen > counts.mouse ? "pen" : "mouse"
    const ratio = typeof seed.devicePixelRatio === "number" && Number.isFinite(seed.devicePixelRatio) && seed.devicePixelRatio > 0 ? seed.devicePixelRatio : 1
    const records = simulateCancellationRecords(random, drawSimulatedCtProfile(random), {
        method,
        devicePixelRatio: ratio,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en",
        viewport: typeof seed.viewport === "string" ? seed.viewport : null,
        stageLayout: seed.stageLayout === "l" ? "landscape" : "portrait",
        variant: { fieldFormat: fieldFormatOf(seed), stimulusSet: seed.stimulusSet === "closed" ? "closed" : "gapTop" }
    })
    return computeCancellationSummary(records) as unknown as Record<string, unknown>
}
