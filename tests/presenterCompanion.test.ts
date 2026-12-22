import assert from "node:assert/strict"
import test from "node:test"

import {
    buildInstructorPresenterData,
    buildInstructorPresenterDataForDefinition,
    stripPresenterIndividuals,
    type InstructorPresenterSnapshot,
    type PresenterItemDefinition,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches, regressionClass } from "./presenterRegressionFixtures"

// v0.17.0 (Batch 3 foundation, P2): the further figures take the main
// figure's options (a fixed range, bars, a title under the categories,
// individual lines), and one of them can be the projector's companion figure
// (weather prediction, schema scene memory).

const series = (id: string, key: string): PresenterItemDefinition => ({
    id,
    label: id,
    value: { format: "percent" },
    getValue: (summary) => (typeof summary[key] === "number" ? (summary[key] as number) : null)
})

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

function definition(extra: Partial<PresenterTaskDefinition> = {}): PresenterTaskDefinition {
    return {
        heroValue: { format: "percent", signed: true },
        plot: { connection: "ordered", domain: "percent", value: { format: "percent" }, series: [series("b1", "b1"), series("b4", "b4")] },
        cards: [],
        supplementary: [
            {
                id: "weather",
                title: "Weather by block",
                qualifies: (summary) => summary.enough === true,
                plot: {
                    connection: "ordered",
                    domain: "fixed",
                    range: { min: 0, max: 100 },
                    value: { format: "percent" },
                    series: [series("w1", "w1"), series("w2", "w2")],
                    bars: true,
                    xAxisLabel: { label: "Block", labelKey: "pages.instructorSession.results.presenter.axes.block" },
                    individualLines: true,
                    references: [{ id: "chance", value: 50, label: "Chance" }]
                },
                emptyKey: "pages.instructorSession.results.presenter.emptyStates.weather",
                keepEmpty: (summaries) => summaries.length > 0,
                legendKey: "pages.instructorSession.results.presenter.supplementaryLegends.weather"
            },
            {
                id: "hidden",
                title: "Behind a disclosure",
                plot: { connection: "discrete", domain: "percent", value: { format: "percent" }, series: [series("w1", "w1")] },
                disclosure: { id: "more", title: "More" }
            }
        ],
        projectorCompanion: "weather",
        ...extra
    }
}

const person = (b1: number, b4: number, w1: number | null, w2: number | null, enough = true) => ({ hero: b4 - b1, b1, b4, w1, w2, enough })
const CLASS = [person(50, 70, 55, 65, true), person(48, 66, 52, 60, true), person(52, 61, 50, 58, false)]

test("transitive inference and the truth effect are unchanged (pinned); no existing task names a companion", () => {
    assert.deepEqual(pinnedSnapshotMismatches(["transitive_inference", "truth_effect", "drm_false_recognition"]), [])
    for (const task of ["transitive_inference", "truth_effect", "drm_false_recognition", "font_size_jol"]) {
        const summaries = task === "font_size_jol" ? [] : regressionClass(task).map((row) => row.summary)
        const presenter = buildInstructorPresenterData(task, summaries)
        assert.equal(presenter?.projectorCompanionId, undefined, task)
    }
})

test("a further figure takes the main figure's options: fixed range, bars, the title under the categories, individual lines", () => {
    const presenter = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition(), CLASS) as InstructorPresenterSnapshot
    const weather = presenter.supplementary?.find((item) => item.id === "weather")
    assert.ok(weather)
    assert.equal(weather.count, 2)
    assert.deepEqual(weather.plot.range, { min: 0, max: 100 })
    assert.equal(weather.plot.bars, true)
    assert.equal(weather.plot.xAxisLabel, "Block")
    assert.equal(weather.plot.xAxisLabelKey, "pages.instructorSession.results.presenter.axes.block")
    assert.deepEqual(weather.plot.individuals, [[55, 65], [52, 60]])
    assert.deepEqual(weather.plot.references?.map((item) => item.value), [50])
    assert.equal(weather.legendKey, "pages.instructorSession.results.presenter.supplementaryLegends.weather")
    // a publication keeps the figure without single persons' values
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published.supplementary?.find((item) => item.id === "weather")?.plot.individuals, undefined)
    assert.equal(published.supplementary?.find((item) => item.id === "weather")?.plot.bars, true)
})

test("the companion id: set while the figure is in the snapshot, also kept empty; never a disclosure figure or an unknown id", () => {
    const withPeople = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition(), CLASS) as InstructorPresenterSnapshot
    assert.equal(withPeople.projectorCompanionId, "weather")
    // nobody in the figure, kept with its own text: still the companion (the projector shows the text)
    const nobody = CLASS.map((item) => ({ ...item, enough: false }))
    const keptEmpty = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition(), nobody) as InstructorPresenterSnapshot
    assert.equal(keptEmpty.supplementary?.find((item) => item.id === "weather")?.count, 0)
    assert.equal(keptEmpty.projectorCompanionId, "weather")
    // nobody in it and not kept: the figure and the companion are gone
    const notKept = definition()
    notKept.supplementary = notKept.supplementary!.map((item) => (item.id === "weather" ? { ...item, keepEmpty: () => false } : item))
    const gone = buildInstructorPresenterDataForDefinition("weather_like", METADATA, notKept, nobody) as InstructorPresenterSnapshot
    assert.equal(gone.supplementary?.some((item) => item.id === "weather") ?? false, false)
    assert.equal(gone.projectorCompanionId, undefined)
    // a figure behind a disclosure, or an id without a figure: no companion
    const disclosed = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition({ projectorCompanion: "hidden" }), CLASS) as InstructorPresenterSnapshot
    assert.equal(disclosed.projectorCompanionId, undefined)
    const unknown = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition({ projectorCompanion: "nothing" }), CLASS) as InstructorPresenterSnapshot
    assert.equal(unknown.projectorCompanionId, undefined)
    // without the option: nothing
    const plain = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition({ projectorCompanion: undefined }), CLASS) as InstructorPresenterSnapshot
    assert.equal(plain.projectorCompanionId, undefined)
})

test("the companion in a device group follows that group's figure", () => {
    const laptops = buildInstructorPresenterDataForDefinition("weather_like", METADATA, definition(), CLASS.slice(0, 2)) as InstructorPresenterSnapshot
    assert.equal(laptops.projectorCompanionId, "weather")
    const notKept = definition()
    notKept.supplementary = notKept.supplementary!.map((item) => (item.id === "weather" ? { ...item, keepEmpty: undefined } : item))
    const phones = buildInstructorPresenterDataForDefinition("weather_like", METADATA, notKept, CLASS.slice(2)) as InstructorPresenterSnapshot
    assert.equal(phones.projectorCompanionId, undefined)
})
