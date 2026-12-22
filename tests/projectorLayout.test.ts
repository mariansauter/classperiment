import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    PROJECTOR_FIT_MIN,
    PROJECTOR_FIT_NOTE_MIN,
    PROJECTOR_TITLE_MIN,
    axisTickLabelGrid,
    fitProjectorTable,
    fitProjectorTitle,
    projectorTitleMin,
    projectorTitleOverflow,
    PROJECTOR_TITLE_MIN_NARROW,
    PROJECTOR_TITLE_WRAP_BELOW,
    placeReferenceLabel,
    referenceLabelBox,
    tickLabelStep
} from "../src/lib/projectorLayout"

// v0.17.11 (F2): the projector's tables fit their box, the header stays one
// row, tick labels never pile up and a reference label stays clear of the dots

test("a table that fits keeps its room-sized text and is measured once", () => {
    let calls = 0
    const result = fitProjectorTable(() => {
        calls += 1
        return { wide: false, tall: false }
    })
    assert.deepEqual(result, { fit: 1, note: 1, overflow: false })
    assert.equal(calls, 1)
})

test("a table wider than its box gets smaller text until every column is inside", () => {
    // the German per-cell table at 1920x1080: four columns need about three quarters of the font
    const result = fitProjectorTable((fit) => ({ wide: fit > 0.76, tall: false }))
    assert.deepEqual(result, { fit: 0.76, note: 1, overflow: false })
})

test("a long note shrinks before the table does", () => {
    const seen: Array<[number, number]> = []
    const result = fitProjectorTable((fit, note) => {
        seen.push([fit, note])
        return { wide: false, tall: note > 0.88 }
    })
    assert.deepEqual(result, { fit: 1, note: 0.88, overflow: false })
    assert.ok(seen.every(([fit]) => fit === 1), "the table's own text stays as it is")
})

test("a table still too tall with the smallest note gets smaller as a whole", () => {
    const result = fitProjectorTable((fit, note) => ({ wide: false, tall: fit * (note === PROJECTOR_FIT_NOTE_MIN ? 1 : 2) > 0.9 }))
    assert.equal(result.note, PROJECTOR_FIT_NOTE_MIN)
    assert.equal(result.fit, 0.88)
    assert.equal(result.overflow, false)
})

test("the note gets back what the smaller table left room for", () => {
    // too tall: the note shrinks to its smallest size, the table to 0.92; then the note grows to 0.84
    const result = fitProjectorTable((fit, note) => ({ wide: false, tall: fit + (0.5 * note) > 1.35 }))
    assert.deepEqual(result, { fit: 0.92, note: 0.84, overflow: false })
    // a table that never fits keeps the smallest note
    assert.equal(fitProjectorTable(() => ({ wide: false, tall: true })).note, PROJECTOR_FIT_NOTE_MIN)
})

test("width first, then height: a wide and tall table", () => {
    const result = fitProjectorTable((fit, note) => ({ wide: fit > 0.84, tall: fit + note > 1.6 }))
    assert.deepEqual(result, { fit: 0.8, note: 0.8, overflow: false })
})

test("a table that never fits stops at the smallest text and says so", () => {
    const result = fitProjectorTable(() => ({ wide: false, tall: true }))
    assert.deepEqual(result, { fit: PROJECTOR_FIT_MIN, note: PROJECTOR_FIT_NOTE_MIN, overflow: true })
    const wide = fitProjectorTable(() => ({ wide: true, tall: false }))
    assert.deepEqual(wide, { fit: PROJECTOR_FIT_MIN, note: 1, overflow: true })
})

test("a long task name gets smaller before it is cut, never under three quarters", () => {
    assert.deepEqual(fitProjectorTitle(() => false, 1), { scale: 1, truncated: false })
    // 10 % too wide: the guess is close, one or two steps more
    const natural = 600
    const room = 545
    const fitted = fitProjectorTitle((scale) => natural * scale > room, room / natural)
    assert.ok(fitted.scale <= room / natural && fitted.scale >= (room / natural) - 0.03, String(fitted.scale))
    assert.equal(fitted.truncated, false)
    // far too wide: the smallest size, then the ellipsis
    assert.deepEqual(fitProjectorTitle((scale) => natural * scale > 300, 0.5), { scale: PROJECTOR_TITLE_MIN, truncated: true })
    assert.deepEqual(fitProjectorTitle((scale) => natural * scale > 300, Number.NaN), { scale: PROJECTOR_TITLE_MIN, truncated: true })
})

test("tick labels: all while there is room, every other one when crowded (any projector figure)", () => {
    const font = 15
    // five ticks 0-100 on 200 px: 50 px apart, room enough
    assert.equal(tickLabelStep(200, 5, font), 1)
    // the 720p device column: the plot at its minimum height of four tick fonts
    assert.equal(tickLabelStep(font * 4, 5, font), 2)
    // a seven-step scale (+3 … -3) on the same height: 1, 3, 5, 7 by count alone (the axis rule below keeps its zero)
    assert.equal(tickLabelStep(font * 4, 7, font), 2)
    // spacing just under 1.3 fonts: every other one, as in the two-row figures since v0.17.0
    assert.equal(tickLabelStep(font * 1.29 * 4, 5, font), 2)
    assert.equal(tickLabelStep(font * 1.3 * 4, 5, font), 1)
})

test("tick labels: a very short axis keeps the first and the last label", () => {
    // five ticks on 1.5 fonts: only 0 and 100
    assert.equal(tickLabelStep(22, 5, 15), 4)
    // seven ticks on 1.8 fonts: needed 5, the next divisor of 6 intervals is 6
    assert.equal(tickLabelStep(27, 7, 15), 6)
    // nine ticks on 3 fonts: needed 4, a divisor of 8
    assert.equal(tickLabelStep(45, 9, 15), 4)
    // two ticks or no height: nothing to thin
    assert.equal(tickLabelStep(5, 2, 15), 1)
    assert.equal(tickLabelStep(0, 5, 15), 1)
})

// the labelled ticks of a grid
const labelled = (ticks: readonly number[], grid: { step: number; offset: number }) => ticks.filter((_, index) => index % grid.step === grid.offset)

test("tick labels: an even number of ticks keeps the first label of every other pair (decision 4, as built)", () => {
    // the truth effect's 1-6 scale at 720p (ticks 6 … 1 from the top): 6 / 4 / 2, the "1" at the bottom has no label
    const ticks = [6, 5, 4, 3, 2, 1]
    assert.deepEqual(axisTickLabelGrid(60, ticks, 15), { step: 2, offset: 0 })
    assert.deepEqual(labelled(ticks, axisTickLabelGrid(60, ticks, 15)), [6, 4, 2])
    // even shorter: the next step that divides the five intervals is five, both ends only
    assert.deepEqual(labelled(ticks, axisTickLabelGrid(40, ticks, 15)), [6, 1])
})

test("tick labels: a zero on the axis keeps its label (+3 / 0 / -3 on a two-sided scale)", () => {
    const font = 15.12
    // 28's rating scale on the 720p projector: seven ticks about 18.8 px apart (under 1.3 tick fonts)
    const bipolar = [3, 2, 1, 0, -1, -2, -3]
    assert.equal(tickLabelStep(18.8 * 6, bipolar.length, font), 2)
    assert.deepEqual(axisTickLabelGrid(18.8 * 6, bipolar, font), { step: 3, offset: 0 })
    assert.deepEqual(labelled(bipolar, axisTickLabelGrid(18.8 * 6, bipolar, font)), [3, 0, -3])
    // a five-step scale keeps every other one: the zero is already on it
    assert.deepEqual(labelled([2, 1, 0, -1, -2], axisTickLabelGrid(4 * 15, [2, 1, 0, -1, -2], 15)), [2, 0, -2])
    // 0 at an end (0-100 %): every other one as before (100 / 50 / 0)
    assert.deepEqual(labelled([100, 75, 50, 25, 0], axisTickLabelGrid(4 * 15, [100, 75, 50, 25, 0], 15)), [100, 50, 0])
    // the zero off-centre on an even number of ticks (one end loses its label anyway): every other one counted from the zero
    assert.deepEqual(labelled([1, 0, -1, -2], axisTickLabelGrid(3 * 15, [1, 0, -1, -2], 15)), [0, -2])
    assert.deepEqual(labelled([-3, -2, -1, 0], axisTickLabelGrid(3 * 15, [-3, -2, -1, 0], 15)), [-2, 0])
    // on an odd number the ends keep their labels: never a lone 0, never both ends lost for it
    assert.deepEqual(labelled([1, 0, -1], axisTickLabelGrid(2 * 15, [1, 0, -1], 15)), [1, -1])
    assert.deepEqual(labelled([-1, 0, 1, 2, 3], axisTickLabelGrid(4 * 15, [-1, 0, 1, 2, 3], 15)), [-1, 1, 3])
    // float noise at zero still counts as zero
    assert.deepEqual(axisTickLabelGrid(18.8 * 6, [0.6, 0.4, 0.2, 1e-17, -0.2, -0.4, -0.6], font), { step: 3, offset: 0 })
    // a very short axis keeps its two ends (a larger step, no shift)
    assert.deepEqual(labelled([1, 0, -1, -2, -3], axisTickLabelGrid(22, [1, 0, -1, -2, -3], 15)), [1, -3])
    // room enough: every label
    assert.deepEqual(axisTickLabelGrid(400, bipolar, font), { step: 1, offset: 0 })
})

test("tick labels: the spacing is the drawn ticks' (a count axis's nice ticks inside a padded plot)", () => {
    // 26 by device at 720p: ticks -2 … +1 inside a domain padded by 18 % on both ends, on a 60 px plot
    const ticks = [-2, -1, 0, 1]
    const domain = { min: -2.54, max: 1.54 }
    const plotHeight = 60
    const span = ((ticks[3] - ticks[0]) / (domain.max - domain.min)) * plotHeight
    // by the plot height the labels would have room (20 px for 15 px text) …
    assert.equal(tickLabelStep(plotHeight, ticks.length, 15), 1)
    // … but the ticks stand 14.7 px apart: every other one, the zero among them (-2 / 0)
    assert.deepEqual(labelled(ticks, axisTickLabelGrid(span, ticks, 15)), [-2, 0])
})

test("a reference label stays just above its line while no dot lies under its text", () => {
    const text = "No difference 0.00 scale points"
    // the dashboard: the dots of one column far left of the right-aligned label
    const dots = [{ x: 350, y: 200, r: 5 }, { x: 380, y: 200, r: 5 }, { x: 330, y: 150, r: 5 }]
    assert.deepEqual(placeReferenceLabel(text, 616, 200, 11, dots, 5), { baseline: 195, crowded: false })
    assert.deepEqual(placeReferenceLabel(text, 616, 200, 11, [], 5), { baseline: 195, crowded: false })
})

test("a dot exactly on the reference line lifts the label clear of it", () => {
    const text = "No difference 0.00 scale points"
    // the projector's narrow drawing (360 wide): the label reaches into the dot lane
    const onLine = [{ x: 250, y: 200, r: 5 }]
    const { baseline, crowded } = placeReferenceLabel(text, 336, 200, 11, onLine, 5)
    assert.equal(crowded, false)
    assert.ok(baseline < 195, String(baseline))
    const box = referenceLabelBox(text, 336, baseline, 11)
    assert.ok(box.bottom <= 200 - 5, `the text ends above the dot: ${box.bottom}`)
    assert.ok(box.left < 250 && box.right > 250, "the label still spans the lane, above the dot")
})

test("a reference label goes under the line when dots sit on and just above it", () => {
    const text = "Reference 0.00"
    const dots = [{ x: 300, y: 200, r: 5 }, { x: 300, y: 186, r: 5 }]
    const { baseline, crowded } = placeReferenceLabel(text, 336, 200, 11, dots, 5)
    assert.equal(crowded, false)
    assert.ok(baseline > 200, String(baseline))
    const box = referenceLabelBox(text, 336, baseline, 11)
    assert.ok(box.top >= 205, `the text starts under the dot on the line: ${box.top}`)
})

test("with dots everywhere the label takes the place with the fewest and is marked crowded (it lies under the dots)", () => {
    const text = "Reference 0.00"
    const dots = [
        { x: 300, y: 197, r: 5 },
        { x: 310, y: 186, r: 5 },
        { x: 320, y: 214, r: 5 },
        { x: 290, y: 216, r: 5 }
    ]
    const { baseline, crowded } = placeReferenceLabel(text, 336, 200, 11, dots, 5)
    // above the line with the gap: one dot (the 186 one); just above: two; under: two
    assert.equal(Math.round(baseline * 100) / 100, Math.round((200 - 5 - 3 - (11 * 0.22)) * 100) / 100)
    assert.equal(crowded, true)
})

test("the projector uses the fit box for its side tables and one header for every revealed view", () => {
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    const projector = read("src/app/_screens/instructor/session/projector-view.tsx")
    // every revealed view (main, groups, subgroups, subgroup sets, devices) uses the header
    assert.equal((projector.match(/<ProjectorHeader /g) ?? []).length, 5)
    assert.doesNotMatch(projector, /<span className="min-w-0">\{title\}<\/span>/)
    // the level counts and the item breakdown beside the main figure, the group table in all four places
    assert.match(projector, /<ProjectorFitBox className=\{sidePanelClass\}>\s*<LevelCountsTable/)
    assert.match(projector, /<ProjectorFitBox className=\{sidePanelClass\}>\s*<ItemBreakdownTable/)
    assert.equal((projector.match(/<ProjectorFitBox [^>]*data-projector-group-table/g) ?? []).length, 4)
    // the tables' projector text follows the fit variables (1 when unset: unchanged)
    for (const file of ["src/components/presenter/LevelCountsTable.tsx", "src/components/presenter/GroupComparison.tsx", "src/components/presenter/ItemBreakdown.tsx"]) {
        const source = read(file)
        assert.match(source, /text-\[calc\(clamp\(0\.8rem,1\.7vmin,1\.25rem\)\*var\(--projector-fit,1\)\)\]/, file)
        assert.match(source, /text-\[calc\(clamp\(0\.7rem,1\.55vmin,1\.1rem\)\*var\(--projector-fit,1\)\)\]/, file)
        assert.match(source, /\*var\(--projector-fit,1\)\*var\(--projector-fit-note,1\)\)\]/, file)
        assert.doesNotMatch(source, /text-\[clamp\(0\.7rem,1\.55vmin,1\.1rem\)\]/, file)
    }
    // ItemBreakdown has two notes (the balanced line and the imbalance notice); every note shrinks
    const noteCounts: Record<string, number> = {
        "src/components/presenter/LevelCountsTable.tsx": 1,
        "src/components/presenter/GroupComparison.tsx": 1,
        "src/components/presenter/ItemBreakdown.tsx": 2
    }
    for (const [file, count] of Object.entries(noteCounts)) {
        assert.equal((read(file).match(/\*var\(--projector-fit,1\)\*var\(--projector-fit-note,1\)\)\]/g) ?? []).length, count, file)
    }
})

// the body of one top-level function of a source file (up to the next top-level function)
function functionBody(source: string, name: string): string {
    const start = source.indexOf(`function ${name}(`)
    assert.ok(start >= 0, name)
    const next = source.slice(start + 1).search(/\n(?:export )?function /)
    return next < 0 ? source.slice(start) : source.slice(start, start + 1 + next)
}

test("the projector header stays one row: the name side claims half the row, the name shrinks, the count never wraps", () => {
    const projector = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor/session/projector-view.tsx"), "utf8")
    const header = functionBody(projector, "ProjectorHeader")
    // the name group: at least half the row, never wider than its content, shrinkable
    assert.match(header, /className="flex min-w-0 max-w-max shrink grow basis-1\/2 items-center/)
    // the name and the participant count stay on one line each
    assert.match(header, /<span ref=\{titleRef\} className="min-w-0 whitespace-nowrap" data-projector-title="">\{title\}<\/span>/)
    assert.match(header, /<span className="whitespace-nowrap">\{t\("header\.participants", \{ count: participantCount \}\)\}<\/span>/)
    // the name is fitted after every render, on resize and once the font is ready; the ellipsis only when still too wide
    assert.match(header, /const result = fitProjectorTitle\(\(scale\) => \{\s*apply\(scale\)\s*return name\.scrollWidth > name\.clientWidth \+ 1/)
    assert.match(header, /const overflow = projectorTitleOverflow\(result\.truncated, window\.innerWidth\)\s*const scale = overflow === "wrap" \? PROJECTOR_TITLE_MIN : result\.scale\s*apply\(scale\)\s*if \(overflow === "ellipsis"\) \{\s*name\.style\.overflow = "hidden"\s*name\.style\.textOverflow = "ellipsis"/)
    // a phone-wide window (accessibility finding 14): the name shrinks further first, then wraps word by word, nothing is cut
    assert.match(header, /\}, estimate, projectorTitleMin\(window\.innerWidth\)\)/)
    assert.match(header, /if \(overflow === "wrap"\) \{[\s\S]*?name\.style\.whiteSpace = "normal"\s*name\.style\.overflowWrap = "break-word"/)
    assert.equal(projectorTitleMin(320), PROJECTOR_TITLE_MIN_NARROW)
    assert.equal(projectorTitleMin(PROJECTOR_TITLE_WRAP_BELOW), PROJECTOR_TITLE_MIN)
    // the smaller floor is used only when asked for
    assert.deepEqual(fitProjectorTitle((scale) => scale > 0.7, 0.7), { scale: PROJECTOR_TITLE_MIN, truncated: true })
    assert.deepEqual(fitProjectorTitle((scale) => scale > 0.7, 0.7, PROJECTOR_TITLE_MIN_NARROW), { scale: 0.7, truncated: false })
    assert.deepEqual(fitProjectorTitle(() => true, 0.3, PROJECTOR_TITLE_MIN_NARROW), { scale: PROJECTOR_TITLE_MIN_NARROW, truncated: true })
    assert.equal(projectorTitleOverflow(false, 320), "none")
    assert.equal(projectorTitleOverflow(true, 320), "wrap")
    assert.equal(projectorTitleOverflow(true, PROJECTOR_TITLE_WRAP_BELOW - 1), "wrap")
    assert.equal(projectorTitleOverflow(true, PROJECTOR_TITLE_WRAP_BELOW), "ellipsis")
    assert.equal(projectorTitleOverflow(true, 1920), "ellipsis")
    assert.match(header, /useLayoutEffect\(\(\) => fit\(false\)\)/)
    assert.match(header, /window\.addEventListener\("resize", onResize\)/)
    assert.match(header, /document\.fonts\?\.ready\.then/)
})

test("the fit box measures its table: too wide (a column cut) and too tall (the note cut) drive the fit", () => {
    const projector = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor/session/projector-view.tsx"), "utf8")
    const box = functionBody(projector, "ProjectorFitBox")
    assert.match(box, /const result = fitProjectorTable\(\(scale, note\) => \{\s*apply\(scale, note\)\s*return \{ wide: inner\.scrollWidth > inner\.clientWidth \+ 1, tall: inner\.getBoundingClientRect\(\)\.height > room \+ 1 \}/)
    assert.match(box, /const room = outer\.clientHeight - /)
    assert.match(box, /apply\(result\.fit, result\.note\)/)
    assert.match(box, /outer\.style\.setProperty\("--projector-fit", String\(scale\)\)/)
    assert.match(box, /outer\.style\.setProperty\("--projector-fit-note", String\(note\)\)/)
    // the title stays in view when even the smallest text overflows
    assert.match(box, /if \(result\.overflow\) outer\.style\.justifyContent = "flex-start"/)
    assert.match(box, /useLayoutEffect\(\(\) => fit\(false\)\)/)
    assert.match(box, /window\.addEventListener\("resize", onResize\)/)
})

test("the dot figure draws each reference label at its computed place, under the dots, without a halo", () => {
    const dotPlot = fs.readFileSync(path.resolve(process.cwd(), "src/components/presenter/GroupDotPlot.tsx"), "utf8")
    assert.match(dotPlot, /placeReferenceLabel\(referenceText\(value\), right, y\(value\), REFERENCE_FONT, dotPositions, DOT_RADIUS\)/)
    assert.match(dotPlot, /y=\{item\.baseline\}/)
    // the dots it checks are the dots it draws
    assert.match(dotPlot, /<circle key=\{index\} cx=\{dotX\(columnIndex, index\)\} cy=\{y\(value\)\} r=\{DOT_RADIUS\}/)
    // both kinds of label (class-wide, per group) are drawn inside their line's group, before the dots
    const dots = dotPlot.indexOf("clipPath={`url(#${clipId})`}")
    const classWide = dotPlot.indexOf('{renderReferenceLabel("reference")}')
    const perGroup = dotPlot.indexOf("{renderReferenceLabel(`reference-${column.level.id}`)}")
    assert.ok(dots > 0 && classWide > 0 && perGroup > 0, "labels and dots found")
    assert.ok(classWide < dots && perGroup < dots, "the labels come before the dots, so a dot is never painted over")
    assert.equal((dotPlot.match(/renderReferenceLabel\(/g) ?? []).length, 2, "two uses: the class-wide line and the per-group lines")
    // no opaque halo that would erase a dot under the text
    assert.doesNotMatch(dotPlot, /paintOrder|strokeWidth: 3|haloColour/)
})

test("every projector figure thins its tick labels with the axis rule (a zero keeps its label)", () => {
    const plot = fs.readFileSync(path.resolve(process.cwd(), "src/components/presenter/ConditionsPlot.tsx"), "utf8")
    // the spacing between the drawn ticks (a count axis's nice ticks do not reach the padded plot ends)
    assert.match(plot, /const tickSpan = ticks\.length > 1 \? Math\.abs\(getY\(ticks\[0\]\) - getY\(ticks\[ticks\.length - 1\]\)\) : 0/)
    assert.match(plot, /const tickGrid = fill \? axisTickLabelGrid\(tickSpan, ticks, g\.tickFont\) : \{ step: 1, offset: 0 \}/)
    assert.match(plot, /\{index % tickGrid\.step === tickGrid\.offset \? tickLabels\[index\] : null\}/)
    assert.doesNotMatch(plot, /sparseTicks/)
})
