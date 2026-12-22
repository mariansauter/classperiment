import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    buildInstructorPresenterDataForDefinition,
    PANEL_DATA_MAX_CHARS,
    stripPresenterIndividuals,
    withoutCombinedOnlyParts,
    type InstructorPresenterSnapshot,
    type PresenterRuns,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches } from "./presenterRegressionFixtures"

// v0.18.0 (Batch 4 foundation, Lane Q2): a task's panel receives the class
// data of its presenter (panelData → snapshot.panelData → the ProjectorPanel
// component's `data`), on the projector and, with ProjectorPanel.dashboard,
// on the dashboard. Combined view only: never published, never in a device
// group, never on the students' class card.

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

function definition(extra: Partial<PresenterTaskDefinition> = {}): PresenterTaskDefinition {
    return {
        heroValue: { format: "percent" },
        plot: { connection: "discrete", domain: "percent", value: { format: "percent" }, series: [{ id: "share", label: "Share", value: { format: "percent" }, getValue: (summary) => (typeof summary.hero === "number" ? summary.hero : null) }] },
        cards: [],
        ...extra
    }
}

const COUNTED = [{ hero: 80, cell: "a" }, { hero: 60, cell: "b" }, { hero: 90, cell: "a" }]
const EXCLUDED = [{ hero: null, cell: "c", qualityExclude: true }, { hero: 10, cell: "a", repeat: true }]

const build = (extra: Partial<PresenterTaskDefinition>, counted: Array<Record<string, unknown>> = COUNTED, excluded: Array<Record<string, unknown>> = EXCLUDED) =>
    buildInstructorPresenterDataForDefinition("panel_like", METADATA, definition(extra), counted, undefined, excluded) as InstructorPresenterSnapshot

test("panelData gets the counted runs and those the quality rule left out", () => {
    let seen: PresenterRuns | null = null
    const presenter = build({
        panelData: (runs) => {
            seen = runs
            return { counted: runs.counted.length, excluded: runs.excluded.length, cells: runs.counted.map((summary) => summary.cell) }
        }
    })
    assert.ok(seen)
    assert.deepEqual(presenter.panelData, { counted: 3, excluded: 2, cells: ["a", "b", "a"] })
    // a task without the option: no field
    assert.equal("panelData" in build({}), false)
})

test("only a non-null plain object becomes panelData", () => {
    const of = (value: unknown) => build({ panelData: () => value as Record<string, unknown> | null })
    for (const value of [null, undefined, [1, 2], ["a"], "text", 42, true, new Map([["a", 1]]), new Date(0), () => ({ a: 1 })]) {
        assert.equal("panelData" in of(value), false, String(value))
    }
    // a null-prototype object is a plain object too
    const bare = Object.create(null) as Record<string, unknown>
    bare.runs = 2
    assert.deepEqual(of(bare).panelData, { runs: 2 })
    assert.deepEqual(of({}).panelData, {})
})

test("the JSON round trip drops undefined values, functions and non-finite numbers", () => {
    const presenter = build({
        panelData: () => ({
            keep: 1,
            text: "Suchweg A",
            nothing: undefined,
            call: () => 1,
            notANumber: Number.NaN,
            infinite: Number.POSITIVE_INFINITY,
            list: [1, Number.NaN, undefined, "x"],
            nested: { gone: undefined, kept: null, deep: { value: -0.5 } }
        }) as unknown as Record<string, unknown>
    })
    assert.deepEqual(presenter.panelData, { keep: 1, text: "Suchweg A", list: [1, null, null, "x"], nested: { kept: null, deep: { value: -0.5 } } })
    // a copy: changing the task's object afterwards never changes the snapshot
    const source = { paths: [[1, 2]] }
    const copied = build({ panelData: () => source })
    source.paths[0][0] = 99
    assert.deepEqual(copied.panelData, { paths: [[1, 2]] })
    // a value JSON cannot write (a cycle, a bigint) is left out
    const cycle: Record<string, unknown> = { a: 1 }
    cycle.self = cycle
    assert.equal("panelData" in build({ panelData: () => cycle }), false)
    assert.equal("panelData" in build({ panelData: () => ({ big: BigInt(1) }) as unknown as Record<string, unknown> }), false)
})

test("a payload over PANEL_DATA_MAX_CHARS is left out; one at the limit stays", () => {
    assert.equal(PANEL_DATA_MAX_CHARS, 65_536)
    // {"t":"…"} is the text plus 8 characters
    const atLimit = build({ panelData: () => ({ t: "x".repeat(PANEL_DATA_MAX_CHARS - 8) }) })
    assert.equal(JSON.stringify(atLimit.panelData).length, PANEL_DATA_MAX_CHARS)
    const over = build({ panelData: () => ({ t: "x".repeat(PANEL_DATA_MAX_CHARS - 7) }) })
    assert.equal("panelData" in over, false)
})

test("in the empty-text snapshot too; not when every run is left out (no counted runs)", () => {
    const empty = build({ emptyKey: "pages.instructorSession.results.presenter.noMetric", panelData: (runs) => ({ counted: runs.counted.length }) }, [{ hero: null, cell: "a" }], [])
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.noMetric")
    assert.equal(empty.hero.metric, null)
    assert.deepEqual(empty.panelData, { counted: 1 })
    let called = false
    const allOut = build({ allExcludedKey: "pages.instructorSession.results.presenter.noMetric", panelData: () => { called = true; return { x: 1 } } }, [], EXCLUDED)
    assert.equal(allOut.emptyKey, "pages.instructorSession.results.presenter.noMetric")
    assert.equal("panelData" in allOut, false)
    assert.equal(called, false)
})

test("a publication and a device group carry no panelData; every other field stays", () => {
    const presenter = build({ panelData: () => ({ runs: 3 }), heroDots: { reference: 50, referenceLabel: "Half", label: "Share" } })
    assert.deepEqual(presenter.panelData, { runs: 3 })
    const { panelData, ...rest } = presenter
    assert.ok(panelData)
    // the device group's view
    const device = withoutCombinedOnlyParts(presenter)
    assert.equal("panelData" in device, false)
    assert.deepEqual(device, rest)
    // the publication: the same as the publication of the snapshot without it
    const published = stripPresenterIndividuals(presenter)
    assert.equal("panelData" in published, false)
    assert.deepEqual(published, stripPresenterIndividuals(rest as InstructorPresenterSnapshot))
    // the snapshot itself is untouched
    assert.deepEqual(presenter.panelData, { runs: 3 })
    // nothing to remove: the same object; and no snapshot at all
    const plain = build({})
    assert.equal(withoutCombinedOnlyParts(plain), plain)
    assert.equal(withoutCombinedOnlyParts(null), null)
})

// the presenter definitions of the tasks that exist before Batch 4: the
// definitions in instructorPresenter.ts and the task presenter modules it
// imports between the Batch 3 markers (later tasks may use the option)
function existingPresenterSources(): Array<{ file: string; text: string }> {
    const root = process.cwd()
    const main = fs.readFileSync(path.join(root, "src/lib/tasks/instructorPresenter.ts"), "utf8").replace(/\r\n/g, "\n")
    const start = main.indexOf("const presenterDefinitions: Record<string, PresenterTaskDefinition> = {")
    const end = main.indexOf("export const instructorPresenterTaskNames")
    assert.ok(start > 0 && end > start, "the presenter definitions")
    const importRegion = main.slice(main.indexOf("// >>> b3:21"), main.indexOf("// <<< b3:30"))
    const modules = [...importRegion.matchAll(/from "\.\/(\w+Presenter)"/g)].map((match) => match[1])
    assert.ok(modules.length >= 11, `presenter modules ${modules.join(", ")}`)
    return [
        { file: "instructorPresenter.ts (definitions)", text: main.slice(start, end) },
        ...modules.map((name) => ({ file: `${name}.ts`, text: fs.readFileSync(path.join(root, "src/lib/tasks", `${name}.ts`), "utf8") }))
    ]
}

test("no task of v0.17.11 has panelData, scatters or a dashboard panel (registry scan)", () => {
    for (const { file, text } of existingPresenterSources()) {
        assert.equal(/\bpanelData\b/.test(text), false, `${file}: panelData`)
        assert.equal(/\bscatters\b/.test(text), false, `${file}: scatters`)
    }
    // the six existing panels: no dashboard flag, and their components take no data
    const root = process.cwd()
    const panels = ["truth_effect", "allais_choices", "mere_exposure", "weather_prediction", "schema_scene_memory", "endowment_hypothetical"]
    const found: string[] = []
    for (const file of fs.readdirSync(path.join(root, "src/lib/tasks")).filter((name) => /\.tsx?$/.test(name))) {
        const text = fs.readFileSync(path.join(root, "src/lib/tasks", file), "utf8")
        for (const match of text.matchAll(/ProjectorPanel: \{[^\n]*\}/g)) {
            const task = file.replace(/\.tsx?$/, "")
            if (panels.includes(task)) {
                found.push(task)
                assert.equal(/\bdashboard\b/.test(match[0]), false, `${task}: ${match[0]}`)
            }
        }
    }
    assert.deepEqual(found.sort(), [...panels].sort())
})

test("the pinned snapshots are unchanged", () => {
    assert.deepEqual(pinnedSnapshotMismatches(), [])
})
