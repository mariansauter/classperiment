import assert from "node:assert/strict"
import test from "node:test"

import { deviceColumnFigure } from "../src/lib/deviceSplit"
import {
    BAND_LABEL_DESCENT,
    bandLabelRow,
    bandSpan,
    dashArray,
    fitBandLabels,
    markerTopReach,
    OVERLAY_GROUP_STYLES,
    overlayGroupOffset,
    overlayLayoutOf,
    overlayLegendEntries,
    overlaySlotX,
    resolveMarker,
    resolveOverlayGroupStyles,
    sameMarker
} from "../src/lib/presenterOverlay"
import {
    buildInstructorPresenterDataForDefinition,
    getPresenterDefinition,
    instructorPresenterTaskNames,
    stripPresenterIndividuals,
    validatePlotOptions,
    type InstructorPresenterPlot,
    type InstructorPresenterSnapshot,
    type PresenterItemDefinition,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches } from "./presenterRegressionFixtures"

// v0.18.0 (Batch 4 foundation, Lane P): overlaid line groups over shared
// categories, labelled background bands, per-series markers and a legend.
// Everything is opt-in: a plot without the options builds and renders as
// before (pinned hashes below; the pixel regression in the lane report).

const series = (id: string, extra: Partial<PresenterItemDefinition> = {}): PresenterItemDefinition => ({
    id,
    label: `Label ${id}`,
    labelKey: `pages.instructorSession.results.presenter.labels.${id}`,
    value: { format: "percent" },
    getValue: (summary) => (typeof summary[id] === "number" ? (summary[id] as number) : null),
    ...extra
})

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

type MainPlot = NonNullable<PresenterTaskDefinition["plot"]>
type SupplementaryPlot = NonNullable<PresenterTaskDefinition["supplementary"]>[number]["plot"]

// 35's shape: CS+ and CS- over six sections, two bands
function overlayPlot(extra: Partial<MainPlot> = {}): MainPlot {
    return {
        connection: "ordered",
        domain: "fixed",
        range: { min: 0, max: 100 },
        value: { format: "percent" },
        series: ["p1", "p2", "p3", "m1", "m2", "m3"].map((id) => series(id)),
        groups: [
            { id: "plus", label: "CS+", labelKey: "pages.instructorSession.results.presenter.labels.csPlus", seriesIds: ["p1", "p2", "p3"] },
            { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "m3"] }
        ],
        overlay: true,
        bands: [
            { id: "acq", fromIndex: 0, toIndex: 1, label: "Acquisition", labelKey: "pages.instructorSession.results.presenter.labels.acq" },
            { id: "ext", fromIndex: 2, toIndex: 2, label: "Extinction" }
        ],
        individualLines: true,
        ...extra
    }
}

function definition(plot: MainPlot | null, supplementary?: PresenterTaskDefinition["supplementary"]): PresenterTaskDefinition {
    return { heroValue: { format: "percent", signed: true }, plot, cards: [], ...(supplementary ? { supplementary } : {}) }
}

const person = (values: Record<string, number | null>, hero = 10) => ({ hero, ...values })
const CLASS = [
    person({ p1: 40, p2: 60, p3: 30, m1: 35, m2: 30, m3: 25 }),
    person({ p1: 50, p2: 70, p3: 40, m1: 45, m2: 40, m3: 30 }),
    person({ p1: 45, p2: 65, p3: null, m1: 40, m2: 35, m3: 20 })
]

const build = (def: PresenterTaskDefinition, rows: Array<Record<string, unknown>> = CLASS) => buildInstructorPresenterDataForDefinition("overlay_like", METADATA, def, rows) as InstructorPresenterSnapshot

const NEW_KEYS = ["overlay", "categories", "bands", "markerLegend", "marker", "lineStyle"]
function newKeysIn(value: unknown, path = ""): string[] {
    if (!value || typeof value !== "object") return []
    if (Array.isArray(value)) return value.flatMap((entry, index) => newKeysIn(entry, `${path}[${index}]`))
    return Object.entries(value).flatMap(([key, entry]) => [...(NEW_KEYS.includes(key) ? [`${path}.${key}`] : []), ...newKeysIn(entry, `${path}.${key}`)])
}

test("an overlay main plot: categories from the first group, group styles by index, bands, no bars", () => {
    const presenter = build(definition(overlayPlot({ bars: true })))
    const plot = presenter.plot!
    assert.equal(plot.overlay, true)
    assert.deepEqual(plot.categories, [
        { label: "Label p1", labelKey: "pages.instructorSession.results.presenter.labels.p1" },
        { label: "Label p2", labelKey: "pages.instructorSession.results.presenter.labels.p2" },
        { label: "Label p3", labelKey: "pages.instructorSession.results.presenter.labels.p3" }
    ])
    assert.deepEqual(plot.groups?.map((group) => [group.id, group.lineStyle, group.marker]), [
        ["plus", "solid", { shape: "circle", fill: "filled" }],
        ["minus", "dashed", { shape: "square", fill: "open" }]
    ])
    assert.deepEqual(plot.groups?.map((group) => group.seriesIds), [["p1", "p2", "p3"], ["m1", "m2", "m3"]])
    assert.deepEqual(plot.bands, [
        { id: "acq", fromIndex: 0, toIndex: 1, label: "Acquisition", labelKey: "pages.instructorSession.results.presenter.labels.acq" },
        { id: "ext", fromIndex: 2, toIndex: 2, label: "Extinction" }
    ])
    // bars are ignored with an overlay
    assert.equal(plot.bars, undefined)
    // the rows keep one entry per series; a group without a complete set is null as a whole
    assert.deepEqual(plot.individuals, [[40, 60, 30, 35, 30, 25], [50, 70, 40, 45, 40, 30], [null, null, null, 40, 35, 20]])
    // no series marker without the option, no markerLegend
    assert.equal(plot.series.some((item) => "marker" in item), false)
    assert.equal(plot.markerLegend, undefined)
    // the means of the slots
    assert.deepEqual(plot.series.map((item) => item.metric?.count), [3, 3, 2, 3, 3, 3])
})

test("given categories and explicit group styles are kept; four groups default by index and repeat", () => {
    const given = build(definition(overlayPlot({
        categories: [{ label: "Lag 3 · 300 ms", labelKey: "pages.instructorSession.results.presenter.labels.lag3" }, { label: "Lag 5" }, { label: "Lag 8" }],
        groups: [
            { id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"], lineStyle: "dotted" },
            { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "m3"], marker: { shape: "triangle" } }
        ]
    })))
    assert.deepEqual(given.plot!.categories, [{ label: "Lag 3 · 300 ms", labelKey: "pages.instructorSession.results.presenter.labels.lag3" }, { label: "Lag 5" }, { label: "Lag 8" }])
    assert.deepEqual(given.plot!.groups?.map((group) => [group.lineStyle, group.marker]), [
        ["dotted", { shape: "circle", fill: "filled" }],
        ["dashed", { shape: "triangle", fill: "filled" }]
    ])
    // 40's accuracy figure: four lines (present solid / absent dashed x friendly circle / angry square)
    const ids = ["fp4", "fp8", "ap4", "ap8", "fa4", "fa8", "aa4", "aa8"]
    const four = build(definition({
        connection: "ordered",
        domain: "percent",
        value: { format: "percent" },
        series: ids.map((id) => series(id)),
        overlay: true,
        groups: [
            { id: "fp", label: "friendly present", seriesIds: ["fp4", "fp8"], lineStyle: "solid", marker: { shape: "circle" } },
            { id: "ap", label: "angry present", seriesIds: ["ap4", "ap8"], lineStyle: "solid", marker: { shape: "square" } },
            { id: "fa", label: "friendly absent", seriesIds: ["fa4", "fa8"], lineStyle: "dashed", marker: { shape: "circle", fill: "open" } },
            { id: "aa", label: "angry absent", seriesIds: ["aa4", "aa8"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
        ]
    }), [person({ fp4: 90, fp8: 85, ap4: 92, ap8: 88, fa4: 95, fa8: 96, aa4: 94, aa8: 93 })])
    assert.deepEqual(four.plot!.groups?.map((group) => `${group.lineStyle}/${group.marker?.shape}-${group.marker?.fill}`), ["solid/circle-filled", "solid/square-filled", "dashed/circle-open", "dashed/square-open"])
    assert.deepEqual(resolveOverlayGroupStyles([{}, {}, {}, {}, {}]).map((style) => `${style.lineStyle}/${style.marker.shape}-${style.marker.fill}`), [
        "solid/circle-filled", "dashed/square-open", "dotted/triangle-filled", "solid/square-filled", "solid/circle-filled"
    ])
    assert.equal(OVERLAY_GROUP_STYLES.length, 4)
})

test("item markers resolve in any plot (\"trained\" = open square) with a resolved markerLegend", () => {
    // 42's shape: one line over seven distances, the trained endpoints d0 and d6
    const ids = ["d0", "d1", "d2", "d3", "d4", "d5", "d6"]
    const plot: MainPlot = {
        connection: "ordered",
        domain: "fixed",
        range: { min: 0, max: 100 },
        value: { format: "percent" },
        series: ids.map((id) => series(id, id === "d0" || id === "d6" ? { marker: "trained" } : id === "d3" ? { marker: { shape: "triangle", fill: "open" } } : {})),
        markerLegend: { label: "Trained sizes", labelKey: "pages.instructorSession.results.presenter.labels.dgTrained" }
    }
    const presenter = build(definition(plot), [person({ d0: 90, d1: 80, d2: 70, d3: 50, d4: 30, d5: 20, d6: 10 })])
    assert.deepEqual(presenter.plot!.series.map((item) => item.marker ?? null), [
        { shape: "square", fill: "open" }, null, null, { shape: "triangle", fill: "open" }, null, null, { shape: "square", fill: "open" }
    ])
    // the first marked series' marker by default, the legend's own one when given
    assert.deepEqual(presenter.plot!.markerLegend, { label: "Trained sizes", labelKey: "pages.instructorSession.results.presenter.labels.dgTrained", marker: { shape: "square", fill: "open" } })
    const own = build(definition({ ...plot, markerLegend: { label: "Trained", marker: { shape: "circle", fill: "open" } } }), [person({ d0: 90 })])
    assert.deepEqual(own.plot!.markerLegend, { label: "Trained", marker: { shape: "circle", fill: "open" } })
    assert.equal(own.plot!.overlay, undefined)
    assert.deepEqual(validatePlotOptions(plot), [])
    assert.deepEqual(resolveMarker("trained"), { shape: "square", fill: "open" })
    assert.deepEqual(resolveMarker({ shape: "triangle" }), { shape: "triangle", fill: "filled" })
})

test("an overlay further figure: the same fields; a plot without the options has none of them", () => {
    const supplementaryPlot: SupplementaryPlot = {
        connection: "ordered",
        domain: "percent",
        value: { format: "percent" },
        series: ["p1", "p2", "m1", "m2"].map((id) => series(id)),
        groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2"] }, { id: "minus", label: "CS-", seriesIds: ["m1", "m2"] }],
        overlay: true,
        categories: [{ label: "Early" }, { label: "Late" }],
        bands: [{ id: "all", fromIndex: 0, toIndex: 1, label: "Training" }],
        showCounts: true
    }
    const plain: SupplementaryPlot = { connection: "ordered", domain: "percent", value: { format: "percent" }, series: ["p1", "p2"].map((id) => series(id)) }
    const presenter = build(definition({ connection: "ordered", domain: "percent", value: { format: "percent" }, series: ["p1", "p2"].map((id) => series(id)) }, [
        { id: "late", title: "Late acquisition", plot: supplementaryPlot },
        { id: "plain", title: "Plain", plot: plain }
    ]))
    const late = presenter.supplementary!.find((item) => item.id === "late")!.plot
    assert.equal(late.overlay, true)
    assert.deepEqual(late.categories, [{ label: "Early" }, { label: "Late" }])
    assert.deepEqual(late.groups?.map((group) => group.lineStyle), ["solid", "dashed"])
    assert.deepEqual(late.bands?.map((band) => band.id), ["all"])
    assert.equal(late.showCounts, true)
    // the main plot and the plain further figure carry none of the new fields
    assert.deepEqual(newKeysIn(presenter.plot), [])
    assert.deepEqual(newKeysIn(presenter.supplementary!.find((item) => item.id === "plain")!.plot), [])
    // groups' styles are honoured only in an overlay: left out elsewhere, so
    // a side-by-side figure is deep-equal to the same definition without them
    const grouped = (styled: boolean): MainPlot => ({
        connection: "ordered",
        domain: "percent",
        value: { format: "percent" },
        series: ["p1", "p2", "m1", "m2"].map((id) => series(id)),
        groups: [
            { id: "plus", label: "CS+", seriesIds: ["p1", "p2"], ...(styled ? { lineStyle: "dashed" as const, marker: { shape: "square" as const } } : {}) },
            { id: "minus", label: "CS-", seriesIds: ["m1", "m2"] }
        ]
    })
    assert.deepEqual(build(definition(grouped(true))), build(definition(grouped(false))))
    assert.deepEqual(newKeysIn(build(definition(grouped(true))).plot), [])
})

test("validation names every problem; the builder drops what is invalid and never throws", () => {
    const base = overlayPlot()
    assert.deepEqual(validatePlotOptions(base), [])
    // the fourth entry: what the builder makes of the overlay. "fallback": the
    // overlay is invalid, so the snapshot is deep-equal to the same definition
    // without overlay, categories and bands (the groups side by side);
    // "overlay": the overlay holds (only the invalid option is dropped);
    // "none": a plot without overlay
    const cases: Array<[string, MainPlot, RegExp, "fallback" | "overlay" | "none"]> = [
        ["unequal groups", overlayPlot({ groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] }, { id: "minus", label: "CS-", seriesIds: ["m1", "m2"] }], series: ["p1", "p2", "p3", "m1", "m2"].map((id) => series(id)) }), /same number of series/, "fallback"],
        ["a series in no group", overlayPlot({ series: ["p1", "p2", "p3", "m1", "m2", "m3", "x"].map((id) => series(id)) }), /series x is in no group/, "fallback"],
        ["a series in two groups", overlayPlot({ groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] }, { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "p3"] }], series: ["p1", "p2", "p3", "m1", "m2"].map((id) => series(id)) }), /series p3 is in more than one group/, "fallback"],
        ["an unknown series in a group", overlayPlot({ groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] }, { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "zz"] }] }), /unknown series zz/, "fallback"],
        ["K differs from the categories", overlayPlot({ categories: [{ label: "a" }, { label: "b" }] }), /2 categories for 3 slots/, "fallback"],
        ["K = 1", overlayPlot({ series: ["p1", "m1"].map((id) => series(id)), groups: [{ id: "plus", label: "CS+", seriesIds: ["p1"] }, { id: "minus", label: "CS-", seriesIds: ["m1"] }], bands: undefined }), /at least two series per group \(K = 1\)/, "fallback"],
        ["one group", overlayPlot({ series: ["p1", "p2", "p3"].map((id) => series(id)), groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] }] }), /at least two groups \(has 1\)/, "fallback"],
        ["a band out of range", overlayPlot({ bands: [{ id: "x", fromIndex: 1, toIndex: 3, label: "x" }] }), /band x: slots 1-3 outside 0-2/, "overlay"],
        ["a reversed band", overlayPlot({ bands: [{ id: "x", fromIndex: 2, toIndex: 1, label: "x" }] }), /band x: reversed/, "overlay"],
        ["overlapping bands", overlayPlot({ bands: [{ id: "a", fromIndex: 0, toIndex: 1, label: "a" }, { id: "b", fromIndex: 1, toIndex: 2, label: "b" }] }), /band b: overlaps/, "overlay"],
        ["unsorted bands", overlayPlot({ bands: [{ id: "a", fromIndex: 2, toIndex: 2, label: "a" }, { id: "b", fromIndex: 0, toIndex: 0, label: "b" }] }), /band b: overlaps or precedes/, "overlay"],
        ["bars with overlay", overlayPlot({ bars: true }), /bars cannot be combined with overlay/, "overlay"],
        ["individualPairs with overlay", overlayPlot({ individualPairs: true }), /individualPairs cannot be combined with overlay/, "overlay"],
        ["markerLegend without a marked series", overlayPlot({ markerLegend: { label: "Trained" } }), /markerLegend needs a series with a marker/, "overlay"],
        ["categories without overlay", { ...overlayPlot(), overlay: undefined, groups: undefined, bands: undefined, categories: [{ label: "a" }] }, /categories need overlay/, "none"],
        ["an unknown marker shape", overlayPlot({ series: ["p1", "p2", "p3", "m1", "m2", "m3"].map((id) => series(id, id === "p1" ? { marker: { shape: "star" as never } } : {})) }), /series p1: marker has an unknown shape/, "overlay"],
        ["an unknown line style", overlayPlot({ groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"], lineStyle: "dashdot" as never }, { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "m3"] }] }), /group plus: unknown lineStyle "dashdot"/, "overlay"],
        // two bands with one id would collide as React keys and as data-plot-band hooks
        ["a duplicate band id", overlayPlot({ bands: [{ id: "a", fromIndex: 0, toIndex: 0, label: "a" }, { id: "a", fromIndex: 1, toIndex: 2, label: "b" }] }), /band a: duplicate id/, "overlay"],
        ["a band between two slots", overlayPlot({ bands: [{ id: "x", fromIndex: 0.5, toIndex: 1, label: "x" }] }), /band x: slots 0.5-1 outside 0-2/, "overlay"],
        ["an unknown marker fill", overlayPlot({ series: ["p1", "p2", "p3", "m1", "m2", "m3"].map((id) => series(id, id === "p1" ? { marker: { shape: "triangle", fill: "hollow" as never } } : {})) }), /series p1: marker has an unknown fill "hollow"/, "overlay"],
        ["an unknown group marker fill", overlayPlot({ groups: [{ id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] }, { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "m3"], marker: { shape: "triangle", fill: "hollow" as never } }] }), /group minus: marker has an unknown fill "hollow"/, "overlay"],
        // a plot without groups has one slot per series (3 here: 0-2)
        ["a band out of range on a plot without groups", { connection: "ordered", domain: "percent", value: { format: "percent" }, series: ["p1", "p2", "p3"].map((id) => series(id)), bands: [{ id: "a", fromIndex: 1, toIndex: 3, label: "a" }] }, /band a: slots 1-3 outside 0-2/, "none"]
    ]
    for (const [name, plot, pattern, outcome] of cases) {
        const problems = validatePlotOptions(plot)
        assert.ok(problems.some((problem) => pattern.test(problem)), `${name}: ${JSON.stringify(problems)}`)
        assert.doesNotThrow(() => build(definition(plot)), name)
        const built = build(definition(plot)).plot!
        if (outcome === "overlay") {
            assert.equal(built.overlay, true, `${name}: the overlay holds`)
            assert.equal(built.categories?.length, built.groups![0].seriesIds.length, `${name}: one category per slot`)
        } else {
            assert.equal(built.overlay, undefined, `${name}: no overlay`)
            assert.equal(built.categories, undefined, `${name}: no categories`)
            assert.ok((built.groups ?? []).every((group) => !("lineStyle" in group) && !("marker" in group)), `${name}: no group styles`)
            assert.deepEqual(build(definition(plot)), build(definition({ ...plot, overlay: undefined, categories: undefined, bands: undefined })), `${name}: side by side`)
        }
    }
    // an unknown line style falls back to the default of the group's index;
    // an unknown item marker is dropped (the point keeps its group's marker)
    const dashdot = build(definition(cases.find(([name]) => name === "an unknown line style")![1])).plot!
    assert.deepEqual(dashdot.groups?.map((group) => group.lineStyle), ["solid", "dashed"])
    const star = build(definition(cases.find(([name]) => name === "an unknown marker shape")![1])).plot!
    assert.equal(star.series[0].marker, undefined)
    assert.equal("marker" in star.series[0], false)
    // an unknown fill is dropped the same way (the series keeps its group's marker; the group its index default)
    assert.equal("marker" in build(definition(cases.find(([name]) => name === "an unknown marker fill")![1])).plot!.series[0], false)
    assert.deepEqual(build(definition(cases.find(([name]) => name === "an unknown group marker fill")![1])).plot!.groups?.map((group) => group.marker), [{ shape: "circle", fill: "filled" }, { shape: "square", fill: "open" }])
    // of two bands with one id the first stays; a band between two slots and one beyond a plot's series are dropped
    assert.deepEqual(build(definition(cases.find(([name]) => name === "a duplicate band id")![1])).plot!.bands, [{ id: "a", fromIndex: 0, toIndex: 0, label: "a" }])
    assert.equal(build(definition(cases.find(([name]) => name === "a band between two slots")![1])).plot!.bands, undefined)
    assert.equal(build(definition(cases.find(([name]) => name === "a band out of range on a plot without groups")![1])).plot!.bands, undefined)
    // a group marker "trained" (series only) and an unknown group marker fall back to the index's default
    const groupMarkers = overlayPlot({ groups: [
        { id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"], marker: "trained" as never },
        { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "m3"], marker: { shape: "star" as never } }
    ] })
    assert.ok(validatePlotOptions(groupMarkers).some((problem) => /group plus: marker is "trained" \(series only\)/.test(problem)))
    assert.ok(validatePlotOptions(groupMarkers).some((problem) => /group minus: marker has an unknown shape/.test(problem)))
    assert.deepEqual(build(definition(groupMarkers)).plot!.groups?.map((group) => group.marker), [{ shape: "circle", fill: "filled" }, { shape: "square", fill: "open" }])
    // bands on a grouped plot without overlay
    const groupedBands: MainPlot = { ...overlayPlot(), overlay: undefined }
    assert.ok(validatePlotOptions(groupedBands).some((problem) => /bands need an overlay or a plot without groups/.test(problem)))
    assert.equal(build(definition(groupedBands)).plot!.bands, undefined)
    // bands on a plot without groups: one slot per series
    const ungrouped: MainPlot = { connection: "ordered", domain: "percent", value: { format: "percent" }, series: ["p1", "p2", "p3"].map((id) => series(id)), bands: [{ id: "a", fromIndex: 0, toIndex: 2, label: "a" }] }
    assert.deepEqual(validatePlotOptions(ungrouped), [])
    assert.deepEqual(build(definition(ungrouped)).plot!.bands?.map((band) => band.id), ["a"])

    // an invalid overlay falls back to the groups side by side: no overlay,
    // no categories, no bands that depend on it
    const invalid = overlayPlot({ categories: [{ label: "a" }] })
    const fallback = build(definition(invalid)).plot!
    assert.equal(fallback.overlay, undefined)
    assert.equal(fallback.categories, undefined)
    assert.equal(fallback.bands, undefined)
    assert.deepEqual(fallback.groups?.map((group) => Object.keys(group).sort()), [["id", "label", "labelKey", "seriesIds"], ["id", "label", "seriesIds"]])
    const withoutOptions = build(definition({ ...invalid, overlay: undefined, categories: undefined, bands: undefined }))
    assert.deepEqual(build(definition(invalid)), withoutOptions)
    // an invalid band is dropped, the valid one stays
    const oneBad = build(definition(overlayPlot({ bands: [{ id: "a", fromIndex: 0, toIndex: 1, label: "a" }, { id: "b", fromIndex: 1, toIndex: 2, label: "b" }] }))).plot!
    assert.deepEqual(oneBad.bands?.map((band) => band.id), ["a"])
    assert.equal(oneBad.overlay, true)
    // a markerLegend without a marked series is dropped
    assert.equal(build(definition(overlayPlot({ markerLegend: { label: "Trained" } }))).plot!.markerLegend, undefined)
})

test("an overlay's special marker must differ from every line's marker (else the legend could not tell them apart)", () => {
    const marked = (id: string, marker: NonNullable<PresenterItemDefinition["marker"]>, extra: Partial<MainPlot> = {}) => overlayPlot({
        series: ["p1", "p2", "p3", "m1", "m2", "m3"].map((entry) => series(entry, entry === id ? { marker } : {})),
        markerLegend: { label: "Trained" },
        ...extra
    })
    // "trained" (open square) on a point of the dashed line: the line's own marker
    assert.ok(validatePlotOptions(marked("m2", "trained")).some((problem) => /series m2: marker square-open is the marker of group minus/.test(problem)), "own group")
    // on a point of the solid line, but the dashed line draws open squares too
    assert.ok(validatePlotOptions(marked("p2", "trained")).some((problem) => /series p2: marker square-open is the marker of group minus/.test(problem)), "other group")
    // a filled circle is the solid line's marker
    assert.ok(validatePlotOptions(marked("m1", { shape: "circle" })).some((problem) => /series m1: marker circle-filled is the marker of group plus/.test(problem)))
    // a shape no line uses is fine; so is "trained" once the dashed line draws triangles
    assert.deepEqual(validatePlotOptions(marked("p2", { shape: "triangle", fill: "open" })), [])
    assert.deepEqual(validatePlotOptions(marked("p2", "trained", {
        groups: [
            { id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] },
            { id: "minus", label: "CS-", seriesIds: ["m1", "m2", "m3"], marker: { shape: "triangle" } }
        ]
    })), [])
    // the legend's own marker is checked the same way
    const legendClash = marked("p2", { shape: "triangle", fill: "open" }, { markerLegend: { label: "Trained", marker: { shape: "circle" } } })
    assert.ok(validatePlotOptions(legendClash).some((problem) => /markerLegend: marker circle-filled is the marker of group plus/.test(problem)))
    // the builder keeps the overlay and the marker (it never throws); the generic test fails on the problem
    const built = build(definition(marked("m2", "trained"))).plot!
    assert.equal(built.overlay, true)
    assert.deepEqual(built.series.find((item) => item.id === "m2")?.marker, { shape: "square", fill: "open" })
    // without an overlay the other points are filled circles: a marked filled
    // circle (or a legend's) clashes with them, an open square does not (42's single line)
    const single = (marker: NonNullable<PresenterItemDefinition["marker"]>, legendMarker?: { shape: "circle" }) => ({
        ...marked("p2", marker, legendMarker ? { markerLegend: { label: "Trained", marker: legendMarker } } : {}),
        overlay: undefined,
        groups: undefined,
        bands: undefined
    })
    assert.ok(validatePlotOptions(single({ shape: "circle" })).some((problem) => /series p2: marker circle-filled is the marker of the unmarked points/.test(problem)))
    assert.ok(validatePlotOptions(single("trained", { shape: "circle" })).some((problem) => /markerLegend: marker circle-filled is the marker of the unmarked points/.test(problem)))
    assert.deepEqual(validatePlotOptions(single("trained")), [])
    assert.ok(sameMarker({ shape: "circle" }, { shape: "circle", fill: "filled" }))
    assert.ok(!sameMarker({ shape: "square", fill: "open" }, { shape: "square" }))
})

test("layout helpers: slots, symmetric group offsets within a quarter slot, band edges, dashes", () => {
    assert.equal(overlaySlotX(0, 2, 100, 400), 200)
    assert.equal(overlaySlotX(1, 2, 100, 400), 400)
    assert.equal(overlaySlotX(5, 6, 0, 600), 550)
    for (const groupCount of [2, 3, 4]) {
        const offsets = Array.from({ length: groupCount }, (_, index) => overlayGroupOffset(index, groupCount, 100))
        offsets.forEach((offset, index) => assert.ok(Math.abs(offset + offsets[groupCount - 1 - index]) < 1e-9, `symmetric ${groupCount}`))
        assert.ok(offsets.every((offset) => Math.abs(offset) <= 25 + 1e-9), `within a quarter slot ${groupCount}: ${offsets}`)
        assert.ok(offsets.every((offset, index) => index === 0 || offset > offsets[index - 1]), `increasing ${groupCount}`)
    }
    assert.deepEqual([0, 1].map((index) => overlayGroupOffset(index, 2, 100)), [-8, 8])
    assert.deepEqual([0, 1, 2].map((index) => Math.round(overlayGroupOffset(index, 3, 100) * 1e9) / 1e9), [-16, 0, 16])
    assert.deepEqual([0, 1, 2, 3].map((index) => Math.round(overlayGroupOffset(index, 4, 100) * 1e9) / 1e9), [-24, -8, 8, 24])
    assert.equal(overlayGroupOffset(0, 1, 100), 0)
    // five groups: the step shrinks so the outermost stay within a quarter slot
    assert.equal(Math.round(overlayGroupOffset(4, 5, 100) * 1e9) / 1e9, 25)
    // bands from the left edge of the first slot to the right edge of the last one
    assert.deepEqual(bandSpan({ fromIndex: 0, toIndex: 3 }, 6, 60, 600), { x: 60, width: 400 })
    assert.deepEqual(bandSpan({ fromIndex: 4, toIndex: 5 }, 6, 60, 600), { x: 460, width: 200 })
    assert.equal(dashArray("solid", 4), undefined)
    assert.equal(dashArray("dashed", 4), "10 10")
    assert.equal(dashArray("dotted", 4), "0 8.8")
    assert.equal(dashArray("dashed", 2.5), "6.25 6.25")
})

test("band labels: one font for all bands of a figure, at most two lines, never wider than the band (an ellipsis as the last resort)", () => {
    const widthOf = (line: string, font: number) => line.length * font * 0.62
    // fits at the tick font: one line, or two
    assert.deepEqual(fitBandLabels(["Acquisition"], [400], 12), { font: 12, labels: [{ lines: ["Acquisition"], truncated: false }] })
    const wrapped = fitBandLabels(["Outcome no longer follows"], [120], 12)
    assert.equal(wrapped.font, 12)
    assert.equal(wrapped.labels[0].lines.length, 2)
    assert.ok(wrapped.labels[0].lines.every((line) => widthOf(line, 12) <= 120))
    // one font for every band: the label that needs a smaller size sets it for its neighbour too
    const shared = fitBandLabels(["Erwerb", "Outcome bleibt aus"], [400, 66], 13.2, { minFont: 9.9 })
    assert.ok(shared.font < 13.2 && shared.font >= 9.9, `${shared.font}`)
    assert.deepEqual(shared.labels.map((label) => label.truncated), [false, false])
    shared.labels.forEach((label, index) => label.lines.forEach((line) => assert.ok(widthOf(line, shared.font) <= [400, 66][index], line)))
    // the projector floor (13 px = the tick font at 720p): no shrinking; what
    // does not fit two lines ends in an ellipsis inside its band
    const floor = fitBandLabels(["Erwerb", "DEMO: low contrast, hard to see"], [300, 66], 13.2, { minFont: 13 })
    assert.equal(floor.font, 13)
    assert.deepEqual(floor.labels[0], { lines: ["Erwerb"], truncated: false })
    assert.equal(floor.labels[1].truncated, true)
    assert.ok(floor.labels[1].lines.length <= 2)
    assert.ok(floor.labels[1].lines[floor.labels[1].lines.length - 1].endsWith("…"))
    floor.labels[1].lines.forEach((line) => assert.ok(widthOf(line, 13) <= 66, line))
    // a single word longer than its band (the reviewer's probes): cut, never wider
    for (const [text, width, font] of [["Löschungsphase", 40, 13], ["Extinktion", 35, 13], ["Outcome bleibt aus", 40, 13], ["Outcome bleibt aus", 66, 13.2]] as const) {
        const fitted = fitBandLabels([text], [width], font, { minFont: 13 })
        assert.ok(fitted.labels[0].lines.length >= 1 && fitted.labels[0].lines.length <= 2, text)
        fitted.labels[0].lines.forEach((line) => assert.ok(widthOf(line, fitted.font) <= width, `${text} @ ${width}: ${line}`))
    }
    // a property over many widths and texts: never wider than the band, never more than two lines, one font in range
    const texts = ["Erwerb", "Outcome bleibt aus", "Extinction phase", "Phase A", "Lag 3 · 300 ms", "Supercalifragilistic expialidocious words", "x"]
    for (let width = 8; width <= 420; width += 7) {
        const widths = texts.map((_, index) => width * (1 + (index % 3)))
        const fitted = fitBandLabels(texts, widths, 15, { minFont: 11.25 })
        assert.ok(fitted.font <= 15 && fitted.font >= 11.25)
        fitted.labels.forEach((label, index) => {
            assert.ok(label.lines.length >= 1 && label.lines.length <= 2, `${texts[index]} @ ${widths[index]}`)
            label.lines.forEach((line) => assert.ok(widthOf(line, fitted.font) <= Math.max(widths[index], fitted.font * 0.62), `${texts[index]} @ ${widths[index]}: ${line}`))
            if (!label.truncated) assert.equal(label.lines.join(" "), texts[index])
        })
        // the projector's third line: what fits two lines is unchanged; else
        // at the floor in up to three lines before anything is cut
        const projector = fitBandLabels(texts, widths, 15, { minFont: 13, fallbackLines: 3 })
        const twoLines = fitBandLabels(texts, widths, 15, { minFont: 13 })
        if (twoLines.labels.every((label) => !label.truncated)) assert.deepEqual(projector, twoLines, `${width}`)
        else assert.equal(projector.font, 13, `${width}`)
        projector.labels.forEach((label, index) => {
            assert.ok(label.lines.length >= 1 && label.lines.length <= 3, `${texts[index]} @ ${widths[index]}`)
            label.lines.forEach((line) => assert.ok(widthOf(line, projector.font) <= Math.max(widths[index], projector.font * 0.62), `${texts[index]} @ ${widths[index]}: ${line}`))
            if (!label.truncated) assert.equal(label.lines.join(" "), texts[index])
            // a label that only the third line saves from the cut stands on three lines
            if (twoLines.labels[index].truncated && !label.truncated) assert.ok(label.lines.length === 3, `${texts[index]} @ ${widths[index]}`)
        })
    }
})

test("band labels on the projector: a third line at the floor before a label is cut (the reviewer's \"Outcome bleibt a…\")", () => {
    const widthOf = (line: string, font: number) => line.length * font * 0.62
    // the device view at 720p: "bleibt aus" no longer fits one line of the band at the 13-unit floor
    const twoLines = fitBandLabels(["Erwerb", "Outcome bleibt aus"], [300, 66], 15.12, { minFont: 13 })
    assert.equal(twoLines.font, 13)
    assert.deepEqual(twoLines.labels[1], { lines: ["Outcome", "bleibt…"], truncated: true })
    const threeLines = fitBandLabels(["Erwerb", "Outcome bleibt aus"], [300, 66], 15.12, { minFont: 13, fallbackLines: 3 })
    assert.equal(threeLines.font, 13)
    assert.deepEqual(threeLines.labels, [{ lines: ["Erwerb"], truncated: false }, { lines: ["Outcome", "bleibt", "aus"], truncated: false }])
    threeLines.labels[1].lines.forEach((line) => assert.ok(widthOf(line, 13) <= 66, line))
    // a word longer than its band still ends in an ellipsis, in at most three lines
    const cut = fitBandLabels(["Outcome bleibt aus Löschungsphase"], [40], 13, { minFont: 13, fallbackLines: 3 })
    assert.equal(cut.labels[0].truncated, true)
    assert.ok(cut.labels[0].lines.length <= 3)
    cut.labels[0].lines.forEach((line) => assert.ok(widthOf(line, 13) <= 40, line))
    // the row takes the third line: the plot starts under it by the same clearance
    const options = { tickFont: 15.12, minFont: 13, marginTop: 30, axisTitleBaseline: 16.6, clearance: 12 }
    const row2 = bandLabelRow(["Erwerb", "Outcome bleibt aus"], [300, 66], options)
    const row3 = bandLabelRow(["Erwerb", "Outcome bleibt aus"], [300, 66], { ...options, fallbackLines: 3 })
    assert.equal(row3.labels[1].lines.length, 3)
    assert.ok(Math.abs((row3.textBottom - row2.textBottom) - row3.lineHeight) < 1e-9)
    assert.ok(row3.plotTop - row3.textBottom >= options.clearance)
    // labels that fit two lines are not affected by the option
    assert.deepEqual(bandLabelRow(["Erwerb", "Phase B"], [300, 66], { ...options, fallbackLines: 3 }), bandLabelRow(["Erwerb", "Phase B"], [300, 66], options))
})

test("the band label row: under the axis title, and the plot starts under the labels by the tallest marker's reach", () => {
    // markers reach above their mean: a circle its radius, a square 0.9 radii, a triangle's apex 1.27 radii
    assert.equal(markerTopReach({ shape: "circle", fill: "filled" }, 8), 8)
    assert.ok(Math.abs(markerTopReach({ shape: "square", fill: "open" }, 10) - 9) < 1e-9)
    assert.ok(Math.abs(markerTopReach({ shape: "triangle", fill: "filled" }, 10) - 12.7017) < 1e-3)
    // the geometries of the figure: dashboard, projector two-row box at 720p
    // (the reviewer's collision), projector one-box at 720p and 1080p
    const geometries = [
        { name: "dashboard", tickFont: 12, marginTop: 24, axisTitleBaseline: 20, radius: 9, ciStroke: 3, compact: false, minFont: 9 },
        { name: "compact 720p", tickFont: 13, marginTop: 20, axisTitleBaseline: 13, radius: 8, ciStroke: 3, compact: true, minFont: 13 },
        { name: "fill 720p", tickFont: 15.12, marginTop: 30, axisTitleBaseline: 16.6, radius: 9.07, ciStroke: 3.02, compact: false, minFont: 13 },
        { name: "fill 1080p", tickFont: 22.68, marginTop: 45, axisTitleBaseline: 24.9, radius: 13.6, ciStroke: 4.5, compact: false, minFont: 17 }
    ]
    for (const geometry of geometries) {
        for (const marker of [{ shape: "circle" as const, fill: "filled" as const }, { shape: "triangle" as const, fill: "filled" as const }]) {
            for (const texts of [["DEMO: high contrast", "Phase A"], ["DEMO: low contrast, hard to see", "Outcome bleibt aus"]]) {
                const reach = markerTopReach(marker, geometry.radius)
                const clearance = reach + Math.max(2, geometry.ciStroke / 2)
                const row = bandLabelRow(texts, [90, 90], { ...geometry, clearance })
                const name = `${geometry.name} ${marker.shape} ${texts[0]}`
                // the row starts under the axis title's descenders: the tallest glyph of the first line stays clear of them
                assert.ok(row.baseline - (row.font * 0.92) >= geometry.axisTitleBaseline + (geometry.tickFont * BAND_LABEL_DESCENT), `${name}: under the axis title`)
                // the lowest descender of the last line
                const lines = Math.max(...row.labels.map((label) => label.lines.length))
                assert.ok(Math.abs(row.textBottom - (row.baseline + ((lines - 1) * row.lineHeight) + (row.font * BAND_LABEL_DESCENT))) < 1e-9, name)
                // a mean at the very top of the axis: its marker (and half a whisker) stays clear of the labels
                assert.ok(row.plotTop - Math.max(reach, geometry.ciStroke / 2) >= row.textBottom + 2, `${name}: ${row.plotTop} - ${reach} vs ${row.textBottom}`)
                assert.ok(row.plotTop > geometry.marginTop, `${name}: the row takes room`)
                assert.ok(row.font <= geometry.tickFont && row.font >= geometry.minFont, name)
            }
        }
    }
    // the reviewer's case (two-row projector box, 720p): the row now ends 10 px above the plot, not 2.3 px
    const compact = geometries[1]
    const row = bandLabelRow(["DEMO: high contrast", "DEMO: low contrast"], [200, 200], { ...compact, clearance: 8 + 2 })
    assert.ok(row.plotTop - row.textBottom >= 10, `${row.plotTop - row.textBottom}`)
})

test("the legend: one entry per group with its style, n with showCounts or differing counts (a-b within a group), the marker entry", () => {
    const presenter = build(definition(overlayPlot()))
    const plot = presenter.plot!
    // p3 rests on two persons: counts differ, so every entry shows its n
    const entries = overlayLegendEntries(plot, false)
    assert.deepEqual(entries.map((entry) => [entry.kind, entry.id, entry.lineStyle, entry.marker.shape, entry.marker.fill, entry.count]), [
        ["group", "plus", "solid", "circle", "filled", { min: 2, max: 3 }],
        ["group", "minus", "dashed", "square", "open", { min: 3, max: 3 }]
    ])
    assert.equal(entries[0].labelKey, "pages.instructorSession.results.presenter.labels.csPlus")
    // equal counts: no n unless showCounts
    const equal = build(definition(overlayPlot()), CLASS.slice(0, 2)).plot!
    assert.deepEqual(overlayLegendEntries(equal, false).map((entry) => entry.count), [null, null])
    assert.deepEqual(overlayLegendEntries(equal, true).map((entry) => entry.count), [{ min: 2, max: 2 }, { min: 2, max: 2 }])
    // the marker entry of a plot with marked series (overlay or not)
    const marked = build(definition(overlayPlot({
        series: ["p1", "p2", "p3", "m1", "m2", "m3"].map((id) => series(id, id === "p3" ? { marker: "trained" } : {})),
        markerLegend: { label: "Trained" }
    }))).plot!
    const withMarker = overlayLegendEntries(marked, false)
    assert.deepEqual(withMarker.map((entry) => entry.kind), ["group", "group", "marker"])
    assert.deepEqual(withMarker[2].marker, { shape: "square", fill: "open" })
    assert.equal(withMarker[2].lineStyle, undefined)
    // a non-overlay plot: the marker entry only; a plain plot: none
    const single: InstructorPresenterPlot = { ...marked, overlay: undefined, groups: undefined, categories: undefined }
    assert.deepEqual(overlayLegendEntries(single, false).map((entry) => entry.kind), ["marker"])
    assert.deepEqual(overlayLegendEntries({ ...single, markerLegend: undefined }, true), [])
    // without a drawn marked series (a device column left it out) no marker entry
    assert.deepEqual(overlayLegendEntries({ ...single, series: single.series.map((item) => ({ ...item, marker: undefined })) }, false), [])
})

test("the overlay layout: slots and groups by the groups' order; an inconsistent snapshot falls back", () => {
    const plot = build(definition(overlayPlot())).plot!
    const layout = overlayLayoutOf(plot)!
    assert.equal(layout.slots, 3)
    assert.equal(layout.groupCount, 2)
    assert.deepEqual(layout.slotOf, [0, 1, 2, 0, 1, 2])
    assert.deepEqual(layout.groupOf, [0, 0, 0, 1, 1, 1])
    assert.deepEqual(layout.members, [[0, 1, 2], [3, 4, 5]])
    assert.equal(overlayLayoutOf({ ...plot, overlay: undefined }), null)
    assert.equal(overlayLayoutOf({ ...plot, categories: plot.categories!.slice(0, 2) }), null)
    assert.equal(overlayLayoutOf({ ...plot, series: plot.series.slice(0, 5) }), null)
    // a series in no group (it would have no slot, no group and no style)
    assert.equal(overlayLayoutOf({ ...plot, series: [...plot.series, { ...plot.series[0], id: "extra" }] }), null)
    // a series named by two groups while every series is still named
    const withoutM1 = plot.series.filter((item) => item.id !== "m1")
    assert.equal(overlayLayoutOf({ ...plot, series: withoutM1, groups: [plot.groups![0], { ...plot.groups![1], seriesIds: ["p1", "m2", "m3"] }] }), null)
    // and a group naming one series twice
    assert.equal(overlayLayoutOf({ ...plot, series: withoutM1, groups: [plot.groups![0], { ...plot.groups![1], seriesIds: ["m2", "m2", "m3"] }] }), null)
})

test("slot i is the i-th entry of each group's seriesIds, not the series order (interleaved series, a group in its own order)", () => {
    // 33 or 35 may list their series by category: p1, m1, p2, m2, p3, m3
    const interleaved = overlayPlot({ series: ["p1", "m1", "p2", "m2", "p3", "m3"].map((id) => series(id)) })
    assert.deepEqual(validatePlotOptions(interleaved), [])
    const plot = build(definition(interleaved)).plot!
    // the categories are the first group's series in its seriesIds order
    assert.deepEqual(plot.categories, [
        { label: "Label p1", labelKey: "pages.instructorSession.results.presenter.labels.p1" },
        { label: "Label p2", labelKey: "pages.instructorSession.results.presenter.labels.p2" },
        { label: "Label p3", labelKey: "pages.instructorSession.results.presenter.labels.p3" }
    ])
    const layout = overlayLayoutOf(plot)!
    assert.deepEqual(layout.slotOf, [0, 0, 1, 1, 2, 2])
    assert.deepEqual(layout.groupOf, [0, 1, 0, 1, 0, 1])
    assert.deepEqual(layout.members, [[0, 2, 4], [1, 3, 5]])
    // the rows keep the series order; the incomplete CS+ set of the third person is null as a whole
    assert.deepEqual(plot.individuals, [[40, 35, 60, 30, 30, 25], [50, 45, 70, 40, 40, 30], [null, 40, null, 35, null, 20]])
    // the legend counts each group over its own series (p3 rests on two persons)
    assert.deepEqual(overlayLegendEntries(plot, false).map((entry) => [entry.id, entry.count]), [["plus", { min: 2, max: 3 }], ["minus", { min: 3, max: 3 }]])

    // a second group listed against the series order: its first entry sits at slot 0
    const reversed = build(definition(overlayPlot({ groups: [
        { id: "plus", label: "CS+", seriesIds: ["p1", "p2", "p3"] },
        { id: "minus", label: "CS-", seriesIds: ["m3", "m2", "m1"] }
    ] }))).plot!
    const reversedLayout = overlayLayoutOf(reversed)!
    assert.deepEqual(reversedLayout.slotOf, [0, 1, 2, 2, 1, 0])
    assert.deepEqual(reversedLayout.members, [[0, 1, 2], [5, 4, 3]])
    // a first group listed backwards names the slots backwards (its seriesIds, not the series)
    const firstReversed = build(definition(overlayPlot({ groups: [
        { id: "plus", label: "CS+", seriesIds: ["p3", "p2", "p1"] },
        { id: "minus", label: "CS-", seriesIds: ["m3", "m2", "m1"] }
    ] }))).plot!
    assert.deepEqual(firstReversed.categories?.map((category) => category.label), ["Label p3", "Label p2", "Label p1"])
    assert.deepEqual(overlayLayoutOf(firstReversed)!.slotOf, [2, 1, 0, 2, 1, 0])
})

test("a publication keeps the overlay fields and drops the individuals; a device column drops a group under the minimum and keeps the other's style", () => {
    const supplementaryPlot: SupplementaryPlot = {
        connection: "ordered",
        domain: "percent",
        value: { format: "percent" },
        series: ["fp4", "fp8", "ap4", "ap8"].map((id) => series(id)),
        groups: [
            { id: "friendly", label: "friendly", seriesIds: ["fp4", "fp8"] },
            { id: "angry", label: "angry", seriesIds: ["ap4", "ap8"], lineStyle: "dotted" }
        ],
        overlay: true,
        categories: [{ label: "4 faces" }, { label: "8 faces" }],
        bands: [{ id: "small", fromIndex: 0, toIndex: 0, label: "small" }],
        individualLines: true
    }
    const rows = [
        ...Array.from({ length: 6 }, (_, index) => person({ fp4: 600 + index, fp8: 700 + index, ap4: 620 + index, ap8: 720 + index })),
        ...Array.from({ length: 2 }, (_, index) => person({ fp4: 650 + index, fp8: 760 + index, ap4: null, ap8: null }))
    ]
    // 42's disclosure shape: an overlay further figure whose special points
    // ("trained", the open square) have a legend entry; the second line draws
    // triangles, so the special marker differs from every line's
    const trainedPlot: SupplementaryPlot = {
        ...supplementaryPlot,
        series: ["fp4", "fp8", "ap4", "ap8"].map((id) => series(id, id === "fp8" ? { marker: "trained" } : {})),
        groups: [
            { id: "friendly", label: "friendly", seriesIds: ["fp4", "fp8"] },
            { id: "angry", label: "angry", seriesIds: ["ap4", "ap8"], marker: { shape: "triangle" } }
        ],
        markerLegend: { label: "Trained size", labelKey: "pages.instructorSession.results.presenter.labels.dgTrained" }
    }
    assert.deepEqual(validatePlotOptions(trainedPlot), [])
    const presenter = build(definition({ connection: "ordered", domain: "percent", value: { format: "percent" }, series: ["fp4", "fp8"].map((id) => series(id)) }, [
        { id: "search", title: "Search", plot: supplementaryPlot },
        { id: "trained", title: "Trained", plot: trainedPlot }
    ]), rows)
    const item = presenter.supplementary!.find((entry) => entry.id === "search")!
    assert.deepEqual(item.groupCounts, [{ id: "friendly", count: 8 }, { id: "angry", count: 6 }])
    assert.equal(item.plot.individuals?.length, 8)
    // the overlay further figure carries its resolved markers and markerLegend (the first marked series' marker)
    const trained = presenter.supplementary!.find((entry) => entry.id === "trained")!
    assert.deepEqual(trained.plot.series.map((entry) => entry.marker ?? null), [null, { shape: "square", fill: "open" }, null, null])
    assert.deepEqual(trained.plot.markerLegend, { label: "Trained size", labelKey: "pages.instructorSession.results.presenter.labels.dgTrained", marker: { shape: "square", fill: "open" } })
    assert.deepEqual(trained.plot.groups?.map((group) => [group.lineStyle, group.marker]), [["solid", { shape: "circle", fill: "filled" }], ["dashed", { shape: "triangle", fill: "filled" }]])
    assert.deepEqual(overlayLegendEntries(trained.plot, false).map((entry) => `${entry.kind}:${entry.marker.shape}-${entry.marker.fill}`), ["group:circle-filled", "group:triangle-filled", "marker:square-open"])
    // a publication: every class-level field stays (the plot is the same
    // without its individual lines), the individual lines go
    const published = stripPresenterIndividuals(presenter)
    for (const figure of [item, trained]) {
        const publishedPlot = published.supplementary!.find((entry) => entry.id === figure.id)!.plot
        assert.equal(publishedPlot.individuals, undefined, figure.id)
        const { individuals, ...classLevel } = figure.plot
        assert.ok(individuals && individuals.length > 0, figure.id)
        assert.deepEqual(publishedPlot, classLevel, figure.id)
    }
    const publishedTrained = published.supplementary!.find((entry) => entry.id === "trained")!.plot
    assert.equal(publishedTrained.overlay, true)
    assert.deepEqual(publishedTrained.markerLegend, trained.plot.markerLegend)
    assert.deepEqual(publishedTrained.series.map((entry) => entry.marker ?? null), [null, { shape: "square", fill: "open" }, null, null])
    assert.deepEqual(overlayLegendEntries(publishedTrained, false).map((entry) => entry.kind), ["group", "group", "marker"])
    // a device column with a minimum of 7: the angry group (6) leaves the figure
    const column = deviceColumnFigure(item, 7)
    assert.equal(column.tooFew, false)
    assert.deepEqual(column.hiddenGroups.map((group) => [group.id, group.count]), [["angry", 6]])
    assert.deepEqual(column.plot.groups?.map((group) => [group.id, group.lineStyle, group.marker]), [["friendly", "solid", { shape: "circle", fill: "filled" }]])
    assert.deepEqual(column.plot.categories, [{ label: "4 faces" }, { label: "8 faces" }])
    assert.equal(column.plot.overlay, true)
    assert.deepEqual(column.plot.series.map((series) => series.id), ["fp4", "fp8"])
    assert.ok(column.plot.individuals?.every((row) => row.length === 2))
    // the remaining group is still drawn as an overlay over the same slots
    const layout = overlayLayoutOf(column.plot)!
    assert.equal(layout.groupCount, 1)
    assert.deepEqual(layout.styles, [{ lineStyle: "solid", marker: { shape: "circle", fill: "filled" } }])
    // the other way round: the friendly group leaves, the angry one keeps its dotted line and index-1 marker
    const swapped = deviceColumnFigure({ ...item, groupCounts: [{ id: "friendly", count: 3 }, { id: "angry", count: 6 }] }, 5)
    assert.deepEqual(swapped.plot.groups?.map((group) => [group.id, group.lineStyle, group.marker]), [["angry", "dotted", { shape: "square", fill: "open" }]])
    assert.deepEqual(overlayLayoutOf(swapped.plot)!.styles, [{ lineStyle: "dotted", marker: { shape: "square", fill: "open" } }])
    // the marked figure in a device column: while the marked series stays, its
    // marker and the legend entry stay; when its group leaves, the entry goes
    const trainedColumn = deviceColumnFigure(trained, 7)
    assert.deepEqual(trainedColumn.plot.series.map((entry) => entry.marker ?? null), [null, { shape: "square", fill: "open" }])
    assert.deepEqual(overlayLegendEntries(trainedColumn.plot, false).map((entry) => entry.kind), ["group", "marker"])
    const trainedSwapped = deviceColumnFigure({ ...trained, groupCounts: [{ id: "friendly", count: 3 }, { id: "angry", count: 6 }] }, 5)
    assert.deepEqual(trainedSwapped.plot.groups?.map((group) => [group.id, group.lineStyle, group.marker]), [["angry", "dashed", { shape: "triangle", fill: "filled" }]])
    assert.deepEqual(overlayLegendEntries(trainedSwapped.plot, false).map((entry) => entry.kind), ["group"])
})

test("generic: every registered task's main and further figures have valid plot options", () => {
    assert.ok(instructorPresenterTaskNames.length > 60)
    for (const taskName of instructorPresenterTaskNames) {
        const presenter = getPresenterDefinition(taskName)
        assert.ok(presenter, taskName)
        if (presenter.plot) assert.deepEqual(validatePlotOptions(presenter.plot), [], `${taskName} main plot`)
        for (const item of presenter.supplementary ?? []) {
            assert.deepEqual(validatePlotOptions(item.plot), [], `${taskName} further figure ${item.id}`)
        }
    }
    assert.equal(getPresenterDefinition("no_such_task"), undefined)
    assert.equal(getPresenterDefinition("toString"), undefined)
})

test("the existing figures are unchanged: the pinned snapshot hashes hold", () => {
    assert.deepEqual(pinnedSnapshotMismatches(), [])
})
