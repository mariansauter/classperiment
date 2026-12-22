import assert from "node:assert/strict"
import test from "node:test"

import {
    buildInstructorPresenterData,
    buildPairedContrast,
    buildPairedContrastForDefinition,
    getPresenterDefinition,
    instructorPresenterTaskNames,
    publishablePresenter,
    validatePlotOptions,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import fs from "node:fs"
import path from "node:path"
import { ALL_LOCALES, loadMerged } from "./helpers/messages"

function round(value: number) {
    return Number(value.toFixed(2))
}

test("covers every registered task with a presenter definition", () => {
    const registeredTasks = Object.keys(taskDefinitions).sort()
    const presenterTasks = [...instructorPresenterTaskNames].sort()

    assert.deepEqual(presenterTasks, registeredTasks)
})

test("builds RT-contrast presenter data and parses numeric-string error fields", () => {
    const presenter = buildInstructorPresenterData("flanker", [
        { medCongruent: 300, medIncongruent: 355, flankerEffect: 55, errCongruent: "2.5", errIncongruent: "6.0" },
        { medCongruent: 320, medIncongruent: 380, flankerEffect: 60, errCongruent: "3.5", errIncongruent: "7.0" }
    ])

    assert.ok(presenter)
    assert.equal(presenter.hero.label, "Flanker Effect (ms)")
    assert.equal(round(presenter.hero.metric!.mean), 57.5)
    assert.equal(presenter.plot?.series.length, 2)
    assert.equal(round(presenter.plot!.series[0].metric!.mean), 310)
    assert.equal(round(presenter.cards[2].metric!.mean), 3)
    assert.equal(round(presenter.cards[3].metric!.mean), 6.5)
})

test("uses the existing distribution semantics for derived hero metrics", () => {
    const presenter = buildInstructorPresenterData("visual_search_2afc", [
        { featureSlope: 2, conjunctionSlope: 9, medFeatureRt: 410, medConjunctionRt: 590, errFeature: "4.0", errConjunction: "8.0" },
        { featureSlope: 3, conjunctionSlope: 11, medFeatureRt: 420, medConjunctionRt: 610, errFeature: "5.0", errConjunction: "10.0" }
    ])

    assert.ok(presenter)
    assert.equal(round(presenter.hero.metric!.mean), 7.5)
    assert.equal(presenter.hero.value.unitLabel, "ms/item")
    assert.equal(round(presenter.cards[0].metric!.mean), 2.5)
    assert.equal(round(presenter.cards[1].metric!.mean), 10)
})

test("builds ordered-series presenter data for workload tasks", () => {
    const presenter = buildInstructorPresenterData("change_detection", [
        { k2: 1.8, k4: 2.4, k6: 2.9, acc2: 92, acc4: 78, acc6: 68, medRt: 620, overallCapacityK: 2.65 },
        { k2: 2.0, k4: 2.6, k6: 3.1, acc2: 94, acc4: 80, acc6: 70, medRt: 640, overallCapacityK: 2.85 }
    ])

    assert.ok(presenter)
    assert.equal(round(presenter.hero.metric!.mean), 2.75)
    assert.equal(presenter.plot?.connection, "ordered")
    assert.equal(round(presenter.plot!.series[2].metric!.mean), 3)
    assert.equal(round(presenter.cards[0].metric!.mean), 93)
})

test("builds sensitivity-profile presenters with discrete percent plot series", () => {
    const presenter = buildInstructorPresenterData("signal_detection", [
        { hitRate: 82, falseAlarmRate: 18, dPrime: 1.9, criterionC: 0.1, medRt: 540 },
        { hitRate: 78, falseAlarmRate: 22, dPrime: 1.6, criterionC: -0.1, medRt: 560 }
    ])

    assert.ok(presenter)
    assert.equal(round(presenter.hero.metric!.mean), 1.75)
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(round(presenter.plot!.series[0].metric!.mean), 80)
    assert.equal(round(presenter.cards[0].metric!.mean), 0)
})

// card sorting 2.0 summaries of three scripted responders
// (tests/cardSorting.test.ts): hypothesis tester, perseverator (always
// colour), non-responder. Errors per category exist for completed categories only.
const CARD_SORTING_TESTER = {
    categoriesCompleted: 6, totalErrors: 7, perseverativeErrors: 5, nonPerseverativeErrors: 2, trialsAdministered: 43, trialsToFirstCategory: 6, failuresToMaintainSet: 0,
    errorsCategory1: 0, errorsCategory2: 1, errorsCategory3: 2, errorsCategory4: 1, errorsCategory5: 1, errorsCategory6: 2, timeouts: 0, timeoutRate: 0
}
const CARD_SORTING_PERSEVERATOR = {
    categoriesCompleted: 1, totalErrors: 58, perseverativeErrors: 58, nonPerseverativeErrors: 0, trialsAdministered: 64, trialsToFirstCategory: 6, failuresToMaintainSet: 0,
    errorsCategory1: 0, errorsCategory2: null, errorsCategory3: null, errorsCategory4: null, errorsCategory5: null, errorsCategory6: null, timeouts: 0, timeoutRate: 0
}
const CARD_SORTING_NON_RESPONDER = {
    categoriesCompleted: 0, totalErrors: null, perseverativeErrors: null, nonPerseverativeErrors: null, trialsAdministered: 64, trialsToFirstCategory: null, failuresToMaintainSet: null,
    errorsCategory1: null, errorsCategory2: null, errorsCategory3: null, errorsCategory4: null, errorsCategory5: null, errorsCategory6: null, timeouts: 64, timeoutRate: 100
}

test("card sorting: total errors as the hero, errors per completed category as the plot", () => {
    const presenter = buildInstructorPresenterData("card_sorting", [CARD_SORTING_TESTER, CARD_SORTING_PERSEVERATOR, CARD_SORTING_NON_RESPONDER])

    assert.ok(presenter)
    assert.equal(presenter.hero.label, "Total Errors")
    // the non-responder has no error count and stays out of the mean
    assert.equal(presenter.hero.metric!.count, 2)
    assert.equal(round(presenter.hero.metric!.mean), 32.5)
    assert.equal(presenter.hero.value.decimals, 1)

    assert.equal(presenter.plot?.connection, "ordered")
    assert.equal(presenter.plot?.domain, "zero")
    // whole-number axis ticks, one decimal for the means
    assert.equal(presenter.plot?.value.decimals, undefined)
    assert.deepEqual(presenter.plot!.series.map((item) => item.labelKey?.split(".").pop()), [
        "cardSortCategory1", "cardSortCategory2", "cardSortCategory3", "cardSortCategory4", "cardSortCategory5", "cardSortCategory6"
    ])
    assert.equal(presenter.plot!.series[0].metric!.count, 2)
    assert.equal(presenter.plot!.series[0].metric!.mean, 0)
    // only the tester completed category 2: the perseverator's 58 errors are
    // no category value (no survivorship artefact), n = 1
    assert.equal(presenter.plot!.series[1].metric!.count, 1)
    assert.equal(presenter.plot!.series[1].metric!.mean, 1)
    assert.equal(presenter.plot!.series[2].metric!.mean, 2)
    // no paired contrast for a count plot with six series
    assert.equal(buildPairedContrast("card_sorting", [CARD_SORTING_TESTER, CARD_SORTING_PERSEVERATOR]), null)

    assert.deepEqual(presenter.cards.map((item) => item.id), ["perseverativeErrors", "categoriesCompleted", "trialsToFirstCategory", "failuresToMaintainSet"])
    assert.equal(round(presenter.cards[0].metric!.mean), 31.5)
    assert.equal(presenter.cards[0].metric!.count, 2)
    assert.equal(round(presenter.cards[1].metric!.mean), 2.33)
    assert.equal(presenter.cards[1].metric!.count, 3)
    assert.equal(presenter.cards[2].metric!.mean, 6)
    assert.equal(presenter.cards[3].metric!.mean, 0)
})

test("card sorting: a summary of version 1.0 still yields a presenter", () => {
    const v1 = { categoriesCompleted: 3, totalErrors: 8, perseverativeErrors: 5, medianRt: 720, setShiftCost: 110 }
    const presenter = buildInstructorPresenterData("card_sorting", [v1])

    assert.ok(presenter)
    assert.equal(presenter.hero.metric!.mean, 8)
    assert.ok(presenter.plot!.series.every((item) => item.metric === null))
    assert.equal(presenter.cards[0].metric!.mean, 5)

    const mixed = buildInstructorPresenterData("card_sorting", [v1, CARD_SORTING_TESTER])
    assert.equal(mixed!.hero.metric!.count, 2)
})

test("collapses confidence intervals to the point estimate for single-participant input", () => {
    const presenter = buildInstructorPresenterData("digit_span", [
        { forwardSpan: 6, backwardSpan: 4, combinedSpan: 5, accForward: 90, accBackward: 75 }
    ])

    assert.ok(presenter)
    assert.equal(presenter.hero.metric!.mean, 5)
    assert.equal(presenter.hero.metric!.ciLow, 5)
    assert.equal(presenter.hero.metric!.ciHigh, 5)
    assert.equal(presenter.plot!.series[0].metric!.ciLow, 6)
    assert.equal(presenter.plot!.series[0].metric!.ciHigh, 6)
})

test("keeps partial presenter data instead of failing when some series are missing", () => {
    const presenter = buildInstructorPresenterData("posner_cueing", [
        { medValid: 300, medInvalid: 360, cueingEffect: 60 },
        { medValid: 320, medNeutral: 335 },
        { medInvalid: 355, medNeutral: 325 }
    ])

    assert.ok(presenter)
    assert.equal(presenter.hero.metric!.count, 1)
    assert.equal(presenter.plot!.series[0].metric!.count, 2)
    assert.equal(presenter.plot!.series[1].metric!.count, 2)
    assert.equal(presenter.plot!.series[2].metric!.count, 2)
})

test("pools Posner letter match rows of both task versions on the shared RT fields", () => {
    // two rows of the classic task (2.0) and one of the cued task (1.0): same
    // RT fields and nameCost definition, but no per-type accuracies in 1.0
    const v2Rows = [
        { physicalRt: 500, nameRt: 580, nameCost: 80, differentRt: 620, accPhysical: 100, accName: 92, accDifferent: 96, suspectCount: 0, timeoutRate: 0 },
        { physicalRt: 540, nameRt: 620, nameCost: 80, differentRt: 650, accPhysical: 92, accName: 83, accDifferent: 88, suspectCount: 1, timeoutRate: 2 }
    ]
    const v1Row = { physicalRt: 510, nameRt: 620, nameCost: 110, physicalAcc: 100, nameAcc: 75, suspectWarning: false, timeoutWarning: false }
    const presenter = buildInstructorPresenterData("posner_letter_match", [...v2Rows, v1Row])

    assert.ok(presenter)
    assert.equal(presenter.hero.label, "Name Cost (ms)")
    assert.equal(presenter.hero.metric!.mean, 90)
    assert.equal(presenter.hero.metric!.count, 3)
    assert.deepEqual(presenter.plot!.series.map((item) => item.label), ["Physical Identity (AA)", "Name Identity (Aa)"])
    assert.equal(presenter.plot!.series[0].metric!.count, 3)
    assert.equal(presenter.plot!.series[1].metric!.count, 3)
    assert.deepEqual(presenter.cards.map((item) => item.id), ["different", "accPhysical", "accName", "accDifferent"])
    assert.ok(presenter.cards.every((item) => item.labelKey), "every Posner card has a localized label")
    assert.equal(presenter.cards[0].metric!.count, 2)
    assert.equal(presenter.cards[1].metric!.count, 2)
    assert.equal(presenter.cards[1].metric!.mean, 96)

    // the paired panel contrasts AA with Aa; a row without a name RT drops out
    const withEmptyNameCell = [...v2Rows, v1Row, { physicalRt: 520, nameRt: null, nameCost: null, differentRt: 600, accPhysical: 100, accName: 0, accDifferent: 100 }]
    const paired = buildPairedContrast("posner_letter_match", withEmptyNameCell)
    assert.ok(paired)
    assert.equal(paired.pairs.length, 3)
    assert.deepEqual(paired.pairs, [[500, 580], [540, 620], [510, 620]])
    assert.equal(paired.stats!.meanDiff, 90)
})

test("keeps the paired contrast of a two-series task unchanged (flanker)", () => {
    const contrast = buildPairedContrast("flanker", [
        { medCongruent: 300, medIncongruent: 350 },
        { medCongruent: 320, medIncongruent: 380 },
        { medCongruent: 310, medIncongruent: 380 }
    ])

    assert.ok(contrast)
    assert.equal(contrast.labelA, "Congruent")
    assert.equal(contrast.labelAKey, "pages.instructorSession.results.presenter.labels.congruent")
    assert.equal(contrast.labelB, "Incongruent")
    assert.equal(contrast.labelBKey, "pages.instructorSession.results.presenter.labels.incongruent")
    assert.deepEqual(contrast.pairs, [[300, 350], [320, 380], [310, 380]])
    assert.equal(contrast.stats!.n, 3)
    assert.equal(round(contrast.stats!.meanDiff), 60)
    assert.equal(round(contrast.stats!.sdDiff), 10)
    assert.equal(round(contrast.stats!.dz), 6)
})

// DATA-2 (v1.0 audit): the paired panel's numbers of a class above 200 come
// from every person; only the drawn lines are capped (an evenly spaced
// sample of the sorted pairs, not the first finishers)
test("the paired panel of a class of 450 uses every pair; only the drawn lines are capped", () => {
    // the first 200 with an effect of 10 to 14 ms, the other 250 with 100 to 104 ms
    const summaries = Array.from({ length: 450 }, (_, index) => {
        const congruent = 300 + (index % 7)
        const effect = index < 200 ? 10 + (index % 5) : 100 + (index % 5)
        return { medCongruent: congruent, medIncongruent: congruent + effect }
    })
    const differences = summaries.map((summary) => summary.medIncongruent - summary.medCongruent)
    const meanDiff = differences.reduce((sum, value) => sum + value, 0) / differences.length
    const firstMean = differences.slice(0, 200).reduce((sum, value) => sum + value, 0) / 200

    const contrast = buildPairedContrast("flanker", summaries)
    assert.ok(contrast && contrast.stats)
    assert.equal(contrast.stats.n, 450)
    assert.ok(Math.abs(contrast.stats.meanDiff - meanDiff) < 1e-9, `${contrast.stats.meanDiff} ${meanDiff}`)
    assert.ok(Math.abs(contrast.stats.meanDiff - firstMean) > 40)
    // the plot's bold line: the means over all 450
    assert.ok(contrast.means)
    assert.ok(Math.abs(contrast.means.a - summaries.reduce((sum, summary) => sum + summary.medCongruent, 0) / 450) < 1e-9)
    assert.ok(Math.abs(contrast.means.b - summaries.reduce((sum, summary) => sum + summary.medIncongruent, 0) / 450) < 1e-9)
    // the drawn lines: 200, from both parts of the class
    assert.equal(contrast.pairs.length, 200)
    assert.ok(contrast.pairs.some(([a, b]) => b - a >= 100))
    assert.ok(contrast.pairs.some(([a, b]) => b - a < 20))

    // at or below 200 every pair in its order of arrival
    const small = buildPairedContrast("flanker", summaries.slice(0, 5))
    assert.ok(small)
    assert.deepEqual(small.pairs, summaries.slice(0, 5).map((summary) => [summary.medCongruent, summary.medIncongruent]))
})

test("two paired measures of a class of 450 use every person (font size JOL)", () => {
    const summaries = Array.from({ length: 450 }, (_, index) => {
        const jolDiff = index < 200 ? 2 + (index % 3) : 20 + (index % 3)
        const recallDiff = index < 200 ? -1 - (index % 2) : 8 + (index % 2)
        return { jolQualifies: true, jolSmall: 40, jolLarge: 40 + jolDiff, jolDiff, recallSmallPct: 50, recallLargePct: 50 + recallDiff, recallDiff }
    })
    const contrast = buildPairedContrast("font_size_jol", summaries)
    assert.ok(contrast && contrast.measures)
    const meanOf = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    const [jol, recall] = contrast.measures
    assert.equal(jol.stats?.n, 450)
    assert.ok(Math.abs(jol.stats!.meanDiff - meanOf(summaries.map((summary) => summary.jolDiff))) < 1e-9)
    assert.equal(recall.stats?.n, 450)
    assert.ok(Math.abs(recall.stats!.meanDiff - meanOf(summaries.map((summary) => summary.recallDiff))) < 1e-9)
    // drawing only: the pairs and the dot plot's rows stay capped
    assert.equal(jol.pairs.length, 200)
    assert.equal(contrast.differences?.values.length, 200)
})

test("returns no paired contrast for a definition without a plot", () => {
    const summaries = [
        { medCongruent: 300, medIncongruent: 350 },
        { medCongruent: 320, medIncongruent: 380 },
        { medCongruent: 310, medIncongruent: 380 }
    ]

    assert.equal(buildPairedContrastForDefinition({ heroValue: { format: "ms" }, plot: null, cards: [] }, summaries), null)
    assert.equal(buildPairedContrastForDefinition(undefined, summaries), null)
})

function msItem(label: string, key: string) {
    return {
        id: key,
        label,
        value: { format: "ms" as const },
        getValue: (summary: Record<string, unknown>) => (typeof summary[key] === "number" ? summary[key] as number : null)
    }
}

// three location_probability summaries (section 10 of the task specification)
const LPL_SUMMARIES = [
    { rtRichTrain: 900, rtSparseTrain: 1000, effectTrain: 100, rtRichTest: 950, rtSparseTest: 1000, effectTest: 50, awarenessCorrect: 100, accuracy: 95 },
    { rtRichTrain: 1000, rtSparseTrain: 1150, effectTrain: 150, rtRichTest: 1050, rtSparseTest: 1150, effectTest: 100, awarenessCorrect: 0, accuracy: 97 },
    { rtRichTrain: 950, rtSparseTrain: 1000, effectTrain: 50, rtRichTest: 1000, rtSparseTest: 1150, effectTest: 150, awarenessCorrect: 0, accuracy: 92 }
]

test("pairs the series named in pairedSeries on a plot with more than two series", () => {
    // a stand-alone copy of the location_probability plot, so the option is
    // tested apart from the registered definition (checked below)
    const definition: PresenterTaskDefinition = {
        heroValue: { format: "ms", signed: true },
        plot: {
            connection: "discrete",
            domain: "tight",
            value: { format: "ms" },
            pairedSeries: [2, 3],
            series: [
                msItem("Frequent, part 1", "rtRichTrain"),
                msItem("Other, part 1", "rtSparseTrain"),
                msItem("Frequent, part 2", "rtRichTest"),
                msItem("Other, part 2", "rtSparseTest")
            ]
        },
        cards: []
    }
    const summaries = LPL_SUMMARIES

    const contrast = buildPairedContrastForDefinition(definition, summaries)
    assert.ok(contrast)
    assert.equal(contrast.labelA, "Frequent, part 2")
    assert.equal(contrast.labelB, "Other, part 2")
    assert.equal(contrast.stats!.n, 3)
    assert.equal(round(contrast.stats!.meanDiff), 100)
    assert.equal(round(contrast.stats!.sdDiff), 50)
    assert.equal(round(contrast.stats!.dz), 2)
    // every paired difference is the row's own part-2 effect
    contrast.pairs.forEach(([a, b], index) => assert.equal(b - a, summaries[index].effectTest))

    // pairedDifference turns the difference around; labels and pairs keep the order of the plot
    const turned = buildPairedContrastForDefinition({ ...definition, plot: { ...definition.plot!, pairedDifference: "firstMinusSecond" } }, summaries)
    assert.ok(turned)
    assert.equal(turned.labelA, "Frequent, part 2")
    assert.equal(turned.labelB, "Other, part 2")
    assert.deepEqual(turned.pairs, contrast.pairs)
    assert.equal(turned.differenceOrder, "aMinusB")
    assert.equal(round(turned.stats!.meanDiff), -100)
    assert.equal(round(turned.stats!.dz), -2)
    assert.equal(round(turned.stats!.ciLow), -round(contrast.stats!.ciHigh))
    assert.equal(contrast.differenceOrder, undefined)

    // without pairedSeries, more than two series still have no canonical pair
    const plot = definition.plot!
    assert.equal(buildPairedContrastForDefinition({ ...definition, plot: { ...plot, pairedSeries: undefined } }, summaries), null)
    // an index outside the series list, or a non-ms plot, gives no panel
    assert.equal(buildPairedContrastForDefinition({ ...definition, plot: { ...plot, pairedSeries: [3, 4] } }, summaries), null)
    assert.equal(buildPairedContrastForDefinition({ ...definition, plot: { ...plot, value: { format: "percent" } } }, summaries), null)
})

test("builds the location_probability presenter: part-1 hero, four-point plot, part-2 paired panel", () => {
    const presenter = buildInstructorPresenterData("location_probability", LPL_SUMMARIES)

    assert.ok(presenter)
    assert.equal(presenter.hero.label, "Frequent-Quarter Advantage, Part 1 (ms)")
    assert.equal(round(presenter.hero.metric!.mean), 100)
    assert.deepEqual(presenter.plot!.series.map((item) => item.label), ["Frequent, part 1", "Other, part 1", "Frequent, part 2", "Other, part 2"])
    assert.deepEqual(presenter.plot!.series.map((item) => round(item.metric!.mean)), [950, 1050, 1000, 1100])
    assert.equal(presenter.cards.length, 7)
    assert.equal(presenter.cards[0].label, "Advantage, part 2 (all quarters equal)")
    assert.equal(round(presenter.cards[0].metric!.mean), 100)
    const awareness = presenter.cards.find((item) => item.id === "awareness")
    assert.ok(awareness)
    assert.equal(round(awareness.metric!.mean), 33.33)
    // Wilson interval for 1 of 3, not the t-interval's -110 to 177 %
    assert.equal(round(awareness.metric!.ciLow), 6.15)
    assert.equal(round(awareness.metric!.ciHigh), 79.23)

    const contrast = buildPairedContrast("location_probability", LPL_SUMMARIES)
    assert.ok(contrast)
    assert.equal(contrast.labelA, "Frequent, part 2")
    assert.equal(contrast.labelAKey, "pages.instructorSession.results.presenter.labels.lplFrequentPart2")
    assert.equal(contrast.labelB, "Other, part 2")
    assert.equal(contrast.labelBKey, "pages.instructorSession.results.presenter.labels.lplOtherPart2")
    assert.equal(contrast.stats!.n, 3)
    assert.equal(round(contrast.stats!.meanDiff), 100)
    assert.equal(round(contrast.stats!.sdDiff), 50)
    assert.equal(round(contrast.stats!.dz), 2)
})

test("the awareness card's interval stays within 0-100 % (Wilson), other cards keep the t-interval", () => {
    const rows = (correct: number, total: number) => Array.from({ length: total }, (_, index) => ({
        awarenessCorrect: index < correct ? 100 : 0,
        accuracy: index < correct ? 99 : 100
    }))
    const awarenessOf = (summaries: Array<Record<string, unknown>>) =>
        buildInstructorPresenterData("location_probability", summaries)!.cards.find((item) => item.id === "awareness")!.metric!

    const twoOfTen = awarenessOf(rows(2, 10))
    assert.equal(twoOfTen.mean, 20)
    assert.equal(twoOfTen.count, 10)
    assert.equal(round(twoOfTen.ciLow), 5.67)
    assert.equal(round(twoOfTen.ciHigh), 50.98)

    const nineteenOfTwenty = awarenessOf(rows(19, 20))
    assert.equal(round(nineteenOfTwenty.ciLow), 76.39)
    assert.equal(round(nineteenOfTwenty.ciHigh), 99.11)

    for (const [correct, total] of [[0, 5], [5, 5], [1, 2]]) {
        const metric = awarenessOf(rows(correct, total))
        assert.ok(metric.ciLow >= 0 && metric.ciHigh <= 100, `${correct} of ${total}: ${metric.ciLow} to ${metric.ciHigh}`)
        assert.ok(metric.ciLow <= metric.mean && metric.mean <= metric.ciHigh)
    }

    // one student keeps the point interval of every other card
    const single = awarenessOf(rows(1, 1))
    assert.deepEqual(single, { mean: 100, ciLow: 100, ciHigh: 100, count: 1 })

    // the accuracy card is not a 0/100 share and keeps its t-interval, cut at
    // 100 % like every unsigned percentage (mean 99.8, t margin 0.30)
    const accuracy = buildInstructorPresenterData("location_probability", rows(2, 10))!.cards.find((item) => item.id === "accuracy")!.metric!
    assert.equal(round(accuracy.mean - accuracy.ciLow), 0.3)
    assert.equal(accuracy.ciHigh, 100)
    assert.ok(accuracy.ciHigh > accuracy.mean)
})

test("accuracy cards keep their interval within 0-100 %, signed percentages do not", () => {
    // live session CXFURU: accName 100, 100, 0 gave "95% CI -76.8 to 210.1 %"
    const rows = [
        { physicalRt: 500, nameRt: 580, nameCost: 80, differentRt: 620, accPhysical: 100, accName: 100, accDifferent: 96 },
        { physicalRt: 540, nameRt: 620, nameCost: 80, differentRt: 650, accPhysical: 92, accName: 100, accDifferent: 88 },
        { physicalRt: 520, nameRt: null, nameCost: null, differentRt: 600, accPhysical: 100, accName: 0, accDifferent: 100 }
    ]
    const presenter = buildInstructorPresenterData("posner_letter_match", rows)
    assert.ok(presenter)
    const accName = presenter.cards.find((item) => item.id === "accName")
    assert.ok(accName?.metric)
    assert.equal(round(accName.metric.mean), 66.67)
    assert.equal(accName.metric.ciLow, 0)
    assert.equal(accName.metric.ciHigh, 100)
    for (const card of presenter.cards) {
        if (card.value.format !== "percent" || !card.metric) continue
        assert.ok(card.metric.ciLow >= 0 && card.metric.ciHigh <= 100, card.id)
    }
})

// every label the presenters name has a text in both catalogs; a missing one
// shows up on the dashboard as the raw key. v0.17.0: instructorPresenter.ts
// and every task presenter module (src/lib/tasks/<camel>Presenter.ts, the
// Batch 3 tasks); a module without label keys, or no such module yet, passes
test("every presenter label key exists in both message catalogs", () => {
    const directory = path.resolve(process.cwd(), "src/lib/tasks")
    const files = fs.readdirSync(directory).filter((name) => /Presenter\.ts$/.test(name)).sort()
    assert.ok(files.includes("instructorPresenter.ts"), files.join(", "))
    const keys = files.flatMap((name) => [...fs.readFileSync(path.join(directory, name), "utf8").matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => ({ file: name, key: match[1] })))
    assert.ok(keys.filter((item) => item.file === "instructorPresenter.ts").length > 50, `found ${keys.length} label keys`)
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale)
        const labels = messages.pages.instructorSession.results.presenter.labels
        for (const { file, key } of keys) {
            assert.equal(typeof labels[key], "string", `${locale}: ${key} (${file})`)
        }
    }
})

// v0.31.5 (a lecturer's wish): the slopes in ms/item are easier to explain with the response time over the number of
// items. Every value was in the summary already (featureRt8 to conjunctionRt32).
test("visual search: the figure is the response time over the items on the screen, one line per search type; the paired panel keeps the two medians", () => {
    const LABELS = "pages.instructorSession.results.presenter.labels"
    const person = (shift: number, spread: number) => ({
        featureSlope: 2 + spread, conjunctionSlope: 20 + 2 * spread, medFeatureRt: 500 + shift, medConjunctionRt: 800 + shift + 15 * spread, errFeature: "2.0", errConjunction: "5.0",
        featureRt8: 480 + shift, featureRt16: 495 + shift, featureRt24: 510 + shift, featureRt32: 525 + shift as number | null,
        conjunctionRt8: 560 + shift, conjunctionRt16: 720 + shift, conjunctionRt24: 880 + shift, conjunctionRt32: 1040 + shift
    })
    const summaries = [person(0, 0), person(20, 1), person(40, 2), { ...person(60, 3), featureRt32: null }]
    const presenter = buildInstructorPresenterData("visual_search_2afc", summaries)
    assert.ok(presenter?.plot)
    const plot = presenter.plot
    assert.equal(plot.connection, "ordered")
    assert.equal(plot.overlay, true)
    assert.deepEqual(plot.series.map((item) => item.id), ["feature8", "feature16", "feature24", "feature32", "conjunction8", "conjunction16", "conjunction24", "conjunction32"])
    assert.deepEqual(plot.groups?.map((group) => [group.id, group.labelKey, group.seriesIds.length]), [["feature", `${LABELS}.featureSearch`, 4], ["conjunction", `${LABELS}.conjunctionSearch`, 4]])
    // the platform's default styles: the two lines differ by dash, shape and fill, not by colour alone
    assert.deepEqual(plot.groups?.map((group) => [group.lineStyle, group.marker?.shape, group.marker?.fill]), [["solid", "circle", "filled"], ["dashed", "square", "open"]])
    assert.deepEqual(plot.categories?.map((category) => category.label), ["8", "16", "24", "32"])
    assert.equal(plot.xAxisLabelKey, `${LABELS}.vsItemsAxis`)
    assert.equal(plot.titleKey, `${LABELS}.vsMainTitle`)
    // class means of the personal medians per number of items
    assert.deepEqual(plot.series.map((item) => round(item.metric!.mean)), [510, 525, 540, 545, 590, 750, 910, 1070])
    // a person without a value at one number of items is left out of that point only
    assert.deepEqual(plot.series.map((item) => item.metric!.count), [4, 4, 4, 3, 4, 4, 4, 4])
    assert.deepEqual(validatePlotOptions(getPresenterDefinition("visual_search_2afc")!.plot!), [])
    // the headline and the cards are as before
    assert.equal(round(presenter.hero.metric!.mean), 19.5)
    assert.deepEqual(presenter.cards.map((card) => card.id), ["featureSlope", "conjunctionSlope", "errFeature", "errConjunction"])
    // the paired panel: conjunction minus feature from the two medians over all set sizes, as before
    const paired = buildPairedContrast("visual_search_2afc", summaries)
    assert.ok(paired)
    assert.equal(paired.labelAKey, `${LABELS}.featureSearch`)
    assert.equal(paired.labelBKey, `${LABELS}.conjunctionSearch`)
    assert.equal(paired.stats?.n, 4)
    assert.equal(round(paired.stats!.meanDiff), 322.5)
    // a publication keeps the eight class means and no single person
    const published = publishablePresenter(buildInstructorPresenterData("visual_search_2afc", [...summaries, person(80, 4), person(100, 5)]))
    assert.equal(published?.plot?.series.filter((item) => item.metric).length, 8)
    assert.equal(published?.plot?.individuals, undefined)
    // every label exists in every language of the site
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale) as { pages: { instructorSession: { results: { presenter: { labels: Record<string, string> } } } } }
        const labels = messages.pages.instructorSession.results.presenter.labels
        for (const key of ["vsFeature8", "vsFeature16", "vsFeature24", "vsFeature32", "vsConjunction8", "vsConjunction16", "vsConjunction24", "vsConjunction32", "vsItemsAxis", "vsMainTitle"]) {
            assert.ok(typeof labels[key] === "string" && labels[key].length > 0, `${locale} ${key}`)
        }
    }
})

test("the paired panel takes two named measures outside the figure before the figure's own pair (pairedItems)", () => {
    const definition = getPresenterDefinition("visual_search_2afc")!
    assert.equal(definition.plot?.pairedItems?.length, 2)
    assert.deepEqual(definition.plot?.pairedItems?.map((item) => item.id), ["feature", "conjunction"])
    // without them a figure of eight series has no pair
    const without: PresenterTaskDefinition = { ...definition, plot: { ...definition.plot!, pairedItems: undefined } }
    const people = [1, 2, 3, 4].map((step) => ({ medFeatureRt: 500 + 10 * step, medConjunctionRt: 800 + 25 * step }))
    assert.equal(buildPairedContrastForDefinition(without, people), null)
    assert.equal(buildPairedContrastForDefinition(definition, people)?.stats?.n, 4)
})
