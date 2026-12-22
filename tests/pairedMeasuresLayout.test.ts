import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    DOT_PLOT_LABEL_EM,
    dotPlotLabelChars,
    dotPlotLabelLines,
    pairedMeasuresLayout,
    pairedStackArrangement,
    pairedStackGroupArrangement,
    STACK_HEIGHT_TOLERANCE_PX,
    type PairedMeasuresVariant
} from "../src/lib/pairedMeasuresLayout"
import {
    buildInstructorPresenterData,
    buildInstructorPresenterDataForDefinition,
    buildPairedContrastForDefinition,
    type InstructorPresenterSnapshot,
    type PresenterItemDefinition,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches, regressionClass } from "./presenterRegressionFixtures"
import { BASE_LOCALES } from "./helpers/messages"

// v0.18.0 (Batch 4 foundation, Lane Q3): pairedMeasures.followLayout
// "stack" (with emphasis "first"): every follow measure in one column
// beside the lead on the projector (entry 38: one lead and two descriptive
// comparisons); the dashboard and every task without it are unchanged.

const VARIANTS: PairedMeasuresVariant[] = ["dashboard", "compact", "projector", "projectorColumn"]
const PROJECTOR = new Set<PairedMeasuresVariant>(["projector", "projectorColumn"])

const series = (id: string): PresenterItemDefinition => ({
    id,
    label: id,
    value: { format: "percent" },
    getValue: (summary) => (typeof summary[id] === "number" ? (summary[id] as number) : null)
})

const qualifies = (summary: Record<string, unknown>) => summary.valid === true

const measure = (id: string, first: string, second: string) => ({
    id,
    label: id,
    labelKey: `pages.instructorSession.results.presenter.labels.${id}`,
    seriesIds: [first, second] as const,
    value: { format: "percent" as const, signed: true, unitLabel: "pts" },
    getValue: (summary: Record<string, unknown>) => (typeof summary[first] === "number" && typeof summary[second] === "number" ? (summary[second] as number) - (summary[first] as number) : null),
    qualifies
})

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

function definition(paired: Partial<NonNullable<PresenterTaskDefinition["pairedMeasures"]>> = {}): PresenterTaskDefinition {
    return {
        heroValue: { format: "percent", signed: true },
        plot: { connection: "discrete", domain: "percent", value: { format: "percent" }, series: [series("tool"), series("negative"), series("mixed")] },
        cards: [],
        pairedMeasures: {
            title: "Three contrasts",
            emphasis: "first",
            followLayout: "stack",
            measures: [measure("lead", "tool", "negative"), measure("negMixed", "mixed", "negative"), measure("toolMixed", "mixed", "tool")],
            ...paired
        }
    }
}

const person = (tool: number, negative: number, mixed: number, valid = true) => ({ hero: negative - tool, tool, negative, mixed, valid })
const CLASS = [person(40, 60, 50), person(45, 55, 50), person(30, 70, 40), person(50, 52, 49), person(35, 65, 45, false)]

test("the layout by data and place: every combination", () => {
    const truthEffect = buildInstructorPresenterData("truth_effect", regressionClass("truth_effect").map((row) => row.summary)) as InstructorPresenterSnapshot
    assert.ok(truthEffect.pairedMeasures)
    assert.equal(truthEffect.pairedMeasures.emphasis, "first")
    assert.equal(truthEffect.pairedMeasures.followLayout, undefined)
    for (const variant of VARIANTS) {
        // the truth effect: today's markup (a cell per measure on the projector, the column on the dashboard)
        assert.equal(pairedMeasuresLayout(truthEffect.pairedMeasures, variant), PROJECTOR.has(variant) ? "leadFollow" : "column", variant)
        // three measures with the stack: one column beside the lead on the projector, the column on the dashboard
        assert.equal(pairedMeasuresLayout({ emphasis: "first", followLayout: "stack", measures: { length: 3 } }, variant), PROJECTOR.has(variant) ? "leadStack" : "column", variant)
        // a stack of one follow measure is still the stack
        assert.equal(pairedMeasuresLayout({ emphasis: "first", followLayout: "stack", measures: { length: 2 } }, variant), PROJECTOR.has(variant) ? "leadStack" : "column", variant)
        // the stack without a leading measure changes nothing: equal weight
        assert.equal(pairedMeasuresLayout({ followLayout: "stack", measures: { length: 3 } }, variant), "grid", variant)
        assert.equal(pairedMeasuresLayout({ measures: { length: 2 } }, variant), "grid", variant)
        // a lead without measures: the grid, as before
        assert.equal(pairedMeasuresLayout({ emphasis: "first", followLayout: "stack", measures: { length: 0 } }, variant), "grid", variant)
        assert.equal(pairedMeasuresLayout({ emphasis: "first", measures: { length: 0 } }, variant), "grid", variant)
    }
})

test("the snapshot carries followLayout only when the task sets it", () => {
    const stacked = buildInstructorPresenterDataForDefinition("stack_like", METADATA, definition(), CLASS) as InstructorPresenterSnapshot
    assert.equal(stacked.pairedMeasures?.followLayout, "stack")
    const plain = buildInstructorPresenterDataForDefinition("stack_like", METADATA, definition({ followLayout: undefined }), CLASS) as InstructorPresenterSnapshot
    assert.ok(plain.pairedMeasures)
    assert.equal("followLayout" in plain.pairedMeasures, false)
    // everything else of the header is the same with and without it
    const { followLayout, ...rest } = stacked.pairedMeasures!
    assert.equal(followLayout, "stack")
    assert.deepEqual(rest, plain.pairedMeasures)
    // the truth effect's header (pinned class) carries no followLayout
    for (const task of ["truth_effect"]) {
        const presenter = buildInstructorPresenterData(task, regressionClass(task).map((row) => row.summary)) as InstructorPresenterSnapshot
        assert.equal(presenter.pairedMeasures && "followLayout" in presenter.pairedMeasures, false, task)
    }
})

test("three measures: three metrics with their own n, three contrasts and difference rows of three", () => {
    const presenter = buildInstructorPresenterDataForDefinition("stack_like", METADATA, definition(), CLASS) as InstructorPresenterSnapshot
    const measures = presenter.pairedMeasures!.measures
    assert.deepEqual(measures.map((item) => item.id), ["lead", "negMixed", "toolMixed"])
    // the same qualifies: every measure over the four valid persons, each with its n shown
    assert.deepEqual(measures.map((item) => item.metric?.count), [4, 4, 4])
    assert.equal(presenter.pairedMeasures!.showCounts, true)
    assert.equal(measures[0].metric?.mean, (20 + 10 + 40 + 2) / 4)
    assert.equal(measures[1].metric?.mean, (10 + 5 + 30 + 3) / 4)
    assert.equal(measures[2].metric?.mean, (-10 + -5 + -10 + 1) / 4)
    // the paired statistics and the dashboard's difference dot plot: three columns
    const paired = buildPairedContrastForDefinition(definition(), CLASS)
    assert.ok(paired)
    assert.equal(paired.measures?.length, 3)
    assert.deepEqual(paired.measures?.map((item) => item.id), ["lead", "negMixed", "toolMixed"])
    assert.deepEqual(paired.measures?.map((item) => item.pairs.length), [4, 4, 4])
    assert.equal(paired.differences?.measures.length, 3)
    assert.equal(paired.differences?.values.length, 4)
    assert.ok(paired.differences?.values.every((row) => row.length === 3))
    assert.deepEqual(paired.differences?.values[0], [20, 10, -10])
})

test("the pinned snapshots are unchanged", () => {
    assert.deepEqual(pinnedSnapshotMismatches(), [])
})

test("the stack stands beside the lead while it fits there, else under it (review fix)", () => {
    // the main projector at 1280 x 720 (118 px beside a 147 px lead) and the tolerance
    assert.equal(pairedStackArrangement({ leadHeight: 147, stackHeight: 118, overflows: false }), "beside")
    assert.equal(pairedStackArrangement({ leadHeight: 147, stackHeight: 147 + STACK_HEIGHT_TOLERANCE_PX, overflows: false }), "beside")
    // a device column with entry 38's long names (the reviewed 191 px beside a 146 px lead)
    assert.equal(pairedStackArrangement({ leadHeight: 146, stackHeight: 191, overflows: false }), "under")
    assert.equal(pairedStackArrangement({ leadHeight: 146, stackHeight: 146 + STACK_HEIGHT_TOLERANCE_PX + 1, overflows: false }), "under")
    // a number that does not fit its cell never stays beside
    assert.equal(pairedStackArrangement({ leadHeight: 146, stackHeight: 60, overflows: true }), "under")
    // nothing measured (hidden, not laid out): as rendered
    assert.equal(pairedStackArrangement({ leadHeight: 0, stackHeight: 40, overflows: false }), "beside")
    assert.equal(pairedStackArrangement({ leadHeight: 120, stackHeight: Number.NaN, overflows: false }), "beside")
})

test("headers side by side decide together, and once under they stay under while the window keeps its size (fixer)", () => {
    const fits = { leadHeight: 146, stackHeight: 133, overflows: false }
    const wraps = { leadHeight: 146, stackHeight: 191, overflows: false }
    // the reviewed device split at 1920 x 1080: the laptop column fitted, the phone column's interval line wrapped
    assert.equal(pairedStackGroupArrangement([fits, wraps]), "under")
    assert.equal(pairedStackGroupArrangement([wraps, fits]), "under")
    assert.equal(pairedStackGroupArrangement([fits, { ...fits, overflows: true }]), "under")
    assert.equal(pairedStackGroupArrangement([fits, fits]), "beside")
    // the main projector: a group of one, as pairedStackArrangement
    for (const item of [fits, wraps, { leadHeight: 0, stackHeight: 40, overflows: false }]) {
        assert.equal(pairedStackGroupArrangement([item]), pairedStackArrangement(item))
    }
    assert.equal(pairedStackGroupArrangement([]), "beside")
    // hysteresis: a live update whose interval line fits again keeps the stack under
    assert.equal(pairedStackGroupArrangement([fits, fits], "under"), "under")
    assert.equal(pairedStackGroupArrangement([fits, fits], "beside"), "beside")
    assert.equal(pairedStackGroupArrangement([fits, wraps], "beside"), "under")
    // a new window size (previous null) decides afresh
    assert.equal(pairedStackGroupArrangement([fits, fits], null), "beside")
})

test("the dot plot's column names: one line where they fit, never broken after a dash, after the colon and alike (fixer)", () => {
    const three = dotPlotLabelChars((820 - 64 - 24) / 3)
    const two = dotPlotLabelChars((820 - 64 - 24) / 2)
    assert.equal(three, Math.floor(244 / (14 * DOT_PLOT_LABEL_EM)))
    assert.equal(three, 33)
    assert.equal(two, 50)
    assert.equal(dotPlotLabelChars(20), 8)
    // the two tasks with two columns today (truth effect, font size; EN and DE): every name one line, as before
    for (const locale of BASE_LOCALES) {
        const labels = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8")).pages.instructorSession.results.presenter.labels
        for (const pair of [[labels.teFalseDiff, labels.teTrueDiff], [labels.fsjJolDiff, labels.fsjRecallDiff]] as string[][]) {
            assert.deepEqual(dotPlotLabelLines(pair, two), pair.map((text) => [text]), `${locale} ${pair.join(" | ")}`)
        }
    }
    // three columns (the review's case): the minus never ends a line, every column breaks after its colon
    assert.deepEqual(dotPlotLabelLines(["False statements: repeated − new", "True statements: repeated − new", "Beschreibender Vergleich: Werkzeug − gemischt"], three), [
        ["False statements:", "repeated − new"], ["True statements:", "repeated − new"], ["Beschreibender Vergleich:", "Werkzeug − gemischt"]
    ])
    assert.deepEqual(dotPlotLabelLines(["Falsche Aussagen: wiederholt − neu", "Wahre Aussagen: wiederholt − neu", "Beschreibender Vergleich: Werkzeug − gemischt"], three), [
        ["Falsche Aussagen:", "wiederholt − neu"], ["Wahre Aussagen:", "wiederholt − neu"], ["Beschreibender Vergleich:", "Werkzeug − gemischt"]
    ])
    // entry 38: the lead without a colon keeps its line
    assert.deepEqual(dotPlotLabelLines(["Negativ − Werkzeug", "Beschreibender Vergleich: Negativ − gemischt", "Beschreibender Vergleich: Werkzeug − gemischt"], three), [
        ["Negativ − Werkzeug"], ["Beschreibender Vergleich:", "Negativ − gemischt"], ["Beschreibender Vergleich:", "Werkzeug − gemischt"]
    ])
    // names that all fit: one line each, also with three columns
    assert.deepEqual(dotPlotLabelLines(["False statements: repeated − new", "True statements: repeated − new", "Tool − mixed"], three), [["False statements: repeated − new"], ["True statements: repeated − new"], ["Tool − mixed"]])
    // the colon break only where it takes no more lines than breaking by words
    assert.deepEqual(dotPlotLabelLines(["Ab: wordwordword wordwordword wordwordword"], 31), [["Ab: wordwordword wordwordword", "wordwordword"]])
    assert.deepEqual(dotPlotLabelLines(["Ab: wordwordword wordwordword wordwordword", "Cd: short"], 31), [["Ab: wordwordword wordwordword", "wordwordword"], ["Cd:", "short"]])
    // a single word longer than the column keeps its line; an empty name stays empty
    assert.deepEqual(dotPlotLabelLines(["Unterschiedsbetrachtungsgrundlage"], 10), [["Unterschiedsbetrachtungsgrundlage"]])
    assert.deepEqual(dotPlotLabelLines([""], 10), [[""]])
    // at every width: every word in its order, and no line ends in a dash
    const names = ["Descriptive comparison tool − mixed words here", "A – b – c – d – e – f", "Vergleich: x - y", "Beschreibender Vergleich: Werkzeug − gemischt"]
    for (let chars = 8; chars <= 50; chars += 1) {
        const lines = dotPlotLabelLines(names, chars)
        lines.forEach((entry, index) => {
            assert.equal(entry.join(" "), names[index].split(/\s+/).join(" "), `${chars} ${names[index]}`)
            for (const line of entry) assert.doesNotMatch(line, /\s[−–-]$/u, `${chars} ${line}`)
        })
    }
})
