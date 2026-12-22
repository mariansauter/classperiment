import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import { createTranslator, NextIntlClientProvider } from "next-intl"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import {
    axisTitleReferenceClearance,
    buildInstructorPresenterData,
    buildPresenterPlotAxis,
    fittedLineSlopeSpec,
    formatPresenterHistogramBin,
    formatPresenterHistogramValue,
    formatPresenterNumber,
    getPresenterDefinition,
    joinPresenterUnit,
    leastSquaresLine,
    localisePresenterNumberText,
    localisePresenterParam,
    PRESENTER_MINUS,
    PRESENTER_NBSP,
    presenterFittedLineLayout,
    presenterNumberLocale,
    presenterSeriesNumber,
    presenterTickLabels,
    presenterUnitSuffix,
    stripPresenterIndividuals,
    validatePlotOptions,
    type InstructorPresenterPlot,
    type InstructorPresenterSnapshot,
    type PresenterFittedLine,
    type PresenterValueSpec
} from "../src/lib/tasks/instructorPresenter"
import { countValue, msValue, numberValue, percentValue } from "../src/lib/tasks/presenterKit"
// compiled with the tests for the rendered figure below (ConditionsPlot's own imports)
import "../src/lib/presenterPlotCounts"
import "../src/lib/presenterOverlay"
import "../src/lib/projectorLayout"
import "../src/lib/utils"

// v0.21.0 (platform round, module C): one number formatter for every number
// a lecturer or a class sees (the page's notation, a real minus sign, a
// no-break space before the unit), the fitted class line and the axis
// title above a reference line at the top of the axis.

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const PRESENTER = "pages.instructorSession.results.presenter"
const MINUS = "−"
const NB = " "
// the word joiner after each hyphen of the German "95-%-KI": the term never breaks apart
const WJ = "\u2060"
const KI = `95-${WJ}%-${WJ}KI`
const presenterDir = path.resolve(process.cwd(), "src/components/presenter")
const presenterSources = fs.readdirSync(presenterDir).filter((file) => file.endsWith(".tsx")).map((file) => ({ file, text: fs.readFileSync(path.join(presenterDir, file), "utf8") }))

// --- 1. the formatter ---------------------------------------------------------------

test("the formatter: the page's notation, the spec's decimals, a real minus sign and the explicit plus of a signed value", () => {
    assert.equal(PRESENTER_MINUS, MINUS)
    assert.equal(PRESENTER_NBSP, NB)
    assert.equal(presenterNumberLocale("de"), "de-DE")
    assert.equal(presenterNumberLocale("de-AT"), "de-DE")
    assert.equal(presenterNumberLocale("en"), "en-GB")
    assert.equal(presenterNumberLocale(undefined), "en-GB")
    // decimals by magnitude (ms, plain numbers), by the spec, percent
    assert.equal(formatPresenterNumber(384.4, msValue(), "de"), "384")
    assert.equal(formatPresenterNumber(22.5, msValue(), "de"), "22,5")
    assert.equal(formatPresenterNumber(22.5, msValue(), "en"), "22.5")
    assert.equal(formatPresenterNumber(2.631, numberValue(), "de"), "2,63")
    assert.equal(formatPresenterNumber(30, numberValue({ decimals: 1 }), "de"), "30,0")
    assert.equal(formatPresenterNumber(12.5, percentValue(), "de"), "12,5")
    assert.equal(formatPresenterNumber(12, percentValue(), "de"), "12")
    // negative: the real minus sign in both languages, never the hyphen
    assert.equal(formatPresenterNumber(-16.2, percentValue({ decimals: 0 }), "de"), `${MINUS}16`)
    assert.equal(formatPresenterNumber(-1.25, numberValue({ decimals: 1 }), "en"), `${MINUS}1.3`)
    assert.equal(formatPresenterNumber(-1.25, numberValue({ decimals: 1 })), `${MINUS}1.3`)
    assert.ok(!formatPresenterNumber(-3, countValue()).includes("-"))
    assert.equal(formatPresenterNumber(-3, countValue()), `${MINUS}3`)
    // signed: an explicit plus, no sign at zero as shown
    const signed1 = numberValue({ signed: true, decimals: 1 })
    assert.equal(formatPresenterNumber(8.1, signed1, "de"), "+8,1")
    assert.equal(formatPresenterNumber(-8.1, signed1, "de"), `${MINUS}8,1`)
    assert.equal(formatPresenterNumber(0.04, signed1, "de"), "0,0")
    assert.equal(formatPresenterNumber(-0.04, signed1, "en"), "0.0")
    assert.equal(formatPresenterNumber(1, numberValue({ signed: true, decimals: 2 }), "en"), "+1.00")
    assert.equal(formatPresenterNumber(-1, numberValue({ signed: true, decimals: 2 }), "de"), `${MINUS}1,00`)
    // grouping only where the spec asks: German "29.998,4", English unchanged
    const studyMs = msValue({ decimals: 1, grouping: true })
    assert.equal(formatPresenterNumber(29998.4, studyMs, "de"), "29.998,4")
    assert.equal(formatPresenterNumber(29998.4, studyMs, "en"), "29,998.4")
    assert.equal(formatPresenterNumber(-29998.4, studyMs, "de"), `${MINUS}29.998,4`)
    assert.equal(formatPresenterNumber(1234.5, msValue({ decimals: 1 }), "de"), "1234,5")
    // English output is the old one except for the minus sign
    for (const value of [0, 0.004, 3.14159, 12.25, 99.95, 123.5, 2500]) {
        for (const spec of [msValue(), numberValue(), percentValue(), numberValue({ decimals: 1, signed: true }), countValue({ decimals: 1 })] as PresenterValueSpec[]) {
            assert.ok(!/[,−]/.test(formatPresenterNumber(value, spec, "en")), `${value} ${JSON.stringify(spec)}`)
        }
    }
})

test("the unit: a no-break space between the number and its unit, a degree sign directly after the number; the interval sentence's unit suffix", () => {
    assert.equal(joinPresenterUnit(formatPresenterNumber(8.1, numberValue({ signed: true, decimals: 1 }), "de"), "s"), `+8,1${NB}s`)
    assert.equal(joinPresenterUnit(formatPresenterNumber(-16, percentValue({ signed: true, decimals: 0 }), "de"), "Pkt."), `${MINUS}16${NB}Pkt.`)
    assert.equal(joinPresenterUnit("+23.4", "°"), "+23.4°")
    assert.equal(joinPresenterUnit("12", ""), "12")
    assert.equal(joinPresenterUnit("12", null), "12")
    // a unit that is a word or has a slash: a normal space, so a large hero number can wrap before it on a phone
    assert.equal(joinPresenterUnit(`${MINUS}5,6`, "ms/Schritt"), `${MINUS}5,6 ms/Schritt`)
    assert.equal(joinPresenterUnit("+12,3", "Prozentpunkte"), "+12,3 Prozentpunkte")
    assert.equal(joinPresenterUnit("12", "% der Linienlänge"), `12${NB}% der Linienlänge`)
    assert.equal(joinPresenterUnit("16", "pts"), `16${NB}pts`)
    assert.equal(presenterUnitSuffix("ms/step"), " ms/step")
    assert.equal(presenterUnitSuffix("ms"), `${NB}ms`)
    assert.equal(presenterUnitSuffix("°"), "°")
    assert.equal(presenterUnitSuffix(""), "")
    assert.equal(presenterUnitSuffix(undefined), "")
})

test("German tick labels of a fixed 0-30 s axis read 30,0 / 22,5 / 15,0 / 7,5 / 0,0; signed ticks of the search index carry a real minus sign", () => {
    const seconds = numberValue({ decimals: 1, unitLabel: "s" })
    const axis = buildPresenterPlotAxis(0, 30, "fixed", seconds, { min: 0, max: 30 })
    assert.deepEqual(presenterTickLabels(axis.ticks, seconds, "de"), ["30,0", "22,5", "15,0", "7,5", "0,0"])
    assert.deepEqual(presenterTickLabels(axis.ticks, seconds, "en"), ["30.0", "22.5", "15.0", "7.5", "0.0"])
    const index = numberValue({ signed: true, decimals: 2 })
    const indexAxis = buildPresenterPlotAxis(-1, 1, "fixed", index, { min: -1, max: 1 })
    assert.deepEqual(presenterTickLabels(indexAxis.ticks, index, "de"), ["+1,00", "+0,50", "0,00", `${MINUS}0,50`, `${MINUS}1,00`])
    assert.deepEqual(presenterTickLabels(indexAxis.ticks, index, "en"), ["+1.00", "+0.50", "0.00", `${MINUS}0.50`, `${MINUS}1.00`])
})

test("numbers that other code formatted in English (a task's sentence parameters, the class card) are shown in the page's notation", () => {
    assert.equal(localisePresenterNumberText("4.2", "de"), "4,2")
    assert.equal(localisePresenterNumberText("-16", "de"), `${MINUS}16`)
    assert.equal(localisePresenterNumberText("-16", "en"), `${MINUS}16`)
    assert.equal(localisePresenterNumberText("+0.35", "de"), "+0,35")
    assert.equal(localisePresenterNumberText("4.2", "en"), "4.2")
    // other texts stay as they are: already German, grouped, words, ranges
    for (const text of [`${MINUS}0,12`, "1,234.5", "Gruppe A", "3–5", "", "1.2.3"]) assert.equal(localisePresenterNumberText(text, "de"), text)
    // counts stay numbers (the sentence's plural counts with them); decimals and signs become text
    assert.equal(localisePresenterParam(12, "de"), 12)
    assert.equal(localisePresenterParam(0, "de"), 0)
    assert.equal(localisePresenterParam(-12, "de"), `${MINUS}12`)
    assert.equal(localisePresenterParam(2.5, "de"), "2,5")
    assert.equal(localisePresenterParam(-0, "de"), 0)
    assert.equal(localisePresenterParam("3.5", "de"), "3,5")
    // a sentence with a plural still counts
    const translate = createTranslator({ locale: "de", messages: { a: "{count, plural, one {# Person} other {# Personen}}, Steigung {slope} ms" } as never }) as unknown as (key: string, values: Record<string, string | number>) => string
    assert.equal(translate("a", { count: localisePresenterParam(3, "de"), slope: localisePresenterParam("-4.2", "de") }), `3 Personen, Steigung ${MINUS}4,2 ms`)
})

test("the class card's histogram numbers: the magnitude rule in the page's notation with a real minus sign", () => {
    assert.equal(formatPresenterHistogramValue(123.4, "de"), "123")
    assert.equal(formatPresenterHistogramValue(12.34, "de"), "12,3")
    assert.equal(formatPresenterHistogramValue(-1.234, "de"), `${MINUS}1,23`)
    assert.equal(formatPresenterHistogramValue(-0.001, "de"), "0,00")
    assert.equal(formatPresenterHistogramValue(1.234, "en"), "1.23")
    assert.equal(formatPresenterHistogramBin({ start: -2.5, end: 2.5 }, "de"), `${MINUS}2,50 – 2,50`)
    assert.equal(formatPresenterHistogramBin({ start: 4, end: 4 }, "en"), "4.00")
})

// --- every presenter component renders its numbers through the formatter --------------

test("no presenter component formats a number for display on its own: no toFixed or toLocaleString, every formatter call passes the page's locale, no breakable space before a unit", () => {
    for (const { file, text } of presenterSources) {
        // Number(x.toFixed(n)) rounds a value (float noise), it shows nothing
        const displayToFixed = text.split(/\r?\n/).filter((line) => /\.toFixed\(/.test(line) && !/Number\([^()]*\.toFixed\(\d+\)\)/.test(line) && !/\.toFixed\(2\)\}fr/.test(line))
        assert.deepEqual(displayToFixed, [], `${file}: toFixed for display`)
        assert.ok(!/toLocaleString\(|new Intl\.NumberFormat/.test(text), `${file}: its own number format`)
        const calls = [...text.matchAll(/\b(formatMetricNumber|formatMetricValue|formatPresenterNumber|formatPresenterHistogramValue|formatPresenterHistogramBin|presenterTickLabels)\(([^\n]*)/g)]
            .filter((match) => !/^\s*(export )?function /.test(text.slice(text.lastIndexOf("\n", match.index) + 1, match.index + match[0].length)))
        for (const match of calls) {
            assert.ok(/locale/.test(match[2]), `${file}: ${match[0].slice(0, 120)}`)
        }
        assert.ok(!/` \$\{unit\}`/.test(text), `${file}: a plain space before a unit`)
        assert.ok(!/formatHistogramValue|formatHistogramBinLabel/.test(text), `${file}: the English-only histogram format`)
    }
    const plot = presenterSources.find((item) => item.file === "ConditionsPlot.tsx")!.text
    assert.match(plot, /presenterTickLabels\(ticks, plot\.value, locale\)/)
    assert.match(plot, /joinPresenterUnit\(formatMetricNumber\(value, spec, locale\), getMetricUnit\(spec, translate\)\)/)
    const annotations = presenterSources.find((item) => item.file === "AnnotationLines.tsx")!.text
    assert.match(annotations, /localisePresenterParam\(value, locale\)/)
})

test("the interval is written the same way in every presenter text: 95 % CI with a no-break space in English, 95-%-KI in German", () => {
    const strings = (messages: Messages, prefix: string): Array<[string, string]> => {
        const out: Array<[string, string]> = []
        const walk = (node: unknown, key: string) => {
            if (typeof node === "string") out.push([key, node])
            else if (node && typeof node === "object") for (const [child, value] of Object.entries(node)) walk(value, key ? `${key}.${child}` : child)
        }
        walk((messages as Record<string, unknown>).pages, prefix)
        return out
    }
    for (const [key, value] of strings(de, "pages")) assert.ok(!/95 ?%-/.test(value), `${key}: ${value}`)
    for (const [key, value] of strings(en, "pages")) assert.ok(!/95(%| %)/.test(value), `${key}: ${value}`)
    // the presenter's own short texts (cells, subgroup lines, the projector): no break after a hyphen of the term
    for (const [key, value] of strings(de, "pages").filter(([key]) => /^pages\.(instructorSession\.(results\.(presenter|posner|stats)|design)|result\.glossary)\./.test(key) && !/supplementaryDescriptions|methods/.test(key))) {
        assert.ok(!/95-%-K/.test(value), `${key}: ${value}`)
    }
    assert.equal(lookup(de, `${PRESENTER}.heroConfidence`), `${KI} {low} bis {high}{unitSuffix}`)
    assert.equal(lookup(en, `${PRESENTER}.heroConfidence`), `95${NB}% CI {low} to {high}{unitSuffix}`)
    assert.equal(lookup(de, `${PRESENTER}.plotTitle`), `Bedingungsmittel mit ${KI}`)
    assert.equal(lookup(en, `${PRESENTER}.plotTitle`), `Condition Means with 95${NB}% CI`)
    assert.equal(lookup(de, `${PRESENTER}.subgroups.share`), `{label}: {count} von {of} ({percent}${NB}%, ${KI} {low} bis {high}${NB}%)`)
    assert.equal(lookup(de, `${PRESENTER}.profileTable.value`), `{value}${NB}{unit}`)
    // the dashboard's interval line renders with the localised numbers
    const say = (messages: Messages, locale: string) => createTranslator({ locale, messages: messages as never }) as unknown as (key: string, values?: Record<string, string | number>) => string
    const ms = msValue({ signed: true, decimals: 1 })
    assert.equal(
        say(de, "de")(`${PRESENTER}.heroConfidence`, { low: formatPresenterNumber(-3.14, ms, "de"), high: formatPresenterNumber(8.06, ms, "de"), unitSuffix: presenterUnitSuffix("ms") }),
        `${KI} ${MINUS}3,1 bis +8,1${NB}ms`
    )
})

// --- 2. the fitted class line ----------------------------------------------------------

test("the least-squares line: exact values on small sets, null without two distinct x", () => {
    assert.deepEqual(leastSquaresLine([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]), { slope: 2, intercept: 1 })
    const rotation = leastSquaresLine([{ x: 0, y: 400 }, { x: 60, y: 560 }, { x: 120, y: 700 }, { x: 180, y: 880 }])!
    assert.ok(Math.abs(rotation.slope - (47400 / 18000)) < 1e-12)
    assert.ok(Math.abs(rotation.intercept - (635 - (90 * 47400 / 18000))) < 1e-9)
    const falling = leastSquaresLine([{ x: 1, y: 10 }, { x: 2, y: 6 }, { x: 3, y: 5 }, { x: 4, y: 1 }])!
    assert.ok(Math.abs(falling.slope - (-2.8)) < 1e-12)
    assert.ok(Math.abs(falling.intercept - 12.5) < 1e-12)
    assert.equal(leastSquaresLine([{ x: 1, y: 2 }]), null)
    assert.equal(leastSquaresLine([{ x: 1, y: 2 }, { x: 1, y: 5 }]), null)
    assert.deepEqual(leastSquaresLine([{ x: 0, y: 0 }, { x: Number.NaN, y: 3 }, { x: 2, y: 4 }]), { slope: 2, intercept: 0 })
})

test("series labels that are numbers: 0°, 16, 2.5 s; a condition's name is none", () => {
    assert.equal(presenterSeriesNumber("0°"), 0)
    assert.equal(presenterSeriesNumber("180°"), 180)
    assert.equal(presenterSeriesNumber("16"), 16)
    assert.equal(presenterSeriesNumber("2.5 s"), 2.5)
    assert.equal(presenterSeriesNumber(`${MINUS}2`), -2)
    for (const label of ["Length 3", "small (1–4)", "Feature Search", "3 items", ""]) assert.equal(presenterSeriesNumber(label), null, label)
})

function metric(mean: number) {
    return { mean, ciLow: mean - 10, ciHigh: mean + 10, count: 12 }
}
function seriesOf(labels: string[], means: Array<number | null>) {
    return labels.map((label, index) => ({ id: `s${index}`, label, metric: means[index] === null ? null : metric(means[index] as number), value: msValue() }))
}

test("where the fitted line goes: a numeric domain of at least three evenly spaced series and three class means; otherwise nothing", () => {
    const base = { connection: "ordered", domain: "tight", value: msValue() } as const
    const rotation = presenterFittedLineLayout({ ...base, series: seriesOf(["0°", "60°", "120°", "180°"], [400, 560, 700, 880]) } as InstructorPresenterPlot, { perLabel: "degree" })!
    assert.ok(rotation)
    assert.equal(rotation.count, 4)
    assert.deepEqual(rotation.segments, [{ fromIndex: 0, toIndex: 3, fromX: 0, toX: 180 }])
    assert.ok(Math.abs(rotation.line.slope - 2.6333333333333333) < 1e-12)
    // a missing mean: fitted through the others, drawn over the whole domain
    const gap = presenterFittedLineLayout({ ...base, series: seriesOf(["0°", "60°", "120°", "180°"], [400, null, 700, 880]) } as InstructorPresenterPlot, true)!
    assert.equal(gap.count, 3)
    assert.deepEqual(gap.segments, [{ fromIndex: 0, toIndex: 3, fromX: 0, toX: 180 }])
    // not without the option, in an overlay, with fewer than three series or means, names, uneven steps
    assert.equal(presenterFittedLineLayout({ ...base, series: seriesOf(["0°", "60°", "120°", "180°"], [400, 560, 700, 880]) } as InstructorPresenterPlot, undefined), null)
    assert.equal(presenterFittedLineLayout({ ...base, overlay: true, series: seriesOf(["0°", "60°", "120°", "180°"], [400, 560, 700, 880]) } as InstructorPresenterPlot, true), null)
    assert.equal(presenterFittedLineLayout({ ...base, series: seriesOf(["4", "8"], [500, 600]) } as InstructorPresenterPlot, true), null)
    assert.equal(presenterFittedLineLayout({ ...base, series: seriesOf(["0°", "60°", "120°", "180°"], [400, null, null, 880]) } as InstructorPresenterPlot, true), null)
    assert.equal(presenterFittedLineLayout({ ...base, series: seriesOf(["Feature", "Conjunction", "Both"], [500, 600, 700]) } as InstructorPresenterPlot, true), null)
    assert.equal(presenterFittedLineLayout({ ...base, series: seriesOf(["4", "8", "16"], [500, 600, 800]) } as InstructorPresenterPlot, true), null)
    assert.equal(presenterFittedLineLayout({ ...base, series: seriesOf(["16", "8", "4"], [500, 600, 800]) } as InstructorPresenterPlot, true), null)
})

// the option SNARC gets through the hand-over to module B (snarcPresenter.ts is not module C's file)
const SNARC_FITTED_LINE: PresenterFittedLine = { perLabel: "number step", perLabelKey: `${PRESENTER}.fittedUnits.numberStep`, decimals: 1 }

test("SNARC's figure qualifies: one fitted line through the eight digit means, a piece per digit group around the missing 5; its slope is the class's slope", () => {
    const definition = getPresenterDefinition("snarc")!
    // the class means of right minus left: a slope of -4 ms per step and a parity effect of 6 ms
    const digits = [1, 2, 3, 4, 6, 7, 8, 9]
    const plot = {
        connection: "ordered",
        domain: "tight",
        value: definition.plot!.value,
        series: definition.plot!.series.map((item, index) => ({ id: item.id, label: item.label, metric: metric((-4 * (digits[index] - 5)) + (digits[index] % 2 === 0 ? 3 : -3)), value: item.value })),
        groups: definition.plot!.groups
    } as InstructorPresenterPlot
    const layout = presenterFittedLineLayout(plot, SNARC_FITTED_LINE)!
    assert.ok(Math.abs(layout.line.slope - (-4)) < 1e-12)
    assert.deepEqual(layout.segments, [{ fromIndex: 0, toIndex: 3, fromX: 1, toX: 4 }, { fromIndex: 4, toIndex: 7, fromX: 6, toX: 9 }])
    assert.equal(formatPresenterNumber(layout.line.slope, fittedLineSlopeSpec(plot.value, SNARC_FITTED_LINE), "de"), `${MINUS}4,0`)
    assert.deepEqual(validatePlotOptions({ ...definition.plot!, fittedLine: SNARC_FITTED_LINE }), [])
})

test("mental rotation (letters and objects) carry the fitted line in their definition, never in the snapshot or the published one; the other slope tasks were left alone", () => {
    const summaries = [
        { accOverall: 95, medRt0: 600, medRt60: 760, medRt120: 900, medRt180: 1080, rotationSlopeMsPerDegree: 2.63, errAngle0: 0, errAngle60: 5, errAngle120: 10, errAngle180: 12.5, suspectWarning: false, timeoutWarning: false },
        { accOverall: 90, medRt0: 650, medRt60: 820, medRt120: 1000, medRt180: 1150, rotationSlopeMsPerDegree: 2.8, errAngle0: 0, errAngle60: 0, errAngle120: 5, errAngle180: 10, suspectWarning: false, timeoutWarning: false },
        { accOverall: 88, medRt0: 700, medRt60: 840, medRt120: 1010, medRt180: 1200, rotationSlopeMsPerDegree: 2.78, errAngle0: 5, errAngle60: 5, errAngle120: 10, errAngle180: 15, suspectWarning: false, timeoutWarning: false }
    ]
    for (const task of ["mental_rotation_letters", "mental_rotation_objects"]) {
        const data = buildInstructorPresenterData(task, summaries) as InstructorPresenterSnapshot
        const option = getPresenterDefinition(task)!.plot!.fittedLine
        assert.deepEqual(option, { perLabel: "degree", perLabelKey: `${PRESENTER}.fittedUnits.degree` }, task)
        assert.equal("fittedLine" in data.plot!, false, task)
        const layout = presenterFittedLineLayout(data.plot!, option)!
        assert.ok(layout, task)
        assert.equal(layout.count, 4)
        // the class means' line has the mean of the personal slopes (complete persons)
        const meanSlope = summaries.reduce((sum, row) => sum + leastSquaresLine([0, 60, 120, 180].map((x, index) => ({ x, y: [row.medRt0, row.medRt60, row.medRt120, row.medRt180][index] })))!.slope, 0) / summaries.length
        assert.ok(Math.abs(layout.line.slope - meanSlope) < 1e-9)
        const published = stripPresenterIndividuals(data)!
        assert.equal("fittedLine" in published.plot!, false, task)
        assert.equal(JSON.stringify(published).includes("fitted"), false, task)
        assert.deepEqual(validatePlotOptions(getPresenterDefinition(task)!.plot!), [])
    }
    // considered and left alone: their main figure is no numeric domain (feature vs. conjunction search)
    for (const task of ["visual_search_2afc", "popout_search", "location_probability"]) {
        assert.equal(getPresenterDefinition(task)!.plot!.fittedLine, undefined, task)
    }
    // SNARC carries its option since the integration (H3)
    assert.deepEqual(getPresenterDefinition("snarc")!.plot!.fittedLine, SNARC_FITTED_LINE)
    // the caption keys exist in both languages
    for (const messages of [en, de]) {
        for (const key of ["fittedLine", "fittedLineSlope", "fittedUnits.degree", "fittedUnits.numberStep"]) lookup(messages, `${PRESENTER}.${key}`)
    }
    const say = (messages: Messages, locale: string) => createTranslator({ locale, messages: messages as never }) as unknown as (key: string, values?: Record<string, string | number>) => string
    const slope = joinPresenterUnit(formatPresenterNumber(2.6333, fittedLineSlopeSpec(msValue(), { perLabel: "degree" }), "de"), "ms")
    assert.equal(say(de, "de")(`${PRESENTER}.fittedLine`, { slope, unit: lookup(de, `${PRESENTER}.fittedUnits.degree`) }), `Ausgleichsgerade: 2,63${NB}ms je Grad`)
    assert.equal(say(en, "en")(`${PRESENTER}.fittedLine`, { slope: `2.63${NB}ms`, unit: lookup(en, `${PRESENTER}.fittedUnits.degree`) }), `Fitted line: 2.63${NB}ms per degree`)
})

// ConditionsPlot.tsx compiled here (the test compiler of npm test has no JSX
// setting), its "@/" imports pointed at the modules this run compiled, and
// rendered with react-dom/server inside the app's message provider
interface CompiledModule {
    filename: string
    paths: string[]
    exports: unknown
    _compile(code: string, filename: string): void
}
type PlotComponent = (props: { plot: InstructorPresenterPlot; fittedLine?: PresenterFittedLine | null; fill?: boolean }) => React.ReactElement
let plotComponent: PlotComponent | null = null
function loadConditionsPlot(): PlotComponent {
    if (plotComponent) return plotComponent
    const source = fs.readFileSync(path.join(presenterDir, "ConditionsPlot.tsx"), "utf8")
    const libDir = path.dirname(path.dirname(require.resolve("../src/lib/tasks/instructorPresenter")))
    const output = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
    }).outputText.replace(/require\("@\/lib\/([^"]+)"\)/g, (_match, rest: string) => `require(${JSON.stringify(path.join(libDir, rest))})`)
    const filename = path.join(libDir, "ConditionsPlot.compiled.js")
    const loader = Module as unknown as { new (id: string, parent?: unknown): CompiledModule; _nodeModulePaths(directory: string): string[] }
    const compiled = new loader(filename, module)
    compiled.filename = filename
    compiled.paths = loader._nodeModulePaths(path.dirname(filename))
    compiled._compile(output, filename)
    plotComponent = (compiled.exports as { ConditionsPlot: PlotComponent }).ConditionsPlot
    return plotComponent
}
function renderPlot(locale: "en" | "de", plot: InstructorPresenterPlot, fittedLine?: PresenterFittedLine | null): string {
    const element = React.createElement(loadConditionsPlot(), { plot, fittedLine })
    return renderToStaticMarkup(React.createElement(NextIntlClientProvider, { locale, messages: (locale === "de" ? de : en) as never, timeZone: "Europe/Berlin", children: element }))
}

test("the rendered figure: the fitted line in the reference style, one piece, clipped to the plot area, with its caption in the page's notation; none without the option", () => {
    const summaries = [
        { accOverall: 95, medRt0: 600, medRt60: 760, medRt120: 900, medRt180: 1080, rotationSlopeMsPerDegree: 2.63, errAngle0: 0, errAngle60: 5, errAngle120: 10, errAngle180: 12.5, suspectWarning: false, timeoutWarning: false },
        { accOverall: 90, medRt0: 650, medRt60: 820, medRt120: 1000, medRt180: 1150, rotationSlopeMsPerDegree: 2.8, errAngle0: 0, errAngle60: 0, errAngle120: 5, errAngle180: 10, suspectWarning: false, timeoutWarning: false },
        { accOverall: 88, medRt0: 700, medRt60: 840, medRt120: 1010, medRt180: 1200, rotationSlopeMsPerDegree: 2.78, errAngle0: 5, errAngle60: 5, errAngle120: 10, errAngle180: 15, suspectWarning: false, timeoutWarning: false }
    ]
    const data = buildInstructorPresenterData("mental_rotation_letters", summaries) as InstructorPresenterSnapshot
    const option = getPresenterDefinition("mental_rotation_letters")!.plot!.fittedLine
    const layout = presenterFittedLineLayout(data.plot!, option)!
    const slopeEn = formatPresenterNumber(layout.line.slope, fittedLineSlopeSpec(data.plot!.value, option!), "en")
    const slopeDe = formatPresenterNumber(layout.line.slope, fittedLineSlopeSpec(data.plot!.value, option!), "de")
    assert.match(slopeEn, /^\d\.\d\d$/)
    assert.equal(slopeDe, slopeEn.replace(".", ","))
    const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/[ \t\r\n]+/g, " ")
    const enHtml = renderPlot("en", data.plot!, option)
    assert.match(enHtml, /data-plot-fitted-line="4"/)
    assert.equal((enHtml.match(/data-plot-fitted-segment=""/g) ?? []).length, 1)
    assert.match(enHtml, /stroke-dasharray="10 5 2 5"/)
    assert.match(enHtml, /vector-effect="non-scaling-stroke"/)
    assert.match(enHtml, /clip-path="url\(#plot-clip-[A-Za-z0-9_-]+\)"/)
    assert.ok(text(enHtml).includes(`Fitted line: ${slopeEn}${NB}ms per degree`), text(enHtml))
    const deHtml = renderPlot("de", data.plot!, option)
    assert.match(deHtml, /data-plot-fitted-line="4"/)
    assert.ok(text(deHtml).includes(`Ausgleichsgerade: ${slopeDe}${NB}ms je Grad`), text(deHtml))
    for (const html of [renderPlot("en", data.plot!), renderPlot("de", data.plot!, null)]) {
        assert.ok(!/data-plot-fitted/.test(html))
        assert.ok(!/Fitted line|Ausgleichsgerade/.test(html))
    }
    // a figure that does not qualify (condition names, not numbers) ignores the option
    const named = { ...data.plot!, series: data.plot!.series.map((item, index) => ({ ...item, label: ["Upright", "Tilted", "Sideways", "Upside down"][index] })) } as InstructorPresenterPlot
    assert.ok(!/data-plot-fitted/.test(renderPlot("en", named, true)))
})

// v0.26 (A11Y-10): a figure without an overlay is one image named by its title
// and every condition's mean and n, in the page's language and notation
test("the rendered figure: without an overlay the figure is an image whose name gives each condition's mean and n", () => {
    const summaries = [
        { accOverall: 95, medRt0: 600, medRt60: 760, medRt120: 900, medRt180: 1080, rotationSlopeMsPerDegree: 2.63, errAngle0: 0, errAngle60: 5, errAngle120: 10, errAngle180: 12.5, suspectWarning: false, timeoutWarning: false },
        { accOverall: 90, medRt0: 650, medRt60: 820, medRt120: 1000, medRt180: 1150, rotationSlopeMsPerDegree: 2.8, errAngle0: 0, errAngle60: 0, errAngle120: 5, errAngle180: 10, suspectWarning: false, timeoutWarning: false },
        { accOverall: 88, medRt0: 700, medRt60: 840, medRt120: 1010, medRt180: 1200, rotationSlopeMsPerDegree: 2.78, errAngle0: 5, errAngle60: 5, errAngle120: 10, errAngle180: 15, suspectWarning: false, timeoutWarning: false }
    ]
    const plot = (buildInstructorPresenterData("mental_rotation_letters", summaries) as InstructorPresenterSnapshot).plot!
    const unescape = (value: string) => value.replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    const svgName = (html: string) => {
        const svg = html.match(/<svg[^>]*data-plot-overlay|<svg viewBox="0 0 \d+ \d+"[^>]*>/)?.[0] ?? ""
        assert.match(svg, /role="img"/, svg)
        return unescape(svg.match(/aria-label="([^"]*)"/)?.[1] ?? "")
    }
    for (const [locale, messages] of [["en", en], ["de", de]] as const) {
        const name = svgName(renderPlot(locale, plot))
        const title = plot.title ? (plot.titleKey ? lookup(messages, plot.titleKey) : plot.title) : lookup(messages, `${PRESENTER}.plotTitle`)
        assert.ok(name.startsWith(`${title}: `), name)
        for (const item of plot.series) {
            const label = item.labelKey ? lookup(messages, item.labelKey) : item.label
            const mean = joinPresenterUnit(formatPresenterNumber(item.metric!.mean, plot.value, locale), "ms")
            assert.ok(name.includes(`${label} ${mean} (n = 3)`), `${locale}: ${name}`)
        }
    }
})

// --- 3. the axis title above a reference line at the top of the axis --------------------

test("a reference line at the top of the axis moves the plot area down until it clears the axis title; a line further down changes nothing", () => {
    // the dashboard's geometry: title baseline 20, tick font 12, plot top 24, a 2.1 px line
    const dashboard = { marginTop: 24, plotHeight: 264, axisTitleBaseline: 20, tickFont: 12, strokeWidth: 2.1 }
    // change blindness: the 30-s limit at the top of the fixed 0-30 s axis
    assert.equal(axisTitleReferenceClearance({ ...dashboard, referenceRatios: [1] }), 4)
    // after the shift the line's upper edge stays under the title's descenders
    const shifted = 24 + 4
    assert.ok(shifted - (2.1 / 2) >= 20 + (12 * 0.55) - 1e-9)
    // a reference in the middle (25 % of 0-100 %, the 50 % chance line) or at the bottom: nothing
    assert.equal(axisTitleReferenceClearance({ ...dashboard, referenceRatios: [0.25] }), 0)
    assert.equal(axisTitleReferenceClearance({ ...dashboard, referenceRatios: [0.5, 0] }), 0)
    assert.equal(axisTitleReferenceClearance({ ...dashboard, referenceRatios: [] }), 0)
    // just under the top: the shift shrinks with the line's height
    assert.equal(axisTitleReferenceClearance({ ...dashboard, referenceRatios: [0.995] }), Math.ceil((27.65 - (24 + (0.005 * 264))) / 0.995))
    // the projector's room-sized geometry already clears it (title at 1.1 em, plot top at 2 em)
    assert.equal(axisTitleReferenceClearance({ marginTop: 40, plotHeight: 400, axisTitleBaseline: 22, tickFont: 20, strokeWidth: 2.8, referenceRatios: [1] }), 0)
    // a line clamped above the axis counts as the top; non-finite ratios are ignored
    assert.equal(axisTitleReferenceClearance({ ...dashboard, referenceRatios: [1.4, Number.NaN] }), 4)
    // the plot area's floor (four tick heights): an area that would invert counts at its floor, so a
    // line in the middle needs nothing (v0.17.10's device columns at 1280 x 720) ...
    const inverted = { marginTop: 40, plotHeight: -40, minPlotHeight: 80, axisTitleBaseline: 22, tickFont: 20, strokeWidth: 2.8 }
    assert.equal(axisTitleReferenceClearance({ ...inverted, referenceRatios: [0.5] }), 0)
    // ... and a line at the top moves the floored area down as a whole, not by its ratio
    assert.equal(axisTitleReferenceClearance({ ...inverted, marginTop: 30, referenceRatios: [1] }), Math.ceil(22 + 11 + 1.4 - 30))
    assert.equal(axisTitleReferenceClearance({ ...inverted, marginTop: 20, referenceRatios: [0.9] }), Math.ceil(22 + 11 + 1.4 - 20 - (0.1 * 80)))
    // an area that reaches its floor on the way: the rest of the shift moves it whole
    const tall = { marginTop: 20, plotHeight: 90, minPlotHeight: 80, axisTitleBaseline: 22, tickFont: 20, strokeWidth: 2.8 }
    assert.equal(axisTitleReferenceClearance({ ...tall, marginTop: 10, referenceRatios: [0.9] }), Math.ceil(22 + 11 + 1.4 - 10 - (0.1 * 80)))
    assert.equal(axisTitleReferenceClearance({ ...tall, referenceRatios: [1] }), Math.ceil(22 + 11 + 1.4 - 20))
    const plot = presenterSources.find((item) => item.file === "ConditionsPlot.tsx")!.text
    assert.match(plot, /axisTitleReferenceClearance\(\{/)
})
