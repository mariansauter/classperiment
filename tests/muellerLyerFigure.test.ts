import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { summaryColumnSets } from "../src/lib/codebook/summaryColumns"
import { MUELLER_LYER_FIGURE, muellerLyerFins, polylinePoints } from "../src/lib/tasks/muellerLyerFigure"
import { getTaskDefinition, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"
import { currentTaskVersion, isCurrentTaskVersion, matchPublicationTasks } from "../src/lib/taskVersionCompat"

// v0.33.6, task version 1.1 (a lecturer's report of 2026-12-11): up to 1.0
// each fin of the figure was drawn as one wing and a vertical bar, because
// the polyline ran from the shaft's end to the upper wing end and on to the
// lower wing end. A fin is two wings that meet at the end of the shaft.

const { startX, y, fin } = MUELLER_LYER_FIGURE
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")

test("each fin runs wing end, shaft end, wing end: two wings that meet at the tip", () => {
    for (const variant of ["inward", "outward"] as const) {
        for (const lengthPx of [116, 128, 140, 152, 164]) {
            const endX = startX + lengthPx
            const { left, right } = muellerLyerFins(lengthPx, variant)
            for (const [points, tipX] of [[left, startX], [right, endX]] as const) {
                const [upper, tip, lower] = points
                // the middle point is the end of the shaft
                assert.deepEqual(tip, [tipX, y], `${variant} ${lengthPx}`)
                // the two wing ends lie above and below it, at the same x: no segment joins them
                assert.equal(upper[0], lower[0])
                assert.deepEqual([upper[1], lower[1]], [y - fin, y + fin])
                // both wings are diagonals of the same length (45 degrees)
                assert.equal(Math.abs(upper[0] - tip[0]), fin)
                assert.equal(Math.abs(lower[0] - tip[0]), fin)
            }
        }
    }
})

test("arrowheads lie over the shaft, feathers point away from it, and the figure is symmetric", () => {
    const lengthPx = 140
    const endX = startX + lengthPx
    const inward = muellerLyerFins(lengthPx, "inward")
    assert.deepEqual([inward.left[0][0], inward.right[0][0]], [startX + fin, endX - fin])
    const outward = muellerLyerFins(lengthPx, "outward")
    assert.deepEqual([outward.left[0][0], outward.right[0][0]], [startX - fin, endX + fin])
    // the widest figure the task shows stays inside the 220 units of the drawing
    const widest = muellerLyerFins(164, "outward")
    assert.ok(widest.left[0][0] >= 0 && widest.right[0][0] <= 220)
    assert.equal(polylinePoints(inward.left), `${startX + fin},${y - fin} ${startX},${y} ${startX + fin},${y + fin}`)
})

test("the runner draws both fins from this geometry and nothing else", () => {
    const runner = read("src/lib/tasks/mueller_lyer.tsx")
    assert.match(runner, /const fins = muellerLyerFins\(lengthPx, variant\)/)
    assert.match(runner, /points=\{polylinePoints\(fins\.left\)\}/)
    assert.match(runner, /points=\{polylinePoints\(fins\.right\)\}/)
    assert.equal((runner.match(/<polyline/g) ?? []).length, 2)
    // no hand-written point list is left
    assert.doesNotMatch(runner, /\$\{startX\},\$\{y\} \$\{startX/)
    // the largest offset of the task fits the test above
    assert.match(runner, /const OFFSETS = \[-24, -12, 0, 12, 24\]/)
    assert.match(runner, /const baselineLength = 140/)
})

test("the corrected figure is task version 1.1: the rankings no longer list entries of 1.0", () => {
    const definition = getTaskDefinition("mueller_lyer")!
    assert.equal(definition.taskVersion, "1.1")
    assert.equal(taskVersionForConfig(definition, definition.defaultConfig), "1.1")
    assert.equal(currentTaskVersion("mueller_lyer"), "1.1")
    assert.equal(isCurrentTaskVersion("mueller_lyer", "1.0"), false)
    assert.equal(matchPublicationTasks({ taskName: "mueller_lyer", taskVersion: "1.1" }, { taskName: "mueller_lyer", taskVersion: "1.0" }), "differentVersions")
    assert.match(read("src/lib/tasks/mueller_lyer.tsx"), /taskName: "mueller_lyer",\s+taskVersion: "1\.1",/)
    // the columns of a run are the same; the column set and the codebook name the new version
    assert.deepEqual(summaryColumnSets("mueller_lyer").map((set) => set.versions), [["1.1"]])
    assert.match(read("src/lib/codebook/columnDescriptions.ts"), /mueller_lyer: \{\s+version: "1\.1",\s+source: \{ file: "mueller_lyer\.tsx", functions: \["computeMuellerLyerSummary"\], fingerprint: "cbead9cb" \}/)
})
