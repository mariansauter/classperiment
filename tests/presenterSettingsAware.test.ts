// v0.21.0 (platform round, module B): the presenter pieces that follow the
// session's settings or that a task opts into: the figures chosen by the
// settings (figuresFor, resolvePresenterDefinition, presenterPlotFor), the
// methods rows and warnings with a condition and a tone, the silent rows
// of the item overview, the projector's companion layout and reasons line,
// the group view's floor, the projector's layout rules (projectorLayout.ts),
// and the three previews that draw the settings (previewModels.ts).
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    buildGroupComparison,
    buildInstructorPresenterDataForDefinition,
    buildPairedContrast,
    getPresenterDefinition,
    instructorPresenterTaskNames,
    presenterPlotFor,
    resolvePresenterDefinition,
    serialPositionFigures,
    validatePlotOptions,
    type GroupRow,
    type InstructorPresenterSnapshot,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { countValue, field, percentValue } from "../src/lib/tasks/presenterKit"
import {
    PROJECTOR_BESIDE_MIN_WIDTH,
    PROJECTOR_FIGURE_FLOOR_MIN,
    PROJECTOR_GROUP_TEXT_FLOOR_PX,
    projectorCompanionColumns,
    projectorCompanionPlacement,
    projectorFigureFloor,
    projectorGroupTextSize
} from "../src/lib/projectorLayout"
import { cancellationPreviewModel, LB_PREVIEW_MARKER_OFFSET_PX, lineBisectionPreviewModel, sperlingPreviewModel } from "../src/lib/tasks/previewModels"
import { withEffectiveConfig } from "../src/lib/tasks/effectiveConfig"
import { SETUP_PREVIEW_BOXES, setupPreviewBox } from "../src/lib/tasks/previewSizes"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

const ROOT = process.cwd()
type Messages = Record<string, unknown>
const readMessages = (name: string): Messages => JSON.parse(fs.readFileSync(path.join(ROOT, "messages", `${name}.json`), "utf8")) as Messages
const en = readMessages("en")
const de = readMessages("de")
function lookup(messages: Messages, key: string): string | undefined {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    return typeof value === "string" ? value : undefined
}

// a task's metadata as the builder needs it: the headline is the "score" field
const META = { distribution: { label: "Score", betterDirection: "higher" as const, getValue: (summary: Record<string, unknown>) => (typeof summary.score === "number" ? summary.score : null) } }
const runs = (scores: number[], extra: Record<string, unknown> = {}) => scores.map((score) => ({ score, a: score, b: score + 10, ...extra }))
const twoSeries = () => ({
    connection: "discrete" as const,
    domain: "tight" as const,
    value: countValue(),
    series: [field("a", "a", "A", countValue()), field("b", "b", "B", countValue())]
})
const base = (extra: Partial<PresenterTaskDefinition> = {}): PresenterTaskDefinition => ({ heroValue: countValue(), plot: twoSeries(), cards: [], ...extra })
const build = (definition: PresenterTaskDefinition, summaries: Array<Record<string, unknown>>, config?: unknown, excluded: Array<Record<string, unknown>> = []) =>
    buildInstructorPresenterDataForDefinition("demo", META, definition, summaries, config, excluded) as InstructorPresenterSnapshot

// --- 2. the figures chosen by the settings -----------------------------------------------

test("figuresFor: without it, or when it returns nothing, the definition itself; else its fields replace the definition's", () => {
    const plain = base()
    assert.equal(resolvePresenterDefinition(plain, { mode: 2 }), plain)
    const silent = base({ figuresFor: () => null })
    assert.equal(resolvePresenterDefinition(silent, { mode: 2 }), silent)
    const swapped = base({
        supplementary: [{ id: "extra", title: "Extra", plot: twoSeries() }],
        projectorCompanion: "extra",
        figuresFor: (config) => ((config as { mode?: number } | undefined)?.mode === 2
            ? { plot: { ...twoSeries(), title: { label: "By group" } }, supplementary: [{ id: "whole", title: "Whole class", plot: twoSeries() }], projectorCompanion: undefined }
            : null)
    })
    const resolved = resolvePresenterDefinition(swapped, { mode: 2 })
    assert.equal(resolved.plot?.title?.label, "By group")
    assert.deepEqual(resolved.supplementary?.map((item) => item.id), ["whole"])
    assert.equal(resolved.projectorCompanion, undefined)
    // the rest of the definition stays
    assert.equal(resolved.heroValue, swapped.heroValue)
    assert.equal(resolvePresenterDefinition(swapped, { mode: 1 }), swapped)
    assert.equal(resolvePresenterDefinition(swapped), swapped)
    // a field left out keeps the definition's; plot: undefined means no main figure
    const partial = resolvePresenterDefinition(base({ figuresFor: () => ({ projectorCompanion: "x" }) }))
    assert.equal(partial.plot?.series.length, 2)
    assert.equal(partial.projectorCompanion, "x")
    assert.equal(resolvePresenterDefinition(base({ figuresFor: () => ({ plot: undefined }) })).plot, null)
    // the snapshot is built from the resolved figures
    const snapshot = build(swapped, runs([1, 2, 3]), { mode: 2 })
    assert.equal(snapshot.plot?.title, "By group")
    assert.deepEqual(snapshot.supplementary?.map((item) => item.id), ["whole"])
    assert.equal(snapshot.projectorCompanionId, undefined)
    const standard = build(swapped, runs([1, 2, 3]), { mode: 1 })
    assert.equal(standard.plot?.title, undefined)
    assert.equal(standard.projectorCompanionId, "extra")
})

test("serial position: the main figure by Filler Task (0 and 1 the class curve, 2 the two groups' curves); one helper for every reader", () => {
    assert.equal(serialPositionFigures({ fillerTask: 0 }), null)
    assert.equal(serialPositionFigures({ fillerTask: 1 }), null)
    assert.equal(serialPositionFigures(undefined), null)
    const half = serialPositionFigures({ lists: 2, recallSeconds: 60, fillerTask: 2 })
    assert.ok(half?.plot)
    assert.equal(half.plot.overlay, true)
    assert.deepEqual(half.plot.groups?.map((group) => group.id), ["noFiller", "filler"])
    assert.equal(half.plot.series.length, 30)
    assert.equal(half.plot.showCounts, true)
    assert.equal(half.plot.title?.labelKey, "pages.instructorSession.results.presenter.labels.spByFillerTitle")
    assert.deepEqual(half.supplementary?.map((item) => item.id), ["wholeClass"])
    assert.ok("projectorCompanion" in half && half.projectorCompanion === undefined)
    // presenterPlotFor: the same figure for the same settings
    assert.equal(presenterPlotFor("serial_position", { fillerTask: 2 })?.overlay, true)
    assert.equal(presenterPlotFor("serial_position", { fillerTask: 1 })?.overlay, undefined)
    assert.equal(presenterPlotFor("serial_position")?.series.length, 15)
    assert.equal(presenterPlotFor("no_such_task"), null)
    // the paired panel goes through the same helper (serial position has no pair either way)
    assert.equal(buildPairedContrast("serial_position", [], { fillerTask: 2 }), null)
})

test("every figure a task chooses by its settings passes the plot checks", () => {
    const configs: Record<string, unknown[]> = {
        serial_position: [{ fillerTask: 0 }, { fillerTask: 1 }, { fillerTask: 2 }],
        // v0.29.0: Posner cueing's central arrow has no Neutral series
        posner_cueing: [{}, { cueType: 0 }, { cueType: 1 }],
        // v0.33.0: the colour report compares two colours with four or six
        color_report: [{}, { largerLoad: 6 }, { largerLoad: 4 }]
    }
    for (const taskName of instructorPresenterTaskNames) {
        const definition = getPresenterDefinition(taskName)!
        if (!definition.figuresFor) continue
        assert.ok(configs[taskName], `${taskName}: settings to check`)
        for (const config of configs[taskName]) {
            const resolved = resolvePresenterDefinition(definition, config)
            if (resolved.plot) assert.deepEqual(validatePlotOptions(resolved.plot), [], `${taskName} main ${JSON.stringify(config)}`)
            for (const item of resolved.supplementary ?? []) assert.deepEqual(validatePlotOptions(item.plot), [], `${taskName}.${item.id} ${JSON.stringify(config)}`)
            // a companion names a further figure without a disclosure or a scatter
            if (resolved.projectorCompanion) {
                assert.ok(resolved.supplementary?.some((item) => item.id === resolved.projectorCompanion && !item.disclosure) || resolved.scatters?.some((item) => item.id === resolved.projectorCompanion), `${taskName}: companion`)
            }
        }
    }
})

// --- 3. methods rows and warnings with a condition ---------------------------------------

test("methods: a row or a warning with a condition only where it holds for the runs and the settings; the tone note", () => {
    const definition = base({
        methods: {
            title: "Methods",
            rows: [
                { id: "always", label: "Always", value: countValue(), compute: (all) => ({ amount: all.counted.length }) },
                { id: "special", label: "Special setting", value: countValue(), compute: () => ({ amount: 1 }), when: (_all, config) => (config as { special?: number } | undefined)?.special === 1 },
                { id: "byRuns", label: "Some run flagged", value: countValue(), compute: () => ({ amount: 2 }), when: (all) => all.counted.some((summary) => summary.flag === true) }
            ],
            warnings: [
                { id: "warn", key: "demo.warn", when: (_all, config) => (config as { special?: number } | undefined)?.special === 1 },
                { id: "note", key: "demo.note", when: (all) => all.excluded.length > 0, tone: "note" },
                { id: "caution", key: "demo.caution", when: () => true, tone: "caution" }
            ]
        }
    })
    const plain = build(definition, runs([1, 2]))
    assert.deepEqual(plain.methods?.rows.map((row) => row.id), ["always"])
    assert.deepEqual(plain.methods?.warnings, [{ id: "caution", key: "demo.caution" }])
    const special = build(definition, runs([1, 2], { flag: true }), { special: 1 }, [{ score: null }])
    assert.deepEqual(special.methods?.rows.map((row) => [row.id, row.amount]), [["always", 2], ["special", 1], ["byRuns", 2]])
    assert.deepEqual(special.methods?.warnings, [{ id: "warn", key: "demo.warn" }, { id: "note", key: "demo.note", tone: "note" }, { id: "caution", key: "demo.caution" }])
})

test("serial position and Sperling: the filler row only with the filler task, the settings rows only with other settings", () => {
    const spRows = (config: unknown, summaries: Array<Record<string, unknown>> = [{ score: 1, pos1Pct: 50, hadFiller: false }]) =>
        build(getPresenterDefinition("serial_position")!, summaries, config).methods?.rows.map((row) => row.id)
    assert.deepEqual(spRows({ fillerTask: 0 }), ["inCurve", "leftOut"])
    assert.deepEqual(spRows({ fillerTask: 1 }), ["inCurve", "leftOut", "withFiller"])
    assert.deepEqual(spRows({ fillerTask: 2 }), ["inCurve", "leftOut", "withFiller"])
    // a run that had the filler keeps the row, whatever the settings say
    assert.deepEqual(spRows(undefined, [{ score: 1, pos1Pct: 50, hadFiller: true }]), ["inCurve", "leftOut", "withFiller"])
    const sprSettingRows = (config: unknown) => build(getPresenterDefinition("sperling_partial_report")!, [{ score: 1, effectReason: null }], config).methods?.rows.filter((row) => row.id.startsWith("setting")).map((row) => row.id)
    assert.deepEqual(sprSettingRows({ fieldMs: 50, answerSeconds: 8, rowLength: 4 }), [])
    assert.deepEqual(sprSettingRows({ fieldMs: 50, answerSeconds: 8, rowLength: 3 }), ["settingFieldMs", "settingAnswer", "settingRowLength"])
    assert.deepEqual(sprSettingRows({ fieldMs: 100, answerSeconds: 8, rowLength: 4 }), ["settingFieldMs", "settingAnswer", "settingRowLength"])
})

// --- 5. silent item rows ---------------------------------------------------------------

test("item overview: a silent row without values is left out and never counted as hidden; with values it shows", () => {
    const overview = (hideEmptyRows?: true): PresenterTaskDefinition["itemOverview"] => ({
        title: "Items",
        columns: [{ id: "x", label: "X" }],
        value: percentValue({ decimals: 0 }),
        items: [
            { id: "one", label: "One" },
            { id: "two", label: "Two" },
            { id: "old", label: "Old", silentWhenEmpty: true }
        ],
        readValues: (summary) => (Array.isArray(summary.items) ? (summary.items as string[]).map((itemId) => ({ itemId, columnId: "x", value: 100 })) : []),
        ...(hideEmptyRows ? { hideEmptyRows } : {})
    })
    // hideEmptyRows: "two" hidden and counted, the silent "old" neither shown nor counted
    const hidden = build(base({ itemOverview: overview(true) }), runs([1], { items: ["one"] })).itemOverview
    assert.deepEqual(hidden?.rows.map((row) => row.id), ["one"])
    assert.equal(hidden?.hiddenRows, 1)
    // without hideEmptyRows: every ordinary row stands (empty), the silent row still not
    const kept = build(base({ itemOverview: overview() }), runs([1], { items: ["one"] })).itemOverview
    assert.deepEqual(kept?.rows.map((row) => row.id), ["one", "two"])
    assert.equal(kept?.hiddenRows, undefined)
    // a value reaches the silent row: it shows, in its place, without the flag
    const filled = build(base({ itemOverview: overview(true) }), runs([1], { items: ["one", "two", "old"] })).itemOverview
    assert.deepEqual(filled?.rows.map((row) => row.id), ["one", "two", "old"])
    assert.equal(filled?.hiddenRows, undefined)
    assert.ok(filled?.rows.every((row) => !("silentWhenEmpty" in row)))
})

// --- 4. the projector's companion layout, reasons line and group floor --------------------

test("the companion layout and the reasons line reach the snapshot only where the task asks for them", () => {
    const companionTask = base({
        supplementary: [{ id: "side", title: "Side", plot: twoSeries() }],
        projectorCompanion: "side",
        projectorCompanionLayout: "beside",
        mainResultCounts: true,
        projectorHideZeroReasons: true,
        notInMainReasons: [
            { id: "never", label: "Never", matches: () => false },
            { id: "rest", label: "Rest", matches: () => true }
        ]
    })
    const snapshot = build(companionTask, [...runs([1, 2]), { score: null, a: 1, b: 2 }])
    assert.equal(snapshot.projectorCompanionId, "side")
    assert.equal(snapshot.projectorCompanionLayout, "beside")
    // review fix: the main figure alone on a low screen only where the task asks for it (and only with "beside")
    assert.equal(snapshot.projectorCompanionNarrow, undefined)
    assert.equal(build({ ...companionTask, projectorCompanionNarrow: "alone" }, runs([1, 2])).projectorCompanionNarrow, "alone")
    assert.equal(build({ ...companionTask, projectorCompanionLayout: undefined, projectorCompanionNarrow: "alone" }, runs([1, 2])).projectorCompanionNarrow, undefined)
    // the dashboard keeps every reason; the flag tells the projector to leave the zero counts out
    assert.deepEqual(snapshot.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["never", 0], ["rest", 1]])
    assert.equal(snapshot.mainResult?.hideZeroReasons, true)
    // no companion in the snapshot: no layout either
    const empty = build({ ...companionTask, supplementary: [{ id: "side", title: "Side", plot: { ...twoSeries(), series: [field("c", "c", "C", countValue())] } }] }, runs([1, 2]))
    assert.equal(empty.projectorCompanionId, undefined)
    assert.equal(empty.projectorCompanionLayout, undefined)
    // without the options nothing changes
    const plain = build(base({ supplementary: companionTask.supplementary, projectorCompanion: "side", mainResultCounts: true, notInMainReasons: companionTask.notInMainReasons }), runs([1, 2]))
    assert.equal(plain.projectorCompanionId, "side")
    assert.equal(plain.projectorCompanionLayout, undefined)
    assert.equal(plain.mainResult?.hideZeroReasons, undefined)
})

test("Lane H is on for the tasks that asked for it, and only there", () => {
    const beside = instructorPresenterTaskNames.filter((taskName) => getPresenterDefinition(taskName)?.projectorCompanionLayout === "beside").sort()
    // v0.36.2: Global vs Local puts its congruency figure beside the figure of the levels
    assert.deepEqual(beside, ["habituation_sensitisation", "navon_global_local", "oddball"])
    const hideZero = instructorPresenterTaskNames.filter((taskName) => getPresenterDefinition(taskName)?.projectorHideZeroReasons).sort()
    assert.deepEqual(hideZero, ["habituation_sensitisation", "oddball"])
    const floor = instructorPresenterTaskNames.filter((taskName) => getPresenterDefinition(taskName)?.groups?.projectorFigureFloor).sort()
    assert.deepEqual(floor, ["counting_bounces"])
    assert.equal(getPresenterDefinition("oddball")?.projectorCompanion, "errors")
    // review fix: only oddball (its sentence A2 carries the wrong-key means) gives a low screen to the main figure
    // alone; habituation keeps part 1's response times under the main figure there, as in v0.20.10
    const narrowAlone = instructorPresenterTaskNames.filter((taskName) => getPresenterDefinition(taskName)?.projectorCompanionNarrow === "alone").sort()
    assert.deepEqual(narrowAlone, ["oddball"])
    // the floor reaches the group comparison
    const rows: GroupRow[] = ["white", "black", "white", "black"].map((colour) => ({ summary: { countedColour: colour, inMain: true, noticed3: 100 }, assignment: { countedColour: colour }, excluded: false }))
    assert.equal(buildGroupComparison("counting_bounces", rows, [])?.projectorFigureFloor, true)
    assert.equal(buildGroupComparison("framing", [], [])?.projectorFigureFloor, undefined)
})

test("projector layout: the figure floor, the companion's place and the group view's text floor", () => {
    assert.equal(projectorFigureFloor(720), 187)
    assert.equal(projectorFigureFloor(1080), 281)
    assert.equal(projectorFigureFloor(600), PROJECTOR_FIGURE_FLOOR_MIN)
    assert.equal(projectorFigureFloor(0), PROJECTOR_FIGURE_FLOOR_MIN)
    assert.equal(projectorFigureFloor(Number.NaN), PROJECTOR_FIGURE_FLOOR_MIN)
    // without the layout: under, as before, whatever the screen
    assert.equal(projectorCompanionPlacement({ viewportWidth: 1920, viewportMin: 1080, boxHeight: 600 }), "under")
    assert.equal(projectorCompanionPlacement({ viewportWidth: 1280, viewportMin: 720, boxHeight: 100 }), "under")
    // beside from the threshold on
    assert.equal(PROJECTOR_BESIDE_MIN_WIDTH, 1600)
    assert.equal(projectorCompanionPlacement({ layout: "beside", viewportWidth: 1920, viewportMin: 1080, boxHeight: 300 }), "beside")
    assert.equal(projectorCompanionPlacement({ layout: "beside", viewportWidth: 1600, viewportMin: 900, boxHeight: 100 }), "beside")
    // narrower: under it, whatever the box (review fix: the brief's rule; habituation keeps its companion at 720p)
    assert.equal(projectorCompanionPlacement({ layout: "beside", viewportWidth: 1599, viewportMin: 720, boxHeight: 416 }), "under")
    assert.equal(projectorCompanionPlacement({ layout: "beside", viewportWidth: 1280, viewportMin: 720, boxHeight: 415 }), "under")
    assert.equal(projectorCompanionPlacement({ layout: "beside", viewportWidth: 1280, viewportMin: 720, boxHeight: 100 }), "under")
    // only with narrow "alone": under while the companion's row (9 of 20 parts) keeps the floor, else the main figure alone
    assert.equal(projectorCompanionPlacement({ layout: "beside", narrow: "alone", viewportWidth: 1599, viewportMin: 720, boxHeight: 416 }), "under")
    assert.equal(projectorCompanionPlacement({ layout: "beside", narrow: "alone", viewportWidth: 1280, viewportMin: 720, boxHeight: 415 }), "alone")
    assert.equal(projectorCompanionPlacement({ layout: "beside", narrow: "alone", viewportWidth: 1280, viewportMin: 720, boxHeight: null }), "under")
    assert.equal(projectorCompanionPlacement({ layout: "beside", narrow: "alone", viewportWidth: 1920, viewportMin: 1080, boxHeight: 100 }), "beside")
    assert.equal(projectorCompanionPlacement({ narrow: "alone", viewportWidth: 1280, viewportMin: 720, boxHeight: 100 }), "under")
    // the columns of "beside": a main cell with a side table (habituation's class totals) keeps the larger share
    assert.deepEqual(projectorCompanionColumns(false), [11, 9])
    assert.deepEqual(projectorCompanionColumns(true), [13, 7])
    assert.equal(PROJECTOR_GROUP_TEXT_FLOOR_PX, 15)
    assert.equal(projectorGroupTextSize("clamp(0.8rem,1.6vmin,1.2rem)"), "max(15px, clamp(0.8rem,1.6vmin,1.2rem))")
})

// --- 1. the previews that draw the settings ----------------------------------------------

test("previews with settings: Sperling 3 x 3 or 3 x 4, the cancellation field and set, the line-bisection marker", () => {
    assert.deepEqual(sperlingPreviewModel(), { letters: "KTBMRHZDVGLC", columns: 4 })
    assert.deepEqual(sperlingPreviewModel({ fieldMs: 50, answerSeconds: 8, rowLength: 4 }), { letters: "KTBMRHZDVGLC", columns: 4 })
    assert.deepEqual(sperlingPreviewModel({ fieldMs: 50, answerSeconds: 8, rowLength: 3 }), { letters: "KTBRHZVGL", columns: 3 })
    const standard = cancellationPreviewModel({ fieldFormat: 0, stimulusSet: 0 })
    assert.deepEqual([standard.variant, standard.cols, standard.rows, standard.types], [{ fieldFormat: "upright", stimulusSet: "gapTop" }, 6, 10, ["t", "u", "c"]])
    const wide = cancellationPreviewModel({ fieldFormat: 1, stimulusSet: 0 })
    assert.deepEqual([wide.variant.fieldFormat, wide.cols, wide.rows], ["wide", 10, 6])
    const closed = cancellationPreviewModel({ fieldFormat: 0, stimulusSet: 1 })
    assert.deepEqual([closed.variant.stimulusSet, closed.types], ["closed", ["t", "l", "r"]])
    // without settings: the fallback the page knows (the store's session), else the defaults
    assert.deepEqual(cancellationPreviewModel(undefined).variant, { fieldFormat: "upright", stimulusSet: "gapTop" })
    assert.deepEqual(cancellationPreviewModel(undefined, { fieldFormat: "wide", stimulusSet: "closed" }).cols, 10)
    const marker = lineBisectionPreviewModel({ marking: 1 })
    assert.equal(marker.marking, "adjust")
    assert.equal(marker.button, "confirm")
    // the marker a little right of the line's middle (176): an estimate, never the answer
    assert.equal(marker.markerX, 176 + LB_PREVIEW_MARKER_OFFSET_PX)
    assert.deepEqual(lineBisectionPreviewModel({ marking: 0 }), { marking: "first", markerX: null, button: "ready" })
    assert.deepEqual(lineBisectionPreviewModel(), { marking: null, markerX: null, button: "ready" })
})

test("the setup pane's preview gets the form's effective settings (withEffectiveConfig over the defaults), and the three tasks declare their box", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "app", "_screens", "instructor-page.tsx"), "utf8")
    assert.match(source, /withEffectiveConfig\(activeTaskDef, \{ \.\.\.\(activeTaskDef\.defaultConfig as Record<string, number>\), \.\.\.formConfig \}\)/)
    assert.match(source, /<SetupPreviewCard\s+taskName=\{activeTaskDef\.taskName\}\s+config=\{previewConfig\}/)
    // what the pane computes for Sperling with a typed row length of 3: the session's settings
    const sperling = taskDefinitions.sperling_partial_report
    const effective = withEffectiveConfig(sperling, { ...(sperling.defaultConfig as Record<string, number>), rowLength: 3 })
    assert.equal(sperlingPreviewModel(effective).columns, 3)
    for (const [file, name] of [["sperling_partial_report.tsx", "SPR_PREVIEW_SIZE"], ["cancellation_task.tsx", "CT_PREVIEW_SIZE"], ["line_bisection.tsx", "LB_PREVIEW_SIZE"]]) {
        const task = fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", file), "utf8")
        assert.match(task, new RegExp(`previewSize: ${name},`), file)
        assert.match(task, /const PreviewComp = \(\{ config \}: \{ config\?: /, file)
    }
    // the card loads the registry on demand and reserves the declared box
    const card = fs.readFileSync(path.join(ROOT, "src", "components", "tasks", "SetupPreviewCard.tsx"), "utf8")
    assert.match(card, /import\("@\/lib\/tasks\/registry"\)/)
    assert.match(card, /minHeight: size\.height/)
    assert.doesNotMatch(source, /from "@\/lib\/tasks\/registry"/)
    // review fix: the box is known before the registry loads (a synchronous map of every preview's box), so the
    // card stands at its size from the first render and between two tasks; the pane never jumps
    assert.match(card, /setupPreviewBox\(taskName, useWindowWidth\(\)\)/)
    assert.doesNotMatch(card, /return null\s*\n\s*const \{ Preview, size \} = current/)
    const names = Object.keys(SETUP_PREVIEW_BOXES)
    assert.ok(names.length >= 60, String(names.length))
    for (const name of names) {
        assert.ok(name in taskDefinitions, name)
        const [width, height] = SETUP_PREVIEW_BOXES[name]
        assert.ok(width >= 200 && width <= 480 && height >= 60 && height <= 400, name)
    }
    for (const name of ["sperling_partial_report", "cancellation_task", "line_bisection"]) assert.ok(setupPreviewBox(name), name)
    // a phone-wide card reserves the taller box of a preview that wraps there (cancellation: the set's row)
    assert.deepEqual(setupPreviewBox("cancellation_task", 1280), { width: 352, height: 272 })
    assert.deepEqual(setupPreviewBox("cancellation_task", 390), { width: 352, height: 348 })
    assert.deepEqual(setupPreviewBox("sperling_partial_report", 390), setupPreviewBox("sperling_partial_report", 1280))
    // a task without a preview has no box (no card), an unknown name neither
    assert.equal(setupPreviewBox("simon"), null)
    assert.equal(setupPreviewBox("constructor"), null)
    // the layout (v0.28.0): the card stands in the task view's right column, which is as wide as the preview's
    // box wants; where the two columns do not fit side by side they stack, and below lg the card comes first
    assert.match(source, /const previewBox = activeTaskDef \? setupPreviewBox\(activeTaskDef\.taskName\) : null/)
    assert.match(source, /className="order-first flex min-w-0 flex-\[1_1_100%\] flex-col gap-3\.5 lg:order-none lg:flex-\[0_1_var\(--side-basis\)\]"/)
    assert.match(source, /<Timer className="mr-\[7px\] inline-block h-4 w-4 shrink-0 align-\[-2\.5px\] text-primary"/)
    for (const messages of [en, de]) {
        assert.ok(lookup(messages, "pages.instructor.selected.preview.title"))
        assert.ok(lookup(messages, "pages.instructor.selected.preview.hint"))
    }
})
