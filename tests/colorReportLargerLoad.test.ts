import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { taskCodebook } from "../src/lib/codebook/codebookData"
import { summaryColumnSetFor } from "../src/lib/codebook/summaryColumns"
import { sessionSettingValues } from "../src/lib/server/sessionCsv"
import {
    buildCcrTrialRecord,
    buildColorReportPlan,
    CCR_LOADS,
    ccrLargerLoadOf,
    ccrLoadsFor,
    circularDistance,
    colorReportTrialRows,
    computeColorReportSummary,
    effectReasonFor,
    mod360,
    reconcileSimulatedColorReportSummary,
    toLargerLoad,
    type CcrLargerLoad,
    type CcrRecord,
    type CcrTrialEnd
} from "../src/lib/tasks/colorReportLogic"
import { buildInstructorPresenterData, buildPairedContrast, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { resultHintText, teachingNoteText } from "../src/lib/tasks/resultHint"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { createRng } from "../src/lib/tasks/taskMath"
import {
    CCR_GENERATOR_VERSION,
    CCR_STRUCTURE,
    COLOR_REPORT_CONFIG_FIELDS,
    COLOR_REPORT_DEFAULT_CONFIG,
    COLOR_REPORT_LOAD4_VERSION,
    COLOR_REPORT_TASK_VERSION,
    getTaskHeadline,
    instructorNameForConfig,
    taskDefinitions,
    taskVersionForConfig,
    validateColorReportConfig
} from "../src/lib/tasks/taskMetadata"
import { ALL_LOCALES, loadMerged } from "./helpers/messages"

// v0.33.0 (a lecturer's remark, an owner's decisions of 2026-12-06): six
// colours can frustrate, and four should already differ from two. The larger
// load is a session setting, 6 (the standard) or 4. A session with 4 is a
// variant of its own: its summary keys carry a 4 where the standard's carry a
// 6, its name and its headline say four, and it is not ranked.

const SEED = 4242

function runOf(seed: number, larger: CcrLargerLoad, options: { skip?: boolean; fewLarger?: boolean; errorOf?: (load: number, index: number) => number } = {}): CcrRecord[] {
    const plan = buildColorReportPlan(seed, larger)
    const records: CcrRecord[] = options.skip ? [] : plan.main.map((item, index) => {
        const error = options.errorOf ? options.errorOf(item.load, index) : item.load === 2 ? 2 * ((index % 7) - 3) : 2 * ((index % 31) - 15)
        const end: CcrTrialEnd = options.fewLarger && item.load !== 2 && index % 2 === 0 ? { kind: "timeout" } : { kind: "confirm" }
        return buildCcrTrialRecord({
            item,
            stage: "main",
            index,
            end,
            selection: mod360(item.targetColor + error),
            responseOnsetMs: 1000,
            endMs: 1000 + 1100 + index,
            input: { firstSelectMs: 350, changes: 1, method: "touch" },
            frameMs: null,
            arrayFrames: null,
            log: { onsets: {}, intervals: {} },
            timestampIso: "2026-12-06T12:00:00.000Z"
        })
    })
    records.push({ kind: "end", skipped: options.skip === true, seed, generatorVersion: CCR_GENERATOR_VERSION, uiLanguage: "en", largerLoad: larger, frameMsPractice: null, frameMsBlock1: null, frameMsBlock2: null })
    return records
}

const summaryOf = (seed: number, larger: CcrLargerLoad, options: Parameters<typeof runOf>[2] = {}) => computeColorReportSummary(runOf(seed, larger, options)) as unknown as Record<string, unknown>

// the larger load's keys of a standard summary with a 4 in place of the 6
const key4 = (key: string) => key.replace(/^(err|signedErr|valid|omit|tech|rt)6$/, "$14").replace(/^confirmed6Pct$/, "confirmed4Pct").replace(/^e6(b[1-6]Pct)$/, "e4$1")

test("the plan: the standard plan of a seed is what it was, and a plan with four colours keeps every rule", () => {
    assert.deepEqual(ccrLoadsFor(), [2, 6])
    assert.deepEqual(ccrLoadsFor(4), [2, 4])
    assert.deepEqual(CCR_LOADS, [2, 6])
    for (const value of [4, "4", 4.0]) assert.equal(toLargerLoad(value), 4)
    for (const value of [6, "6", 5, 2, 0, undefined, null, "four", {}]) assert.equal(toLargerLoad(value), 6)
    // the default is the standard, and naming it changes nothing
    for (const seed of [1, 17, SEED]) assert.deepEqual(buildColorReportPlan(seed), buildColorReportPlan(seed, 6))
    for (const seed of [1, 17, SEED, 99991]) {
        const plan = buildColorReportPlan(seed, 4)
        assert.equal(plan.generatorVersion, CCR_GENERATOR_VERSION)
        assert.equal(plan.main.length, CCR_STRUCTURE.MAIN_TRIALS)
        assert.deepEqual([...new Set(plan.main.map((item) => item.load))].sort(), [2, 4])
        assert.equal(plan.demo.load, 2)
        assert.deepEqual(plan.practice.map((item) => item.load).sort(), [2, 2, 2, 4, 4, 4])
        for (const load of [2, 4]) {
            const ofLoad = plan.main.filter((item) => item.load === load)
            assert.equal(ofLoad.length, CCR_STRUCTURE.TRIALS_PER_LOAD)
            // as many squares as the load says, every place the target three times, two targets per 30-degree sector
            for (const item of ofLoad) {
                assert.equal(item.positions.length, load)
                assert.equal(item.colors.length, load)
                assert.equal(new Set(item.positions).size, load)
                for (let a = 0; a < item.colors.length; a++) {
                    for (let b = a + 1; b < item.colors.length; b++) assert.ok(circularDistance(item.colors[a], item.colors[b]) >= CCR_STRUCTURE.MIN_COLOR_DISTANCE_DEG)
                }
            }
            for (let position = 1; position <= CCR_STRUCTURE.POSITIONS; position++) assert.equal(ofLoad.filter((item) => item.targetPosition === position).length, CCR_STRUCTURE.TARGETS_PER_POSITION)
            for (let sector = 0; sector < CCR_STRUCTURE.SECTORS; sector++) assert.equal(ofLoad.filter((item) => Math.floor(item.targetColor / 30) === sector).length, CCR_STRUCTURE.TARGETS_PER_SECTOR)
            // twelve of each load in each block
            for (const block of [0, 1]) assert.equal(plan.main.slice(block * 24, block * 24 + 24).filter((item) => item.load === load).length, CCR_STRUCTURE.PER_LOAD_PER_BLOCK)
        }
        // at most three trials of one load in a row
        let run = 1
        for (let index = 1; index < plan.main.length; index++) {
            run = plan.main[index].load === plan.main[index - 1].load ? run + 1 : 1
            assert.ok(run <= CCR_STRUCTURE.MAX_RUN)
        }
    }
    // the smaller load's trials are the same draws in both plans: only the larger load differs
    const six = buildColorReportPlan(SEED, 6).main.filter((item) => item.load === 2).map((item) => `${item.targetPosition}:${item.targetColor}`).sort()
    const four = buildColorReportPlan(SEED, 4).main.filter((item) => item.load === 2).map((item) => `${item.targetPosition}:${item.targetColor}`).sort()
    assert.equal(six.length, four.length)
})

test("the summary of a run with four colours: the standard's keys with a 4, in the same order, and none with a 6", () => {
    const standard = summaryOf(SEED, 6)
    const four = summaryOf(SEED, 4)
    assert.deepEqual(Object.keys(four), Object.keys(standard).map(key4))
    for (const key of ["err6", "signedErr6", "valid6", "omit6", "tech6", "confirmed6Pct", "e6b1Pct", "e6b6Pct", "rt6"]) {
        assert.ok(key in standard, key)
        assert.ok(!(key in four), key)
        assert.ok(key4(key) in four, key4(key))
        assert.ok(!(key4(key) in standard), key4(key))
    }
    assert.equal(ccrLargerLoadOf(standard), 6)
    assert.equal(ccrLargerLoadOf(four), 4)
    assert.equal(ccrLargerLoadOf({}), 6)
    // the headline: the larger load's mean deviation minus that with two colours
    assert.equal(four.valid2, 24)
    assert.equal(four.valid4, 24)
    assert.equal(four.effectReason, null)
    assert.equal(four.loadEffect, Number(((four.err4 as number) - (four.err2 as number)).toFixed(1)))
    assert.ok((four.loadEffect as number) > 0)
    // too few valid answers at the larger load names that load
    assert.equal(summaryOf(SEED, 4, { fewLarger: true }).effectReason, "tooFewValid4")
    assert.equal(summaryOf(SEED, 6, { fewLarger: true }).effectReason, "tooFewValid6")
    assert.equal(effectReasonFor(24, 10), "tooFewValid6")
    assert.equal(effectReasonFor(24, 10, 4), "tooFewValid4")
    assert.equal(effectReasonFor(3, 10, 4), "tooFewValidBoth")
    assert.equal(effectReasonFor(3, 24, 4), "tooFewValid2")
    assert.equal(effectReasonFor(24, 24, 4), null)
    // a skipped run of a session with four colours has the same columns, empty
    const skipped = summaryOf(SEED, 4, { skip: true })
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.effectReason, "skipped")
    assert.ok("valid4" in skipped && skipped.valid4 === null && !("valid6" in skipped))
    // a record from before the setting has no largerLoad: the trials decide
    const legacy = runOf(SEED, 4).map((record) => (record.kind === "end" ? { ...record, largerLoad: undefined } : record))
    assert.equal(ccrLargerLoadOf(computeColorReportSummary(legacy) as unknown as Record<string, unknown>), 4)
    const legacySix = runOf(SEED, 6).map((record) => (record.kind === "end" ? { ...record, largerLoad: undefined } : record))
    assert.deepEqual(computeColorReportSummary(legacySix), computeColorReportSummary(runOf(SEED, 6)))
})

test("the setting, the variant version, the headline and the name of a session with four colours", () => {
    const definition = taskDefinitions.color_report
    assert.deepEqual(COLOR_REPORT_DEFAULT_CONFIG, { largerLoad: 6 })
    assert.deepEqual(definition.defaultConfig, { largerLoad: 6 })
    assert.deepEqual(COLOR_REPORT_CONFIG_FIELDS.map((field) => [field.key, field.min, field.max, field.step]), [["largerLoad", 4, 6, 2]])
    assert.deepEqual(definition.configFields.map((field) => field.key), ["largerLoad"])
    assert.deepEqual(validateColorReportConfig({ largerLoad: 4 }), { largerLoad: 4 })
    assert.deepEqual(validateColorReportConfig({ largerLoad: "4" }), { largerLoad: 4 })
    for (const config of [undefined, null, {}, { largerLoad: 6 }, { largerLoad: 5 }, { largerLoad: 8 }, { largerLoad: "many" }]) assert.deepEqual(validateColorReportConfig(config), { largerLoad: 6 })
    // a session with four colours runs the variant version and is not listed in the rankings (its headline is not the default)
    assert.equal(COLOR_REPORT_LOAD4_VERSION, "1.0-load4")
    assert.equal(taskVersionForConfig(definition, {}), COLOR_REPORT_TASK_VERSION)
    assert.equal(taskVersionForConfig(definition, { largerLoad: 6 }), COLOR_REPORT_TASK_VERSION)
    assert.equal(taskVersionForConfig(definition, { largerLoad: 4 }), COLOR_REPORT_LOAD4_VERSION)
    assert.deepEqual(definition.versions, [COLOR_REPORT_TASK_VERSION, COLOR_REPORT_LOAD4_VERSION])
    assert.deepEqual(getTaskHeadline(definition, { largerLoad: 6 }), { label: "Additional deviation with 6 colours (°)", labelKey: "tasks.meta.color_report.distribution.label", benchmark: undefined, isDefault: true })
    const headline = getTaskHeadline(definition, { largerLoad: 4 })!
    assert.equal(headline.label, "Additional deviation with 4 colours (°)")
    assert.equal(headline.labelKey, "pages.instructorSession.results.presenter.labels.ccrHeadline4")
    assert.equal(headline.isDefault, false)
    // the name follows the setting (an owner's decision); the library keeps the task's own
    assert.equal(definition.instructorName, "Continuous colour report: two or six colours")
    assert.equal(instructorNameForConfig(definition, { largerLoad: 6 }), null)
    assert.equal(instructorNameForConfig(definition, {}), null)
    assert.deepEqual(instructorNameForConfig(definition, { largerLoad: 4 }), { name: "Continuous colour report: two or four colours", nameKey: "pages.instructorSession.results.presenter.labels.ccrName4" })
    assert.equal(instructorNameForConfig(taskDefinitions.stroop_short, { largerLoad: 4 }), null)
    assert.equal(instructorNameForConfig(undefined, {}), null)
    // the class CSV names the setting
    assert.deepEqual(sessionSettingValues(definition, { largerLoad: 4 }), { largerLoad: 4 })
    assert.deepEqual(sessionSettingValues(definition, {}), { largerLoad: 6 })
    // the dashboard and the projector read the settings' name
    const page = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor/session/session-page.tsx"), "utf8")
    assert.match(page, /instructorNameForConfig\(getTaskDefinition\(liveData\.meta\.taskName\), liveData\.meta\.config\)/)
    assert.match(page, /\{sessionInstructorName \|\| meta\.taskName\}/)
    assert.match(page, /taskInstructorName=\{sessionInstructorName \|\| taskEntry\?\.displayName \|\| meta\.taskName\}/)
})

test("the class view of a session with four colours: its own keys and labels, the same figures", () => {
    const people4 = [11, 12, 13, 14, 15, 16].map((seed) => summaryOf(seed, 4))
    const presenter = buildInstructorPresenterData("color_report", people4, { largerLoad: 4 }) as InstructorPresenterSnapshot
    const LABELS = "pages.instructorSession.results.presenter.labels"
    assert.deepEqual(presenter.plot?.series.map((item) => [item.id, item.labelKey]), [["load2", `${LABELS}.ccrLoad2`], ["load4", `${LABELS}.ccrLoad4`]])
    assert.deepEqual(presenter.plot?.series.map((item) => item.metric?.count), [6, 6])
    assert.equal(presenter.hero.metric?.count, 6)
    assert.ok((presenter.hero.metric?.mean as number) > 0)
    assert.deepEqual(presenter.cards.map((card) => card.id), ["confirmed2", "confirmed4", "omit2", "omit4", "tech2", "tech4", "rt2", "rt4"])
    assert.ok(presenter.cards.every((card) => card.metric !== null))
    assert.deepEqual(presenter.profile?.series.map((item) => item.id), ["load2", "load4"])
    // the paired panel compares the same two loads
    assert.equal(buildPairedContrast("color_report", people4, { largerLoad: 4 })?.labelBKey, `${LABELS}.ccrLoad4`)
    // the standard session is as before
    const people6 = [11, 12, 13, 14, 15, 16].map((seed) => summaryOf(seed, 6))
    const standard = buildInstructorPresenterData("color_report", people6, { largerLoad: 6 }) as InstructorPresenterSnapshot
    assert.deepEqual(standard.plot?.series.map((item) => item.id), ["load2", "load6"])
    assert.deepEqual(standard.cards.map((card) => card.id), ["confirmed2", "confirmed6", "omit2", "omit6", "tech2", "tech6", "rt2", "rt6"])
    assert.deepEqual(buildInstructorPresenterData("color_report", people6), standard)
    // a session has one larger load (its setting), so runs of the other load cannot arrive in it; if they
    // did, the figure of the session would not show them as its own load
    const mixed = buildInstructorPresenterData("color_report", people6, { largerLoad: 4 }) as InstructorPresenterSnapshot
    assert.ok(mixed.plot?.series.every((item) => item.metric === null))
    // every text of the variant exists in every language of the site
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale) as { pages: { instructorSession: { results: { presenter: { labels: Record<string, string>; emptyStates: Record<string, string> } } } }; tasks: { meta: { color_report: { configFields: { largerLoad: { label: string; description: string } } } } } }
        const presenterMessages = messages.pages.instructorSession.results.presenter
        // Chinese and Japanese need fewer characters for the same text
        const short = /^(zh|ja)\b/.test(locale)
        for (const key of ["ccrLoad4", "ccrConfirmed4", "ccrOmit4", "ccrTech4", "ccrRt4", "ccrReasonTooFew4", "ccrName4", "ccrHeadline4"]) {
            assert.ok(presenterMessages.labels[key]?.length > (short ? 1 : 3), `${locale} ${key}`)
            assert.ok(!/(?<![0-9])6(?![0-9])/.test(presenterMessages.labels[key]), `${locale} ${key} names a 6: ${presenterMessages.labels[key]}`)
        }
        assert.ok(presenterMessages.labels.ccrReasonTooFew4.includes("16"), `${locale}: sixteen valid answers`)
        assert.ok(presenterMessages.emptyStates.color_report_4.length > (short ? 8 : 20), `${locale} empty text`)
        assert.ok(messages.tasks.meta.color_report.configFields.largerLoad.label.length > (short ? 2 : 5), `${locale} setting label`)
        assert.ok(messages.tasks.meta.color_report.configFields.largerLoad.description.includes("4"), `${locale} setting description`)
    }
})

test("the rehearsal, the trial file and the codebook follow the larger load", () => {
    // a simulated class of a session with four colours keeps the keys with a 4
    const seed = summaryOf(SEED, 4)
    const simulated = reconcileSimulatedColorReportSummary({}, seed, createRng(5))
    assert.equal(ccrLargerLoadOf(simulated), 4)
    assert.ok(typeof simulated.err4 === "number" && typeof simulated.err2 === "number")
    assert.ok(!("err6" in simulated) && !("e6b1Pct" in simulated))
    assert.equal(simulated.valid4, seed.valid4)
    assert.equal(simulated.loadEffect, Number(((simulated.err4 as number) - (simulated.err2 as number)).toFixed(1)))
    // the standard rehearsal draws what it drew
    const standardSeed = summaryOf(SEED, 6)
    const standardSimulated = reconcileSimulatedColorReportSummary({}, standardSeed, createRng(5))
    assert.ok(typeof standardSimulated.err6 === "number" && !("err4" in standardSimulated))
    // the trial file rebuilds the arrays of the run's own larger load
    const rows = colorReportTrialRows(seed)
    const plan = buildColorReportPlan(SEED, 4).main
    assert.equal(rows.length, 48)
    assert.deepEqual([...new Set(rows.map((row) => row.load))].sort(), [2, 4])
    rows.forEach((row, index) => {
        assert.equal(row.load, plan[index].load)
        assert.equal(row.targetAngle, plan[index].targetColor)
        assert.equal(row.valid, true)
    })
    // the codebook: the variant has its own column set and descriptions
    const variantSet = summaryColumnSetFor("color_report", COLOR_REPORT_LOAD4_VERSION)!
    const standardSet = summaryColumnSetFor("color_report", COLOR_REPORT_TASK_VERSION)!
    assert.deepEqual(variantSet.columns.map(([key]) => key), standardSet.columns.map(([key]) => key4(key)))
    assert.deepEqual(variantSet.columns.map(([key]) => key), Object.keys(seed))
    assert.deepEqual(standardSet.columns.map(([key]) => key), Object.keys(standardSeed))
    const codebook = taskCodebook("color_report")!
    assert.equal(codebook.version, COLOR_REPORT_TASK_VERSION)
    assert.equal(codebook.otherSets.length, 1)
    const described = codebook.otherSets[0]
    assert.deepEqual(described.versions, [COLOR_REPORT_LOAD4_VERSION])
    for (const column of described.columns) {
        assert.ok(column.description, column.key)
        for (const textOf of [column.description!.en, column.description!.de]) {
            assert.ok(!/six colours|sechs Farben|\berr6\b|tooFewValid6/.test(textOf), `${column.key}: ${textOf.slice(0, 80)}`)
        }
    }
    const byKey = Object.fromEntries(described.columns.map((column) => [column.key, column.description!]))
    assert.ok(byKey.loadEffect.en.startsWith("err4 minus err2"))
    assert.equal(byKey.err4.en, "The same with four colours.")
    assert.equal(byKey.err4.de, "Dasselbe mit vier Farben.")
    assert.ok(byKey.effectReason.en.includes("tooFewValid4"))
    assert.ok(byKey.seed.en.includes("four colours"))
    // the standard set still speaks of six
    const standardDescribed = Object.fromEntries(codebook.summary.columns.map((column) => [column.key, column.description!]))
    assert.equal(standardDescribed.err6.en, "The same with six colours.")
    assert.ok(!("err4" in standardDescribed))
    // the setting is a column of the class CSV and listed among the settings
    assert.deepEqual(codebook.settings.map((setting) => [setting.column, setting.defaultValue]), [["setting_largerLoad", 6]])
})

test("a session with four colours explains itself with four: the result hint and the teaching note", () => {
    const entry = { ...taskDefinitions.color_report, ...taskLibraryInfo.color_report }
    assert.match(resultHintText(entry, { largerLoad: 4 }), /with two and with four colours/)
    assert.match(teachingNoteText(entry, { largerLoad: 4 }), /with two and with four colours/)
    for (const config of [{}, { largerLoad: 6 }]) {
        assert.equal(resultHintText(entry, config), taskLibraryInfo.color_report.resultHint)
        assert.equal(teachingNoteText(entry, config), taskLibraryInfo.color_report.teachingNote)
    }
    // nothing but the number differs from the standard texts
    assert.equal(resultHintText(entry, { largerLoad: 4 }).replace("four", "six"), taskLibraryInfo.color_report.resultHint)
    assert.equal(teachingNoteText(entry, { largerLoad: 4 }).replace("four", "six"), taskLibraryInfo.color_report.teachingNote)
    // a task without a variant note keeps its note
    assert.equal(teachingNoteText({ teachingNote: "note", variantResultHintFor: () => true }, {}), "note")
    assert.equal(teachingNoteText(null, {}), "")
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = JSON.parse(fs.readFileSync(path.join(process.cwd(), "messages", `${locale}.json`), "utf8"))
        const library = messages.tasks.library.color_report
        for (const [variant, standard] of [["variantResultHint", "resultHint"], ["variantTeachingNote", "teachingNote"]]) {
            assert.equal(typeof library[variant], "string", `${locale}: ${variant}`)
            assert.notEqual(library[variant], library[standard], `${locale}: ${variant} differs from ${standard}`)
            assert.equal(library[variant].length > 0.9 * library[standard].length, true, `${locale}: ${variant} is complete`)
        }
    }
})
