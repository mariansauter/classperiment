import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    buildScatterSnapshot,
    DEFAULT_SCATTER_MIN_FOR_PLOT,
    fitScatterText,
    MAX_SCATTER_POINTS,
    presenterFigureIdProblems,
    SCATTER_ROW_MIN_SHARE,
    SCATTER_TEXT_FIT_MIN,
    scatterCompanionRows,
    scatterAxes,
    scatterColumnGroups,
    scatterMode,
    scatterPairs,
    scatterSample,
    scatterSignCounts,
    scatterTickDecimals,
    symmetricScatterAxis
} from "../src/lib/presenterScatter"
import * as instructorPresenterModule from "../src/lib/tasks/instructorPresenter"
import {
    buildInstructorPresenterDataForDefinition,
    instructorPresenterTaskNames,
    stripPresenterIndividuals,
    withoutCombinedOnlyParts,
    type InstructorPresenterSnapshot,
    type PresenterItemDefinition,
    type PresenterScatter,
    type PresenterScatterDefinition,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { schemaSceneMemoryPresenter } from "../src/lib/tasks/schemaSceneMemoryPresenter"
import { weatherPredictionPresenter } from "../src/lib/tasks/weatherPredictionPresenter"
import { ALL_LOCALES, BASE_LOCALES, loadMerged } from "./helpers/messages"

// v0.18.0 (Batch 4 foundation, Lane Q1): paired values of the same persons
// as a scatter (entry 39: D block 1 against D block 2, base RT block 1
// against block 2): finite pairs only, sorted, capped with an evenly spaced
// sample, sign counts over everyone, an anonymous pair table below the
// minimum, kept empty only on request; the projector's companion may name
// it; never published, never in a device group. No correlation coefficient.

const read = (key: string) => (summary: Record<string, unknown>) => (typeof summary[key] === "number" ? (summary[key] as number) : null)

const D_SCATTER: PresenterScatterDefinition = {
    id: "d1d2",
    title: "D block 1 against D block 2",
    titleKey: "pages.instructorSession.results.presenter.labels.d1d2",
    qualifies: (summary) => summary.blocksEvaluable === true,
    x: { label: "D block 1", getValue: read("d1") },
    y: { label: "D block 2", getValue: read("d2") },
    value: { format: "ms", signed: true },
    equalAxes: true,
    zeroLines: true,
    belowMinKey: "pages.instructorSession.results.presenter.scatter.belowMin",
    emptyKey: "pages.instructorSession.results.presenter.scatter.empty",
    keepEmpty: (summaries) => summaries.length > 0,
    disclosure: { id: "methods", title: "Methods" }
}

const BASE_SCATTER: PresenterScatterDefinition = {
    id: "base",
    title: "Base RT block 1 against block 2",
    x: { label: "Block 1", getValue: read("rt1") },
    y: { label: "Block 2", getValue: read("rt2") },
    value: { format: "ms" },
    equalAxes: true,
    diagonal: true,
    disclosure: { id: "methods", title: "Methods" }
}

const series = (id: string): PresenterItemDefinition => ({ id, label: id, value: { format: "ms" }, getValue: read(id) })

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

function definition(extra: Partial<PresenterTaskDefinition> = {}): PresenterTaskDefinition {
    return {
        heroValue: { format: "ms", signed: true },
        plot: { connection: "discrete", domain: "tight", value: { format: "ms" }, series: [series("congruent"), series("incongruent")] },
        cards: [],
        scatters: [D_SCATTER, BASE_SCATTER],
        projectorCompanion: "d1d2",
        ...extra
    }
}

const person = (k: number, extra: Record<string, unknown> = {}) => ({
    hero: 10 + k, congruent: 450 + k, incongruent: 460 + (2 * k),
    d1: ((k * 37) % 61) - 30, d2: ((k * 53) % 47) - 23, rt1: 420 + ((k * 13) % 90), rt2: 425 + ((k * 17) % 85),
    blocksEvaluable: true,
    ...extra
})
const classOf = (size: number) => Array.from({ length: size }, (_, k) => person(k))
const build = (summaries: Array<Record<string, unknown>>, extra: Partial<PresenterTaskDefinition> = {}) =>
    buildInstructorPresenterDataForDefinition("dot_probe_like", METADATA, definition(extra), summaries) as InstructorPresenterSnapshot

test("pairs: only rows with both values finite, sorted by x then y", () => {
    const rows = [
        { x: 3, y: 1 }, { x: 1, y: 5 }, { x: 1, y: -2 }, { x: null, y: 4 }, { x: 2, y: Number.NaN },
        { x: Number.POSITIVE_INFINITY, y: 1 }, { x: "4", y: 1 }, { x: -2, y: 0 }
    ] as Array<Record<string, unknown>>
    const value = (key: string) => (row: Record<string, unknown>) => row[key] as number | null
    assert.deepEqual(scatterPairs(rows, value("x"), value("y")), [[-2, 0], [1, -2], [1, 5], [3, 1]])
    assert.deepEqual(scatterPairs([], value("x"), value("y")), [])
})

test("the snapshot: qualifies respected, points sorted, counts over the persons with both values", () => {
    const summaries = [...classOf(12), person(20, { blocksEvaluable: false }), person(21, { d2: null })]
    const presenter = build(summaries)
    const d = presenter.scatters?.find((item) => item.id === "d1d2")
    assert.ok(d)
    // the person outside the rule and the one without a second value are not in it
    assert.equal(d.count, 12)
    assert.equal(d.points.length, 12)
    const sorted = [...d.points].sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]))
    assert.deepEqual(d.points, sorted)
    assert.deepEqual(d.points, scatterPairs(classOf(12), read("d1"), read("d2")))
    assert.equal(d.minForPlot, DEFAULT_SCATTER_MIN_FOR_PLOT)
    assert.equal(DEFAULT_SCATTER_MIN_FOR_PLOT, 10)
    assert.equal(d.sameSign + d.changedSign + d.zero, 12)
    assert.equal(d.sampled, undefined)
    assert.equal(d.emptyKey, undefined)
    assert.equal(d.equalAxes, true)
    assert.equal(d.zeroLines, true)
    assert.equal(d.diagonal, undefined)
    assert.deepEqual(d.disclosure, { id: "methods", title: "Methods" })
    // the base scatter: everyone (no rule) with both values, the diagonal
    const base = presenter.scatters?.find((item) => item.id === "base")
    assert.ok(base)
    assert.equal(base.count, 14)
    assert.equal(base.diagonal, true)
    assert.equal(base.zeroLines, undefined)
    // no correlation coefficient: exactly these fields
    assert.deepEqual(Object.keys(d).sort(), ["belowMinKey", "changedSign", "count", "disclosure", "emptyKey", "equalAxes", "id", "minForPlot", "points", "sameSign", "title", "titleKey", "value", "xLabel", "yLabel", "zero", "zeroLines"].filter((key) => key !== "emptyKey").sort())
    assert.equal(scatterMode(d), "plot")
})

test("above MAX_SCATTER_POINTS an evenly spaced sample, the first and the last kept; the counts over everyone", () => {
    assert.equal(MAX_SCATTER_POINTS, 200)
    const summaries = Array.from({ length: 250 }, (_, k) => ({ ...person(k), d1: k - 125, d2: (k % 2 === 0 ? 1 : -1) * (k + 1) }))
    const d = build(summaries).scatters!.find((item) => item.id === "d1d2")!
    assert.equal(d.count, 250)
    assert.equal(d.points.length, MAX_SCATTER_POINTS)
    assert.equal(d.sampled, true)
    assert.deepEqual(d.points[0], [-125, 1])
    assert.deepEqual(d.points[d.points.length - 1], [124, -250])
    // the sign counts over all 250 persons, not over the drawn sample
    const all = scatterPairs(summaries, read("d1"), read("d2"))
    assert.deepEqual({ sameSign: d.sameSign, changedSign: d.changedSign, zero: d.zero }, scatterSignCounts(all))
    assert.equal(d.sameSign + d.changedSign + d.zero, 250)
    // the sampler on its own
    const pairs = Array.from({ length: 11 }, (_, k) => [k, 2 * k] as [number, number])
    assert.deepEqual(scatterSample(pairs, 3), [[0, 0], [5, 10], [10, 20]])
    assert.deepEqual(scatterSample(pairs, 20), pairs)
    assert.deepEqual(scatterSample(pairs, 1), [[0, 0]])
})

test("the projector's pair table: up to three column groups of about three rows", () => {
    const rows = (count: number) => Array.from({ length: count }, (_, index) => index)
    assert.deepEqual(scatterColumnGroups(rows(0)), [[]])
    assert.deepEqual(scatterColumnGroups(rows(3)), [[0, 1, 2]])
    assert.deepEqual(scatterColumnGroups(rows(4)), [[0, 1], [2, 3]])
    assert.deepEqual(scatterColumnGroups(rows(5)), [[0, 1, 2], [3, 4]])
    assert.deepEqual(scatterColumnGroups(rows(9)), [[0, 1, 2], [3, 4, 5], [6, 7, 8]])
    assert.deepEqual(scatterColumnGroups(rows(7)).map((group) => group.length), [3, 3, 1])
    // a task's own larger minimum: still three groups, every row kept
    assert.deepEqual(scatterColumnGroups(rows(14)).flat(), rows(14))
    assert.equal(scatterColumnGroups(rows(14)).length, 3)
})

test("sign counts: a zero counts as a zero, never as a sign; tiny values keep their signs", () => {
    assert.deepEqual(scatterSignCounts([[1, 2], [-1, -3], [2, -1], [-4, 0.5], [0, 5], [3, 0], [0, 0], [-0, -2]]), { sameSign: 2, changedSign: 2, zero: 4 })
    assert.deepEqual(scatterSignCounts([[1e-200, 1e-200], [-1e-200, 1e-200]]), { sameSign: 1, changedSign: 1, zero: 0 })
    assert.deepEqual(scatterSignCounts([]), { sameSign: 0, changedSign: 0, zero: 0 })
})

test("minForPlot: default 10, the task's own value, the modes plot, table and empty", () => {
    const three = build(classOf(3)).scatters!.find((item) => item.id === "d1d2")!
    assert.equal(three.count, 3)
    assert.equal(scatterMode(three), "table")
    assert.equal(three.belowMinKey, "pages.instructorSession.results.presenter.scatter.belowMin")
    const own = build(classOf(3), { scatters: [{ ...D_SCATTER, minForPlot: 3 }] }).scatters![0]
    assert.equal(own.minForPlot, 3)
    assert.equal(scatterMode(own), "plot")
    for (const invalid of [0, -2, Number.NaN]) {
        assert.equal(build(classOf(3), { scatters: [{ ...D_SCATTER, minForPlot: invalid }] }).scatters![0].minForPlot, 10, String(invalid))
    }
    assert.equal(build(classOf(3), { scatters: [{ ...D_SCATTER, minForPlot: 4.7 }] }).scatters![0].minForPlot, 4)
    assert.equal(scatterMode({ count: 9, minForPlot: 10 }), "table")
    assert.equal(scatterMode({ count: 10, minForPlot: 10 }), "plot")
    assert.equal(scatterMode({ count: 0, minForPlot: 10 }), "empty")
})

test("nobody with both values: kept with keepEmpty (and its emptyKey), dropped without it", () => {
    const nobody = classOf(4).map((summary) => ({ ...summary, blocksEvaluable: false, rt2: null }))
    const presenter = build(nobody)
    const d = presenter.scatters?.find((item) => item.id === "d1d2")
    assert.ok(d)
    assert.equal(d.count, 0)
    assert.deepEqual(d.points, [])
    assert.equal(d.emptyKey, "pages.instructorSession.results.presenter.scatter.empty")
    assert.equal(scatterMode(d), "empty")
    // the base scatter has no keepEmpty: gone
    assert.equal(presenter.scatters?.some((item) => item.id === "base"), false)
    // keepEmpty false: gone as well, and with it the companion
    const notKept = build(nobody, { scatters: [{ ...D_SCATTER, keepEmpty: () => false }, BASE_SCATTER] })
    assert.equal(notKept.scatters, undefined)
    assert.equal(notKept.projectorCompanionId, undefined)
    // keepEmpty without an emptyKey: kept (the generic text)
    const generic = build(nobody, { scatters: [{ ...D_SCATTER, emptyKey: undefined }] }).scatters![0]
    assert.equal(generic.count, 0)
    assert.equal(generic.emptyKey, undefined)
    // the definition-level builder: null when not kept
    assert.equal(buildScatterSnapshot(BASE_SCATTER, nobody), null)
})

test("in the empty-text snapshot too", () => {
    const empty = build(classOf(4).map((summary) => ({ ...summary, hero: null })), { emptyKey: "pages.instructorSession.results.presenter.noMetric" })
    assert.equal(empty.emptyKey, "pages.instructorSession.results.presenter.noMetric")
    assert.equal(empty.scatters?.length, 2)
    assert.equal(empty.projectorCompanionId, "d1d2")
})

test("the projector companion: a kept scatter (also behind a disclosure); absent when not kept; supplementary companions as before", () => {
    // the D scatter sits behind the methods disclosure and is still the companion
    assert.equal(build(classOf(12)).projectorCompanionId, "d1d2")
    assert.equal(build(classOf(3)).projectorCompanionId, "d1d2")
    // not in the snapshot: no companion
    const nobody = classOf(4).map((summary) => ({ ...summary, blocksEvaluable: false }))
    assert.equal(build(nobody, { scatters: [{ ...D_SCATTER, keepEmpty: undefined }] }).projectorCompanionId, undefined)
    // an unknown id: none
    assert.equal(build(classOf(12), { projectorCompanion: "nothing" }).projectorCompanionId, undefined)
    // a further figure: without a disclosure it is the companion, with one it is not
    const supplementary = (disclosure?: { id: string; title: string }) => [{
        id: "errors", title: "Errors",
        plot: { connection: "discrete" as const, domain: "tight" as const, value: { format: "ms" as const }, series: [series("congruent")] },
        ...(disclosure ? { disclosure } : {})
    }]
    assert.equal(build(classOf(12), { supplementary: supplementary(), projectorCompanion: "errors" }).projectorCompanionId, "errors")
    assert.equal(build(classOf(12), { supplementary: supplementary({ id: "more", title: "More" }), projectorCompanion: "errors" }).projectorCompanionId, undefined)
    // without scatters nothing about them appears
    const plain = build(classOf(12), { scatters: undefined, projectorCompanion: undefined })
    assert.equal("scatters" in plain, false)
    assert.equal("projectorCompanionId" in plain, false)
})

test("figure ids: duplicates across further figures and scatters are reported, as is a companion without a figure", () => {
    assert.deepEqual(presenterFigureIdProblems(definition()), [])
    const plot = { connection: "discrete" as const, domain: "tight" as const, value: { format: "ms" as const }, series: [series("congruent")] }
    assert.deepEqual(presenterFigureIdProblems(definition({ supplementary: [{ id: "base", title: "Base", plot }] })), ["duplicate figure id base"])
    assert.deepEqual(presenterFigureIdProblems({ scatters: [D_SCATTER, D_SCATTER] }), ["duplicate figure id d1d2"])
    assert.deepEqual(presenterFigureIdProblems({ supplementary: [{ id: "a" }, { id: "a" }] }), ["duplicate figure id a"])
    assert.deepEqual(presenterFigureIdProblems({ projectorCompanion: "x" }), ["projector companion x names no further figure without a disclosure and no scatter"])
    assert.deepEqual(presenterFigureIdProblems({ supplementary: [{ id: "x", disclosure: { id: "m" } }], projectorCompanion: "x" }), ["projector companion x names no further figure without a disclosure and no scatter"])
    assert.deepEqual(presenterFigureIdProblems({ scatters: [{ id: "x" }], projectorCompanion: "x" }), [])
    assert.deepEqual(presenterFigureIdProblems({}), [])
})

test("axes: symmetric with 0 a tick under equal axes with zero lines (R never 0); one shared tight axis under equal axes; two otherwise", () => {
    const value = { format: "ms" as const, signed: true }
    const symmetric = scatterAxes([[12, -37], [-8, 20], [30, 5]], { equalAxes: true, zeroLines: true, value })
    assert.deepEqual(symmetric.x, symmetric.y)
    assert.equal(symmetric.x.domainMin, -symmetric.x.domainMax)
    assert.ok(symmetric.x.ticks.includes(0))
    assert.ok(symmetric.x.domainMax >= 37)
    assert.deepEqual(symmetric.x, { domainMin: -40, domainMax: 40, ticks: [40, 20, 0, -20, -40] })
    // R is the largest |value| rounded up to a nice step, one to three ticks per side
    assert.deepEqual(symmetricScatterAxis([61]).ticks, [75, 50, 25, 0, -25, -50, -75])
    assert.deepEqual(symmetricScatterAxis([100, -3]), { domainMin: -100, domainMax: 100, ticks: [100, 50, 0, -50, -100] })
    assert.deepEqual(symmetricScatterAxis([0.3]), { domainMin: -0.3, domainMax: 0.3, ticks: [0.3, 0.2, 0.1, 0, -0.1, -0.2, -0.3] })
    // never 0: every value 0, or no value
    assert.deepEqual(symmetricScatterAxis([0, 0]), { domainMin: -1, domainMax: 1, ticks: [1, 0, -1] })
    assert.deepEqual(scatterAxes([], { equalAxes: true, zeroLines: true, value }).x.domainMax, 1)
    for (const values of [[5], [-5], [0.004], [1234], [-0.5, 0.2]]) {
        const axis = symmetricScatterAxis(values)
        assert.ok(axis.domainMax > 0 && axis.domainMin === -axis.domainMax, String(values))
        assert.ok(axis.ticks.includes(0), String(values))
        assert.ok(values.every((entry) => Math.abs(entry) <= axis.domainMax), String(values))
    }
    // the diagonal case: equal axes without zero lines, a padded tight axis over x and y together
    const base = scatterAxes([[420, 470], [500, 480], [455, 520]], { equalAxes: true, value: { format: "ms" } })
    assert.deepEqual(base.x, base.y)
    assert.notEqual(base.x.domainMin, -base.x.domainMax)
    assert.ok(base.x.domainMin < 420 && base.x.domainMax > 520)
    assert.equal(base.x.ticks.includes(0), false)
    // two axes otherwise, each over its own values
    const two = scatterAxes([[420, 1], [500, 3]], { value: { format: "ms" } })
    assert.notDeepEqual(two.x, two.y)
    assert.ok(two.x.domainMin < 420 && two.x.domainMax > 500 && two.y.domainMin < 1 && two.y.domainMax > 3)
    // zero lines without equal axes: each axis reaches 0
    const zero = scatterAxes([[420, 1], [500, 3]], { zeroLines: true, value: { format: "ms" } })
    assert.ok(zero.x.domainMin < 0 && zero.y.domainMin < 0)
    // the tick labels' decimals
    assert.equal(scatterTickDecimals([40, 20, 0, -20, -40]), 0)
    assert.equal(scatterTickDecimals([0.3, 0.2, 0.1, 0]), 1)
    assert.equal(scatterTickDecimals([2.5, 1.25, 0]), 2)
    assert.equal(scatterTickDecimals([412.3456, 450.1]), null)
})

test("a publication and a device group carry no scatters and no companion id that names one", () => {
    const presenter = build(classOf(12))
    assert.equal(presenter.scatters?.length, 2)
    assert.equal(presenter.projectorCompanionId, "d1d2")
    for (const view of [withoutCombinedOnlyParts(presenter), stripPresenterIndividuals(presenter)]) {
        assert.equal("scatters" in view, false)
        assert.equal("projectorCompanionId" in view, false)
        assert.ok(view.plot)
    }
    const { scatters, projectorCompanionId, ...rest } = presenter
    assert.ok(scatters && projectorCompanionId)
    assert.deepEqual(withoutCombinedOnlyParts(presenter), rest)
    // a further figure as the companion stays (its figure is class-level)
    const withFigure = build(classOf(12), {
        supplementary: [{ id: "errors", title: "Errors", plot: { connection: "discrete", domain: "tight", value: { format: "ms" }, series: [series("congruent")] } }],
        projectorCompanion: "errors"
    })
    assert.equal(withoutCombinedOnlyParts(withFigure).projectorCompanionId, "errors")
    assert.equal(stripPresenterIndividuals(withFigure).projectorCompanionId, "errors")
    assert.equal("scatters" in withoutCombinedOnlyParts(withFigure), false)
    // the snapshot itself keeps them
    assert.equal(presenter.scatters?.length, 2)
    const typed: PresenterScatter[] | undefined = presenter.scatters
    assert.ok(typed)
})

test("the figure ids of the registered tasks: unique, and every companion names a figure (review fix)", () => {
    // Lane P's getPresenterDefinition reaches every registered definition;
    // until Lane Q is rebased onto it, the two tasks with a companion today
    const getDefinition = (instructorPresenterModule as unknown as Record<string, unknown>).getPresenterDefinition as ((taskName: string) => PresenterTaskDefinition | undefined) | undefined
    const definitions: Array<[string, PresenterTaskDefinition | undefined]> = typeof getDefinition === "function"
        ? instructorPresenterTaskNames.map((taskName) => [taskName, getDefinition(taskName)])
        : [["weather_prediction", weatherPredictionPresenter], ["schema_scene_memory", schemaSceneMemoryPresenter]]
    assert.ok(definitions.length >= 2)
    for (const [taskName, item] of definitions) {
        assert.ok(item, taskName)
        assert.deepEqual(presenterFigureIdProblems(item), [], taskName)
    }
    assert.ok(definitions.some(([, item]) => item?.projectorCompanion !== undefined))
})

test("the projector's sign lines: both message files keep the two \" · \" separators (review fix)", () => {
    // PairScatter splits the signCounts text at " · " into its three lines
    for (const locale of ALL_LOCALES) {
        assert.equal(typeof loadMerged(locale).pages.instructorSession.results.presenter.scatter.signCounts, "string", locale)
    }
    // the separators are a text rule: the live locales (the pseudo locale's transform may touch them)
    for (const locale of BASE_LOCALES) {
        const text: string = loadMerged(locale).pages.instructorSession.results.presenter.scatter.signCounts
        const parts = text.split(" · ")
        assert.equal(parts.length, 3, locale)
        assert.deepEqual(parts.map((part) => ["{same}", "{changed}", "{zero}"].filter((placeholder) => part.includes(placeholder)).length), [1, 1, 1], locale)
    }
})

test("the seven generic scatter keys: in both message files, each with its placeholders (fixer)", () => {
    // PairScatter reads exactly these; a key missing from both files would
    // show as a raw key (the smoke check compares only the two files' key sets)
    const placeholders: Record<string, string[]> = {
        description: ["count"],
        aria: ["x", "y", "count"],
        signCounts: ["same", "changed", "zero"],
        belowMin: ["count", "min"],
        sampled: ["shown", "count"],
        diagonalNote: [],
        empty: []
    }
    const placeholder = (name: string) => new RegExp(`\\{${name}[,}]`)
    for (const locale of ALL_LOCALES) {
        const scatter: Record<string, unknown> = loadMerged(locale).pages.instructorSession.results.presenter.scatter
        assert.deepEqual(Object.keys(scatter).sort(), Object.keys(placeholders).sort(), locale)
        for (const [key, names] of Object.entries(placeholders)) {
            const text = scatter[key]
            assert.equal(typeof text, "string", `${locale} ${key}`)
            assert.ok((text as string).trim().length > 0, `${locale} ${key}`)
            for (const name of names) assert.match(text as string, placeholder(name), `${locale} ${key} {${name}}`)
            // no other placeholder than the ones PairScatter passes
            const used = [...(text as string).matchAll(/\{(\w+)[,}]/g)].map((match) => match[1])
            assert.deepEqual([...new Set(used)].sort(), [...names].sort(), `${locale} ${key}`)
        }
    }
})

test("only the counted runs: the runs the quality rule left out get no dot and stay out of every count (fixer)", () => {
    // persons left out by the quality rule, with valid values in both blocks
    const excluded = [
        person(40, { qualityExclude: true, d1: -29, d2: 22 }),
        person(41, { qualityExclude: true, d1: 25, d2: 25 }),
        person(42, { qualityExclude: true, d1: 0, d2: -14 }),
        ...Array.from({ length: 8 }, (_, k) => person(50 + k, { qualityExclude: true }))
    ]
    const withExcluded = (summaries: Array<Record<string, unknown>>) =>
        buildInstructorPresenterDataForDefinition("dot_probe_like", METADATA, definition(), summaries, undefined, excluded) as InstructorPresenterSnapshot
    // a figure: the same scatters as without the left-out runs
    const counted = classOf(12)
    const plain = build(counted)
    const mixed = withExcluded(counted)
    assert.ok(plain.scatters && plain.scatters.length === 2)
    assert.deepEqual(mixed.scatters, plain.scatters)
    assert.equal(mixed.projectorCompanionId, plain.projectorCompanionId)
    // the test has teeth: with the left-out runs the pairs would differ
    assert.notDeepEqual(scatterPairs([...counted, ...excluded], read("d1"), read("d2")), plain.scatters.find((item) => item.id === "d1d2")?.points)
    // below the minimum: three counted persons stay a pair table of three (eleven with the left-out runs would draw the figure)
    const few = withExcluded(classOf(3)).scatters?.find((item) => item.id === "d1d2")
    assert.ok(few)
    assert.equal(few.count, 3)
    assert.deepEqual(few.points, scatterPairs(classOf(3), read("d1"), read("d2")))
    assert.equal(scatterMode(few), "table")
    assert.deepEqual(few, build(classOf(3)).scatters?.find((item) => item.id === "d1d2"))
})

test("the companion's text column is fitted: the sign counts on one line first, then smaller text, then clipped (review fix)", () => {
    // fits as it is
    const calls: Array<[boolean, number]> = []
    assert.deepEqual(fitScatterText((inline, scale) => {
        calls.push([inline, scale])
        return false
    }), { inline: false, scale: 1, overflow: false })
    assert.deepEqual(calls, [[false, 1]])
    // the sign counts on one line are enough
    assert.deepEqual(fitScatterText((inline) => !inline), { inline: true, scale: 1, overflow: false })
    // then smaller in steps of 0.05 until it fits
    const steps: number[] = []
    assert.deepEqual(fitScatterText((inline, scale) => {
        if (inline) steps.push(scale)
        return scale > 0.86
    }), { inline: true, scale: 0.85, overflow: false })
    assert.deepEqual(steps, [1, 0.95, 0.9, 0.85])
    // never smaller than the floor; what is left over is clipped
    const last: Array<[boolean, number]> = []
    assert.deepEqual(fitScatterText((inline, scale) => {
        last.push([inline, scale])
        return true
    }), { inline: true, scale: SCATTER_TEXT_FIT_MIN, overflow: true })
    assert.deepEqual(last.at(-1), [true, SCATTER_TEXT_FIT_MIN])
    assert.ok(last.every(([, scale]) => scale >= SCATTER_TEXT_FIT_MIN))
})

test("the rows beside a scatter companion: equal, except in a short box, where the main figure keeps its smallest drawing first (review fix)", () => {
    const gap = (viewportMin: number) => viewportMin * 0.012
    // 39's projector (a one-number hero) at 1280 x 720 and 1920 x 1080: equal rows
    for (const [height, viewportMin] of [[380, 720], [560, 1080]]) {
        const rows = scatterCompanionRows(height, viewportMin)
        assert.equal(rows.top, rows.bottom)
        assert.ok(Math.abs(rows.top + rows.bottom + gap(viewportMin) - height) < 1e-9)
    }
    // a three-measure header at 1280 x 720: the conditions figure keeps 110 px + its card (50 px at 720)
    const short = scatterCompanionRows(284, 720)
    assert.ok(Math.abs(short.top - 160) < 1e-9)
    assert.ok(short.bottom > short.top * 0.6)
    // very short: the scatter keeps its share
    const tiny = scatterCompanionRows(200, 720)
    const room = 200 - gap(720)
    assert.ok(Math.abs(tiny.bottom - (room * SCATTER_ROW_MIN_SHARE)) < 1e-9)
    assert.ok(tiny.top > tiny.bottom)
    // nothing to share
    assert.deepEqual(scatterCompanionRows(0, 720), { top: 0, bottom: 0 })
})
